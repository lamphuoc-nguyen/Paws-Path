#!/bin/bash
# One-time setup of a fresh Ubuntu VM (Azure, DigitalOcean...) as the PawsPath production server.
# Full walkthrough: docs/deploy-azure.md. Copy it to the server and run it as the admin user
# (root or a sudo user), after adding the server's read-only deploy key on GitHub:
#
#   scp Paws-Path-Docker/server-setup.sh <user>@<server>:
#   ssh <user>@<server> bash server-setup.sh
#
# The first run stops after creating .env for you to fill in; run it again afterwards.
# Safe to re-run: every step skips what is already done.
set -euo pipefail

# The repository is private: the server reads it with a read-only deploy key (see the guide)
REPO_URL="${REPO_URL:-git@github.com:lamphuoc-nguyen/Paws-Path.git}"
REPO_DIR="/opt/Paws-Path"            # deploy.sh and the GitHub Actions deploy expect this path
COMPOSE_DIR="$REPO_DIR/Paws-Path-Docker"
SWAP_SIZE="4G"
DOCKER="sudo docker"                 # the docker group only applies from the next login

step() { printf '\n>> %s\n' "$*"; }
fail() { printf '\nERROR: %s\n' "$*" >&2; exit 1; }

# ── 1. Docker ────────────────────────────────────────────────────────────────
if ! command -v docker >/dev/null 2>&1; then
  step "Installing Docker"
  curl -fsSL https://get.docker.com | sudo sh
fi
sudo usermod -aG docker "$USER"

# ── 2. Swap: building the backend (Maven) and frontend (Vite) next to the running stack needs
#       more than the 4 GB of a B2s ──────────────────────────────────────────
if ! sudo swapon --show | grep -q '^/swapfile'; then
  step "Adding $SWAP_SIZE of swap"
  sudo fallocate -l "$SWAP_SIZE" /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile >/dev/null
  sudo swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

# ── 3. Code ──────────────────────────────────────────────────────────────────
if [ ! -d "$REPO_DIR/.git" ]; then
  step "Cloning the repository into $REPO_DIR"
  case "$REPO_URL" in
    git@github.com:*)
      # GitHub always ends this test with exit code 1, so only its message counts
      greeting=$(ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new -T git@github.com 2>&1 || true)
      grep -q "successfully authenticated" <<<"$greeting" \
        || fail "this server can't read the repository. Add its key as a read-only deploy key (docs/deploy-azure.md, step 3), then run again."
      ;;
  esac
  # Cloned as this user, not with sudo, so git uses this user's deploy key
  sudo mkdir -p "$REPO_DIR"
  sudo chown "$USER:$USER" "$REPO_DIR"
  git clone "$REPO_URL" "$REPO_DIR"
fi
cd "$COMPOSE_DIR"

# ── 4. Secrets ───────────────────────────────────────────────────────────────
if [ ! -f .env ]; then
  cp .env.example .env
  chmod 600 .env
  step "Created $COMPOSE_DIR/.env"
  echo "Fill in the production values (see the comment at the top of the file), then run this script again:"
  echo "  nano $COMPOSE_DIR/.env"
  exit 0
fi
set -a; source .env; set +a
[ -n "${JWT_SECRET:-}" ] || fail "JWT_SECRET is empty in .env (openssl rand -base64 64)"
[ "${POSTGRES_PASSWORD:-123}" != "123" ] || fail "POSTGRES_PASSWORD is still the example value in .env"
[ -n "${DOMAIN:-}" ] && [ "$DOMAIN" != "localhost" ] || fail "DOMAIN in .env must be the real domain (pawsandpath.tech)"
[ -n "${CERTBOT_EMAIL:-}" ] || fail "CERTBOT_EMAIL is empty in .env"
case "${VITE_API_BASE_URL:-}" in
  "https://$DOMAIN/api") ;;
  *) fail "VITE_API_BASE_URL in .env must be https://$DOMAIN/api" ;;
esac

# ── 5. DNS: the certificate can only be issued once the domain points at this VM ─────
PUBLIC_IP=$(curl -fsS --max-time 10 https://api.ipify.org)
for host in "$DOMAIN" "www.$DOMAIN"; do
  resolved=$(getent ahostsv4 "$host" | awk 'NR==1 {print $1}' || true)
  [ "$resolved" = "$PUBLIC_IP" ] \
    || fail "$host resolves to '${resolved:-nothing}', not this VM ($PUBLIC_IP). Point its A record here, wait for DNS, and run again."
done

# ── 6. Certificate (first run): certbot's own server answers the challenge on port 80,
#       before nginx holds it. Renewals use the webroot through nginx (certbot service). ──
if ! $DOCKER compose run --rm --no-deps --entrypoint sh certbot -c "test -f /etc/letsencrypt/live/$DOMAIN/fullchain.pem"; then
  step "Requesting the Let's Encrypt certificate for $DOMAIN and www.$DOMAIN"
  $DOCKER compose stop nginx >/dev/null 2>&1 || true
  $DOCKER compose run --rm --no-deps -p 80:80 --entrypoint certbot certbot certonly --standalone \
    -d "$DOMAIN" -d "www.$DOMAIN" --email "$CERTBOT_EMAIL" --agree-tos --no-eff-email --non-interactive
fi

# ── 7. Reload nginx twice a day so renewed certificates are picked up ─────────
echo "17 3,15 * * * root docker exec pawspath-nginx nginx -s reload >/dev/null 2>&1" \
  | sudo tee /etc/cron.d/pawspath-nginx-reload >/dev/null

# ── 8. Build and start everything (the first database start also imports the map shapes) ──
step "Building and starting the stack (the first build takes several minutes)"
$DOCKER compose up -d --build --remove-orphans

step "Waiting for https://$DOMAIN to answer"
for _ in $(seq 1 60); do
  if curl -fsS --max-time 10 "https://$DOMAIN/api/earth/landmarks" >/dev/null 2>&1; then
    $DOCKER compose ps
    step "Done: https://$DOMAIN is up."
    exit 0
  fi
  sleep 10
done
$DOCKER compose ps
fail "https://$DOMAIN did not answer within 10 minutes. Check: sudo docker compose logs --tail 100 backend nginx"
