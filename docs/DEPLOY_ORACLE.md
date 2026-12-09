# Oracle Cloud Always Free Deployment Guide (Beginner Step-by-Step)

This guide takes you from zero to a live HTTPS portfolio on an **Oracle Cloud Always Free VM** using Docker, Caddy (automatic Let's Encrypt SSL), and automated SQLite backups.

> **Important Note on Oracle Free Tier Limits & Idle Reclamation:**
> - Oracle Always Free **Ampere A1** (`VM.Standard.A1.Flex`) grants up to **~2 OCPUs / 12 GB RAM total** (recently reduced from 4 OCPUs / 24 GB; always verify the exact Always Free banner inside your Oracle Console). Our app uses **1 OCPU / 6 GB RAM** (and even runs on the 1 GB AMD micro shape `VM.Standard.E2.1.Micro` with 2 GB swap!).
> - Oracle can reclaim **idle** Always Free instances that show very low CPU/memory/network activity over extended periods. After deployment, set up a free external uptime monitor (e.g., UptimeRobot or Better Stack) pinging `https://YOUR_DOMAIN/api/health` every 5 minutes so your VM stays active and monitored.

---

## Step 1: Set Up a \$1 Budget Alert (Cost Safety)
1. Sign in to [https://cloud.oracle.com/](https://cloud.oracle.com/).
2. Open the top-left hamburger menu -> **Billing & Cost Management -> Budgets**.
3. Click **Create Budget**:
   - **Name:** `AlwaysFreeGuard`
   - **Monthly Budget Amount:** `1` (\$1 USD)
   - **Alert Rule:** Trigger on **Actual** or **Forecasted** spend `>= 100%`, send email to your inbox.
4. Click **Create**.

*Why:* Even though Always Free resources cost \$0, a \$1 budget alert warns you immediately if you ever accidentally pick a paid shape or storage tier.

---

## Step 2: Create the Virtual Cloud Network (VCN) & Security Rules
1. Open the hamburger menu -> **Networking -> Virtual Cloud Networks**.
2. Click **Start VCN Wizard** -> choose **Create VCN with Internet Connectivity** -> click **Start VCN Wizard**.
3. Name it `portfolio-vcn`, leave defaults, and click **Next -> Create**.
4. Inside your new VCN, click **Subnets -> public subnet-portfolio-vcn**.
5. Click the attached **Security List** (`Default Security List for portfolio-vcn`).
6. Click **Add Ingress Rules** and add these **three** rules:
   - **Rule 1 (HTTP):** Source CIDR `0.0.0.0/0`, IP Protocol `TCP`, Destination Port Range `80`.
   - **Rule 2 (HTTPS):** Source CIDR `0.0.0.0/0`, IP Protocol `TCP`, Destination Port Range `443`.
   - **Rule 3 (HTTPS HTTP/3 QUIC):** Source CIDR `0.0.0.0/0`, IP Protocol `UDP`, Destination Port Range `443`.
7. Find the existing **SSH (Port 22)** ingress rule, click the three dots -> **Edit**, and change **Source CIDR** from `0.0.0.0/0` to `YOUR_HOME_IP/32` (search "what is my ip" on Google to find it).

*Why:* Port 80/443 lets visitors and Let's Encrypt reach Caddy, while restricting SSH (22) to your IP stops automated bots from probing your server.

---

## Step 3: Create the Compute Instance
1. Open **Compute -> Instances -> Create Instance**.
2. Name it `rishesh-portfolio-vm`.
3. Under **Image and shape**:
   - **Image:** Click **Change Image** -> select **Ubuntu** -> **Canonical Ubuntu 24.04 Minimal aarch64** (or **24.04**).
   - **Shape:** Click **Change Shape** -> **Ampere** -> **VM.Standard.A1.Flex** -> set **1 OCPU** and **6 GB Memory** (confirm the **Always Free-eligible** badge is visible!).
4. Under **Networking**: Choose `portfolio-vcn` and its **public subnet**, and ensure **Assign a public IPv4 address** is checked.
5. Under **Add SSH keys**: Choose **Generate a key pair for me** -> click **Save Private Key** and **Save Public Key** to a safe folder on your computer!
6. Under **Boot volume**: Leave default **50 GB** (Always Free includes up to 200 GB block storage total).
7. Click **Create**.

### "Out of capacity" Error? How to Fix It
Oracle's free Ampere A1 capacity fills up in busy regions. If you see **Out of host capacity**:
1. Try switching **Availability Domain** (AD-1 -> AD-2 -> AD-3) on the Create Instance screen.
2. Lower RAM/CPU temporarily to **1 OCPU / 2 GB RAM** (you can resize later).
3. Retry early morning in your region's timezone.
4. Fallback: Select **AMD -> VM.Standard.E2.1.Micro** (1 GB RAM, x86_64/amd64). Our `Dockerfile` and `docker-compose.yml` support `amd64` natively, and `bootstrap-oracle-vm.sh` adds 2 GB swap so it runs smoothly!

---

## Step 4: Reserve a Static Public IP (Optional Check)
1. On your Instance page, scroll to **Attached VNICs** -> click the VNIC -> **IPv4 Addresses**.
2. Click the three dots on the public IP -> **Edit** -> switch **Ephemeral Public IP** to **Reserved Public IP** (verify it shows Always Free eligible in your tenancy; Oracle includes 1 reserved public IP free).

*Why:* A reserved IP ensures your IP address does not change if you reboot or recreate the instance.

---

## Step 5: Point Your Domain (or Test with `sslip.io`)
- **If you own a domain** (e.g., `rishesh.dev`):
  1. Go to your DNS provider (Cloudflare, Namecheap, etc.).
  2. Add an **A record** for `@` pointing to `<YOUR_VM_PUBLIC_IP>`.
  3. Add an **A record** for `www` pointing to `<YOUR_VM_PUBLIC_IP>`.
- **Testing without buying a domain?**
  Use `<YOUR_VM_PUBLIC_IP>.sslip.io` (for example, `140.238.10.20.sslip.io`)! `sslip.io` automatically resolves to that IP and Caddy can even issue a real Let's Encrypt HTTPS certificate for it!

---

## Step 6: Connect via SSH & Run Bootstrap
From your computer (PowerShell on Windows or Terminal on Mac/Linux):
```bash
# Replace with the path to your downloaded private key and your VM's public IP
chmod 600 ~/Downloads/ssh-key-*.key
ssh -i ~/Downloads/ssh-key-*.key ubuntu@<YOUR_VM_PUBLIC_IP>
```
Once logged into the Ubuntu VM, clone your repo and run the bootstrap script:
```bash
git clone https://github.com/<YOUR_USER>/rishesh-portfolio.git
cd rishesh-portfolio
sudo bash scripts/bootstrap-oracle-vm.sh
```
Log out (`exit`) and SSH back in so Docker permissions take effect.

*Why:* `bootstrap-oracle-vm.sh` installs Docker, creates 2 GB swap, enables automatic security updates + `fail2ban`, hardens SSH, and opens ports 80/443 in Oracle Ubuntu's built-in `iptables` firewall (which blocks HTTP/HTTPS by default even when VCN Security Lists allow them!).

---

## Step 7: Configure `.env` & Launch with Docker Compose
```bash
cd ~/rishesh-portfolio
cp .env.example .env
nano .env
```
Fill in:
- `DOMAIN=your-domain.com` (or `<YOUR_VM_PUBLIC_IP>.sslip.io`)
- `APP_URL=https://your-domain.com`
- `BETTER_AUTH_URL=https://your-domain.com`
- `AUTH_SECRET=` (generate with `openssl rand -base64 32`)
- `GOOGLE_CLIENT_ID=` and `GOOGLE_CLIENT_SECRET=` (from `docs/GOOGLE_OAUTH.md`)
- `ADMIN_EMAILS=risheshshukla12@gmail.com`
- `TRUST_PROXY=true`

Save (`Ctrl+O`, `Enter`, `Ctrl+X`), then build and start:
```bash
docker compose up -d --build
```
Verify everything is running and HTTPS works:
```bash
docker compose ps
curl -fsS https://your-domain.com/api/health
```
Visit `https://your-domain.com` in your browser and `https://your-domain.com/admin` to sign in with Google!

---

## Step 8: GitHub Actions CI/CD Secrets (Optional Auto-Deploy)
In your GitHub repository -> **Settings -> Secrets and variables -> Actions**, add:
- `ORACLE_HOST`: Your VM's public IP address
- `ORACLE_USER`: `ubuntu`
- `ORACLE_SSH_KEY`: Contents of your private SSH key file (`ssh-key-*.key`)

Every push to `main` will automatically run lint, typecheck, `npm audit`, unit tests, Playwright E2E tests, build multi-arch Docker images (`linux/arm64` + `linux/amd64`) to GHCR, and deploy to your Oracle VM!
