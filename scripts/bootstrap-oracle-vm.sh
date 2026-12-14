#!/usr/bin/env bash
set -euo pipefail

# Oracle Cloud Always Free Ubuntu 24.04 VM Bootstrap Script
# Run as root or via: sudo bash scripts/bootstrap-oracle-vm.sh

if [ "$(id -u)" -ne 0 ]; then
  echo "Please run as root (sudo bash scripts/bootstrap-oracle-vm.sh)"
  exit 1
fi

echo "==> 1. Updating system packages..."
export DEBIAN_FRONTEND=noninteractive
apt-get update && apt-get upgrade -y
apt-get install -y ca-certificates curl gnupg fail2ban unattended-upgrades iptables-persistent netfilter-persistent

echo "==> 2. Configuring 2 GB swap (vital for 1 GB AMD micro or memory spikes)..."
if ! swapon --show | grep -q '/swapfile'; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
  sysctl vm.swappiness=10
  echo 'vm.swappiness=10' >> /etc/sysctl.conf
fi

echo "==> 3. Installing Docker Engine & Docker Compose plugin..."
if ! command -v docker >/dev/null 2>&1; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  ARCH="$(dpkg --print-architecture)"
  CODENAME="$(. /etc/os-release && echo "$VERSION_CODENAME")"
  echo "deb [arch=${ARCH} signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${CODENAME} stable" > /etc/apt/sources.list.d/docker.list
  apt-get update
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi

usermod -aG docker "${SUDO_USER:-ubuntu}" || true

echo "==> 4. Opening HTTP (80) & HTTPS (443) in Oracle Ubuntu iptables..."
# OCI Ubuntu images include a REJECT rule in iptables INPUT chain by default; insert before REJECT
REJECT_LINE="$(iptables -L INPUT --line-numbers -n | awk '$2 == "REJECT" { print $1; exit }')"
insert_before_reject() {
  if [ -n "$REJECT_LINE" ]; then
    iptables -I INPUT "$REJECT_LINE" "$@"
  else
    iptables -A INPUT "$@"
  fi
}
iptables -C INPUT -p tcp --dport 80 -j ACCEPT 2>/dev/null || insert_before_reject -m state --state NEW -p tcp --dport 80 -j ACCEPT
iptables -C INPUT -p tcp --dport 443 -j ACCEPT 2>/dev/null || insert_before_reject -m state --state NEW -p tcp --dport 443 -j ACCEPT
iptables -C INPUT -p udp --dport 443 -j ACCEPT 2>/dev/null || insert_before_reject -m state --state NEW -p udp --dport 443 -j ACCEPT
netfilter-persistent save

echo "==> 5. Enabling unattended security updates & fail2ban..."
dpkg-reconfigure -f noninteractive unattended-upgrades || true
systemctl enable --now fail2ban

echo "==> 6. Hardening SSH (key-only authentication, disable root password login)..."
SSHD_CONF="/etc/ssh/sshd_config.d/99-hardening.conf"
cat <<'EOF' > "$SSHD_CONF"
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
PubkeyAuthentication yes
MaxAuthTries 4
EOF
systemctl reload ssh || systemctl reload sshd || true

echo "==> Bootstrap complete! Re-login so docker group permissions apply."
