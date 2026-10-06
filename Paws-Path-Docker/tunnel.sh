#!/bin/bash
# Run production on this machine, published through Cloudflare Tunnel.
# Guide: docs/deploy-cloudflare-tunnel.md. On Windows, run it from Git Bash.
#
#   ./tunnel.sh up        build and start (first time, or after editing .env.production)
#   ./tunnel.sh update    pull the latest main, then rebuild and restart what changed
#   ./tunnel.sh logs [service]
#   ./tunnel.sh status
#   ./tunnel.sh down      stop (the database is kept)
set -euo pipefail
cd "$(dirname "$0")"

PROJECT="pawspath-prod"
ENV_FILE=".env.production"
compose() { docker compose -p "$PROJECT" --env-file "$ENV_FILE" -f docker-compose.yml -f docker-compose.tunnel.yml "$@"; }
fail() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

check_env() {
  [ -f "$ENV_FILE" ] || fail "$ENV_FILE is missing: cp .env.production.example $ENV_FILE, then fill it in"
  set -a; source "$ENV_FILE"; set +a
  [ -n "${CLOUDFLARE_TUNNEL_TOKEN:-}" ] || fail "CLOUDFLARE_TUNNEL_TOKEN is empty in $ENV_FILE"
  [ -n "${JWT_SECRET:-}" ] || fail "JWT_SECRET is empty in $ENV_FILE (openssl rand -base64 64)"
  [ -n "${POSTGRES_PASSWORD:-}" ] || fail "POSTGRES_PASSWORD is empty in $ENV_FILE"
  [ "${VITE_API_BASE_URL:-}" = "https://${DOMAIN:-}/api" ] || fail "VITE_API_BASE_URL must be https://\$DOMAIN/api in $ENV_FILE"
}

# The local test stack uses the same container names: only one of the two can run
check_no_local_stack() {
  local other
  other=$(docker ps -a --filter "name=^pawspath-" --format '{{.Names}} {{.Label "com.docker.compose.project"}}' \
    | awk -v p="$PROJECT" '$2 != p {print $1}')
  [ -z "$other" ] || fail "the local test stack is still there ($(echo $other | tr '\n' ' ')). Stop it first (its data is kept):
  docker compose -f docker-compose.yml -f docker-compose.local.yml down"
}

case "${1:-}" in
  up)
    check_env
    check_no_local_stack
    compose up -d --build --remove-orphans
    compose ps
    echo "Started. The site answers at https://${DOMAIN} once the backend is healthy (about 2 minutes)."
    ;;
  update)
    check_env
    check_no_local_stack
    git -C .. pull --ff-only origin main
    compose up -d --build --remove-orphans
    docker image prune -f >/dev/null
    compose ps
    ;;
  logs)   compose logs --tail 200 -f ${2:+"$2"} ;;
  status) compose ps ;;
  down)   compose down ;;
  *)      sed -n '2,10p' "$0"; exit 1 ;;
esac
