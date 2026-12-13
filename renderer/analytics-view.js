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
      transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), background 0.12s ease, color 0.12s ease;
    }
    .av-icon-btn:hover:not(:disabled) { background: #242529; color: var(--av-ink); }
    .av-icon-btn:active:not(:disabled) { transform: scale(0.92); }
    .av-icon-btn:disabled { opacity: 0.3; cursor: default; }
    .av-icon-btn svg { width: 12px; height: 12px; }

    .av-seg button {
      padding: 3px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 550;
      color: var(--av-ink3);
      transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), background 0.16s ease, color 0.14s ease;
      white-space: nowrap;
    }
    .av-seg button:hover { color: var(--av-ink2); }
    .av-seg button:active { transform: scale(0.95); }
    .av-seg button.active {
      background: #25272C;
      color: #F4F4F1;
    }

    .av-date-wrap { position: relative; display: inline-flex; align-items: center; }
    .av-cal-pop {
      position: absolute;
      top: calc(100% + 7px);
      left: 0;
      z-index: 9400;
      width: 256px;
      padding: 12px;
      border-radius: 14px;
      background: #17181C;
      border: 1px solid rgba(255, 255, 255, 0.13);
      box-shadow: 0 22px 54px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      display: none;
      flex-direction: column;
      gap: 8px;
      transform-origin: top left;
      animation: avPopIn 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .av-cal-pop.open { display: flex; }
    @keyframes avPopIn {
      from { opacity: 0; transform: translateY(-4px) scale(0.96); }
      to { opacity: 1; transform: none; }
    }
    .av-cal-hd { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
    .av-cal-m { font-size: 12px; font-weight: 600; color: #F4F4F1; letter-spacing: -0.01em; }
    .av-cal-nav { display: inline-flex; gap: 4px; }
    .av-cal-wk {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      text-align: center;
      font-size: 9.5px;
      font-weight: 600;
      color: #717582;
      letter-spacing: 0.04em;
    }
    .av-cal-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 2px;
    }
    .av-cal-day {
      height: 30px;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1.5px;
      font-size: 11px;
      font-weight: 500;
      color: #D4D6DE;
      cursor: pointer;
      font-variant-numeric: tabular-nums;
      transition: transform 0.14s cubic-bezier(0.22, 1, 0.36, 1), background 0.12s ease, color 0.12s ease;
      position: relative;
    }
    .av-cal-day:hover:not(:disabled) { background: rgba(255, 255, 255, 0.08); color: #FFFFFF; }
    .av-cal-day:active:not(:disabled) { transform: scale(0.92); }
    .av-cal-day.is-other { color: #545864; }
    .av-cal-day.is-future { color: #3D404B; opacity: 0.45; cursor: default; pointer-events: none; }
    .av-cal-day.is-today { border: 1px solid rgba(199, 215, 238, 0.42); }
    .av-cal-day.is-sel { background: #C7D7EE; color: #101114; font-weight: 700; border-color: transparent; }
    .av-cal-day.has-focus::after {
      content: "";
      width: 3.5px;
      height: 3.5px;
      border-radius: 50%;
      background: #4ADE80;
    }
    .av-cal-day.is-sel.has-focus::after { background: #101114; }
    .av-cal-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 6px;
      border-top: 1px solid rgba(255, 255, 255, 0.07);
      gap: 6px;
    }
    .av-cal-qbtn {
      font-size: 10.5px;
      font-weight: 600;
      color: #AEB2BE;
      padding: 3px 9px;
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.045);
      transition: background 0.12s ease, color 0.12s ease;
    }
    .av-cal-qbtn:hover { background: rgba(255, 255, 255, 0.1); color: #FFFFFF; }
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
      transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), background 0.13s ease, border-color 0.13s ease, color 0.13s ease;
      white-space: nowrap;
    }
    .av-pill-btn:hover { background: #23252A; border-color: rgba(255,255,255,0.14); color: var(--av-ink); }
    .av-pill-btn:active { transform: scale(0.96); }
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
       TAB 2: ADVANCE VIEW (Editorial Dailo Bento — Summary DNA, Zero Clutter)
       ===================================================================== */
    .av-adv-shell {
      flex: 1 1 auto;
      min-height: 485px;
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      grid-template-rows: minmax(252px, 1.04fr) minmax(242px, 1fr);
      gap: 11px;
      align-items: stretch;
      animation: avFadeUp 0.24s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes avFadeUp {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @media (max-width: 1080px) {
      .av-adv-shell {
        grid-template-columns: 1fr 1fr;
        grid-template-rows: auto;
      }
      .av-c-traj, .av-c-pat { grid-column: 1 / -1 !important; }
      .av-c-cons, .av-c-brk { grid-column: auto !important; }
      .av-c-tl { grid-column: 1 / -1 !important; }
    }
    @media (max-width: 680px) {
      .av-adv-shell { grid-template-columns: 1fr; }
      .av-adv-shell > * { grid-column: 1 / -1 !important; }
    }

    .av-c-traj { grid-column: 1 / 8; grid-row: 1; }
    .av-c-cons { grid-column: 1 / 4; grid-row: 2; }
    .av-c-brk  { grid-column: 4 / 8; grid-row: 2; }
    .av-c-tl   { grid-column: 8 / 13; grid-row: 2; }

    .av-a-card {
      border-radius: 18px;
      padding: 18px 21px;
      background: var(--av-s-dark);
      border: 1px solid var(--av-s-border);
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
      position: relative;
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.16s ease;
    }
    .av-a-card:hover { border-color: rgba(255, 255, 255, 0.12); transform: translateY(-1px); }
    .av-a-card.av-c-pat {
      grid-column: 8 / 13;
      grid-row: 1;
      background: var(--av-ice);
      color: var(--av-ice-ink);
      border-color: transparent;
    }
    .av-a-card.av-c-pat:hover { border-color: transparent; }

    .av-a-hd {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .av-a-title {
      font-size: 10.5px;
      font-weight: 650;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #A4A6B0;
    }
    .av-c-pat .av-a-title { color: rgba(16, 17, 20, 0.72); }

    .av-a-pills {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 99px;
      padding: 2px;
    }
    .av-a-pill {
      padding: 3px 9px;
      border-radius: 99px;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #9A9CA6;
      transition: background 0.14s ease, color 0.14s ease;
    }
    .av-a-pill:hover { color: #FFFFFF; }
    .av-a-pill.on { background: #2B2E36; color: #FFFFFF; }

    .av-c-pat .av-a-pills { background: rgba(16, 17, 20, 0.06); border-color: rgba(16, 17, 20, 0.12); }
    .av-c-pat .av-a-pill { color: rgba(16, 17, 20, 0.78); }
    .av-c-pat .av-a-pill:hover { background: rgba(16, 17, 20, 0.14); color: #101114; }

    .av-a-hero {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      margin-top: 8px;
      flex-wrap: wrap;
    }
    .av-a-num {
      font-size: 38px;
      font-weight: 430;
      letter-spacing: -0.045em;
      line-height: 1.03;
      color: #F6F7FA;
      font-variant-numeric: tabular-nums;
    }
    .av-a-sub {
      font-size: 11.5px;
      color: #9EA0AA;
      font-weight: 500;
      margin-top: 2px;
      font-variant-numeric: tabular-nums;
    }
    .av-a-chip {
      display: inline-flex;
      align-items: center;
      padding: 3px 10px;
      border-radius: 99px;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      background: rgba(199, 215, 238, 0.09);
      color: var(--av-ice);
      border: 1px solid rgba(199, 215, 238, 0.2);
    }

    /* Smooth Dual-Spline Area Trajectory Card (Seamless Card Match — No Black Box) */
    .av-traj-wrap {
      margin-top: 8px;
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-height: 170px;
    }
    .av-traj-canvas {
      position: relative;
      flex: 1 1 auto;
      min-height: 162px;
      border-radius: 12px;
      background-color: transparent;
      background-image: radial-gradient(rgba(255, 255, 255, 0.065) 1px, transparent 1px);
      background-size: 16px 16px;
      overflow: hidden;
    }
    .av-traj-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .av-traj-vline {
      position: absolute;
      top: 10px;
      bottom: 10px;
      width: 1px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.28) 55%, rgba(255, 255, 255, 0.1));
      pointer-events: none;
      z-index: 2;
    }
    .av-traj-pt {
      position: absolute;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      pointer-events: none;
      z-index: 3;
    }
    .av-traj-pt.is-cur {
      width: 8px;
      height: 8px;
      background: #38BDF8;
      border: 1.5px solid #FFFFFF;
      box-shadow: 0 0 10px rgba(56, 189, 248, 0.9), 0 0 3px rgba(52, 211, 153, 0.65);
    }
    .av-traj-pt.is-cmp {
      width: 6.5px;
      height: 6.5px;
      background: #E5E7EB;
      border: 1.5px solid #1B1C1E;
    }
    .av-traj-ypills {
      position: absolute;
      left: 4px;
      top: 8px;
      bottom: 8px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      pointer-events: none;
      z-index: 3;
    }
    .av-traj-ypill {
      padding: 2px 8px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.045);
      border: 1px solid rgba(255, 255, 255, 0.075);
      font-size: 9.5px;
      font-weight: 600;
      color: #9DA2B0;
      font-variant-numeric: tabular-nums;
      width: fit-content;
    }
    .av-traj-ypill.is-base {
      background: rgba(52, 211, 153, 0.14);
      border-color: rgba(52, 211, 153, 0.34);
      color: #A7F3D0;
    }
    .av-traj-float {
      position: absolute;
      right: 8px;
      top: 10px;
      bottom: 10px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 8px;
      pointer-events: none;
      z-index: 4;
    }
    .av-traj-callout {
      padding: 5px 11px;
      border-radius: 99px;
      background: rgba(34, 36, 42, 0.88);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.11);
      display: flex;
      flex-direction: column;
      gap: 1px;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.28);
    }
    .av-traj-callout small { font-size: 9px; font-weight: 600; color: #9DA1AE; letter-spacing: 0.03em; }
    .av-traj-callout-v { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #F8FAFC; font-variant-numeric: tabular-nums; }
    .av-traj-dot-cur { width: 7px; height: 7px; border-radius: 50%; background: #4ADE80; box-shadow: 0 0 8px rgba(74, 222, 128, 0.7); }
    .av-traj-dot-cmp { width: 7px; height: 7px; border-radius: 50%; background: #E5E7EB; }
    .av-traj-xpills {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 2px 21.5% 0 9.5%;
    }
    .av-traj-xpill {
      padding: 2px 4px;
      border: 0;
      background: transparent;
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #6F7482;
      font-variant-numeric: tabular-nums;
      cursor: pointer;
      transition: color 0.13s ease;
    }
    .av-traj-xpill:hover { color: #D4D7E0; }
    .av-traj-xpill.on { color: #F4F5F8; }

    /* Focus Intelligence Ice Blue Card (Image 2 Exact Twin) */
    .av-intel-seg {
      display: inline-flex;
      gap: 8px;
      align-items: center;
      margin-top: 6px;
    }
    .av-intel-tab {
      font-size: 11px;
      font-weight: 600;
      color: rgba(16, 17, 20, 0.5);
      cursor: pointer;
      transition: color 0.14s ease;
    }
    .av-intel-tab:hover { color: rgba(16, 17, 20, 0.8); }
    .av-intel-tab.on { color: #101114; font-weight: 700; }
    .av-intel-hero {
      font-size: 27px;
      font-weight: 450;
      letter-spacing: -0.035em;
      color: #101114;
      margin-top: 6px;
      line-height: 1.08;
      font-variant-numeric: tabular-nums;
    }
    .av-intel-sub {
      font-size: 11.5px;
      color: rgba(16, 17, 20, 0.68);
      margin-top: 3px;
      line-height: 1.35;
    }
    .av-intel-wave {
      margin-top: auto;
      padding-top: 8px;
      width: 100%;
    }
    .av-intel-wave svg { width: 100%; height: 82px; display: block; overflow: visible; }
    .av-intel-axis {
      display: flex;
      justify-content: space-between;
      font-size: 9.5px;
      font-weight: 600;
      color: rgba(16, 17, 20, 0.56);
      margin-top: 4px;
      font-variant-numeric: tabular-nums;
    }
    .av-intel-foot {
      margin-top: 8px;
      padding-top: 10px;
      border-top: 1px solid rgba(16, 17, 20, 0.13);
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .av-intel-fcol { display: flex; flex-direction: column; gap: 2px; }
    .av-intel-fk { font-size: 10.5px; color: rgba(16, 17, 20, 0.65); font-weight: 500; }
    .av-intel-fv { font-size: 17px; font-weight: 550; color: #101114; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }

    /* Compact Precision Heatmap (~35% Smaller) + Goal Stepper */
    .av-stepper {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
      padding: 2px 6px;
      border-radius: 99px;
      font-size: 10.5px;
      font-weight: 600;
      color: #EAEAE4;
      font-variant-numeric: tabular-nums;
    }
    .av-stepper button { width: 15px; height: 15px; font-weight: 700; color: #A6A8B1; border-radius: 50%; }
    .av-stepper button:hover { background: rgba(255,255,255,0.08); color: #FFFFFF; }
    .av-hm-cols {
      margin-top: auto;
      padding-top: 12px;
      width: 100%;
      max-width: 248px;
      display: grid;
      grid-template-columns: repeat(14, minmax(0, 1fr));
      gap: 3.5px;
    }
    .av-hm-col { display: flex; flex-direction: column; gap: 3.5px; }
    .av-hm-c {
      width: 100%;
      aspect-ratio: 1 / 1;
      border-radius: 2.5px;
      background: #23252C;
      cursor: pointer;
      transition: transform 0.12s ease;
    }
    .av-hm-c:hover { transform: scale(1.2); }
    .av-hm-c.lv1 { background: #36455E; }
    .av-hm-c.lv2 { background: #526B94; }
    .av-hm-c.lv3 { background: #8AA8D6; }
    .av-hm-c.lv4 { background: var(--av-ice); }
    .av-hm-c.sel { outline: 1.5px solid #FFFFFF; outline-offset: 1px; }
    .av-hm-c.future { opacity: 0.14; pointer-events: none; }

    /* Clean Hairline Time Allocation Rows (Matching Summary) */
    .av-brk-list {
      margin-top: 12px;
      display: flex;
      flex-direction: column;
      gap: 11px;
      flex: 1 1 auto;
      overflow-y: auto;
      overflow-x: hidden;
    }
    .av-brk-list::-webkit-scrollbar { width: 3px; }
    .av-brk-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.14); border-radius: 99px; }
    .av-brk-row {
      display: flex;
      flex-direction: column;
      gap: 6px;
      cursor: pointer;
      padding: 2px 0;
      margin: 0;
      transition: opacity 0.13s ease;
    }
    .av-brk-row:hover { opacity: 0.88; }
    .av-brk-row.is-sel .av-brk-lbl { color: var(--av-ice); }
    .av-brk-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12.5px;
      font-weight: 500;
      color: #EAEAE4;
    }
    .av-brk-lbl { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: inline-flex; align-items: center; gap: 6px; }
    .av-idle-tag { font-size: 9.5px; padding: 1px 6px; border-radius: 99px; background: rgba(245, 158, 11, 0.14); color: #FBBF24; font-weight: 600; flex: 0 0 auto; }
    .av-brk-val { font-variant-numeric: tabular-nums; color: #D4D6DE; font-size: 12px; flex: 0 0 auto; }
    .av-brk-bar { height: 1.5px; width: 100%; background: rgba(255, 255, 255, 0.08); border-radius: 99px; overflow: hidden; }
    .av-brk-bar > i { display: block; height: 100%; background: var(--av-ice); border-radius: 99px; transition: width 0.32s ease; }

    /* 24-Hour Day Timeline + Precision Segment Rail */
    .av-tl-bar {
      position: relative;
      height: 30px;
      background: rgba(255, 255, 255, 0.024);
      border: 1px solid rgba(255, 255, 255, 0.075);
      box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.45);
      border-radius: 9px;
      margin-top: 10px;
      overflow: hidden;
      flex: 0 0 auto;
    }
    .av-tl-tick {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 1px;
      background: rgba(255, 255, 255, 0.06);
      pointer-events: none;
    }
    .av-tl-tick.minor {
      top: auto;
      height: 5px;
      background: rgba(255, 255, 255, 0.09);
    }
    .av-tl-now {
      position: absolute;
      top: 2px;
      bottom: 2px;
      width: 1.5px;
      background: rgba(199, 215, 238, 0.48);
      pointer-events: none;
      z-index: 2;
    }
    .av-tl-now::before {
      content: "";
      position: absolute;
      top: -1px;
      left: -1.75px;
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #C7D7EE;
    }
    .av-tl-blk {
      position: absolute;
      top: 5px;
      bottom: 5px;
      min-width: 5px;
      border-radius: 5px;
      background: linear-gradient(180deg, #647084, #4E586B);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 1px 3px rgba(0, 0, 0, 0.35);
      cursor: pointer;
      transition: transform 0.14s ease, filter 0.14s ease;
      z-index: 1;
    }
    .av-tl-blk:hover { filter: brightness(1.16); transform: scaleY(1.1); }
    .av-tl-blk.r-deep { background: linear-gradient(180deg, #E2EEFC, #B5CBE9); }
    .av-tl-blk.r-good { background: linear-gradient(180deg, #B2B8C4, #878E9C); }
    .av-tl-blk.r-distracted { background: linear-gradient(180deg, #FBBF24, #D97706); }
    .av-tl-blk.is-part {
      background: rgba(148, 163, 184, 0.2);
      border: 1px dashed rgba(199, 215, 238, 0.45);
      box-shadow: none;
    }
    .av-tl-axis {
      display: flex;
      justify-content: space-between;
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.03em;
      font-variant-numeric: tabular-nums;
      color: #777B87;
      margin-top: 5px;
      flex: 0 0 auto;
    }
    .av-log-bar {
      margin-top: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      flex-wrap: wrap;
      flex: 0 0 auto;
    }
    .av-log-search {
      height: 24px;
      width: 112px;
      padding: 0 9px;
      border-radius: 99px;
      background: #131417;
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #EAEAE4;
      font-size: 11px;
    }
    .av-log-search::placeholder { color: #7C808B; }
    .av-log-list {
      margin-top: 8px;
      flex: 1 1 100px;
      min-height: 86px;
      max-height: 158px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
    }
    .av-log-list::-webkit-scrollbar { width: 3px; }
    .av-log-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.14); border-radius: 99px; }
    .av-log-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 2px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.055);
      font-size: 12px;
      color: #EAEAE4;
    }
    .av-log-row:last-child { border-bottom: none; }
    .av-log-main { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 1px; }
    .av-log-ttl { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 500; }
    .av-log-meta { font-size: 10px; color: #9699A4; }
    .av-log-acts { display: inline-flex; align-items: center; gap: 3px; flex: 0 0 auto; }
    .av-rate-btn {
      padding: 2px 7px;
      border-radius: 99px;
      font-size: 9.5px;
      font-weight: 600;
      text-transform: uppercase;
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #9EA0AA;
      transition: all 0.12s ease;
    }
    .av-rate-btn:hover { color: #FFFFFF; border-color: rgba(255, 255, 255, 0.25); }
    .av-rate-btn.on-deep { background: var(--av-ice); color: #101114; border-color: var(--av-ice); }
    .av-rate-btn.on-good { background: #4B5563; color: #FFFFFF; border-color: #4B5563; }
    .av-rate-btn.on-distracted { background: #D97706; color: #FFFFFF; border-color: #D97706; }
    .av-log-del {
      width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center;
      color: #7C808B; font-size: 13px; margin-left: 2px;
    }
    .av-log-del:hover { background: rgba(239, 68, 68, 0.16); color: #F87171; }

    /* Tooltip & Compact Modal */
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
      max-width: 360px;
      border-radius: 14px;
      background: #1B1C1E;
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      color: #F4F4F1;
      animation: avPopIn 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .av-modal h3 { font-size: 14px; font-weight: 700; }
    .av-modal p { font-size: 12px; color: #A6A8B1; line-height: 1.45; }
    .av-modal-acts { display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px; }
    .av-btn-sec {
      padding: 6px 12px; border-radius: 8px; font-size: 11.5px; font-weight: 600;
      background: #25272C; color: #F4F4F1; border: 1px solid rgba(255,255,255,0.08);
    }
    .av-btn-danger { padding: 6px 12px; border-radius: 8px; font-size: 11.5px; font-weight: 600; background: #E5484D; color: #FFFFFF; }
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
      let advTelemetryMode = "14d"; // "7d" | "14d" | "30d" | "12w" | "weekday" | "hourly"
      let intelMode = "rhythm"; // "rhythm" | "endurance" | "weakness"
      let consMode = "heatmap"; // "heatmap" | "apps"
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
                <button class="av-pill-btn" id="avDateBtn" data-act="openDatePick" title="Jump to any custom date">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
                    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v3.5M16 3v3.5M3.5 9.5h17"/>
                  </svg>
                  <span id="avDateTxt">Today</span>
                </button>
                <div class="av-cal-pop" id="avCalPop" role="dialog" aria-label="Select date"></div>
              </div>
              <button class="av-subj-chip" id="avSubjChip" title="Clear subject filter">
                <span id="avSubjChipTxt"></span>
                <span>×</span>
              </button>
            </div>
            <div class="av-ctrl-right">
              <select class="av-select" id="avSessionSel" title="Filter workspace"></select>
              <button class="av-pill-btn" data-act="openManual" id="avManualBtn" title="Log missed or offline focus session">+ Log</button>
              <button class="av-pill-btn" data-act="openFolder" id="avFolderBtn" title="Open local analytics data & backup folder">Folder</button>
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
      const manualBg = container.querySelector("#avManualBg");
      const calPop = container.querySelector("#avCalPop");
      const dateBtn = container.querySelector("#avDateBtn");
      const dateTxt = container.querySelector("#avDateTxt");
      let calViewYear = anchorDate.getFullYear();
      let calViewMonth = anchorDate.getMonth();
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
         TAB 2 RENDERER: MINIMAL DAILO BENTO ADVANCE (Patterns, Goal Line, Timeline)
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
        const m = brief.metrics;

        const today = startOfDay(new Date());
        const end = anchorDate > today ? today : anchorDate;
        const goalHours = Math.max(0.5, Number(st.goal || 4));
        const dayGoalSec = Math.max(1800, goalHours * 3600);
        const periodDays = range === "all" ? Math.max(1, agg.activeDays || 1) : (dates ? dates.length : 1);
        const goalTargetSec = goalHours * 3600 * periodDays;
        const lvl = st.streakData || {};
        const streak = lvl.streak || 0;
        const bestStreak = Math.max(streak, lvl.bestStreak || 0);
        const compCount = periodLogs.filter(l => l.completed !== false).length || agg.sessions;
        const totalBlockCount = periodLogs.length || agg.sessions;
        const avgBlockSec = periodLogs.length ? periodLogs.reduce((a, l) => a + (l.durSec || 0), 0) / periodLogs.length : (agg.sessions > 0 ? agg.sec / agg.sessions : 0);

        let lifeSec = 0;
        for (const r of Object.values(hist || {})) lifeSec += r?.sec || 0;
        const exam = resolveTargetDailyPace(st, hist);
        const wbAll = engine && engine.computeWeekdayBreakdown ? engine.computeWeekdayBreakdown(hist, null) : { days: [], bestDay: null };
        const bestWd = wbAll.bestDay || m.bestWeekday;
        const patDiag = engine && engine.computePatternDiagnostics
          ? engine.computePatternDiagnostics({ hist, logs: periodLogs, allowedDayKeys: allowedSet, now: today })
          : { twoHour: [], frictionWindow: null, frictionPauses: 0, frictionDriftSec: 0, idleSubjects: [] };
        const idleMap = new Map(patDiag.idleSubjects.map(s => [s.name, s.idleDays]));

        // Horizontal-tangent Sigmoid Bezier builder (razor-clean plateaus & sweeps matching Image 2)
        const buildSigmoidPath = (pts, closeToY = null) => {
          if (!pts.length) return "";
          if (pts.length === 1) {
            const p = pts[0];
            return closeToY !== null ? `M ${p.x},${closeToY} L ${p.x},${p.y} Z` : `M ${p.x},${p.y}`;
          }
          let d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
          for (let i = 0; i < pts.length - 1; i++) {
            const p1 = pts[i], p2 = pts[i + 1];
            const mx = (p1.x + p2.x) * 0.5;
            d += ` C ${mx.toFixed(1)},${p1.y.toFixed(1)} ${mx.toFixed(1)},${p2.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
          }
          if (closeToY !== null) {
            d += ` L ${pts[pts.length - 1].x.toFixed(1)},${closeToY} L ${pts[0].x.toFixed(1)},${closeToY} Z`;
          }
          return d;
        };

        // Clamped Catmull-Rom spline for cyclical profiles (hourly / weekday)
        const buildSplinePath = (pts, closeToY = null) => {
          if (!pts.length) return "";
          if (pts.length === 1) {
            const p = pts[0];
            return closeToY !== null ? `M 0,${closeToY} L ${p.x},${p.y} L ${p.x},${closeToY} Z` : `M ${p.x},${p.y}`;
          }
          let d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
          for (let i = 0; i < pts.length - 1; i++) {
            const p0 = pts[i === 0 ? 0 : i - 1];
            const p1 = pts[i];
            const p2 = pts[i + 1];
            const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
            const c1x = p1.x + (p2.x - p0.x) / 6;
            const segLo = Math.min(p1.y, p2.y), segHi = Math.max(p1.y, p2.y);
            const rawC1y = p1.y + (p2.y - p0.y) / 6;
            const c1y = Math.max(8, Math.min(closeToY || 180, closeToY !== null ? Math.max(segLo, Math.min(segHi, rawC1y)) : rawC1y));
            const c2x = p2.x - (p3.x - p1.x) / 6;
            const rawC2y = p2.y - (p3.y - p1.y) / 6;
            const c2y = Math.max(8, Math.min(closeToY || 180, closeToY !== null ? Math.max(segLo, Math.min(segHi, rawC2y)) : rawC2y));
            d += ` C ${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
          }
          if (closeToY !== null) {
            d += ` L ${pts[pts.length - 1].x.toFixed(1)},${closeToY} L ${pts[0].x.toFixed(1)},${closeToY} Z`;
          }
          return d;
        };

        // 1. Focus Trajectory Card (Image 1 Exact Twin — Dual Smooth Spline + Y/X Pills + Crosshair)
        let seriesCur = [];
        let seriesCmp = [];
        let curLabel = "Current";
        let cmpLabel = "Prior";
        let trajNum = `${(agg.sec / 3600).toFixed(1)}h`;
        let trajSub = m.deltaPct !== null ? `${m.deltaPct >= 0 ? "+" : ""}${m.deltaPct}% vs prior` : `${wsName} · ${agg.sessions || compCount} pomos`;
        let trajDelta = m.deltaPct;

        if (advTelemetryMode === "hourly") {
          curLabel = "Deep / Focus";
          cmpLabel = "Drift / Pause";
          trajNum = m.primeWindow || "—";
          trajSub = patDiag.frictionWindow ? `Drift peak: ${patDiag.frictionWindow}` : "2-hour circadian quality";
          const bks = patDiag.twoHour.length ? patDiag.twoHour : Array.from({ length: 12 }, (_, idx) => ({ idx, h1: idx * 2, totalSec: (agg.hourly[idx * 2] || 0) + (agg.hourly[idx * 2 + 1] || 0), driftSec: 0, pauseCount: 0 }));
          seriesCur = bks.map(b => ({ lbl: fmtHourShort(b.h1), val: b.totalSec, dk: "" }));
          seriesCmp = bks.map(b => ({ val: (b.driftSec || 0) + (b.pauseCount || 0) * 900 }));
        } else if (advTelemetryMode === "weekday") {
          curLabel = "Weekday Avg";
          cmpLabel = `${goalHours}h Goal`;
          trajNum = bestWd ? `${bestWd.full}` : "—";
          trajSub = bestWd ? `Best avg · ${fmtDur(bestWd.avgSec)}/day` : "Mon–Sun average profile";
          const days = wbAll.days || [];
          seriesCur = days.map(x => ({ lbl: x.short, val: x.avgSec, dk: "" }));
          seriesCmp = days.map(() => ({ val: dayGoalSec }));
        } else if (advTelemetryMode === "12w") {
          curLabel = "Weekly Focus";
          cmpLabel = "4-Wk Moving Avg";
          const wkList = engine && engine.computeWeeklyTrend ? engine.computeWeeklyTrend(hist, 12, end) : [];
          const wTotal = wkList.reduce((a, w) => a + w.totalSec, 0);
          trajNum = `${(wTotal / 3600).toFixed(1)}h`;
          trajSub = `12-week macro trajectory`;
          seriesCur = wkList.map(w => ({ lbl: w.label, val: w.totalSec, dk: w.weekKey }));
          seriesCmp = wkList.map((_, i) => {
            const win = wkList.slice(Math.max(0, i - 3), i + 1);
            return { val: Math.round(win.reduce((a, z) => a + z.totalSec, 0) / win.length) };
          });
        } else {
          const winDays = advTelemetryMode === "7d" ? 7 : advTelemetryMode === "30d" ? 30 : 14;
          const step = advTelemetryMode === "30d" ? 2 : 1;
          const bucketCount = advTelemetryMode === "30d" ? 15 : winDays;
          const curPts = [];
          const cmpPts = [];
          let winTotal = 0, cmpTotal = 0;
          curLabel = "Focus Hours";
          cmpLabel = "Prior Window";
          for (let i = bucketCount - 1; i >= 0; i--) {
            const d = addDays(end, -(i * step));
            const dPrev = addDays(d, -winDays);
            let sec = 0, pSec = 0;
            for (let k = 0; k < step; k++) {
              sec += hist[dayKey(addDays(d, -k))]?.sec || 0;
              pSec += hist[dayKey(addDays(dPrev, -k))]?.sec || 0;
            }
            winTotal += sec;
            cmpTotal += pSec;
            curPts.push({ lbl: step === 1 && winDays <= 7 ? DAYS_SHORT[d.getDay()] : `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`, val: winTotal, stepVal: sec, dk: dayKey(d) });
            cmpPts.push({ val: cmpTotal, stepVal: pSec });
          }
          seriesCur = curPts;
          seriesCmp = cmpPts;
          trajNum = `${(winTotal / 3600).toFixed(1)}h`;
          trajDelta = cmpTotal > 0 ? Math.round(((winTotal - cmpTotal) / cmpTotal) * 100) : null;
          trajSub = `${winDays}-day cumulative vs prior ${winDays}d`;
        }

        const svgW = 620, svgH = 186, padL = 62, padR = 134, padT = 16, padB = 14;
        const maxSeriesVal = Math.max(0, ...seriesCur.map(p => p.val), ...seriesCmp.map(p => p.val));
        const hasTrajData = maxSeriesVal > 0;
        const maxVal = Math.max(1800, maxSeriesVal);
        const plotW = svgW - padL - padR;
        const baseY = svgH - padB;
        const mapCoords = (arr) => arr.map((p, i) => ({
          x: padL + (arr.length <= 1 ? plotW / 2 : (i / (arr.length - 1)) * plotW),
          y: Math.max(padT, baseY - (p.val / maxVal) * (baseY - padT))
        }));
        const cCoords = mapCoords(seriesCur);
        const pCoords = mapCoords(seriesCmp);
        const isCumulativeTraj = ["7d", "14d", "30d"].includes(advTelemetryMode);
        const pathFn = isCumulativeTraj ? buildSigmoidPath : buildSplinePath;
        const curLine = pathFn(cCoords);
        const curArea = pathFn(cCoords, baseY);
        const cmpLine = pathFn(pCoords);
        const activeIdx = Math.max(0, cCoords.length - 1);
        const axPt = cCoords[activeIdx] || { x: padL, y: baseY };
        const pxPt = pCoords[activeIdx] || { x: padL, y: baseY };
        const pctX = (x) => ((x / svgW) * 100).toFixed(3) + "%";
        const pctY = (y) => ((y / svgH) * 100).toFixed(3) + "%";
        const yTicks = [maxVal, Math.round(maxVal * 0.66), Math.round(maxVal * 0.33), 0].map(v => v >= 3600 ? `${(v / 3600).toFixed(1)}h` : `${Math.round(v / 60)}m`);
        const xStep = Math.max(1, Math.floor((seriesCur.length - 1) / 5));
        const xPillIndices = Array.from(new Set(seriesCur.map((_, i) => i).filter(i => i === 0 || i === seriesCur.length - 1 || i % xStep === 0))).slice(0, 6);

        // 2. Focus Intelligence Ice Blue Card (Image 2 Exact Twin — Rhythm / Endurance / Weaknesses)
        const evalDates = dates || Object.keys(hist || {}).filter(k => (hist[k]?.sec || 0) > 0).map(parseDayKey);
        const goalMetDays = evalDates.filter(d => (hist[dayKey(d)]?.sec || 0) >= dayGoalSec).length;
        const evalCount = Math.max(1, evalDates.length);
        const avgActiveDaySec = agg.activeDays > 0 ? Math.round(agg.sec / agg.activeDays) : 0;
        const ratedCount = periodLogs.filter(l => l.rating).length;
        const deepShare = ratedCount > 0 ? (m.deepPct ?? 0) : null;
        const unbrokenVal = m.unbrokenPct ?? (compCount > 0 ? 100 : 0);
        const breakSec = agg.breakSec || 0;

        let intelHero = m.primeWindow !== "—" ? m.primeWindow.replace("–", " — ") : "08 — 10 AM";
        let intelSub = "Peak uninterrupted window";
        let intelWavePts = [];
        let intelAxis = ["00", "06", "12", "18", "24"];
        let intelPeakBand = null;
        let intelFootL = ["Typical block", avgBlockSec > 0 ? fmtDur(avgBlockSec) : "0m"];
        let intelFootR = ["Completion", `${m.completionPct ?? 100}%`];

        if (intelMode === "endurance") {
          intelHero = `${unbrokenVal}% Unbroken`;
          intelSub = exam ? `Deadline ${exam.label} · Need ${exam.reqDaily.toFixed(1)}h/d (${exam.daysLeft}d left)` : `${goalMetDays}/${evalCount}d met ${goalHours}h goal · Best ${bestWd ? bestWd.short : "—"}`;
          const last10 = seriesCur.slice(-10);
          const mxE = Math.max(1800, ...last10.map(x => x.val));
          intelWavePts = (last10.length >= 2 ? last10 : [{ val: 0 }, { val: 0 }]).map((p, i, arr) => ({
            x: (i / (arr.length - 1)) * 280,
            y: 74 - (p.val / mxE) * 60
          }));
          intelAxis = [last10[0]?.lbl || "Start", "", "", "", last10[last10.length - 1]?.lbl || "Now"];
          intelFootL = ["Avg active day", avgActiveDaySec > 0 ? `${fmtDur(avgActiveDaySec)}/d` : "0m"];
          intelFootR = [breakSec > 0 && m.focusBreakRatio ? "Focus:Break" : "Deep Focus", breakSec > 0 && m.focusBreakRatio ? `${m.focusBreakRatio}:1` : `${deepShare ?? unbrokenVal}%`];
        } else if (intelMode === "weakness") {
          const idleTop = patDiag.idleSubjects[0];
          intelHero = patDiag.frictionWindow && (patDiag.frictionPauses > 0 || patDiag.frictionDriftSec > 0)
            ? patDiag.frictionWindow.replace("–", " — ")
            : (idleTop ? `${idleTop.name}` : "Low Friction");
          intelSub = patDiag.frictionWindow && (patDiag.frictionPauses > 0 || patDiag.frictionDriftSec > 0)
            ? `Most pauses & drift occur here (${patDiag.frictionPauses} ${patDiag.frictionPauses === 1 ? "pause" : "pauses"})`
            : (idleTop ? `Neglected for ${idleTop.idleDays} days · Due for a block` : "No recurring drift windows detected yet");
          const bks = patDiag.twoHour.length ? patDiag.twoHour : Array.from({ length: 12 }, (_, idx) => ({ idx, driftSec: 0, pauseCount: 0 }));
          const mxW = Math.max(600, ...bks.map(b => (b.driftSec || 0) + (b.pauseCount || 0) * 600));
          intelWavePts = bks.map((b, i) => ({
            x: (i / (bks.length - 1)) * 280,
            y: 74 - (((b.driftSec || 0) + (b.pauseCount || 0) * 600) / mxW) * 60
          }));
          intelFootL = ["Est accuracy", cal ? `${cal.ratio}× (${cal.count} tasks)` : "Tag ~rounds"];
          intelFootR = ["Neglected (3d+)", patDiag.idleSubjects.length ? `${patDiag.idleSubjects.length} subjects` : "0 subjects"];
        } else {
          // Default "Rhythm": 24-hour circadian profile matching Image 2
          const bks = patDiag.twoHour.length ? patDiag.twoHour : Array.from({ length: 12 }, (_, idx) => ({ idx, totalSec: (agg.hourly[idx * 2] || 0) + (agg.hourly[idx * 2 + 1] || 0) }));
          const mxR = Math.max(1800, ...bks.map(b => b.totalSec || 0));
          intelWavePts = bks.map((b, i) => ({
            x: (i / (bks.length - 1)) * 280,
            y: 74 - ((b.totalSec || 0) / mxR) * 62
          }));
          const pkB = bks.reduce((best, cur) => (cur.totalSec || 0) > (best.totalSec || 0) ? cur : best, bks[0]);
          if (pkB && pkB.totalSec > 0) {
            const xCenter = (pkB.idx / (bks.length - 1)) * 280;
            intelPeakBand = { x: Math.max(0, xCenter - 16), w: 32 };
          }
          intelFootL = ["Typical block", avgBlockSec > 0 ? fmtDur(avgBlockSec) : "0m"];
          intelFootR = ["Completion", `${m.completionPct ?? 100}%`];
        }
        const intelLinePath = buildSplinePath(intelWavePts);
        const intelAreaPath = buildSplinePath(intelWavePts, 78);

        // 3. Consistency Heatmap & Foreground Apps Card
        const todayMonIdx = (today.getDay() + 6) % 7;
        const endSunday = addDays(today, 6 - todayMonIdx);
        const hmWeeks = 14;
        const startMon = addDays(endSunday, -(hmWeeks * 7 - 1));
        const selKey = dayKey(anchorDate);
        let consStageHtml = "";
        if (consMode === "apps") {
          const usage = st.appUsage || {};
          const keysToRead = dates ? dates.map(dayKey) : Object.keys(usage);
          const appTotals = {};
          for (const k of keysToRead) for (const [app, sec] of Object.entries(usage[k] || {})) appTotals[app] = (appTotals[app] || 0) + sec;
          const topApps = Object.entries(appTotals).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
          const sumA = Math.max(1, topApps.reduce((a, [, v]) => a + v, 0));
          consStageHtml = `<div class="av-brk-list">${topApps.length
            ? topApps.map(([app, sec]) => {
                const pct = Math.round((sec / sumA) * 100);
                return `<div class="av-brk-row"><div class="av-brk-top"><span class="av-brk-lbl">${esc(app)}</span><span class="av-brk-val">${fmtDur(sec)} · ${pct}%</span></div><div class="av-brk-bar"><i style="width:${pct}%"></i></div></div>`;
              }).join("")
            : `<span class="av-a-sub" style="margin-top:16px;">Active window tracking records automatically while the timer runs.</span>`}</div>`;
        } else {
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
              colCells += `<div class="av-hm-c${lv ? ` lv${lv}` : ""}${isFuture ? " future" : ""}${dk === selKey ? " sel" : ""}" data-jump="${isFuture ? "" : esc(dk)}" data-tip-main="${esc(DAYS_SHORT[d.getDay()])}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()} · ${fmtDur(sec)}" data-tip-sub="${Math.round(ratio * 100)}% goal"></div>`;
            }
            hmColsHtml += `<div class="av-hm-col">${colCells}</div>`;
          }
          consStageHtml = `<div class="av-hm-cols">${hmColsHtml}</div>`;
        }

        // 4. Breakdown Card (Subj / Task / Est / Mode)
        const srcMap = allocMode === "subjects" ? rawAgg.tasks : allocMode === "tasks" ? rawAgg.items : rawAgg.modes;
        let allocEntries = Object.entries(srcMap || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
        let brkRowsHtml = "";
        let brkSub = `${allocEntries.length} active in range`;
        if (allocMode === "est") {
          const estRows = [];
          const listSessions = sessionFilter === "all"
            ? sessions
            : sessions.filter(x => x && x.id === (sessionFilter === "active" ? st.activeSession : sessionFilter));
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
          brkSub = cal ? `${cal.ratio}× avg accuracy across ${cal.count} tasks` : "Tag tasks with ~2 or ~45m";
          brkRowsHtml = estRows.slice(0, 6).map(it => {
            const pctFill = Math.min(100, Math.round(it.ratio * 50));
            return `<div class="av-brk-row"><div class="av-brk-top"><span class="av-brk-lbl">${esc(it.label)}</span><span class="av-brk-val">${fmtDur(it.focusSec)} / ${fmtDur(it.estSec)} (${it.ratio}×)</span></div><div class="av-brk-bar"><i style="width:${pctFill}%"></i></div></div>`;
          }).join("") || `<span class="av-a-sub">Add ~rounds (e.g. "Problems ~2") to compare actual vs estimate.</span>`;
        } else {
          const sumAlloc = Math.max(1, allocEntries.reduce((a, [, v]) => a + v, 0));
          brkRowsHtml = allocEntries.slice(0, 6).map(([name, sec]) => {
            const disp = allocMode === "modes" ? (name[0].toUpperCase() + name.slice(1)) : name;
            const pct = Math.round((sec / sumAlloc) * 100);
            const isSel = allocMode === "subjects" && subjectFilter === name;
            const attr = allocMode === "subjects" ? ` data-subj="${esc(name)}"` : "";
            const idleDays = allocMode === "subjects" ? idleMap.get(name) : null;
            const idleHtml = idleDays >= 3 ? `<span class="av-idle-tag">${idleDays}d idle</span>` : "";
            return `<div class="av-brk-row${isSel ? " is-sel" : ""}"${attr}><div class="av-brk-top"><span class="av-brk-lbl">${esc(disp)}${idleHtml}</span><span class="av-brk-val">${fmtDur(sec)} · ${pct}%</span></div><div class="av-brk-bar"><i style="width:${pct}%"></i></div></div>`;
          }).join("") || `<span class="av-a-sub">No focus blocks logged in this period.</span>`;
        }

        // 5. Full 24-Hour Day Timeline (00:00 - 24:00) + Searchable Session Audit
        let tlDk = dayKey(anchorDate);
        let tlLogs = filteredLogs.filter(l => l && l.dayKey === tlDk);
        if (!tlLogs.length && filteredLogs.length) {
          const latest = filteredLogs.filter(l => !allowedSet || allowedSet.has(l.dayKey)).sort((a, b) => (b.tsEnd || 0) - (a.tsEnd || 0))[0];
          if (latest && latest.dayKey) { tlDk = latest.dayKey; tlLogs = filteredLogs.filter(l => l && l.dayKey === tlDk); }
        }
        const tl = engine && engine.buildDayTimelineBlocks ? engine.buildDayTimelineBlocks(tlLogs, tlDk, 4, true) : null;
        const blks = tl ? tl.mergedBlocks : [];
        const tlTicksHtml = [25, 50, 75].map(p => `<i class="av-tl-tick" style="left:${p}%"></i>`).join("")
          + [8.33, 16.66, 33.33, 41.66, 58.33, 66.66, 83.33, 91.66].map(p => `<i class="av-tl-tick minor" style="left:${p}%"></i>`).join("");
        const nowPct = tlDk === dayKey(today) ? ((today.getHours() * 60 + today.getMinutes()) / 1440) * 100 : -1;
        const tlNowHtml = nowPct >= 0 ? `<i class="av-tl-now" style="left:${nowPct.toFixed(2)}%" title="Current time"></i>` : "";
        const tlBarHtml = `<div class="av-tl-bar">${tlTicksHtml}${tlNowHtml}${blks.map(b => {
            const cls = b.completed === false ? "is-part" : (b.rating ? `r-${b.rating}` : "");
            const lbl = [b.subject, b.taskTitle].filter(Boolean).join(" · ") || "Focus";
            const clickId = (b.ids && b.ids[0]) || b.id || "";
            return `<div class="av-tl-blk ${cls}" style="left:${b.leftPct.toFixed(2)}%;width:${b.widthPct.toFixed(2)}%" data-tl-id="${esc(clickId)}" data-tip-main="${esc(lbl)} · ${fmtDur(b.durSec)}" data-tip-sub="Click block to cycle rating"></div>`;
          }).join("")}</div><div class="av-tl-axis"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>`;

        const renderLogRows = (logsList, flt, qStr) => {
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
            const meta = `${MONTHS_SHORT[dObj.getMonth()]} ${dObj.getDate()} · ${fmtTimeRange(l.tsStart, l.tsEnd)} · ${fmtDur(l.durSec)}${pTxt}${mTxt}`;
            return `
              <div class="av-log-row">
                <div class="av-log-main">
                  <span class="av-log-ttl" title="${esc(ttl)}">${esc(ttl)}</span>
                  <span class="av-log-meta">${esc(meta)}</span>
                </div>
                <div class="av-log-acts" data-log-id="${esc(l.id)}">
                  <button class="av-rate-btn${rate === "deep" ? " on-deep" : ""}" data-rate="deep">Deep</button>
                  <button class="av-rate-btn${rate === "good" ? " on-good" : ""}" data-rate="good">Good</button>
                  <button class="av-rate-btn${rate === "distracted" ? " on-distracted" : ""}" data-rate="distracted">Drift</button>
                  <button class="av-log-del" data-del-log="${esc(l.id)}" title="Delete entry">×</button>
                </div>
              </div>`;
          }).join("") || `<span class="av-a-sub" style="padding:10px 0;">No sessions match this filter.</span>`;
        };
        const logRowsHtml = renderLogRows(periodLogs, logFilter, logSearch);

        advanceWrap.innerHTML = `
          <section class="av-a-card av-c-traj">
            <div class="av-a-hd">
              <span class="av-a-title">FOCUS TRAJECTORY</span>
              <div class="av-a-pills">
                ${["14d", "7d", "30d", "12w", "weekday", "hourly"].map(k => `<button class="av-a-pill${advTelemetryMode === k ? " on" : ""}" data-advtele="${k}">${k === "weekday" ? "Mon–Sun" : k === "hourly" ? "Hourly" : k.toUpperCase()}</button>`).join("")}
              </div>
            </div>
            <div class="av-a-hero">
              <div>
                <div class="av-a-num">${esc(trajNum)}</div>
                <div class="av-a-sub">${esc(trajSub)}</div>
              </div>
              <span class="av-a-chip">${trajDelta !== null ? `${trajDelta >= 0 ? "↗ +" : "↘ "}${trajDelta}% vs prior` : `Goal ${goalHours}h/d`}</span>
            </div>
            <div class="av-traj-wrap">
              <div class="av-traj-canvas" id="avTrajCanvas">
                <div class="av-traj-ypills">${yTicks.map((t, i) => `<span class="av-traj-ypill${i === yTicks.length - 1 ? " is-base" : ""}">${t}</span>`).join("")}</div>
                <div class="av-traj-float">
                  <div class="av-traj-callout">
                    <small id="avCalloutCurLbl">${esc(curLabel)}</small>
                    <span class="av-traj-callout-v"><i class="av-traj-dot-cur"></i><span id="avCalloutCurVal">${fmtDur(seriesCur[activeIdx]?.val || 0)}</span></span>
                  </div>
                  <div class="av-traj-callout">
                    <small id="avCalloutCmpLbl">${esc(cmpLabel)}</small>
                    <span class="av-traj-callout-v"><i class="av-traj-dot-cmp"></i><span id="avCalloutCmpVal">${fmtDur(seriesCmp[activeIdx]?.val || 0)}</span></span>
                  </div>
                </div>
                ${hasTrajData ? `
                  <div class="av-traj-vline" id="avCrossHair" style="left:${pctX(axPt.x)}"></div>
                  <span class="av-traj-pt is-cmp" id="avCrossCmp" style="left:${pctX(pxPt.x)};top:${pctY(pxPt.y)}"></span>
                  <span class="av-traj-pt is-cur" id="avCrossCur" style="left:${pctX(axPt.x)};top:${pctY(axPt.y)}"></span>
                ` : ""}
                <svg class="av-traj-svg" viewBox="0 0 ${svgW} ${svgH}" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="avSplineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stop-color="#34D399"/>
                      <stop offset="55%" stop-color="#38BDF8"/>
                      <stop offset="100%" stop-color="#60A5FA"/>
                    </linearGradient>
                    <linearGradient id="avHatchFadeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.9"/>
                      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.1"/>
                    </linearGradient>
                    <mask id="avHatchMask">
                      <rect x="0" y="0" width="${svgW}" height="${svgH}" fill="url(#avHatchFadeGrad)"/>
                    </mask>
                    <pattern id="avHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                      <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(255,255,255,0.085)" stroke-width="1.4"/>
                    </pattern>
                  </defs>
                  ${hasTrajData ? `
                    <path d="${curArea}" fill="url(#avHatch)" mask="url(#avHatchMask)"/>
                    <path d="${cmpLine}" fill="none" stroke="rgba(255,255,255,0.32)" stroke-width="1.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
                    <path d="${curLine}" fill="none" stroke="url(#avSplineGrad)" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
                  ` : `
                    <line x1="${padL}" y1="${baseY}" x2="${svgW - padR}" y2="${baseY}" stroke="rgba(255,255,255,0.14)" stroke-width="1" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
                  `}
                </svg>
              </div>
              <div class="av-traj-xpills">${xPillIndices.map((idx, i) => `<button class="av-traj-xpill${i === xPillIndices.length - 1 ? " on" : ""}" data-jump="${esc(seriesCur[idx]?.dk || "")}">${esc(seriesCur[idx]?.lbl || "")}</button>`).join("")}</div>
            </div>
          </section>

          <section class="av-a-card av-c-pat">
            <div class="av-a-hd">
              <span class="av-a-title">FOCUS INTELLIGENCE</span>
              <div class="av-a-pills">
                <button class="av-a-pill" data-act="copyBrief">Copy Brief</button>
                <button class="av-a-pill" data-act="copyAiPrompt">AI Prompt</button>
              </div>
            </div>
            <div class="av-intel-seg">
              <span class="av-intel-tab${intelMode === "rhythm" ? " on" : ""}" data-intel="rhythm">Rhythm</span>
              <span class="av-intel-tab${intelMode === "endurance" ? " on" : ""}" data-intel="endurance">Endurance</span>
              <span class="av-intel-tab${intelMode === "weakness" ? " on" : ""}" data-intel="weakness">Weaknesses</span>
            </div>
            <div class="av-intel-hero">${esc(intelHero)}</div>
            <div class="av-intel-sub">${esc(intelSub)}</div>
            <div class="av-intel-wave">
              <svg viewBox="0 0 280 80" preserveAspectRatio="none">
                ${intelPeakBand ? `<rect x="${intelPeakBand.x.toFixed(1)}" y="6" width="${intelPeakBand.w}" height="72" rx="4" fill="rgba(16,17,20,0.09)"/>` : ""}
                <path d="${intelAreaPath}" fill="rgba(59, 77, 107, 0.18)"/>
                <path d="${intelLinePath}" fill="none" stroke="#3B4D6B" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
              </svg>
              <div class="av-intel-axis">${intelAxis.map(t => `<span>${esc(t)}</span>`).join("")}</div>
            </div>
            <div class="av-intel-foot">
              <div class="av-intel-fcol"><span class="av-intel-fk">${esc(intelFootL[0])}</span><span class="av-intel-fv">${esc(intelFootL[1])}</span></div>
              <div class="av-intel-fcol"><span class="av-intel-fk">${esc(intelFootR[0])}</span><span class="av-intel-fv">${esc(intelFootR[1])}</span></div>
            </div>
          </section>

          <section class="av-a-card av-c-cons">
            <div class="av-a-hd">
              <span class="av-a-title">CONSISTENCY &amp; APPS</span>
              <div style="display:flex;align-items:center;gap:6px;">
                <div class="av-a-pills">
                  <button class="av-a-pill${consMode === "heatmap" ? " on" : ""}" data-cons="heatmap">Matrix</button>
                  <button class="av-a-pill${consMode === "apps" ? " on" : ""}" data-cons="apps">Apps</button>
                </div>
                <div class="av-stepper" title="Adjust daily study goal">
                  <button data-act="goalDown">−</button>
                  <span>${goalHours}h/d</span>
                  <button data-act="goalUp">+</button>
                </div>
              </div>
            </div>
            <div class="av-a-hero">
              <div>
                <div class="av-a-num">${streak}d</div>
                <div class="av-a-sub">Best ${bestStreak}d streak · ${Math.round((agg.sec / Math.max(1, goalTargetSec)) * 100)}% of ${fmtHoursCompact(goalTargetSec)}h</div>
              </div>
            </div>
            ${consStageHtml}
          </section>

          <section class="av-a-card av-c-brk">
            <div class="av-a-hd">
              <span class="av-a-title">TIME ALLOCATION</span>
              <div class="av-a-pills">
                <button class="av-a-pill${allocMode === "subjects" ? " on" : ""}" data-alloc="subjects">Subj</button>
                <button class="av-a-pill${allocMode === "tasks" ? " on" : ""}" data-alloc="tasks">Task</button>
                <button class="av-a-pill${allocMode === "est" ? " on" : ""}" data-alloc="est">Est</button>
                <button class="av-a-pill${allocMode === "modes" ? " on" : ""}" data-alloc="modes">Mode</button>
              </div>
            </div>
            <div class="av-a-hero">
              <div>
                <div class="av-a-num">${fmtDur(agg.sec)}</div>
                <div class="av-a-sub">${esc(brkSub)}</div>
              </div>
            </div>
            <div class="av-brk-list">${brkRowsHtml}</div>
          </section>

          <section class="av-a-card av-c-tl">
            <div class="av-a-hd">
              <span class="av-a-title">24H TIMELINE &amp; SESSIONS</span>
              <span class="av-a-sub">${periodLogs.length} blocks · ${m.unbrokenPct ?? 100}% unbroken</span>
            </div>
            ${tlBarHtml}
            <div class="av-log-bar">
              <div class="av-a-pills">
                <button class="av-a-pill${logFilter === "all" ? " on" : ""}" data-lf="all">All</button>
                <button class="av-a-pill${logFilter === "deep" ? " on" : ""}" data-lf="deep">Deep</button>
                <button class="av-a-pill${logFilter === "good" ? " on" : ""}" data-lf="good">Good</button>
                <button class="av-a-pill${logFilter === "distracted" ? " on" : ""}" data-lf="distracted">Drift</button>
                <button class="av-a-pill${logFilter === "paused" ? " on" : ""}" data-lf="paused">Paused</button>
              </div>
              <input type="text" class="av-log-search" id="avAuditSearch" placeholder="Search..." value="${esc(logSearch)}" />
            </div>
            <div class="av-log-list" id="avStoneList">${logRowsHtml}</div>
          </section>
        `;

        const searchEl = advanceWrap.querySelector("#avAuditSearch");
        const listEl = advanceWrap.querySelector("#avStoneList");
        if (searchEl && listEl) {
          searchEl.addEventListener("input", () => {
            logSearch = searchEl.value;
            listEl.innerHTML = renderLogRows(periodLogs, logFilter, logSearch);
          });
        }
        const trajBox = advanceWrap.querySelector("#avTrajCanvas");
        if (trajBox && cCoords.length && hasTrajData) {
          trajBox.addEventListener("mousemove", (ev) => {
            const rect = trajBox.getBoundingClientRect();
            const relX = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * svgW;
            let bestI = 0, bestD = Infinity;
            cCoords.forEach((pt, i) => { const d = Math.abs(pt.x - relX); if (d < bestD) { bestD = d; bestI = i; } });
            const cPt = cCoords[bestI], pPt = pCoords[bestI] || cPt;
            const ch = advanceWrap.querySelector("#avCrossHair");
            const cc = advanceWrap.querySelector("#avCrossCur");
            const cp = advanceWrap.querySelector("#avCrossCmp");
            if (ch) ch.style.left = pctX(cPt.x);
            if (cc) { cc.style.left = pctX(cPt.x); cc.style.top = pctY(cPt.y); }
            if (cp) { cp.style.left = pctX(pPt.x); cp.style.top = pctY(pPt.y); }
            const lblCur = advanceWrap.querySelector("#avCalloutCurLbl");
            const valCur = advanceWrap.querySelector("#avCalloutCurVal");
            const valCmp = advanceWrap.querySelector("#avCalloutCmpVal");
            if (lblCur && seriesCur[bestI]?.lbl) lblCur.textContent = `${curLabel} (${seriesCur[bestI].lbl})`;
            if (valCur) valCur.textContent = fmtDur(seriesCur[bestI]?.val || 0);
            if (valCmp) valCmp.textContent = fmtDur(seriesCmp[bestI]?.val || 0);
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
          range, depthMode, advTelemetryMode, intelMode, consMode, allocMode, dayKey(anchorDate), sessionFilter, subjectFilter || "",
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
          advanceWrap.style.display = "grid";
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

        const intelBtn = e.target.closest("[data-intel]");
        if (intelBtn && intelBtn.dataset.intel) { intelMode = intelBtn.dataset.intel; render(true); return; }

        const consBtn = e.target.closest("[data-cons]");
        if (consBtn && consBtn.dataset.cons) { consMode = consBtn.dataset.cons; render(true); return; }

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
        else if (act === "openDatePick") {
          const isOpen = calPop.classList.contains("open");
          if (isOpen) { calPop.classList.remove("open"); }
          else {
            calViewYear = anchorDate.getFullYear();
            calViewMonth = anchorDate.getMonth();
            renderCalendarPopover();
            calPop.classList.add("open");
          }
        }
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
        } else if (act === "openFolder") {
          if (api && api.ui) api.ui("openAnalyticsFolder");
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

      const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      function renderCalendarPopover() {
        if (!calPop) return;
        const st = effectiveState();
        const hist = getHistoryMap(st);
        const today = startOfDay(new Date());
        const firstDay = new Date(calViewYear, calViewMonth, 1);
        const startOffset = (firstDay.getDay() + 6) % 7; // Monday start
        const gridStart = addDays(firstDay, -startOffset);
        const selKey = dayKey(anchorDate);
        const todayKey = dayKey(today);

        let cellsHtml = "";
        for (let i = 0; i < 42; i++) {
          const d = addDays(gridStart, i);
          const dk = dayKey(d);
          const inMonth = d.getMonth() === calViewMonth;
          const isFuture = d > today;
          const hasFocus = !isFuture && (hist[dk]?.sec || 0) > 0;
          const cls = [
            "av-cal-day",
            !inMonth ? "is-other" : "",
            isFuture ? "is-future" : "",
            dk === todayKey ? "is-today" : "",
            dk === selKey ? "is-sel" : "",
            hasFocus ? "has-focus" : ""
          ].filter(Boolean).join(" ");
          cellsHtml += `<button type="button" class="${cls}" data-cal-day="${esc(dk)}" title="${hasFocus ? fmtDur(hist[dk].sec) : dk}">${d.getDate()}</button>`;
        }

        const nextMonthFirst = new Date(calViewYear, calViewMonth + 1, 1);
        const disableNext = nextMonthFirst > today;

        calPop.innerHTML = `
          <div class="av-cal-hd">
            <span class="av-cal-m">${MONTHS_LONG[calViewMonth]} ${calViewYear}</span>
            <div class="av-cal-nav">
              <button type="button" class="av-icon-btn" data-cal-nav="-1" title="Previous month">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <button type="button" class="av-icon-btn" data-cal-nav="1" ${disableNext ? "disabled" : ""} title="Next month">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m9 18 6-6-6-6"/></svg>
              </button>
            </div>
          </div>
          <div class="av-cal-wk"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
          <div class="av-cal-grid">${cellsHtml}</div>
          <div class="av-cal-foot">
            <button type="button" class="av-cal-qbtn" data-cal-quick="-1">Yesterday</button>
            <button type="button" class="av-cal-qbtn" data-cal-quick="0">Today</button>
          </div>
        `;
      }

      calPop?.addEventListener("click", (e) => {
        e.stopPropagation();
        const navBtn = e.target.closest("[data-cal-nav]");
        if (navBtn) {
          const delta = Number(navBtn.dataset.calNav);
          const nxt = new Date(calViewYear, calViewMonth + delta, 1);
          calViewYear = nxt.getFullYear();
          calViewMonth = nxt.getMonth();
          renderCalendarPopover();
          return;
        }
        const dayBtn = e.target.closest("[data-cal-day]");
        if (dayBtn && dayBtn.dataset.calDay) {
          anchorDate = parseDayKey(dayBtn.dataset.calDay);
          if (range === "all") range = "today";
          calPop.classList.remove("open");
          render(true);
          return;
        }
        const qBtn = e.target.closest("[data-cal-quick]");
        if (qBtn) {
          const offset = Number(qBtn.dataset.calQuick);
          anchorDate = addDays(startOfDay(new Date()), offset);
          if (range === "all") range = "today";
          calPop.classList.remove("open");
          render(true);
        }
      });
      document.addEventListener("click", (e) => {
        if (calPop && calPop.classList.contains("open") && !e.target.closest(".av-date-wrap")) {
          calPop.classList.remove("open");
        }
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
        calPop?.classList.remove("open");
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
          calPop?.classList.remove("open");
          confirmBg.classList.remove("open");
          manualBg.classList.remove("open");
        },
        isConfirmOpen() {
          return (calPop?.classList.contains("open")) || confirmBg.classList.contains("open") || manualBg.classList.contains("open");
        }
      };
    }
  };
})();
