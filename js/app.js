const THEMES = [
  { id: "aurora", label: "AURORA", colorA: "34, 211, 238", colorB: "99, 102, 241" },
  { id: "solar", label: "SOLAR", colorA: "52, 211, 153", colorB: "245, 158, 11" },
  { id: "crimson", label: "CRIMSON", colorA: "251, 113, 133", colorB: "168, 85, 247" },
];

const DEMO_SCENARIOS = {
  reasoning: {
    prompt: "Design a lock-free ring buffer strategy for token streaming and verify its memory ordering invariants.",
    tags: ["Test-Time Compute", "RLVR", "Chain-of-Thought", "Formal Verification"],
    modeBadge: "CHAIN-OF-THOUGHT TRACE",
    metricsBadge: "SIMULATED · 6 STEPS",
    showVisual: false,
    showWave: false,
    lines: [
      { tone: "log-muted", text: "[THINK 01] Single-producer single-consumer (SPSC) queue avoids CAS contention." },
      { tone: "log-muted", text: "[THINK 02] Acquire-release pairing on head/tail indices prevents reordering." },
      { tone: "log-muted", text: "[THINK 03] Pad indices to 64-byte cache lines to eliminate false sharing." },
      { tone: "log-accent", text: "[VERIFY] Memory invariant checked: producer writes payload -> release(tail)." },
      { tone: "log-ok", text: "[OUTPUT] Throughput scales linearly with zero mutex locks under token bursts." },
      { tone: "log-text", text: "struct SpscRing { alignas(64) atomic<size_t> head; alignas(64) atomic<size_t> tail; };" },
    ],
  },
  vision: {
    prompt: "Analyze the spatial lighting, refractive geometry, and material cues in this synthesized latent sculpture.",
    tags: ["Native Vision Tokens", "Optical Caustics", "Diffusion Prior", "Codex ImageGen"],
    modeBadge: "MULTIMODAL SCENE PARSER",
    metricsBadge: "SIMULATED · 1664×936",
    showVisual: true,
    showWave: false,
    lines: [
      { tone: "log-accent", text: "[VISION] Tokenizing 1664×936 frame into hierarchical spatial patches..." },
      { tone: "log-muted", text: "[DEPTH] Central crystalline core suspended over low-luminance obsidian plane." },
      { tone: "log-muted", text: "[OPTICS] Dual-spectrum dispersion: cyan (#22d3ee) rim + indigo (#6366f1) subsurface glow." },
      { tone: "log-ok", text: "[SEMANTICS] Zero text artifacts · Balanced negative space for dark UI layering." },
      { tone: "log-text", text: "Style Vector: { lighting: 'macro_studio', contrast: 'high', palette: 'obsidian_aurora' }" },
    ],
  },
  agents: {
    prompt: "Audit oucn-site for CSP compliance, fix accessibility issues, and validate the container build.",
    tags: ["MCP Tooling", "Sandbox Execution", "Cross-Model Review", "GitOps"],
    modeBadge: "MULTI-AGENT EXECUTION GRAPH",
    metricsBadge: "SIMULATED · 4 AGENTS",
    showVisual: false,
    showWave: false,
    lines: [
      { tone: "log-accent", text: "[PLANNER] Decomposed task -> 1) Static Audit 2) Patch 3) Codex Review 4) OCI Digest" },
      { tone: "log-muted", text: "[TOOL:AST] Verified 0 innerHTML sinks, 0 inline scripts, strict CSP headers active." },
      { tone: "log-muted", text: "[REVIEW:CODEX] Flagged dialog focus trap & cache revalidation -> patch generated." },
      { tone: "log-ok", text: "[SANDBOX] node --check passed · multi-arch linux/amd64 + linux/arm64 image built." },
      { tone: "log-ok", text: "[DEPLOY] Pinned immutable sha256 digest and synced via Fleet GitOps." },
    ],
  },
  realtime: {
    prompt: "Stream multilingual voice synthesis with sub-200ms turn-taking and speculative token decoding.",
    tags: ["Speculative Decoding", "FP8 Serving", "PagedAttention", "WebRTC / H3"],
    modeBadge: "REALTIME STREAMING TELEMETRY",
    metricsBadge: "SIMULATED · 210 TOK/S",
    showVisual: false,
    showWave: true,
    lines: [
      { tone: "log-accent", text: "[AUDIO-IN] VAD speech endpoint detected -> streaming acoustic frames..." },
      { tone: "log-muted", text: "[DRAFT] Speculative draft model proposed 5 tokens -> 4/5 accepted by verifier." },
      { tone: "log-muted", text: "[KV-CACHE] Prefix cache hit (94.2%) via PagedAttention block sharing." },
      { tone: "log-ok", text: "[STREAM] First audio packet synthesized · Smooth barge-in interruption ready." },
      { tone: "log-text", text: "Pipeline: Acoustic Encoder -> Sparse MoE Decode -> Neural Vocoder (Edge H3)" },
    ],
  },
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let themeIndex = 0;
let warpUntil = 0;
let redrawStaticCanvas = null;
let activeDemoKey = "reasoning";
let activeStreamTimers = [];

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

/* 1. Interactive 3D Starfield Canvas */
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

  window.addEventListener(
    "resize",
    () => {
      resize();
      if (reducedMotion) {
        renderFrame(performance.now());
      }
    },
    { passive: true }
  );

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

  redrawStaticCanvas = () => {
    if (reducedMotion) {
      ctx.clearRect(0, 0, width, height);
      renderFrame(performance.now());
    }
  };

  ctx.clearRect(0, 0, width, height);
  window.requestAnimationFrame(renderFrame);
}

/* 2. Interactive AI Showcase Tabs */
function clearDemoTimers() {
  activeStreamTimers.forEach((id) => window.clearTimeout(id));
  activeStreamTimers = [];
}

function renderDemoScenario(key) {
  const scenario = DEMO_SCENARIOS[key];
  if (!scenario) return;
  activeDemoKey = key;
  clearDemoTimers();

  const promptEl = document.getElementById("demo-prompt-text");
  const tagsEl = document.getElementById("demo-tech-tags");
  const modeBadge = document.getElementById("demo-mode-badge");
  const metricsBadge = document.getElementById("demo-metrics-badge");
  const visualSlot = document.getElementById("demo-visual-slot");
  const waveSlot = document.getElementById("demo-wave-slot");
  const streamEl = document.getElementById("demo-stream-output");
  const stageEl = document.getElementById("demo-stage");

  document.querySelectorAll(".demo-tab").forEach((tab) => {
    const isMatch = tab.getAttribute("data-demo") === key;
    tab.classList.toggle("is-active", isMatch);
    tab.setAttribute("aria-selected", String(isMatch));
    tab.setAttribute("tabindex", isMatch ? "0" : "-1");
    if (isMatch && stageEl) {
      stageEl.setAttribute("aria-labelledby", tab.id);
    }
  });

  if (promptEl) promptEl.textContent = scenario.prompt;
  if (modeBadge) modeBadge.textContent = scenario.modeBadge;
  if (metricsBadge) metricsBadge.textContent = scenario.metricsBadge;
  if (visualSlot) visualSlot.hidden = !scenario.showVisual;
  if (waveSlot) waveSlot.hidden = !scenario.showWave;

  if (tagsEl) {
    tagsEl.replaceChildren();
    scenario.tags.forEach((tag) => {
      const li = document.createElement("li");
      li.textContent = tag;
      tagsEl.appendChild(li);
    });
  }

  if (!streamEl) return;
  streamEl.replaceChildren();

  if (reducedMotion) {
    scenario.lines.forEach((item) => appendLogLine(streamEl, item.text, item.tone));
    return;
  }

  scenario.lines.forEach((item, idx) => {
    const timerId = window.setTimeout(() => {
      appendLogLine(streamEl, item.text, item.tone);
    }, idx * 240);
    activeStreamTimers.push(timerId);
  });
}

function initDemoShowcase() {
  const tabs = Array.from(document.querySelectorAll(".demo-tab"));
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-demo");
      if (key) renderDemoScenario(key);
    });
    tab.addEventListener("keydown", (ev) => {
      let nextIndex = null;
      if (ev.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      else if (ev.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (ev.key === "Home") nextIndex = 0;
      else if (ev.key === "End") nextIndex = tabs.length - 1;
      if (nextIndex === null) return;
      ev.preventDefault();
      const targetTab = tabs[nextIndex];
      const key = targetTab.getAttribute("data-demo");
      if (key) renderDemoScenario(key);
      targetTab.focus();
    });
  });

  const replayBtn = document.getElementById("demo-replay");
  if (replayBtn) {
    replayBtn.addEventListener("click", () => renderDemoScenario(activeDemoKey));
  }

  renderDemoScenario(activeDemoKey);
}

/* 3. Spotlight, 3D Tilt Cards & Magnetic Buttons */
function initInteractiveSurfaces() {
  if (reducedMotion) return;

  const cards = document.querySelectorAll(".spotlight-card");
  cards.forEach((card) => {
    const isStaticShell = card.classList.contains("demo-shell");
    card.addEventListener("pointermove", (ev) => {
      const rect = card.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      card.style.setProperty("--mx", `${x.toFixed(1)}px`);
      card.style.setProperty("--my", `${y.toFixed(1)}px`);
      if (!isStaticShell) {
        const rx = ((y / rect.height) - 0.5) * -4.5;
        const ry = ((x / rect.width) - 0.5) * 4.5;
        card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      }
    });

    card.addEventListener("pointerleave", () => {
      if (!isStaticShell) {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      }
    });
  });

  const magnetics = document.querySelectorAll(".magnetic");
  magnetics.forEach((btn) => {
    btn.addEventListener("pointermove", (ev) => {
      const rect = btn.getBoundingClientRect();
      const dx = (ev.clientX - (rect.left + rect.width / 2)) * 0.14;
      const dy = (ev.clientY - (rect.top + rect.height / 2)) * 0.14;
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

/* 4. Progressive Reveal & Animated Counters */
function animateCounter(el) {
  const target = Number(el.getAttribute("data-counter"));
  if (!Number.isFinite(target)) return;
  const decimals = Number(el.getAttribute("data-decimals") || "0");
  const suffix = el.getAttribute("data-suffix") || "";
  const duration = 850;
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

  document.documentElement.classList.add("js-reveal");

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

/* 5. Live Client Telemetry */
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
    protoEl.textContent = window.location.protocol === "https:" ? "HTTPS (CLIENT)" : "HTTP (LOCAL)";
  }

  updateViewport();
  updateClock();
  window.addEventListener("resize", updateViewport, { passive: true });
  window.setInterval(updateClock, 1000);
}

/* 6. Theme & Warp Controls */
function cycleSpectrum() {
  themeIndex = (themeIndex + 1) % THEMES.length;
  const theme = getCurrentTheme();
  document.documentElement.setAttribute("data-theme", theme.id);

  if (redrawStaticCanvas) {
    redrawStaticCanvas();
  }

  const telTheme = document.getElementById("tel-theme");
  if (telTheme) {
    telTheme.textContent = theme.label;
  }
  return theme;
}

function engageWarp() {
  if (reducedMotion) return false;
  warpUntil = performance.now() + 3200;
  return true;
}

/* 7. Shared Dialog Helper */
function setBackgroundInert(isInert) {
  document.querySelectorAll("header, main, footer").forEach((el) => {
    el.inert = isInert;
  });
}

function openDialog(dialog, triggerEl, onFocus) {
  if (dialog.hasAttribute("open")) return;
  dialog._lastTrigger = triggerEl || document.activeElement;
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    setBackgroundInert(true);
    dialog.setAttribute("open", "");
    dialog.classList.add("is-fallback-open");
  }
  if (onFocus) {
    window.setTimeout(onFocus, 20);
  }
}

function closeDialog(dialog) {
  if (typeof dialog.close === "function" && dialog.open) {
    dialog.close();
    return;
  }
  if (dialog.hasAttribute("open")) {
    dialog.removeAttribute("open");
    dialog.classList.remove("is-fallback-open");
    setBackgroundInert(false);
    if (dialog._lastTrigger && typeof dialog._lastTrigger.focus === "function") {
      dialog._lastTrigger.focus();
    }
  }
}

function bindDialogLifecycle(dialog, closeBtn) {
  if (closeBtn) closeBtn.addEventListener("click", () => closeDialog(dialog));
  dialog.addEventListener("click", (ev) => {
    if (ev.target === dialog) closeDialog(dialog);
  });
  dialog.addEventListener("close", () => {
    if (dialog._lastTrigger && typeof dialog._lastTrigger.focus === "function") {
      dialog._lastTrigger.focus();
    }
  });
}

/* 8. Interactive Playground Console Modal */
function initConsoleModal() {
  const modal = document.getElementById("command-modal");
  const output = document.getElementById("modal-output");
  const form = document.getElementById("command-form");
  const input = document.getElementById("command-input");
  const closeBtn = document.getElementById("modal-close");
  const triggers = [
    document.getElementById("console-trigger"),
    document.getElementById("open-console-hero"),
  ].filter(Boolean);

  if (!modal || !output || !form || !input) return;

  function seedWelcome() {
    output.replaceChildren();
    appendLogLine(output, "OUCN AI Interactive Playground · Client-side simulation", "log-accent");
    appendLogLine(output, 'Try "models", "stack", "demo agents", "warp", "spectrum", or "help".', "log-muted");
  }

  function openPlayground(triggerEl) {
    if (output.childElementCount === 0) seedWelcome();
    openDialog(modal, triggerEl, () => input.focus());
  }

  bindDialogLifecycle(modal, closeBtn);

  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    appendLogLine(output, `> ${cmd}`, "log-muted");

    if (cmd.startsWith("demo ")) {
      const target = cmd.slice(5).trim();
      if (Object.prototype.hasOwnProperty.call(DEMO_SCENARIOS, target)) {
        renderDemoScenario(target);
        appendLogLine(output, `[OK] Switched Live Demo stage to "${target}".`, "log-ok");
      } else {
        appendLogLine(output, 'Available demos: reasoning | vision | agents | realtime', "log-muted");
      }
      return;
    }

    switch (cmd) {
      case "help":
        appendLogLine(output, "Commands: models | stack | demo <name> | warp | spectrum | status | clear", "log-accent");
        break;
      case "models":
        appendLogLine(output, "[MODEL PROFILE] OUCN-1 Omni · Sparse MoE · 1M+ Context · Native Vision/Audio", "log-ok");
        appendLogLine(output, "[MODEL PROFILE] OUCN-1 Reasoner · RLVR + Test-Time Compute Search", "log-ok");
        break;
      case "stack":
        appendLogLine(output, "[AI STACK] Sparse MoE + Ring Attention + RLVR + FP8 PagedAttention + MCP Agents", "log-accent");
        appendLogLine(output, "[WEB STACK] Zero-CDN Vanilla ES Modules + Canvas 3D + Strict CSP + CF AOP mTLS", "log-ok");
        break;
      case "status": {
        const origin = window.location.origin || "local";
        const proto = window.location.protocol.replace(":", "").toUpperCase();
        appendLogLine(output, `[CLIENT] Origin: ${origin} · Protocol: ${proto}`, "log-ok");
        appendLogLine(output, `[CLIENT] Spectrum: ${getCurrentTheme().label} · Viewport: ${window.innerWidth}x${window.innerHeight}`, "log-ok");
        break;
      }
      case "warp":
        if (engageWarp()) {
          appendLogLine(output, "[OK] Starfield warp pulse triggered for 3.2s.", "log-ok");
        } else {
          appendLogLine(output, "[INFO] Warp skipped because prefers-reduced-motion is enabled.", "log-muted");
        }
        break;
      case "spectrum": {
        const next = cycleSpectrum();
        appendLogLine(output, `[OK] Spectrum shifted to ${next.label}.`, "log-ok");
        break;
      }
      case "clear":
        seedWelcome();
        break;
      default:
        appendLogLine(output, `Unknown command "${cmd}". Type "help" to list commands.`, "log-muted");
        break;
    }
  }

  triggers.forEach((btn) => btn.addEventListener("click", () => openPlayground(btn)));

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
    if (ev.key === "Escape" && modal.hasAttribute("open") && typeof modal.showModal !== "function") {
      ev.preventDefault();
      closeDialog(modal);
      return;
    }
    if ((ev.key === "k" || ev.key === "K") && (ev.metaKey || ev.ctrlKey)) {
      ev.preventDefault();
      if (modal.hasAttribute("open")) {
        closeDialog(modal);
      } else {
        openPlayground(document.activeElement);
      }
    }
  });
}

/* 9. Artwork Lightbox Modal */
function initLightbox() {
  const dialog = document.getElementById("lightbox-modal");
  const closeBtn = document.getElementById("lightbox-close");
  const titleEl = document.getElementById("lightbox-title");
  const imgEl = document.getElementById("lightbox-img");
  const metaEl = document.getElementById("lightbox-meta");
  const promptEl = document.getElementById("lightbox-prompt");

  if (!dialog || !titleEl || !imgEl || !metaEl || !promptEl) return;

  bindDialogLifecycle(dialog, closeBtn);

  document.querySelectorAll(".gallery-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = btn.getAttribute("data-lightbox-src") || "";
      const title = btn.getAttribute("data-lightbox-title") || "Artwork Preview";
      const meta = btn.getAttribute("data-lightbox-meta") || "";
      const prompt = btn.getAttribute("data-lightbox-prompt") || "";
      if (!src.startsWith("/assets/")) return;

      titleEl.textContent = title.toUpperCase();
      imgEl.src = src;
      imgEl.alt = title;
      metaEl.textContent = meta;
      promptEl.textContent = prompt;
      openDialog(dialog, btn, () => closeBtn && closeBtn.focus());
    });
  });

  window.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && dialog.hasAttribute("open") && typeof dialog.showModal !== "function") {
      ev.preventDefault();
      closeDialog(dialog);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initSpaceCanvas();
  initDemoShowcase();
  initInteractiveSurfaces();
  initReveal();
  initTelemetry();
  initConsoleModal();
  initLightbox();

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) themeBtn.addEventListener("click", cycleSpectrum);

  const warpBtn = document.getElementById("warp-btn");
  if (warpBtn) warpBtn.addEventListener("click", engageWarp);
});
