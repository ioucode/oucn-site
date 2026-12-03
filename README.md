# oucn-site

Frontier AI showcase & technology landing page for [oucn.org](https://oucn.org).

## Highlights

- **Frontier AI Showcase**: Interactive multi-modality demo stage (Reasoning, Multimodal Vision, Agentic Flow, Realtime Stream), Codex ImageGen visual studio with lightbox inspection, modern AI technology stack (Sparse MoE, RLVR, FP8 PagedAttention, MCP Agents), and illustrative capability profiles.
- **Spatial Interactive UI**: Native Canvas 3D particle starfield with warp mode, 3D tilt & spotlight cards, magnetic controls, three color spectra (`Aurora`, `Solar`, `Crimson`), and an interactive `Ctrl/Cmd+K` Playground modal.
- **Zero-Bloat & Hardened Security**:
  - Zero third-party CDN scripts or trackers.
  - Zero `innerHTML` / inline scripts / inline event handlers.
  - Non-root read-only Nginx container with strict CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, and `GET/HEAD`-only method allow-list.

## Local Preview

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```
