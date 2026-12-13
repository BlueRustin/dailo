(() => {
  const CSS = `
    .av-root {
      --av-ice: #C7D7EE;
      --av-ice-ink: #111318;
      --av-ice-sub: rgba(17, 19, 24, 0.62);
      --av-blush: #ECD4ED;
      --av-blush-ink: #131118;
      --av-blush-sub: rgba(19, 17, 24, 0.62);
      --av-surface: var(--panel, var(--card, #1E1E21));
      --av-surface2: var(--panel2, var(--elev2, #26262A));
      --av-graph-bg: #121312;
      --av-border: var(--line, var(--br, rgba(255,255,255,0.08)));
      --av-border2: var(--line2, var(--br2, rgba(255,255,255,0.14)));
      --av-ink: var(--ink, #EEEEEA);
      --av-ink2: var(--ink2, #A2A29B);
      --av-ink3: var(--ink3, #6C6C65);
      --av-accent: var(--accent, #1965E0);
      --av-lime: #B8E636;
      --av-cyan: #38BDF8;
      --av-radius: 16px;
      --av-mono: "JetBrains Mono", "Cascadia Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

      flex: 1 1 auto;
      min-height: 0;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: 11px;
      padding: 4px 16px 14px;
      color: var(--av-ink);
      font-family: var(--font, "Inter", system-ui, sans-serif);
      overflow-y: auto;
      overflow-x: hidden;
      position: relative;
    }
    .av-root::-webkit-scrollbar { width: 5px; height: 5px; }
    .av-root::-webkit-scrollbar-track { background: transparent; }
    .av-root::-webkit-scrollbar-thumb { background: var(--av-border2); border-radius: 99px; }

    :root:not([data-theme="dark"]) .av-root {
      --av-ice: #DCE8F9;
      --av-blush: #F3E1F5;
      --av-graph-bg: #F6F7F8;
      --av-lime: #65A30D;
      --av-cyan: #0284C7;
    }

    /* Controls Bar */
    .av-ctrl {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex: 0 0 auto;
      flex-wrap: wrap;
    }
    .av-ctrl-left, .av-ctrl-right {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
    }
    .av-nav-grp {
      display: inline-flex;
      align-items: center;
      background: var(--av-surface);
      border: 1px solid var(--av-border);
      border-radius: 9px;
      padding: 2px;
      gap: 2px;
    }
    .av-icon-btn {
      width: 26px;
      height: 26px;
      border-radius: 7px;
      display: grid;
      place-items: center;
      color: var(--av-ink2);
      transition: background 0.14s ease, color 0.14s ease;
    }
    .av-icon-btn:hover:not(:disabled) { background: var(--av-surface2); color: var(--av-ink); }
    .av-icon-btn:disabled { opacity: 0.35; cursor: default; }
    .av-icon-btn svg { width: 13px; height: 13px; }

    .av-seg {
      display: inline-flex;
      align-items: center;
      background: var(--av-surface);
      border: 1px solid var(--av-border);
      border-radius: 9px;
      padding: 2px;
      gap: 2px;
    }
    .av-seg button {
      padding: 4px 10px;
      border-radius: 7px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--av-ink3);
      transition: background 0.16s ease, color 0.16s ease;
      white-space: nowrap;
    }
    .av-seg button:hover { color: var(--av-ink2); }
    .av-seg button.active {
      background: var(--av-surface2);
      color: var(--av-ink);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.16);
    }

    .av-mini-seg {
      display: inline-flex;
      align-items: center;
      background: rgba(128, 128, 128, 0.12);
      border-radius: 8px;
      padding: 2px;
      gap: 2px;
      flex: 0 0 auto;
    }
    .av-mini-seg button {
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 10.5px;
      font-weight: 600;
      color: inherit;
      opacity: 0.62;
      transition: background 0.15s ease, opacity 0.15s ease;
      white-space: nowrap;
    }
    .av-mini-seg button:hover { opacity: 0.9; }
    .av-mini-seg button.active {
      opacity: 1;
      background: rgba(17, 19, 24, 0.88);
      color: #FFFFFF;
    }
    .av-card:not(.av-ice):not(.av-blush) .av-mini-seg button.active {
      background: var(--av-surface2);
      color: var(--av-ink);
      box-shadow: inset 0 0 0 1px var(--av-border2);
    }

    .av-date-wrap { position: relative; display: inline-flex; align-items: center; }
    .av-date-input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
    .av-pill-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 30px;
      padding: 0 10px;
      border-radius: 9px;
      background: var(--av-surface);
      border: 1px solid var(--av-border);
      font-size: 11.5px;
      font-weight: 600;
      color: var(--av-ink2);
      transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
      white-space: nowrap;
    }
    .av-pill-btn:hover { background: var(--av-surface2); border-color: var(--av-border2); color: var(--av-ink); }
    .av-pill-btn.active {
      background: color-mix(in srgb, var(--av-accent) 16%, var(--av-surface));
      border-color: color-mix(in srgb, var(--av-accent) 42%, transparent);
      color: var(--av-ink);
    }
    .av-pill-btn.danger:hover {
      background: rgba(229, 72, 77, 0.14);
      border-color: rgba(229, 72, 77, 0.35);
      color: #F87171;
    }
    .av-pill-btn svg { width: 13px; height: 13px; flex: 0 0 auto; }

    .av-select {
      height: 30px;
      padding: 0 24px 0 10px;
      border-radius: 9px;
      background: var(--av-surface);
      border: 1px solid var(--av-border);
      font-size: 11.5px;
      font-weight: 600;
      color: var(--av-ink);
      cursor: pointer;
      appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888888' stroke-width='2.2' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 8px center;
    }
    .av-select:hover { border-color: var(--av-border2); }
    .av-select option { background: var(--panel, #1E1E21); color: var(--ink, #EEEEEA); }

    /* Bento Grid */
    .av-bento {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: 11px;
    }
    .av-tier1 {
      display: grid;
      grid-template-columns: minmax(0, 1.12fr) minmax(0, 1.12fr) minmax(0, 0.96fr);
      gap: 11px;
      flex: 0 0 auto;
    }
    .av-tier2 {
      display: grid;
      grid-template-columns: minmax(0, 1.12fr) minmax(0, 1.18fr);
      gap: 11px;
      flex: 1 1 280px;
      min-height: 270px;
    }
    @media (max-width: 1020px) {
      .av-tier1 { grid-template-columns: 1fr 1fr; }
      .av-tier1 > :last-child { grid-column: 1 / -1; }
      .av-tier2 { grid-template-columns: 1fr; flex: 0 0 auto; }
      .av-tier2 > .av-card { min-height: 290px; }
    }
    @media (max-width: 680px) {
      .av-tier1 { grid-template-columns: 1fr; }
    }

    /* Cards */
    .av-card {
      background: var(--av-surface);
      border: 1px solid var(--av-border);
      border-radius: var(--av-radius);
      padding: 15px 17px;
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
      position: relative;
      transition: border-color 0.18s ease, box-shadow 0.22s ease, transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .av-card:hover {
      border-color: var(--av-border2);
      transform: translateY(-1px);
      box-shadow: 0 14px 32px -18px rgba(0, 0, 0, 0.45);
    }
    .av-card.av-ice {
      background: var(--av-ice);
      color: var(--av-ice-ink);
      border-color: rgba(17, 19, 24, 0.08);
    }
    .av-card.av-blush {
      background: var(--av-blush);
      color: var(--av-blush-ink);
      border-color: rgba(19, 17, 24, 0.08);
    }
    .av-card.av-editorial {
      background: var(--av-graph-bg);
    }

    .av-root.entering .av-card {
      animation: avCardIn 0.38s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .av-root.entering .av-tier1 .av-card:nth-child(1) { animation-delay: 0.02s; }
    .av-root.entering .av-tier1 .av-card:nth-child(2) { animation-delay: 0.06s; }
    .av-root.entering .av-tier1 .av-card:nth-child(3) { animation-delay: 0.10s; }
    .av-root.entering .av-tier2 .av-card:nth-child(1) { animation-delay: 0.14s; }
    .av-root.entering .av-tier2 .av-card:nth-child(2) { animation-delay: 0.18s; }
    @keyframes avCardIn {
      from { opacity: 0; transform: translateY(8px) scale(0.99); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .av-card-hd {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
      flex: 0 0 auto;
    }
    .av-card-title-grp {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .av-eyebrow {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: -0.005em;
      opacity: 0.72;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .av-card-h {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.02em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .av-card-sub {
      font-size: 11px;
      color: var(--av-ink3);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Hero KPI + Pill Bars */
    .av-kpi-row { display: flex; align-items: baseline; gap: 9px; flex-wrap: wrap; }
    .av-kpi {
      font-size: 28px;
      font-weight: 750;
      letter-spacing: -0.035em;
      line-height: 1.05;
      font-variant-numeric: tabular-nums;
    }
    .av-delta {
      font-size: 10.5px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 99px;
      background: rgba(17, 19, 24, 0.10);
      color: var(--av-ice-ink);
      font-variant-numeric: tabular-nums;
    }
    .av-delta.up { background: rgba(16, 185, 129, 0.22); color: #065F46; }
    .av-delta.down { background: rgba(239, 68, 68, 0.18); color: #991B1B; }
    .av-hero-sub {
      font-size: 11.5px;
      font-weight: 500;
      color: var(--av-ice-sub);
      margin-top: 3px;
      font-variant-numeric: tabular-nums;
    }
    .av-pillbars {
      margin-top: auto;
      padding-top: 10px;
      display: flex;
      align-items: flex-end;
      gap: 6px;
      height: 106px;
    }
    .av-pbar-col {
      flex: 1;
      min-width: 0;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      gap: 5px;
      cursor: pointer;
    }
    .av-pbar-track {
      flex: 1;
      width: 100%;
      display: flex;
      align-items: flex-end;
      justify-content: center;
    }
    .av-pbar-fill {
      width: min(14px, 76%);
      min-height: 7px;
      border-radius: 99px;
      background: rgba(17, 19, 24, 0.16);
      transition: height 0.34s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.16s ease, transform 0.16s ease;
    }
    .av-pbar-fill.has { background: #14161C; }
    .av-pbar-fill.active { background: #1965E0; box-shadow: 0 2px 10px rgba(25, 101, 224, 0.36); }
    .av-pbar-col:hover .av-pbar-fill { transform: scaleY(1.04); background: #1965E0; }
    .av-pbar-lbl {
      font-size: 9.5px;
      font-weight: 600;
      color: var(--av-ice-sub);
      font-variant-numeric: tabular-nums;
      line-height: 1;
    }
    .av-pbar-col.is-cur .av-pbar-lbl { color: #111318; font-weight: 700; }

    .av-cmp-wrap {
      margin-top: auto;
      padding-top: 12px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      align-items: end;
      height: 106px;
    }
    .av-cmp-item { display: flex; flex-direction: column; gap: 6px; }
    .av-cmp-meta {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 11px;
      font-weight: 600;
      color: var(--av-ice-sub);
    }
    .av-cmp-val { font-size: 14px; font-weight: 700; color: var(--av-ice-ink); }
    .av-cmp-bar-bg {
      height: 36px;
      border-radius: 10px;
      background: rgba(17, 19, 24, 0.08);
      overflow: hidden;
      display: flex;
    }
    .av-cmp-bar { height: 100%; border-radius: 10px; transition: width 0.35s cubic-bezier(0.16, 1, 0.3, 1); }
    .av-cmp-bar.prev {
      background: repeating-linear-gradient(
        -55deg,
        rgba(17, 19, 24, 0.22),
        rgba(17, 19, 24, 0.22) 5px,
        rgba(17, 19, 24, 0.08) 5px,
        rgba(17, 19, 24, 0.08) 10px
      );
    }
    .av-cmp-bar.cur { background: #14161C; }

    /* Allocation Card */
    .av-stack-bar {
      height: 10px;
      border-radius: 99px;
      background: var(--av-surface2);
      display: flex;
      gap: 2px;
      overflow: hidden;
      margin-bottom: 10px;
      flex: 0 0 auto;
    }
    .av-stack-seg {
      height: 100%;
      min-width: 4px;
      transition: flex-grow 0.3s cubic-bezier(0.16, 1, 0.3, 1), filter 0.14s ease;
      cursor: pointer;
    }
    .av-stack-seg:first-child { border-radius: 99px 0 0 99px; }
    .av-stack-seg:last-child { border-radius: 0 99px 99px 0; }
    .av-stack-seg:only-child { border-radius: 99px; }
    .av-stack-seg:hover { filter: brightness(1.14); }
    .av-alloc-list { display: flex; flex-direction: column; gap: 7px; flex: 0 0 auto; }
    .av-alloc-tasks {
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid var(--av-border);
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1 1 auto;
      min-height: 0;
    }
    .av-alloc-t-lbl {
      font-family: var(--av-mono);
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: var(--av-ink3);
      text-transform: uppercase;
      margin-bottom: 2px;
    }
    .av-alloc-t-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 11px;
      color: var(--av-ink2);
    }
    .av-alloc-t-row span:first-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .av-alloc-t-row span:last-child { font-variant-numeric: tabular-nums; font-weight: 600; color: var(--av-ink); flex: 0 0 auto; }
    .av-alloc-row {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding: 4px 6px;
      margin: -3px -6px;
      border-radius: 8px;
      border: 1px solid transparent;
      cursor: pointer;
      transition: background 0.14s ease, border-color 0.14s ease;
    }
    .av-alloc-row:hover { background: color-mix(in srgb, var(--av-surface2) 70%, transparent); }
    .av-alloc-row.is-filter {
      background: color-mix(in srgb, var(--av-accent) 13%, var(--av-surface2));
      border-color: color-mix(in srgb, var(--av-accent) 45%, transparent);
    }
    .av-alloc-foot {
      margin-top: 8px;
      padding-top: 6px;
      border-top: 1px solid var(--av-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--av-mono);
      font-size: 9.5px;
      color: var(--av-ink3);
      letter-spacing: 0.02em;
      flex: 0 0 auto;
    }
    .av-alloc-foot strong { color: var(--av-ink); font-weight: 700; }
    .av-subj-chip {
      display: none;
      align-items: center;
      gap: 6px;
      height: 30px;
      padding: 0 10px;
      border-radius: 9px;
      background: color-mix(in srgb, var(--av-accent) 16%, var(--av-surface));
      border: 1px solid color-mix(in srgb, var(--av-accent) 42%, transparent);
      font-size: 11px;
      font-weight: 600;
      color: var(--av-ink);
      cursor: pointer;
    }
    .av-subj-chip.show { display: inline-flex; }
    .av-subj-chip:hover { filter: brightness(1.1); }
    .av-alloc-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
    .av-alloc-name { display: flex; align-items: center; gap: 7px; min-width: 0; font-weight: 600; color: var(--av-ink); }
    .av-alloc-name span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .av-dot { width: 7px; height: 7px; border-radius: 50%; flex: 0 0 auto; }
    .av-alloc-val { font-size: 11.5px; font-weight: 600; color: var(--av-ink2); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .av-alloc-pct { color: var(--av-ink3); margin-left: 5px; font-size: 10.5px; }
    .av-hair-track { height: 3px; border-radius: 99px; background: var(--av-border); overflow: hidden; }
    .av-hair-fill { height: 100%; border-radius: 99px; transition: width 0.35s cubic-bezier(0.16, 1, 0.3, 1); }

    /* Target & Streak Card */
    .av-stepper {
      display: inline-flex;
      align-items: center;
      background: rgba(19, 17, 24, 0.08);
      border-radius: 8px;
      padding: 2px 3px;
      gap: 4px;
    }
    .av-stepper button {
      width: 20px; height: 20px; border-radius: 6px;
      display: grid; place-items: center; font-size: 13px; font-weight: 700;
      color: var(--av-blush-ink);
    }
    .av-stepper button:hover { background: rgba(19, 17, 24, 0.14); }
    .av-stepper span { font-size: 11px; font-weight: 700; padding: 0 3px; font-variant-numeric: tabular-nums; }
    .av-streak-pill {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 2px 8px; border-radius: 99px;
      background: rgba(19, 17, 24, 0.10);
      font-size: 10.5px; font-weight: 700; color: var(--av-blush-ink);
      font-variant-numeric: tabular-nums;
    }
    .av-blush-sub { font-size: 11.5px; font-weight: 500; color: var(--av-blush-sub); margin-top: 3px; }
    .av-week-strip {
      margin-top: auto;
      padding-top: 10px;
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 7px;
      align-items: end;
      height: 106px;
    }
    .av-day-cap {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      gap: 5px;
      cursor: pointer;
    }
    .av-day-well {
      flex: 1;
      width: 100%;
      max-width: 26px;
      border-radius: 9px;
      background: rgba(19, 17, 24, 0.08);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      transition: transform 0.14s ease, box-shadow 0.14s ease;
    }
    .av-day-cap:hover .av-day-well { transform: translateY(-2px); box-shadow: 0 3px 8px rgba(19, 17, 24, 0.14); }
    .av-day-cap.is-selected .av-day-well { box-shadow: inset 0 0 0 1.5px #1965E0; }
    .av-day-fill { width: 100%; border-radius: 8px; background: rgba(19, 17, 24, 0.72); transition: height 0.34s cubic-bezier(0.16, 1, 0.3, 1); }
    .av-day-fill.met { background: #14161C; }
    .av-day-lbl { font-size: 9.5px; font-weight: 700; color: var(--av-blush-sub); line-height: 1; }
    .av-day-cap.is-today .av-day-lbl { color: #1965E0; }

    /* Bottom Left: Editorial Multi-Series Polyline Graph (US Electric Demand Style) */
    .av-ed-hd {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 6px;
      flex: 0 0 auto;
    }
    .av-ed-title {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--av-ink);
      line-height: 1.25;
    }
    .av-ed-span {
      font-family: var(--av-mono);
      font-size: 9.5px;
      color: var(--av-ink3);
      letter-spacing: 0.04em;
      text-transform: uppercase;
      margin-top: 2px;
    }
    .av-ed-right {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      justify-content: flex-end;
    }
    .av-ed-legend {
      display: flex;
      flex-direction: column;
      gap: 2.5px;
      font-family: var(--av-mono);
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--av-ink2);
    }
    .av-ed-leg-row { display: flex; align-items: center; gap: 6px; line-height: 1.2; }
    .av-ed-sq { width: 7px; height: 7px; border-radius: 1px; flex: 0 0 auto; }

    .av-ed-stage {
      flex: 1 1 auto;
      min-height: 155px;
      position: relative;
      display: flex;
      flex-direction: column;
    }
    .av-ed-svg {
      width: 100%;
      height: 100%;
      flex: 1 1 auto;
      display: block;
      cursor: crosshair;
      overflow: visible;
    }
    .av-ed-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 6px;
      font-family: var(--av-mono);
      font-size: 9.5px;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--av-ink3);
      flex: 0 0 auto;
    }
    .av-ed-scrub-val {
      color: var(--av-ink);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }

    /* Apps list inside Flow card */
    .av-apps-list {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      gap: 9px;
      overflow-y: auto;
      padding-right: 4px;
      margin-top: 6px;
    }
    .av-app-row { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
    .av-app-bar-wrap { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .av-app-name { font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    /* Bottom Right: Monochrome Consistency Heatmap + Streak Badge + Secondary Ledger */
    .av-streak-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 99px;
      background: color-mix(in srgb, var(--av-surface2) 85%, transparent);
      border: 1px solid var(--av-border2);
      font-size: 11px;
      font-weight: 700;
      color: var(--av-ink);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .av-streak-badge.hot {
      background: rgba(184, 230, 54, 0.11);
      border-color: rgba(184, 230, 54, 0.34);
      color: #E4F9A6;
    }
    :root:not([data-theme="dark"]) .av-streak-badge.hot {
      background: rgba(101, 163, 13, 0.12);
      border-color: rgba(101, 163, 13, 0.32);
      color: #3F6212;
    }
    .av-streak-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--av-ink3);
      flex: 0 0 auto;
    }
    .av-streak-badge.hot .av-streak-dot {
      background: var(--av-lime);
      box-shadow: 0 0 8px var(--av-lime);
      animation: avPulse 2.2s ease-in-out infinite;
    }
    @keyframes avPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.55; transform: scale(0.82); }
    }
    .av-streak-sep { opacity: 0.35; font-weight: 500; }

    .av-hm-right {
      display: flex;
      align-items: center;
      gap: 7px;
      flex: 0 0 auto;
      flex-wrap: wrap;
      justify-content: flex-end;
    }

    .av-hm-wrap {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 0;
      gap: 10px;
      padding-top: 2px;
    }
    .av-hm-grid-box {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-height: 0;
      overflow: hidden;
      padding: 2px 0;
    }
    .av-hm-months {
      display: grid;
      gap: 4px;
      padding-left: 28px;
      margin: 0 0 6px;
      width: 100%;
      font-family: var(--av-mono);
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: var(--av-ink3);
      line-height: 1;
    }
    .av-hm-body {
      display: flex;
      gap: 6px;
      align-items: stretch;
      width: 100%;
      margin: 0;
    }
    .av-hm-days {
      display: grid;
      grid-template-rows: repeat(7, minmax(0, 1fr));
      gap: 3.5px;
      font-family: var(--av-mono);
      font-size: 9px;
      font-weight: 500;
      color: var(--av-ink3);
      width: 22px;
      align-items: center;
    }
    .av-hm-days span.hl { color: var(--av-ink); font-weight: 700; }
    .av-hm-cols {
      display: grid;
      gap: 3.5px;
      flex: 1 1 auto;
      align-items: start;
    }
    .av-hm-col {
      display: grid;
      grid-template-rows: repeat(7, auto);
      gap: 3.5px;
    }
    .av-hm-cell {
      width: 100%;
      aspect-ratio: 1 / 1;
      border-radius: 3px;
      background: #1A1B1E;
      border: 1px solid rgba(255, 255, 255, 0.045);
      cursor: pointer;
      transition: transform 0.14s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.14s ease, opacity 0.16s ease, box-shadow 0.16s ease;
    }
    :root:not([data-theme="dark"]) .av-hm-cell {
      background: #ECEEF2;
      border-color: rgba(0, 0, 0, 0.05);
    }
    .av-hm-cell.lv1 { background: #2E3138; border-color: rgba(255, 255, 255, 0.06); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05); }
    .av-hm-cell.lv2 { background: #565C68; border-color: rgba(255, 255, 255, 0.08); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10); }
    .av-hm-cell.lv3 { background: #9CA3B0; border-color: rgba(255, 255, 255, 0.14); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.20); }
    .av-hm-cell.lv4 { background: #FFFFFF; border-color: #FFFFFF; box-shadow: 0 0 10px rgba(255, 255, 255, 0.24); }

    :root:not([data-theme="dark"]) .av-hm-cell.lv1 { background: #CBD5E1; box-shadow: none; }
    :root:not([data-theme="dark"]) .av-hm-cell.lv2 { background: #94A3B8; box-shadow: none; }
    :root:not([data-theme="dark"]) .av-hm-cell.lv3 { background: #475569; box-shadow: none; }
    :root:not([data-theme="dark"]) .av-hm-cell.lv4 { background: #0F172A; border-color: #0F172A; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.22); }

    .av-hm-cell.dim { opacity: 0.16; }
    .av-hm-cell:hover:not(.future) {
      transform: scale(1.26);
      border-color: var(--av-lime);
      box-shadow: 0 0 0 1px var(--av-lime), 0 4px 12px rgba(0, 0, 0, 0.45);
      z-index: 3;
      opacity: 1;
    }
    .av-hm-cell.sel {
      border-color: var(--av-cyan);
      box-shadow: 0 0 0 1.5px var(--av-cyan);
    }
    .av-hm-cell.future { opacity: 0.20; cursor: default; pointer-events: none; }

    .av-hm-meta-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 11px;
      color: var(--av-ink3);
      flex-wrap: wrap;
    }
    .av-hm-summary { font-variant-numeric: tabular-nums; }
    .av-hm-summary strong { color: var(--av-ink); font-weight: 650; }
    .av-hm-legend {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-family: var(--av-mono);
      font-size: 9.5px;
      font-variant-numeric: tabular-nums;
    }
    .av-hm-legend i {
      width: 10px;
      height: 10px;
      border-radius: 2.5px;
      display: inline-block;
      cursor: pointer;
      transition: transform 0.12s ease;
    }
    .av-hm-legend i:hover { transform: scale(1.25); }
    .av-hm-readout {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 7px 11px;
      border-radius: 10px;
      background: color-mix(in srgb, var(--av-surface2) 55%, transparent);
      border: 1px solid var(--av-border);
      font-size: 11px;
      color: var(--av-ink2);
      font-variant-numeric: tabular-nums;
      min-height: 31px;
      margin-top: 7px;
    }
    .av-hm-readout strong { color: var(--av-ink); font-weight: 700; }
    .av-hm-readout-sub {
      color: var(--av-ink3);
      font-family: var(--av-mono);
      font-size: 10px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Secondary Log View */
    .av-audit-stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 9px;
      flex: 0 0 auto;
    }
    .av-stat-box {
      padding: 7px 10px;
      border-radius: 10px;
      background: color-mix(in srgb, var(--av-surface2) 56%, transparent);
      border: 1px solid var(--av-border);
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .av-stat-k { font-size: 9.5px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--av-ink3); }
    .av-stat-v { font-size: 13.5px; font-weight: 700; color: var(--av-ink); font-variant-numeric: tabular-nums; }
    .av-ledger {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-right: 3px;
    }
    .av-ledger::-webkit-scrollbar { width: 4px; }
    .av-ledger::-webkit-scrollbar-thumb { background: var(--av-border2); border-radius: 99px; }
    .av-log-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6.5px 9px;
      border-radius: 10px;
      background: color-mix(in srgb, var(--av-surface2) 48%, transparent);
      border: 1px solid var(--av-border);
    }
    .av-log-main { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1; }
    .av-log-dot { width: 6px; height: 6px; border-radius: 50%; flex: 0 0 auto; }
    .av-log-dot.ok { background: #10B981; }
    .av-log-dot.part { background: #F59E0B; }
    .av-log-txt { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .av-log-title { font-size: 11.5px; font-weight: 600; color: var(--av-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .av-log-meta { font-size: 10px; color: var(--av-ink3); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .av-log-right { display: flex; align-items: center; gap: 6px; flex: 0 0 auto; }
    .av-log-dur { font-size: 11px; font-weight: 700; color: var(--av-ink2); font-variant-numeric: tabular-nums; }
    .av-rate-grp {
      display: inline-flex;
      background: var(--av-surface);
      border: 1px solid var(--av-border);
      border-radius: 7px;
      padding: 1px;
      gap: 1px;
    }
    .av-rate-btn {
      padding: 2px 5px;
      border-radius: 5px;
      font-size: 9.5px;
      font-weight: 600;
      color: var(--av-ink3);
    }
    .av-rate-btn:hover { color: var(--av-ink); }
    .av-rate-btn.on-deep { background: rgba(16, 185, 129, 0.22); color: #34D399; }
    .av-rate-btn.on-good { background: rgba(59, 130, 246, 0.22); color: #60A5FA; }
    .av-rate-btn.on-distracted { background: rgba(245, 158, 11, 0.22); color: #FBBF24; }

    /* Summary Mode (Beginner-Friendly 5-Second Overview) + Hybrid Timeline Agenda */
    .av-summary-wrap {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: 11px;
    }
    .av-brief {
      background: linear-gradient(180deg, color-mix(in srgb, var(--av-surface2) 55%, var(--av-surface)), var(--av-surface));
      border: 1px solid var(--av-border);
      border-radius: var(--av-radius);
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .av-brief-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .av-brief-eyebrow {
      font-family: var(--av-mono);
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--av-ink3);
    }
    .av-brief-acts { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .av-brief-headline {
      font-size: 16.5px;
      font-weight: 700;
      letter-spacing: -0.025em;
      line-height: 1.32;
      color: var(--av-ink);
    }
    .av-brief-bullets {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .av-brief-bullets li {
      font-size: 12px;
      line-height: 1.45;
      color: var(--av-ink2);
      padding-left: 12px;
      position: relative;
    }
    .av-brief-bullets li::before {
      content: "";
      position: absolute;
      left: 0;
      top: 7px;
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--av-accent);
    }
    .av-brief-stats {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
      margin-top: 2px;
    }
    @media (max-width: 780px) {
      .av-brief-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .av-sum-grid {
      display: grid;
      grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.25fr);
      gap: 11px;
      flex: 1 1 240px;
      min-height: 230px;
    }
    @media (max-width: 900px) {
      .av-sum-grid { grid-template-columns: 1fr; }
    }
    .av-sum-foot {
      margin-top: auto;
      padding-top: 8px;
      border-top: 1px solid var(--av-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .av-link-btn {
      font-size: 11px;
      font-weight: 600;
      color: var(--av-accent);
      cursor: pointer;
    }
    .av-link-btn:hover { text-decoration: underline; }

    /* Day Timeline + Session Log Filter Pills */
    .av-tl-wrap {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 8px;
      padding: 2px 0 0;
      min-height: 0;
    }
    .av-tl-track {
      position: relative;
      height: 38px;
      border-radius: 9px;
      background: color-mix(in srgb, var(--av-surface2) 72%, transparent);
      border: 1px solid var(--av-border);
      overflow: hidden;
      flex: 0 0 auto;
    }
    .av-tl-agenda {
      flex: 1 1 auto;
      min-height: 0;
      max-height: 155px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding-top: 4px;
      border-top: 1px solid var(--av-border);
    }
    .av-tl-agenda::-webkit-scrollbar { width: 4px; }
    .av-tl-agenda::-webkit-scrollbar-thumb { background: var(--av-border2); border-radius: 99px; }
    .av-tl-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 4px 7px;
      border-radius: 7px;
      background: color-mix(in srgb, var(--av-surface2) 45%, transparent);
      font-size: 11px;
      cursor: pointer;
      transition: background 0.12s ease;
    }
    .av-tl-row:hover { background: var(--av-surface2); }
    .av-tl-row-l { display: flex; align-items: center; gap: 7px; min-width: 0; }
    .av-tl-time {
      font-family: var(--av-mono);
      font-size: 10px;
      color: var(--av-ink3);
      flex: 0 0 auto;
      font-variant-numeric: tabular-nums;
    }
    .av-tl-dot { width: 6px; height: 6px; border-radius: 50%; flex: 0 0 auto; background: #9CA3B0; }
    .av-tl-dot.r-deep { background: #34D399; }
    .av-tl-dot.r-good { background: #60A5FA; }
    .av-tl-dot.r-distracted { background: #F59E0B; }
    .av-tl-name { color: var(--av-ink); font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .av-tl-row-r { display: flex; align-items: center; gap: 6px; flex: 0 0 auto; font-size: 10.5px; color: var(--av-ink2); font-variant-numeric: tabular-nums; }
    .av-tl-tickline {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 1px;
      background: var(--av-border);
      pointer-events: none;
    }
    .av-tl-block {
      position: absolute;
      top: 8px;
      bottom: 8px;
      border-radius: 6px;
      background: #9CA3B0;
      border: 1px solid rgba(255,255,255,0.16);
      cursor: pointer;
      transition: transform 0.14s ease, filter 0.14s ease, box-shadow 0.14s ease;
    }
    .av-tl-block.r-deep { background: #34D399; border-color: rgba(52,211,153,0.7); }
    .av-tl-block.r-good { background: #60A5FA; border-color: rgba(96,165,250,0.7); }
    .av-tl-block.r-distracted { background: #F59E0B; border-color: rgba(245,158,11,0.7); }
    .av-tl-block.is-part {
      background: repeating-linear-gradient(135deg, rgba(156,163,176,0.28) 0 4px, rgba(156,163,176,0.08) 4px 8px);
      border-style: dashed;
    }
    .av-tl-block:hover {
      transform: translateY(-2px);
      filter: brightness(1.14);
      box-shadow: 0 4px 12px rgba(0,0,0,0.45);
      z-index: 4;
    }
    .av-tl-axis {
      position: relative;
      height: 14px;
      font-family: var(--av-mono);
      font-size: 9.5px;
      color: var(--av-ink3);
    }
    .av-tl-axis span {
      position: absolute;
      transform: translateX(-50%);
      white-space: nowrap;
    }
    .av-tl-axis span:first-child { transform: translateX(0); }
    .av-tl-axis span:last-child { transform: translateX(-100%); }
    .av-tl-legend {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      font-size: 10px;
      color: var(--av-ink3);
    }
    .av-tl-legend i {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 2px;
      margin-right: 4px;
      vertical-align: -1px;
    }
    .av-log-filters {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
      margin-bottom: 6px;
    }
    .av-lf-btn {
      padding: 3px 8px;
      border-radius: 99px;
      font-size: 10px;
      font-weight: 600;
      color: var(--av-ink3);
      background: var(--av-surface2);
      border: 1px solid var(--av-border);
      transition: all 0.12s ease;
    }
    .av-lf-btn:hover { color: var(--av-ink); border-color: var(--av-border2); }
    .av-lf-btn.on { color: var(--av-ink); border-color: var(--av-accent); background: rgba(59,130,246,0.16); }
    .av-log-more {
      margin-top: 6px;
      padding: 6px 10px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 600;
      color: var(--av-ink2);
      background: var(--av-surface2);
      border: 1px solid var(--av-border);
      text-align: center;
    }
    .av-log-more:hover { color: var(--av-ink); border-color: var(--av-border2); }

    /* Empty + Tooltip + Modal */
    .av-empty {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 5px;
      padding: 12px;
      color: var(--av-ink3);
      font-size: 11.5px;
    }
    .av-empty strong { color: var(--av-ink2); font-weight: 600; font-size: 12px; }

    .av-tip {
      position: fixed;
      z-index: 9999;
      pointer-events: none;
      padding: 6px 10px;
      border-radius: 9px;
      background: #111216;
      color: #F4F4F1;
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.42);
      font-size: 11px;
      font-weight: 600;
      line-height: 1.35;
      white-space: nowrap;
      opacity: 0;
      transform: translateY(3px);
      transition: opacity 0.1s ease, transform 0.1s ease;
    }
    .av-tip.show { opacity: 1; transform: translateY(0); }
    .av-tip small { display: block; font-size: 10px; font-weight: 500; color: #9C9CA4; }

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
      border-radius: 16px;
      background: var(--av-surface);
      border: 1px solid var(--av-border2);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      color: var(--av-ink);
    }
    .av-modal h3 { font-size: 14px; font-weight: 700; letter-spacing: -0.02em; }
    .av-modal p { font-size: 12px; color: var(--av-ink2); line-height: 1.45; }
    .av-modal-acts { display: flex; justify-content: flex-end; gap: 8px; margin-top: 6px; }
    .av-btn-sec {
      padding: 7px 13px; border-radius: 9px; font-size: 12px; font-weight: 600;
      background: var(--av-surface2); color: var(--av-ink); border: 1px solid var(--av-border);
    }
    .av-btn-danger {
      padding: 7px 13px; border-radius: 9px; font-size: 12px; font-weight: 600;
      background: #E5484D; color: #FFFFFF;
    }
  `;

  const PALETTE = ["#3B82F6", "#8B5CF6", "#10B981", "#F59E0B", "#EC4899", "#06B6D4"];
  const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const DAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DAYS_MON = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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
    if (h === 0) return "0h";
    if (h < 1) return `${Math.round((sec || 0) / 60)}m`;
    return `${h >= 10 ? h.toFixed(0) : h.toFixed(1)}h`;
  }
  function fmtTimeRange(tsStart, tsEnd) {
    if (!tsStart) return "";
    const a = new Date(tsStart);
    const b = tsEnd ? new Date(tsEnd) : a;
    return `${pad2(a.getHours())}:${pad2(a.getMinutes())}–${pad2(b.getHours())}:${pad2(b.getMinutes())}`;
  }
  function fmtHourShort(h) {
    if (h === 0) return "12a";
    if (h < 12) return `${h}a`;
    if (h === 12) return "12p";
    return `${h - 12}p`;
  }
  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
  }

  function mergeHistoryBuckets(dst, src) {
    if (!src) return;
    dst.sec += src.sec || 0;
    dst.sessions += src.sessions || 0;
    for (const [k, v] of Object.entries(src.hourly || {})) dst.hourly[k] = (dst.hourly[k] || 0) + v;
    for (const [k, v] of Object.entries(src.tasks || {})) dst.tasks[k] = (dst.tasks[k] || 0) + v;
    for (const [k, v] of Object.entries(src.items || {})) dst.items[k] = (dst.items[k] || 0) + v;
    for (const [k, v] of Object.entries(src.modes || {})) dst.modes[k] = (dst.modes[k] || 0) + v;
  }

  function buildSampleData() {
    const today = startOfDay(new Date());
    const history = {};
    const wsHistories = {
      "sample-core": {},
      "sample-eng": {},
      "sample-write": {}
    };
    const wsTotals = { "sample-core": 0, "sample-eng": 0, "sample-write": 0 };
    const sessionLogs = [];
    const appUsage = {};
    const catalog = [
      { ws: "sample-core", wsName: "Core Work", subj: "Product Strategy", task: "Q1 Roadmap & Spec Review", app: "Notion" },
      { ws: "sample-core", wsName: "Core Work", subj: "Problem Solving", task: "Algorithm & Proof Practice", app: "Obsidian" },
      { ws: "sample-core", wsName: "Core Work", subj: "Product Strategy", task: "Client Feedback Synthesis", app: "Notion" },
      { ws: "sample-eng", wsName: "Engineering", subj: "Systems", task: "Async Scheduler Refactor", app: "VS Code" },
      { ws: "sample-eng", wsName: "Engineering", subj: "Open Source", task: "Dailo Core & Test Suite", app: "VS Code" },
      { ws: "sample-eng", wsName: "Engineering", subj: "Systems", task: "CLI Digest Pipeline", app: "Terminal" },
      { ws: "sample-write", wsName: "Writing & Research", subj: "Documentation", task: "Architecture Notes & RFC", app: "Obsidian" },
      { ws: "sample-write", wsName: "Writing & Research", subj: "Design", task: "Editorial Grid Systems", app: "Figma" }
    ];
    const hourSlots = [8, 9, 11, 14, 15, 17, 19, 21];
    let logSeq = 1;

    // 310 days (~10 months) so All Time, 30D, 7D, Today, and 22-week Heatmap are fully populated
    for (let offset = 310; offset >= 0; offset--) {
      const d = addDays(today, -offset);
      const dk = dayKey(d);
      const seed = (offset * 37 + d.getDate() * 17 + (d.getMonth() + 1) * 11) % 100;

      // Preserve continuous 12-day streak up to today; realistic rest days earlier
      if (offset > 11 && (seed < 20 || (d.getDay() === 0 && seed < 45))) continue;

      let blocks;
      if (offset === 0) blocks = 6;
      else if (offset <= 13) blocks = 2 + (seed % 6); // mix of light, medium, and 4h+ goal days
      else blocks = 1 + (seed % 7);

      const rec = { sec: 0, sessions: 0, hourly: {}, tasks: {}, items: {}, modes: { pomodoro: 0, stopwatch: 0, countdown: 0 } };
      const dayApps = {};

      for (let b = 0; b < blocks; b++) {
        const pick = catalog[(offset + b * 3) % catalog.length];
        const mins = offset === 0 ? [45, 50, 35, 40, 25, 30][b] : [25, 30, 40, 45, 50][(b + seed) % 5];
        const sec = mins * 60;
        const hr = hourSlots[b % hourSlots.length];
        const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hr, (b * 13) % 50).getTime();
        const end = start + sec * 1000;
        const completed = !(offset === 0 && b === 4) && ((offset + b) % 9 !== 0);
        const ratings = ["deep", "deep", "good", "good", "distracted"];
        const rating = ratings[(offset + b) % ratings.length];
        const mode = b % 4 === 2 ? "stopwatch" : b % 5 === 4 ? "countdown" : "pomodoro";

        // Global bucket
        rec.sec += sec;
        if (completed) rec.sessions += 1;
        rec.hourly[hr] = (rec.hourly[hr] || 0) + sec;
        rec.tasks[pick.subj] = (rec.tasks[pick.subj] || 0) + sec;
        rec.items[pick.task] = (rec.items[pick.task] || 0) + sec;
        rec.modes[mode] = (rec.modes[mode] || 0) + sec;

        // Per-workspace bucket
        const wh = wsHistories[pick.ws];
        if (!wh[dk]) wh[dk] = { sec: 0, sessions: 0, hourly: {}, tasks: {}, items: {}, modes: { pomodoro: 0, stopwatch: 0, countdown: 0 } };
        const wRec = wh[dk];
        wRec.sec += sec;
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
            dayKey: dk,
            tsStart: start,
            tsEnd: end,
            durSec: sec,
            mode,
            sessionId: pick.ws,
            sessionName: pick.wsName,
            subject: pick.subj,
            taskTitle: pick.task,
            completed,
            rating
          });
        }
      }
      history[dk] = rec;
      appUsage[dk] = dayApps;
    }

    return {
      theme: "dark",
      goal: 4,
      activeSession: "sample-core",
      sessions: [
        { id: "sample-core", name: "Core Work", tag: "Focus", history: wsHistories["sample-core"], pomos: Math.round(wsTotals["sample-core"] / 1800), focusSec: wsTotals["sample-core"] },
        { id: "sample-eng", name: "Engineering", tag: "Build", history: wsHistories["sample-eng"], pomos: Math.round(wsTotals["sample-eng"] / 1800), focusSec: wsTotals["sample-eng"] },
        { id: "sample-write", name: "Writing & Research", tag: "Notes", history: wsHistories["sample-write"], pomos: Math.round(wsTotals["sample-write"] / 1800), focusSec: wsTotals["sample-write"] }
      ],
      history,
      sessionLogs,
      appUsage,
      streakData: { streak: 12, bestStreak: 26, graceActive: false }
    };
  }

  function injectStyles() {
    if (document.getElementById("dailo-av-styles")) return;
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
      try { if (localStorage.getItem("dailo.avDepth") === "deep") depthMode = "deep"; } catch (_) { }
      let range = "today"; // "today" | "week" | "month" | "all"
      let anchorDate = startOfDay(new Date());
      let sessionFilter = "active"; // "active" | "all" | <sessionId>
      let subjectFilter = null; // null | <subjectName>
      let heroMode = "bars"; // "bars" | "compare"
      let allocMode = "subjects"; // "subjects" | "tasks" | "modes"
      let flowMode = "trajectory"; // "trajectory" | "timeline" | "hourly" | "apps"
      let auditMode = "heatmap"; // "heatmap" | "ledger"
      let hmWeeksMode = "auto"; // "auto" | "12" | "22"
      let logFilter = "all"; // "all" | "deep" | "good" | "distracted" | "partial"
      let logLimit = 40;
      let lastRenderKey = "";
      let lastFlowRenderer = null;

      container.innerHTML = `
        <div class="av-root">
          <div class="av-ctrl">
            <div class="av-ctrl-left">
              <div class="av-seg" id="avDepthSeg" title="Switch between quick executive Summary and full Deep Dive charts">
                <button data-depth="summary" class="${depthMode === "summary" ? "active" : ""}">Summary</button>
                <button data-depth="deep" class="${depthMode === "deep" ? "active" : ""}">Deep Dive</button>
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
              <button class="av-pill-btn" data-act="export" title="Export analytics CSV">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
                  <path d="M12 4v11m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>
                </svg>
                Export CSV
              </button>
              <button class="av-pill-btn" data-act="sample" id="avSampleBtn" title="Preview sample metrics">Sample</button>
              <button class="av-pill-btn danger" data-act="reset" title="Reset analytics data">Reset</button>
            </div>
          </div>

          <div class="av-summary-wrap" id="avSummaryWrap" style="display:none;">
            <section class="av-brief" id="avBriefCard"></section>
            <div class="av-sum-grid">
              <section class="av-card av-blush" id="avSumTargetCard"></section>
              <section class="av-card" id="avSumMixCard"></section>
            </div>
          </div>

          <div class="av-bento" id="avBentoWrap">
            <div class="av-tier1">
              <section class="av-card av-ice" id="avHeroCard"></section>
              <section class="av-card" id="avAllocCard"></section>
              <section class="av-card av-blush" id="avTargetCard"></section>
            </div>
            <div class="av-tier2">
              <section class="av-card av-editorial" id="avFlowCard"></section>
              <section class="av-card av-editorial" id="avAuditCard"></section>
            </div>
          </div>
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
      `;

      const rootEl = container.querySelector(".av-root");
      const tipEl = container.querySelector("#avTip");
      const confirmBg = container.querySelector("#avConfirmBg");
      const datePick = container.querySelector("#avDatePick");
      const dateTxt = container.querySelector("#avDateTxt");
      const subjChip = container.querySelector("#avSubjChip");
      const subjChipTxt = container.querySelector("#avSubjChipTxt");
      const sessionSel = container.querySelector("#avSessionSel");
      const sampleBtn = container.querySelector("#avSampleBtn");

      const heroCard = container.querySelector("#avHeroCard");
      const allocCard = container.querySelector("#avAllocCard");
      const targetCard = container.querySelector("#avTargetCard");
      const flowCard = container.querySelector("#avFlowCard");
      const auditCard = container.querySelector("#avAuditCard");
      const summaryWrap = container.querySelector("#avSummaryWrap");
      const bentoWrap = container.querySelector("#avBentoWrap");
      const briefCard = container.querySelector("#avBriefCard");
      const sumTargetCard = container.querySelector("#avSumTargetCard");
      const sumMixCard = container.querySelector("#avSumMixCard");

      // Redraw editorial SVG 1:1 on resize so lines and square nodes never stretch
      if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(() => {
          if (typeof lastFlowRenderer === "function") lastFlowRenderer();
        });
        ro.observe(flowCard);
      }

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
          out[dk] = {
            sec: sSec,
            sessions: Math.max(1, Math.round((rec.sessions || 1) * scale)),
            tasks: { [subj]: sSec },
            items: logsByDayItems[dk] || {},
            hourly,
            modes
          };
        }
        return out;
      }

      function computeCalibrationForState(st, dates) {
        let count = 0, totalEst = 0, totalAct = 0;
        const dateSet = dates ? new Set(dates.map(dayKey)) : null;
        const loggedTaskNames = dateSet ? new Set(
          getFilteredLogs(st)
            .filter(l => l && dateSet.has(l.dayKey) && l.taskTitle)
            .map(l => `${l.subject || ""}|${l.taskTitle}`)
        ) : null;

        const addList = (list, subjName) => {
          if (subjectFilter && subjName !== subjectFilter) return;
          for (const it of (Array.isArray(list) ? list : [])) {
            if (!it || !(it.estSec > 0) || !(it.focusSec >= 60)) continue;
            if (loggedTaskNames && loggedTaskNames.size > 0 && !loggedTaskNames.has(`${subjName || ""}|${it.t}`)) continue;
            count++;
            totalEst += it.estSec;
            totalAct += it.focusSec;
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
        return {
          count,
          ratio: Math.round((totalAct / totalEst) * 100) / 100,
          avgEstMin: Math.round(totalEst / count / 60),
          avgActMin: Math.round(totalAct / count / 60)
        };
      }

      function resolveTargetDailyPace(st, hist) {
        const ms = st.milestoneSummary;
        if (Array.isArray(st.milestones) && st.milestones.length) {
          if (ms && Array.isArray(ms.active) && ms.active.length) {
            return { daysLeft: ms.nearest ? ms.nearest.daysLeft : 0, reqDaily: ms.combinedReqDaily || 0, label: ms.nearest ? ms.nearest.title : "Milestones" };
          }
          return null;
        }
        return computeExamSummary(st, hist);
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
        const doneH = doneSec / 3600;
        const remH = Math.max(0, targetH - doneH);
        const reqDaily = daysLeft > 0 ? remH / daysLeft : remH;
        return { daysLeft, targetH, doneH, remH, reqDaily, label: st.examLabel || "Deadline" };
      }

      function getPeriodDates() {
        const today = startOfDay(new Date());
        const end = anchorDate > today ? today : anchorDate;
        if (range === "today") return [end];
        if (range === "week") {
          const arr = [];
          for (let i = 6; i >= 0; i--) arr.push(addDays(end, -i));
          return arr;
        }
        if (range === "month") {
          const arr = [];
          for (let i = 29; i >= 0; i--) arr.push(addDays(end, -i));
          return arr;
        }
        return null;
      }

      function aggregatePeriod(hist, dates) {
        const agg = { sec: 0, sessions: 0, hourly: {}, tasks: {}, items: {}, modes: {}, days: [], activeDays: 0 };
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

        container.querySelectorAll("#avDepthSeg button").forEach(b => {
          b.classList.toggle("active", b.dataset.depth === depthMode);
        });
        container.querySelectorAll("#avRangeSeg button").forEach(b => {
          b.classList.toggle("active", b.dataset.range === range);
        });

        datePick.value = isoInputVal(anchorDate);
        datePick.max = isoInputVal(today);

        const label = range === "all"
          ? "All Time"
          : range === "week"
            ? (isAtToday ? "Last 7 Days" : `7d · ${MONTHS_SHORT[anchorDate.getMonth()]} ${anchorDate.getDate()}`)
            : range === "month"
              ? (isAtToday ? "Last 30 Days" : `30d · ${MONTHS_SHORT[anchorDate.getMonth()]} ${anchorDate.getDate()}`)
              : (isAtToday ? "Today" : `${DAYS_SHORT[anchorDate.getDay()]}, ${MONTHS_SHORT[anchorDate.getMonth()]} ${anchorDate.getDate()}`);
        dateTxt.textContent = label;
        subjChip.classList.toggle("show", !!subjectFilter);
        if (subjectFilter) subjChipTxt.textContent = `Subject: ${subjectFilter}`;
        sampleBtn.classList.toggle("active", sampleMode);
        sampleBtn.textContent = sampleMode ? "Exit Sample" : "Sample";

        const sessions = Array.isArray(st.sessions) ? st.sessions : [];
        const activeSess = sessions.find(s => s.id === st.activeSession);
        const opts = [
          `<option value="active">Active: ${esc(activeSess ? activeSess.name : "Default")}</option>`,
          `<option value="all">All Workspaces</option>`,
          ...sessions.filter(s => s.id !== st.activeSession).map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`)
        ];
        sessionSel.innerHTML = opts.join("");
        if ([...sessionSel.options].some(o => o.value === sessionFilter)) sessionSel.value = sessionFilter;
        else { sessionFilter = "active"; sessionSel.value = "active"; }

        if (onPeriodText) {
          const wsName = sessionFilter === "all" ? "All Workspaces" : (sessions.find(s => s.id === (sessionFilter === "active" ? st.activeSession : sessionFilter))?.name || "Focus");
          onPeriodText(`· ${label} · ${wsName}${sampleMode ? " (Sample)" : ""}`);
        }
      }

      function renderHero(agg, prevAgg, dates) {
        const total = agg.sec;
        const dayCount = range === "all" ? Math.max(1, agg.activeDays || 1) : (dates ? dates.length : 1);
        const avgDay = total / dayCount;
        const prevTotal = prevAgg ? prevAgg.sec : 0;

        let deltaBadge = "";
        if (prevAgg && prevTotal > 0) {
          const pct = Math.round(((total - prevTotal) / prevTotal) * 100);
          deltaBadge = `<span class="av-delta ${pct >= 0 ? "up" : "down"}">${pct >= 0 ? "+" : ""}${pct}% vs prev</span>`;
        } else if (total > 0 && range !== "all") {
          deltaBadge = `<span class="av-delta">Baseline</span>`;
        }

        let peakText = "";
        if (agg.days.length) {
          const peak = agg.days.reduce((best, cur) => (cur.sec > best.sec ? cur : best), agg.days[0]);
          if (peak && peak.sec > 0) {
            peakText = range === "today" ? `${agg.sessions} blocks` : `Peak: ${MONTHS_SHORT[peak.date.getMonth()]} ${peak.date.getDate()} (${fmtDur(peak.sec)})`;
          }
        }
        const subParts = [
          range === "today" ? `${agg.sessions} sessions` : `Avg ${fmtDur(avgDay)}/day`,
          peakText
        ].filter(Boolean);

        let barsHtml = "";
        if (heroMode === "bars") {
          let columns = [];
          if (range === "today") {
            for (let b = 0; b < 12; b++) {
              const h1 = b * 2;
              const h2 = h1 + 1;
              const sec = (agg.hourly[h1] || 0) + (agg.hourly[h2] || 0);
              columns.push({
                label: b % 2 === 0 ? fmtHourShort(h1) : "",
                tipMain: `${pad2(h1)}:00–${pad2(h1 + 2)}:00 · ${fmtDur(sec)}`,
                tipSub: sec > 0 ? "2-hour focus block" : "No focus recorded",
                sec,
                dayClick: null,
                isCur: new Date().getHours() === h1 || new Date().getHours() === h2
              });
            }
          } else if (range === "week" && dates) {
            const todayKey = dayKey(startOfDay(new Date()));
            columns = dates.map(d => {
              const dk = dayKey(d);
              const entry = agg.days.find(x => x.key === dk);
              const sec = entry ? entry.sec : 0;
              return {
                label: DAYS_SHORT[d.getDay()].slice(0, 3),
                tipMain: `${DAYS_SHORT[d.getDay()]}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()} · ${fmtDur(sec)}`,
                tipSub: `${entry?.sessions || 0} sessions · Click to inspect`,
                sec,
                dayClick: dk,
                isCur: dk === todayKey
              };
            });
          } else if (range === "month" && dates) {
            for (let i = 0; i < dates.length; i += 2) {
              const d1 = dates[i];
              const d2 = dates[i + 1];
              const e1 = agg.days.find(x => x.key === dayKey(d1));
              const e2 = d2 ? agg.days.find(x => x.key === dayKey(d2)) : null;
              const sec = (e1?.sec || 0) + (e2?.sec || 0);
              columns.push({
                label: i % 6 === 0 ? `${MONTHS_SHORT[d1.getMonth()]} ${d1.getDate()}` : "",
                tipMain: `${MONTHS_SHORT[d1.getMonth()]} ${d1.getDate()}${d2 ? `–${d2.getDate()}` : ""} · ${fmtDur(sec)}`,
                tipSub: `${(e1?.sessions || 0) + (e2?.sessions || 0)} sessions · Click to inspect`,
                sec,
                dayClick: dayKey(d2 || d1),
                isCur: i >= dates.length - 2
              });
            }
          } else {
            const now = startOfDay(new Date());
            for (let m = 9; m >= 0; m--) {
              const md = new Date(now.getFullYear(), now.getMonth() - m, 1);
              let sec = 0, sess = 0;
              for (const x of agg.days) {
                if (x.date.getFullYear() === md.getFullYear() && x.date.getMonth() === md.getMonth()) {
                  sec += x.sec;
                  sess += x.sessions;
                }
              }
              columns.push({
                label: MONTHS_SHORT[md.getMonth()],
                tipMain: `${MONTHS_SHORT[md.getMonth()]} ${md.getFullYear()} · ${fmtDur(sec)}`,
                tipSub: `${sess} sessions`,
                sec,
                dayClick: null,
                isCur: m === 0
              });
            }
          }

          const maxBar = Math.max(1, ...columns.map(c => c.sec));
          barsHtml = `<div class="av-pillbars">` + columns.map(c => {
            const hPct = c.sec > 0 ? Math.max(14, Math.round((c.sec / maxBar) * 100)) : 8;
            return `
              <div class="av-pbar-col${c.isCur ? " is-cur" : ""}" data-tip-main="${esc(c.tipMain)}" data-tip-sub="${esc(c.tipSub)}" data-jump="${esc(c.dayClick || "")}">
                <div class="av-pbar-track">
                  <div class="av-pbar-fill${c.sec > 0 ? " has" : ""}${c.isCur && c.sec > 0 ? " active" : ""}" style="height:${hPct}%"></div>
                </div>
                <span class="av-pbar-lbl">${esc(c.label)}</span>
              </div>`;
          }).join("") + `</div>`;
        } else {
          const maxCmp = Math.max(1, total, prevTotal);
          const curW = Math.max(total > 0 ? 12 : 4, Math.round((total / maxCmp) * 100));
          const prevW = Math.max(prevTotal > 0 ? 12 : 4, Math.round((prevTotal / maxCmp) * 100));
          const curLbl = range === "all" ? "Total recorded" : "Current period";
          const prevLbl = range === "all" ? "Active days avg" : "Previous period";
          const cmpPrevVal = range === "all" ? fmtDur(avgDay) : fmtDur(prevTotal);
          const cmpPrevW = range === "all" ? Math.max(avgDay > 0 ? 14 : 4, Math.round((avgDay / maxCmp) * 100)) : prevW;
          barsHtml = `
            <div class="av-cmp-wrap">
              <div class="av-cmp-item">
                <div class="av-cmp-meta"><span>${prevLbl}</span><span class="av-cmp-val">${cmpPrevVal}</span></div>
                <div class="av-cmp-bar-bg"><div class="av-cmp-bar prev" style="width:${cmpPrevW}%"></div></div>
              </div>
              <div class="av-cmp-item">
                <div class="av-cmp-meta"><span>${curLbl}</span><span class="av-cmp-val">${fmtDur(total)}</span></div>
                <div class="av-cmp-bar-bg"><div class="av-cmp-bar cur" style="width:${curW}%"></div></div>
              </div>
            </div>`;
        }

        heroCard.innerHTML = `
          <div class="av-card-hd">
            <div class="av-card-title-grp"><span class="av-eyebrow">Focus volume</span></div>
            <div class="av-mini-seg" data-grp="hero">
              <button data-val="bars" class="${heroMode === "bars" ? "active" : ""}">Bars</button>
              <button data-val="compare" class="${heroMode === "compare" ? "active" : ""}">Compare</button>
            </div>
          </div>
          <div class="av-kpi-row">
            <div class="av-kpi">${fmtDur(total)}</div>
            ${deltaBadge}
          </div>
          <div class="av-hero-sub">${esc(subParts.join(" · ") || "Ready to focus")}</div>
          ${barsHtml}
        `;
      }

      function renderAlloc(agg, st, dates) {
        const srcMap = allocMode === "subjects" ? agg.tasks : allocMode === "tasks" ? agg.items : agg.modes;
        const entries = Object.entries(srcMap || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
        const sum = entries.reduce((acc, [, v]) => acc + v, 0);

        let bodyHtml = "";
        if (!entries.length || sum <= 0) {
          bodyHtml = `
            <div class="av-stack-bar"></div>
            <div class="av-empty">
              <strong>No ${allocMode} recorded</strong>
              <span>Run a focus timer or click Sample to preview allocation.</span>
            </div>`;
        } else {
          const top = entries.slice(0, 4);
          const restSec = entries.slice(4).reduce((a, [, v]) => a + v, 0);
          if (restSec > 0) top.push(["Other", restSec]);

          const stackHtml = `<div class="av-stack-bar">` + top.map(([name, sec], idx) => {
            const pct = Math.max(1, (sec / sum) * 100);
            const col = PALETTE[idx % PALETTE.length];
            const disp = allocMode === "modes" ? (name[0].toUpperCase() + name.slice(1)) : name;
            const filterAttr = (allocMode === "subjects" && name !== "Other") ? ` data-subj="${esc(name)}"` : "";
            return `<div class="av-stack-seg" style="flex:${pct} 0 0;background:${col}"${filterAttr} data-tip-main="${esc(disp)} · ${fmtDur(sec)}" data-tip-sub="${Math.round((sec / sum) * 100)}%${allocMode === "subjects" && name !== "Other" ? " · Click to filter" : ""}"></div>`;
          }).join("") + `</div>`;

          const listHtml = `<div class="av-alloc-list">` + top.slice(0, 4).map(([name, sec], idx) => {
            const pct = Math.round((sec / sum) * 100);
            const col = PALETTE[idx % PALETTE.length];
            const disp = allocMode === "modes" ? (name[0].toUpperCase() + name.slice(1)) : name;
            const isSel = allocMode === "subjects" && subjectFilter === name;
            const filterAttr = (allocMode === "subjects" && name !== "Other") ? ` data-subj="${esc(name)}"` : "";
            return `
              <div class="av-alloc-row${isSel ? " is-filter" : ""}"${filterAttr} data-tip-main="${esc(disp)}" data-tip-sub="${fmtDur(sec)} (${pct}%)${allocMode === "subjects" && name !== "Other" ? " · Click to filter view" : ""}">
                <div class="av-alloc-top">
                  <div class="av-alloc-name"><span class="av-dot" style="background:${col}"></span><span>${esc(disp)}</span></div>
                  <div class="av-alloc-val">${fmtDur(sec)}<span class="av-alloc-pct">${pct}%</span></div>
                </div>
                <div class="av-hair-track"><div class="av-hair-fill" style="width:${pct}%;background:${col}"></div></div>
              </div>`;
          }).join("") + `</div>`;
          const cal = computeCalibrationForState(st, dates);
          let extraTasksHtml = "";
          if (allocMode === "subjects" && top.length <= 3) {
            const topTaskRows = Object.entries(agg.items || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
            if (topTaskRows.length) {
              extraTasksHtml = `<div class="av-alloc-tasks"><div class="av-alloc-t-lbl">Top Tasks in Range</div>` +
                topTaskRows.map(([tName, tSec]) => `<div class="av-alloc-t-row"><span title="${esc(tName)}">${esc(tName)}</span><span>${fmtDur(tSec)}</span></div>`).join("") +
                `</div>`;
            }
          }
          const calHtml = cal
            ? `<div class="av-alloc-foot"><span>EST. CALIBRATION (${cal.count} TASKS)</span><strong>${cal.ratio}× (${cal.avgActMin}m vs ${cal.avgEstMin}m)</strong></div>`
            : "";
          bodyHtml = stackHtml + listHtml + extraTasksHtml + calHtml;
        }

        allocCard.innerHTML = `
          <div class="av-card-hd">
            <div class="av-card-title-grp"><div class="av-card-h">Focus allocation</div></div>
            <div class="av-mini-seg" data-grp="alloc">
              <button data-val="subjects" class="${allocMode === "subjects" ? "active" : ""}">Subjects</button>
              <button data-val="tasks" class="${allocMode === "tasks" ? "active" : ""}">Tasks</button>
              <button data-val="modes" class="${allocMode === "modes" ? "active" : ""}">Modes</button>
            </div>
          </div>
          ${bodyHtml}
        `;
      }

      function renderTargetInto(targetEl, st, hist, agg, dates) {
        if (!targetEl) return;
        const goalHours = Math.max(0.5, Number(st.goal || 4));
        const dayGoalSec = goalHours * 3600;
        const periodDays = range === "all" ? Math.max(1, agg.activeDays || 1) : (dates ? dates.length : 1);
        const targetSec = dayGoalSec * periodDays;
        const pct = targetSec > 0 ? Math.round((agg.sec / targetSec) * 100) : 0;

        const lvl = st.streakData || {};
        const streak = lvl.streak || 0;
        const bestStreak = Math.max(streak, lvl.bestStreak || 0);

        const aDow = (anchorDate.getDay() + 6) % 7;
        const weekMon = addDays(anchorDate, -aDow);
        const todayKey = dayKey(startOfDay(new Date()));
        const anchorKey = dayKey(anchorDate);

        const capsHtml = DAYS_MON.map((lbl, idx) => {
          const d = addDays(weekMon, idx);
          const dk = dayKey(d);
          const sec = hist[dk]?.sec || 0;
          const fillPct = Math.min(100, Math.round((sec / dayGoalSec) * 100));
          const met = sec >= dayGoalSec;
          return `
            <div class="av-day-cap${dk === todayKey ? " is-today" : ""}${dk === anchorKey ? " is-selected" : ""}"
                 data-jump="${esc(dk)}"
                 data-tip-main="${esc(lbl)}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()} · ${fmtDur(sec)}"
                 data-tip-sub="${fillPct}% of ${goalHours}h goal · Click to inspect">
              <div class="av-day-well">
                <div class="av-day-fill${met ? " met" : ""}" style="height:${sec > 0 ? Math.max(12, fillPct) : 0}%"></div>
              </div>
              <span class="av-day-lbl">${lbl[0]}</span>
            </div>`;
        }).join("");

        const ms = st.milestoneSummary;
        let examSub = "";
        if (ms && Array.isArray(ms.active) && ms.active.length) {
          const n = ms.nearest;
          const base = n.daysLeft < 0
            ? `${n.title} (${Math.abs(n.daysLeft)}d overdue)`
            : n.daysLeft === 0
              ? `${n.title} due today`
              : `${n.title} in ${n.daysLeft}d`;
          const budgetPart = ms.combinedReqDaily > 0
            ? ` · ${ms.combinedReqDaily.toFixed(1)}h/d req (avg ${ms.actualDailyAvg.toFixed(1)}h/d)`
            : "";
          const morePart = ms.active.length > 1 ? ` · +${ms.active.length - 1} more` : "";
          examSub = ` · ${base}${budgetPart}${morePart}`;
        } else {
          const exam = (!Array.isArray(st.milestones) || !st.milestones.length) ? computeExamSummary(st, hist) : null;
          examSub = exam
            ? (exam.daysLeft < 0
                ? ` · ${exam.label} (${Math.abs(exam.daysLeft)}d overdue)`
                : exam.daysLeft === 0
                  ? ` · ${exam.label} due today (${exam.remH.toFixed(1)}h left)`
                  : ` · ${exam.label} in ${exam.daysLeft}d (${exam.reqDaily.toFixed(1)}h/d req)`)
            : "";
        }

        targetEl.innerHTML = `
          <div class="av-card-hd">
            <div class="av-card-title-grp"><span class="av-eyebrow">Target & streak</span></div>
            <div class="av-stepper" title="Adjust daily focus goal">
              <button data-act="goalDown">−</button>
              <span>${goalHours}h/d</span>
              <button data-act="goalUp">+</button>
            </div>
          </div>
          <div class="av-kpi-row">
            <div class="av-kpi">${pct}%</div>
            <span class="av-streak-pill">${streak}d streak · Best ${bestStreak}d${lvl.graceActive ? " · Grace" : ""}</span>
          </div>
          <div class="av-blush-sub">${fmtHoursCompact(agg.sec)} of ${fmtHoursCompact(targetSec)} goal${esc(examSub)}</div>
          <div class="av-week-strip">${capsHtml}</div>
        `;
      }

      function renderTarget(st, hist, agg, dates) {
        renderTargetInto(targetCard, st, hist, agg, dates);
      }

      let lastComputedBrief = null;
      function renderSummaryMode(st, rawHist, hist, rawAgg, agg, prevAgg, dates) {
        const filteredLogs = getFilteredLogs(st);
        const allowedSet = dates ? new Set(dates.map(dayKey)) : null;
        const cal = computeCalibrationForState(st, dates);
        const sessions = Array.isArray(st.sessions) ? st.sessions : [];
        const wsName = sessionFilter === "all"
          ? "All Workspaces"
          : (sessions.find(s => s.id === (sessionFilter === "active" ? st.activeSession : sessionFilter))?.name || "Workspace");
        const rLabel = dateTxt ? dateTxt.textContent : "Today";

        const engine = window.DailoEngine;
        const brief = engine && engine.buildAnalyticsBriefing
          ? engine.buildAnalyticsBriefing({
              agg,
              prevAgg,
              logs: filteredLogs,
              history: hist,
              allowedDayKeys: allowedSet,
              goalHours: st.goal || 4,
              streakData: st.streakData || {},
              milestoneSummary: st.milestoneSummary || null,
              calibration: cal,
              range,
              rangeLabel: rLabel,
              workspaceLabel: wsName
            })
          : { headline: `${fmtDur(agg.sec)} logged`, bullets: [], markdownSummary: "", aiPromptText: "", metrics: { totalSec: agg.sec, goalPct: 0, deltaPct: null, primeWindow: "—", deepPct: null, longestSec: 0 } };
        lastComputedBrief = brief;

        const m = brief.metrics;
        const deltaStr = m.deltaPct !== null ? `${m.deltaPct >= 0 ? "+" : ""}${m.deltaPct}% vs prev` : `${agg.sessions} sessions`;
        briefCard.innerHTML = `
          <div class="av-brief-top">
            <span class="av-brief-eyebrow">At a glance · ${esc(rLabel)} · ${esc(wsName)}</span>
            <div class="av-brief-acts">
              <button class="av-pill-btn" data-act="copyBrief" title="Copy concise Markdown digest">Copy Brief</button>
              <button class="av-pill-btn" data-act="copyAiPrompt" title="Copy structured telemetry prompt to paste into any AI chat">Copy AI Prompt</button>
              <button class="av-pill-btn active" data-act="switchToDeep" title="Open full graphs, trajectory & heatmap">Deep Dive →</button>
            </div>
          </div>
          <div class="av-brief-headline">${esc(brief.headline)}</div>
          ${brief.bullets.length ? `<ul class="av-brief-bullets">${brief.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
          <div class="av-brief-stats">
            <div class="av-stat-box"><span class="av-stat-k">Focused (${esc(deltaStr)})</span><span class="av-stat-v">${fmtDur(m.totalSec)}</span></div>
            <div class="av-stat-box"><span class="av-stat-k">Prime Window</span><span class="av-stat-v">${esc(m.primeWindow)}</span></div>
            <div class="av-stat-box"><span class="av-stat-k">Deep Quality</span><span class="av-stat-v">${m.deepPct !== null ? `${m.deepPct}%` : "Unrated"}</span></div>
            <div class="av-stat-box"><span class="av-stat-k">Longest Block</span><span class="av-stat-v">${m.longestSec > 0 ? fmtDur(m.longestSec) : "—"}</span></div>
          </div>
        `;

        renderTargetInto(sumTargetCard, st, hist, agg, dates);

        // Right balanced card: Subject Allocation + Recent Sessions
        const subEntries = Object.entries(rawAgg.tasks || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
        const sumSub = subEntries.reduce((a, [, v]) => a + v, 0);
        const topSub = subEntries.slice(0, 3);
        let allocHtml = "";
        if (topSub.length && sumSub > 0) {
          allocHtml = `<div class="av-stack-bar">` + topSub.map(([name, sec], idx) => {
            const pct = Math.max(2, (sec / sumSub) * 100);
            const col = PALETTE[idx % PALETTE.length];
            return `<div class="av-stack-seg" style="flex:${pct} 0 0;background:${col}" data-subj="${esc(name)}" data-tip-main="${esc(name)} · ${fmtDur(sec)}"></div>`;
          }).join("") + `</div><div class="av-alloc-list">` + topSub.map(([name, sec], idx) => {
            const pct = Math.round((sec / sumSub) * 100);
            const col = PALETTE[idx % PALETTE.length];
            const isSel = subjectFilter === name;
            return `
              <div class="av-alloc-row${isSel ? " is-filter" : ""}" data-subj="${esc(name)}">
                <div class="av-alloc-top">
                  <div class="av-alloc-name"><span class="av-dot" style="background:${col}"></span><span>${esc(name)}</span></div>
                  <div class="av-alloc-val">${fmtDur(sec)}<span class="av-alloc-pct">${pct}%</span></div>
                </div>
                <div class="av-hair-track"><div class="av-hair-fill" style="width:${pct}%;background:${col}"></div></div>
              </div>`;
          }).join("") + `</div>`;
        } else {
          allocHtml = `<div class="av-empty" style="flex:0 0 auto;padding:12px 0;"><strong>No subject activity in this period</strong><span>Focus sessions appear automatically broken down here.</span></div>`;
        }

        const recentLogs = filteredLogs
          .filter(l => !allowedSet || allowedSet.has(l.dayKey))
          .slice()
          .sort((a, b) => (b.tsStart || 0) - (a.tsStart || 0))
          .slice(0, 4);

        const recentHtml = recentLogs.length
          ? `<div class="av-alloc-tasks"><div class="av-alloc-t-lbl">Recent Focus Blocks</div>` +
            recentLogs.map(l => {
              const lbl = [l.subject, l.taskTitle].filter(Boolean).join(" · ") || "Focus Block";
              const r = l.rating || "";
              return `
                <div class="av-log-row" style="padding:5px 7px;">
                  <div class="av-log-main">
                    <span class="av-log-dot ${l.completed === false ? "part" : "ok"}"></span>
                    <div class="av-log-txt">
                      <div class="av-log-title" title="${esc(lbl)}">${esc(lbl)}</div>
                      <div class="av-log-meta">${esc(fmtTimeRange(l.tsStart, l.tsEnd) || l.mode || "Focus")}</div>
                    </div>
                  </div>
                  <div class="av-log-right">
                    <span class="av-log-dur">${fmtDur(l.durSec)}</span>
                    <div class="av-rate-grp" data-log-id="${esc(l.id)}">
                      <button class="av-rate-btn${r === "deep" ? " on-deep" : ""}" data-rate="deep">Deep</button>
                      <button class="av-rate-btn${r === "good" ? " on-good" : ""}" data-rate="good">Good</button>
                      <button class="av-rate-btn${r === "distracted" ? " on-distracted" : ""}" data-rate="distracted">Drift</button>
                    </div>
                  </div>
                </div>`;
            }).join("") + `</div>`
          : "";

        sumMixCard.innerHTML = `
          <div class="av-card-hd">
            <div class="av-card-title-grp"><div class="av-card-h">Focus breakdown &amp; recent sessions</div></div>
            ${cal ? `<span class="settings-pill" style="font-size:10px;padding:2px 8px;">${cal.ratio}× est</span>` : ""}
          </div>
          ${allocHtml}
          ${recentHtml}
          <div class="av-sum-foot">
            <span class="av-card-sub">Click any subject to filter · Rate blocks to train insights</span>
            <button type="button" class="av-link-btn" data-act="goDeepTimeline">View Day Timeline →</button>
          </div>
        `;
      }

      function renderFlow(st, hist, agg) {
        const flowToggleHtml = `
          <div class="av-mini-seg" data-grp="flow">
            <button data-val="trajectory" class="${flowMode === "trajectory" ? "active" : ""}">Trajectory</button>
            <button data-val="timeline" class="${flowMode === "timeline" ? "active" : ""}">Timeline</button>
            <button data-val="hourly" class="${flowMode === "hourly" ? "active" : ""}">Hourly</button>
            <button data-val="apps" class="${flowMode === "apps" ? "active" : ""}">Apps</button>
          </div>`;

        if (flowMode === "timeline") {
          lastFlowRenderer = null;
          const allLogs = getFilteredLogs(st);
          let targetDk = dayKey(anchorDate);
          let dayLogs = allLogs.filter(l => l && l.dayKey === targetDk);
          if (!dayLogs.length && allLogs.length) {
            const pDates = getPeriodDates();
            const dSet = pDates ? new Set(pDates.map(dayKey)) : null;
            const latest = allLogs.filter(l => l && (!dSet || dSet.has(l.dayKey))).sort((a, b) => (b.tsEnd || 0) - (a.tsEnd || 0))[0];
            if (latest && latest.dayKey) {
              targetDk = latest.dayKey;
              dayLogs = allLogs.filter(l => l && l.dayKey === targetDk);
            }
          }
          const tlDate = parseDayKey(targetDk);
          const engineTl = window.DailoEngine && window.DailoEngine.buildDayTimelineBlocks
            ? window.DailoEngine.buildDayTimelineBlocks(dayLogs, targetDk, 4)
            : null;
          const blocks = engineTl ? engineTl.mergedBlocks : [];
          const rawBlocks = engineTl ? engineTl.blocks : [];
          const startHr = engineTl ? engineTl.startHour : 6;
          const endHr = engineTl ? engineTl.endHour : 24;
          const totalSec = engineTl ? engineTl.totalSec : 0;
          const longestSec = engineTl ? engineTl.longestSec : 0;
          const spanMin = Math.max(60, (endHr - startHr) * 60);
          const fmtMin = (m) => `${pad2(Math.floor(m / 60) % 24)}:${pad2(m % 60)}`;

          let tlStage = "";
          if (!blocks.length) {
            tlStage = `
              <div class="av-empty">
                <strong>No timed blocks on ${tlDate ? `${MONTHS_SHORT[tlDate.getMonth()]} ${tlDate.getDate()}` : "this day"}</strong>
                <span>Completed Pomodoro, Tracking, or Countdown blocks plot chronologically here.</span>
              </div>`;
          } else {
            const ticks = [];
            for (let h = startHr; h <= endHr; h += 2) {
              const left = ((h * 60 - startHr * 60) / spanMin) * 100;
              ticks.push({ h, left });
            }
            const tickLinesHtml = ticks.slice(1, -1).map(t => `<span class="av-tl-tickline" style="left:${t.left.toFixed(2)}%"></span>`).join("");
            const axisHtml = ticks.map(t => `<span style="left:${t.left.toFixed(2)}%">${t.h === 24 ? "24h" : fmtHourShort(t.h)}</span>`).join("");
            const blocksHtml = blocks.map(b => {
              const cls = b.completed === false ? "is-part" : (b.rating ? `r-${b.rating}` : "");
              const lbl = [b.subject, b.taskTitle].filter(Boolean).join(" · ") || "Focus";
              const rateTxt = b.completed === false ? "Partial" : (b.rating ? b.rating[0].toUpperCase() + b.rating.slice(1) : "Unrated");
              const clickId = (b.ids && b.ids[0]) || b.id || "";
              const groupInfo = b.blockCount > 1 ? ` · ${b.blockCount} blocks` : "";
              return `<div class="av-tl-block ${cls}" style="left:${b.leftPct.toFixed(2)}%;width:${b.widthPct.toFixed(2)}%" data-tl-id="${esc(clickId)}" data-tip-main="${esc(fmtMin(b.startMin))}–${esc(fmtMin(b.endMin))} · ${esc(fmtDur(b.durSec))}" data-tip-sub="${esc(lbl)} (${esc(rateTxt)}${esc(groupInfo)} · Click to cycle)"></div>`;
            }).join("");

            const agendaRowsHtml = rawBlocks.slice().reverse().map(b => {
              const cls = b.rating ? `r-${b.rating}` : "";
              const lbl = [b.subject, b.taskTitle].filter(Boolean).join(" · ") || "Focus Block";
              const rateTxt = b.completed === false ? "Partial" : (b.rating ? b.rating[0].toUpperCase() + b.rating.slice(1) : "Unrated");
              return `
                <div class="av-tl-row" data-tl-id="${esc(b.id || "")}" title="Click to cycle rating (Deep / Good / Drift)">
                  <div class="av-tl-row-l">
                    <span class="av-tl-time">${esc(fmtMin(b.startMin))}–${esc(fmtMin(b.endMin))}</span>
                    <span class="av-tl-dot ${cls}"></span>
                    <span class="av-tl-name">${esc(lbl)}</span>
                  </div>
                  <div class="av-tl-row-r">
                    <span>${esc(rateTxt)}</span>
                    <strong>${fmtDur(b.durSec)}</strong>
                  </div>
                </div>`;
            }).join("");

            tlStage = `
              <div class="av-tl-wrap">
                <div class="av-tl-track">${tickLinesHtml}${blocksHtml}</div>
                <div class="av-tl-axis">${axisHtml}</div>
                <div class="av-tl-legend">
                  <span><i style="background:#34D399"></i>Deep</span>
                  <span><i style="background:#60A5FA"></i>Good</span>
                  <span><i style="background:#F59E0B"></i>Drift</span>
                  <span><i style="background:#9CA3B0"></i>Unrated</span>
                  <span><i style="border:1px dashed #9CA3B0;background:transparent"></i>Partial</span>
                </div>
                <div class="av-tl-agenda">${agendaRowsHtml}</div>
              </div>`;
          }

          const spanSummary = blocks.length
            ? `${fmtMin(blocks[0].startMin)} → ${fmtMin(blocks[blocks.length - 1].endMin)} · LONGEST: ${fmtDur(longestSec)}`
            : "00:00 – 24:00";
          const tlDateLbl = tlDate ? `${DAYS_SHORT[tlDate.getDay()]} ${MONTHS_SHORT[tlDate.getMonth()]} ${tlDate.getDate()}` : targetDk;

          flowCard.innerHTML = `
            <div class="av-ed-hd">
              <div>
                <div class="av-ed-title">DAY TIMELINE &amp; BLOCKS</div>
                <div class="av-ed-span">${esc(tlDateLbl.toUpperCase())} · ${rawBlocks.length} BLOCK${rawBlocks.length === 1 ? "" : "S"} · ${fmtDur(totalSec)}</div>
              </div>
              ${flowToggleHtml}
            </div>
            ${tlStage}
            <div class="av-ed-foot">
              <span>${esc(spanSummary)}</span>
              <span>CLICK BLOCK OR ROW TO RATE</span>
            </div>`;
          return;
        }

        if (flowMode === "apps") {
          lastFlowRenderer = null;
          const periodDates = getPeriodDates();
          const usage = st.appUsage || {};
          const appTotals = {};
          const keysToRead = periodDates ? periodDates.map(dayKey) : Object.keys(usage);
          for (const k of keysToRead) {
            for (const [app, sec] of Object.entries(usage[k] || {})) {
              appTotals[app] = (appTotals[app] || 0) + sec;
            }
          }
          const rows = Object.entries(appTotals).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 6);
          const totalAppSec = rows.reduce((a, [, v]) => a + v, 0);

          let stageHtml = "";
          if (!rows.length) {
            stageHtml = `
              <div class="av-empty">
                <strong>No active-focus app data yet</strong>
                <span>Tracks foreground windows strictly while a focus timer is running.</span>
              </div>`;
          } else {
            stageHtml = `<div class="av-apps-list">` + rows.map(([app, sec], i) => {
              const pct = Math.round((sec / totalAppSec) * 100);
              const col = PALETTE[i % PALETTE.length];
              return `
                <div class="av-app-row" data-tip-main="${esc(app)}" data-tip-sub="${fmtDur(sec)} (${pct}%)">
                  <div class="av-app-bar-wrap">
                    <div class="av-alloc-top">
                      <span class="av-app-name">${esc(app)}</span>
                      <span class="av-alloc-val">${fmtDur(sec)} <span class="av-alloc-pct">${pct}%</span></span>
                    </div>
                    <div class="av-hair-track"><div class="av-hair-fill" style="width:${pct}%;background:${col}"></div></div>
                  </div>
                </div>`;
            }).join("") + `</div>`;
          }

          flowCard.innerHTML = `
            <div class="av-ed-hd">
              <div>
                <div class="av-ed-title">ACTIVE FOCUS WINDOWS</div>
                <div class="av-ed-span">${rows.length ? `${rows.length} APPS · ${fmtDur(totalAppSec)}` : "FOCUS-ONLY TELEMETRY"}</div>
              </div>
              ${flowToggleHtml}
            </div>
            ${stageHtml}
          `;
          return;
        }

        const isDark = (st.theme || "dark") === "dark";
        const today = startOfDay(new Date());
        const end = anchorDate > today ? today : anchorDate;
        const goalHours = Math.max(0.5, Number(st.goal || 4));

        const labels = [];
        const sActual = [];
        const sTarget = [];
        const sBase = [];
        const metaRows = [];
        const exam = resolveTargetDailyPace(st, hist);
        let titleTxt = "Focus trajectory";
        let spanTxt = "";
        let legendLabels = ["ACTUAL", "GOAL TARGET", "PRIOR PACE"];

        if (flowMode === "trajectory") {
          if (range === "all") {
            titleTxt = "Monthly cumulative output";
            const now = startOfDay(new Date());
            let cumAct = 0, cumGoal = 0, cumPrev = 0;
            for (let m = 9; m >= 0; m--) {
              const md = new Date(now.getFullYear(), now.getMonth() - m, 1);
              let sec = 0, prevYearSec = 0;
              for (const [dk, rec] of Object.entries(hist || {})) {
                const dObj = parseDayKey(dk);
                if (dObj.getFullYear() === md.getFullYear() && dObj.getMonth() === md.getMonth()) sec += rec?.sec || 0;
                if (dObj.getFullYear() === md.getFullYear() - 1 && dObj.getMonth() === md.getMonth()) prevYearSec += rec?.sec || 0;
              }
              const mh = sec / 3600;
              cumAct += mh;
              cumPrev += prevYearSec / 3600;
              const rateDay = (exam && exam.daysLeft > 0) ? exam.reqDaily : goalHours;
              cumGoal += rateDay * 20;
              labels.push(MONTHS_SHORT[md.getMonth()]);
              sActual.push(cumAct);
              sTarget.push(cumGoal);
              sBase.push(cumPrev);
              metaRows.push({ title: `${MONTHS_SHORT[md.getMonth()]} ${md.getFullYear()}`, actDayH: mh, cumAct, cumGoal, cumPrev, jumpKey: null });
            }
            spanTxt = "10-MONTH TRAJECTORY · HOURS";
            legendLabels = ["ACTUAL", exam ? "EXAM PACE" : "TARGET PACE", "PRIOR YR"];
          } else {
            const winDays = range === "week" ? 7 : range === "month" ? 30 : 14;
            let cumAct = 0, cumPrev = 0;
            const dailyPace = (exam && exam.daysLeft > 0) ? Math.max(goalHours, exam.reqDaily) : goalHours;
            const prevHist = [];
            for (let i = winDays - 1; i >= 0; i--) {
              const dPrev = addDays(end, -i - winDays);
              prevHist.push((hist[dayKey(dPrev)]?.sec || 0) / 3600);
            }
            for (let i = winDays - 1; i >= 0; i--) {
              const idx = (winDays - 1) - i;
              const d = addDays(end, -i);
              const dk = dayKey(d);
              const dayH = (hist[dk]?.sec || 0) / 3600;
              cumAct += dayH;
              cumPrev += prevHist[idx];
              const cumGoal = dailyPace * (idx + 1);
              const tickStep = winDays <= 7 ? 1 : winDays <= 14 ? 3 : 6;
              labels.push(idx % tickStep === 0 || idx === winDays - 1 ? `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}` : "");
              sActual.push(cumAct);
              sTarget.push(cumGoal);
              sBase.push(cumPrev);
              metaRows.push({
                title: `${DAYS_SHORT[d.getDay()]}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`,
                actDayH: dayH,
                cumAct,
                cumGoal,
                cumPrev,
                jumpKey: dk
              });
            }
            const firstD = addDays(end, -(winDays - 1));
            spanTxt = range === "today"
              ? `14-DAY MOMENTUM TO ${MONTHS_SHORT[end.getMonth()].toUpperCase()} ${end.getDate()} · HOURS`
              : `${winDays}-DAY CUMULATIVE (${MONTHS_SHORT[firstD.getMonth()]} ${firstD.getDate()} – ${MONTHS_SHORT[end.getMonth()]} ${end.getDate()}) · HOURS`;
            legendLabels = ["ACTUAL", exam && exam.daysLeft > 0 ? "REQ. PACE" : "GOAL TARGET", `PREV ${winDays}D`];
          }
        } else {
          titleTxt = "Hourly focus accumulation";
          spanTxt = "00:00 – 23:00 · AVG HOURS / DAY";
          legendLabels = ["PERIOD AVG", "GOAL PACE", "14D BASELINE"];
          const hrAvg = new Array(24).fill(0);
          let activeDiv = 0;
          for (let i = 13; i >= 0; i--) {
            const ent = hist[dayKey(addDays(end, -i))];
            if (ent && ent.sec > 0) {
              activeDiv++;
              for (let h = 0; h < 24; h++) hrAvg[h] += (ent.hourly?.[h] || 0) / 3600;
            }
          }
          const div = Math.max(1, activeDiv);
          let cumA = 0, cumB = 0;
          const periodDays = range === "all" ? Math.max(1, agg.activeDays || 1) : (range === "week" ? 7 : range === "month" ? 30 : 1);
          for (let h = 0; h < 24; h++) {
            const hrH = ((agg.hourly[h] || 0) / 3600) / periodDays;
            cumA += hrH;
            cumB += hrAvg[h] / div;
            const paceAtHr = h < 8 ? 0 : Math.min(goalHours, ((h - 7) / 14) * goalHours);
            labels.push(h % 4 === 0 ? fmtHourShort(h) : "");
            sActual.push(cumA);
            sTarget.push(paceAtHr);
            sBase.push(cumB);
            metaRows.push({
              title: `${pad2(h)}:00 – ${pad2(h)}:59`,
              actDayH: hrH,
              cumAct: cumA,
              cumGoal: paceAtHr,
              cumPrev: cumB,
              jumpKey: null
            });
          }
        }

        const logsForIns = getFilteredLogs(st);
        const dateSetForIns = getPeriodDates() ? new Set(getPeriodDates().map(dayKey)) : null;
        const scLogs = logsForIns.filter(l => !dateSetForIns || dateSetForIns.has(l.dayKey));
        let peakHrIdx = -1, peakScore = 0;
        const hrBucket = new Array(24).fill(0), hrDeep = new Array(24).fill(0), hrCnt = new Array(24).fill(0);
        for (const l of scLogs) {
          if (!l.tsStart) continue;
          const h = new Date(l.tsStart).getHours();
          hrBucket[h] += l.durSec || 0;
          if (l.rating) { hrCnt[h]++; if (l.rating === "deep") hrDeep[h]++; }
        }
        for (let h = 0; h < 24; h++) {
          const val = hrBucket[h] || agg.hourly[h] || 0;
          if (val <= 0) continue;
          const sc = val * (hrCnt[h] ? (1 + (hrDeep[h] / hrCnt[h]) * 0.5) : 1);
          if (sc > peakScore) { peakScore = sc; peakHrIdx = h; }
        }
        const primeChip = peakHrIdx >= 0
          ? `PRIME WINDOW: ${fmtHourShort(peakHrIdx).toUpperCase()}${hrCnt[peakHrIdx] ? ` (${Math.round((hrDeep[peakHrIdx] / hrCnt[peakHrIdx]) * 100)}% DEEP)` : ""}`
          : "SOURCE: LOCAL TELEMETRY ENGINE";

        const colActual = isDark ? "#F2F2EE" : "#14161A";
        const colTarget = isDark ? "#B8E636" : "#65A30D";
        const colBase = isDark ? "#38BDF8" : "#0284C7";
        const gridStroke = isDark ? "rgba(255,255,255,0.08)" : "rgba(17,19,24,0.09)";
        const axisText = isDark ? "rgba(255,255,255,0.46)" : "rgba(17,19,24,0.52)";
        const hatchStroke = isDark ? "rgba(255,255,255,0.075)" : "rgba(17,19,24,0.075)";

        flowCard.innerHTML = `
          <div class="av-ed-hd">
            <div>
              <div class="av-ed-title">${titleTxt}</div>
              <div class="av-ed-span">${spanTxt}</div>
            </div>
            <div class="av-ed-right">
              <div class="av-ed-legend">
                <div class="av-ed-leg-row"><span class="av-ed-sq" style="background:${colActual}"></span><span>${legendLabels[0]}</span></div>
                <div class="av-ed-leg-row"><span class="av-ed-sq" style="background:${colTarget}"></span><span>${legendLabels[1]}</span></div>
                <div class="av-ed-leg-row"><span class="av-ed-sq" style="background:${colBase}"></span><span>${legendLabels[2]}</span></div>
              </div>
              ${flowToggleHtml}
            </div>
          </div>
          <div class="av-ed-stage" id="avEdStage"></div>
          <div class="av-ed-foot">
            <span id="avEdSource">${esc(primeChip)}</span>
            <span class="av-ed-scrub-val" id="avEdReadout">HOVER TO INSPECT</span>
          </div>
        `;

        const stageEl = flowCard.querySelector("#avEdStage");
        const readoutEl = flowCard.querySelector("#avEdReadout");

        const drawVectorChart = () => {
          const rect = stageEl.getBoundingClientRect();
          if (rect.width < 40 || rect.height < 40) return;
          const W = Math.max(280, Math.round(rect.width));
          const H = Math.max(150, Math.round(rect.height));
          const padL = 34;
          const padR = 46;
          const padT = 14;
          const padB = 22;
          const plotW = W - padL - padR;
          const plotH = H - padT - padB;

          const rawMax = Math.max(1, ...sActual, ...sTarget, ...sBase);
          const step = rawMax <= 4 ? 1 : rawMax <= 12 ? 3 : rawMax <= 28 ? 6 : Math.ceil(rawMax / 5 / 5) * 5;
          const yMax = Math.max(step * 2, Math.ceil(rawMax / step) * step);
          const n = sActual.length;

          const toPt = (arr) => arr.map((val, i) => ({
            x: padL + (n > 1 ? (i / (n - 1)) * plotW : plotW / 2),
            y: padT + plotH - (val / yMax) * plotH,
            val
          }));

          const pAct = toPt(sActual);
          const pTgt = toPt(sTarget);
          const pBas = toPt(sBase);

          const toPolyline = (pts) => pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
          const hatchBase = pAct.length
            ? `M ${pAct[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
              pAct.map(p => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") +
              ` L ${pAct[pAct.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
            : "";

          const tickCount = Math.min(6, Math.max(3, Math.round(yMax / step)));
          const yTicks = [];
          for (let i = 0; i <= tickCount; i++) {
            const v = (yMax / tickCount) * i;
            const y = padT + plotH - (v / yMax) * plotH;
            yTicks.push({ y, label: `${v >= 10 || Number.isInteger(v) ? Math.round(v) : v.toFixed(1)}h` });
          }

          const endA = pAct[pAct.length - 1];
          const endT = pTgt[pTgt.length - 1];
          const endB = pBas[pBas.length - 1];

          stageEl.innerHTML = `
            <svg class="av-ed-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
              <defs>
                <pattern id="avDiagHatch" width="5" height="5" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="5" stroke="${hatchStroke}" stroke-width="1.4" />
                </pattern>
                <linearGradient id="avEdFade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="${colActual}" stop-opacity="0.11" />
                  <stop offset="100%" stop-color="${colActual}" stop-opacity="0.01" />
                </linearGradient>
              </defs>
              ${yTicks.map(t => `
                <line x1="${padL}" y1="${t.y.toFixed(1)}" x2="${W - padR}" y2="${t.y.toFixed(1)}" stroke="${gridStroke}" stroke-width="1" />
                <text x="${padL - 7}" y="${(t.y + 3).toFixed(1)}" text-anchor="end" fill="${axisText}" font-family="var(--av-mono)" font-size="9.5" font-weight="500">${esc(t.label)}</text>
              `).join("")}

              ${hatchBase ? `<path d="${hatchBase}" fill="url(#avEdFade)" />` : ""}
              ${hatchBase ? `<path d="${hatchBase}" fill="url(#avDiagHatch)" />` : ""}

              <polyline fill="none" stroke="${colBase}" stroke-width="1.6" stroke-linejoin="round" points="${toPolyline(pBas)}" />
              <polyline fill="none" stroke="${colTarget}" stroke-width="1.8" stroke-linejoin="round" points="${toPolyline(pTgt)}" />
              <polyline fill="none" stroke="${colActual}" stroke-width="2.1" stroke-linejoin="round" points="${toPolyline(pAct)}" />

              ${endB ? `<rect x="${(endB.x - 4).toFixed(1)}" y="${(endB.y - 4).toFixed(1)}" width="8" height="8" rx="1" fill="${colBase}" />` : ""}
              ${endT ? `<rect x="${(endT.x - 4).toFixed(1)}" y="${(endT.y - 4).toFixed(1)}" width="8" height="8" rx="1" fill="${colTarget}" />` : ""}
              ${endA ? `<rect x="${(endA.x - 4).toFixed(1)}" y="${(endA.y - 4).toFixed(1)}" width="8" height="8" rx="1" fill="${colActual}" />` : ""}
              ${endT ? `<text x="${(endT.x + 8).toFixed(1)}" y="${(endT.y + 3).toFixed(1)}" fill="${colTarget}" font-family="var(--av-mono)" font-size="9" font-weight="700">${endT.val.toFixed(1)}h</text>` : ""}
              ${endA && Math.abs((endA.y || 0) - (endT?.y || -99)) > 11 ? `<text x="${(endA.x + 8).toFixed(1)}" y="${(endA.y + 3).toFixed(1)}" fill="${colActual}" font-family="var(--av-mono)" font-size="9" font-weight="700">${endA.val.toFixed(1)}h</text>` : ""}

              ${labels.map((lbl, i) => lbl ? `<text x="${pAct[i].x.toFixed(1)}" y="${H - 4}" text-anchor="middle" fill="${axisText}" font-family="var(--av-mono)" font-size="9.5" font-weight="500">${esc(lbl)}</text>` : "").join("")}

              <line id="avEdCross" x1="0" y1="${padT}" x2="0" y2="${padT + plotH}" stroke="${axisText}" stroke-opacity="0" stroke-width="1" stroke-dasharray="2 2" />
              <rect id="avEdDotA" x="-10" y="-10" width="7" height="7" rx="1" fill="${colActual}" opacity="0" />
              <rect id="avEdDotT" x="-10" y="-10" width="6" height="6" rx="1" fill="${colTarget}" opacity="0" />
              <rect id="avEdDotB" x="-10" y="-10" width="6" height="6" rx="1" fill="${colBase}" opacity="0" />
            </svg>
          `;

          const svg = stageEl.querySelector("svg");
          const cross = stageEl.querySelector("#avEdCross");
          const dotA = stageEl.querySelector("#avEdDotA");
          const dotT = stageEl.querySelector("#avEdDotT");
          const dotB = stageEl.querySelector("#avEdDotB");
          let activeIdx = -1;

          const defaultFoot = `ACTUAL: ${sActual[n - 1].toFixed(1)}h · TARGET: ${sTarget[n - 1].toFixed(1)}h`;
          readoutEl.textContent = defaultFoot;

          svg.addEventListener("mousemove", (e) => {
            const r = svg.getBoundingClientRect();
            const relX = e.clientX - r.left;
            let best = 0, bestD = Infinity;
            for (let i = 0; i < n; i++) {
              const d = Math.abs(pAct[i].x - relX);
              if (d < bestD) { bestD = d; best = i; }
            }
            activeIdx = best;
            const pa = pAct[best], pt = pTgt[best], pb = pBas[best], m = metaRows[best];
            cross.setAttribute("x1", pa.x.toFixed(1));
            cross.setAttribute("x2", pa.x.toFixed(1));
            cross.setAttribute("stroke-opacity", "0.55");
            dotA.setAttribute("x", (pa.x - 3.5).toFixed(1)); dotA.setAttribute("y", (pa.y - 3.5).toFixed(1)); dotA.setAttribute("opacity", "1");
            dotT.setAttribute("x", (pt.x - 3).toFixed(1)); dotT.setAttribute("y", (pt.y - 3).toFixed(1)); dotT.setAttribute("opacity", "1");
            dotB.setAttribute("x", (pb.x - 3).toFixed(1)); dotB.setAttribute("y", (pb.y - 3).toFixed(1)); dotB.setAttribute("opacity", "1");
            readoutEl.textContent = `${m.title.toUpperCase()} · ACT ${m.cumAct.toFixed(1)}h (+${fmtDur(m.actDayH * 3600)}) · TGT ${m.cumGoal.toFixed(1)}h`;
          });
          svg.addEventListener("mouseleave", () => {
            activeIdx = -1;
            cross.setAttribute("stroke-opacity", "0");
            dotA.setAttribute("opacity", "0");
            dotT.setAttribute("opacity", "0");
            dotB.setAttribute("opacity", "0");
            readoutEl.textContent = defaultFoot;
          });
          svg.addEventListener("click", () => {
            if (activeIdx >= 0 && metaRows[activeIdx]?.jumpKey) {
              anchorDate = parseDayKey(metaRows[activeIdx].jumpKey);
              range = "today";
              render(true);
            }
          });
        };

        lastFlowRenderer = drawVectorChart;
        requestAnimationFrame(drawVectorChart);
      }

      function renderAudit(st, hist, agg, dates) {
        const lvl = st.streakData || {};
        const streak = lvl.streak || 0;
        const bestStreak = Math.max(streak, lvl.bestStreak || 0);
        const streakBadge = `
          <span class="av-streak-badge${streak >= 1 ? " hot" : ""}" title="Daily focus streak (Record: ${bestStreak}d)">
            <span class="av-streak-dot"></span>
            <span>${streak}d streak</span>
            <span class="av-streak-sep">·</span>
            <span>Best ${bestStreak}d</span>
          </span>`;

        if (auditMode === "heatmap") {
          const today = startOfDay(new Date());
          const histDates = Object.keys(hist || {}).filter(k => (hist[k]?.sec || 0) > 0).map(parseDayKey).filter(Boolean);
          const earliest = histDates.length ? new Date(Math.min(...histDates.map(d => d.getTime()))) : today;
          const spanHistoryDays = Math.round((today - earliest) / 86400000);
          const weeks = hmWeeksMode === "12" ? 12 : hmWeeksMode === "22" ? 22 : (spanHistoryDays > 75 ? 22 : 12);
          const todayMonIdx = (today.getDay() + 6) % 7;
          const endSunday = addDays(today, 6 - todayMonIdx);
          const startMon = addDays(endSunday, -(weeks * 7 - 1));
          const goalSec = Math.max(1800, Number(st.goal || 4) * 3600);
          const selKey = dayKey(anchorDate);

          let monthLabels = [];
          let lastM = -1;
          let colsHtml = "";
          let activeDays = 0;
          let goalsMet = 0;
          let totalSecWindow = 0;
          let busiest = { sec: 0, date: today, sess: 0 };

          const topSubjectFor = (entry) => {
            const entries = Object.entries(entry?.tasks || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
            return entries[0] ? `${entries[0][0]} (${fmtDur(entries[0][1])})` : "";
          };

          for (let w = 0; w < weeks; w++) {
            const wStart = addDays(startMon, w * 7);
            const m = wStart.getMonth();
            monthLabels.push(m !== lastM ? MONTHS_SHORT[m] : "");
            lastM = m;
            let cells = "";
            for (let r = 0; r < 7; r++) {
              const d = addDays(wStart, r);
              const isFuture = d > today;
              const dk = dayKey(d);
              const entry = hist[dk];
              const sec = entry?.sec || 0;
              const sess = entry?.sessions || 0;
              if (!isFuture) {
                totalSecWindow += sec;
                if (sec > 0) activeDays++;
                if (sec >= goalSec) goalsMet++;
                if (sec > busiest.sec) busiest = { sec, date: d, sess };
              }
              const ratio = sec / goalSec;
              const lv = sec <= 0 ? 0 : ratio < 0.25 ? 1 : ratio < 0.55 ? 2 : ratio < 0.9 ? 3 : 4;
              const longDate = `${DAYS_LONG[d.getDay()]}, ${MONTHS_LONG[d.getMonth()]} ${d.getDate()}`;
              const topSubj = topSubjectFor(entry);
              const pctGoal = goalSec > 0 ? Math.round((sec / goalSec) * 100) : 0;
              const subLine = [
                `${sess} ${sess === 1 ? "session" : "sessions"}`,
                sec > 0 ? `${pctGoal}% goal` : "Rest / Unrecorded",
                topSubj
              ].filter(Boolean).join(" · ");

              cells += `<div class="av-hm-cell${lv ? ` lv${lv}` : ""}${isFuture ? " future" : ""}${dk === selKey ? " sel" : ""}"
                             data-lv="${lv}"
                             data-dow="${r}"
                             data-jump="${isFuture ? "" : esc(dk)}"
                             data-rdate="${esc(longDate)}"
                             data-rmain="${esc(fmtDur(sec))}"
                             data-rsub="${esc(subLine)}"
                             data-tip-main="${esc(longDate)} · ${fmtDur(sec)}"
                             data-tip-sub="${esc(subLine)}"></div>`;
            }
            colsHtml += `<div class="av-hm-col">${cells}</div>`;
          }

          const spanStart = `${startMon.getDate()} ${MONTHS_SHORT[startMon.getMonth()]} ${startMon.getFullYear()}`;
          const spanEnd = `${today.getDate()} ${MONTHS_SHORT[today.getMonth()]} ${today.getFullYear()}`;
          const wsLabel = sessionFilter === "all" ? "all workspaces" : "selected workspace";
          const selEntry = hist[selKey] || { sec: 0, sessions: 0 };
          const selTop = topSubjectFor(selEntry);
          const selSub = [`${selEntry.sessions || 0} sessions`, selTop].filter(Boolean).join(" · ");
          const defLeft = `${DAYS_LONG[anchorDate.getDay()]}, ${MONTHS_LONG[anchorDate.getMonth()]} ${anchorDate.getDate()} · <strong>${fmtDur(selEntry.sec)}</strong>`;
          const defRight = selSub;
          const busiestStr = busiest.sec > 0
            ? ` · Peak: ${DAYS_SHORT[busiest.date.getDay()]}, ${MONTHS_SHORT[busiest.date.getMonth()]} ${busiest.date.getDate()} (${fmtDur(busiest.sec)})`
            : "";

          auditCard.innerHTML = `
            <div class="av-card-hd">
              <div class="av-card-title-grp">
                <div class="av-card-h">Focus consistency</div>
                <span class="av-card-sub">${esc(spanStart)} – ${esc(spanEnd)} · ${goalsMet} ${goalsMet === 1 ? "goal" : "goals"} met · ${esc(wsLabel)}</span>
              </div>
              <div class="av-hm-right">
                ${streakBadge}
                <div class="av-mini-seg" data-grp="hmspan" title="Heatmap span">
                  <button data-val="12" class="${weeks === 12 ? "active" : ""}">12w</button>
                  <button data-val="22" class="${weeks === 22 ? "active" : ""}">22w</button>
                </div>
                <div class="av-mini-seg" data-grp="audit">
                  <button data-val="heatmap" class="active">Heatmap</button>
                  <button data-val="ledger">Log</button>
                </div>
              </div>
            </div>
            <div class="av-hm-wrap">
              <div class="av-hm-grid-box">
                <div class="av-hm-months" style="grid-template-columns:repeat(${weeks}, minmax(0, 1fr))">
                  ${monthLabels.map(m => `<span>${esc(m)}</span>`).join("")}
                </div>
                <div class="av-hm-body">
                  <div class="av-hm-days" id="avHmDays">
                    <span data-dow="0">Mon</span><span></span><span data-dow="2">Wed</span><span></span><span data-dow="4">Fri</span><span></span><span></span>
                  </div>
                  <div class="av-hm-cols" style="grid-template-columns:repeat(${weeks}, minmax(0, 1fr))">${colsHtml}</div>
                </div>
              </div>
              <div>
                <div class="av-hm-meta-bar">
                  <span class="av-hm-summary"><strong>${fmtDur(totalSecWindow)}</strong> across ${activeDays} active days${esc(busiestStr)}</span>
                  <div class="av-hm-legend" id="avHmLegend" title="Hover intensity square to isolate matching days">
                    <span>0</span>
                    <i class="av-hm-cell" style="aspect-ratio:auto" data-filter-lv="0"></i>
                    <i class="av-hm-cell lv1" style="aspect-ratio:auto" data-filter-lv="1"></i>
                    <i class="av-hm-cell lv2" style="aspect-ratio:auto" data-filter-lv="2"></i>
                    <i class="av-hm-cell lv3" style="aspect-ratio:auto" data-filter-lv="3"></i>
                    <i class="av-hm-cell lv4" style="aspect-ratio:auto" data-filter-lv="4"></i>
                    <span>${Number(st.goal || 4)}h+</span>
                  </div>
                </div>
                <div class="av-hm-readout" id="avHmReadout">
                  <span id="avHmRLeft">${defLeft}</span>
                  <span class="av-hm-readout-sub" id="avHmRRight">${esc(defRight)}</span>
                </div>
              </div>
            </div>
          `;

          const rLeft = auditCard.querySelector("#avHmRLeft");
          const rRight = auditCard.querySelector("#avHmRRight");
          const daysAxis = auditCard.querySelector("#avHmDays");
          const allCells = auditCard.querySelectorAll(".av-hm-cols .av-hm-cell");

          allCells.forEach(cell => {
            cell.addEventListener("mouseenter", () => {
              rLeft.innerHTML = `${esc(cell.dataset.rdate)} · <strong>${esc(cell.dataset.rmain)}</strong>`;
              rRight.textContent = cell.dataset.rsub || "";
              daysAxis.querySelectorAll("span[data-dow]").forEach(s => s.classList.toggle("hl", s.dataset.dow === cell.dataset.dow));
            });
          });
          auditCard.querySelector(".av-hm-cols")?.addEventListener("mouseleave", () => {
            rLeft.innerHTML = defLeft;
            rRight.textContent = defRight;
            daysAxis.querySelectorAll("span.hl").forEach(s => s.classList.remove("hl"));
          });

          // Interactive intensity filter when hovering legend squares
          auditCard.querySelectorAll("#avHmLegend i[data-filter-lv]").forEach(swatch => {
            swatch.addEventListener("mouseenter", () => {
              const targetLv = swatch.dataset.filterLv;
              allCells.forEach(c => {
                c.classList.toggle("dim", !c.classList.contains("future") && c.dataset.lv !== targetLv);
              });
            });
            swatch.addEventListener("mouseleave", () => {
              allCells.forEach(c => c.classList.remove("dim"));
            });
          });
          return;
        }

        // Secondary Log tab
        const allLogs = getFilteredLogs(st);
        const dateSet = dates ? new Set(dates.map(dayKey)) : null;
        const periodLogs = allLogs
          .filter(l => !dateSet || dateSet.has(l.dayKey))
          .slice()
          .sort((a, b) => (b.tsStart || 0) - (a.tsStart || 0));

        const logCount = periodLogs.length;
        const completedCount = periodLogs.filter(l => l.completed !== false).length;
        const avgBlockSec = logCount
          ? periodLogs.reduce((a, l) => a + (l.durSec || 0), 0) / logCount
          : (agg.sessions > 0 ? agg.sec / agg.sessions : 0);
        const compPct = logCount ? Math.round((completedCount / logCount) * 100) : (agg.sessions > 0 ? 100 : 0);
        const ratedLogs = periodLogs.filter(l => l.rating);
        const deepCount = ratedLogs.filter(l => l.rating === "deep").length;
        const deepVal = ratedLogs.length ? `${Math.round((deepCount / ratedLogs.length) * 100)}%` : "Unrated";

        const filteredLogs = periodLogs.filter(l => {
          if (logFilter === "partial") return l.completed === false;
          if (logFilter === "deep" || logFilter === "good" || logFilter === "distracted") return l.rating === logFilter;
          return true;
        });

        const filterPillsHtml = periodLogs.length ? `
          <div class="av-log-filters">
            <button class="av-lf-btn${logFilter === "all" ? " on" : ""}" data-lf="all">All (${periodLogs.length})</button>
            <button class="av-lf-btn${logFilter === "deep" ? " on" : ""}" data-lf="deep">Deep (${periodLogs.filter(l => l.rating === "deep").length})</button>
            <button class="av-lf-btn${logFilter === "good" ? " on" : ""}" data-lf="good">Good (${periodLogs.filter(l => l.rating === "good").length})</button>
            <button class="av-lf-btn${logFilter === "distracted" ? " on" : ""}" data-lf="distracted">Drift (${periodLogs.filter(l => l.rating === "distracted").length})</button>
            <button class="av-lf-btn${logFilter === "partial" ? " on" : ""}" data-lf="partial">Partial (${periodLogs.filter(l => l.completed === false).length})</button>
          </div>` : "";

        let bodyHtml = "";
        if (filteredLogs.length) {
          const visibleLogs = filteredLogs.slice(0, logLimit);
          const moreBtn = filteredLogs.length > logLimit
            ? `<button class="av-log-more" data-act="moreLogs">Show ${Math.min(40, filteredLogs.length - logLimit)} more (${filteredLogs.length - logLimit} remaining)</button>`
            : "";
          bodyHtml = filterPillsHtml + `<div class="av-ledger">` + visibleLogs.map(l => {
            const title = [l.subject, l.taskTitle].filter(Boolean).join(" · ") || (l.mode === "stopwatch" ? "Open Tracking" : "Focus Block");
            const timeStr = fmtTimeRange(l.tsStart, l.tsEnd);
            const dObj = parseDayKey(l.dayKey);
            const dateBadge = range === "today" ? timeStr : `${MONTHS_SHORT[dObj.getMonth()]} ${dObj.getDate()} · ${timeStr}`;
            const r = l.rating || "";
            return `
              <div class="av-log-row">
                <div class="av-log-main">
                  <span class="av-log-dot ${l.completed === false ? "part" : "ok"}"></span>
                  <div class="av-log-txt">
                    <div class="av-log-title" title="${esc(title)}">${esc(title)}</div>
                    <div class="av-log-meta">${esc(dateBadge || l.mode || "Focus")}${sessionFilter === "all" && l.sessionName ? ` · ${esc(l.sessionName)}` : ""}</div>
                  </div>
                </div>
                <div class="av-log-right">
                  <span class="av-log-dur">${fmtDur(l.durSec)}</span>
                  <div class="av-rate-grp" data-log-id="${esc(l.id)}">
                    <button class="av-rate-btn${r === "deep" ? " on-deep" : ""}" data-rate="deep">Deep</button>
                    <button class="av-rate-btn${r === "good" ? " on-good" : ""}" data-rate="good">Good</button>
                    <button class="av-rate-btn${r === "distracted" ? " on-distracted" : ""}" data-rate="distracted">Drift</button>
                  </div>
                </div>
              </div>`;
          }).join("") + moreBtn + `</div>`;
        } else {
          bodyHtml = filterPillsHtml + `
            <div class="av-empty">
              <strong>${periodLogs.length ? "No blocks match this filter" : "No blocks logged in this range"}</strong>
              <span>${periodLogs.length ? "Pick All above to inspect every session." : "Completed blocks appear here for deep-focus quality tagging."}</span>
            </div>`;
        }

        auditCard.innerHTML = `
          <div class="av-card-hd">
            <div class="av-card-title-grp">
              <div class="av-card-h">Session log</div>
            </div>
            <div class="av-hm-right">
              ${streakBadge}
              <div class="av-mini-seg" data-grp="audit">
                <button data-val="heatmap">Heatmap</button>
                <button data-val="ledger" class="active">Log</button>
              </div>
            </div>
          </div>
          <div class="av-audit-stats">
            <div class="av-stat-box"><span class="av-stat-k">Avg block</span><span class="av-stat-v">${avgBlockSec > 0 ? fmtDur(avgBlockSec) : "—"}</span></div>
            <div class="av-stat-box"><span class="av-stat-k">Completion</span><span class="av-stat-v">${agg.sessions > 0 || logCount > 0 ? `${compPct}%` : "—"}</span></div>
            <div class="av-stat-box"><span class="av-stat-k">Deep focus</span><span class="av-stat-v">${deepVal}</span></div>
          </div>
          ${bodyHtml}
        `;
      }

      function computeRenderKey(st) {
        const hist = getHistoryMap(st);
        const dates = getPeriodDates();
        const aggKey = dates
          ? dates.map(d => `${dayKey(d)}:${hist[dayKey(d)]?.sec || 0}`).join(",")
          : `all:${Object.keys(hist).length}:${Object.values(hist).reduce((a, x) => a + (x?.sec || 0), 0)}`;
        const logs = st.sessionLogs || [];
        const logSig = logs.length + ":" + logs.slice(0, 16).map(l => `${l.id}:${l.rating || ""}`).join("|");
        return [
          st.theme || "dark", st.goal || 4, st.examDate || "", st.examTargetHours || 40, st.examLabel || "",
          JSON.stringify(st.milestones || []), st.milestoneSummary?.combinedReqDaily || 0,
          st.activeSession || "", sampleMode ? "1" : "0",
          range, depthMode, hmWeeksMode, dayKey(anchorDate), sessionFilter, subjectFilter || "",
          heroMode, allocMode, flowMode, auditMode, logFilter, logLimit,
          aggKey, logSig, st.streakData?.streak || 0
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

        if (summaryWrap && bentoWrap) {
          const isSum = depthMode === "summary";
          summaryWrap.style.display = isSum ? "flex" : "none";
          bentoWrap.style.display = isSum ? "none" : "flex";
        }
        if (depthMode === "summary") {
          renderSummaryMode(st, rawHist, hist, rawAgg, agg, prevAgg, dates);
          return;
        }

        renderHero(agg, prevAgg, dates);
        renderAlloc(rawAgg, st, dates);
        renderTarget(st, hist, agg, dates);
        renderFlow(st, hist, agg);
        renderAudit(st, hist, agg, dates);
      }

      subjChip.addEventListener("click", () => { subjectFilter = null; render(true); });

      container.addEventListener("click", (e) => {
        const subjEl = e.target.closest("[data-subj]");
        if (subjEl && subjEl.dataset.subj) {
          const picked = subjEl.dataset.subj;
          subjectFilter = (subjectFilter === picked) ? null : picked;
          render(true);
          return;
        }
        const depthBtn = e.target.closest("#avDepthSeg button");
        if (depthBtn && depthBtn.dataset.depth) {
          depthMode = depthBtn.dataset.depth === "deep" ? "deep" : "summary";
          try { localStorage.setItem("dailo.avDepth", depthMode); } catch (_) { }
          render(true);
          return;
        }
        const rangeBtn = e.target.closest("#avRangeSeg button");
        if (rangeBtn) { range = rangeBtn.dataset.range; render(true); return; }
        const miniBtn = e.target.closest(".av-mini-seg button");
        if (miniBtn) {
          const grp = miniBtn.parentElement.dataset.grp;
          const val = miniBtn.dataset.val;
          if (grp === "hero") heroMode = val;
          else if (grp === "alloc") allocMode = val;
          else if (grp === "flow") flowMode = val;
          else if (grp === "audit") auditMode = val;
          else if (grp === "hmspan") hmWeeksMode = val;
          render(true);
          return;
        }
        const jumpEl = e.target.closest("[data-jump]");
        if (jumpEl && jumpEl.dataset.jump) {
          anchorDate = parseDayKey(jumpEl.dataset.jump);
          range = "today";
          render(true);
          return;
        }
        const rateBtn = e.target.closest(".av-rate-btn");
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
        const lfBtn = e.target.closest(".av-lf-btn");
        if (lfBtn && lfBtn.dataset.lf) {
          logFilter = lfBtn.dataset.lf;
          logLimit = 40;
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
            if (sampleMode && sampleData) {
              target.rating = nextR;
              render(true);
            } else if (api && api.cmd) {
              api.cmd("tagLastSession", { id, rating: nextR });
              target.rating = nextR;
              render(true);
            }
          }
          return;
        }
        const actEl = e.target.closest("[data-act]");
        if (!actEl) return;
        const act = actEl.dataset.act;
        if (act === "prev") stepDate(-1);
        else if (act === "next") stepDate(1);
        else if (act === "moreLogs") { logLimit += 40; render(true); }
        else if (act === "switchToDeep") {
          depthMode = "deep";
          try { localStorage.setItem("dailo.avDepth", "deep"); } catch (_) { }
          render(true);
        } else if (act === "goDeepTimeline") {
          depthMode = "deep";
          flowMode = "timeline";
          try { localStorage.setItem("dailo.avDepth", "deep"); } catch (_) { }
          render(true);
        } else if (act === "copyBrief" || act === "copyAiPrompt") {
          const txt = lastComputedBrief ? (act === "copyAiPrompt" ? lastComputedBrief.aiPromptText : lastComputedBrief.markdownSummary) : "";
          if (txt && navigator.clipboard) {
            navigator.clipboard.writeText(txt).then(() => {
              const orig = actEl.textContent;
              actEl.textContent = "Copied ✓";
              setTimeout(() => { actEl.textContent = orig; }, 1600);
            }).catch(() => { });
          }
        }
        else if (act === "sample") { sampleMode = !sampleMode; render(true); }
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
            const rows = ["Date,Start,End,Subject,Task,Mode,DurationSec,Completed,Rating"];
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
                l.rating || ""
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

      sessionSel.addEventListener("change", () => {
        sessionFilter = sessionSel.value;
        render(true);
      });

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
        playEntrance() {
          rootEl.classList.remove("entering");
          void rootEl.offsetWidth;
          rootEl.classList.add("entering");
          clearTimeout(rootEl._entTimer);
          rootEl._entTimer = setTimeout(() => rootEl.classList.remove("entering"), 450);
          requestAnimationFrame(() => { if (typeof lastFlowRenderer === "function") lastFlowRenderer(); });
        },
        stepDate,
        closeConfirm() { confirmBg.classList.remove("open"); },
        isConfirmOpen() { return confirmBg.classList.contains("open"); }
      };
    }
  };
})();
