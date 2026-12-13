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

    if (style === "split") {
      const card = el("div", "split-clock");
      const left = el("div", "split-left");
      const lbl = el("span", "split-lbl", "Timer");
      const tm = el("div", "split-time", "25:00");
      const pill = el("span", "split-pill", "Ready");
      left.appendChild(lbl); left.appendChild(tm); left.appendChild(pill);

      const right = el("div", "split-right");
      const svg = document.createElementNS(SVGNS, "svg");
      svg.setAttribute("viewBox", "0 0 80 80");
      svg.setAttribute("class", "split-svg");
      const trk = document.createElementNS(SVGNS, "circle");
      trk.setAttribute("cx", "40"); trk.setAttribute("cy", "40"); trk.setAttribute("r", "31");
      trk.setAttribute("class", "split-track");
      const arc = document.createElementNS(SVGNS, "circle");
      arc.setAttribute("cx", "40"); arc.setAttribute("cy", "40"); arc.setAttribute("r", "31");
      arc.setAttribute("class", "split-arc");
      const circ = 2 * Math.PI * 31;
      arc.style.strokeDasharray = circ.toFixed(2);
      arc.style.strokeDashoffset = "0";
      svg.appendChild(trk); svg.appendChild(arc);

      const glyph = el("div", "split-glyph");
      glyph.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8.5 5.5v13l10-6.5z"/></svg>`;
      right.appendChild(svg);
      right.appendChild(glyph);
      card.appendChild(left);
      card.appendChild(right);
      host.appendChild(card);

      ctx.splitTime = tm;
      ctx.splitPill = pill;
      ctx.splitArc = arc;
      ctx.splitCirc = circ;
      ctx.splitGlyph = glyph;
      return ctx;
    }

    if (style === "meter") {
      const card = el("div", "meter-clock");
      const top = el("div", "meter-top");
      const pctWrap = el("div", "meter-pct-wrap");
      pctWrap.innerHTML = `<span class="meter-bolt">⚡</span><span class="meter-pct">100%</span>`;
      const tm = el("div", "meter-rem", "25:00 left");
      top.appendChild(pctWrap); top.appendChild(tm);

      const scale = el("div", "meter-scale");
      scale.innerHTML = `<span>0</span><span>50</span><span>100</span>`;
      const bar = el("div", "meter-bar");
      const fill = el("div", "meter-fill");
      bar.appendChild(fill);
      card.appendChild(top); card.appendChild(scale); card.appendChild(bar);
      host.appendChild(card);

      ctx.meterPct = pctWrap.querySelector(".meter-pct");
      ctx.meterRem = tm;
      ctx.meterFill = fill;
      return ctx;
    }

    if (style === "ticks") {
      const card = el("div", "ticks-clock");
      const top = el("div", "ticks-top");
      const tm = el("span", "ticks-time", "25:00");
      const pill = el("span", "ticks-pill", "100%");
      const sub = el("span", "ticks-sub", "remaining");
      top.appendChild(tm); top.appendChild(pill); top.appendChild(sub);

      const row = el("div", "ticks-bars");
      const bars = [];
      for (let i = 0; i < 24; i++) {
        const b = el("span", "tick-seg");
        row.appendChild(b);
        bars.push(b);
      }
      card.appendChild(top); card.appendChild(row);
      host.appendChild(card);

      ctx.ticksTime = tm;
      ctx.ticksPill = pill;
      ctx.ticksSub = sub;
      ctx.tickBars = bars;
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
    if (ctx.style === "split") {
      ctx.splitTime.textContent = str.slice(0, 2) + ":" + str.slice(2, 4);
      ctx.splitPill.textContent = running ? "Running" : (isNeg ? "Overtime" : "Paused");
      ctx.host.classList.toggle("run", !!running);
      const frac = totalSec > 0 ? Math.max(0, Math.min(1, sec / totalSec)) : 1;
      ctx.splitArc.style.strokeDashoffset = (ctx.splitCirc * (1 - frac)).toFixed(2);
      ctx.splitGlyph.innerHTML = running
        ? `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.3"/><rect x="13.5" y="5" width="4" height="14" rx="1.3"/></svg>`
        : `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M8.5 5.5v13l10-6.5z"/></svg>`;
      return;
    }
    if (ctx.style === "meter") {
      const doneFrac = totalSec > 0 ? Math.max(0, Math.min(1, 1 - (sec / totalSec))) : ((sec % 3600) / 3600);
      const pct = totalSec > 0 ? Math.round(doneFrac * 100) : Math.min(100, Math.round((sec / 3600) * 100));
      ctx.meterPct.textContent = `${pct}%`;
      ctx.meterRem.textContent = `${str.slice(0, 2)}:${str.slice(2, 4)} ${totalSec > 0 ? "left" : ""}`.trim();
      ctx.meterFill.style.width = `${Math.max(4, pct)}%`;
      ctx.host.classList.toggle("run", !!running);
      return;
    }
    if (ctx.style === "ticks") {
      const remFrac = totalSec > 0 ? Math.max(0, Math.min(1, sec / totalSec)) : ((sec % 3600) / 3600);
      const pct = Math.round(remFrac * 100);
      ctx.ticksTime.textContent = str.slice(0, 2) + ":" + str.slice(2, 4);
      ctx.ticksPill.textContent = `${pct}%`;
      ctx.ticksSub.textContent = running ? "live" : (isNeg ? "overtime" : "paused");
      const litCount = totalSec > 0 ? Math.round(remFrac * ctx.tickBars.length) : Math.max(1, Math.round(remFrac * ctx.tickBars.length));
      ctx.tickBars.forEach((b, idx) => b.classList.toggle("on", idx < litCount));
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
