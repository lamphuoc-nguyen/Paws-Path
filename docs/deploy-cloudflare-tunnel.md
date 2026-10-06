# Running production on your own PC with Cloudflare Tunnel (free)

The whole stack runs in Docker on a machine you own (this PC or a spare one). Cloudflare serves
`https://pawsandpath.tech` and forwards visitors through an **outbound** tunnel to it: no VM, no
open ports on the router, no certificates to manage. WebSockets (live classes) work through it.

The trade-off: the site is up only while that machine is on and online, and it is as fast as its
internet connection.

```
visitor ──https──▶ Cloudflare ──tunnel──▶ cloudflared ──▶ nginx ──▶ frontend / backend (/api, /ws)
                                      (all in Docker on your PC)
```

## 1. Put the domain on Cloudflare (free)

1. Sign up at [dash.cloudflare.com](https://dash.cloudflare.com) and **Add a domain**:
   `pawsandpath.tech`, **Free** plan.
2. Cloudflare imports the current DNS records. **Delete the A records for `pawsandpath.tech` and
   `www`** (they point at the retired server 139.59.127.90); the tunnel creates its own.
3. Cloudflare shows two nameservers. At the registrar of `pawsandpath.tech`, replace the
   nameservers with those two. The domain turns **Active** in Cloudflare after a few minutes
   (up to 24 h).
4. **SSL/TLS → Edge Certificates → Always Use HTTPS**: on.

## 2. Create the tunnel

1. In the Cloudflare dashboard: **Zero Trust → Networks → Tunnels → Create a tunnel →
   Cloudflared**, name it `pawspath`. (The first visit to Zero Trust asks for a team name and
   the Free plan.)
2. On the install page, copy the **token**: the long string after `--token` in any of the
   install commands. Don't run the install command; the tunnel runs in Docker.
3. **Public hostnames** (Next, or the tunnel's *Public Hostname* tab), add two:

   | Subdomain | Domain | Type | URL |
   | --- | --- | --- | --- |
   | *(empty)* | pawsandpath.tech | HTTP | `nginx:80` |
   | `www` | pawsandpath.tech | HTTP | `nginx:80` |

   `nginx` is the container name inside Docker; Cloudflare creates the DNS records.

## 3. Start it on the PC

Needs Docker Desktop (running) and Git Bash, on the machine that will host the site:

```bash
git clone https://github.com/lamphuoc-nguyen/Paws-Path.git   # skip if already cloned
cd Paws-Path/Paws-Path-Docker
cp .env.production.example .env.production
nano .env.production        # token, passwords, keys: see the comments in the file
./tunnel.sh up
```

- The first build takes several minutes; the site answers about two minutes after it finishes.
- Production runs as its own Docker project (`pawspath-prod`) with its **own database**, empty
  apart from the seeded accounts (README, *Test Credentials*) and the map shapes.
- The local test stack (`docker-compose.local.yml`) uses the same container names, so only one
  runs at a time. `tunnel.sh` stops with the command to shut the local one down (its data is
  kept), and `./tunnel.sh down` frees the names again for local work.

## 4. Check

- Zero Trust → Tunnels: `pawspath` is **Healthy**.
- `https://pawsandpath.tech` loads; `https://www.pawsandpath.tech` redirects to it.
- Log in as the teacher, open a class, **Start session**: the address bar shows `/map`, the panel
  says *Live · Connected*. A student in another browser: *Your class is live!* → **Join class**.
  **End session**.

## Day to day

| Task | Command (from `Paws-Path-Docker`, Git Bash) |
| --- | --- |
| Deploy the latest `main` | `./tunnel.sh update` |
| Logs | `./tunnel.sh logs` or `./tunnel.sh logs backend` |
| Status | `./tunnel.sh status` |
| Stop | `./tunnel.sh down` (the database is kept) |
| Back up the database | `docker exec pawspath-db pg_dump -U postgres -Fc pawspath_db > pawspath-$(date +%F).dump` |

- **Keep it up:** in Docker Desktop, turn on *Start Docker Desktop when you sign in*; the
  containers restart by themselves. In Windows power settings, never sleep while plugged in.
- **GitHub Actions:** `deploy.yml` deploys over SSH to a server, which this setup doesn't have,
  so every push to `main` shows a failed deploy. Turn it off until there is a server again:
  `gh workflow disable "Deploy PawsPath"`.
- **VNPay** (if enabled): register the IPN URL `https://pawsandpath.tech/api/payments/vnpay/ipn`.
- **Moving to a server later:** see [deploy-azure.md](deploy-azure.md); the same repo runs there
  with nginx and Let's Encrypt instead of the tunnel.
