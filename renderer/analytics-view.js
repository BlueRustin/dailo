(() => {
  const CSS = `
    @font-face {
      font-family: "ShareTechMono";
      src: url("assets/fonts/ShareTechMono-Regular.woff2") format("woff2");
      font-weight: 400;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: "SpaceMono";
      src: url("assets/fonts/SpaceMono-Regular.woff2") format("woff2");
      font-weight: 400;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: "SpaceMono";
      src: url("assets/fonts/SpaceMono-Bold.woff2") format("woff2");
      font-weight: 700;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: "ChakraPetch";
      src: url("assets/fonts/ChakraPetch-Medium.woff2") format("woff2");
      font-weight: 500;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: "ChakraPetch";
      src: url("assets/fonts/ChakraPetch-SemiBold.woff2") format("woff2");
      font-weight: 600;
      font-style: normal;
      font-display: swap;
    }

    .av-root {
      --av-ice: #C7D7EE;
      --av-ice-ink: #101114;
      --av-ice-dim: #92A6C2;
      --av-blush: #F2D2F5;
      --av-blush-ink: #131118;
      --av-blush-dim: rgba(19, 17, 24, 0.16);
      --av-s-dark: #1B1C1E;
      --av-s-dark2: #242528;
      --av-s-border: rgba(255, 255, 255, 0.06);

      --av-adv-bg: #0B0B0D;
      --av-adv-tile: #17181B;
      --av-adv-tile2: #1F2024;
      --av-adv-slate: #566B92;
      --av-adv-stone: #BDBBB0;
      --av-adv-ink: #EAEAE4;
      --av-adv-muted: #82848B;

      --av-ink: var(--ink, #F2F2EE);
      --av-ink2: var(--ink2, #B4B6BE);
      --av-ink3: var(--ink3, #9698A2);
      --av-accent: var(--accent, #3B82F6);
      --av-tech: "ShareTechMono", "SpaceMono", "JetBrainsMono", ui-monospace, monospace;
      --av-geo: "ChakraPetch", "ShareTechMono", sans-serif;

      flex: 1 1 auto;
      min-height: 0;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: 9px;
      padding: 4px 14px 12px;
      color: var(--av-ink);
      font-family: var(--font, "Inter", system-ui, sans-serif);
      overflow-y: auto;
      overflow-x: hidden;
      position: relative;
    }
    .av-root::-webkit-scrollbar { width: 4px; height: 4px; }
    .av-root::-webkit-scrollbar-track { background: transparent; }
    .av-root::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.14); border-radius: 99px; }

    /* Shared Top Controls Bar */
    .av-ctrl {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex: 0 0 auto;
      flex-wrap: wrap;
    }
    .av-ctrl-left, .av-ctrl-right {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .av-nav-grp, .av-seg {
      display: inline-flex;
      align-items: center;
      background: #17181B;
      border: 1px solid rgba(255,255,255,0.07);
      border-radius: 8px;
      padding: 2px;
      gap: 2px;
    }
    .av-icon-btn {
      width: 24px;
      height: 24px;
      border-radius: 6px;
      display: grid;
      place-items: center;
      color: var(--av-ink2);
      transition: background 0.12s ease, color 0.12s ease;
    }
    .av-icon-btn:hover:not(:disabled) { background: #242529; color: var(--av-ink); }
    .av-icon-btn:disabled { opacity: 0.3; cursor: default; }
    .av-icon-btn svg { width: 12px; height: 12px; }

    .av-seg button {
      padding: 3px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 550;
      color: var(--av-ink3);
      transition: background 0.14s ease, color 0.14s ease;
      white-space: nowrap;
    }
    .av-seg button:hover { color: var(--av-ink2); }
    .av-seg button.active {
      background: #25272C;
      color: #F4F4F1;
    }

    .av-date-wrap { position: relative; display: inline-flex; align-items: center; }
    .av-date-input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
    .av-pill-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 28px;
      padding: 0 10px;
      border-radius: 8px;
      background: #17181B;
      border: 1px solid rgba(255,255,255,0.07);
      font-size: 11px;
      font-weight: 550;
      color: var(--av-ink2);
      transition: background 0.13s ease, border-color 0.13s ease, color 0.13s ease;
      white-space: nowrap;
    }
    .av-pill-btn:hover { background: #23252A; border-color: rgba(255,255,255,0.14); color: var(--av-ink); }
    .av-pill-btn.active {
      background: rgba(59, 130, 246, 0.16);
      border-color: rgba(59, 130, 246, 0.42);
      color: var(--av-ink);
    }
    .av-pill-btn.danger:hover {
      background: rgba(244, 63, 94, 0.14);
      border-color: rgba(244, 63, 94, 0.35);
      color: #FB7185;
    }
    .av-pill-btn svg { width: 12px; height: 12px; flex: 0 0 auto; }

    .av-select {
      height: 28px;
      padding: 0 22px 0 10px;
      border-radius: 8px;
      background: #17181B;
      border: 1px solid rgba(255,255,255,0.07);
      font-size: 11px;
      font-weight: 550;
      color: var(--av-ink);
      cursor: pointer;
      appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='%23888888' stroke-width='2.2' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 7px center;
    }
    .av-select option { background: #141518; color: #F2F2EE; }

    .av-subj-chip {
      display: none;
      align-items: center;
      gap: 5px;
      height: 28px;
      padding: 0 9px;
      border-radius: 8px;
      background: rgba(59, 130, 246, 0.16);
      border: 1px solid rgba(59, 130, 246, 0.4);
      font-size: 11px;
      font-weight: 600;
      color: var(--av-ink);
      cursor: pointer;
    }
    .av-subj-chip.show { display: inline-flex; }

    /* =====================================================================
       TAB 1: SUMMARY VIEW (Exact 1:1 Image 1 Twin — Full Window Bento)
       ===================================================================== */
    .av-sum-grid {
      flex: 1 1 auto;
      min-height: 460px;
      display: grid;
      grid-template-columns: minmax(0, 1.03fr) minmax(0, 1.03fr) minmax(0, 0.98fr);
      gap: 11px;
      align-items: stretch;
    }
    @media (max-width: 980px) {
      .av-sum-grid { grid-template-columns: 1fr 1fr; }
      .av-sum-col:last-child { grid-column: 1 / -1; }
    }
    @media (max-width: 660px) {
      .av-sum-grid { grid-template-columns: 1fr; }
    }
    .av-sum-col {
      display: flex;
      flex-direction: column;
      gap: 11px;
      min-width: 0;
      min-height: 0;
    }

    .av-s-card {
      border-radius: 18px;
      padding: 18px 21px;
      background: var(--av-s-dark);
      border: 1px solid var(--av-s-border);
      display: flex;
      flex-direction: column;
      min-width: 0;
      position: relative;
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.16s ease;
    }
    .av-s-card:hover { border-color: rgba(255,255,255,0.12); transform: translateY(-1px); }
    .av-s-ice {
      background: var(--av-ice);
      color: var(--av-ice-ink);
      border-color: transparent;
      flex: 1 1 auto;
      min-height: 310px;
    }
    .av-s-ice:hover { border-color: transparent; }
    .av-s-pink {
      background: var(--av-blush);
      color: var(--av-blush-ink);
      border-color: transparent;
      flex: 1 1 auto;
      min-height: 220px;
    }
    .av-s-pink:hover { border-color: transparent; }

    .av-s-lbl {
      font-size: 13.5px;
      font-weight: 500;
      color: #ADAFB7;
      letter-spacing: -0.01em;
    }
    .av-s-ice .av-s-lbl { color: rgba(16, 17, 20, 0.84); }
    .av-s-pink .av-s-lbl { color: rgba(19, 17, 24, 0.84); }

    .av-s-hd {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .av-s-cal-btn {
      width: 26px;
      height: 26px;
      border-radius: 7px;
      display: grid;
      place-items: center;
      color: rgba(16, 17, 20, 0.68);
      transition: background 0.14s ease;
    }
    .av-s-cal-btn:hover { background: rgba(16, 17, 20, 0.08); color: #101114; }
    .av-s-cal-btn svg { width: 15px; height: 15px; }

    .av-s-hero-num {
      font-size: 46px;
      font-weight: 450;
      letter-spacing: -0.045em;
      line-height: 1.05;
      margin-top: 8px;
      font-variant-numeric: tabular-nums;
    }
    .av-s-hero-num small { font-size: 24px; font-weight: 450; margin-left: 1px; }

    /* Ice Card: Black Rounded Pills + Grey Baseline Circles */
    .av-ice-viz {
      margin-top: auto;
      padding-top: 20px;
      display: grid;
      grid-template-columns: repeat(10, minmax(0, 1fr));
      gap: 7px;
      align-items: end;
      flex: 1 1 220px;
      min-height: 210px;
      max-height: 310px;
    }
    .av-ice-col {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      cursor: pointer;
    }
    .av-ice-pill {
      width: min(19px, 85%);
      border-radius: 99px;
      background: #101114;
      transition: height 0.34s cubic-bezier(0.16, 1, 0.3, 1), transform 0.14s ease, background-color 0.14s ease;
    }
    .av-ice-dot {
      width: min(19px, 85%);
      aspect-ratio: 1 / 1;
      border-radius: 50%;
      background: var(--av-ice-dim);
      transition: transform 0.14s ease, background-color 0.14s ease;
    }
    .av-ice-col:hover .av-ice-pill { transform: scaleY(1.03); background: #1965E0; }
    .av-ice-col:hover .av-ice-dot { transform: scale(1.1); background: #647B9C; }
    .av-ice-axis {
      display: grid;
      grid-template-columns: repeat(10, minmax(0, 1fr));
      gap: 7px;
      margin-top: 8px;
      font-size: 10.5px;
      font-weight: 500;
      color: rgba(16, 17, 20, 0.56);
      text-align: center;
      font-variant-numeric: tabular-nums;
    }

    .av-s1-bot {
      flex: 0 0 auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
      cursor: pointer;
    }
    .av-s1-bot-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .av-s1-bot-num {
      font-size: 24px;
      font-weight: 450;
      letter-spacing: -0.03em;
      color: #F4F4F1;
      font-variant-numeric: tabular-nums;
    }
    .av-diag-arrow {
      font-size: 18px;
      color: #A0A1A8;
      transition: transform 0.15s ease, color 0.15s ease;
    }
    .av-s1-bot:hover .av-diag-arrow { transform: translate(2px, -2px); color: #FFFFFF; }

    /* Middle Column Cards */
    .av-s2-top { flex: 1 1 0; justify-content: space-between; }
    .av-s-stat-rows {
      display: flex;
      flex-direction: column;
      gap: 14px;
      margin: 14px 0;
    }
    .av-s-stat-item {
      display: flex;
      flex-direction: column;
      gap: 8px;
      cursor: pointer;
    }
    .av-s-stat-line {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 13px;
      font-weight: 500;
      color: #EAEAE4;
    }
    .av-s-stat-line span:first-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .av-s-stat-line span:last-child { font-variant-numeric: tabular-nums; color: #EAEAE4; flex: 0 0 auto; }
    .av-s-stat-item.is-sel .av-s-stat-line span:first-child { color: var(--av-ice); }
    .av-s-underline {
      height: 1.5px;
      width: 100%;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 99px;
      overflow: hidden;
    }
    .av-s-underline > i {
      display: block;
      height: 100%;
      background: var(--av-ice);
      border-radius: 99px;
      transition: width 0.35s ease;
    }
    .av-s-top-foot {
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .av-s-more { font-size: 12.5px; color: #A6A8B1; font-weight: 500; }
    .av-outline-pill {
      padding: 7px 15px;
      border-radius: 99px;
      border: 1px solid rgba(255, 255, 255, 0.24);
      font-size: 12px;
      font-weight: 500;
      color: #EAEAE4;
      transition: background 0.14s ease, border-color 0.14s ease;
    }
    .av-outline-pill:hover { background: rgba(255, 255, 255, 0.07); border-color: rgba(255, 255, 255, 0.45); }

    .av-s2-bot { flex: 1 1 0; justify-content: space-between; }
    .av-s-big-pct {
      font-size: 38px;
      font-weight: 450;
      letter-spacing: -0.04em;
      color: #F4F4F1;
      font-variant-numeric: tabular-nums;
      margin-top: 8px;
    }
    .av-s-big-pct small { font-size: 20px; font-weight: 450; color: #EAEAE4; }
    .av-s-cmp-grid {
      margin-top: auto;
      padding-top: 12px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      align-items: end;
    }
    .av-s-cmp-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    .av-s-cmp-box {
      width: 100%;
      border-radius: 7px;
      transition: height 0.34s cubic-bezier(0.16, 1, 0.3, 1);
      cursor: pointer;
    }
    .av-s-cmp-box.prev {
      background: repeating-linear-gradient(
        -52deg,
        #5B606B,
        #5B606B 9px,
        #3F434B 9px,
        #3F434B 18px
      );
    }
    .av-s-cmp-box.cur { background: var(--av-ice); }
    .av-s-cmp-cap { font-size: 11.5px; color: #A6A8B1; font-weight: 500; }

    /* Right Column Cards */
    .av-s3-top, .av-s3-mid {
      flex: 0 0 auto;
      gap: 8px;
    }
    .av-s-tick-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
    }
    .av-s-med-num {
      font-size: 30px;
      font-weight: 450;
      letter-spacing: -0.04em;
      color: #F4F4F1;
      font-variant-numeric: tabular-nums;
    }
    .av-s-comp-strip {
      display: flex;
      align-items: flex-end;
      gap: 4px;
      height: 18px;
      flex: 1 1 auto;
      justify-content: flex-end;
    }
    .av-s-comp-tick {
      width: 4px;
      border-radius: 2px;
      background: #EAEAE4;
      cursor: pointer;
      transition: transform 0.14s ease, opacity 0.14s ease;
    }
    .av-s-comp-tick.is-deep { background: var(--av-ice); }
    .av-s-comp-tick.is-good { background: #EAEAE4; }
    .av-s-comp-tick.is-drift { background: #F59E0B; }
    .av-s-comp-tick.is-part { background: transparent; border: 1px dashed rgba(255, 255, 255, 0.55); }
    .av-s-comp-tick:hover { transform: scaleY(1.18); }
    .av-s-split {
      display: flex;
      align-items: baseline;
      gap: 24px;
      margin-top: 2px;
      flex-wrap: wrap;
    }
    .av-s-split-item {
      display: inline-flex;
      align-items: baseline;
      gap: 6px;
    }
    .av-s-split-val { font-size: 27px; font-weight: 450; color: #F4F4F1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
    .av-s-split-val small { font-size: 16px; }
    .av-s-split-txt { font-size: 12.5px; color: #A6A8B1; }
    .av-s-pink-sub { font-size: 12px; font-weight: 500; color: rgba(19, 17, 24, 0.78); margin-top: 4px; }

    /* Pink Stacked Dots Card */
    .av-dot-matrix {
      margin-top: auto;
      padding-top: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .av-dot-cols {
      display: grid;
      grid-template-columns: repeat(9, minmax(0, 1fr));
      gap: 6px;
      align-items: end;
      min-height: 132px;
    }
    .av-dot-col {
      display: flex;
      flex-direction: column-reverse;
      align-items: center;
      gap: 4px;
      cursor: pointer;
    }
    .av-dm-circle {
      width: min(17px, 88%);
      aspect-ratio: 1 / 1;
      border-radius: 50%;
      background: rgba(19, 17, 24, 0.18);
      transition: transform 0.14s ease, background-color 0.14s ease;
    }
    .av-dm-circle.on { background: rgba(19, 17, 24, 0.36); }
    .av-dm-circle.peak { background: rgba(19, 17, 24, 0.72); }
    .av-dot-col:hover .av-dm-circle.on { transform: scale(1.08); background: rgba(19, 17, 24, 0.65); }
    .av-dot-axis {
      display: grid;
      grid-template-columns: repeat(9, minmax(0, 1fr));
      gap: 6px;
      text-align: center;
      font-size: 10.5px;
      font-weight: 600;
      color: rgba(19, 17, 24, 0.78);
    }

    /* =====================================================================
       TAB 2: ADVANCE VIEW (Exact 1:1 Image 2 Twin — Horizontal Architectural)
       ===================================================================== */
    .av-adv-shell {
      flex: 1 1 auto;
      min-height: 480px;
      background: var(--av-adv-bg);
      border: 1px solid #1E2025;
      border-radius: 6px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-family: var(--av-tech);
    }
    .av-adv-ticker {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 4px 8px 8px;
      border-bottom: 1px solid #1B1C20;
      font-size: 11px;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #A6A8B1;
      flex: 0 0 auto;
      flex-wrap: wrap;
    }
    .av-adv-tick-items {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .av-adv-ti { display: inline-flex; align-items: baseline; gap: 6px; }
    .av-adv-ti strong { color: var(--av-adv-ink); font-weight: 400; font-size: 11.5px; }
    .av-adv-tick-acts { display: flex; align-items: center; gap: 6px; }
    .av-adv-mini-btn {
      padding: 3px 8px;
      border-radius: 2px;
      background: #17181B;
      border: 1px solid #2A2C33;
      color: #C4C6CE;
      font-family: var(--av-tech);
      font-size: 10.5px;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .av-adv-mini-btn:hover { background: #23252B; color: #FFFFFF; border-color: #464B57; }
    .av-adv-mini-btn.on { background: var(--av-adv-slate); color: #FFFFFF; border-color: var(--av-adv-slate); }

    .av-adv-grid {
      flex: 1 1 auto;
      min-height: 0;
      display: grid;
      grid-template-columns: minmax(0, 0.86fr) minmax(0, 1.02fr) minmax(0, 1.08fr) minmax(0, 1.04fr);
      grid-template-rows: repeat(8, minmax(0, 1fr));
      gap: 7px;
      align-items: stretch;
    }
    @media (max-width: 1040px) {
      .av-adv-grid {
        grid-template-columns: 1fr 1fr;
        grid-template-rows: auto;
      }
      .av-adv-grid > * { grid-column: auto !important; grid-row: auto !important; }
    }
    @media (max-width: 660px) {
      .av-adv-grid { grid-template-columns: 1fr; }
    }

    .av-adv-tile {
      background: var(--av-adv-tile);
      border: 1px solid rgba(255, 255, 255, 0.045);
      border-radius: 3px;
      padding: 13px 15px;
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
      position: relative;
      overflow: hidden;
      transition: border-color 0.15s ease;
    }
    .av-adv-tile:hover { border-color: rgba(255, 255, 255, 0.12); }
    .av-adv-tile.slate { background: var(--av-adv-slate); color: #F5F6F8; border-color: transparent; }
    .av-adv-tile.stone { background: var(--av-adv-stone); color: #141517; border-color: transparent; }

    .av-adv-k {
      font-family: var(--av-tech);
      font-size: 11px;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #A6A8B1;
      line-height: 1.25;
    }
    .av-adv-tile.slate .av-adv-k { color: rgba(255, 255, 255, 0.92); }
    .av-adv-tile.stone .av-adv-k { color: rgba(20, 21, 23, 0.84); }

    .av-adv-tile-hd {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
    }
    .av-adv-big {
      font-family: var(--av-tech);
      font-size: 34px;
      line-height: 1;
      letter-spacing: -0.02em;
      color: #F4F4EE;
      font-variant-numeric: tabular-nums;
    }
    .av-adv-big small { font-size: 16px; color: #B8BAC2; margin-left: 2px; font-weight: 400; }
    .av-adv-tile.slate .av-adv-big { color: #FFFFFF; }
    .av-adv-tile.slate .av-adv-big small { color: rgba(255, 255, 255, 0.82); }
    .av-adv-den {
      font-family: var(--av-tech);
      font-size: 11.5px;
      letter-spacing: 0.03em;
      color: #A6A8B1;
      white-space: nowrap;
    }
    .av-adv-tile.slate .av-adv-den { color: rgba(255, 255, 255, 0.86); }

    .av-adv-num-row {
      margin-top: auto;
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      padding-top: 8px;
    }

    /* Advance Tile Placements Matching Image 2 */
    .av-t-focus { grid-column: 1; grid-row: 1 / 3; }
    .av-t-tasks { grid-column: 1; grid-row: 3 / 5; }
    .av-t-matrix { grid-column: 1; grid-row: 5 / 9; }
    .av-t-alloc { grid-column: 2; grid-row: 1 / 5; }
    .av-t-brief { grid-column: 2; grid-row: 5 / 9; }
    .av-t-balance { grid-column: 3 / 5; grid-row: 1 / 4; }
    .av-t-pace { grid-column: 3; grid-row: 4 / 7; }
    .av-t-ring { grid-column: 4; grid-row: 4 / 7; }
    .av-t-audit { grid-column: 3 / 5; grid-row: 7 / 9; }

    /* Consistency Matrix inside Left Bottom Tile (Image 2 MJ FAST HOURS + 6-tile grid slot) */
    .av-round-arrow {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: var(--av-adv-stone);
      color: #141517;
      display: grid;
      place-items: center;
      font-size: 12px;
      font-weight: 700;
      flex: 0 0 auto;
    }
    .av-adv-tile.stone .av-round-arrow { background: #141517; color: var(--av-adv-stone); }
    .av-adv-hm-wrap {
      margin-top: 10px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      flex: 1 1 auto;
      justify-content: flex-end;
    }
    .av-adv-hm-cols {
      display: grid;
      grid-template-columns: repeat(14, minmax(0, 1fr));
      gap: 3px;
    }
    .av-adv-hm-col { display: flex; flex-direction: column; gap: 3px; }
    .av-adv-hm-c {
      width: 100%;
      aspect-ratio: 1 / 1;
      border-radius: 1.5px;
      background: #22242A;
      cursor: pointer;
    }
    .av-adv-hm-c.lv1 { background: #333E54; }
    .av-adv-hm-c.lv2 { background: #566B92; }
    .av-adv-hm-c.lv3 { background: #9B9A91; }
    .av-adv-hm-c.lv4 { background: #BDBBB0; }
    .av-adv-hm-c.sel { outline: 1.5px solid #FFFFFF; outline-offset: -1px; }
    .av-adv-hm-c.future { opacity: 0.16; pointer-events: none; }

    /* Column 2 Allocation Table */
    .av-adv-rows {
      margin-top: 10px;
      border-top: 1px solid #26282E;
      padding-top: 8px;
      display: flex;
      flex-direction: column;
      gap: 7px;
      flex: 1 1 auto;
    }
    .av-adv-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 12px;
      color: #EAEAE4;
      cursor: pointer;
      padding: 4px 5px;
      margin: -2px -5px;
      border-radius: 2px;
    }
    .av-adv-row:hover { background: #212328; }
    .av-adv-row.is-sel { background: rgba(86, 107, 146, 0.35); color: #FFFFFF; }
    .av-adv-row-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; }
    .av-adv-row-lbl { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .av-adv-row-val { color: var(--av-adv-stone); flex: 0 0 auto; font-variant-numeric: tabular-nums; font-size: 11.5px; }
    .av-adv-row-bar { height: 2px; width: 100%; background: rgba(255, 255, 255, 0.07); border-radius: 99px; overflow: hidden; }
    .av-adv-row-bar > i { display: block; height: 100%; background: var(--av-adv-slate); }

    /* Briefing Slate Card (Image 2 AESTHETIC-USABILITY EFFECT exact twin) */
    .av-adv-brief-title {
      font-family: var(--av-geo);
      font-size: 19px;
      font-weight: 600;
      letter-spacing: 0.04em;
      line-height: 1.18;
      text-transform: uppercase;
      color: #FFFFFF;
      padding-top: 4px;
      max-width: 88%;
    }
    .av-adv-brief-body {
      font-family: var(--font, system-ui);
      font-size: 12px;
      line-height: 1.48;
      color: rgba(255, 255, 255, 0.9);
      margin-top: 8px;
    }
    .av-adv-brief-list {
      margin: auto 0 0;
      padding: 8px 0 0;
      border-top: 1px solid rgba(255, 255, 255, 0.22);
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-family: var(--font, system-ui);
      font-size: 11.5px;
      color: rgba(255, 255, 255, 0.88);
    }

    /* Wide Top Balance / Telemetry Pillars (Image 2 TOTAL BALANCE exact twin) */
    .av-adv-pillars-wrap {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 18px;
      align-items: end;
      margin-top: 8px;
      flex: 1 1 auto;
    }
    .av-adv-pillars {
      display: grid;
      gap: 7px;
      align-items: end;
      height: 112px;
      padding-top: 18px;
    }
    .av-adv-p-col {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      position: relative;
      cursor: pointer;
    }
    .av-adv-p-bar {
      width: 100%;
      background: var(--av-adv-stone);
      border-radius: 1px;
      min-height: 4px;
      transition: height 0.3s ease, background-color 0.14s ease;
    }
    .av-adv-p-col.peak .av-adv-p-bar { background: var(--av-adv-slate); }
    .av-adv-p-col:hover .av-adv-p-bar { filter: brightness(1.14); }
    .av-adv-p-tag {
      font-size: 10px;
      line-height: 1.2;
      color: #EAEAE4;
      text-align: center;
      margin-bottom: 4px;
      white-space: nowrap;
    }
    .av-adv-tl-strip {
      position: relative;
      height: 36px;
      background: #101114;
      border: 1px solid #25272D;
      border-radius: 2px;
      margin-top: 10px;
      overflow: hidden;
    }
    .av-adv-tl-blk {
      position: absolute;
      top: 5px;
      bottom: 5px;
      border-radius: 1.5px;
      background: var(--av-adv-stone);
      cursor: pointer;
    }
    .av-adv-tl-blk.r-deep { background: var(--av-adv-slate); }
    .av-adv-tl-blk.r-distracted { background: #D97706; }
    .av-adv-tl-blk.is-part { background: repeating-linear-gradient(135deg, #566B92 0 3px, #25272D 3px 6px); }

    /* Bottom Progress Track inside Pace Tile */
    .av-adv-prog-track {
      margin-top: 10px;
      height: 4px;
      width: 100%;
      background: #24262C;
      border-radius: 1px;
      overflow: hidden;
    }
    .av-adv-prog-fill {
      height: 100%;
      background: var(--av-adv-slate);
      transition: width 0.3s ease;
    }
    .av-adv-stepper {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: #111215;
      border: 1px solid #26282E;
      padding: 1px 4px;
      border-radius: 2px;
      font-size: 9.5px;
      color: #EAEAE4;
    }
    .av-adv-stepper button { width: 14px; height: 14px; font-weight: 700; color: #9A9CA3; }
    .av-adv-stepper button:hover { color: #FFFFFF; }

    /* Circular Balance Ring Tile */
    .av-adv-ring-wrap {
      display: grid;
      place-items: center;
      flex: 1 1 auto;
      position: relative;
    }
    .av-adv-ring-center {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      text-align: center;
    }
    .av-adv-ring-num { font-size: 28px; color: #F4F4EE; letter-spacing: -0.02em; line-height: 1; }
    .av-adv-ring-sub { font-size: 10px; letter-spacing: 0.07em; text-transform: uppercase; color: #9A9CA3; margin-top: 4px; }

    /* Stone Bottom Wide Banner: Session Audit Log */
    .av-t-audit-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 6px;
      flex-wrap: wrap;
    }
    .av-stone-title {
      font-family: var(--av-geo);
      font-size: 17px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #141517;
      line-height: 1.1;
    }
    .av-stone-search {
      height: 24px;
      width: 145px;
      padding: 0 8px;
      border-radius: 2px;
      background: rgba(20, 21, 23, 0.08);
      border: 1px solid rgba(20, 21, 23, 0.22);
      color: #141517;
      font-family: var(--font, system-ui);
      font-size: 11px;
    }
    .av-stone-search::placeholder { color: rgba(20, 21, 23, 0.52); }
    .av-stone-pills { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .av-stone-pill {
      padding: 2px 7px;
      border-radius: 2px;
      font-family: var(--av-tech);
      font-size: 10px;
      text-transform: uppercase;
      border: 1px solid rgba(20, 21, 23, 0.28);
      color: rgba(20, 21, 23, 0.78);
    }
    .av-stone-pill.on { background: #141517; color: #EAEAE4; border-color: #141517; }
    .av-stone-list {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .av-stone-list::-webkit-scrollbar { width: 3px; }
    .av-stone-list::-webkit-scrollbar-thumb { background: rgba(20,21,23,0.28); }
    .av-stone-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 5px 6px;
      border-bottom: 1px solid rgba(20, 21, 23, 0.14);
      font-size: 11.5px;
      color: #141517;
    }
    .av-stone-row:last-child { border-bottom: none; }
    .av-stone-main { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1; }
    .av-stone-ttl { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 600; font-family: var(--font, system-ui); font-size: 12px; }
    .av-stone-meta { font-size: 10.5px; color: rgba(20, 21, 23, 0.82); flex: 0 0 auto; }
    .av-stone-rates { display: inline-flex; gap: 3px; align-items: center; }
    .av-stone-rbtn {
      padding: 2px 6px;
      border-radius: 2px;
      font-size: 9.5px;
      text-transform: uppercase;
      border: 1px solid rgba(20, 21, 23, 0.3);
      color: rgba(20, 21, 23, 0.84);
    }
    .av-stone-rbtn.on-deep { background: #141517; color: #FFFFFF; border-color: #141517; }
    .av-stone-rbtn.on-good { background: var(--av-adv-slate); color: #FFFFFF; border-color: var(--av-adv-slate); }
    .av-stone-rbtn.on-distracted { background: #B45309; color: #FFFFFF; border-color: #B45309; }
    .av-stone-del {
      width: 20px; height: 20px; border-radius: 2px; display: grid; place-items: center;
      color: rgba(20, 21, 23, 0.56); font-size: 13px; margin-left: 2px;
      transition: background 0.12s ease, color 0.12s ease;
    }
    .av-stone-del:hover { background: rgba(185, 28, 28, 0.16); color: #991B1B; }

    /* Guide & Manual Entry Modal Enhancements */
    .av-modal.wide { max-width: 600px; max-height: 84vh; overflow-y: auto; }
    .av-guide-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-top: 4px; }
    @media (max-width: 600px) { .av-guide-grid { grid-template-columns: 1fr; } }
    .av-guide-card {
      background: #23252A; border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px;
    }
    .av-guide-card strong { font-size: 12px; color: #F4F4EE; }
    .av-guide-card span { font-size: 11px; color: #B4B6BE; line-height: 1.45; }
    .av-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .av-field { display: flex; flex-direction: column; gap: 4px; }
    .av-field.full { grid-column: 1 / -1; }
    .av-field label { font-size: 11px; font-weight: 600; color: #B4B6BE; }
    .av-field input, .av-field select {
      height: 32px; padding: 0 9px; border-radius: 7px;
      background: #141518; border: 1px solid rgba(255, 255, 255, 0.12);
      color: #F4F4EE; font-size: 12px;
    }
    .av-btn-pri { padding: 6px 14px; border-radius: 8px; font-size: 11.5px; font-weight: 600; background: #566B92; color: #FFFFFF; }
    .av-btn-pri:hover { background: #657CA6; }

    /* Tooltip & Modal */
    .av-tip {
      position: fixed;
      z-index: 9999;
      pointer-events: none;
      padding: 5px 9px;
      border-radius: 6px;
      background: #0D0E11;
      color: #F4F4F1;
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.55);
      font-size: 10.5px;
      font-weight: 600;
      line-height: 1.3;
      white-space: nowrap;
      opacity: 0;
      transform: translateY(3px);
      transition: opacity 0.1s ease, transform 0.1s ease;
    }
    .av-tip.show { opacity: 1; transform: translateY(0); }
    .av-tip small { display: block; font-size: 9.5px; font-weight: 500; color: #9C9CA4; }

    .av-modal-bg {
      position: fixed;
      inset: 0;
      z-index: 9500;
      background: rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .av-modal-bg.open { display: flex; }
    .av-modal {
      width: 100%;
      max-width: 340px;
      border-radius: 14px;
      background: #1B1C1E;
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      color: #F4F4F1;
    }
    .av-modal h3 { font-size: 14px; font-weight: 700; }
    .av-modal p { font-size: 12px; color: #A0A1A8; line-height: 1.45; }
    .av-modal-acts { display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px; }
    .av-btn-sec {
      padding: 6px 12px; border-radius: 8px; font-size: 11.5px; font-weight: 600;
      background: #25272C; color: #F4F4F1; border: 1px solid rgba(255,255,255,0.08);
    }
    .av-btn-danger { padding: 6px 12px; border-radius: 8px; font-size: 11.5px; font-weight: 600; background: #E5484D; color: #FFFFFF; }
  `;

  const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const DAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function pad2(n) { return String(n).padStart(2, "0"); }
  function dayKey(d) { return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
  function isoInputVal(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function parseDayKey(k) {
    const [y, m, d] = String(k).split("-").map(Number);
    return new Date(y || 2026, (m || 1) - 1, d || 1);
  }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function addDays(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
  function fmtDur(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    const rm = m % 60;
    return rm ? `${h}h ${rm}m` : `${h}h`;
  }
  function fmtHoursCompact(sec) {
    const h = (sec || 0) / 3600;
    if (h === 0) return "0.0";
    return h >= 100 ? h.toFixed(0) : h.toFixed(1);
  }
  function fmtTimeRange(tsStart, tsEnd) {
    if (!tsStart) return "";
    const a = new Date(tsStart);
    const b = tsEnd ? new Date(tsEnd) : a;
    return `${pad2(a.getHours())}:${pad2(a.getMinutes())}-${pad2(b.getHours())}:${pad2(b.getMinutes())}`;
  }
  function fmtHourShort(h) {
    if (h === 0) return "12A";
    if (h < 12) return `${h}A`;
    if (h === 12) return "12P";
    return `${h - 12}P`;
  }
  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
  }

  function mergeHistoryBuckets(dst, src) {
    if (!src) return;
    dst.sec += src.sec || 0;
    dst.sessions += src.sessions || 0;
    dst.breakSec = (dst.breakSec || 0) + (src.breakSec || 0);
    for (const [k, v] of Object.entries(src.hourly || {})) dst.hourly[k] = (dst.hourly[k] || 0) + v;
    for (const [k, v] of Object.entries(src.tasks || {})) dst.tasks[k] = (dst.tasks[k] || 0) + v;
    for (const [k, v] of Object.entries(src.items || {})) dst.items[k] = (dst.items[k] || 0) + v;
    for (const [k, v] of Object.entries(src.modes || {})) dst.modes[k] = (dst.modes[k] || 0) + v;
  }

  function buildSampleData() {
    const today = startOfDay(new Date());
    const history = {};
    const wsHistories = { "sample-core": {}, "sample-eng": {}, "sample-write": {} };
    const wsTotals = { "sample-core": 0, "sample-eng": 0, "sample-write": 0 };
    const itemPerf = {};
    const sessionLogs = [];
    const appUsage = {};
    const catalog = [
      { ws: "sample-core", wsName: "Core Work", subj: "Product Strategy", task: "Q1 Roadmap & Spec Review", app: "Notion", estSec: 2700 },
      { ws: "sample-core", wsName: "Core Work", subj: "Problem Solving", task: "Algorithm & Proof Practice", app: "Obsidian", estSec: 3000 },
      { ws: "sample-core", wsName: "Core Work", subj: "Deep Reading", task: "Systems Research Notes", app: "Obsidian", estSec: 2400 },
      { ws: "sample-eng", wsName: "Engineering", subj: "Systems", task: "Async Scheduler Refactor", app: "VS Code", estSec: 3000 },
      { ws: "sample-eng", wsName: "Engineering", subj: "Open Source", task: "Dailo Core & Test Suite", app: "VS Code", estSec: 2700 },
      { ws: "sample-eng", wsName: "Engineering", subj: "Systems", task: "CLI Digest Pipeline", app: "Terminal", estSec: 1800 },
      { ws: "sample-write", wsName: "Writing & Research", subj: "Documentation", task: "Architecture Notes & RFC", app: "Obsidian", estSec: 2400 },
      { ws: "sample-write", wsName: "Writing & Research", subj: "Design", task: "Editorial Grid Systems", app: "Figma", estSec: 2700 }
    ];
    const hourSlots = [8, 9, 11, 14, 15, 17, 19, 21];
    let logSeq = 1;

    for (let offset = 310; offset >= 0; offset--) {
      const d = addDays(today, -offset);
      const dk = dayKey(d);
      const seed = (offset * 37 + d.getDate() * 17 + (d.getMonth() + 1) * 11) % 100;
      if (offset > 11 && (seed < 20 || (d.getDay() === 0 && seed < 45))) continue;

      const dayWeights = [2, 4, 6, 4, 5, 3, 2];
      const blocks = offset === 0 ? 5 : Math.max(1, dayWeights[d.getDay()] - (seed % 2));
      const rec = { sec: 0, breakSec: blocks * 300, sessions: 0, hourly: {}, tasks: {}, items: {}, modes: { pomodoro: 0, stopwatch: 0, countdown: 0 } };
      const dayApps = {};

      for (let b = 0; b < blocks; b++) {
        const pick = catalog[(offset + b * 3) % catalog.length];
        const mins = offset === 0 ? [50, 45, 40, 30, 25][b] : [35, 45, 50, 60, 40][(b + seed) % 5];
        const sec = mins * 60;
        const hr = hourSlots[b % hourSlots.length];
        const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hr, (b * 13) % 50).getTime();
        const end = start + sec * 1000;
        const completed = !(offset === 0 && b === 4) && ((offset + b * 7 + 1) % 9 !== 0);
        const ratings = ["deep", "deep", "good", "good", "distracted"];
        const rating = ratings[(offset + b) % ratings.length];
        const mode = b % 4 === 2 ? "stopwatch" : b % 5 === 4 ? "countdown" : "pomodoro";
        const pauseCount = rating === "distracted" ? 2 : (b === 3 ? 1 : 0);
        const pausedSec = pauseCount * 95;

        rec.sec += sec;
        if (completed) rec.sessions += 1;
        rec.hourly[hr] = (rec.hourly[hr] || 0) + sec;
        rec.tasks[pick.subj] = (rec.tasks[pick.subj] || 0) + sec;
        rec.items[pick.task] = (rec.items[pick.task] || 0) + sec;
        rec.modes[mode] = (rec.modes[mode] || 0) + sec;

        const ik = `${pick.ws}|${pick.subj}|${pick.task}`;
        if (!itemPerf[ik]) itemPerf[ik] = { ws: pick.ws, subj: pick.subj, t: pick.task, estSec: pick.estSec, focusSec: 0 };
        itemPerf[ik].focusSec += sec;

        const wh = wsHistories[pick.ws];
        if (!wh[dk]) wh[dk] = { sec: 0, breakSec: 0, sessions: 0, hourly: {}, tasks: {}, items: {}, modes: { pomodoro: 0, stopwatch: 0, countdown: 0 } };
        const wRec = wh[dk];
        wRec.sec += sec;
        wRec.breakSec += 300;
        if (completed) wRec.sessions += 1;
        wRec.hourly[hr] = (wRec.hourly[hr] || 0) + sec;
        wRec.tasks[pick.subj] = (wRec.tasks[pick.subj] || 0) + sec;
        wRec.items[pick.task] = (wRec.items[pick.task] || 0) + sec;
        wRec.modes[mode] = (wRec.modes[mode] || 0) + sec;
        wsTotals[pick.ws] += sec;
        dayApps[pick.app] = (dayApps[pick.app] || 0) + sec;

        if (offset <= 35) {
          sessionLogs.push({
            id: `sample_${logSeq++}`,
            dayKey: dk, tsStart: start, tsEnd: end, durSec: sec, mode,
            sessionId: pick.ws, sessionName: pick.wsName,
            subject: pick.subj, taskTitle: pick.task, completed, rating, pauseCount, pausedSec
          });
        }
      }
      history[dk] = rec;
      appUsage[dk] = dayApps;
    }

    const estRatios = [1.14, 0.92, 1.24, 1.05, 0.88, 1.18, 0.96, 1.11];
    const buildWsTasks = (wsId) => {
      const bySubj = {};
      let ratioIdx = 0;
      for (const p of Object.values(itemPerf)) {
        if (p.ws !== wsId) continue;
        if (!bySubj[p.subj]) bySubj[p.subj] = { name: p.subj, subtasks: [] };
        const factor = estRatios[ratioIdx++ % estRatios.length];
        bySubj[p.subj].subtasks.push({ id: `st_${p.t}`, t: p.t, estSec: Math.max(1800, Math.round(p.focusSec / factor)), focusSec: p.focusSec });
      }
      return Object.values(bySubj);
    };

    return {
      theme: "dark",
      goal: 4,
      activeSession: "sample-core",
      sessions: [
        { id: "sample-core", name: "Core Work", tag: "Focus", history: wsHistories["sample-core"], pomos: Math.round(wsTotals["sample-core"] / 1800), focusSec: wsTotals["sample-core"], tasks: buildWsTasks("sample-core") },
        { id: "sample-eng", name: "Engineering", tag: "Build", history: wsHistories["sample-eng"], pomos: Math.round(wsTotals["sample-eng"] / 1800), focusSec: wsTotals["sample-eng"], tasks: buildWsTasks("sample-eng") },
        { id: "sample-write", name: "Writing & Research", tag: "Notes", history: wsHistories["sample-write"], pomos: Math.round(wsTotals["sample-write"] / 1800), focusSec: wsTotals["sample-write"], tasks: buildWsTasks("sample-write") }
      ],
      history,
      sessionLogs,
      appUsage,
      streakData: { streak: 12, bestStreak: 26, graceActive: false }
    };
  }

  function injectStyles() {
    const existing = document.getElementById("dailo-av-styles");
    if (existing) { existing.textContent = CSS; return; }
    const style = document.createElement("style");
    style.id = "dailo-av-styles";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  window.DailoAnalytics = {
    mount(container, options = {}) {
      injectStyles();
      const api = options.api || null;
      const onPeriodText = typeof options.onPeriodText === "function" ? options.onPeriodText : null;

      let rawState = null;
      let sampleMode = false;
      let sampleData = null;
      let depthMode = "summary";
      try {
        const savedDepth = localStorage.getItem("dailo.avDepth");
        if (savedDepth === "advance" || savedDepth === "deep") depthMode = "advance";
      } catch (_) { }
      let range = "today"; // "today" | "week" | "month" | "all"
      let anchorDate = startOfDay(new Date());
      let sessionFilter = "active";
      let subjectFilter = null;
      let allocMode = "subjects"; // "subjects" | "tasks" | "est" | "modes"
      let advTelemetryMode = "14d"; // "7d" | "14d" | "30d" | "weekday" | "timeline" | "hourly" | "apps"
      let logFilter = "all";
      let logSearch = "";
      let logLimit = 30;
      let lastRenderKey = "";

      container.innerHTML = `
        <div class="av-root">
          <div class="av-ctrl">
            <div class="av-ctrl-left">
              <div class="av-seg" id="avDepthSeg" title="Switch between Overview Summary and full Advance Telemetry">
                <button data-depth="summary" class="${depthMode === "summary" ? "active" : ""}">Summary</button>
                <button data-depth="advance" class="${depthMode === "advance" ? "active" : ""}">Advance</button>
              </div>
              <div class="av-nav-grp">
                <button class="av-icon-btn" data-act="prev" title="Previous period">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m15 18-6-6 6-6"/></svg>
                </button>
                <button class="av-icon-btn" data-act="next" title="Next period">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m9 18 6-6-6-6"/></svg>
                </button>
              </div>
              <div class="av-seg" id="avRangeSeg">
                <button data-range="today" class="active">Today</button>
                <button data-range="week">7 Days</button>
                <button data-range="month">30 Days</button>
                <button data-range="all">All Time</button>
              </div>
              <div class="av-date-wrap">
                <button class="av-pill-btn" id="avDateBtn" title="Jump to date">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
                    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v3.5M16 3v3.5M3.5 9.5h17"/>
                  </svg>
                  <span id="avDateTxt">Today</span>
                </button>
                <input type="date" class="av-date-input" id="avDatePick" />
              </div>
              <button class="av-subj-chip" id="avSubjChip" title="Clear subject filter">
                <span id="avSubjChipTxt"></span>
                <span>×</span>
              </button>
            </div>
            <div class="av-ctrl-right">
              <select class="av-select" id="avSessionSel" title="Filter workspace"></select>
              <button class="av-pill-btn" data-act="openManual" id="avManualBtn" title="Log missed or offline focus session">+ Log</button>
              <button class="av-pill-btn" data-act="openGuide" id="avGuideBtn" title="How every telemetry metric works">? Guide</button>
              <button class="av-pill-btn" data-act="export" title="Export analytics CSV">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
                  <path d="M12 4v11m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>
                </svg>
                Export CSV
              </button>
              <button class="av-pill-btn" data-act="sample" id="avSampleBtn" title="Preview sample telemetry">Sample</button>
              <button class="av-pill-btn danger" data-act="reset" title="Reset analytics data">Reset</button>
            </div>
          </div>

          <div class="av-sum-grid" id="avSummaryWrap" style="display:none;"></div>
          <div class="av-adv-shell" id="avAdvanceWrap" style="display:none;"></div>
        </div>
        <div class="av-tip" id="avTip"></div>
        <div class="av-modal-bg" id="avConfirmBg">
          <div class="av-modal">
            <h3>Reset all focus analytics?</h3>
            <p>This permanently clears recorded study hours, streaks, session logs, and subject breakdowns across every workspace.</p>
            <div class="av-modal-acts">
              <button class="av-btn-sec" id="avCancelReset">Cancel</button>
              <button class="av-btn-danger" id="avDoReset">Reset Analytics</button>
            </div>
          </div>
        </div>
        <div class="av-modal-bg" id="avGuideBg">
          <div class="av-modal wide">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <h3>Dailo Analytics Guide &amp; Formulas</h3>
              <button class="av-btn-sec" id="avCloseGuide">Close</button>
            </div>
            <p>Every metric in <strong>Summary</strong> and <strong>Advance</strong> is computed locally from your timer blocks and tasks — zero fluff or black-box scores.</p>
            <div class="av-guide-grid">
              <div class="av-guide-card">
                <strong>Summary vs Advance</strong>
                <span><strong>Summary</strong> gives a fast daily check-in: hours, top 3 subjects, vs-prior trend, and 9-day dots. <strong>Advance</strong> unpacks multi-week patterns, hourly distributions, timelines, and session logs.</span>
              </div>
              <div class="av-guide-card">
                <strong>Deep Focus % vs Unbroken %</strong>
                <span><strong>Deep Focus</strong> measures rated blocks tagged Deep. <strong>Unbroken %</strong> tracks blocks finished with zero pauses and zero mid-round skips.</span>
              </div>
              <div class="av-guide-card">
                <strong>Est. Pace &amp; ~Rounds</strong>
                <span>Add <code>~2</code> or <code>~45m</code> to tasks to measure <code>actual ÷ estimated</code> time. Under <code>1.0×</code> means faster than planned; above <code>1.2×</code> means pad future estimates.</span>
              </div>
              <div class="av-guide-card">
                <strong>Goal Hit &amp; 1-Day Grace Streak</strong>
                <span>A streak day counts once you finish <code>&ge; 20m</code> or <code>1 session</code>. Missing one single day activates a <strong>1-Day Grace</strong> pause instead of wiping a long run.</span>
              </div>
              <div class="av-guide-card">
                <strong>Prime Window &amp; Weekday Avg</strong>
                <span><strong>Prime Window</strong> finds your highest-yield 2-hour block weighted by Deep ratings. <strong>Weekday</strong> averages only active study days per Mon–Sun day of week.</span>
              </div>
              <div class="av-guide-card">
                <strong>+ Log &amp; Session Audit</strong>
                <span>Forgot to start the timer? Click <strong>+ Log</strong> to record offline reading/work. Click any timeline block or log pill to rate quality, or <strong>×</strong> to remove test blocks.</span>
              </div>
            </div>
          </div>
        </div>
        <div class="av-modal-bg" id="avManualBg">
          <div class="av-modal">
            <h3>Log Missed / Offline Focus</h3>
            <p>Add offline reading, whiteboard work, or a session where you forgot to start the timer.</p>
            <form id="avManualForm" style="display:flex;flex-direction:column;gap:10px;">
              <div class="av-form-grid">
                <div class="av-field"><label for="avManDate">Date</label><input type="date" id="avManDate" required /></div>
                <div class="av-field"><label for="avManStart">Start time</label><input type="time" id="avManStart" required /></div>
                <div class="av-field"><label for="avManDur">Duration (min)</label><input type="number" id="avManDur" min="1" max="480" value="45" required /></div>
                <div class="av-field"><label for="avManRate">Quality</label>
                  <select id="avManRate">
                    <option value="">Unrated</option>
                    <option value="deep" selected>Deep</option>
                    <option value="good">Good</option>
                    <option value="distracted">Drift</option>
                  </select>
                </div>
                <div class="av-field"><label for="avManSubj">Subject</label><input type="text" id="avManSubj" placeholder="e.g. Linear Algebra" maxlength="80" required /></div>
                <div class="av-field"><label for="avManMode">Mode</label>
                  <select id="avManMode">
                    <option value="pomodoro" selected>Pomodoro</option>
                    <option value="stopwatch">Stopwatch</option>
                    <option value="countdown">Countdown</option>
                  </select>
                </div>
                <div class="av-field full"><label for="avManTask">Task title (optional)</label><input type="text" id="avManTask" placeholder="e.g. Ch. 4 Problem Set" maxlength="120" /></div>
              </div>
              <div class="av-modal-acts">
                <button type="button" class="av-btn-sec" id="avCancelManual">Cancel</button>
                <button type="submit" class="av-btn-pri">Save Session</button>
              </div>
            </form>
          </div>
        </div>
      `;

      const rootEl = container.querySelector(".av-root");
      const tipEl = container.querySelector("#avTip");
      const confirmBg = container.querySelector("#avConfirmBg");
      const guideBg = container.querySelector("#avGuideBg");
      const manualBg = container.querySelector("#avManualBg");
      const datePick = container.querySelector("#avDatePick");
      const dateTxt = container.querySelector("#avDateTxt");
      const subjChip = container.querySelector("#avSubjChip");
      const subjChipTxt = container.querySelector("#avSubjChipTxt");
      const sessionSel = container.querySelector("#avSessionSel");
      const sampleBtn = container.querySelector("#avSampleBtn");
      const summaryWrap = container.querySelector("#avSummaryWrap");
      const advanceWrap = container.querySelector("#avAdvanceWrap");

      function showTip(clientX, clientY, main, sub = "") {
        tipEl.innerHTML = esc(main) + (sub ? `<small>${esc(sub)}</small>` : "");
        tipEl.classList.add("show");
        const rect = tipEl.getBoundingClientRect();
        const x = Math.min(window.innerWidth - rect.width - 10, Math.max(8, clientX - rect.width / 2));
        const y = Math.max(8, clientY - rect.height - 12);
        tipEl.style.left = `${x}px`;
        tipEl.style.top = `${y}px`;
      }
      function hideTip() { tipEl.classList.remove("show"); }

      function effectiveState() {
        if (sampleMode) {
          if (!sampleData) sampleData = buildSampleData();
          if (rawState && rawState.theme) sampleData.theme = rawState.theme;
          return sampleData;
        }
        return rawState || { history: {}, sessionLogs: [], sessions: [], goal: 4, theme: "dark", streakData: { streak: 0, bestStreak: 0 } };
      }

      function getHistoryMap(st) {
        const sessions = Array.isArray(st.sessions) ? st.sessions : [];
        if (sessionFilter === "all") return st.history || {};
        const targetId = sessionFilter === "active" ? st.activeSession : sessionFilter;
        const found = sessions.find(s => s.id === targetId);
        return (found && found.history) ? found.history : (st.history || {});
      }

      function getFilteredLogs(st) {
        const logs = Array.isArray(st.sessionLogs) ? st.sessionLogs : [];
        const targetId = sessionFilter === "active" ? st.activeSession : sessionFilter;
        return logs.filter(l => {
          if (sessionFilter !== "all" && l.sessionId && l.sessionId !== targetId) return false;
          if (subjectFilter && l.subject !== subjectFilter) return false;
          return true;
        });
      }

      function filterHistoryBySubject(rawHist, subj, st) {
        if (!subj) return rawHist;
        const out = {};
        const logsByDayItems = {};
        for (const l of getFilteredLogs(st)) {
          if (!l || l.subject !== subj || !l.dayKey || !l.taskTitle) continue;
          if (!logsByDayItems[l.dayKey]) logsByDayItems[l.dayKey] = {};
          logsByDayItems[l.dayKey][l.taskTitle] = (logsByDayItems[l.dayKey][l.taskTitle] || 0) + (l.durSec || 0);
        }
        for (const [dk, rec] of Object.entries(rawHist || {})) {
          const sSec = (rec && rec.tasks && rec.tasks[subj]) || 0;
          if (sSec <= 0) continue;
          const total = Math.max(1, rec.sec || sSec);
          const scale = Math.min(1, sSec / total);
          const hourly = {};
          for (const [h, hv] of Object.entries(rec.hourly || {})) hourly[h] = Math.round((hv || 0) * scale);
          const modes = {};
          for (const [m, mv] of Object.entries(rec.modes || {})) modes[m] = Math.round((mv || 0) * scale);
          out[dk] = { sec: sSec, sessions: Math.max(1, Math.round((rec.sessions || 1) * scale)), tasks: { [subj]: sSec }, items: logsByDayItems[dk] || {}, hourly, modes };
        }
        return out;
      }

      function computeCalibrationForState(st, dates) {
        let count = 0, totalEst = 0, totalAct = 0;
        const dateSet = dates ? new Set(dates.map(dayKey)) : null;
        const loggedTaskNames = dateSet ? new Set(
          getFilteredLogs(st).filter(l => l && dateSet.has(l.dayKey) && l.taskTitle).map(l => `${l.subject || ""}|${l.taskTitle}`)
        ) : null;
        const addList = (list, subjName) => {
          if (subjectFilter && subjName !== subjectFilter) return;
          for (const it of (Array.isArray(list) ? list : [])) {
            if (!it || !(it.estSec > 0) || !(it.focusSec >= 60)) continue;
            if (loggedTaskNames && loggedTaskNames.size > 0 && !loggedTaskNames.has(`${subjName || ""}|${it.t}`)) continue;
            count++; totalEst += it.estSec; totalAct += it.focusSec;
          }
        };
        if (sessionFilter === "all") {
          for (const s of (Array.isArray(st.sessions) ? st.sessions : [])) {
            for (const tk of (Array.isArray(s.tasks) ? s.tasks : [])) addList(tk.subtasks, tk.name);
          }
        } else {
          const targetId = sessionFilter === "active" ? st.activeSession : sessionFilter;
          const found = (st.sessions || []).find(x => x.id === targetId);
          if (found && Array.isArray(found.tasks)) {
            for (const tk of found.tasks) addList(tk.subtasks, tk.name);
          } else {
            addList(st.subtasks, st.task);
          }
        }
        if (!count || !totalEst) return null;
        return { count, ratio: Math.round((totalAct / totalEst) * 100) / 100, avgEstMin: Math.round(totalEst / count / 60), avgActMin: Math.round(totalAct / count / 60) };
      }

      function computeExamSummary(st, hist) {
        if (!st.examDate) return null;
        const parts = String(st.examDate).split("-").map(Number);
        if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return null;
        const today = startOfDay(new Date());
        const target = new Date(parts[0], parts[1] - 1, parts[2]);
        const daysLeft = Math.round((target - today) / 86400000);
        let doneSec = 0;
        for (const rec of Object.values(hist || {})) doneSec += (rec && rec.sec) || 0;
        const targetH = Math.max(1, Number(st.examTargetHours || 40));
        const remH = Math.max(0, targetH - doneSec / 3600);
        const progressPct = Math.min(100, Math.round(((doneSec / 3600) / targetH) * 100));
        return { daysLeft, targetH, doneH: doneSec / 3600, remH, progressPct, reqDaily: daysLeft > 0 ? remH / daysLeft : remH, label: st.examLabel || "Deadline" };
      }

      function resolveTargetDailyPace(st, hist) {
        const ms = st.milestoneSummary;
        if (Array.isArray(st.milestones) && st.milestones.length) {
          if (ms && Array.isArray(ms.active) && ms.active.length) {
            const sumDone = ms.active.reduce((a, x) => a + (x.doneHours || 0), 0);
            const sumTgt = ms.active.reduce((a, x) => a + (x.targetHours || 0), 0);
            const progressPct = sumTgt > 0 ? Math.min(100, Math.round((sumDone / sumTgt) * 100)) : 0;
            return { daysLeft: ms.nearest ? ms.nearest.daysLeft : 0, reqDaily: ms.combinedReqDaily || 0, progressPct, label: ms.nearest ? ms.nearest.title : "Milestones" };
          }
          return null;
        }
        return computeExamSummary(st, hist);
      }

      function getPeriodDates() {
        const today = startOfDay(new Date());
        const end = anchorDate > today ? today : anchorDate;
        if (range === "today") return [end];
        if (range === "week") return Array.from({ length: 7 }, (_, i) => addDays(end, -(6 - i)));
        if (range === "month") return Array.from({ length: 30 }, (_, i) => addDays(end, -(29 - i)));
        return null;
      }

      function aggregatePeriod(hist, dates) {
        const agg = { sec: 0, breakSec: 0, sessions: 0, hourly: {}, tasks: {}, items: {}, modes: {}, days: [], activeDays: 0 };
        if (dates) {
          for (const d of dates) {
            const dk = dayKey(d);
            const entry = hist[dk];
            if (entry && entry.sec > 0) agg.activeDays++;
            mergeHistoryBuckets(agg, entry);
            agg.days.push({ date: d, key: dk, sec: entry?.sec || 0, sessions: entry?.sessions || 0 });
          }
        } else {
          const keys = Object.keys(hist).sort((a, b) => parseDayKey(a) - parseDayKey(b));
          for (const dk of keys) {
            const entry = hist[dk];
            if (entry && entry.sec > 0) agg.activeDays++;
            mergeHistoryBuckets(agg, entry);
            agg.days.push({ date: parseDayKey(dk), key: dk, sec: entry?.sec || 0, sessions: entry?.sessions || 0 });
          }
        }
        return agg;
      }

      function previousDatesFor(dates) {
        if (!dates || !dates.length) return null;
        return dates.map(d => addDays(d, -dates.length));
      }

      function syncHeaderUI(st) {
        const today = startOfDay(new Date());
        const isAtToday = dayKey(anchorDate) === dayKey(today);
        const btnNext = container.querySelector("[data-act='next']");
        if (btnNext) btnNext.disabled = range === "all" || isAtToday;
        const btnPrev = container.querySelector("[data-act='prev']");
        if (btnPrev) btnPrev.disabled = range === "all";

        container.querySelectorAll("#avDepthSeg button").forEach(b => b.classList.toggle("active", b.dataset.depth === depthMode));
        container.querySelectorAll("#avRangeSeg button").forEach(b => b.classList.toggle("active", b.dataset.range === range));

        datePick.value = isoInputVal(anchorDate);
        datePick.max = isoInputVal(today);

        const label = range === "all" ? "All Time"
          : range === "week" ? (isAtToday ? "Last 7 Days" : `7d · ${MONTHS_SHORT[anchorDate.getMonth()]} ${anchorDate.getDate()}`)
          : range === "month" ? (isAtToday ? "Last 30 Days" : `30d · ${MONTHS_SHORT[anchorDate.getMonth()]} ${anchorDate.getDate()}`)
          : (isAtToday ? "Today" : `${DAYS_SHORT[anchorDate.getDay()]}, ${MONTHS_SHORT[anchorDate.getMonth()]} ${anchorDate.getDate()}`);
        dateTxt.textContent = label;
        subjChip.classList.toggle("show", !!subjectFilter);
        if (subjectFilter) subjChipTxt.textContent = `Subject: ${subjectFilter}`;
        sampleBtn.classList.toggle("active", sampleMode);
        sampleBtn.textContent = sampleMode ? "Exit Sample" : "Sample";

        const sessions = Array.isArray(st.sessions) ? st.sessions : [];
        const activeSess = sessions.find(s => s.id === st.activeSession);
        sessionSel.innerHTML = [
          `<option value="active">Active: ${esc(activeSess ? activeSess.name : "Default")}</option>`,
          `<option value="all">All Workspaces</option>`,
          ...sessions.filter(s => s.id !== st.activeSession).map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`)
        ].join("");
        if ([...sessionSel.options].some(o => o.value === sessionFilter)) sessionSel.value = sessionFilter;
        else { sessionFilter = "active"; sessionSel.value = "active"; }

        if (onPeriodText) {
          const wsName = sessionFilter === "all" ? "All Workspaces" : (sessions.find(s => s.id === (sessionFilter === "active" ? st.activeSession : sessionFilter))?.name || "Focus");
          onPeriodText(`· ${label} · ${wsName}${sampleMode ? " (Sample)" : ""}`);
        }
      }

      /* =====================================================================
         TAB 1 RENDERER: EXACT IMAGE 1 TWIN
         ===================================================================== */
      function renderSummaryMode(st, rawHist, hist, rawAgg, agg, prevAgg, dates) {
        const filteredLogs = getFilteredLogs(st);
        const allowedSet = dates ? new Set(dates.map(dayKey)) : null;
        const periodLogs = filteredLogs.filter(l => !allowedSet || allowedSet.has(l.dayKey));
        const cal = computeCalibrationForState(st, dates);
        const sessions = Array.isArray(st.sessions) ? st.sessions : [];
        const wsName = sessionFilter === "all" ? "All Workspaces" : (sessions.find(s => s.id === (sessionFilter === "active" ? st.activeSession : sessionFilter))?.name || "Workspace");
        const rLabel = dateTxt ? dateTxt.textContent : "Today";

        const engine = window.DailoEngine;
        const brief = engine && engine.buildAnalyticsBriefing
          ? engine.buildAnalyticsBriefing({
              agg, prevAgg, logs: filteredLogs, history: hist, allowedDayKeys: allowedSet,
              goalHours: st.goal || 4, streakData: st.streakData || {}, milestoneSummary: st.milestoneSummary || null,
              calibration: cal, range, rangeLabel: rLabel, workspaceLabel: wsName
            })
          : { headline: `${fmtDur(agg.sec)} logged`, bullets: [], markdownSummary: "", aiPromptText: "", metrics: { totalSec: agg.sec, goalPct: 0, deltaPct: null, primeWindow: "—", deepPct: null, completionPct: 100, longestSec: 0 } };
        lastComputedBrief = brief;

        // Col 1 Ice Card: Build 10 pill/dot columns matching exact Image 1 proportion + crisp X-axis labels
        const today = startOfDay(new Date());
        const end = anchorDate > today ? today : anchorDate;
        let iceCols = [];
        if (range === "today") {
          for (let b = 0; b < 10; b++) {
            const h1 = 6 + b * 2;
            const sec = ((agg.hourly[h1] || 0) + (agg.hourly[h1 + 1] || 0));
            const ax = b % 2 === 0 ? fmtHourShort(h1).toLowerCase() : "";
            iceCols.push({ sec, ax, tip: `${pad2(h1)}:00-${pad2(h1 + 2)}:00 · ${fmtDur(sec)}`, jump: "" });
          }
        } else if (range === "all") {
          for (let m = 9; m >= 0; m--) {
            const md = new Date(today.getFullYear(), today.getMonth() - m, 1);
            let sec = 0;
            for (const x of agg.days) {
              if (x.date.getFullYear() === md.getFullYear() && x.date.getMonth() === md.getMonth()) sec += x.sec;
            }
            iceCols.push({ sec, ax: MONTHS_SHORT[md.getMonth()].slice(0, 3), tip: `${MONTHS_SHORT[md.getMonth()]} ${md.getFullYear()} · ${fmtDur(sec)}`, jump: "" });
          }
        } else {
          const span = 10;
          const step = range === "month" ? 3 : 1;
          for (let i = span - 1; i >= 0; i--) {
            const d = addDays(end, -(i * step));
            let sec = 0;
            for (let k = 0; k < step; k++) sec += hist[dayKey(addDays(d, -k))]?.sec || 0;
            const ax = (i % 2 === 0 || step === 1) ? `${d.getDate()}${step > 1 ? "" : MONTHS_SHORT[d.getMonth()][0]}` : "";
            iceCols.push({ sec, ax, tip: `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()} · ${fmtDur(sec)}`, jump: dayKey(d) });
          }
        }
        const maxIce = Math.max(1, ...iceCols.map(c => c.sec));
        const iceVizHtml = iceCols.map(c => {
          if (c.sec <= 0) {
            return `<div class="av-ice-col" data-tip-main="${esc(c.tip)}" data-jump="${esc(c.jump)}"><span class="av-ice-dot"></span></div>`;
          }
          const hPct = Math.max(20, Math.round((c.sec / maxIce) * 100));
          return `<div class="av-ice-col" data-tip-main="${esc(c.tip)}" data-jump="${esc(c.jump)}"><span class="av-ice-pill" style="height:${hPct}%"></span></div>`;
        }).join("");
        const iceAxisHtml = iceCols.map(c => `<span>${esc(c.ax)}</span>`).join("");

        const lvl = st.streakData || {};
        const streak = lvl.streak || 0;
        const bestStreak = Math.max(streak, lvl.bestStreak || 0);
        const compCount = periodLogs.filter(l => l.completed !== false).length || agg.sessions;
        const totalBlockCount = periodLogs.length || agg.sessions;
        const pomoCount = agg.sessions || compCount;
        const longestStr = brief.metrics.longestSec > 0 ? ` · ${fmtDur(brief.metrics.longestSec)} max` : "";

        // Col 2 Top: Subject Breakdown rows + underline proportional accent
        const subEntries = Object.entries(rawAgg.tasks || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
        const sumSub = Math.max(1, subEntries.reduce((a, [, v]) => a + v, 0));
        const top3Sub = subEntries.slice(0, 3);
        const subRowsHtml = top3Sub.length
          ? top3Sub.map(([name, sec]) => {
              const pct = Math.round((sec / sumSub) * 100);
              const isSel = subjectFilter === name;
              return `
                <div class="av-s-stat-item${isSel ? " is-sel" : ""}" data-subj="${esc(name)}" data-tip-main="${esc(name)} · ${fmtDur(sec)}" data-tip-sub="${pct}% · Click to filter">
                  <div class="av-s-stat-line"><span>${esc(name)}</span><span>${fmtDur(sec)}</span></div>
                  <div class="av-s-underline"><i style="width:${pct}%"></i></div>
                </div>`;
            }).join("")
          : `<div class="av-s-stat-line" style="color:#6E7078;"><span>No subjects recorded yet</span><span>0m</span></div>`;
        const extraSubCount = Math.max(0, subEntries.length - 3);

        // Col 2 Bot: Previous vs Current striped + ice blocks
        const prevSec = prevAgg ? prevAgg.sec : 0;
        const curSec = agg.sec;
        const maxCmp = Math.max(1, prevSec, curSec);
        const prevH = prevSec > 0 ? Math.max(26, Math.round((prevSec / maxCmp) * 72)) : 32;
        const curH = curSec > 0 ? Math.max(28, Math.round((curSec / maxCmp) * 76)) : 32;
        const m = brief.metrics;
        const cmpHeadline = m.deltaPct !== null
          ? `${m.deltaPct >= 0 ? "+" : ""}${m.deltaPct.toFixed(1)}<small>%</small>`
          : `${fmtDur(curSec)}`;
        const prevCap = range === "today" ? "Previous" : range === "week" ? "Prev 7d" : "Prev 30d";
        const curCap = range === "today" ? "Current" : range === "week" ? "This 7d" : "This 30d";

        // Col 3 Top: Prime Window / Completion + Real Session Status Strip
        const compPct = m.completionPct ?? (agg.sessions > 0 ? 100 : 0);
        const recentTicks = periodLogs.slice(0, 14).reverse();
        const compStripHtml = recentTicks.length
          ? recentTicks.map(l => {
              const cls = l.completed === false ? "is-part" : (l.rating === "deep" ? "is-deep" : l.rating === "distracted" ? "is-drift" : "is-good");
              const h = Math.max(6, Math.min(18, Math.round(((l.durSec || 600) / 3600) * 18)));
              const ttl = [l.subject, l.taskTitle].filter(Boolean).join(" · ") || "Block";
              return `<span class="av-s-comp-tick ${cls}" style="height:${h}px" data-tip-main="${esc(ttl)} · ${fmtDur(l.durSec)}" data-tip-sub="${l.completed === false ? "Partial" : (l.rating || "Completed")}"></span>`;
            }).join("")
          : `<span style="font-size:11px;color:#8C8D94;">No blocks yet</span>`;

        // Col 3 Mid: Focus Quality split
        const ratedLogs = periodLogs.filter(l => l.rating);
        const deepPct = ratedLogs.length ? Math.round((ratedLogs.filter(l => l.rating === "deep").length / ratedLogs.length) * 100) : 0;
        const steadyPct = ratedLogs.length ? (100 - deepPct) : compPct;

        // Col 3 Bot: Pink Stacked Dots Matrix (9 days)
        const goalHours = Math.max(0.5, Number(st.goal || 4));
        const dayGoalSec = goalHours * 3600;
        const goalPct = Math.round((agg.sec / (dayGoalSec * (dates ? dates.length : 1))) * 100);
        const dotDays = [];
        for (let i = 8; i >= 0; i--) {
          const d = addDays(end, -i);
          const sec = hist[dayKey(d)]?.sec || 0;
          const cnt = sec <= 0 ? 1 : Math.min(6, 2 + Math.round((sec / dayGoalSec) * 4));
          dotDays.push({ d, sec, cnt, met: sec >= dayGoalSec, dk: dayKey(d) });
        }
        const dotsMatrixHtml = dotDays.map(x => {
          const circles = Array.from({ length: x.cnt }, (_, idx) => {
            const cls = idx === x.cnt - 1 && x.sec > 0 ? (x.met ? " peak" : " on") : (x.sec > 0 ? " on" : "");
            return `<span class="av-dm-circle${cls}"></span>`;
          }).join("");
          return `<div class="av-dot-col" data-jump="${esc(x.dk)}" data-tip-main="${esc(DAYS_SHORT[x.d.getDay()])}, ${MONTHS_SHORT[x.d.getMonth()]} ${x.d.getDate()} · ${fmtDur(x.sec)}" data-tip-sub="${Math.round((x.sec / dayGoalSec) * 100)}% of ${goalHours}h goal">${circles}</div>`;
        }).join("");

        const dotAxisHtml = dotDays.map(x => `<span>${DAYS_SHORT[x.d.getDay()][0]}${x.d.getDate()}</span>`).join("");

        summaryWrap.innerHTML = `
          <div class="av-sum-col">
            <section class="av-s-card av-s-ice">
              <div class="av-s-hd">
                <span class="av-s-lbl">Focus time · ${esc(wsName)} · ${pomoCount} ${pomoCount === 1 ? "pomo" : "pomos"}</span>
                <button class="av-s-cal-btn" data-act="openDatePick" title="Select date">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v3.5M16 3v3.5M3.5 9.5h17"/>
                  </svg>
                </button>
              </div>
              <div class="av-s-hero-num">${esc(fmtDur(agg.sec))}</div>
              <div class="av-ice-viz">${iceVizHtml}</div>
              <div class="av-ice-axis">${iceAxisHtml}</div>
            </section>
            <section class="av-s-card av-s1-bot" data-act="switchToAdvance" title="Open Advance telemetry">
              <span class="av-s-lbl">Completed rounds${esc(longestStr)}</span>
              <div class="av-s1-bot-row">
                <span class="av-s1-bot-num">${compCount} / ${Math.max(compCount, totalBlockCount)}</span>
                <span class="av-diag-arrow">↗</span>
              </div>
            </section>
          </div>

          <div class="av-sum-col">
            <section class="av-s-card av-s2-top">
              <span class="av-s-lbl">Subject focus allocation</span>
              <div class="av-s-stat-rows">${subRowsHtml}</div>
              <div class="av-s-top-foot">
                <span class="av-s-more">${extraSubCount > 0 ? `+${extraSubCount} more` : (cal ? `${cal.ratio}× est pace` : `${streak}d streak`)}</span>
                <button class="av-outline-pill" data-act="switchToAdvance">View all analytics</button>
              </div>
            </section>
            <section class="av-s-card av-s2-bot">
              <span class="av-s-lbl">Focus vs previous period</span>
              <div class="av-s-big-pct">${cmpHeadline}</div>
              <div class="av-s-cmp-grid">
                <div class="av-s-cmp-col">
                  <div class="av-s-cmp-box prev" style="height:${prevH}px" data-tip-main="${prevCap} · ${fmtDur(prevSec)}"></div>
                  <span class="av-s-cmp-cap">${prevCap}</span>
                </div>
                <div class="av-s-cmp-col">
                  <div class="av-s-cmp-box cur" style="height:${curH}px" data-tip-main="${curCap} · ${fmtDur(curSec)}"></div>
                  <span class="av-s-cmp-cap">${curCap}</span>
                </div>
              </div>
            </section>
          </div>

          <div class="av-sum-col">
            <section class="av-s-card av-s3-top">
              <span class="av-s-lbl">Completion · Prime ${esc(m.primeWindow)}</span>
              <div class="av-s-tick-row">
                <span class="av-s-med-num">${compPct}<small style="font-size:18px;">%</small></span>
                <div class="av-s-comp-strip">${compStripHtml}</div>
              </div>
            </section>
            <section class="av-s-card av-s3-mid">
              <span class="av-s-lbl">Focus quality · ${m.unbrokenPct ?? 100}% unbroken</span>
              <div class="av-s-split">
                <div class="av-s-split-item">
                  <span class="av-s-split-val">${deepPct}<small>%</small></span>
                  <span class="av-s-split-txt">deep</span>
                </div>
                <div class="av-s-split-item">
                  <span class="av-s-split-val">${steadyPct}<small>%</small></span>
                  <span class="av-s-split-txt">${ratedLogs.length ? "good/drift" : "complete"}</span>
                </div>
              </div>
            </section>
            <section class="av-s-card av-s-pink">
              <span class="av-s-lbl">Goal pacing · ${streak}d streak (Best ${bestStreak}d)</span>
              <div class="av-s-hero-num" style="margin-top:6px;">${goalPct}<small>%</small></div>
              <div class="av-s-pink-sub">${fmtDur(agg.sec)} / ${fmtDur(dayGoalSec * (dates ? dates.length : 1))} target</div>
              <div class="av-dot-matrix">
                <div class="av-dot-cols">${dotsMatrixHtml}</div>
                <div class="av-dot-axis">${dotAxisHtml}</div>
              </div>
            </section>
          </div>
        `;
      }

      /* =====================================================================
         TAB 2 RENDERER: EXACT IMAGE 2 TWIN (HORIZONTAL ARCHITECTURAL ADVANCE)
         ===================================================================== */
      function renderAdvanceMode(st, rawHist, hist, rawAgg, agg, prevAgg, dates) {
        const filteredLogs = getFilteredLogs(st);
        const allowedSet = dates ? new Set(dates.map(dayKey)) : null;
        const periodLogs = filteredLogs
          .filter(l => !allowedSet || allowedSet.has(l.dayKey))
          .slice()
          .sort((a, b) => (b.tsStart || 0) - (a.tsStart || 0));

        const cal = computeCalibrationForState(st, dates);
        const sessions = Array.isArray(st.sessions) ? st.sessions : [];
        const wsName = sessionFilter === "all" ? "ALL WORKSPACES" : (sessions.find(s => s.id === (sessionFilter === "active" ? st.activeSession : sessionFilter))?.name || "WORKSPACE").toUpperCase();
        const rLabel = dateTxt ? dateTxt.textContent.toUpperCase() : "TODAY";

        const engine = window.DailoEngine;
        const brief = engine && engine.buildAnalyticsBriefing
          ? engine.buildAnalyticsBriefing({
              agg, prevAgg, logs: filteredLogs, history: hist, allowedDayKeys: allowedSet,
              goalHours: st.goal || 4, streakData: st.streakData || {}, milestoneSummary: st.milestoneSummary || null,
              calibration: cal, range, rangeLabel: rLabel, workspaceLabel: wsName
            })
          : { headline: `${fmtDur(agg.sec)} logged`, bullets: [], markdownSummary: "", aiPromptText: "", metrics: { totalSec: agg.sec, goalPct: 0, deltaPct: null, primeWindow: "—", deepPct: null, completionPct: 100, longestSec: 0 } };
        lastComputedBrief = brief;
        const m = brief.metrics;

        const goalHours = Math.max(0.5, Number(st.goal || 4));
        const periodDays = range === "all" ? Math.max(1, agg.activeDays || 1) : (dates ? dates.length : 1);
        const goalTargetSec = goalHours * 3600 * periodDays;
        const lvl = st.streakData || {};
        const streak = lvl.streak || 0;
        const bestStreak = Math.max(streak, lvl.bestStreak || 0);
        const avgBlockSec = periodLogs.length
          ? periodLogs.reduce((a, l) => a + (l.durSec || 0), 0) / periodLogs.length
          : (agg.sessions > 0 ? agg.sec / agg.sessions : 0);
        const compCount = periodLogs.filter(l => l.completed !== false).length || agg.sessions;
        const totalBlockCount = periodLogs.length || agg.sessions;

        // Lifetime / period hours + exam target
        let lifeSec = 0;
        for (const r of Object.values(hist || {})) lifeSec += r?.sec || 0;
        const exam = resolveTargetDailyPace(st, hist);
        const examTargetH = st.examTargetHours ? Number(st.examTargetHours) : Math.max(20, Math.ceil((lifeSec / 3600) / 25) * 25 || 100);

        // 14-week micro heatmap matrix inside Column 1 Bottom tile
        const today = startOfDay(new Date());
        const todayMonIdx = (today.getDay() + 6) % 7;
        const endSunday = addDays(today, 6 - todayMonIdx);
        const hmWeeks = 14;
        const startMon = addDays(endSunday, -(hmWeeks * 7 - 1));
        const dayGoalSec = Math.max(1800, goalHours * 3600);
        const selKey = dayKey(anchorDate);
        let hmColsHtml = "";
        for (let w = 0; w < hmWeeks; w++) {
          const wStart = addDays(startMon, w * 7);
          let colCells = "";
          for (let r = 0; r < 7; r++) {
            const d = addDays(wStart, r);
            const isFuture = d > today;
            const dk = dayKey(d);
            const sec = hist[dk]?.sec || 0;
            const ratio = sec / dayGoalSec;
            const lv = sec <= 0 ? 0 : ratio < 0.25 ? 1 : ratio < 0.55 ? 2 : ratio < 0.9 ? 3 : 4;
            colCells += `<div class="av-adv-hm-c${lv ? ` lv${lv}` : ""}${isFuture ? " future" : ""}${dk === selKey ? " sel" : ""}" data-jump="${isFuture ? "" : esc(dk)}" data-tip-main="${esc(DAYS_SHORT[d.getDay()])}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()} · ${fmtDur(sec)}" data-tip-sub="${Math.round(ratio * 100)}% goal"></div>`;
          }
          hmColsHtml += `<div class="av-adv-hm-col">${colCells}</div>`;
        }

        // Column 2 Top: Breakdown Allocation rows
        const srcMap = allocMode === "subjects" ? rawAgg.tasks : allocMode === "tasks" ? rawAgg.items : rawAgg.modes;
        let allocEntries = Object.entries(srcMap || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
        let allocRowsHtml = "";
        if (allocMode === "est") {
          const estRows = [];
          const listSessions = sessionFilter === "all"
            ? (Array.isArray(st.sessions) ? st.sessions : [])
            : (Array.isArray(st.sessions) ? st.sessions.filter(x => x && x.id === (sessionFilter === "active" ? st.activeSession : sessionFilter)) : []);
          for (const ws of listSessions) {
            for (const tk of (Array.isArray(ws.tasks) ? ws.tasks : [])) {
              if (subjectFilter && tk.name !== subjectFilter) continue;
              for (const sub of (Array.isArray(tk.subtasks) ? tk.subtasks : [])) {
                if (sub && sub.estSec > 0 && sub.focusSec >= 60) {
                  estRows.push({ label: sub.t, focusSec: sub.focusSec, estSec: sub.estSec, ratio: Math.round((sub.focusSec / sub.estSec) * 100) / 100 });
                }
              }
            }
          }
          allocEntries = estRows;
          allocRowsHtml = estRows.slice(0, 5).map(it => {
            const pctFill = Math.min(100, Math.round(it.ratio * 50));
            return `<div class="av-adv-row"><div class="av-adv-row-top"><span class="av-adv-row-lbl">${esc(it.label)}</span><span class="av-adv-row-val">${fmtDur(it.focusSec)} / ${fmtDur(it.estSec)} (${it.ratio}×)</span></div><div class="av-adv-row-bar"><i style="width:${pctFill}%"></i></div></div>`;
          }).join("")
            || `<div class="av-adv-row"><div class="av-adv-row-top"><span class="av-adv-row-lbl">Tag tasks with ~rounds (e.g. ~2)</span><span class="av-adv-row-val">—</span></div></div>`;
        } else {
          const sumAlloc = Math.max(1, allocEntries.reduce((a, [, v]) => a + v, 0));
          allocRowsHtml = allocEntries.slice(0, 5).map(([name, sec]) => {
            const disp = allocMode === "modes" ? (name[0].toUpperCase() + name.slice(1)) : name;
            const pct = Math.round((sec / sumAlloc) * 100);
            const isSel = allocMode === "subjects" && subjectFilter === name;
            const attr = allocMode === "subjects" ? ` data-subj="${esc(name)}"` : "";
            return `<div class="av-adv-row${isSel ? " is-sel" : ""}"${attr}><div class="av-adv-row-top"><span class="av-adv-row-lbl">${esc(disp)}</span><span class="av-adv-row-val">${fmtDur(sec)} · ${pct}%</span></div><div class="av-adv-row-bar"><i style="width:${pct}%"></i></div></div>`;
          }).join("") || `<div class="av-adv-row"><div class="av-adv-row-top"><span class="av-adv-row-lbl">No records yet</span><span class="av-adv-row-val">0m</span></div></div>`;
        }

        const wbAll = engine && engine.computeWeekdayBreakdown ? engine.computeWeekdayBreakdown(hist, null) : { days: [], bestDay: null };
        const bestWd = wbAll.bestDay || m.bestWeekday;
        const diagTitle = m.deltaPct !== null
          ? `${Math.abs(m.deltaPct)}% ${m.deltaPct >= 0 ? "AHEAD OF" : "BELOW"} PRIOR`
          : (agg.sec > 0 ? `${agg.sessions || compCount} POMOS LOGGED` : "READY FOR FOCUS");
        const diagBullets = [
          brief.bullets[0] || "Start a session to build subject allocation insights.",
          exam ? `Deadline (${exam.label}): ${exam.daysLeft}d left · ${exam.reqDaily.toFixed(1)}h/d required pace.` : `Daily pace goal: ${goalHours}h/d · Best day: ${bestWd ? `${bestWd.short} (${fmtDur(bestWd.avgSec)}/d)` : "—"}.`,
          cal ? `Est. accuracy (${cal.count} tasks): ${cal.ratio}× (${cal.avgActMin}m actual vs ${cal.avgEstMin}m est).` : `Tag tasks with ~2 to measure actual-vs-estimate accuracy.`
        ];

        // Column 3-4 Top: Main Telemetry Panel (7D / 14D / 30D / WEEKDAY / TIMELINE / HOURLY / APPS)
        const end = anchorDate > today ? today : anchorDate;
        let teleReadout = `${fmtHoursCompact(agg.sec)}H`;
        let teleSub = `RANGE TOTAL`;
        let teleStageHtml = "";

        if (advTelemetryMode === "12w") {
          const wkList = engine && engine.computeWeeklyTrend ? engine.computeWeeklyTrend(hist, 12, end) : [];
          const wTotal = wkList.reduce((a, w) => a + w.totalSec, 0);
          const maxW = Math.max(1, ...wkList.map(w => w.totalSec));
          const pkVal = Math.max(...wkList.map(w => w.totalSec));
          let pkIdx = -1;
          for (let i = wkList.length - 1; i >= 0; i--) if (wkList[i].totalSec > 0 && wkList[i].totalSec === pkVal) { pkIdx = i; break; }
          teleReadout = `${(wTotal / 3600).toFixed(1)}H`;
          teleSub = `12-WEEK MACRO TOTAL`;
          teleStageHtml = `<div class="av-adv-pillars" style="grid-template-columns:repeat(${Math.max(1, wkList.length)}, minmax(0, 1fr))">` +
            wkList.map((w, idx) => {
              const isPeak = idx === pkIdx;
              const h = w.totalSec > 0 ? Math.max(12, Math.round((w.totalSec / maxW) * 76)) : 4;
              return `<div class="av-adv-p-col${isPeak ? " peak" : ""}" data-jump="${esc(w.weekKey)}" data-tip-main="Wk ${esc(w.label)} · ${(w.totalSec / 3600).toFixed(1)}h" data-tip-sub="${w.activeDays} active days">${isPeak ? `<div class="av-adv-p-tag">${(w.totalSec / 3600).toFixed(1)}H<br/>${esc(w.label)}</div>` : ""}<div class="av-adv-p-bar" style="height:${h}%"></div></div>`;
            }).join("") + `</div>`;
        } else if (advTelemetryMode === "weekday") {
          const wb = wbAll;
          const maxW = Math.max(1, ...wb.days.map(x => x.avgSec));
          const bestIdx = wb.bestDay ? wb.bestDay.idx : -1;
          teleReadout = wb.bestDay ? wb.bestDay.short.toUpperCase() : "—";
          teleSub = `BEST WEEKDAY AVG (ALL HISTORY)`;
          teleStageHtml = `<div class="av-adv-pillars" style="grid-template-columns:repeat(7, minmax(0, 1fr))">` +
            wb.days.map(x => {
              const isPeak = x.idx === bestIdx && x.avgSec > 0;
              const h = x.avgSec > 0 ? Math.max(12, Math.round((x.avgSec / maxW) * 76)) : 4;
              return `<div class="av-adv-p-col${isPeak ? " peak" : ""}" data-tip-main="${esc(x.full)} · Avg ${fmtDur(x.avgSec)}" data-tip-sub="${x.activeDays} active days (${fmtDur(x.totalSec)} total)">${isPeak ? `<div class="av-adv-p-tag">${fmtDur(x.avgSec)}<br/>${x.short.toUpperCase()}</div>` : `<div class="av-adv-p-tag" style="color:#82848B;">${x.short.toUpperCase()}</div>`}<div class="av-adv-p-bar" style="height:${h}%"></div></div>`;
            }).join("") + `</div>`;
        } else if (advTelemetryMode === "timeline") {
          let targetDk = dayKey(anchorDate);
          let dayLogs = filteredLogs.filter(l => l && l.dayKey === targetDk);
          if (!dayLogs.length && filteredLogs.length) {
            const latest = filteredLogs.filter(l => !allowedSet || allowedSet.has(l.dayKey)).sort((a, b) => (b.tsEnd || 0) - (a.tsEnd || 0))[0];
            if (latest && latest.dayKey) { targetDk = latest.dayKey; dayLogs = filteredLogs.filter(l => l && l.dayKey === targetDk); }
          }
          const tl = engine && engine.buildDayTimelineBlocks ? engine.buildDayTimelineBlocks(dayLogs, targetDk, 4) : null;
          const blks = tl ? tl.mergedBlocks : [];
          teleReadout = tl ? fmtDur(tl.totalSec).toUpperCase() : "0M";
          teleSub = `${targetDk} · ${tl ? tl.blocks.length : 0} BLOCKS`;
          teleStageHtml = blks.length
            ? `<div class="av-adv-tl-strip">${blks.map(b => {
                const cls = b.completed === false ? "is-part" : (b.rating ? `r-${b.rating}` : "");
                const lbl = [b.subject, b.taskTitle].filter(Boolean).join(" · ") || "Focus";
                const clickId = (b.ids && b.ids[0]) || b.id || "";
                return `<div class="av-adv-tl-blk ${cls}" style="left:${b.leftPct.toFixed(2)}%;width:${b.widthPct.toFixed(2)}%" data-tl-id="${esc(clickId)}" data-tip-main="${esc(lbl)} · ${fmtDur(b.durSec)}" data-tip-sub="Click block to cycle rating"></div>`;
              }).join("")}</div>
              <div style="display:flex;justify-content:space-between;font-size:10px;color:#93959D;margin-top:8px;"><span>${tl.startHour}:00</span><span>CLICK BLOCK TO RATE (BLUE=DEEP · STONE=GOOD · AMBER=DRIFT)</span><span>${tl.endHour}:00</span></div>`
            : `<div style="font-size:11px;color:#82848B;padding:24px 0;">NO TIMED BLOCKS RECORDED ON THIS DAY.</div>`;
        } else if (advTelemetryMode === "apps") {
          const usage = st.appUsage || {};
          const keysToRead = dates ? dates.map(dayKey) : Object.keys(usage);
          const appTotals = {};
          for (const k of keysToRead) for (const [app, sec] of Object.entries(usage[k] || {})) appTotals[app] = (appTotals[app] || 0) + sec;
          const topApps = Object.entries(appTotals).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 7);
          const maxApp = Math.max(1, ...topApps.map(([, v]) => v));
          teleReadout = `${topApps.length} APPS`;
          teleSub = `ACTIVE FOCUS WINDOWS`;
          teleStageHtml = topApps.length
            ? `<div class="av-adv-pillars" style="grid-template-columns:repeat(${topApps.length}, minmax(0, 1fr))">` +
              topApps.map(([app, sec], i) => {
                const h = Math.max(12, Math.round((sec / maxApp) * 76));
                return `<div class="av-adv-p-col${i === 0 ? " peak" : ""}" data-tip-main="${esc(app)} · ${fmtDur(sec)}"><div class="av-adv-p-tag">${esc(app.slice(0, 9))}</div><div class="av-adv-p-bar" style="height:${h}%"></div></div>`;
              }).join("") + `</div>`
            : `<div style="font-size:11px;color:#82848B;padding:24px 0;">FOREGROUND WINDOW TRACKING LOGS WHILE TIMER RUNS.</div>`;
        } else if (advTelemetryMode === "hourly") {
          const cols = Array.from({ length: 12 }, (_, b) => {
            const h1 = b * 2, h2 = h1 + 1;
            return { lbl: fmtHourShort(h1), sec: (agg.hourly[h1] || 0) + (agg.hourly[h2] || 0) };
          });
          const maxH = Math.max(1, ...cols.map(c => c.sec));
          const peakVal = Math.max(...cols.map(c => c.sec));
          let pkI = -1;
          for (let i = cols.length - 1; i >= 0; i--) if (cols[i].sec > 0 && cols[i].sec === peakVal) { pkI = i; break; }
          teleReadout = m.primeWindow || "—";
          teleSub = `2-HOUR DISTRIBUTION`;
          teleStageHtml = `<div class="av-adv-pillars" style="grid-template-columns:repeat(12, minmax(0, 1fr))">` +
            cols.map((c, idx) => {
              const isPeak = idx === pkI;
              const h = c.sec > 0 ? Math.max(12, Math.round((c.sec / maxH) * 76)) : 5;
              return `<div class="av-adv-p-col${isPeak ? " peak" : ""}" data-tip-main="${c.lbl} · ${fmtDur(c.sec)}">${isPeak ? `<div class="av-adv-p-tag">${fmtDur(c.sec)}<br/>${c.lbl}</div>` : ""}<div class="av-adv-p-bar" style="height:${h}%"></div></div>`;
            }).join("") + `</div>`;
        } else {
          const winDays = advTelemetryMode === "7d" ? 7 : advTelemetryMode === "30d" ? 30 : 14;
          const step = advTelemetryMode === "30d" ? 2 : 1;
          const bucketCount = advTelemetryMode === "30d" ? 15 : winDays;
          const cols = [];
          let winTotal = 0;
          for (let i = bucketCount - 1; i >= 0; i--) {
            const d = addDays(end, -(i * step));
            let sec = 0;
            for (let k = 0; k < step; k++) sec += hist[dayKey(addDays(d, -k))]?.sec || 0;
            winTotal += sec;
            cols.push({ d, sec, dk: dayKey(d), lbl: `${MONTHS_SHORT[d.getMonth()].toUpperCase()}.${d.getDate()}` });
          }
          const maxC = Math.max(1, ...cols.map(c => c.sec));
          const peakSec = Math.max(...cols.map(c => c.sec));
          let peakIdx = -1;
          for (let idx = cols.length - 1; idx >= 0; idx--) {
            if (cols[idx].sec > 0 && cols[idx].sec === peakSec) { peakIdx = idx; break; }
          }
          teleReadout = `${(winTotal / 3600).toFixed(1)}H`;
          teleSub = `${winDays}D WINDOW TOTAL`;
          teleStageHtml = `<div class="av-adv-pillars" style="grid-template-columns:repeat(${cols.length}, minmax(0, 1fr))">` +
            cols.map((c, idx) => {
              const isPeak = idx === peakIdx;
              const h = c.sec > 0 ? Math.max(12, Math.round((c.sec / maxC) * 76)) : 4;
              return `<div class="av-adv-p-col${isPeak ? " peak" : ""}" data-jump="${esc(c.dk)}" data-tip-main="${esc(c.lbl)} · ${fmtDur(c.sec)}" data-tip-sub="Click to inspect day">${isPeak ? `<div class="av-adv-p-tag">${(c.sec / 3600).toFixed(1)}H<br/>${esc(c.lbl)}</div>` : ""}<div class="av-adv-p-bar" style="height:${h}%"></div></div>`;
            }).join("") + `</div>`;
        }

        // Real Actionable Ring Metric: Deep Focus % (when blocks rated) OR Unbroken Execution %
        const ratedCount = periodLogs.filter(l => l.rating).length;
        const ringPct = ratedCount > 0 ? (m.deepPct ?? 0) : (m.unbrokenPct ?? (agg.sessions > 0 ? 100 : 0));
        const ringSub = ratedCount > 0 ? `DEEP (${periodLogs.filter(l => l.rating === "deep").length}/${ratedCount})` : "UNBROKEN";
        const r = 56, circ = 2 * Math.PI * r;
        const dashOffset = circ * (1 - Math.min(100, ringPct) / 100);

        const goalPctClamp = Math.min(100, Math.round((agg.sec / Math.max(1, goalTargetSec)) * 100));
        const breakSec = agg.breakSec || 0;
        const restLine = breakSec > 0
          ? `REST ${fmtDur(breakSec).toUpperCase()} (${m.focusBreakRatio ? `${m.focusBreakRatio}:1` : "LOGGED"})`
          : `NO BREAKS LOGGED`;

        // Consistency / Rhythm KPI (unique from TODAY'S FOCUS: tracks Goal Hit Days + Avg Active Day or Exam Required Pace)
        const evalDates = dates || Object.keys(hist || {}).filter(k => (hist[k]?.sec || 0) > 0).map(parseDayKey);
        const goalMetDays = evalDates.filter(d => (hist[dayKey(d)]?.sec || 0) >= dayGoalSec).length;
        const evalCount = Math.max(1, evalDates.length);
        const avgActiveDaySec = agg.activeDays > 0 ? Math.round(agg.sec / agg.activeDays) : 0;
        const pacePctClamp = exam
          ? Math.min(100, Math.round(exam.progressPct || 0))
          : Math.min(100, Math.round((goalMetDays / evalCount) * 100));

        const renderStoneRows = (logsList, flt, qStr) => {
          const q = String(qStr || "").trim().toLowerCase();
          const matched = logsList.filter(l => {
            if (flt === "partial" && l.completed !== false) return false;
            else if (flt === "paused" && !(l.pauseCount > 0)) return false;
            else if ((flt === "deep" || flt === "good" || flt === "distracted") && l.rating !== flt) return false;
            if (q) {
              const hay = `${l.subject || ""} ${l.taskTitle || ""} ${l.sessionName || ""}`.toLowerCase();
              if (!hay.includes(q)) return false;
            }
            return true;
          });
          return matched.slice(0, logLimit).map(l => {
            const ttl = [l.subject, l.taskTitle].filter(Boolean).join(" · ") || "Focus Block";
            const rate = l.rating || "";
            const dObj = parseDayKey(l.dayKey);
            const pTxt = l.pauseCount > 0 ? ` · ${l.pauseCount}p` : "";
            const mTxt = l.manual ? " · manual" : "";
            const meta = `${MONTHS_SHORT[dObj.getMonth()]} ${dObj.getDate()} ${fmtTimeRange(l.tsStart, l.tsEnd)} · ${fmtDur(l.durSec)}${pTxt}${mTxt}`;
            return `
              <div class="av-stone-row">
                <div class="av-stone-main">
                  <span class="av-stone-ttl" title="${esc(ttl)}">${esc(ttl)}</span>
                  <span class="av-stone-meta">${esc(meta)}</span>
                </div>
                <div class="av-stone-rates" data-log-id="${esc(l.id)}">
                  <button class="av-stone-rbtn${rate === "deep" ? " on-deep" : ""}" data-rate="deep">Deep</button>
                  <button class="av-stone-rbtn${rate === "good" ? " on-good" : ""}" data-rate="good">Good</button>
                  <button class="av-stone-rbtn${rate === "distracted" ? " on-distracted" : ""}" data-rate="distracted">Drift</button>
                  <button class="av-stone-del" data-del-log="${esc(l.id)}" title="Delete session entry">×</button>
                </div>
              </div>`;
          }).join("") || `<div class="av-stone-row"><span>NO MATCHING SESSIONS IN FILTER</span></div>`;
        };
        const stoneRowsHtml = renderStoneRows(periodLogs, logFilter, logSearch);
        const totalPauses = m.totalPauses || 0;
        const unbrokenPctVal = m.unbrokenPct ?? (compCount > 0 ? 100 : 0);

        advanceWrap.innerHTML = `
          <div class="av-adv-ticker">
            <div class="av-adv-tick-items">
              <span class="av-adv-ti">WS <strong>${esc(wsName)}</strong></span>
              <span class="av-adv-ti">POMOS <strong>${agg.sessions || compCount}</strong></span>
              <span class="av-adv-ti">PRIME <strong>${esc(m.primeWindow)}</strong></span>
              <span class="av-adv-ti">AVG <strong>${avgBlockSec > 0 ? fmtDur(avgBlockSec).toUpperCase() : "0M"}</strong></span>
              <span class="av-adv-ti">UNBROKEN <strong>${unbrokenPctVal}% (${totalPauses}P)</strong></span>
              <span class="av-adv-ti">STREAK <strong>${streak}D / ${bestStreak}D</strong></span>
            </div>
            <div class="av-adv-tick-acts">
              <button class="av-adv-mini-btn" data-act="copyBrief">Copy Brief</button>
              <button class="av-adv-mini-btn" data-act="copyAiPrompt">AI Prompt</button>
            </div>
          </div>

          <div class="av-adv-grid">
            <section class="av-adv-tile slate av-t-focus">
              <span class="av-adv-k">${range === "today" ? "TODAY'S FOCUS" : `${rLabel} FOCUS`}</span>
              <div class="av-adv-num-row">
                <span class="av-adv-big">${fmtHoursCompact(agg.sec)}<small>H</small></span>
                <span class="av-adv-den">/ ${fmtHoursCompact(goalTargetSec)}H (${goalPctClamp}%) · ${agg.sessions || compCount}P</span>
              </div>
            </section>

            <section class="av-adv-tile av-t-tasks">
              <span class="av-adv-k">UNBROKEN &amp; PAUSES</span>
              <div class="av-adv-num-row">
                <span class="av-adv-big">${compCount}</span>
                <span class="av-adv-den">/ ${Math.max(compCount, totalBlockCount)} · ${totalPauses} PAUSES</span>
              </div>
            </section>

            <section class="av-adv-tile av-t-matrix">
              <div class="av-adv-tile-hd">
                <span class="av-adv-k">LIFETIME &amp; BEST DAY</span>
                <span class="av-round-arrow" data-advtele="weekday" style="cursor:pointer;" title="Inspect Mon-Sun weekday breakdown">↗</span>
              </div>
              <div style="display:flex;align-items:baseline;justify-content:space-between;gap:6px;">
                <span class="av-adv-big" style="font-size:28px;">${(lifeSec / 3600).toFixed(1)}<small>H</small></span>
                <span class="av-adv-den">/ ${examTargetH}H</span>
              </div>
              <div class="av-adv-hm-wrap">
                <span class="av-adv-k" style="font-size:9.5px;">BEST DAY: ${bestWd ? `${bestWd.short.toUpperCase()} (${fmtDur(bestWd.avgSec).toUpperCase()}/D)` : "—"}</span>
                <div class="av-adv-hm-cols">${hmColsHtml}</div>
              </div>
            </section>

            <section class="av-adv-tile av-t-alloc">
              <div class="av-adv-tile-hd">
                <span class="av-adv-k">BREAKDOWN</span>
                <div style="display:flex;gap:3px;">
                  <button class="av-adv-mini-btn${allocMode === "subjects" ? " on" : ""}" data-alloc="subjects">Subj</button>
                  <button class="av-adv-mini-btn${allocMode === "tasks" ? " on" : ""}" data-alloc="tasks">Task</button>
                  <button class="av-adv-mini-btn${allocMode === "est" ? " on" : ""}" data-alloc="est">Est</button>
                  <button class="av-adv-mini-btn${allocMode === "modes" ? " on" : ""}" data-alloc="modes">Mode</button>
                </div>
              </div>
              <div class="av-adv-num-row" style="margin-top:4px;padding-top:0;">
                <span class="av-adv-big">${allocEntries.length}</span>
                <span class="av-adv-den">/ ACTIVE</span>
              </div>
              <div class="av-adv-rows">
                ${allocRowsHtml}
              </div>
              <div style="margin-top:auto;padding-top:8px;border-top:1px solid #26282E;display:flex;justify-content:space-between;font-size:10.5px;color:#93959D;">
                <span>TOTAL RANGE</span>
                <span style="color:#EAEAE4;">${fmtDur(agg.sec).toUpperCase()}</span>
              </div>
            </section>

            <section class="av-adv-tile slate av-t-brief">
              <svg width="86" height="86" viewBox="0 0 86 86" style="position:absolute;top:0;right:0;pointer-events:none;">
                <circle cx="86" cy="0" r="64" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="1"/>
                <circle cx="86" cy="0" r="38" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
                <line x1="22" y1="0" x2="86" y2="54" stroke="rgba(255,255,255,0.25)" stroke-width="1"/>
              </svg>
              <div class="av-adv-brief-title">${esc(diagTitle)}</div>
              <div class="av-adv-brief-body">${esc(brief.headline)}</div>
              <ul class="av-adv-brief-list">
                ${diagBullets.map(b => `<li>• ${esc(b)}</li>`).join("")}
              </ul>
            </section>

            <section class="av-adv-tile av-t-balance">
              <div class="av-adv-tile-hd">
                <span class="av-adv-k">TELEMETRY (${esc(teleSub)})</span>
                <div style="display:flex;gap:3px;flex-wrap:wrap;">
                  ${["7d", "14d", "30d", "12w", "weekday", "timeline", "hourly", "apps"].map(k => `<button class="av-adv-mini-btn${advTelemetryMode === k ? " on" : ""}" data-advtele="${k}">${k.toUpperCase()}</button>`).join("")}
                </div>
              </div>
              <div class="av-adv-pillars-wrap">
                <div>
                  <div class="av-adv-big">${esc(teleReadout)}</div>
                  <div class="av-adv-k" style="margin-top:5px;">${m.deltaPct !== null ? `${m.deltaPct >= 0 ? "+" : ""}${m.deltaPct}% VS PREV` : "LOCAL ENGINE"}</div>
                </div>
                <div style="min-width:0;">${teleStageHtml}</div>
              </div>
            </section>

            <section class="av-adv-tile av-t-pace">
              <div class="av-adv-tile-hd">
                <span class="av-adv-k">${exam ? "DEADLINE &amp; PACE" : "GOAL HIT &amp; RHYTHM"}</span>
                <div class="av-adv-stepper">
                  <button data-act="goalDown">−</button>
                  <span>${goalHours}H/D</span>
                  <button data-act="goalUp">+</button>
                </div>
              </div>
              <div class="av-adv-num-row">
                <span class="av-adv-big">${exam ? `${exam.reqDaily.toFixed(1)}<small>H/D</small>` : `${goalMetDays}`}</span>
                <span class="av-adv-den">${exam ? `${exam.daysLeft}D LEFT · ${Math.round(exam.progressPct || 0)}%` : `/ ${evalCount}D MET · AVG ${avgActiveDaySec > 0 ? fmtDur(avgActiveDaySec).toUpperCase() : "0M"}/D`}</span>
              </div>
              <div style="margin-top:6px;font-size:10.5px;color:#A6A8B1;">${esc(restLine)}</div>
              <div class="av-adv-prog-track"><div class="av-adv-prog-fill" style="width:${pacePctClamp}%"></div></div>
            </section>

            <section class="av-adv-tile av-t-ring">
              <div class="av-adv-ring-wrap">
                <svg width="138" height="138" viewBox="0 0 138 138">
                  <circle cx="69" cy="69" r="${r}" fill="none" stroke="#25272D" stroke-width="5"/>
                  <circle cx="69" cy="69" r="${r}" fill="none" stroke="#566B92" stroke-width="5.5" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}" stroke-linecap="round" transform="rotate(-90 69 69)"/>
                </svg>
                <div class="av-adv-ring-center">
                  <span class="av-adv-ring-num">${ringPct}%</span>
                  <span class="av-adv-ring-sub">${esc(ringSub)}</span>
                </div>
              </div>
            </section>

            <section class="av-adv-tile stone av-t-audit">
              <div class="av-t-audit-top">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <span class="av-stone-title">SESSION AUDIT</span>
                  <div class="av-stone-pills">
                    <button class="av-stone-pill${logFilter === "all" ? " on" : ""}" data-lf="all">All (${periodLogs.length})</button>
                    <button class="av-stone-pill${logFilter === "deep" ? " on" : ""}" data-lf="deep">Deep (${periodLogs.filter(l => l.rating === "deep").length})</button>
                    <button class="av-stone-pill${logFilter === "good" ? " on" : ""}" data-lf="good">Good (${periodLogs.filter(l => l.rating === "good").length})</button>
                    <button class="av-stone-pill${logFilter === "distracted" ? " on" : ""}" data-lf="distracted">Drift (${periodLogs.filter(l => l.rating === "distracted").length})</button>
                    <button class="av-stone-pill${logFilter === "paused" ? " on" : ""}" data-lf="paused">Paused (${periodLogs.filter(l => l.pauseCount > 0).length})</button>
                    <button class="av-stone-pill${logFilter === "partial" ? " on" : ""}" data-lf="partial">Partial (${periodLogs.filter(l => l.completed === false).length})</button>
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <input type="text" class="av-stone-search" id="avAuditSearch" placeholder="Search tasks..." value="${esc(logSearch)}" />
                  <button class="av-round-arrow" data-act="export" title="Export CSV">↗</button>
                </div>
              </div>
              <div class="av-stone-list" id="avStoneList">${stoneRowsHtml}</div>
            </section>
          </div>
        `;

        const searchEl = advanceWrap.querySelector("#avAuditSearch");
        const listEl = advanceWrap.querySelector("#avStoneList");
        if (searchEl && listEl) {
          searchEl.addEventListener("input", () => {
            logSearch = searchEl.value;
            listEl.innerHTML = renderStoneRows(periodLogs, logFilter, logSearch);
          });
        }
      }

      let lastComputedBrief = null;
      function computeRenderKey(st) {
        const hist = getHistoryMap(st);
        const dates = getPeriodDates();
        const aggKey = dates
          ? dates.map(d => `${dayKey(d)}:${hist[dayKey(d)]?.sec || 0}:${hist[dayKey(d)]?.breakSec || 0}`).join(",")
          : `all:${Object.keys(hist).length}:${Object.values(hist).reduce((a, x) => a + (x?.sec || 0), 0)}`;
        const logs = st.sessionLogs || [];
        const logSig = logs.length + ":" + logs.slice(0, 16).map(l => `${l.id}:${l.rating || ""}`).join("|");
        return [
          st.theme || "dark", st.goal || 4, st.examDate || "", st.examTargetHours || 40, st.examLabel || "",
          JSON.stringify(st.milestones || []), st.milestoneSummary?.combinedReqDaily || 0,
          st.activeSession || "", sampleMode ? "1" : "0",
          range, depthMode, advTelemetryMode, allocMode, dayKey(anchorDate), sessionFilter, subjectFilter || "",
          logFilter, logSearch, logLimit, aggKey, logSig, st.streakData?.streak || 0
        ].join("#");
      }

      function render(force = false) {
        const st = effectiveState();
        const nextKey = computeRenderKey(st);
        if (!force && nextKey === lastRenderKey) return;
        lastRenderKey = nextKey;

        syncHeaderUI(st);
        const rawHist = getHistoryMap(st);
        const hist = filterHistoryBySubject(rawHist, subjectFilter, st);
        const dates = getPeriodDates();
        const agg = aggregatePeriod(hist, dates);
        const rawAgg = subjectFilter ? aggregatePeriod(rawHist, dates) : agg;
        const prevDates = previousDatesFor(dates);
        const prevAgg = prevDates ? aggregatePeriod(hist, prevDates) : null;

        if (depthMode === "summary") {
          summaryWrap.style.display = "grid";
          advanceWrap.style.display = "none";
          renderSummaryMode(st, rawHist, hist, rawAgg, agg, prevAgg, dates);
        } else {
          summaryWrap.style.display = "none";
          advanceWrap.style.display = "flex";
          renderAdvanceMode(st, rawHist, hist, rawAgg, agg, prevAgg, dates);
        }
      }

      subjChip.addEventListener("click", () => { subjectFilter = null; render(true); });

      container.addEventListener("click", (e) => {
        const subjEl = e.target.closest("[data-subj]");
        if (subjEl && subjEl.dataset.subj) {
          const picked = subjEl.dataset.subj;
          subjectFilter = subjectFilter === picked ? null : picked;
          render(true);
          return;
        }
        const depthBtn = e.target.closest("#avDepthSeg button");
        if (depthBtn && depthBtn.dataset.depth) {
          depthMode = depthBtn.dataset.depth === "advance" ? "advance" : "summary";
          try { localStorage.setItem("dailo.avDepth", depthMode); } catch (_) { }
          render(true);
          return;
        }
        const rangeBtn = e.target.closest("#avRangeSeg button");
        if (rangeBtn) { range = rangeBtn.dataset.range; render(true); return; }

        const allocBtn = e.target.closest("[data-alloc]");
        if (allocBtn) { allocMode = allocBtn.dataset.alloc; render(true); return; }

        const teleBtn = e.target.closest("[data-advtele]");
        if (teleBtn) { advTelemetryMode = teleBtn.dataset.advtele; render(true); return; }

        const jumpEl = e.target.closest("[data-jump]");
        if (jumpEl && jumpEl.dataset.jump) {
          anchorDate = parseDayKey(jumpEl.dataset.jump);
          range = "today";
          render(true);
          return;
        }
        const delBtn = e.target.closest("[data-del-log]");
        if (delBtn && delBtn.dataset.delLog) {
          const id = delBtn.dataset.delLog;
          if (sampleMode && sampleData) {
            sampleData.sessionLogs = (sampleData.sessionLogs || []).filter(l => l.id !== id);
            render(true);
          } else if (api && api.cmd) {
            api.cmd("deleteSessionLog", id);
            if (rawState && Array.isArray(rawState.sessionLogs)) {
              rawState.sessionLogs = rawState.sessionLogs.filter(l => l.id !== id);
              render(true);
            }
          }
          return;
        }
        const rateBtn = e.target.closest("[data-rate]");
        if (rateBtn) {
          const id = rateBtn.parentElement.dataset.logId;
          const rating = rateBtn.dataset.rate;
          if (sampleMode && sampleData) {
            const target = sampleData.sessionLogs.find(l => l.id === id);
            if (target) target.rating = target.rating === rating ? "" : rating;
            render(true);
          } else if (api && api.cmd) {
            const target = (rawState?.sessionLogs || []).find(l => l.id === id);
            const nextRating = target && target.rating === rating ? "" : rating;
            api.cmd("tagLastSession", { id, rating: nextRating });
            if (target) { target.rating = nextRating; render(true); }
          }
          return;
        }
        const lfBtn = e.target.closest("[data-lf]");
        if (lfBtn && lfBtn.dataset.lf) {
          logFilter = lfBtn.dataset.lf;
          render(true);
          return;
        }
        const tlBlk = e.target.closest("[data-tl-id]");
        if (tlBlk && tlBlk.dataset.tlId) {
          const order = ["", "deep", "good", "distracted"];
          const id = tlBlk.dataset.tlId;
          const target = (sampleMode && sampleData ? sampleData.sessionLogs : (rawState?.sessionLogs || [])).find(l => l.id === id);
          if (target) {
            const nextR = order[(order.indexOf(target.rating || "") + 1) % order.length];
            if (sampleMode && sampleData) { target.rating = nextR; render(true); }
            else if (api && api.cmd) { api.cmd("tagLastSession", { id, rating: nextR }); target.rating = nextR; render(true); }
          }
          return;
        }

        const actEl = e.target.closest("[data-act]");
        if (!actEl) return;
        const act = actEl.dataset.act;
        if (act === "prev") stepDate(-1);
        else if (act === "next") stepDate(1);
        else if (act === "openDatePick") { if (datePick.showPicker) datePick.showPicker(); else datePick.click(); }
        else if (act === "switchToAdvance") {
          depthMode = "advance";
          try { localStorage.setItem("dailo.avDepth", "advance"); } catch (_) { }
          render(true);
        } else if (act === "copyBrief" || act === "copyAiPrompt") {
          const txt = lastComputedBrief ? (act === "copyAiPrompt" ? lastComputedBrief.aiPromptText : lastComputedBrief.markdownSummary) : "";
          if (txt && navigator.clipboard) {
            navigator.clipboard.writeText(txt).then(() => {
              const orig = actEl.textContent;
              actEl.textContent = "COPIED";
              setTimeout(() => { actEl.textContent = orig; }, 1400);
            }).catch(() => { });
          }
        } else if (act === "openGuide") {
          guideBg.classList.add("open");
        } else if (act === "openManual") {
          const st = effectiveState();
          const now = new Date();
          container.querySelector("#avManDate").value = isoInputVal(anchorDate > now ? now : anchorDate);
          container.querySelector("#avManStart").value = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
          container.querySelector("#avManSubj").value = subjectFilter || st.task || "General";
          container.querySelector("#avManTask").value = "";
          manualBg.classList.add("open");
        } else if (act === "sample") { sampleMode = !sampleMode; render(true); }
        else if (act === "reset") { confirmBg.classList.add("open"); }
        else if (act === "goalUp" || act === "goalDown") {
          const st = effectiveState();
          const curGoal = Number(st.goal || 4);
          const next = Math.min(16, Math.max(0.5, curGoal + (act === "goalUp" ? 0.5 : -0.5)));
          if (sampleMode && sampleData) { sampleData.goal = next; render(true); }
          else if (api && api.cmd) { api.cmd("setGoal", next); if (rawState) { rawState.goal = next; render(true); } }
        } else if (act === "export") {
          if (api && api.ui && !sampleMode) {
            api.ui("exportAnalyticsCsv");
          } else {
            const st = effectiveState();
            const logs = getFilteredLogs(st);
            const rows = ["Date,Start,End,Subject,Task,Mode,DurationSec,Completed,Rating,PauseCount,PausedSec"];
            for (const l of logs) {
              rows.push([
                l.dayKey,
                l.tsStart ? new Date(l.tsStart).toISOString() : "",
                l.tsEnd ? new Date(l.tsEnd).toISOString() : "",
                `"${(l.subject || "").replace(/"/g, '""')}"`,
                `"${(l.taskTitle || "").replace(/"/g, '""')}"`,
                l.mode || "pomodoro",
                l.durSec || 0,
                l.completed !== false ? "true" : "false",
                l.rating || "",
                l.pauseCount || 0,
                l.pausedSec || 0
              ].join(","));
            }
            const blob = new Blob([rows.join("\n")], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `dailo-analytics-${isoInputVal(new Date())}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          }
        }
      });

      datePick.addEventListener("change", () => {
        if (!datePick.value) return;
        const [y, m, d] = datePick.value.split("-").map(Number);
        anchorDate = new Date(y, m - 1, d);
        if (range === "all") range = "today";
        render(true);
      });

      sessionSel.addEventListener("change", () => { sessionFilter = sessionSel.value; render(true); });

      container.addEventListener("mousemove", (e) => {
        const target = e.target.closest("[data-tip-main]");
        if (!target) { hideTip(); return; }
        showTip(e.clientX, e.clientY, target.dataset.tipMain, target.dataset.tipSub || "");
      });
      container.addEventListener("mouseleave", hideTip);

      container.querySelector("#avCancelReset").addEventListener("click", () => confirmBg.classList.remove("open"));
      confirmBg.addEventListener("click", (e) => { if (e.target === confirmBg) confirmBg.classList.remove("open"); });
      container.querySelector("#avDoReset").addEventListener("click", () => {
        confirmBg.classList.remove("open");
        if (sampleMode) { sampleMode = false; sampleData = null; }
        if (api && api.cmd) api.cmd("resetAnalytics");
        render(true);
      });

      container.querySelector("#avCloseGuide").addEventListener("click", () => guideBg.classList.remove("open"));
      guideBg.addEventListener("click", (e) => { if (e.target === guideBg) guideBg.classList.remove("open"); });

      container.querySelector("#avCancelManual").addEventListener("click", () => manualBg.classList.remove("open"));
      manualBg.addEventListener("click", (e) => { if (e.target === manualBg) manualBg.classList.remove("open"); });
      container.querySelector("#avManualForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const payload = {
          date: container.querySelector("#avManDate").value,
          startTime: container.querySelector("#avManStart").value,
          durationMin: Number(container.querySelector("#avManDur").value) || 45,
          subject: container.querySelector("#avManSubj").value.trim() || "General",
          taskTitle: container.querySelector("#avManTask").value.trim() || null,
          mode: container.querySelector("#avManMode").value || "pomodoro",
          rating: container.querySelector("#avManRate").value || ""
        };
        if (sampleMode && sampleData && window.DailoEngine && window.DailoEngine.addManualSessionLog) {
          window.DailoEngine.addManualSessionLog(sampleData, payload, new Date());
          render(true);
        } else if (api && api.cmd) {
          api.cmd("addManualLog", payload);
        }
        manualBg.classList.remove("open");
      });

      document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        guideBg.classList.remove("open");
        manualBg.classList.remove("open");
        confirmBg.classList.remove("open");
      });

      function stepDate(delta) {
        if (range === "all") return;
        const step = range === "week" ? 7 : range === "month" ? 30 : 1;
        const today = startOfDay(new Date());
        const candidate = addDays(anchorDate, delta * step);
        anchorDate = candidate > today ? today : candidate;
        render(true);
      }

      return {
        setState(s, force = false) { rawState = s; render(force); },
        playEntrance() { },
        stepDate,
        closeConfirm() {
          confirmBg.classList.remove("open");
          guideBg.classList.remove("open");
          manualBg.classList.remove("open");
        },
        isConfirmOpen() {
          return confirmBg.classList.contains("open") || guideBg.classList.contains("open") || manualBg.classList.contains("open");
        }
      };
    }
  };
})();
