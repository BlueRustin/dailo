(() => {
  const CSS = `
    .av-root {
      --av-surface: color-mix(in srgb, var(--panel, #1E1E21) 76%, #0D0E10);
      --av-surface2: color-mix(in srgb, var(--panel2, #26262A) 72%, #131417);
      --av-well: #0B0C0E;
      --av-border: rgba(255, 255, 255, 0.068);
      --av-border2: rgba(255, 255, 255, 0.13);
      --av-divider: rgba(255, 255, 255, 0.052);
      --av-ink: var(--ink, #F2F2EE);
      --av-ink2: var(--ink2, #9A9BA2);
      --av-ink3: var(--ink3, #5E6068);
      --av-accent: var(--accent, #3B82F6);
      --av-emerald: #34D399;
      --av-amber: #F59E0B;
      --av-rose: #F43F5E;
      --av-radius: 13px;
      --av-mono: "JetBrains Mono", "Cascadia Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

      flex: 1 1 auto;
      min-height: 0;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: 9px;
      padding: 4px 16px 14px;
      color: var(--av-ink);
      font-family: var(--font, "Inter", system-ui, sans-serif);
      overflow-y: auto;
      overflow-x: hidden;
      position: relative;
    }
    .av-root::-webkit-scrollbar { width: 4px; height: 4px; }
    .av-root::-webkit-scrollbar-track { background: transparent; }
    .av-root::-webkit-scrollbar-thumb { background: var(--av-border2); border-radius: 99px; }

    :root:not([data-theme="dark"]) .av-root {
      --av-surface: #FFFFFF;
      --av-surface2: #F4F5F7;
      --av-well: #F8F9FB;
      --av-border: rgba(15, 23, 42, 0.08);
      --av-border2: rgba(15, 23, 42, 0.16);
      --av-divider: rgba(15, 23, 42, 0.06);
      --av-emerald: #059669;
      --av-amber: #D97706;
    }

    /* Controls Bar */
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
      background: var(--av-surface);
      border: 1px solid var(--av-border);
      border-radius: 8px;
      padding: 2px;
      gap: 2px;
    }
    .av-icon-btn {
      width: 22px;
      height: 22px;
      border-radius: 6px;
      display: grid;
      place-items: center;
      color: var(--av-ink2);
      transition: background 0.12s ease, color 0.12s ease;
    }
    .av-icon-btn:hover:not(:disabled) { background: var(--av-surface2); color: var(--av-ink); }
    .av-icon-btn:disabled { opacity: 0.3; cursor: default; }
    .av-icon-btn svg { width: 12px; height: 12px; }

    .av-seg button {
      padding: 3px 9px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 550;
      color: var(--av-ink3);
      transition: background 0.14s ease, color 0.14s ease;
      white-space: nowrap;
    }
    .av-seg button:hover { color: var(--av-ink2); }
    .av-seg button.active {
      background: var(--av-surface2);
      color: var(--av-ink);
      box-shadow: inset 0 0 0 1px var(--av-border2);
    }

    .av-mini-seg {
      display: inline-flex;
      align-items: center;
      background: var(--av-well);
      border: 1px solid var(--av-border);
      border-radius: 7px;
      padding: 2px;
      gap: 1px;
      flex: 0 0 auto;
    }
    .av-mini-seg button {
      padding: 2px 7px;
      border-radius: 5px;
      font-size: 10px;
      font-weight: 600;
      color: var(--av-ink3);
      transition: background 0.14s ease, color 0.14s ease;
      white-space: nowrap;
    }
    .av-mini-seg button:hover { color: var(--av-ink2); }
    .av-mini-seg button.active {
      background: var(--av-surface2);
      color: var(--av-ink);
      box-shadow: inset 0 0 0 1px var(--av-border);
    }

    .av-date-wrap { position: relative; display: inline-flex; align-items: center; }
    .av-date-input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
    .av-pill-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 26px;
      padding: 0 9px;
      border-radius: 8px;
      background: var(--av-surface);
      border: 1px solid var(--av-border);
      font-size: 11px;
      font-weight: 550;
      color: var(--av-ink2);
      transition: background 0.13s ease, border-color 0.13s ease, color 0.13s ease;
      white-space: nowrap;
    }
    .av-pill-btn:hover { background: var(--av-surface2); border-color: var(--av-border2); color: var(--av-ink); }
    .av-pill-btn.active {
      background: color-mix(in srgb, var(--av-accent) 16%, var(--av-surface));
      border-color: color-mix(in srgb, var(--av-accent) 42%, transparent);
      color: var(--av-ink);
    }
    .av-pill-btn.solid {
      background: var(--av-ink);
      color: var(--av-well);
      border-color: transparent;
      font-weight: 650;
    }
    .av-pill-btn.solid:hover { filter: brightness(0.92); color: var(--av-well); background: var(--av-ink); }
    .av-pill-btn.danger:hover {
      background: rgba(244, 63, 94, 0.12);
      border-color: rgba(244, 63, 94, 0.35);
      color: #FB7185;
    }
    .av-pill-btn svg { width: 12px; height: 12px; flex: 0 0 auto; }

    .av-select {
      height: 26px;
      padding: 0 22px 0 9px;
      border-radius: 8px;
      background: var(--av-surface);
      border: 1px solid var(--av-border);
      font-size: 11px;
      font-weight: 550;
      color: var(--av-ink);
      cursor: pointer;
      appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='%23888888' stroke-width='2.2' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 7px center;
    }
    .av-select:hover { border-color: var(--av-border2); }
    .av-select option { background: #141518; color: #F2F2EE; }

    .av-subj-chip {
      display: none;
      align-items: center;
      gap: 5px;
      height: 26px;
      padding: 0 8px;
      border-radius: 8px;
      background: color-mix(in srgb, var(--av-accent) 16%, var(--av-surface));
      border: 1px solid color-mix(in srgb, var(--av-accent) 42%, transparent);
      font-size: 10.5px;
      font-weight: 600;
      color: var(--av-ink);
      cursor: pointer;
    }
    .av-subj-chip.show { display: inline-flex; }

    /* Unified Compact Cards — Never stretch into empty caves */
    .av-bento, .av-summary-wrap {
      flex: 0 0 auto;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .av-tier1 {
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 1.08fr) minmax(0, 0.92fr);
      gap: 9px;
      align-items: stretch;
    }
    .av-tier2 {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 1.05fr);
      gap: 9px;
      align-items: stretch;
    }
    .av-sum-top {
      display: grid;
      grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.92fr) minmax(0, 1.08fr);
      gap: 9px;
      align-items: stretch;
    }
    @media (max-width: 1060px) {
      .av-tier1, .av-sum-top { grid-template-columns: 1fr 1fr; }
      .av-tier1 > :last-child, .av-sum-top > :last-child { grid-column: 1 / -1; }
      .av-tier2 { grid-template-columns: 1fr; }
    }
    @media (max-width: 680px) {
      .av-tier1, .av-sum-top { grid-template-columns: 1fr; }
    }

    .av-card {
      background: var(--av-surface);
      border: 1px solid var(--av-border);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.025);
      border-radius: var(--av-radius);
      padding: 13px 15px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
      position: relative;
      transition: border-color 0.16s ease, box-shadow 0.2s ease;
    }
    .av-card:hover {
      border-color: var(--av-border2);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04), 0 10px 26px -18px rgba(0, 0, 0, 0.55);
    }
    .av-card.av-well-card {
      background: linear-gradient(180deg, color-mix(in srgb, var(--av-surface) 92%, #000), var(--av-surface));
    }

    .av-root.entering .av-card {
      animation: avCardIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .av-root.entering .av-card:nth-child(1) { animation-delay: 0.01s; }
    .av-root.entering .av-card:nth-child(2) { animation-delay: 0.04s; }
    .av-root.entering .av-card:nth-child(3) { animation-delay: 0.07s; }
    @keyframes avCardIn {
      from { opacity: 0; transform: translateY(5px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .av-card-hd {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex: 0 0 auto;
    }
    .av-eyebrow {
      font-family: var(--av-mono);
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      color: var(--av-ink3);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .av-card-h {
      font-size: 12px;
      font-weight: 600;
      letter-spacing: -0.015em;
      color: var(--av-ink);
    }
    .av-card-sub {
      font-size: 10.5px;
      color: var(--av-ink3);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Micro KPI + Sparkline + Delta */
    .av-kpi-band {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .av-kpi-row { display: flex; align-items: baseline; gap: 7px; flex-wrap: wrap; }
    .av-kpi {
      font-size: 24px;
      font-weight: 500;
      letter-spacing: -0.04em;
      line-height: 1;
      color: var(--av-ink);
      font-variant-numeric: tabular-nums;
    }
    .av-kpi-unit {
      font-size: 12px;
      font-weight: 500;
      color: var(--av-ink3);
      font-variant-numeric: tabular-nums;
    }
    .av-delta {
      font-family: var(--av-mono);
      font-size: 9.5px;
      font-weight: 600;
      padding: 2px 6px;
      border-radius: 5px;
      background: var(--av-surface2);
      border: 1px solid var(--av-border);
      color: var(--av-ink2);
      font-variant-numeric: tabular-nums;
    }
    .av-delta.up { background: rgba(52, 211, 153, 0.12); border-color: rgba(52, 211, 153, 0.25); color: var(--av-emerald); }
    .av-delta.down { background: rgba(244, 63, 94, 0.12); border-color: rgba(244, 63, 94, 0.25); color: #FB7185; }
    .av-spark-wrap {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;
      flex: 0 0 auto;
    }
    .av-spark-lbl {
      font-family: var(--av-mono);
      font-size: 9px;
      color: var(--av-ink3);
      letter-spacing: 0.03em;
    }

    /* Pulse-Style Segmented Vertical Tick Bar */
    .av-tick-bar {
      display: flex;
      align-items: center;
      gap: 2.5px;
      height: 14px;
      width: 100%;
    }
    .av-tick {
      flex: 1 1 0;
      height: 100%;
      border-radius: 1.5px;
      background: rgba(255, 255, 255, 0.075);
      transition: transform 0.12s ease, opacity 0.14s ease;
    }
    :root:not([data-theme="dark"]) .av-tick { background: rgba(15, 23, 42, 0.09); }
    .av-tick:hover { transform: scaleY(1.22); }

    .av-inline-legend {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 10.5px;
      color: var(--av-ink2);
    }
    .av-leg-item {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
    }
    .av-leg-item:hover { color: var(--av-ink); }
    .av-sq-dot { width: 6px; height: 6px; border-radius: 1.5px; flex: 0 0 auto; }

    /* Ultra-Slim Vertical Pill Bars (Hero Volume) */
    .av-pillbars {
      margin-top: auto;
      padding-top: 6px;
      display: flex;
      align-items: flex-end;
      gap: 5px;
      height: 76px;
    }
    .av-pbar-col {
      flex: 1;
      min-width: 0;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      gap: 4px;
      cursor: pointer;
    }
    .av-pbar-track {
      flex: 1;
      width: 5px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.055);
      display: flex;
      align-items: flex-end;
      overflow: hidden;
    }
    :root:not([data-theme="dark"]) .av-pbar-track { background: rgba(15, 23, 42, 0.07); }
    .av-pbar-fill {
      width: 100%;
      min-height: 3px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.16);
      transition: height 0.3s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.14s ease;
    }
    .av-pbar-fill.has { background: #71717A; }
    .av-pbar-fill.active { background: var(--av-accent); box-shadow: 0 0 8px color-mix(in srgb, var(--av-accent) 45%, transparent); }
    .av-pbar-col:hover .av-pbar-fill { background: var(--av-ink); }
    .av-pbar-lbl {
      font-family: var(--av-mono);
      font-size: 8.5px;
      color: var(--av-ink3);
      font-variant-numeric: tabular-nums;
      line-height: 1;
    }
    .av-pbar-col.is-cur .av-pbar-lbl { color: var(--av-ink); font-weight: 700; }

    .av-cmp-wrap {
      margin-top: auto;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      align-items: end;
      height: 76px;
    }
    .av-cmp-item { display: flex; flex-direction: column; gap: 5px; }
    .av-cmp-meta {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 10.5px;
      color: var(--av-ink3);
    }
    .av-cmp-val { font-size: 12.5px; font-weight: 600; color: var(--av-ink); font-variant-numeric: tabular-nums; }
    .av-cmp-bar-bg {
      height: 22px;
      border-radius: 6px;
      background: var(--av-well);
      border: 1px solid var(--av-border);
      overflow: hidden;
      display: flex;
    }
    .av-cmp-bar { height: 100%; border-radius: 5px; transition: width 0.3s ease; }
    .av-cmp-bar.prev {
      background: repeating-linear-gradient(-55deg, rgba(255,255,255,0.16) 0 4px, rgba(255,255,255,0.05) 4px 8px);
    }
    .av-cmp-bar.cur { background: var(--av-accent); }

    /* Allocation Hairline Table */
    .av-alloc-list { display: flex; flex-direction: column; gap: 3px; }
    .av-alloc-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 5px 6px;
      margin: 0 -6px;
      border-radius: 7px;
      border-bottom: 1px solid var(--av-divider);
      cursor: pointer;
      transition: background 0.12s ease;
    }
    .av-alloc-row:last-child { border-bottom: none; }
    .av-alloc-row:hover { background: var(--av-surface2); }
    .av-alloc-row.is-filter { background: color-mix(in srgb, var(--av-accent) 14%, var(--av-surface2)); }
    .av-alloc-name { display: flex; align-items: center; gap: 7px; min-width: 0; font-size: 11px; font-weight: 550; color: var(--av-ink); }
    .av-alloc-name span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .av-dot { width: 6px; height: 6px; border-radius: 1.5px; flex: 0 0 auto; }
    .av-alloc-val { font-family: var(--av-mono); font-size: 10.5px; font-weight: 600; color: var(--av-ink2); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .av-alloc-pct { color: var(--av-ink3); margin-left: 6px; font-size: 10px; }

    .av-alloc-foot {
      margin-top: auto;
      padding-top: 7px;
      border-top: 1px solid var(--av-divider);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--av-mono);
      font-size: 9.5px;
      color: var(--av-ink3);
      gap: 8px;
    }
    .av-alloc-foot strong { color: var(--av-ink); font-weight: 600; }

    /* Target Radial Dial + Slim Day Strip */
    .av-stepper {
      display: inline-flex;
      align-items: center;
      background: var(--av-well);
      border: 1px solid var(--av-border);
      border-radius: 7px;
      padding: 1px 2px;
      gap: 3px;
    }
    .av-stepper button {
      width: 18px; height: 18px; border-radius: 5px;
      display: grid; place-items: center; font-size: 12px; font-weight: 600;
      color: var(--av-ink2);
    }
    .av-stepper button:hover { background: var(--av-surface2); color: var(--av-ink); }
    .av-stepper span { font-family: var(--av-mono); font-size: 10px; font-weight: 600; padding: 0 3px; color: var(--av-ink); font-variant-numeric: tabular-nums; }

    .av-dial-grid {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 12px;
      align-items: center;
      margin-top: auto;
    }
    .av-dial-box {
      position: relative;
      width: 98px;
      height: 82px;
      display: grid;
      place-items: center;
      flex: 0 0 auto;
    }
    .av-dial-center {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding-top: 8px;
      pointer-events: none;
    }
    .av-dial-pct { font-size: 18px; font-weight: 600; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; line-height: 1; }
    .av-dial-sub { font-family: var(--av-mono); font-size: 8.5px; color: var(--av-ink3); margin-top: 3px; }
    .av-dial-side {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
    }
    .av-streak-inline {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 10.5px;
      color: var(--av-ink2);
      font-variant-numeric: tabular-nums;
    }
    .av-streak-inline strong { color: var(--av-ink); font-weight: 600; }
    .av-week-strip {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 4px;
      align-items: end;
      height: 44px;
    }
    .av-day-cap {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      gap: 3px;
      cursor: pointer;
    }
    .av-day-well {
      flex: 1;
      width: 5px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.06);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
    }
    .av-day-fill { width: 100%; border-radius: 99px; background: var(--av-ink2); transition: height 0.28s ease; }
    .av-day-fill.met { background: var(--av-accent); }
    .av-day-cap.is-selected .av-day-well { box-shadow: 0 0 0 1px var(--av-accent); }
    .av-day-lbl { font-family: var(--av-mono); font-size: 8.5px; color: var(--av-ink3); line-height: 1; }
    .av-day-cap.is-today .av-day-lbl { color: var(--av-accent); font-weight: 700; }

    /* Bottom Left: Editorial Smooth Spline Chart + Timeline */
    .av-ed-hd {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex: 0 0 auto;
    }
    .av-ed-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
    .av-ed-legend {
      display: flex;
      align-items: center;
      gap: 9px;
      font-family: var(--av-mono);
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--av-ink3);
    }
    .av-ed-leg-row { display: inline-flex; align-items: center; gap: 4px; }
    .av-ed-sq { width: 6px; height: 6px; border-radius: 50%; flex: 0 0 auto; }

    .av-ed-stage {
      height: 175px;
      position: relative;
      background: var(--av-well);
      border: 1px solid var(--av-border);
      border-radius: 10px;
      padding: 6px 6px 2px;
    }
    .av-ed-svg {
      width: 100%;
      height: 100%;
      display: block;
      cursor: crosshair;
      overflow: visible;
    }
    .av-spec-strip {
      margin-top: auto;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      padding-top: 7px;
      border-top: 1px solid var(--av-divider);
      flex: 0 0 auto;
    }
    .av-spec-cell { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .av-spec-k { font-family: var(--av-mono); font-size: 8.5px; color: var(--av-ink3); text-transform: uppercase; letter-spacing: 0.05em; }
    .av-spec-v { font-size: 11.5px; font-weight: 600; color: var(--av-ink); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    /* Compact 24h Chronological Track */
    .av-tl-wrap {
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 0 0 auto;
    }
    .av-tl-track {
      position: relative;
      height: 30px;
      border-radius: 8px;
      background: var(--av-well);
      border: 1px solid var(--av-border);
      overflow: hidden;
    }
    .av-tl-tickline { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--av-divider); pointer-events: none; }
    .av-tl-block {
      position: absolute;
      top: 5px;
      bottom: 5px;
      border-radius: 4px;
      background: #9CA3B0;
      cursor: pointer;
      transition: transform 0.12s ease, filter 0.12s ease;
    }
    .av-tl-block.r-deep { background: var(--av-emerald); }
    .av-tl-block.r-good { background: var(--av-accent); }
    .av-tl-block.r-distracted { background: var(--av-amber); }
    .av-tl-block.is-part {
      background: repeating-linear-gradient(135deg, rgba(156,163,176,0.3) 0 3px, rgba(156,163,176,0.08) 3px 6px);
      border: 1px dashed rgba(156,163,176,0.5);
    }
    .av-tl-block:hover { transform: scaleY(1.12); filter: brightness(1.15); z-index: 4; }
    .av-tl-axis {
      position: relative;
      height: 12px;
      font-family: var(--av-mono);
      font-size: 8.5px;
      color: var(--av-ink3);
    }
    .av-tl-axis span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
    .av-tl-axis span:first-child { transform: translateX(0); }
    .av-tl-axis span:last-child { transform: translateX(-100%); }

    /* Apps list inside Flow card */
    .av-apps-list { display: flex; flex-direction: column; gap: 6px; max-height: 190px; overflow-y: auto; }

    /* Bottom Right: Strict 10px Micro-Heatmap (NEVER chunky boxes) */
    .av-hm-right { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
    .av-streak-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 8px;
      border-radius: 99px;
      background: var(--av-well);
      border: 1px solid var(--av-border);
      font-family: var(--av-mono);
      font-size: 9.5px;
      font-weight: 600;
      color: var(--av-ink2);
      font-variant-numeric: tabular-nums;
    }
    .av-streak-badge.hot { color: var(--av-ink); border-color: rgba(52, 211, 153, 0.3); }
    .av-streak-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--av-ink3); }
    .av-streak-badge.hot .av-streak-dot { background: var(--av-emerald); box-shadow: 0 0 6px var(--av-emerald); }

    .av-hm-frame {
      background: var(--av-well);
      border: 1px solid var(--av-border);
      border-radius: 10px;
      padding: 10px 11px 9px;
      overflow-x: auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .av-hm-frame::-webkit-scrollbar { height: 3px; }
    .av-hm-frame::-webkit-scrollbar-thumb { background: var(--av-border2); border-radius: 99px; }
    .av-hm-inner {
      display: flex;
      flex-direction: column;
      gap: 4px;
      width: 100%;
    }
    .av-hm-months {
      display: flex;
      justify-content: space-between;
      padding-left: 24px;
      font-family: var(--av-mono);
      font-size: 8.5px;
      color: var(--av-ink3);
      line-height: 1;
      width: 100%;
    }
    .av-hm-months span { width: 10px; flex: 0 0 10px; overflow: visible; white-space: nowrap; }
    .av-hm-body { display: flex; gap: 5px; align-items: flex-start; width: 100%; }
    .av-hm-days {
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-family: var(--av-mono);
      font-size: 8px;
      color: var(--av-ink3);
      width: 19px;
      flex: 0 0 19px;
    }
    .av-hm-days span { height: 10px; line-height: 10px; }
    .av-hm-days span.hl { color: var(--av-ink); font-weight: 700; }
    .av-hm-cols { display: flex; justify-content: space-between; flex: 1 1 auto; min-width: 0; }
    .av-hm-col { display: flex; flex-direction: column; gap: 3px; }
    .av-hm-cell {
      width: 10px;
      height: 10px;
      flex: 0 0 10px;
      border-radius: 2px;
      background: #17191D;
      border: 1px solid rgba(255, 255, 255, 0.035);
      cursor: pointer;
      transition: transform 0.1s ease, border-color 0.1s ease, opacity 0.12s ease;
    }
    .av-hm-cell.sm { width: 9px; height: 9px; flex: 0 0 9px; }
    :root:not([data-theme="dark"]) .av-hm-cell { background: #E9ECEF; border-color: rgba(0,0,0,0.04); }
    .av-hm-cell.lv1 { background: #2D323B; border-color: rgba(255,255,255,0.05); }
    .av-hm-cell.lv2 { background: #525966; border-color: rgba(255,255,255,0.08); }
    .av-hm-cell.lv3 { background: #949CA9; border-color: rgba(255,255,255,0.14); }
    .av-hm-cell.lv4 { background: #F4F4F5; border-color: #FFFFFF; box-shadow: 0 0 6px rgba(255,255,255,0.22); }
    :root:not([data-theme="dark"]) .av-hm-cell.lv1 { background: #CBD5E1; }
    :root:not([data-theme="dark"]) .av-hm-cell.lv2 { background: #94A3B8; }
    :root:not([data-theme="dark"]) .av-hm-cell.lv3 { background: #475569; }
    :root:not([data-theme="dark"]) .av-hm-cell.lv4 { background: #0F172A; border-color: #0F172A; }

    .av-hm-cell.dim { opacity: 0.15; }
    .av-hm-cell:hover:not(.future) { transform: scale(1.3); border-color: var(--av-emerald); z-index: 3; opacity: 1; }
    .av-hm-cell.sel { border-color: var(--av-accent); box-shadow: 0 0 0 1px var(--av-accent); }
    .av-hm-cell.future { opacity: 0.18; pointer-events: none; }

    .av-hm-meta-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 10.5px;
      color: var(--av-ink3);
      flex-wrap: wrap;
    }
    .av-hm-summary strong { color: var(--av-ink); font-weight: 600; }
    .av-hm-legend {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-family: var(--av-mono);
      font-size: 8.5px;
    }
    .av-hm-legend i { width: 9px; height: 9px; border-radius: 2px; display: inline-block; cursor: pointer; }
    .av-hm-readout {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 5px 9px;
      border-radius: 7px;
      background: var(--av-well);
      border: 1px solid var(--av-border);
      font-size: 10.5px;
      color: var(--av-ink2);
      font-variant-numeric: tabular-nums;
    }
    .av-hm-readout strong { color: var(--av-ink); font-weight: 600; }

    /* Compact Metrics Trio & Ledger Rows */
    .av-trio {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
    }
    .av-trio-cell {
      padding: 6px 8px;
      border-radius: 8px;
      background: var(--av-well);
      border: 1px solid var(--av-border);
      display: flex;
      flex-direction: column;
      gap: 1px;
    }
    .av-trio-k { font-family: var(--av-mono); font-size: 8.5px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--av-ink3); }
    .av-trio-v { font-size: 12.5px; font-weight: 600; color: var(--av-ink); font-variant-numeric: tabular-nums; }

    .av-ledger {
      display: flex;
      flex-direction: column;
      max-height: 175px;
      overflow-y: auto;
      padding-right: 2px;
    }
    .av-ledger::-webkit-scrollbar { width: 3px; }
    .av-ledger::-webkit-scrollbar-thumb { background: var(--av-border2); border-radius: 99px; }
    .av-log-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 5px 4px;
      border-bottom: 1px solid var(--av-divider);
    }
    .av-log-row:last-child { border-bottom: none; }
    .av-log-main { display: flex; align-items: center; gap: 7px; min-width: 0; flex: 1; }
    .av-log-dot { width: 5px; height: 5px; border-radius: 50%; flex: 0 0 auto; }
    .av-log-dot.ok { background: var(--av-emerald); }
    .av-log-dot.part { background: var(--av-amber); }
    .av-log-title { font-size: 11px; font-weight: 550; color: var(--av-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .av-log-meta { font-family: var(--av-mono); font-size: 9.5px; color: var(--av-ink3); font-variant-numeric: tabular-nums; white-space: nowrap; flex: 0 0 auto; }
    .av-log-right { display: flex; align-items: center; gap: 7px; flex: 0 0 auto; }
    .av-log-dur { font-family: var(--av-mono); font-size: 10.5px; font-weight: 600; color: var(--av-ink2); font-variant-numeric: tabular-nums; }
    .av-rate-grp {
      display: inline-flex;
      background: var(--av-well);
      border: 1px solid var(--av-border);
      border-radius: 6px;
      padding: 1px;
      gap: 1px;
    }
    .av-rate-btn { padding: 1.5px 5px; border-radius: 4px; font-size: 9px; font-weight: 600; color: var(--av-ink3); }
    .av-rate-btn:hover { color: var(--av-ink); }
    .av-rate-btn.on-deep { background: rgba(52, 211, 153, 0.18); color: var(--av-emerald); }
    .av-rate-btn.on-good { background: rgba(59, 130, 246, 0.2); color: #60A5FA; }
    .av-rate-btn.on-distracted { background: rgba(245, 158, 11, 0.2); color: var(--av-amber); }

    .av-log-filters { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .av-lf-btn {
      padding: 2px 7px;
      border-radius: 6px;
      font-size: 9.5px;
      font-weight: 600;
      color: var(--av-ink3);
      background: var(--av-well);
      border: 1px solid var(--av-border);
    }
    .av-lf-btn:hover { color: var(--av-ink); }
    .av-lf-btn.on { color: var(--av-ink); border-color: var(--av-accent); background: color-mix(in srgb, var(--av-accent) 16%, transparent); }
    .av-log-more {
      margin-top: 6px;
      padding: 5px;
      border-radius: 6px;
      font-size: 10px;
      font-weight: 600;
      color: var(--av-ink2);
      background: var(--av-well);
      border: 1px solid var(--av-border);
      text-align: center;
    }

    /* Summary Brief Line & Footer */
    .av-verdict-line {
      font-size: 11px;
      line-height: 1.45;
      color: var(--av-ink2);
      padding-top: 6px;
      border-top: 1px solid var(--av-divider);
    }
    .av-pulse-foot {
      margin-top: auto;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7px;
      padding-top: 4px;
    }
    .av-pulse-foot .av-pill-btn { justify-content: center; height: 27px; }

    /* Empty + Tooltip + Modal */
    .av-empty {
      padding: 18px 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 4px;
      color: var(--av-ink3);
      font-size: 11px;
    }
    .av-empty strong { color: var(--av-ink2); font-weight: 600; font-size: 11.5px; }

    .av-tip {
      position: fixed;
      z-index: 9999;
      pointer-events: none;
      padding: 5px 9px;
      border-radius: 7px;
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
      background: var(--av-surface);
      border: 1px solid var(--av-border2);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      color: var(--av-ink);
    }
    .av-modal h3 { font-size: 13.5px; font-weight: 700; letter-spacing: -0.02em; }
    .av-modal p { font-size: 11.5px; color: var(--av-ink2); line-height: 1.45; }
    .av-modal-acts { display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px; }
    .av-btn-sec {
      padding: 6px 12px; border-radius: 8px; font-size: 11.5px; font-weight: 600;
      background: var(--av-surface2); color: var(--av-ink); border: 1px solid var(--av-border);
    }
    .av-btn-danger {
      padding: 6px 12px; border-radius: 8px; font-size: 11.5px; font-weight: 600;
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

  function smoothSplinePath(pts, maxY) {
    if (!pts || !pts.length) return "";
    if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = Math.min(maxY, p1.y + (p2.y - p0.y) / 6);
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = Math.min(maxY, p2.y - (p3.y - p1.y) / 6);
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  function buildSparklineSvg(values, color = "#3B82F6") {
    const arr = (Array.isArray(values) && values.length >= 2) ? values : [0, 0];
    const W = 58, H = 20, pad = 2;
    const min = Math.min(...arr);
    const max = Math.max(min + 0.01, ...arr);
    const pts = arr.map((v, i) => ({
      x: pad + (i / (arr.length - 1)) * (W - pad * 2),
      y: pad + (H - pad * 2) - ((v - min) / (max - min)) * (H - pad * 2)
    }));
    const d = smoothSplinePath(pts, H - pad);
    const area = `${d} L ${pts[pts.length - 1].x.toFixed(1)} ${H} L ${pts[0].x.toFixed(1)} ${H} Z`;
    const gid = `sp_${Math.random().toString(36).slice(2, 7)}`;
    const last = pts[pts.length - 1];
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:visible;display:block;">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity="0.28"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
      <path d="${area}" fill="url(#${gid})"/>
      <path d="${d}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="2" fill="${color}"/>
    </svg>`;
  }

  function buildRadialDialSvg(pct, centerTop, centerSub, accentCol = "#3B82F6") {
    const cx = 49, cy = 44, rIn = 31, rOut = 39, totalTicks = 32;
    const clamped = Math.max(0, Math.min(100, pct || 0));
    const litTicks = Math.round((clamped / 100) * totalTicks);
    const startDeg = -212;
    const spanDeg = 244;
    let lines = "";
    for (let i = 0; i < totalTicks; i++) {
      const deg = startDeg + (i / (totalTicks - 1)) * spanDeg;
      const rad = (deg * Math.PI) / 180;
      const x1 = cx + Math.cos(rad) * rIn;
      const y1 = cy + Math.sin(rad) * rIn;
      const x2 = cx + Math.cos(rad) * rOut;
      const y2 = cy + Math.sin(rad) * rOut;
      const isLit = i < litTicks;
      const col = isLit ? (i >= litTicks - 2 ? "#93C5FD" : accentCol) : "rgba(128,128,136,0.22)";
      lines += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`;
    }
    return `
      <div class="av-dial-box">
        <svg width="98" height="82" viewBox="0 0 98 82">${lines}</svg>
        <div class="av-dial-center">
          <span class="av-dial-pct">${esc(centerTop)}</span>
          <span class="av-dial-sub">${esc(centerSub)}</span>
        </div>
      </div>`;
  }

  function buildTickMeterHtml(items, denomSec, slotCount = 42, clickSubjects = false) {
    const denom = Math.max(1, denomSec || 1);
    const ticks = [];
    for (const item of items) {
      const n = item.sec > 0 ? Math.max(1, Math.round((item.sec / denom) * slotCount)) : 0;
      for (let i = 0; i < n && ticks.length < slotCount; i++) ticks.push(item);
    }
    while (ticks.length < slotCount) ticks.push(null);
    return `<div class="av-tick-bar">` + ticks.map(t => {
      if (!t) return `<span class="av-tick"></span>`;
      const filterAttr = (clickSubjects && t.rawName && t.rawName !== "Other") ? ` data-subj="${esc(t.rawName)}"` : "";
      const pct = Math.round((t.sec / denom) * 100);
      return `<span class="av-tick" style="background:${t.col}"${filterAttr} data-tip-main="${esc(t.label)} · ${fmtDur(t.sec)}" data-tip-sub="${pct}%"></span>`;
    }).join("") + `</div>`;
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
        const mins = offset === 0 ? [45, 50, 35, 40, 25, 30][b] : [35, 45, 50, 60, 40][(b + seed) % 5];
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
            <div class="av-sum-top">
              <section class="av-card av-well-card" id="avBriefCard"></section>
              <section class="av-card" id="avSumTargetCard"></section>
              <section class="av-card" id="avSumQualityCard"></section>
            </div>
            <section class="av-card" id="avSumMixCard"></section>
          </div>

          <div class="av-bento" id="avBentoWrap">
            <div class="av-tier1">
              <section class="av-card av-well-card" id="avHeroCard"></section>
              <section class="av-card" id="avAllocCard"></section>
              <section class="av-card" id="avTargetCard"></section>
            </div>
            <div class="av-tier2">
              <section class="av-card av-well-card" id="avFlowCard"></section>
              <section class="av-card av-well-card" id="avAuditCard"></section>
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
      const sumQualityCard = container.querySelector("#avSumQualityCard");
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

      function buildMicroHeatmap(st, hist, weeks, opts = {}) {
        const smCell = !!opts.compact;
        const today = startOfDay(new Date());
        const todayMonIdx = (today.getDay() + 6) % 7;
        const endSunday = addDays(today, 6 - todayMonIdx);
        const startMon = addDays(endSunday, -(weeks * 7 - 1));
        const goalSec = Math.max(1800, Number(st.goal || 4) * 3600);
        const selKey = dayKey(anchorDate);

        const topSubjectFor = (entry) => {
          const entries = Object.entries(entry?.tasks || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
          return entries[0] ? `${entries[0][0]} (${fmtDur(entries[0][1])})` : "";
        };

        let monthLabels = [];
        let lastM = -1;
        let colsHtml = "";
        let activeDays = 0;
        let goalsMet = 0;
        let totalSecWindow = 0;
        let busiest = { sec: 0, date: today };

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
              if (sec > busiest.sec) busiest = { sec, date: d };
            }
            const ratio = sec / goalSec;
            const lv = sec <= 0 ? 0 : ratio < 0.25 ? 1 : ratio < 0.55 ? 2 : ratio < 0.9 ? 3 : 4;
            const longDate = `${DAYS_LONG[d.getDay()]}, ${MONTHS_LONG[d.getMonth()]} ${d.getDate()}`;
            const topSubj = topSubjectFor(entry);
            const pctGoal = goalSec > 0 ? Math.round((sec / goalSec) * 100) : 0;
            const subLine = [`${sess} ${sess === 1 ? "session" : "sessions"}`, sec > 0 ? `${pctGoal}% goal` : "Rest", topSubj].filter(Boolean).join(" · ");
            cells += `<div class="av-hm-cell${smCell ? " sm" : ""}${lv ? ` lv${lv}` : ""}${isFuture ? " future" : ""}${dk === selKey ? " sel" : ""}" data-lv="${lv}" data-dow="${r}" data-jump="${isFuture ? "" : esc(dk)}" data-rdate="${esc(longDate)}" data-rmain="${esc(fmtDur(sec))}" data-rsub="${esc(subLine)}" data-tip-main="${esc(longDate)} · ${fmtDur(sec)}" data-tip-sub="${esc(subLine)}"></div>`;
          }
          colsHtml += `<div class="av-hm-col">${cells}</div>`;
        }

        const selEntry = hist[selKey] || { sec: 0, sessions: 0 };
        const selTop = topSubjectFor(selEntry);
        const selSess = selEntry.sessions || 0;
        const defLeft = `${DAYS_SHORT[anchorDate.getDay()]}, ${MONTHS_SHORT[anchorDate.getMonth()]} ${anchorDate.getDate()} · <strong>${fmtDur(selEntry.sec)}</strong>`;
        const defRight = [`${selSess} ${selSess === 1 ? "session" : "sessions"}`, selTop].filter(Boolean).join(" · ");
        const busiestStr = busiest.sec > 0 ? ` · Peak ${MONTHS_SHORT[busiest.date.getMonth()]} ${busiest.date.getDate()} (${fmtDur(busiest.sec)})` : "";
        const colW = smCell ? "9px" : "10px";

        const frameHtml = `
          <div class="av-hm-frame">
            <div class="av-hm-inner">
              <div class="av-hm-months">${monthLabels.map(m => `<span style="width:${colW};flex:0 0 ${colW}">${esc(m)}</span>`).join("")}</div>
              <div class="av-hm-body">
                <div class="av-hm-days" data-hm-days>
                  <span data-dow="0">M</span><span></span><span data-dow="2">W</span><span></span><span data-dow="4">F</span><span></span><span></span>
                </div>
                <div class="av-hm-cols">${colsHtml}</div>
              </div>
            </div>
          </div>
          <div class="av-hm-meta-bar">
            <span class="av-hm-summary"><strong>${fmtDur(totalSecWindow)}</strong> · ${activeDays} active days${esc(busiestStr)}</span>
            <div class="av-hm-legend" data-hm-legend title="Hover intensity square to filter">
              <span>0</span>
              <i class="av-hm-cell" data-filter-lv="0"></i>
              <i class="av-hm-cell lv1" data-filter-lv="1"></i>
              <i class="av-hm-cell lv2" data-filter-lv="2"></i>
              <i class="av-hm-cell lv3" data-filter-lv="3"></i>
              <i class="av-hm-cell lv4" data-filter-lv="4"></i>
              <span>${Number(st.goal || 4)}h+</span>
            </div>
          </div>
          <div class="av-hm-readout">
            <span data-hm-rleft>${defLeft}</span>
            <span class="av-card-sub" data-hm-rright>${esc(defRight)}</span>
          </div>`;

        return { frameHtml, defLeft, defRight, goalsMet, spanStart: `${startMon.getDate()} ${MONTHS_SHORT[startMon.getMonth()]}`, spanEnd: `${today.getDate()} ${MONTHS_SHORT[today.getMonth()]}` };
      }

      function bindMicroHeatmapEvents(hostEl, defLeft, defRight) {
        const rLeft = hostEl.querySelector("[data-hm-rleft]");
        const rRight = hostEl.querySelector("[data-hm-rright]");
        const daysAxis = hostEl.querySelector("[data-hm-days]");
        const allCells = hostEl.querySelectorAll(".av-hm-cols .av-hm-cell");
        allCells.forEach(cell => {
          cell.addEventListener("mouseenter", () => {
            if (rLeft) rLeft.innerHTML = `${esc(cell.dataset.rdate)} · <strong>${esc(cell.dataset.rmain)}</strong>`;
            if (rRight) rRight.textContent = cell.dataset.rsub || "";
            if (daysAxis) daysAxis.querySelectorAll("span[data-dow]").forEach(s => s.classList.toggle("hl", s.dataset.dow === cell.dataset.dow));
          });
        });
        hostEl.querySelector(".av-hm-cols")?.addEventListener("mouseleave", () => {
          if (rLeft) rLeft.innerHTML = defLeft;
          if (rRight) rRight.textContent = defRight;
          if (daysAxis) daysAxis.querySelectorAll("span.hl").forEach(s => s.classList.remove("hl"));
        });
        hostEl.querySelectorAll("[data-hm-legend] i[data-filter-lv]").forEach(sw => {
          sw.addEventListener("mouseenter", () => {
            const lv = sw.dataset.filterLv;
            allCells.forEach(c => c.classList.toggle("dim", !c.classList.contains("future") && c.dataset.lv !== lv));
          });
          sw.addEventListener("mouseleave", () => allCells.forEach(c => c.classList.remove("dim")));
        });
      }

      function renderHero(agg, prevAgg, dates, hist) {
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

        const sparkVals = [];
        const todayRef = anchorDate > startOfDay(new Date()) ? startOfDay(new Date()) : anchorDate;
        for (let i = 6; i >= 0; i--) sparkVals.push((hist[dayKey(addDays(todayRef, -i))]?.sec || 0) / 3600);

        let peakText = "";
        if (agg.days.length) {
          const peak = agg.days.reduce((best, cur) => (cur.sec > best.sec ? cur : best), agg.days[0]);
          if (peak && peak.sec > 0) {
            peakText = range === "today" ? `${agg.sessions} ${agg.sessions === 1 ? "block" : "blocks"}` : `Peak ${MONTHS_SHORT[peak.date.getMonth()]} ${peak.date.getDate()} (${fmtDur(peak.sec)})`;
          }
        }
        const subParts = [range === "today" ? `${agg.sessions} ${agg.sessions === 1 ? "session" : "sessions"}` : `Avg ${fmtDur(avgDay)}/d`, peakText].filter(Boolean);

        let barsHtml = "";
        if (heroMode === "bars") {
          let columns = [];
          if (range === "today") {
            for (let b = 0; b < 12; b++) {
              const h1 = b * 2, h2 = h1 + 1;
              const sec = (agg.hourly[h1] || 0) + (agg.hourly[h2] || 0);
              columns.push({ label: b % 2 === 0 ? fmtHourShort(h1) : "", tipMain: `${pad2(h1)}:00–${pad2(h1 + 2)}:00 · ${fmtDur(sec)}`, tipSub: sec > 0 ? "2-hour block" : "Empty", sec, dayClick: null, isCur: new Date().getHours() === h1 || new Date().getHours() === h2 });
            }
          } else if (range === "week" && dates) {
            const todayKey = dayKey(startOfDay(new Date()));
            columns = dates.map(d => {
              const dk = dayKey(d);
              const entry = agg.days.find(x => x.key === dk);
              return { label: DAYS_SHORT[d.getDay()].slice(0, 3), tipMain: `${DAYS_SHORT[d.getDay()]}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()} · ${fmtDur(entry?.sec || 0)}`, tipSub: `${entry?.sessions || 0} sessions`, sec: entry?.sec || 0, dayClick: dk, isCur: dk === todayKey };
            });
          } else if (range === "month" && dates) {
            for (let i = 0; i < dates.length; i += 2) {
              const d1 = dates[i], d2 = dates[i + 1];
              const e1 = agg.days.find(x => x.key === dayKey(d1));
              const e2 = d2 ? agg.days.find(x => x.key === dayKey(d2)) : null;
              columns.push({ label: i % 6 === 0 ? `${MONTHS_SHORT[d1.getMonth()]} ${d1.getDate()}` : "", tipMain: `${MONTHS_SHORT[d1.getMonth()]} ${d1.getDate()}${d2 ? `–${d2.getDate()}` : ""} · ${fmtDur((e1?.sec || 0) + (e2?.sec || 0))}`, tipSub: "Click to inspect", sec: (e1?.sec || 0) + (e2?.sec || 0), dayClick: dayKey(d2 || d1), isCur: i >= dates.length - 2 });
            }
          } else {
            const now = startOfDay(new Date());
            for (let m = 9; m >= 0; m--) {
              const md = new Date(now.getFullYear(), now.getMonth() - m, 1);
              let sec = 0, sess = 0;
              for (const x of agg.days) {
                if (x.date.getFullYear() === md.getFullYear() && x.date.getMonth() === md.getMonth()) { sec += x.sec; sess += x.sessions; }
              }
              columns.push({ label: MONTHS_SHORT[md.getMonth()], tipMain: `${MONTHS_SHORT[md.getMonth()]} ${md.getFullYear()} · ${fmtDur(sec)}`, tipSub: `${sess} sessions`, sec, dayClick: null, isCur: m === 0 });
            }
          }

          const maxBar = Math.max(1, ...columns.map(c => c.sec));
          barsHtml = `<div class="av-pillbars">` + columns.map(c => {
            const hPct = c.sec > 0 ? Math.max(12, Math.round((c.sec / maxBar) * 100)) : 5;
            return `<div class="av-pbar-col${c.isCur ? " is-cur" : ""}" data-tip-main="${esc(c.tipMain)}" data-tip-sub="${esc(c.tipSub)}" data-jump="${esc(c.dayClick || "")}"><div class="av-pbar-track"><div class="av-pbar-fill${c.sec > 0 ? " has" : ""}${c.isCur && c.sec > 0 ? " active" : ""}" style="height:${hPct}%"></div></div><span class="av-pbar-lbl">${esc(c.label)}</span></div>`;
          }).join("") + `</div>`;
        } else {
          const maxCmp = Math.max(1, total, prevTotal);
          const curW = Math.max(total > 0 ? 10 : 4, Math.round((total / maxCmp) * 100));
          const cmpPrevVal = range === "all" ? fmtDur(avgDay) : fmtDur(prevTotal);
          const cmpPrevW = Math.max((range === "all" ? avgDay : prevTotal) > 0 ? 10 : 4, Math.round(((range === "all" ? avgDay : prevTotal) / maxCmp) * 100));
          barsHtml = `
            <div class="av-cmp-wrap">
              <div class="av-cmp-item">
                <div class="av-cmp-meta"><span>${range === "all" ? "Active avg" : "Previous"}</span><span class="av-cmp-val">${cmpPrevVal}</span></div>
                <div class="av-cmp-bar-bg"><div class="av-cmp-bar prev" style="width:${cmpPrevW}%"></div></div>
              </div>
              <div class="av-cmp-item">
                <div class="av-cmp-meta"><span>Current</span><span class="av-cmp-val">${fmtDur(total)}</span></div>
                <div class="av-cmp-bar-bg"><div class="av-cmp-bar cur" style="width:${curW}%"></div></div>
              </div>
            </div>`;
        }

        heroCard.innerHTML = `
          <div class="av-card-hd">
            <span class="av-eyebrow">Focus output</span>
            <div class="av-mini-seg" data-grp="hero">
              <button data-val="bars" class="${heroMode === "bars" ? "active" : ""}">Bars</button>
              <button data-val="compare" class="${heroMode === "compare" ? "active" : ""}">Compare</button>
            </div>
          </div>
          <div class="av-kpi-band">
            <div>
              <div class="av-kpi-row">
                <div class="av-kpi">${fmtDur(total)}</div>
                ${deltaBadge}
              </div>
              <div class="av-card-sub" style="margin-top:4px;">${esc(subParts.join(" · ") || "Ready to focus")}</div>
            </div>
            <div class="av-spark-wrap">
              ${buildSparklineSvg(sparkVals, "#3B82F6")}
              <span class="av-spark-lbl">7d trend</span>
            </div>
          </div>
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
            ${buildTickMeterHtml([], 1, 38, false)}
            <div class="av-empty">
              <strong>No ${allocMode} recorded</strong>
              <span>Run a timer or preview Sample.</span>
            </div>`;
        } else {
          const top = entries.slice(0, 4);
          const restSec = entries.slice(4).reduce((a, [, v]) => a + v, 0);
          if (restSec > 0) top.push(["Other", restSec]);

          const tickItems = top.map(([name, sec], idx) => ({
            rawName: name,
            label: allocMode === "modes" ? (name[0].toUpperCase() + name.slice(1)) : name,
            sec,
            col: PALETTE[idx % PALETTE.length]
          }));

          const tickHtml = buildTickMeterHtml(tickItems, sum, 38, allocMode === "subjects");
          const listHtml = `<div class="av-alloc-list">` + tickItems.slice(0, 4).map(it => {
            const pct = Math.round((it.sec / sum) * 100);
            const isSel = allocMode === "subjects" && subjectFilter === it.rawName;
            const filterAttr = (allocMode === "subjects" && it.rawName !== "Other") ? ` data-subj="${esc(it.rawName)}"` : "";
            return `
              <div class="av-alloc-row${isSel ? " is-filter" : ""}"${filterAttr}>
                <div class="av-alloc-name"><span class="av-dot" style="background:${it.col}"></span><span>${esc(it.label)}</span></div>
                <div class="av-alloc-val">${fmtDur(it.sec)}<span class="av-alloc-pct">${pct}%</span></div>
              </div>`;
          }).join("") + `</div>`;

          const cal = computeCalibrationForState(st, dates);
          const topTask = Object.entries(agg.items || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])[0];
          const footLeft = topTask ? `TOP: ${topTask[0].slice(0, 22)}${topTask[0].length > 22 ? "…" : ""} (${fmtDur(topTask[1])})` : `${entries.length} ACTIVE`;
          const footRight = cal ? `EST ${cal.ratio}× (${cal.avgActMin}m/${cal.avgEstMin}m)` : "100% TRACKED";
          bodyHtml = `${tickHtml}${listHtml}<div class="av-alloc-foot"><span>${esc(footLeft)}</span><strong>${esc(footRight)}</strong></div>`;
        }

        allocCard.innerHTML = `
          <div class="av-card-hd">
            <span class="av-eyebrow">Allocation</span>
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
                 data-tip-sub="${fillPct}% of ${goalHours}h goal">
              <div class="av-day-well"><div class="av-day-fill${met ? " met" : ""}" style="height:${sec > 0 ? Math.max(10, fillPct) : 0}%"></div></div>
              <span class="av-day-lbl">${lbl[0]}</span>
            </div>`;
        }).join("");

        const ms = st.milestoneSummary;
        let examSub = "Daily target pace";
        if (ms && Array.isArray(ms.active) && ms.active.length) {
          const n = ms.nearest;
          examSub = n.daysLeft < 0 ? `${n.title} (${Math.abs(n.daysLeft)}d over)` : `${n.title} in ${n.daysLeft}d · ${ms.combinedReqDaily.toFixed(1)}h/d`;
        } else {
          const exam = (!Array.isArray(st.milestones) || !st.milestones.length) ? computeExamSummary(st, hist) : null;
          if (exam) examSub = exam.daysLeft < 0 ? `${exam.label} (${Math.abs(exam.daysLeft)}d over)` : `${exam.label} in ${exam.daysLeft}d · ${exam.reqDaily.toFixed(1)}h/d`;
        }

        targetEl.innerHTML = `
          <div class="av-card-hd">
            <span class="av-eyebrow">Pacing &amp; streak</span>
            <div class="av-stepper" title="Adjust daily focus goal">
              <button data-act="goalDown">−</button>
              <span>${goalHours}h/d</span>
              <button data-act="goalUp">+</button>
            </div>
          </div>
          <div class="av-kpi-band">
            <div>
              <div class="av-kpi-row">
                <div class="av-kpi">${fmtHoursCompact(agg.sec)}</div>
                <span class="av-delta">${streak}d streak · Best ${bestStreak}d${lvl.graceActive ? " · Grace" : ""}</span>
              </div>
              <div class="av-card-sub" style="margin-top:4px;">of ${fmtHoursCompact(targetSec)} goal · ${esc(examSub)}</div>
            </div>
          </div>
          <div class="av-dial-grid">
            ${buildRadialDialSvg(pct, `${pct}%`, `${fmtHoursCompact(agg.sec)}/${fmtHoursCompact(targetSec)}`, "#3B82F6")}
            <div class="av-dial-side">
              <div class="av-streak-inline">
                <span>Week rhythm</span>
                <strong>${goalHours}h target</strong>
              </div>
              <div class="av-week-strip">${capsHtml}</div>
            </div>
          </div>
        `;
      }

      function renderTarget(st, hist, agg, dates) {
        renderTargetInto(targetCard, st, hist, agg, dates);
      }

      let lastComputedBrief = null;
      function buildRecentRowsHtml(filteredLogs, allowedSet, filterKey, maxRows) {
        const scoped = filteredLogs
          .filter(l => !allowedSet || allowedSet.has(l.dayKey))
          .slice()
          .sort((a, b) => (b.tsStart || 0) - (a.tsStart || 0));
        const matched = scoped.filter(l => {
          if (filterKey === "partial") return l.completed === false;
          if (filterKey === "deep" || filterKey === "good" || filterKey === "distracted") return l.rating === filterKey;
          return true;
        });
        const pills = scoped.length ? `
          <div class="av-log-filters">
            <button class="av-lf-btn${filterKey === "all" ? " on" : ""}" data-lf="all">All (${scoped.length})</button>
            <button class="av-lf-btn${filterKey === "deep" ? " on" : ""}" data-lf="deep">Deep (${scoped.filter(l => l.rating === "deep").length})</button>
            <button class="av-lf-btn${filterKey === "good" ? " on" : ""}" data-lf="good">Good (${scoped.filter(l => l.rating === "good").length})</button>
            <button class="av-lf-btn${filterKey === "distracted" ? " on" : ""}" data-lf="distracted">Drift (${scoped.filter(l => l.rating === "distracted").length})</button>
            <button class="av-lf-btn${filterKey === "partial" ? " on" : ""}" data-lf="partial">Partial (${scoped.filter(l => l.completed === false).length})</button>
          </div>` : "";
        if (!matched.length) {
          return {
            pills,
            counts: { total: scoped.length },
            listHtml: `<div class="av-empty"><strong>${scoped.length ? "No matching blocks" : "No sessions recorded in this period"}</strong><span>${scoped.length ? "Pick All to inspect every block." : "Start a Pomodoro or Stopwatch block to see telemetry."}</span></div>`
          };
        }
        const visible = matched.slice(0, maxRows);
        const moreBtn = matched.length > maxRows
          ? `<button class="av-log-more" data-act="moreLogs">Show ${Math.min(40, matched.length - maxRows)} more (${matched.length - maxRows} left)</button>`
          : "";
        const rowsHtml = visible.map(l => {
          const title = [l.subject, l.taskTitle].filter(Boolean).join(" · ") || "Focus Block";
          const dObj = parseDayKey(l.dayKey);
          const timeBadge = range === "today" ? fmtTimeRange(l.tsStart, l.tsEnd) : `${MONTHS_SHORT[dObj.getMonth()]} ${dObj.getDate()} · ${fmtTimeRange(l.tsStart, l.tsEnd)}`;
          const r = l.rating || "";
          return `
            <div class="av-log-row">
              <div class="av-log-main">
                <span class="av-log-dot ${l.completed === false ? "part" : "ok"}"></span>
                <div class="av-log-title" title="${esc(title)}">${esc(title)}</div>
                <span class="av-log-meta">${esc(timeBadge || l.mode || "Focus")}</span>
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
        }).join("");
        return { pills, counts: { total: scoped.length }, listHtml: `<div class="av-ledger">${rowsHtml}${moreBtn}</div>` };
      }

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
              agg, prevAgg, logs: filteredLogs, history: hist, allowedDayKeys: allowedSet,
              goalHours: st.goal || 4, streakData: st.streakData || {}, milestoneSummary: st.milestoneSummary || null,
              calibration: cal, range, rangeLabel: rLabel, workspaceLabel: wsName
            })
          : { headline: `${fmtDur(agg.sec)} logged`, bullets: [], markdownSummary: "", aiPromptText: "", metrics: { totalSec: agg.sec, goalPct: 0, deltaPct: null, primeWindow: "—", deepPct: null, completionPct: 100, longestSec: 0 } };
        lastComputedBrief = brief;

        const m = brief.metrics;
        const deltaBadge = m.deltaPct !== null
          ? `<span class="av-delta ${m.deltaPct >= 0 ? "up" : "down"}">${m.deltaPct >= 0 ? "+" : ""}${m.deltaPct}%</span>`
          : `<span class="av-delta">${agg.sessions} blocks</span>`;

        const sparkVals = [];
        const todayRef = anchorDate > startOfDay(new Date()) ? startOfDay(new Date()) : anchorDate;
        for (let i = 6; i >= 0; i--) sparkVals.push((hist[dayKey(addDays(todayRef, -i))]?.sec || 0) / 3600);

        const subEntries = Object.entries(rawAgg.tasks || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
        const sumSub = subEntries.reduce((a, [, v]) => a + v, 0);
        const topSub = subEntries.slice(0, 4).map(([name, sec], idx) => ({ rawName: name, label: name, sec, col: PALETTE[idx % PALETTE.length] }));
        const legHtml = topSub.length
          ? `<div class="av-inline-legend">` + topSub.slice(0, 3).map(it => {
              const pct = Math.round((it.sec / Math.max(1, sumSub)) * 100);
              return `<span class="av-leg-item" data-subj="${esc(it.rawName)}"><span class="av-sq-dot" style="background:${it.col}"></span>${esc(it.label)} <strong>${pct}%</strong></span>`;
            }).join("") + `</div>`
          : `<div class="av-card-sub">No subject breakdown yet</div>`;

        briefCard.innerHTML = `
          <div class="av-card-hd">
            <span class="av-eyebrow">Focus pulse · ${esc(wsName)}</span>
            <span class="av-card-sub">${esc(rLabel)}</span>
          </div>
          <div class="av-kpi-band">
            <div>
              <div class="av-kpi-row">
                <div class="av-kpi">${fmtDur(m.totalSec)}</div>
                ${deltaBadge}
              </div>
              <div class="av-card-sub" style="margin-top:4px;">${agg.sessions} ${agg.sessions === 1 ? "session" : "sessions"}${m.longestSec > 0 ? ` · Longest ${fmtDur(m.longestSec)}` : ""}</div>
            </div>
            <div class="av-spark-wrap">
              ${buildSparklineSvg(sparkVals, "#3B82F6")}
              <span class="av-spark-lbl">7d pulse</span>
            </div>
          </div>
          ${buildTickMeterHtml(topSub, Math.max(1, sumSub), 40, true)}
          ${legHtml}
          <div class="av-verdict-line">${esc(brief.headline)}</div>
          <div class="av-pulse-foot">
            <button class="av-pill-btn" data-act="copyBrief" title="Copy Markdown brief">Copy Brief</button>
            <button class="av-pill-btn solid" data-act="switchToDeep" title="Open full telemetry charts">Deep Dive →</button>
          </div>
        `;

        renderTargetInto(sumTargetCard, st, hist, agg, dates);

        // Card 3: Compact 22-week 9px Consistency Matrix + 3 micro telemetry counters
        const hm = buildMicroHeatmap(st, hist, 22, { compact: true });
        sumQualityCard.innerHTML = `
          <div class="av-card-hd">
            <span class="av-eyebrow">Consistency · 22w</span>
            <span class="av-card-sub">${hm.goalsMet} ${hm.goalsMet === 1 ? "goal" : "goals"} met</span>
          </div>
          <div class="av-trio">
            <div class="av-trio-cell"><span class="av-trio-k">Prime</span><span class="av-trio-v">${esc(m.primeWindow)}</span></div>
            <div class="av-trio-cell"><span class="av-trio-k">Completion</span><span class="av-trio-v">${agg.sessions > 0 ? `${m.completionPct ?? 100}%` : "—"}</span></div>
            <div class="av-trio-cell"><span class="av-trio-k">Deep Share</span><span class="av-trio-v">${m.deepPct !== null ? `${m.deepPct}%` : "Unrated"}</span></div>
          </div>
          ${hm.frameHtml}
        `;
        bindMicroHeatmapEvents(sumQualityCard, hm.defLeft, hm.defRight);

        // Bottom unified slim session strip (zero duplication)
        const ledger = buildRecentRowsHtml(filteredLogs, allowedSet, logFilter, 6);
        sumMixCard.innerHTML = `
          <div class="av-card-hd">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="av-eyebrow">Recent sessions</span>
              ${ledger.pills}
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <button class="av-pill-btn" data-act="copyAiPrompt" title="Copy structured telemetry prompt for AI">AI Prompt</button>
              <button class="av-pill-btn" data-act="goDeepTimeline" title="Open 24h timeline chart">Timeline →</button>
            </div>
          </div>
          ${ledger.listHtml}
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
            tlStage = `<div class="av-empty"><strong>No timed blocks on ${tlDate ? `${MONTHS_SHORT[tlDate.getMonth()]} ${tlDate.getDate()}` : "this day"}</strong><span>Completed Pomodoro, Tracking, or Countdown blocks appear here.</span></div>`;
          } else {
            const ticks = [];
            for (let h = startHr; h <= endHr; h += 2) {
              ticks.push({ h, left: ((h * 60 - startHr * 60) / spanMin) * 100 });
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

            const showCompactRows = auditMode !== "ledger" && rawBlocks.length > 0;
            const rowsHtml = showCompactRows
              ? `<div class="av-ledger" style="max-height:112px;">` + rawBlocks.slice().reverse().slice(0, 5).map(b => {
                  const lbl = [b.subject, b.taskTitle].filter(Boolean).join(" · ") || "Focus Block";
                  const rDot = b.rating === "deep" ? "#34D399" : b.rating === "good" ? "#3B82F6" : b.rating === "distracted" ? "#F59E0B" : "#71717A";
                  return `
                    <div class="av-log-row" style="cursor:pointer;" data-tl-id="${esc(b.id || "")}" title="Click to cycle rating">
                      <div class="av-log-main">
                        <span class="av-log-dot" style="background:${rDot}"></span>
                        <span class="av-log-meta">${esc(fmtMin(b.startMin))}–${esc(fmtMin(b.endMin))}</span>
                        <div class="av-log-title">${esc(lbl)}</div>
                      </div>
                      <span class="av-log-dur">${fmtDur(b.durSec)}</span>
                    </div>`;
                }).join("") + `</div>`
              : "";

            tlStage = `
              <div class="av-tl-wrap">
                <div class="av-tl-track">${tickLinesHtml}${blocksHtml}</div>
                <div class="av-tl-axis">${axisHtml}</div>
              </div>
              ${rowsHtml}`;
          }

          const tlDateLbl = tlDate ? `${DAYS_SHORT[tlDate.getDay()]} ${MONTHS_SHORT[tlDate.getMonth()]} ${tlDate.getDate()}` : targetDk;
          const spanStr = blocks.length ? `${fmtMin(blocks[0].startMin)} – ${fmtMin(blocks[blocks.length - 1].endMin)}` : "—";

          flowCard.innerHTML = `
            <div class="av-ed-hd">
              <span class="av-eyebrow">Timeline · ${esc(tlDateLbl)}</span>
              ${flowToggleHtml}
            </div>
            ${tlStage}
            <div class="av-spec-strip">
              <div class="av-spec-cell"><span class="av-spec-k">Window</span><span class="av-spec-v">${esc(spanStr)}</span></div>
              <div class="av-spec-cell"><span class="av-spec-k">Blocks</span><span class="av-spec-v">${rawBlocks.length} · ${fmtDur(totalSec)}</span></div>
              <div class="av-spec-cell"><span class="av-spec-k">Longest</span><span class="av-spec-v">${longestSec > 0 ? fmtDur(longestSec) : "—"}</span></div>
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
            for (const [app, sec] of Object.entries(usage[k] || {})) appTotals[app] = (appTotals[app] || 0) + sec;
          }
          const rows = Object.entries(appTotals).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 6);
          const totalAppSec = rows.reduce((a, [, v]) => a + v, 0);

          let stageHtml = "";
          if (!rows.length) {
            stageHtml = `<div class="av-empty"><strong>No focus app telemetry</strong><span>Tracks foreground windows strictly while a timer runs.</span></div>`;
          } else {
            const tickItems = rows.map(([app, sec], i) => ({ label: app, sec, col: PALETTE[i % PALETTE.length] }));
            stageHtml = buildTickMeterHtml(tickItems, Math.max(1, totalAppSec), 40, false) +
              `<div class="av-alloc-list">` + rows.map(([app, sec], i) => {
                const pct = Math.round((sec / totalAppSec) * 100);
                return `
                  <div class="av-alloc-row" style="cursor:default;">
                    <div class="av-alloc-name"><span class="av-dot" style="background:${PALETTE[i % PALETTE.length]}"></span><span>${esc(app)}</span></div>
                    <div class="av-alloc-val">${fmtDur(sec)}<span class="av-alloc-pct">${pct}%</span></div>
                  </div>`;
              }).join("") + `</div>`;
          }

          flowCard.innerHTML = `
            <div class="av-ed-hd">
              <span class="av-eyebrow">Active focus windows</span>
              ${flowToggleHtml}
            </div>
            ${stageHtml}
            <div class="av-spec-strip">
              <div class="av-spec-cell"><span class="av-spec-k">Tracked</span><span class="av-spec-v">${fmtDur(totalAppSec)}</span></div>
              <div class="av-spec-cell"><span class="av-spec-k">Top App</span><span class="av-spec-v">${rows[0] ? esc(rows[0][0]) : "—"}</span></div>
              <div class="av-spec-cell"><span class="av-spec-k">Scope</span><span class="av-spec-v">${rows.length} windows</span></div>
            </div>`;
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
        let titleTxt = "Trajectory";
        let legendLabels = ["ACTUAL", "PACE", "PRIOR"];

        if (flowMode === "trajectory") {
          if (range === "all") {
            titleTxt = "10m trajectory";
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
          } else {
            const winDays = range === "week" ? 7 : range === "month" ? 30 : 14;
            titleTxt = `${winDays}d trajectory`;
            let cumAct = 0, cumPrev = 0;
            const dailyPace = (exam && exam.daysLeft > 0) ? Math.max(goalHours, exam.reqDaily) : goalHours;
            const prevHist = [];
            for (let i = winDays - 1; i >= 0; i--) prevHist.push((hist[dayKey(addDays(end, -i - winDays))]?.sec || 0) / 3600);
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
              metaRows.push({ title: `${DAYS_SHORT[d.getDay()]}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`, actDayH: dayH, cumAct, cumGoal, cumPrev, jumpKey: dk });
            }
            legendLabels = ["ACTUAL", exam && exam.daysLeft > 0 ? "REQ" : "GOAL", `PREV ${winDays}D`];
          }
        } else {
          titleTxt = "Hourly curve";
          legendLabels = ["AVG", "PACE", "14D BASE"];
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
            metaRows.push({ title: `${pad2(h)}:00–${pad2(h)}:59`, actDayH: hrH, cumAct: cumA, cumGoal: paceAtHr, cumPrev: cumB, jumpKey: null });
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
        const primeLabel = peakHrIdx >= 0 ? `${fmtHourShort(peakHrIdx)} (${hrCnt[peakHrIdx] ? `${Math.round((hrDeep[peakHrIdx] / hrCnt[peakHrIdx]) * 100)}% deep` : "peak"})` : "—";

        const colActual = isDark ? "#F4F4F5" : "#0F172A";
        const colTarget = isDark ? "#34D399" : "#059669";
        const colBase = isDark ? "#3B82F6" : "#2563EB";
        const gridStroke = isDark ? "rgba(255,255,255,0.05)" : "rgba(15,23,42,0.06)";
        const axisText = isDark ? "rgba(255,255,255,0.38)" : "rgba(15,23,42,0.45)";

        flowCard.innerHTML = `
          <div class="av-ed-hd">
            <span class="av-eyebrow">${titleTxt}</span>
            <div class="av-ed-right">
              <div class="av-ed-legend">
                <span class="av-ed-leg-row"><span class="av-ed-sq" style="background:${colActual}"></span>${legendLabels[0]}</span>
                <span class="av-ed-leg-row"><span class="av-ed-sq" style="background:${colTarget}"></span>${legendLabels[1]}</span>
                <span class="av-ed-leg-row"><span class="av-ed-sq" style="background:${colBase}"></span>${legendLabels[2]}</span>
              </div>
              ${flowToggleHtml}
            </div>
          </div>
          <div class="av-ed-stage" id="avEdStage"></div>
          <div class="av-spec-strip">
            <div class="av-spec-cell"><span class="av-spec-k">Cumulative</span><span class="av-spec-v" id="avEdSpecAct">${sActual[sActual.length - 1].toFixed(1)}h</span></div>
            <div class="av-spec-cell"><span class="av-spec-k">Target Pace</span><span class="av-spec-v" id="avEdSpecTgt">${sTarget[sTarget.length - 1].toFixed(1)}h</span></div>
            <div class="av-spec-cell"><span class="av-spec-k">Prime Window</span><span class="av-spec-v" id="avEdReadout">${esc(primeLabel)}</span></div>
          </div>
        `;

        const stageEl = flowCard.querySelector("#avEdStage");
        const readoutEl = flowCard.querySelector("#avEdReadout");
        const specActEl = flowCard.querySelector("#avEdSpecAct");
        const specTgtEl = flowCard.querySelector("#avEdSpecTgt");

        const drawVectorChart = () => {
          const rect = stageEl.getBoundingClientRect();
          if (rect.width < 40 || rect.height < 40) return;
          const W = Math.max(260, Math.round(rect.width) - 12);
          const H = Math.max(150, Math.round(rect.height) - 8);
          const padL = 32, padR = 40, padT = 12, padB = 18;
          const plotW = W - padL - padR, plotH = H - padT - padB;

          const rawMax = Math.max(1, ...sActual, ...sTarget, ...sBase);
          const step = rawMax <= 4 ? 1 : rawMax <= 12 ? 3 : rawMax <= 28 ? 6 : Math.ceil(rawMax / 4 / 5) * 5;
          const yMax = Math.max(step * 2, Math.ceil(rawMax / step) * step);
          const n = sActual.length;
          const baseBottom = padT + plotH;

          const toPt = (arr) => arr.map((val, i) => ({
            x: padL + (n > 1 ? (i / (n - 1)) * plotW : plotW / 2),
            y: padT + plotH - (val / yMax) * plotH,
            val
          }));

          const pAct = toPt(sActual), pTgt = toPt(sTarget), pBas = toPt(sBase);
          const dAct = smoothSplinePath(pAct, baseBottom);
          const dTgt = smoothSplinePath(pTgt, baseBottom);
          const dBas = smoothSplinePath(pBas, baseBottom);
          const dActArea = pAct.length ? `${dAct} L ${pAct[pAct.length - 1].x.toFixed(1)} ${baseBottom.toFixed(1)} L ${pAct[0].x.toFixed(1)} ${baseBottom.toFixed(1)} Z` : "";

          const tickCount = Math.min(5, Math.max(3, Math.round(yMax / step)));
          const yTicks = [];
          for (let i = 0; i <= tickCount; i++) {
            const v = (yMax / tickCount) * i;
            const y = padT + plotH - (v / yMax) * plotH;
            yTicks.push({ y, label: `${v >= 10 || Number.isInteger(v) ? Math.round(v) : v.toFixed(1)}h` });
          }

          const endA = pAct[pAct.length - 1], endT = pTgt[pTgt.length - 1], endB = pBas[pBas.length - 1];
          stageEl.innerHTML = `
            <svg class="av-ed-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
              <defs>
                <linearGradient id="avSplineGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="${colBase}" stop-opacity="0.16" />
                  <stop offset="100%" stop-color="${colBase}" stop-opacity="0.01" />
                </linearGradient>
              </defs>
              ${yTicks.map(t => `<line x1="${padL}" y1="${t.y.toFixed(1)}" x2="${W - padR}" y2="${t.y.toFixed(1)}" stroke="${gridStroke}" stroke-width="1" stroke-dasharray="2 3"/><text x="${padL - 6}" y="${(t.y + 3).toFixed(1)}" text-anchor="end" fill="${axisText}" font-family="var(--av-mono)" font-size="8.5">${esc(t.label)}</text>`).join("")}
              ${dActArea ? `<path d="${dActArea}" fill="url(#avSplineGlow)" />` : ""}
              <path fill="none" stroke="${colBase}" stroke-width="1.4" stroke-opacity="0.78" d="${dBas}" />
              <path fill="none" stroke="${colTarget}" stroke-width="1.6" stroke-dasharray="4 3" d="${dTgt}" />
              <path fill="none" stroke="${colActual}" stroke-width="1.9" d="${dAct}" />
              ${endB ? `<circle cx="${endB.x.toFixed(1)}" cy="${endB.y.toFixed(1)}" r="2.5" fill="${colBase}" />` : ""}
              ${endT ? `<circle cx="${endT.x.toFixed(1)}" cy="${endT.y.toFixed(1)}" r="3" fill="${colTarget}" />` : ""}
              ${endA ? `<circle cx="${endA.x.toFixed(1)}" cy="${endA.y.toFixed(1)}" r="3.5" fill="${colActual}" stroke="#0B0C0E" stroke-width="1.5" />` : ""}
              ${endT ? `<text x="${(endT.x + 7).toFixed(1)}" y="${(endT.y + 3).toFixed(1)}" fill="${colTarget}" font-family="var(--av-mono)" font-size="8.5" font-weight="600">${endT.val.toFixed(1)}h</text>` : ""}
              ${endA && Math.abs((endA.y || 0) - (endT?.y || -99)) > 11 ? `<text x="${(endA.x + 7).toFixed(1)}" y="${(endA.y + 3).toFixed(1)}" fill="${colActual}" font-family="var(--av-mono)" font-size="8.5" font-weight="600">${endA.val.toFixed(1)}h</text>` : ""}
              ${labels.map((lbl, i) => lbl ? `<text x="${pAct[i].x.toFixed(1)}" y="${H - 3}" text-anchor="middle" fill="${axisText}" font-family="var(--av-mono)" font-size="8.5">${esc(lbl)}</text>` : "").join("")}
              <line id="avEdCross" x1="0" y1="${padT}" x2="0" y2="${baseBottom}" stroke="${axisText}" stroke-opacity="0" stroke-width="1" stroke-dasharray="2 2" />
              <circle id="avEdDotA" cx="-10" cy="-10" r="3.5" fill="${colActual}" opacity="0" />
              <circle id="avEdDotT" cx="-10" cy="-10" r="3" fill="${colTarget}" opacity="0" />
              <circle id="avEdDotB" cx="-10" cy="-10" r="2.5" fill="${colBase}" opacity="0" />
            </svg>`;

          const svg = stageEl.querySelector("svg");
          const cross = stageEl.querySelector("#avEdCross");
          const dotA = stageEl.querySelector("#avEdDotA");
          const dotT = stageEl.querySelector("#avEdDotT");
          const dotB = stageEl.querySelector("#avEdDotB");
          let activeIdx = -1;
          const defAct = `${sActual[n - 1].toFixed(1)}h`, defTgt = `${sTarget[n - 1].toFixed(1)}h`;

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
            cross.setAttribute("x1", pa.x.toFixed(1)); cross.setAttribute("x2", pa.x.toFixed(1)); cross.setAttribute("stroke-opacity", "0.55");
            dotA.setAttribute("cx", pa.x.toFixed(1)); dotA.setAttribute("cy", pa.y.toFixed(1)); dotA.setAttribute("opacity", "1");
            dotT.setAttribute("cx", pt.x.toFixed(1)); dotT.setAttribute("cy", pt.y.toFixed(1)); dotT.setAttribute("opacity", "1");
            dotB.setAttribute("cx", pb.x.toFixed(1)); dotB.setAttribute("cy", pb.y.toFixed(1)); dotB.setAttribute("opacity", "1");
            specActEl.textContent = `${m.cumAct.toFixed(1)}h (+${fmtDur(m.actDayH * 3600)})`;
            specTgtEl.textContent = `${m.cumGoal.toFixed(1)}h`;
            readoutEl.textContent = m.title;
          });
          svg.addEventListener("mouseleave", () => {
            activeIdx = -1;
            cross.setAttribute("stroke-opacity", "0");
            dotA.setAttribute("opacity", "0"); dotT.setAttribute("opacity", "0"); dotB.setAttribute("opacity", "0");
            specActEl.textContent = defAct; specTgtEl.textContent = defTgt; readoutEl.textContent = primeLabel;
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
          <span class="av-streak-badge${streak >= 1 ? " hot" : ""}" title="Streak record: ${bestStreak}d">
            <span class="av-streak-dot"></span>
            <span>${streak}d</span>
          </span>`;

        const allLogs = getFilteredLogs(st);
        const dateSet = dates ? new Set(dates.map(dayKey)) : null;
        const periodLogs = allLogs.filter(l => !dateSet || dateSet.has(l.dayKey));
        const logCount = periodLogs.length;
        const completedCount = periodLogs.filter(l => l.completed !== false).length;
        const avgBlockSec = logCount
          ? periodLogs.reduce((a, l) => a + (l.durSec || 0), 0) / logCount
          : (agg.sessions > 0 ? agg.sec / agg.sessions : 0);
        const compPct = logCount ? Math.round((completedCount / logCount) * 100) : (agg.sessions > 0 ? 100 : 0);
        const ratedLogs = periodLogs.filter(l => l.rating);
        const deepCount = ratedLogs.filter(l => l.rating === "deep").length;
        const deepVal = ratedLogs.length ? `${Math.round((deepCount / ratedLogs.length) * 100)}%` : "Unrated";

        const trioHtml = `
          <div class="av-trio">
            <div class="av-trio-cell"><span class="av-trio-k">Avg Block</span><span class="av-trio-v">${avgBlockSec > 0 ? fmtDur(avgBlockSec) : "—"}</span></div>
            <div class="av-trio-cell"><span class="av-trio-k">Completion</span><span class="av-trio-v">${agg.sessions > 0 || logCount > 0 ? `${compPct}%` : "—"}</span></div>
            <div class="av-trio-cell"><span class="av-trio-k">Deep Share</span><span class="av-trio-v">${deepVal}</span></div>
          </div>`;

        if (auditMode === "heatmap") {
          const today = startOfDay(new Date());
          const histDates = Object.keys(hist || {}).filter(k => (hist[k]?.sec || 0) > 0).map(parseDayKey).filter(Boolean);
          const earliest = histDates.length ? new Date(Math.min(...histDates.map(d => d.getTime()))) : today;
          const spanHistoryDays = Math.round((today - earliest) / 86400000);
          const weeks = hmWeeksMode === "16" ? 16 : hmWeeksMode === "26" ? 26 : hmWeeksMode === "36" ? 36 : (spanHistoryDays > 100 ? 26 : 16);
          const hm = buildMicroHeatmap(st, hist, weeks, { compact: false });

          auditCard.innerHTML = `
            <div class="av-card-hd">
              <span class="av-eyebrow">Consistency · ${weeks}w</span>
              <div class="av-hm-right">
                ${streakBadge}
                <div class="av-mini-seg" data-grp="hmspan" title="Weeks visible">
                  <button data-val="16" class="${weeks === 16 ? "active" : ""}">16w</button>
                  <button data-val="26" class="${weeks === 26 ? "active" : ""}">26w</button>
                  <button data-val="36" class="${weeks === 36 ? "active" : ""}">36w</button>
                </div>
                <div class="av-mini-seg" data-grp="audit">
                  <button data-val="heatmap" class="active">Heatmap</button>
                  <button data-val="ledger">Log</button>
                </div>
              </div>
            </div>
            ${trioHtml}
            ${hm.frameHtml}
          `;
          bindMicroHeatmapEvents(auditCard, hm.defLeft, hm.defRight);
          return;
        }

        const ledger = buildRecentRowsHtml(allLogs, dateSet, logFilter, logLimit);
        auditCard.innerHTML = `
          <div class="av-card-hd">
            <span class="av-eyebrow">Session log</span>
            <div class="av-hm-right">
              ${streakBadge}
              <div class="av-mini-seg" data-grp="audit">
                <button data-val="heatmap">Heatmap</button>
                <button data-val="ledger" class="active">Log</button>
              </div>
            </div>
          </div>
          ${trioHtml}
          ${ledger.pills}
          ${ledger.listHtml}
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

        renderHero(agg, prevAgg, dates, hist);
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
