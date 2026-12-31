# Deployment Guide — Online Business (`haano.tech`)

## Target Infrastructure
- **Provider:** Hostinger KVM 1 VPS
- **OS:** Ubuntu 24.04 LTS
- **IP Address:** `191.45.20.247`
- **SSH User:** `root`
- **SSH Port:** `22`
- **Domain:** `haano.tech` (A record `@` -> `191.45.20.247`)
- **App Path:** `/var/www/online-business`
- **Process Manager:** `pm2` (process name: `haano`, port `3000`)
- **Reverse Proxy & SSL:** `nginx` + `certbot`

## Database (MongoDB Atlas)
- Cluster: `Cluster0`
- Ensure `191.45.20.247/32` is **Active** in Network Access.

## Security Rules for Claude Code
1. Read connection values from `.env.local` (or a local untracked `.deploy.env` file if present). Never print secrets in logs or commit them to Git.
2. Verify DNS before running Certbot: `dig +short haano.tech @1.1.1.1` must return `191.45.20.247`.
3. Configure UFW to allow OpenSSH (`22`) and `Nginx Full` (`80`, `443`).
4. Install Node.js 22 LTS, `pm2`, `nginx`, and `certbot` if missing.
5. Build with `npm ci && npm run build`, start with `pm2`, and run `pm2 save`.
6. Configure Nginx reverse proxy to `http://127.0.0.1:3000`, validate with `nginx -t`, reload, then run `certbot --nginx -d haano.tech`.

## Verification Checklist
- `curl -I http://127.0.0.1:3000` -> `200` or `307`
- `pm2 status` -> `haano` is `online`
- `curl -I https://haano.tech` -> `200` or `307`