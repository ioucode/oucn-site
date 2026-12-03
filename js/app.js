const THEMES = [
  { id: "aurora", label: "AURORA", colorA: "34, 211, 238", colorB: "99, 102, 241" },
  { id: "solar", label: "SOLAR", colorA: "52, 211, 153", colorB: "245, 158, 11" },
  { id: "crimson", label: "CRIMSON", colorA: "251, 113, 133", colorB: "168, 85, 247" },
];

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let themeIndex = 0;
let warpUntil = 0;

function getCurrentTheme() {
  return THEMES[themeIndex];
}

function appendLogLine(container, text, tone = "log-muted") {
  const line = document.createElement("div");
  line.className = `log-line ${tone}`;
  line.textContent = text;
  container.appendChild(line);
  container.scrollTop = container.scrollHeight;
}

/* 1. Interactive 3D Starfield / Spatial Particle Canvas */
function initSpaceCanvas() {
  const canvas = document.getElementById("space-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  const pointer = { x: 0, y: 0, active: false };
  const particles = [];
  const COUNT = reducedMotion ? 45 : 115;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnParticle() {
    return {
      x: (Math.random() - 0.5) * width * 1.4,
      y: (Math.random() - 0.5) * height * 1.4,
      z: Math.random() * 1100 + 100,
      size: Math.random() * 1.8 + 0.6,
      tint: Math.random() > 0.45 ? "A" : "B",
    };
  }

  resize();
  for (let i = 0; i < COUNT; i += 1) {
    particles.push(spawnParticle());
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener(
    "pointermove",
    (ev) => {
      pointer.x = ev.clientX;
      pointer.y = ev.clientY;
      pointer.active = true;
    },
    { passive: true }
  );
  window.addEventListener(
    "pointerleave",
    () => {
      pointer.active = false;
    },
    { passive: true }
  );

  function renderFrame(now) {
    const isWarping = now < warpUntil;
    const speed = reducedMotion ? 0 : isWarping ? 26 : 1.15;
    const theme = getCurrentTheme();

    ctx.fillStyle = isWarping ? "rgba(4, 6, 13, 0.24)" : "rgba(4, 6, 13, 0.48)";
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const focal = 420;
    const projected = [];

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      const prevZ = p.z;
      p.z -= speed;

      if (p.z <= 12) {
        p.x = (Math.random() - 0.5) * width * 1.4;
        p.y = (Math.random() - 0.5) * height * 1.4;
        p.z = 1150;
      }

      const scale = focal / p.z;
      let sx = cx + p.x * scale;
      let sy = cy + p.y * scale;

      if (pointer.active && !reducedMotion) {
        const dx = pointer.x - sx;
        const dy = pointer.y - sy;
        const distSq = dx * dx + dy * dy;
        if (distSq < 26000) {
          const pull = (1 - distSq / 26000) * 14;
          sx -= (dx / Math.sqrt(distSq + 1)) * pull;
          sy -= (dy / Math.sqrt(distSq + 1)) * pull;
        }
      }

      const alpha = Math.max(0.08, Math.min(0.95, 1 - p.z / 1200));
      const rgb = p.tint === "A" ? theme.colorA : theme.colorB;

      if (isWarping && prevZ > p.z) {
        const prevScale = focal / Math.min(prevZ + 45, 1200);
        const px = cx + p.x * prevScale;
        const py = cy + p.y * prevScale;
        ctx.strokeStyle = `rgba(${rgb}, ${alpha * 0.85})`;
        ctx.lineWidth = Math.max(0.8, p.size * scale * 0.9);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.7, p.size * scale * 0.75), 0, Math.PI * 2);
        ctx.fill();
      }

      if (sx > -40 && sx < width + 40 && sy > -40 && sy < height + 40) {
        projected.push({ x: sx, y: sy, rgb, alpha });
      }
    }

    if (!isWarping && !reducedMotion) {
      const maxDist = 115;
      for (let i = 0; i < projected.length; i += 1) {
        const a = projected[i];
        for (let j = i + 1; j < projected.length; j += 1) {
          const b = projected[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < maxDist) {
            const lineAlpha = (1 - d / maxDist) * 0.14;
            ctx.strokeStyle = `rgba(${a.rgb}, ${lineAlpha})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
    }

    if (!reducedMotion) {
      window.requestAnimationFrame(renderFrame);
    }
  }

  ctx.clearRect(0, 0, width, height);
  window.requestAnimationFrame(renderFrame);
}

/* 2. Spotlight, 3D Tilt Cards & Magnetic Buttons */
function initInteractiveSurfaces() {
  if (reducedMotion) return;

  const cards = document.querySelectorAll(".spotlight-card");
  cards.forEach((card) => {
    card.addEventListener("pointermove", (ev) => {
      const rect = card.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -5;
      const ry = ((x / rect.width) - 0.5) * 5;
      card.style.setProperty("--mx", `${x.toFixed(1)}px`);
      card.style.setProperty("--my", `${y.toFixed(1)}px`);
      card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });

  const magnetics = document.querySelectorAll(".magnetic");
  magnetics.forEach((btn) => {
    btn.addEventListener("pointermove", (ev) => {
      const rect = btn.getBoundingClientRect();
      const dx = (ev.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (ev.clientY - (rect.top + rect.height / 2)) * 0.16;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    });
  });

  const heroVisual = document.getElementById("hero-visual");
  if (heroVisual) {
    const frame = heroVisual.querySelector(".visual-frame");
    heroVisual.addEventListener("pointermove", (ev) => {
      if (!frame) return;
      const rect = heroVisual.getBoundingClientRect();
      const rx = ((ev.clientY - rect.top) / rect.height - 0.5) * -8;
      const ry = ((ev.clientX - rect.left) / rect.width - 0.5) * 8;
      frame.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      frame.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    });
    heroVisual.addEventListener("pointerleave", () => {
      if (!frame) return;
      frame.style.setProperty("--rx", "0deg");
      frame.style.setProperty("--ry", "0deg");
    });
  }
}

/* 3. Reveal on Scroll & Animated Counters */
function animateCounter(el) {
  const target = Number(el.getAttribute("data-counter"));
  if (!Number.isFinite(target)) return;
  const decimals = Number(el.getAttribute("data-decimals") || "0");
  const suffix = el.getAttribute("data-suffix") || "";
  const duration = 900;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    el.textContent = `${value.toFixed(decimals)}${suffix}`;
    if (progress < 1) {
      window.requestAnimationFrame(tick);
    } else {
      el.textContent = `${target.toFixed(decimals)}${suffix}`;
    }
  }
  window.requestAnimationFrame(tick);
}

function initReveal() {
  const nodes = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    nodes.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          entry.target.querySelectorAll("[data-counter]").forEach(animateCounter);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  nodes.forEach((el) => observer.observe(el));
}

/* 4. Live Client Telemetry */
function initTelemetry() {
  const viewportEl = document.getElementById("tel-viewport");
  const clockEl = document.getElementById("tel-clock");
  const protoEl = document.getElementById("tel-proto");

  function updateViewport() {
    if (viewportEl) {
      viewportEl.textContent = `${window.innerWidth} x ${window.innerHeight}`;
    }
  }

  function updateClock() {
    if (clockEl) {
      const now = new Date();
      const hh = String(now.getUTCHours()).padStart(2, "0");
      const mm = String(now.getUTCMinutes()).padStart(2, "0");
      const ss = String(now.getUTCSeconds()).padStart(2, "0");
      clockEl.textContent = `${hh}:${mm}:${ss} UTC`;
    }
  }

  if (protoEl) {
    protoEl.textContent = window.location.protocol === "https:" ? "HTTPS / TLS 1.3" : "LOCAL / PREVIEW";
  }

  updateViewport();
  updateClock();
  window.addEventListener("resize", updateViewport, { passive: true });
  window.setInterval(updateClock, 1000);
}

/* 5. Theme & Warp Controls */
function cycleSpectrum() {
  themeIndex = (themeIndex + 1) % THEMES.length;
  const theme = getCurrentTheme();
  document.documentElement.setAttribute("data-theme", theme.id);

  const telTheme = document.getElementById("tel-theme");
  if (telTheme) {
    telTheme.textContent = theme.label;
  }

  const inlineLog = document.getElementById("inline-console-log");
  if (inlineLog) {
    appendLogLine(inlineLog, `[SPECTRUM] Switched palette -> ${theme.label}`, "log-accent");
  }
  return theme;
}

function engageWarp() {
  warpUntil = performance.now() + 3200;
  const inlineLog = document.getElementById("inline-console-log");
  if (inlineLog) {
    appendLogLine(inlineLog, "[WARP] Hyperdrive pulse engaged (3.2s)...", "log-ok");
  }
}

/* 6. Interactive Signal Console Modal */
function initConsoleModal() {
  const modal = document.getElementById("command-modal");
  const output = document.getElementById("modal-output");
  const form = document.getElementById("command-form");
  const input = document.getElementById("command-input");
  const closeBtn = document.getElementById("modal-close");
  const triggers = [
    document.getElementById("console-trigger"),
    document.getElementById("open-console-hero"),
    document.getElementById("preview-open-btn"),
  ].filter(Boolean);

  if (!modal || !output || !form || !input) return;

  function seedWelcome() {
    output.replaceChildren();
    appendLogLine(output, "OUCN Signal Console v1.0 · Zero-trust static runtime", "log-accent");
    appendLogLine(output, 'Type "help" for available commands.', "log-muted");
  }

  function openModal() {
    modal.hidden = false;
    if (output.childElementCount === 0) {
      seedWelcome();
    }
    window.setTimeout(() => input.focus(), 20);
  }

  function closeModal() {
    modal.hidden = true;
  }

  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    appendLogLine(output, `> ${cmd}`, "log-muted");

    switch (cmd) {
      case "help":
        appendLogLine(output, "Commands: status | warp | spectrum | architecture | clear | help", "log-accent");
        break;
      case "status":
        appendLogLine(output, "[OK] Host: oucn.org · Edge: Cloudflare AOP mTLS · Origin: k3s Gateway", "log-ok");
        appendLogLine(output, `[OK] Spectrum: ${getCurrentTheme().label} · Viewport: ${window.innerWidth}x${window.innerHeight}`, "log-ok");
        break;
      case "warp":
        engageWarp();
        appendLogLine(output, "[OK] Starfield warp pulse triggered for 3.2s.", "log-ok");
        break;
      case "spectrum": {
        const next = cycleSpectrum();
        appendLogLine(output, `[OK] Spectrum shifted to ${next.label}.`, "log-ok");
        break;
      }
      case "architecture":
        appendLogLine(output, "Cloudflare Edge (Strict TLS + AOP mTLS) -> Traefik Gateway API -> Nginx Unprivileged", "log-accent");
        appendLogLine(output, "Security: Strict CSP (no unsafe-inline/eval), X-Frame-Options: DENY, Zero CDN deps.", "log-ok");
        break;
      case "clear":
        seedWelcome();
        break;
      default:
        appendLogLine(output, `Unknown command "${cmd}". Type "help" to list commands.`, "log-muted");
        break;
    }
  }

  triggers.forEach((btn) => btn.addEventListener("click", openModal));
  if (closeBtn) closeBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (ev) => {
    if (ev.target === modal) closeModal();
  });

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    runCommand(input.value);
    input.value = "";
  });

  modal.querySelectorAll(".hint-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const cmd = chip.getAttribute("data-cmd") || "";
      runCommand(cmd);
      input.focus();
    });
  });

  window.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !modal.hidden) {
      closeModal();
      return;
    }
    const tag = document.activeElement?.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable;
    if ((ev.key === "k" || ev.key === "K") && (ev.metaKey || ev.ctrlKey || !isTyping)) {
      ev.preventDefault();
      if (modal.hidden) {
        openModal();
      } else {
        closeModal();
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initSpaceCanvas();
  initInteractiveSurfaces();
  initReveal();
  initTelemetry();
  initConsoleModal();

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) themeBtn.addEventListener("click", cycleSpectrum);

  const warpBtn = document.getElementById("warp-btn");
  if (warpBtn) warpBtn.addEventListener("click", engageWarp);
});
