# Deploying PawsPath to an Azure VM

Production runs the whole stack (Postgres, backend, frontend, nginx with Let's Encrypt) with Docker
Compose on one Ubuntu VM. Pushes to `main` redeploy it through `.github/workflows/deploy.yml`, which
SSHes in and runs `Paws-Path-Docker/deploy.sh`.

This guide moves production from the old DigitalOcean droplet (139.59.127.90, retired) to Azure.

## 1. Create the VM

Easiest from **Azure Cloud Shell** (the `>_` icon at the top of portal.azure.com; nothing to install):

```bash
az group create -n pawspath-prod -l southeastasia

az vm create -g pawspath-prod -n pawspath-prod \
  --image Ubuntu2404 --size Standard_B2s \
  --admin-username azureuser --generate-ssh-keys \
  --public-ip-sku Standard --public-ip-address-allocation static \
  --os-disk-size-gb 64

az vm open-port -g pawspath-prod -n pawspath-prod --port 80,443 --priority 900

# The VM's public IP, for DNS and the GitHub secrets below
az vm show -d -g pawspath-prod -n pawspath-prod --query publicIps -o tsv
```

- **Size:** Standard_B2s (2 vCPU, 4 GB) is the minimum; `server-setup.sh` adds 4 GB of swap for the
  builds. Use B2ms (8 GB) if builds are slow or the backend runs out of memory.
- **Ports:** only 22, 80 and 443. Postgres and the backend are not published on the host.
  Port 22 stays open to everyone because GitHub Actions deploys over SSH from changing IPs; logins
  are key-only (password login is off on Azure Linux VMs created with an SSH key).
- **SSH key:** `--generate-ssh-keys` stores it in Cloud Shell's `~/.ssh/id_rsa`. Download it
  (Cloud Shell: *Manage files → Download*) if you want to SSH from your own machine, or create the
  VM from the portal with your own public key instead.

## 2. Point the domain at the VM

At the registrar of `pawsandpath.tech`, set both records to the VM's IP (replace the old
139.59.127.90):

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `<VM IP>` |
| A | `www` | `<VM IP>` |

Check from any machine: `nslookup pawsandpath.tech` and `nslookup www.pawsandpath.tech` must both
return the VM's IP before step 3 can get the certificate.

## 3. Set up the server

The repository is private, so the server reads it with its own **read-only deploy key**:

```bash
# on the server: create the key and let git use it for github.com
ssh azureuser@<VM IP>
ssh-keygen -q -t ed25519 -N '' -C 'pawspath-server-deploy' -f ~/.ssh/github_deploy
printf 'Host github.com\n    IdentityFile ~/.ssh/github_deploy\n    IdentitiesOnly yes\n' >> ~/.ssh/config
cat ~/.ssh/github_deploy.pub
```

Add that public key on GitHub (repo **Settings → Deploy keys → Add deploy key**, *Allow write
access* off), or from your machine:
`gh repo deploy-key add github_deploy.pub --title "production server (read-only)"`.

Then copy the setup script from your clone of the repo and run it twice:

```bash
# your machine, from the repository root
scp Paws-Path-Docker/server-setup.sh azureuser@<VM IP>:

# the server
ssh azureuser@<VM IP>
bash server-setup.sh          # installs Docker, swap, clones to /opt/Paws-Path, creates .env, stops
nano /opt/Paws-Path/Paws-Path-Docker/.env
bash server-setup.sh          # checks .env and DNS, gets the certificate, builds and starts everything
```

Production values for `.env` (the script refuses to continue without them):

```
POSTGRES_PASSWORD=<openssl rand -base64 32>
SPRING_PROFILES_ACTIVE=dev
JWT_SECRET=<openssl rand -base64 64>
DOMAIN=pawsandpath.tech
VITE_API_BASE_URL=https://pawsandpath.tech/api
CERTBOT_EMAIL=<your email>
GEMINI_API_KEY=<key>
VNPAY_TMN_CODE= / VNPAY_HASH_SECRET= / VNPAY_PAY_URL=   (production or sandbox values)
VNPAY_RETURN_URL=https://pawsandpath.tech/payment/result
```

The first database start creates the schema (Flyway), the seeded accounts (README, *Test
Credentials*) and imports the country and province shapes. `import_geojson.sh` is not needed.

## 4. Data from the old server

A new server starts with an **empty** database: only the seeded demo accounts exist. To keep real
users and progress you need a dump of the old database. If you still have one (or can still reach
the droplet: `docker exec pawspath-db pg_dump -U postgres -Fc pawspath_db > pawspath.dump`):

```bash
scp pawspath.dump azureuser@<VM IP>:~
ssh azureuser@<VM IP>
cd /opt/Paws-Path/Paws-Path-Docker
docker compose stop backend
docker exec -i pawspath-db pg_restore -U postgres -d pawspath_db --clean --if-exists --no-owner < ~/pawspath.dump
docker compose start backend
```

The backend then applies any newer migrations on top of the restored data.

## 5. Point GitHub Actions at the new server

Create a key used only for deploys, authorise it on the VM, and update the three secrets:

```bash
# your machine
ssh-keygen -t ed25519 -f ~/.ssh/pawspath_deploy -N "" -C "github-actions-deploy"
ssh azureuser@<VM IP> 'cat >> ~/.ssh/authorized_keys' < ~/.ssh/pawspath_deploy.pub

gh secret set SERVER_IP --body "<VM IP>"
gh secret set SERVER_USER --body "azureuser"
gh secret set SSH_PRIVATE_KEY < ~/.ssh/pawspath_deploy
```

Check it: `ssh -i ~/.ssh/pawspath_deploy azureuser@<VM IP> docker ps` must work without a password.
Then rerun the last deploy (`gh run rerun <run id>`) or push to `main`.

## 6. Check production

- `https://pawsandpath.tech` loads with a valid certificate (also `https://www.pawsandpath.tech`).
- Log in as the teacher, open a class, **Start session**: the address bar shows `/map` and the panel
  says *Live · Connected* (this goes through `/ws`).
- As a student in another browser: *Your class is live!* → **Join class** → the map follows.
- **End session**.
- VNPay (if enabled): the IPN URL registered with VNPay is still
  `https://pawsandpath.tech/api/payments/vnpay/ipn`; nothing changes while the domain stays the same.

## Day to day

- **Deploys:** merge to `main`; the workflow rebuilds what changed (`deploy.sh backend|frontend`).
  To redeploy without a code change (e.g. after a config-only merge or on a new server):
  `gh workflow run deploy.yml -f service=all` (or `backend` / `frontend`), or *Actions → Deploy
  PawsPath → Run workflow*.
- **Logs:** `cd /opt/Paws-Path/Paws-Path-Docker && docker compose logs --tail 200 -f backend`
- **Certificate:** the `certbot` container renews it; a cron job (`/etc/cron.d/pawspath-nginx-reload`)
  reloads nginx twice a day. Let's Encrypt emails `CERTBOT_EMAIL` if renewal ever fails.
- **Backups:** nothing backs the database up yet. At minimum, a nightly
  `docker exec pawspath-db pg_dump -U postgres -Fc pawspath_db > /var/backups/pawspath-$(date +%F).dump`
  copied off the VM, or Azure Backup for the whole VM.
- **Cost:** a B2s with a 64 GB disk and a static IP is roughly US$35–45 a month.
