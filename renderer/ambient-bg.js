/* Dailo ambient canvas background engine — Obsidian Black (default) | Aurora | Gradient ASCII.
   Pure 2D Canvas, zero external dependencies, mouse + click reactive, 0% CPU when disabled or hidden. */
window.DailoAmbient = (function () {
  "use strict";

  const AURORA_PRESETS = {
    cyber: { label: "Aurora Neon", stops: ["#5227FF", "#7CFF67", "#38BDF8"] },
    arctic: { label: "Ice Blue", stops: ["#1E3FD8", "#C7D7EE", "#38BDF8"] },
    amethyst: { label: "Amethyst", stops: ["#6D28D9", "#F2D2F5", "#4F46E5"] },
    ember: { label: "Solaris", stops: ["#EA580C", "#F59E0B", "#9333EA"] }
  };

  const ASCII_PRESETS = {
    cyber: ["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"],
    arctic: ["#3b82f6", "#c7d7ee", "#f8fafc", "#60a5fa"],
    amethyst: ["#7c3aed", "#f2d2f5", "#c4b5fd", "#6366f1"],
    ember: ["#ea580c", "#ffedd5", "#fb923c", "#f59e0b"]
  };

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let cfg = { mode: "black", preset: "arctic", intensity: 0.55, speed: 1.0 };
  let lastKey = "";
  let w = 0, h = 0, dpr = 1;
  let mouseX = 0.5, mouseY = 0.45;
  let ripples = [];
  let startTime = performance.now();

  function ensureCanvas() {
    if (canvas) return canvas;
    canvas = document.getElementById("dailoAmbientCanvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "dailoAmbientCanvas";
      const host = document.querySelector(".win") || document.body;
      canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:1;transition:opacity .35s ease;";
      host.prepend(canvas);
    }
    ctx = canvas.getContext("2d");
    const onResize = () => {
      const host = canvas.parentElement || document.body;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = host.clientWidth || window.innerWidth || 1280;
      h = host.clientHeight || window.innerHeight || 800;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    onResize();
    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", (e) => {
      if (cfg.mode === "black") return;
      mouseX = e.clientX / Math.max(1, w);
      mouseY = e.clientY / Math.max(1, h);
    }, { passive: true });
    window.addEventListener("mousedown", (e) => {
      if (cfg.mode !== "ascii") return;
      ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (ripples.length > 4) ripples.shift();
    }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) { cancelAnimationFrame(rafId); rafId = null; }
      else if (!document.hidden && cfg.mode !== "black" && !rafId) { loop(); }
    });
    return canvas;
  }

  function hexRgb(hex) {
    const h = String(hex || "#38bdf8").replace("#", "");
    const n = parseInt(h.length === 3 ? h.split("").map(c => c + c).join("") : h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function lerpColor(stops, t) {
    const clamped = Math.max(0, Math.min(1, t));
    const idx = clamped * (stops.length - 1);
    const i0 = Math.floor(idx);
    const i1 = Math.min(stops.length - 1, i0 + 1);
    const f = idx - i0;
    const c0 = hexRgb(stops[i0]);
    const c1 = hexRgb(stops[i1]);
    return [
      Math.round(c0[0] + (c1[0] - c0[0]) * f),
      Math.round(c0[1] + (c1[1] - c0[1]) * f),
      Math.round(c0[2] + (c1[2] - c0[2]) * f)
    ];
  }

  function drawAurora(t) {
    const preset = AURORA_PRESETS[cfg.preset] || AURORA_PRESETS.arctic;
    const stops = preset.stops;
    const amp = 0.55 + cfg.intensity * 0.85;
    const alphaBase = 0.24 + cfg.intensity * 0.52;
    const mxShift = (mouseX - 0.5) * 90;
    const myShift = (mouseY - 0.5) * 55;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.fillStyle = "#08090c";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "screen";
    ctx.filter = "blur(46px)";

    // Three fluid horizontal northern-light ribbons (smooth continuous paths, zero striping)
    for (let layer = 0; layer < 3; layer++) {
      const baseTop = h * (0.04 + layer * 0.11) + myShift * (0.25 + layer * 0.15);
      const ribbonH = h * (0.28 + layer * 0.08);
      const grad = ctx.createLinearGradient(0, 0, w, ribbonH + 120);
      stops.forEach((hex, idx) => {
        const [r, g, b] = hexRgb(hex);
        const pos = Math.max(0, Math.min(1, (idx / Math.max(1, stops.length - 1)) + Math.sin(t * 0.25 + layer) * 0.12));
        const a = (alphaBase * (layer === 0 ? 0.92 : layer === 1 ? 0.68 : 0.48)).toFixed(3);
        grad.addColorStop(pos, `rgba(${r},${g},${b},${a})`);
      });

      ctx.beginPath();
      ctx.moveTo(-80, -80);
      const steps = 24;
      for (let i = 0; i <= steps; i++) {
        const nx = i / steps;
        const x = -80 + nx * (w + 160);
        const w1 = Math.sin(nx * 4.4 + t * (0.7 + layer * 0.18) + layer * 2.1 + mxShift * 0.015) * 48 * amp;
        const w2 = Math.cos(nx * 2.3 - t * 0.52 + layer * 1.3) * 32 * amp;
        ctx.lineTo(x, baseTop + ribbonH + w1 + w2);
      }
      ctx.lineTo(w + 80, -80);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }

    ctx.filter = "none";
    ctx.restore();
  }

  const GLYPHS = " =+xX0S8#@";
  function drawAscii(now, t) {
    const cols = ASCII_PRESETS[cfg.preset] || ASCII_PRESETS.arctic;
    const cell = 18;
    const nCols = Math.ceil(w / cell);
    const nRows = Math.ceil(h / cell);
    const alpha = 0.28 + cfg.intensity * 0.62;

    ctx.fillStyle = "#08090c";
    ctx.fillRect(0, 0, w, h);
    ctx.font = "600 13px 'JetBrainsMono', 'Inter', ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Clean expired ripples
    ripples = ripples.filter(rp => (now - rp.t) < 1400);

    for (let ry = 0; ry < nRows; ry++) {
      const ny = ry / Math.max(1, nRows);
      // Horizon bias + gentle vertical glow distribution matching GradientASCII shape="horizon"
      const horizonBias = Math.exp(-Math.pow((ny - 0.62) * 2.35, 2));
      for (let rx = 0; rx < nCols; rx++) {
        const nx = rx / Math.max(1, nCols);
        const px = rx * cell + cell * 0.5;
        const py = ry * cell + cell * 0.5;

        const field = (Math.sin(nx * 5.4 + t * 0.85 + Math.cos(ny * 3.1 - t * 0.5))
                     + Math.cos(ny * 4.8 - t * 0.72 + nx * 2.6)) * 0.25 + 0.5;
        let energy = field * (0.28 + 0.72 * horizonBias);

        // Mouse scramble + glow radius
        const md = Math.hypot((px - mouseX * w) / w, (py - mouseY * h) / h);
        if (md < 0.14) energy = Math.min(1, energy + (1 - md / 0.14) * 0.45);

        // Click wave ripples
        for (const rp of ripples) {
          const age = (now - rp.t) / 1000;
          const dist = Math.hypot(px - rp.x, py - rp.y);
          const ringDist = Math.abs(dist - age * 420);
          if (ringDist < 55) energy = Math.min(1, energy + (1 - ringDist / 55) * 0.5);
        }

        if (energy < 0.16) continue;
        const gIdx = Math.min(GLYPHS.length - 1, Math.floor(energy * GLYPHS.length));
        const ch = GLYPHS[gIdx];
        if (ch === " ") continue;

        const [r, g, b] = lerpColor(cols, energy);
        const a = Math.min(0.95, alpha * (0.35 + energy * 0.85));
        ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(2)})`;
        ctx.fillText(ch, px, py);
      }
    }
  }

  function loop() {
    if (cfg.mode === "black" || document.hidden) { rafId = null; return; }
    const now = performance.now();
    const t = ((now - startTime) / 1000) * Math.max(0.2, Math.min(2.5, cfg.speed || 1));
    if (cfg.mode === "aurora") drawAurora(t);
    else if (cfg.mode === "ascii") drawAscii(now, t);
    rafId = requestAnimationFrame(loop);
  }

  function apply(next = {}) {
    const mode = ["black", "aurora", "ascii"].includes(next.mode) ? next.mode : "black";
    const preset = AURORA_PRESETS[next.preset] ? next.preset : "arctic";
    const intensity = Number.isFinite(Number(next.intensity)) ? Math.max(0.15, Math.min(1, Number(next.intensity))) : 0.55;
    const speed = Number.isFinite(Number(next.speed)) ? Math.max(0.2, Math.min(2.2, Number(next.speed))) : 1.0;
    const key = `${mode}|${preset}|${intensity.toFixed(2)}|${speed.toFixed(2)}`;
    cfg = { mode, preset, intensity, speed };

    ensureCanvas();
    if (mode === "black") {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (ctx) ctx.clearRect(0, 0, w, h);
      canvas.style.opacity = "0";
      document.body.classList.remove("has-ambient");
      lastKey = key;
      return;
    }

    canvas.style.opacity = "1";
    document.body.classList.add("has-ambient");
    if (!rafId || key !== lastKey) {
      lastKey = key;
      if (!rafId) loop();
    }
  }

  return { apply, presets: AURORA_PRESETS };
})();
