# oucn-site

Landing page for [oucn.org](https://oucn.org).

## Highlights

- **Spatial Dark Aesthetic**: Obsidian glass surfaces, bespoke Codex-generated 3D optical sculpture & horizon artwork, and interactive Canvas 3D particle starfield with warp mode.
- **Zero-Bloat & Strict Security**:
  - Zero third-party CDN scripts or trackers.
  - Zero `innerHTML` / inline scripts / inline event handlers.
  - Hardened Nginx unprivileged container with strict CSP (`script-src 'self'`, `style-src 'self'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, and `GET/HEAD`-only method allow-list.
- **Interactive Signal Console**: Press `K` (or `Ctrl/Cmd+K`) to open the built-in command console (`status`, `warp`, `spectrum`, `architecture`, `help`).

## Local Preview

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

## Container Build

```bash
podman build -t ghcr.io/ioucode/oucn-site:latest .
```
