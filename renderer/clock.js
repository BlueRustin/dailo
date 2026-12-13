/* Dailo clock engine — nine faces: dots | flip | text | seg | mono | ring | split | meter | ticks
   Shared by widget and dashboard. Pure DOM, theme-aware via CSS vars. */
window.DailoClock = (function () {
  "use strict";

  const G = {
    "0": ["01110","10001","10011","10101","11001","10001","01110"],
    "1": ["00100","01100","00100","00100","00100","00100","01110"],
    "2": ["01110","10001","00001","00010","00100","01000","11111"],
    "3": ["11111","00010","00100","00010","00001","10001","01110"],
    "4": ["00010","00110","01010","10010","11111","00010","00010"],
    "5": ["11111","10000","11110","00001","00001","10001","01110"],
    "6": ["00110","01000","10000","11110","10001","10001","01110"],
    "7": ["11111","00001","00010","00100","01000","01000","01000"],
    "8": ["01110","10001","10001","01110","10001","10001","01110"],
    "9": ["01110","10001","10001","01111","00001","00010","01100"]
  };

  const SEG = {
    "0": "abcdef", "1": "bc",     "2": "abged",  "3": "abgcd", "4": "fgbc",
    "5": "afgcd",  "6": "afgedc", "7": "abc",    "8": "abcdefg", "9": "abfgcd"
  };
  const SEGPTS = {
    a: "3,3 23,3 19.5,6.5 6.5,6.5",
    b: "23.5,3.5 23.5,21 20,17.5 20,7",
    c: "23.5,23 23.5,40.5 20,37 20,26.5",
    d: "3,41 6.5,37.5 19.5,37.5 23,41",
    e: "2.5,23 6,26.5 6,37 2.5,40.5",
    f: "2.5,3.5 6,7 6,17.5 2.5,21",
    g: "4,22 8,20 18,20 22,22 18,24 8,24"
  };
  const SVGNS = "http://www.w3.org/2000/svg";

  function el(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  function build(host, style) {
    host.innerHTML = "";
    host.className = "matrix style-" + style;
    const ctx = { style, host, digits: [], prev: ["", "", "", ""], colon: null, ringArc: null, ringTime: null, monoLeft: null, monoRight: null, monoUnitL: null, monoUnitR: null };

    if (style === "mono") {
      const capL = el("div", "mono-cap");
      const valL = el("span", "mono-val", "25");
      const unitL = el("span", "mono-unit", "MIN");
      capL.appendChild(valL); capL.appendChild(unitL);

      const c = el("div", "colon mono-colon");
      c.innerHTML = "<i></i><i></i>";

      const capR = el("div", "mono-cap");
      const valR = el("span", "mono-val", "00");
      const unitR = el("span", "mono-unit", "SEC");
      capR.appendChild(valR); capR.appendChild(unitR);

      host.appendChild(capL);
      host.appendChild(c);
      host.appendChild(capR);
      ctx.monoLeft = valL;
      ctx.monoRight = valR;
      ctx.monoUnitL = unitL;
      ctx.monoUnitR = unitR;
      ctx.colon = c;
      return ctx;
    }

    if (style === "ring") {
      const wrap = el("div", "ring-clock");
      const svg = document.createElementNS(SVGNS, "svg");
      svg.setAttribute("viewBox", "0 0 112 112");
      svg.setAttribute("class", "ring-svg");
      const track = document.createElementNS(SVGNS, "circle");
      track.setAttribute("cx", "56"); track.setAttribute("cy", "56"); track.setAttribute("r", "49");
      track.setAttribute("class", "ring-track");
      const arc = document.createElementNS(SVGNS, "circle");
      arc.setAttribute("cx", "56"); arc.setAttribute("cy", "56"); arc.setAttribute("r", "49");
      arc.setAttribute("class", "ring-arc");
      const circ = 2 * Math.PI * 49;
      arc.style.strokeDasharray = circ.toFixed(2);
      arc.style.strokeDashoffset = "0";
      svg.appendChild(track);
      svg.appendChild(arc);

      const timeEl = el("div", "ring-time", "25:00");
      wrap.appendChild(svg);
      wrap.appendChild(timeEl);
      host.appendChild(wrap);
      ctx.ringArc = arc;
      ctx.ringCirc = circ;
      ctx.ringTime = timeEl;
      return ctx;
    }

    if (style === "ticks") {
      const card = el("div", "ticks-card");
      const head = el("div", "ticks-head");
      const left = el("div", "ticks-head-l");
      const pctEl = el("span", "ticks-pct", "0%");
      const pill = el("span", "ticks-pill");
      pill.innerHTML = `<svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 8 8 2M2 2H8V8" stroke="currentColor" fill="none" stroke-width="1.3"/></svg>`;
      const remEl = el("span", "ticks-rem", "25:00");
      pill.appendChild(remEl);
      left.appendChild(pctEl);
      left.appendChild(pill);

      const sub = el("span", "ticks-sub", "paused");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ticks-replay";
      btn.title = "Replay animation";
      btn.setAttribute("aria-label", "Replay progress animation");
      btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4v6h6M3.4 10a9 9 0 1 1 1.5 7"/></svg>`;

      head.appendChild(left);
      head.appendChild(sub);
      head.appendChild(btn);

      const bar = el("div", "ticks-bar");
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-label", "Session progress");
      const segments = [];
      for (let i = 0; i < 33; i++) {
        const seg = document.createElement("i");
        bar.appendChild(seg);
        segments.push(seg);
      }
      card.appendChild(head);
      card.appendChild(bar);
      host.appendChild(card);

      ctx.ticksPct = pctEl;
      ctx.ticksRem = remEl;
      ctx.ticksSub = sub;
      ctx.ticksBar = bar;
      ctx.tickSegments = segments;
      ctx.tickCur = null;
      ctx.tickTarget = 0;
      ctx.tickFrame = null;

      ctx.applyTickLight = (val) => {
        ctx.tickCur = val;
        pctEl.textContent = Math.round(val) + "%";
        const edge = val * segments.length / 100;
        for (let i = 0; i < segments.length; i++) {
          const light = Math.min(1, Math.max(0, edge - i));
          segments[i].style.setProperty("--light", (light * light * (3 - 2 * light)).toFixed(3));
        }
      };

      ctx.tweenTick = (toPct, duration = 700, fromOverride = null) => {
        if (ctx.tickFrame) cancelAnimationFrame(ctx.tickFrame);
        const target = Math.max(0, Math.min(100, toPct));
        const from = fromOverride !== null ? fromOverride : (ctx.tickCur ?? 0);
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced || !(duration > 0) || Math.abs(from - target) < 0.05) {
          ctx.applyTickLight(target);
          return;
        }
        let start = null;
        const step = (now) => {
          if (start === null) start = now;
          const t = Math.min(1, (now - start) / duration);
          const eased = t * t * (3 - 2 * t);
          ctx.applyTickLight(from + (target - from) * eased);
          if (t < 1 && !reduced) ctx.tickFrame = requestAnimationFrame(step);
          else ctx.tickFrame = null;
        };
        ctx.tickFrame = requestAnimationFrame(step);
      };

      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const tVal = ctx.tickTarget || 0;
        if (tVal < 3) {
          ctx.applyTickLight(0);
          ctx.tweenTick(100, 650, 0);
          setTimeout(() => { if (ctx.tickTarget < 3) ctx.tweenTick(ctx.tickTarget, 450, 100); }, 700);
        } else {
          ctx.applyTickLight(0);
          ctx.tweenTick(tVal, 1100, 0);
        }
      });
      return ctx;
    }

    for (let i = 0; i < 4; i++) {
      if (i === 2) {
        if (style === "text") {
          const c = el("span", "tcolon", ":");
          host.appendChild(c); ctx.colon = c;
        } else {
          const c = el("div", "colon");
          c.innerHTML = "<i></i><i></i>";
          host.appendChild(c); ctx.colon = c;
        }
      }
      if (style === "text") {
        const d = el("span", "td", "0");
        host.appendChild(d); ctx.digits.push(d);
        continue;
      }
      const t = el("div", "tile");
      if (style === "dots") {
        const sc = el("div", "screen"), g = el("div", "dots");
        const cells = [];
        for (let k = 0; k < 35; k++) { const s = el("span", "d"); g.appendChild(s); cells.push(s); }
        sc.appendChild(g); t.appendChild(sc);
        ctx.digits.push(cells);
      } else if (style === "flip") {
        t.classList.add("flipstyle");
        const w = el("div", "flipwrap"), f = el("span", "fd", "0");
        w.appendChild(f); t.appendChild(w);
        ctx.digits.push(f);
      } else if (style === "seg") {
        const sc = el("div", "screen");
        const svg = document.createElementNS(SVGNS, "svg");
        svg.setAttribute("viewBox", "0 0 26 44");
        svg.setAttribute("class", "seg");
        const map = {};
        for (const k in SEGPTS) {
          const p = document.createElementNS(SVGNS, "polygon");
          p.setAttribute("points", SEGPTS[k]);
          p.setAttribute("class", "sg");
          svg.appendChild(p); map[k] = p;
        }
        sc.appendChild(svg); t.appendChild(sc);
        ctx.digits.push(map);
      }
      host.appendChild(t);
    }
    return ctx;
  }

  function flipTo(fd, ch) {
    const wrap = fd.parentElement;
    if (fd._flipTimer) clearTimeout(fd._flipTimer);
    wrap.classList.add("folding");
    fd._flipTimer = setTimeout(() => {
      fd._flipTimer = null;
      fd.textContent = ch;
      wrap.classList.remove("folding");
    }, 110);
  }

  function paint(ctx, sec, running, totalSec = 0) {
    const safeSec = Number.isFinite(sec) ? sec : 0;
    const isNeg = safeSec < 0;
    sec = Math.abs(Math.floor(safeSec));
    ctx.host.classList.toggle("overtime", isNeg);
    let str = "0000";
    let isHm = false;
    if (sec >= 3600) {
      const hh = Math.min(99, Math.floor(sec / 3600));
      const mm = Math.floor((sec % 3600) / 60);
      str = String(hh).padStart(2, "0") + String(mm).padStart(2, "0");
      ctx.host.setAttribute("data-unit", "hm");
      isHm = true;
    } else {
      const mm = Math.min(99, Math.floor(sec / 60));
      const ss = sec % 60;
      str = String(mm).padStart(2, "0") + String(ss).padStart(2, "0");
      ctx.host.setAttribute("data-unit", "ms");
    }
    if (ctx.style === "mono") {
      ctx.monoLeft.textContent = str.slice(0, 2);
      ctx.monoRight.textContent = str.slice(2, 4);
      ctx.monoUnitL.textContent = isHm ? "HR" : "MIN";
      ctx.monoUnitR.textContent = isHm ? "MIN" : "SEC";
      if (ctx.colon) ctx.colon.classList.toggle("run", !!running);
      return;
    }
    if (ctx.style === "ring") {
      ctx.ringTime.textContent = str.slice(0, 2) + ":" + str.slice(2, 4);
      ctx.host.classList.toggle("run", !!running);
      const frac = totalSec > 0 ? Math.max(0, Math.min(1, sec / totalSec)) : 1;
      const offset = ctx.ringCirc * (1 - frac);
      ctx.ringArc.style.strokeDashoffset = offset.toFixed(2);
      return;
    }
    if (ctx.style === "ticks") {
      const doneFrac = totalSec > 0 ? Math.max(0, Math.min(1, 1 - (sec / totalSec))) : ((sec % 3600) / 3600);
      const pct = doneFrac * 100;
      ctx.ticksRem.textContent = str.slice(0, 2) + ":" + str.slice(2, 4);
      ctx.ticksSub.textContent = isNeg ? "overtime" : (running ? "in flow" : (totalSec > 0 ? "remaining" : "elapsed"));
      ctx.ticksBar.setAttribute("aria-valuenow", String(Math.round(pct)));
      ctx.tickTarget = pct;
      if (ctx.tickCur === null) {
        ctx.tweenTick(pct, pct > 2 ? 950 : 0, 0);
      } else if (Math.abs(pct - ctx.tickCur) > 6) {
        ctx.tweenTick(pct, 600);
      } else if (!ctx.tickFrame) {
        ctx.applyTickLight(pct);
      }
      ctx.host.classList.toggle("run", !!running);
      return;
    }
    const textTickEls = [];
    for (let i = 0; i < 4; i++) {
      const ch = str[i];
      if (ch === ctx.prev[i]) continue;
      const d = ctx.digits[i];
      if (ctx.style === "dots") {
        const p = G[ch] || G["0"];
        for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++)
          d[r * 5 + c].classList.toggle("on", p[r][c] === "1");
      } else if (ctx.style === "text") {
        d.textContent = ch;
        d.classList.remove("tick");
        textTickEls.push(d);
      } else if (ctx.style === "flip") {
        flipTo(d, ch);
      } else if (ctx.style === "seg") {
        const on = SEG[ch] || SEG["0"];
        for (const k in d) d[k].classList.toggle("on", on.includes(k));
      }
      ctx.prev[i] = ch;
    }
    if (textTickEls.length) {
      void textTickEls[0].offsetWidth;
      textTickEls.forEach(d => d.classList.add("tick"));
    }
    if (ctx.colon) ctx.colon.classList.toggle("run", !!running);
  }

  return { build, paint };
})();
