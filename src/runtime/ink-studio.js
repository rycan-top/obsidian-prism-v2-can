// Prism Ink Studio (Ch17 companion) — Tone Slider, Date-Stacked Chart + Hover Tip, Pure 5-Color Data.
(function (root, factory) {
  const api = factory(root);
  if (root) root.__agPrismInkStudio = api;
  if (typeof window !== 'undefined' && window && window !== root) window.__agPrismInkStudio = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  const STUDIO_STYLE_ID = 'ag-prism-ink-studio-css';
  const TONE_CTRL_ID = 'ag-prism-ink-tone-ctrl';
  const TIP_ID = 'ag-prism-ink-bar-tip';
  const TONE_STORAGE_KEY = 'ag-prism-ink-tone.v1';
  const PALETTE_ATTR = 'data-ag-cs-palette';
  const I = 'html[data-ag-cs-style][data-ag-cs-palette="ink"]';
  const CM = (v, p) => 'color-mix(in srgb,' + v + ' ' + p + '%,transparent)';
  const M = (p) => CM('var(--foreground)', p);
  const PURE_HEX = ['#3B82F6', '#8B5CF6', '#F97316', '#EAB308', '#EF4444'];
  const CG = 'linear-gradient(var(--ag-ink-corner),var(--ag-ink-corner))';
  const QC = (n, s, c) => I + ' .ag-cs-quota-card:nth-child(4n+' + n + ') .ag-cs-quota-win' + (s ? '~.ag-cs-quota-win' : '') + ' .ag-cs-qbar-solid{background:' + c + ';}';
  const SUB_RUN = ':is([data-testid="subagent-node"],[data-testid="running-row"],[data-testid="background-task-row"])';
  const SP_RUN = ':is([data-testid="step-plan"][data-ag-sp-running="1"],[data-ag-cs-overview-shell="1"][data-ag-overview-running="1"])';
  const PM_OPT = '[data-testid="permissions-menu"] [data-testid^="permissions-preset-option-"]';
  const HT = ':is(.ag-cs-home-tab,.ag-cs-home-range)';
  const P = '#' + TIP_ID;
  const C = '#' + TONE_CTRL_ID;
  const MONO = 'var(--ag-cs-mono-stack)';
  const BG_SZ = '12px 1px,1px 12px';
  const C6 = 'calc(100% - 6px)';
  const BF = (v, imp) => 'backdrop-filter:' + v + (imp || '') + ';-webkit-backdrop-filter:' + v + (imp || '');
  const H_VARS = '--ag-ink-blue-h:#3B82F6;--ag-ink-purp-h:#8B5CF6;--ag-ink-orng-h:#F97316;--ag-ink-yell-h:#EAB308;--ag-ink-red-h:#EF4444;';
  const I22 = (a) => 'rgba(22,22,20,' + a + ')';

  const STUDIO_CSS = [
    I + ',' + I + '[data-ag-cs-theme="dark"]{' +
      '--ag-ink-blue-c:#3B82F6;--ag-ink-purp-c:#8B5CF6;--ag-ink-orng-c:#F97316;--ag-ink-yell-c:#EAB308;--ag-ink-red-c:#EF4444;' +
      H_VARS + '--ag-ink-corner:rgba(240,237,230,.28);}',
    I + '[data-ag-cs-theme="light"],' + I + '[data-ag-ink-bright="1"]{' +
      '--ag-ink-blue-c:#2563EB;--ag-ink-purp-c:#7C3AED;--ag-ink-orng-c:#EA580C;--ag-ink-yell-c:#CA8A04;--ag-ink-red-c:#DC2626;' +
      H_VARS + '--ag-ink-corner:' + I22('.26') + ';--_k0:#FAF8F3;--_k1:' + I22('.075') + ';--_k2:#FAF8F3;--_kb:' + I22('.14') + ';--_kd:' + I22('.10') + ';--_kw:inset 0 1px 2px ' + I22('.06') + ';--_ks2:0 1px 3px ' + I22('.12') + ';--_tb:rgba(250,248,243,.86);--_td:' + I22('.18') + ';}',
    I + ':not([data-ag-cs-theme="light"])[data-ag-ink-bright="1"] :is(#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],#ag-pulse-status-bar,[data-ag-pulse-bar="true"]){filter:invert(1) grayscale(1) contrast(1.15)!;}',
    ...[
      ':is([data-testid="step-plan"],[data-testid="artifact-card"],.artifact-card,[data-ag-cs-overview-shell="1"],[data-testid="queued-messages-card"],[data-testid="interaction-takeover-card"],.agy-takeover-frame){background-color:' + CM('var(--ag-cs-panel-bg)', 90) + '!;background-image:var(--ag-cs-menu-sheen)!;' + BF('blur(10px)', '!') + ';border-color:var(--card-border)!;color:var(--foreground)!;box-shadow:0 12px 30px -16px rgba(0,0,0,.52),inset 0 1px 0 ' + M(12) + '!;}',
      SP_RUN + '{border-color:' + M(26) + '!;background-color:' + CM('var(--ag-cs-panel-bg)', 92) + '!;background-image:radial-gradient(96% 60px at 50% 0,' + M(8) + ',transparent 76%),var(--ag-cs-menu-sheen)!;box-shadow:inset 0 1px 0 ' + M(18) + ',0 14px 34px -16px rgba(0,0,0,.56)!;}',
      SP_RUN + '::after{background:radial-gradient(90% 54px at 50% 0,' + M(7) + ',transparent 78%)!;}',
      SUB_RUN + '[data-ag-sub-running="1"]{background-image:linear-gradient(90deg,' + M(8) + ',' + M(3) + ' 52%,transparent)!;box-shadow:inset 0 1px 0 ' + M(10) + '!;}',
      SUB_RUN + '[data-ag-sub-running="1"]::before{background:linear-gradient(transparent,' + M(55) + ' 32%,' + M(35) + ' 72%,transparent)!;}',
      SUB_RUN + ' [data-testid="status-loading-spinner"]{box-shadow:none!;filter:grayscale(1)!;}',
      '.ag-cs-liftoff-ring,' + I + ' .ag-cs-liftoff-veil::before,' + I + ' [data-ag-cs-fiber-camp]::after{background:none!;opacity:0!;display:none!;}',
      '[data-ag-cs-sonar="1"]::after{box-shadow:0 0 0 1px ' + M(26) + ',0 0 14px -4px ' + M(14) + '!;background-color:' + M(4) + '!;}',
      '.ag-pp-mini-keycap{background:' + M(7) + '!;border-color:' + M(20) + '!;color:var(--secondary-foreground)!;box-shadow:none!;}',
      '.ag-cs-orch-track{background:' + M(10) + '!;box-shadow:inset 0 1px 2px rgba(0,0,0,.22)!;}',
      '.ces-ag-effort-row .ces-knob::after{background:linear-gradient(' + M(28) + ',transparent)!;}',
      PM_OPT + ':is(:hover,[data-highlighted]){background-color:' + M(7) + '!;box-shadow:inset 0 0 0 1px ' + M(10) + '!;}',
      PM_OPT + '[data-ag-perm-selected="1"]{background-color:' + M(12) + '!;box-shadow:inset 0 0 0 1px ' + M(18) + '!;}',
      'blockquote{background-image:linear-gradient(90deg,' + M(5) + ',transparent 85%)!;}',
      'blockquote::before{background:linear-gradient(180deg,transparent,var(--ag-prism-ink-red) 24%,var(--ag-prism-ink-red-lo) 76%,transparent)!;box-shadow:none!;}',
      ':is(.agy-overlay,[role="menu"]:not(.ag-cs-ctx-menu):not(.ag-cs-diff-ctx-menu),[data-testid="permissions-menu"],.ag-cs-nav-outline-popover,.aux-drawer-popup,.agy-toast,.toast-root,[data-testid="side-question-panel"]){background-color:var(--ag-cs-popover-bg)!;border-color:var(--card-border)!;color:var(--foreground)!;}',
      '.ag-cs-home-panel{position:relative!;background-color:' + CM('var(--ag-cs-panel-bg)', 88) + '!;' + BF('blur(10px) saturate(1.04)', '!') + ';border:1px solid var(--card-border)!;box-shadow:0 18px 44px -18px rgba(0,0,0,.56),inset 0 1px 0 ' + M(10) + '!;filter:none!;background-image:' + [CG, CG, CG, CG, CG, CG, CG, CG, 'var(--ag-cs-menu-sheen)'].join(',') + '!;background-size:' + [BG_SZ, BG_SZ, BG_SZ, BG_SZ, '100% 100%'].join(',') + '!;background-position:6px 6px,6px 6px,' + C6 + ' 6px,' + C6 + ' 6px,6px ' + C6 + ',6px ' + C6 + ',' + C6 + ' ' + C6 + ',' + C6 + ' ' + C6 + ',0 0!;background-repeat:no-repeat!;}',
      ':is(.ag-cs-home-tabs,.ag-cs-home-ranges){background:var(--_k1)!;border:1px solid var(--_kb)!;box-shadow:var(--_kw)!;}',
      HT + '{color:var(--muted-foreground)!;}',
      HT + ':hover:not([data-active]){background:' + M(7) + '!;color:var(--foreground)!;}',
      HT + '[data-active]{position:relative;background:var(--_k2)!;color:var(--foreground)!;border-color:var(--_td)!;box-shadow:var(--_ks2)!;}',
      '.ag-cs-home-tab[data-active]::after{content:"";position:absolute;left:22%;right:22%;bottom:-1px;height:1.5px;border-radius:1px;background:var(--ag-prism-ink-red);opacity:.92;pointer-events:none;}',
      '.ag-cs-home-stat{position:relative;overflow:hidden;background:' + CM('var(--card)', 78) + '!;border-color:' + M(10) + '!;}',
      '.ag-cs-home-stat::before{content:"";position:absolute;left:10px;right:10px;top:0;height:2px;opacity:.85;pointer-events:none;background:var(--ag-ink-blue-h);}',
      ...['purp', 'orng', 'yell', 'red', 'blue'].map((k, i) => '.ag-cs-home-stat:nth-child(' + (i + 2) + ')::before{background:var(--ag-ink-' + k + '-h);}'),
      '.ag-cs-home-heat-cell{border:1px solid ' + M(6) + ';background:' + M(4) + '!;}',
      ...[['#3B82F6', '59,130,246,.55'], ['#8B5CF6', '139,92,246,.55'], ['#EAB308', '234,179,8,.55'], ['#F97316', '249,115,22,.55'], ['#EF4444', '239,68,68,.60']]
        .map(([bg, bd], i) => '.ag-cs-home-heat-cell[data-level="' + (i + 1) + '"]{background:' + bg + '!;border-color:rgba(' + bd + ')!;}'),
      '.ag-cs-quota-card{background:' + CM('var(--card)', 78) + '!;border-color:' + M(11) + '!;}',
      '.ag-cs-quota-bar{height:7px!;background:' + M(9) + '!;border:1px solid ' + M(10) + ';box-shadow:inset 0 1px 2px rgba(0,0,0,.22)!;}',
      '.ag-cs-qbar-solid{border-radius:999px!;box-shadow:none!;}',
      '.ag-cs-quota-card:nth-child(4n+1) .ag-cs-quota-pace[data-pace="ok"]{color:var(--ag-ink-blue-c)!;border-color:' + CM('var(--ag-ink-blue-c)', 40) + '!;background:' + CM('var(--ag-ink-blue-c)', 12) + '!;}',
      '.ag-cs-quota-card:nth-child(4n+2) .ag-cs-quota-pace[data-pace="ok"]{color:var(--ag-ink-orng-c)!;border-color:' + CM('var(--ag-ink-orng-c)', 40) + '!;background:' + CM('var(--ag-ink-orng-c)', 12) + '!;}',
      '.ag-cs-quota-card .ag-cs-quota-pace[data-pace="tight"]{color:var(--ag-ink-yell-c)!;border-color:' + CM('var(--ag-ink-yell-c)', 46) + '!;}',
      '.ag-cs-quota-card .ag-cs-quota-pace[data-pace="low"]{color:var(--ag-ink-red-c)!;border-color:' + CM('var(--ag-ink-red-c)', 50) + '!;}',
      '.ag-cs-home-chart :is(.ag-cs-home-chart-plot,.ag-cs-home-chart-axis){display:none!;}',
      '.ag-ink-mchart{position:relative;display:flex;flex-direction:column;gap:6px;padding:6px 4px 4px;border-radius:8px;background:' + M(3) + ';border:1px solid ' + M(8) + ';}',
      '.ag-ink-mchart-stage{position:relative;display:flex;align-items:flex-end;justify-content:space-evenly;gap:8px;height:136px;padding:18px 10px 0;background-image:linear-gradient(to bottom,' + M(7) + ' 1px,transparent 1px);background-size:100% 34px;border-bottom:1px solid ' + M(14) + ';}',
      '.ag-ink-dbar-col{flex:1 1 0;max-width:76px;min-width:16px;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;cursor:pointer;}',
      '.ag-ink-dbar-val{font-family:' + MONO + ';font-size:10px;font-weight:600;line-height:13px;color:var(--foreground);font-variant-numeric:tabular-nums;white-space:nowrap;}',
      '.ag-ink-dbar-stack{width:30px;max-width:78%;min-width:8px;display:flex;flex-direction:column;justify-content:flex-end;border-radius:6px 6px 2px 2px;overflow:hidden;border:1px solid ' + M(16) + ';border-bottom:0;box-shadow:0 4px 12px -4px rgba(0,0,0,.32);transition:filter .16s ease,transform .16s ease;}',
      '.ag-ink-dbar-col:hover .ag-ink-dbar-stack{filter:brightness(1.08);transform:translateY(-2px);}',
      '.ag-ink-dbar-seg{width:100%;flex-shrink:0;min-height:4px;}',
      '.ag-ink-dbar-seg+.ag-ink-dbar-seg{border-top:1px solid rgba(255,255,255,.32);}',
      ...PURE_HEX.map((c, i) => '.ag-ink-dbar-seg[data-hue="' + i + '"],' + I + ' .ag-cs-home-model-swatch[data-ink-hue="' + i + '"]{background:' + c + '!;}'),
      '.ag-cs-home-model-swatch[data-ink-hue]{border-radius:3px!;width:9px!;height:9px!;border:none!;}',
      '.ag-ink-mchart-labels{display:flex;align-items:flex-start;justify-content:space-evenly;gap:8px;padding:0 10px 2px;}',
      '.ag-ink-dbar-lbl{flex:1 1 0;max-width:76px;min-width:16px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:' + MONO + ';font-size:10px;line-height:13px;color:var(--muted-foreground);font-variant-numeric:tabular-nums;}',
    ].map((s) => I + ' ' + s),
    QC(1, 0, '#3B82F6!'), QC(1, 1, '#8B5CF6!'), QC(2, 0, '#F97316!'), QC(2, 1, '#EAB308!'),
    QC(3, 0, '#EF4444!'), QC(3, 1, '#3B82F6!'), QC(4, 0, '#8B5CF6!'), QC(4, 1, '#F97316!'),
    P + '{position:fixed;left:0;top:0;z-index:9995;pointer-events:none;min-width:264px;max-width:348px;padding:10px 12px;border-radius:10px;border:1px solid var(--card-border);background:' + CM('var(--ag-cs-popover-bg)', 96) + ';' + BF('blur(12px)') + ';color:var(--foreground);box-shadow:0 14px 36px -10px rgba(0,0,0,.55);font-size:11px;line-height:1.45;display:none;flex-direction:column;gap:8px;font-variant-numeric:tabular-nums;}',
    P + '[data-show="1"]{display:flex;}',
    P + ' .ag-ink-tip-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:6px;border-bottom:1px solid ' + M(12) + ';font-weight:600;font-size:12px;}',
    P + ' .ag-ink-tip-sum{font-family:' + MONO + ';font-size:11px;color:var(--secondary-foreground);font-weight:500;}',
    P + ' .ag-ink-tip-item{display:flex;flex-direction:column;gap:3px;padding:5px 7px;border-radius:7px;background:' + M(4) + ';border:1px solid ' + M(7) + ';}',
    P + ' .ag-ink-tip-row{display:flex;align-items:center;gap:6px;}',
    P + ' .ag-ink-tip-dot{width:8px;height:8px;border-radius:2px;flex:none;}',
    P + ' .ag-ink-tip-nm{font-weight:600;font-size:11.5px;color:var(--foreground);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1 1 auto;}',
    P + ' .ag-ink-tip-tot{font-family:' + MONO + ';font-weight:600;font-size:11px;color:var(--foreground);white-space:nowrap;}',
    P + ' .ag-ink-tip-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 10px;padding-left:14px;font-family:' + MONO + ';font-size:10.5px;color:var(--muted-foreground);}',
    P + ' .ag-ink-tip-k{color:var(--muted-foreground);margin-right:3px;}',
    P + ' .ag-ink-tip-v{color:var(--secondary-foreground);font-weight:500;}',
    C + '{position:fixed;top:7px;left:50%;transform:translateX(-50%);z-index:9985;display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 9px;border-radius:999px;border:1px solid var(--card-border);background:' + CM('var(--ag-cs-panel-bg)', 88) + ';' + BF('blur(8px)') + ';color:var(--secondary-foreground);font-size:11px;line-height:1;box-shadow:0 4px 14px -6px rgba(0,0,0,.45);-webkit-app-region:no-drag;user-select:none;transition:border-color .18s ease,box-shadow .18s ease;}',
    C + ':hover,' + C + ':focus-within{border-color:' + M(34) + ';color:var(--foreground);}',
    C + ' .ag-ink-tone-dot{width:7px;height:7px;border-radius:999px;flex:none;background:var(--ag-prism-ink-red,#C8282B);box-shadow:0 0 5px ' + CM('var(--ag-prism-ink-red,#C8282B)', 45) + ';}',
    C + ' .ag-ink-tone-lbl{font-weight:500;letter-spacing:.03em;cursor:pointer;white-space:nowrap;}',
    C + ' .ag-ink-tone-wrap{display:inline-flex;align-items:center;gap:5px;max-width:0;opacity:0;overflow:hidden;transition:max-width .22s ease,opacity .18s ease;}',
    C + ':hover .ag-ink-tone-wrap,' + C + ':focus-within .ag-ink-tone-wrap,' + C + '[data-open="1"] .ag-ink-tone-wrap{max-width:156px;opacity:1;}',
    C + ' .ag-ink-tone-end{font-size:10px;color:var(--muted-foreground);white-space:nowrap;}',
    C + ' input[type="range"]{-webkit-appearance:none;appearance:none;width:82px;height:4px;margin:0;border-radius:999px;background:linear-gradient(90deg,#020202 0%,#30302D 45%,#B6AEA0 62%,#F4EFE2 100%);outline:none;cursor:pointer;}',
    C + ' input[type="range"]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:11px;height:11px;border-radius:999px;background:var(--ag-prism-ink-red,#C8282B);border:1.5px solid var(--background);box-shadow:0 1px 5px rgba(200,40,43,.5);cursor:pointer;}',
    C + ' .ag-ink-tone-val{font-family:' + MONO + ';font-size:10px;color:var(--muted-foreground);min-width:26px;text-align:right;font-variant-numeric:tabular-nums;}',
  ].join('\n').replace(/!/g, '!important');

  const TONE_TOOLBAR_SEL = '[data-testid="pane-titlebar-toolbar"]';
  const TONE_BREADCRUMB_SEL = 'nav[aria-label="Breadcrumb"], [data-testid="breadcrumb-segment"]';
  const TONE_RIGHT_SEL = TONE_TOOLBAR_SEL + ',[data-testid="app-update-button"],[data-testid="titlebar-more-actions"],[data-testid="toggle-overview-panel"],[data-testid="toggle-aux-sidebar"]';
  const TONE_LEFT_SEL = TONE_BREADCRUMB_SEL + ',[data-testid="sidebar-toggle"],[data-testid="sidebar-search-button"]';

  let mountedDoc = null, active = false, destroyed = false, chartObserver = null, themeObserver = null;
  let layoutRaf = 0, toneResizeObs = null, toneObservedBar = null, toneObservedTb = null, onWinResize = null;
  let currentTone = 50;

  const clampTone = (v) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 50; };

  function fmtTok(v) {
    const n = Number(v) || 0;
    if (n >= 1e9) return (n / 1e9).toFixed(2).replace(/\.00$/, '') + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(Math.round(n));
  }

  function loadStoredTone() {
    try {
      const s = G?.localStorage?.getItem?.(TONE_STORAGE_KEY);
      if (s != null && s !== '') return clampTone(s);
    } catch {}
    return 50;
  }

  function saveStoredTone(v) {
    try { G?.localStorage?.setItem?.(TONE_STORAGE_KEY, String(v)); } catch {}
  }

  function applyToneVars(doc, val) {
    const d = doc || mountedDoc || (typeof document !== 'undefined' ? document : null);
    const de = d?.documentElement;
    if (!de || !de.style) return;
    const t = clampTone(val);
    currentTone = t;
    const hostLight = de.getAttribute?.('data-ag-cs-theme') === 'light';
    const useBrightScroll = t > 50 || (t === 50 && hostLight);
    const sp = (k, v) => de.style.setProperty('--ag-prism-ink-' + k, v);
    if (useBrightScroll) {
      if (t > 50) de.setAttribute('data-ag-ink-bright', '1');
      else de.removeAttribute('data-ag-ink-bright');
      const u = t > 50 ? (t - 51) / 49 : 0.72;
      sp('canvas-bg', 'rgb(' + Math.round(186 + u * 59) + ',' + Math.round(180 + u * 60) + ',' + Math.round(166 + u * 60) + ')');
      sp('art-op-conv', (0.94 - u * 0.14).toFixed(3));
      sp('art-op-home', (0.98 - u * 0.08).toFixed(3));
      sp('art-filter', 'brightness(' + (0.76 + u * 0.25).toFixed(3) + ') contrast(' + (1.18 - u * 0.16).toFixed(3) + ') sepia(' + (0.04 + u * 0.12).toFixed(3) + ')');
    } else {
      de.removeAttribute('data-ag-ink-bright');
      const u = t / 50, g = Math.round(2 + u * 18);
      sp('canvas-bg', 'rgb(' + g + ',' + g + ',' + Math.max(2, g - 1) + ')');
      sp('art-op-conv', (0.56 + u * 0.42).toFixed(3));
      sp('art-op-home', (0.68 + u * 0.32).toFixed(3));
      sp('art-filter', 'brightness(' + (0.82 + u * 0.44).toFixed(3) + ') contrast(' + (1.28 - u * 0.24).toFixed(3) + ')');
    }
    const ctrl = d.getElementById ? d.getElementById(TONE_CTRL_ID) : null;
    if (ctrl) {
      const inp = ctrl.querySelector?.('input[type="range"]');
      if (inp && String(inp.value) !== String(t)) inp.value = String(t);
      const lbl = ctrl.querySelector?.('.ag-ink-tone-val');
      if (lbl) lbl.textContent = t + '%';
    }
  }

  function clearToneVars(doc) {
    const de = doc?.documentElement;
    if (!de) return;
    try { de.removeAttribute('data-ag-ink-bright'); } catch {}
    if (!de.style) return;
    for (const k of ['--ag-prism-ink-canvas-bg', '--ag-prism-ink-art-op-conv', '--ag-prism-ink-art-op-home', '--ag-prism-ink-art-filter']) {
      try { de.style.removeProperty(k); } catch {}
    }
  }

  const mk = (d, t, c, tx) => { const e = d.createElement(t); if (c) e.className = c; if (tx != null) e.textContent = tx; return e; };
  const gR = (el) => (el && typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null);

  function computeToneCenter(doc, ctrl) {
    const win = doc?.defaultView || (typeof window !== 'undefined' ? window : G), vw = Number(win && win.innerWidth) || 0;
    const tb = typeof doc?.querySelector === 'function' ? doc.querySelector(TONE_TOOLBAR_SEL) : null, bar = tb && tb.parentElement;
    const br = gR(bar), tr = gR(tb);
    if (!br || br.width <= 0 || !tr || tr.width <= 0) return null;
    let sL = br.left, sR = br.right;
    if (vw > 0 && br.width < Math.max(360, vw * 0.45)) {
      for (let k = 0, p = bar.parentElement; k < 4 && p; k++, p = p.parentElement) {
        const pr = gR(p); if (pr && pr.width > sR - sL && pr.top <= br.top + 8) { sL = pr.left; sR = pr.right; }
      }
      if (sR - sL < Math.max(360, vw * 0.45)) {
        const hr = gR(doc.querySelector('.agy-home,[data-testid="conversation-view"]'));
        if (hr && hr.width > sR - sL) { sL = hr.left; sR = Math.max(sR, hr.right); } else sL = 0;
        sR = Math.max(sR, vw);
      }
    }
    const pillW = Math.max(88, Math.round((ctrl && ctrl.offsetWidth) || 94)), halfW = Math.ceil(pillW / 2), expH = Math.max(halfW, 128);
    let hi = tr.left - 12, lo = sL + 12;
    const mid = (sL + sR) / 2, qAll = typeof doc.querySelectorAll === 'function' ? (s) => doc.querySelectorAll(s) : null;
    if (qAll) for (const el of qAll(TONE_RIGHT_SEL)) {
      const r = gR(el);
      if (r && r.width > 0 && r.height > 0 && r.top < 52 && r.bottom > 0 && (r.left > mid || r.right >= sR - 280)) hi = Math.min(hi, r.left - 12);
    }
    const bc = typeof bar.querySelector === 'function' ? bar.querySelector(TONE_BREADCRUMB_SEL) : null;
    const first = bar.children && bar.children.length > 1 && bar.children[0] !== tb ? bar.children[0] : null;
    const leftEl = bc || (first && ((first.textContent || '').trim() || first.querySelector?.('button,a,nav,svg,input')) ? first : null);
    const lr = gR(leftEl);
    if (lr && lr.width > 0 && lr.right < hi && (bc || lr.right < tr.left - 24)) lo = Math.max(lo, lr.right + 12);
    if (qAll && sL < 220) for (const el of qAll(TONE_LEFT_SEL)) {
      const r = gR(el);
      if (r && r.width > 0 && r.height > 0 && r.top < 52 && r.bottom > 0 && r.right < hi) lo = Math.max(lo, r.right + 12);
    }
    let cx = mid;
    if (hi - lo >= pillW + 8) {
      cx = Math.max(lo + halfW, Math.min(hi - halfW, cx));
      if (hi - lo >= expH * 2 + 8 && cx + expH > hi) cx = Math.max(lo + expH, hi - expH);
    } else cx = hi - halfW;
    if (vw > 0) cx = Math.max(halfW + 8, Math.min(vw - halfW - 8, cx));
    const pillH = Math.max(22, Math.round((ctrl && ctrl.offsetHeight) || 26));
    return { left: Math.round(cx), top: Math.max(6, Math.round(br.top + (br.height - pillH) / 2)) };
  }

  function positionToneControl(doc) {
    const d = doc || mountedDoc || (typeof document !== 'undefined' ? document : null);
    const ctrl = d?.getElementById ? d.getElementById(TONE_CTRL_ID) : null;
    if (!ctrl || !ctrl.style) return null;
    const pos = computeToneCenter(d, ctrl);
    ctrl.style.left = pos ? pos.left + 'px' : '50%';
    ctrl.style.top = (pos ? pos.top : 7) + 'px';
    ctrl.style.right = 'auto';
    return pos || { left: null, top: 7 };
  }

  function ensureToneLayoutWatchers(doc) {
    if (!doc || !active || destroyed) return;
    const win = doc.defaultView || (typeof window !== 'undefined' ? window : G);
    if (!onWinResize && win?.addEventListener) {
      onWinResize = () => scheduleTonePosition(doc);
      try { win.addEventListener('resize', onWinResize, { passive: true }); } catch {}
    }
    const RO = typeof ResizeObserver === 'function' ? ResizeObserver : G && G.ResizeObserver;
    const tb = typeof doc.querySelector === 'function' ? doc.querySelector(TONE_TOOLBAR_SEL) : null;
    const bar = tb && tb.parentElement;
    if (RO && tb && bar && (tb !== toneObservedTb || bar !== toneObservedBar)) {
      if (toneResizeObs) { try { toneResizeObs.disconnect(); } catch {} }
      try {
        toneResizeObs = new RO(() => scheduleTonePosition(doc));
        toneResizeObs.observe(bar); toneResizeObs.observe(tb);
        toneObservedBar = bar; toneObservedTb = tb;
      } catch { toneResizeObs = null; toneObservedBar = null; toneObservedTb = null; }
    }
  }

  function scheduleTonePosition(doc) {
    if (!active || destroyed) return;
    const d = doc || mountedDoc || (typeof document !== 'undefined' ? document : null);
    const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : G && G.requestAnimationFrame;
    if (!raf) { ensureToneLayoutWatchers(d); positionToneControl(d); return; }
    if (layoutRaf) return;
    layoutRaf = raf(() => {
      layoutRaf = 0;
      if (active && !destroyed) { ensureToneLayoutWatchers(d); positionToneControl(d); }
    });
  }

  function mountToneControl(doc) {
    if (!doc || !doc.body || !doc.createElement) return;
    let ctrl = doc.getElementById ? doc.getElementById(TONE_CTRL_ID) : null;
    if (!ctrl) {
      ctrl = mk(doc, 'div'); ctrl.id = TONE_CTRL_ID; ctrl.setAttribute('data-ag-prism-ink-ui', '1');
      ctrl.title = '0%\u9ED1\u5377 \u2194 100%\u7D20\u5BA3\uFF08\u53CC\u51FB\u91CD\u7F6E50%\uFF09';
      const lbl = mk(doc, 'span', 'ag-ink-tone-lbl', '\u58A8\u97F5'), wrap = mk(doc, 'span', 'ag-ink-tone-wrap'), range = mk(doc, 'input');
      lbl.addEventListener('dblclick', () => setTone(50, doc));
      Object.assign(range, { type: 'range', min: '0', max: '100', step: '1', value: String(currentTone) });
      range.setAttribute('aria-label', 'Ink tone balance');
      range.addEventListener('input', () => setTone(range.value, doc));
      wrap.appendChild(mk(doc, 'span', 'ag-ink-tone-end', '\u9ED1')); wrap.appendChild(range); wrap.appendChild(mk(doc, 'span', 'ag-ink-tone-end', '\u7D20\u5BA3'));
      ctrl.appendChild(mk(doc, 'span', 'ag-ink-tone-dot')); ctrl.appendChild(lbl); ctrl.appendChild(wrap); ctrl.appendChild(mk(doc, 'span', 'ag-ink-tone-val', currentTone + '%'));
      doc.body.appendChild(ctrl);
    }
    applyToneVars(doc, currentTone);
    ensureToneLayoutWatchers(doc);
    positionToneControl(doc);
    scheduleTonePosition(doc);
  }

  function parseMdKey(dateLbl) {
    const s = String(dateLbl || '').trim(), zh = /(\d{1,2})\D+(\d{1,2})/.exec(s);
    if (zh) return Number(zh[1]) + '-' + Number(zh[2]);
    const en = /([A-Za-z]{3})\s+(\d{1,2})/.exec(s);
    if (en) { const m = 'jan,feb,mar,apr,may,jun,jul,aug,sep,oct,nov,dec'.split(',').indexOf(en[1].toLowerCase()) + 1; if (m > 0) return m + '-' + Number(en[2]); }
    return '';
  }

  const M_KEYS = ['total', 'input', 'output', 'cacheRead', 'cacheWrite', 'calls'];
  const addM = (dst, src) => { for (const k of M_KEYS) dst[k] += Number(src[k] || 0); };
  function loadDailyUsageIndex() {
    const byMd = new Map();
    try {
      const raw = G?.localStorage?.getItem?.('ag-prism:trajRollup.v1'), obj = raw && JSON.parse(raw);
      if (!obj || typeof obj !== 'object') return byMd;
      for (const rec of (Array.isArray(obj) ? obj : Object.values(obj))) {
        if (!rec || !rec.days || typeof rec.days !== 'object') continue;
        for (const [dk, dv] of Object.entries(rec.days)) {
          const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(dk);
          if (!m || !dv) continue;
          const md = Number(m[1]) + '-' + Number(m[2]);
          let agg = byMd.get(md);
          if (!agg) byMd.set(md, agg = { total: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, calls: 0, models: new Map() });
          addM(agg, dv);
          if (dv.models && typeof dv.models === 'object') {
            for (const [mid, mv] of Object.entries(dv.models)) {
              if (!mv) continue;
              let ma = agg.models.get(mid);
              if (!ma) agg.models.set(mid, ma = { id: mid, total: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, calls: 0 });
              addM(ma, mv);
            }
          }
        }
      }
    } catch {}
    return byMd;
  }

  function ensureTipEl(doc) {
    if (!doc || !doc.body) return null;
    let tip = doc.getElementById ? doc.getElementById(TIP_ID) : null;
    if (!tip) {
      tip = doc.createElement('div');
      tip.id = TIP_ID;
      tip.setAttribute('data-ag-prism-ink-ui', '1');
      doc.body.appendChild(tip);
    }
    return tip;
  }

  function hideBarTip(doc) {
    const d = doc || mountedDoc || (typeof document !== 'undefined' ? document : null);
    const tip = d?.getElementById ? d.getElementById(TIP_ID) : null;
    if (tip) tip.removeAttribute('data-show');
  }

  function positionTip(tip, anchorEl, doc) {
    const win = doc?.defaultView || (typeof window !== 'undefined' ? window : G);
    const vw = (win && win.innerWidth) || 1280;
    const vh = (win && win.innerHeight) || 800;
    const ar = anchorEl.getBoundingClientRect();
    const tr = tip.getBoundingClientRect();
    let x = ar.left + ar.width / 2 - tr.width / 2;
    let y = ar.top - tr.height - 10;
    if (y < 12) y = ar.bottom + 10;
    if (y + tr.height > vh - 12) y = Math.max(12, vh - tr.height - 12);
    x = Math.max(12, Math.min(vw - tr.width - 12, x));
    tip.style.left = Math.round(x) + 'px';
    tip.style.top = Math.round(y) + 'px';
  }

  function addKv(doc, grid, kText, vText) {
    const cell = mk(doc, 'span');
    cell.appendChild(mk(doc, 'span', 'ag-ink-tip-k', kText));
    cell.appendChild(mk(doc, 'span', 'ag-ink-tip-v', vText));
    grid.appendChild(cell);
  }

  function showBarTip(doc, anchorEl, dayInfo, nameToHue) {
    const tip = ensureTipEl(doc);
    if (!tip) return;
    while (tip.firstChild) tip.removeChild(tip.firstChild);
    const hd = mk(doc, 'div', 'ag-ink-tip-hd');
    const totalDisp = dayInfo.agg && dayInfo.agg.total > 0 ? fmtTok(dayInfo.agg.total) : (dayInfo.tokLbl || '0');
    const callsStr = dayInfo.agg && dayInfo.agg.calls > 0 ? ' \u00B7 ' + dayInfo.agg.calls + '\u6B21' : '';
    hd.appendChild(mk(doc, 'span', '', dayInfo.dateLbl));
    hd.appendChild(mk(doc, 'span', 'ag-ink-tip-sum', '\u5171 ' + totalDisp + callsStr));
    tip.appendChild(hd);
    const modelsList = dayInfo.agg && dayInfo.agg.models.size > 0
      ? [...dayInfo.agg.models.values()].sort((a, b) => b.total - a.total)
      : dayInfo.fallbackModels || [];
    for (let i = 0; i < modelsList.length; i++) {
      const m = modelsList[i], item = mk(doc, 'div', 'ag-ink-tip-item'), row = mk(doc, 'div', 'ag-ink-tip-row');
      const dot = mk(doc, 'span', 'ag-ink-tip-dot');
      dot.style.backgroundColor = PURE_HEX[(nameToHue.has(m.id) ? Number(nameToHue.get(m.id)) : (i % PURE_HEX.length)) % PURE_HEX.length];
      const sharePct = dayInfo.agg && dayInfo.agg.total > 0 ? ' (' + ((m.total / dayInfo.agg.total) * 100).toFixed(1) + '%)' : '';
      row.appendChild(dot); row.appendChild(mk(doc, 'span', 'ag-ink-tip-nm', m.id));
      row.appendChild(mk(doc, 'span', 'ag-ink-tip-tot', (m.totalDisp || fmtTok(m.total)) + sharePct));
      item.appendChild(row);
      if (m.hasMetrics !== false) {
        const grid = mk(doc, 'div', 'ag-ink-tip-grid'), denom = (m.input || 0) + (m.cacheRead || 0) + (m.cacheWrite || 0);
        addKv(doc, grid, '\u8F93\u5165:', fmtTok(m.input || 0));
        addKv(doc, grid, '\u8F93\u51FA:', fmtTok(m.output || 0));
        addKv(doc, grid, '\u7F13\u5B58\u547D\u4E2D:', denom > 0 ? ((m.cacheRead / denom) * 100).toFixed(1) + '%' : '0%');
        addKv(doc, grid, '\u7F13\u5B58\u8BFB\u53D6:', fmtTok(m.cacheRead || 0));
        addKv(doc, grid, '\u7F13\u5B58\u5199\u5165:', fmtTok(m.cacheWrite || 0));
        if (m.calls > 0) addKv(doc, grid, '\u8C03\u7528:', m.calls + '\u6B21');
        item.appendChild(grid);
      }
      tip.appendChild(item);
    }
    tip.setAttribute('data-show', '1');
    positionTip(tip, anchorEl, doc);
  }

  function readColorKey(el) {
    if (!el) return '';
    const mc = el.style?.getPropertyValue?.('--_mc-d')?.trim?.() || '';
    if (mc) return 'mc:' + mc.toLowerCase();
    const dc = el.getAttribute?.('data-color') || '';
    return dc ? 'dc:' + dc : '';
  }

  function enhanceModelCharts(doc) {
    if (!doc || !active || destroyed || typeof doc.querySelectorAll !== 'function') return;
    const charts = doc.querySelectorAll('.ag-cs-home-chart:not([data-ag-ink-mchart="1"])');
    if (!charts || charts.length === 0) return;
    const dailyIndex = loadDailyUsageIndex();

    for (let i = 0; i < charts.length; i++) {
      const chart = charts[i];
      const cols = chart.querySelectorAll ? chart.querySelectorAll('.ag-cs-home-chart-col') : [];
      if (!cols || cols.length === 0) continue;
      const panel = chart.closest ? chart.closest('.ag-cs-home-panel') : chart.parentElement;
      const rows = panel && panel.querySelectorAll ? panel.querySelectorAll('.ag-cs-home-model') : [];
      const keyToHue = new Map(), keyToName = new Map(), nameToHue = new Map();
      for (let r = 0; r < rows.length; r++) {
        const sw = rows[r].querySelector?.('.ag-cs-home-model-swatch');
        const mName = rows[r].querySelector?.('.ag-cs-home-model-name')?.textContent?.trim() || ('Model ' + (r + 1));
        const hue = String(r % PURE_HEX.length);
        nameToHue.set(mName, hue);
        if (sw && sw.setAttribute) {
          sw.setAttribute('data-ink-hue', hue);
          const ck = readColorKey(sw);
          if (ck && !keyToHue.has(ck)) { keyToHue.set(ck, hue); keyToName.set(ck, mName); }
        }
      }

      const dayEntries = [];
      let maxPct = 0;
      for (let j = 0; j < cols.length; j++) {
        const col = cols[j];
        const rawTitle = String(col.title || '').trim();
        const parts = rawTitle.split('\u00B7');
        const dateLbl = (parts[0] || '').trim() || ('D' + (j + 1));
        const tokLbl = (parts[1] || '').trim();
        const pct = parseFloat(String(col.style?.height || '0')) || 0;
        if (pct > maxPct) maxPct = pct;
        const segEls = col.querySelectorAll ? col.querySelectorAll('.ag-cs-home-chart-seg') : [];
        const segs = [], fallbackModels = [];
        for (let s = 0; s < segEls.length; s++) {
          const segPct = parseFloat(String(segEls[s].style?.height || '0')) || 0;
          if (segPct <= 0) continue;
          const ck = readColorKey(segEls[s]);
          let hue = ck && keyToHue.has(ck) ? keyToHue.get(ck) : String(s % PURE_HEX.length);
          if (ck && !keyToHue.has(ck)) keyToHue.set(ck, hue);
          segs.push({ pct: segPct, hue });
          fallbackModels.push({ id: (ck && keyToName.get(ck)) || ('Model ' + (s + 1)), total: 0, totalDisp: segPct.toFixed(1) + '%', hasMetrics: false });
        }
        if (segs.length === 0 && pct > 0) segs.push({ pct: 100, hue: '0' });
        const mdKey = parseMdKey(dateLbl);
        const agg = mdKey ? dailyIndex.get(mdKey) || null : null;
        dayEntries.push({ dateLbl, tokLbl, pct, rawTitle, segs, agg, fallbackModels });
      }
      if (dayEntries.length === 0) continue;

      const wrap = mk(doc, 'div', 'ag-ink-mchart'), stage = mk(doc, 'div', 'ag-ink-mchart-stage'), labels = mk(doc, 'div', 'ag-ink-mchart-labels');
      const dense = dayEntries.length > 10, lblStep = dayEntries.length > 14 ? Math.ceil(dayEntries.length / 7) : 1;
      for (let k = 0; k < dayEntries.length; k++) {
        const d = dayEntries[k], ratio = maxPct > 0 ? d.pct / maxPct : 0;
        const hPct = d.pct > 0 ? Math.max(16, Math.round(16 + Math.pow(ratio, 0.45) * 84)) : 0;
        const colEl = mk(doc, 'div', 'ag-ink-dbar-col'), stack = mk(doc, 'div', 'ag-ink-dbar-stack');
        if (!dense && d.tokLbl) colEl.appendChild(mk(doc, 'span', 'ag-ink-dbar-val', d.tokLbl));
        stack.style.height = (hPct > 0 ? hPct : 4) + '%';
        if (dense) stack.style.width = '14px';
        for (const sg of d.segs) {
          const seg = mk(doc, 'div', 'ag-ink-dbar-seg');
          seg.setAttribute('data-hue', sg.hue);
          seg.style.flexGrow = String(Math.max(1, Math.round(sg.pct)));
          seg.style.height = sg.pct.toFixed(1) + '%';
          stack.appendChild(seg);
        }
        colEl.appendChild(stack);
        colEl.addEventListener('mouseenter', () => showBarTip(doc, stack, d, nameToHue));
        colEl.addEventListener('mouseleave', () => hideBarTip(doc));
        stage.appendChild(colEl);
        labels.appendChild(mk(doc, 'span', 'ag-ink-dbar-lbl', (k % lblStep === 0 || k === dayEntries.length - 1) ? d.dateLbl : ''));
      }
      wrap.appendChild(stage); wrap.appendChild(labels);
      chart.setAttribute('data-ag-ink-mchart', '1');
      chart.insertBefore(wrap, chart.firstChild);
    }
  }

  function restoreModelCharts(doc) {
    const d = doc || mountedDoc || (typeof document !== 'undefined' ? document : null);
    if (!d || typeof d.querySelectorAll !== 'function') return;
    hideBarTip(d);
    d.querySelectorAll('.ag-ink-mchart').forEach((n) => n.remove());
    d.querySelectorAll('.ag-cs-home-chart[data-ag-ink-mchart]').forEach((c) => c.removeAttribute('data-ag-ink-mchart'));
    d.querySelectorAll('.ag-cs-home-model-swatch[data-ink-hue]').forEach((s) => s.removeAttribute('data-ink-hue'));
  }

  function ensureObservers(doc) {
    const MO = typeof MutationObserver === 'function' ? MutationObserver : G && G.MutationObserver;
    if (!MO || destroyed) return;
    if (!chartObserver && doc?.body) {
      try {
        chartObserver = new MO((muts) => {
          if (!active || destroyed) return;
          let hit = false;
          for (let i = 0; i < muts.length && !hit; i++) {
            const added = muts[i].addedNodes;
            for (let j = 0; j < added.length; j++) {
              const n = added[j];
              if (n && n.nodeType === 1) {
                const cls = typeof n.className === 'string' ? n.className : '';
                if (cls.includes('ag-cs-home-chart') || cls.includes('ag-cs-home-model') || cls.includes('ag-cs-home-panel') || (n.querySelector && n.querySelector('.ag-cs-home-chart'))) {
                  hit = true; break;
                }
              }
            }
          }
          if (hit) enhanceModelCharts(doc);
          const barChg = !toneObservedTb || !toneObservedTb.isConnected || !toneObservedBar || !toneObservedBar.isConnected || muts.some((m) => m.target && toneObservedBar.contains?.(m.target));
          if (barChg) scheduleTonePosition(doc);
        });
        chartObserver.observe(doc.body, { childList: true, subtree: true });
      } catch { chartObserver = null; }
    }
    if (!themeObserver && doc?.documentElement) {
      try {
        themeObserver = new MO(() => { if (active && !destroyed) applyToneVars(doc, currentTone); });
        themeObserver.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-ag-cs-theme'] });
      } catch { themeObserver = null; }
    }
  }

  function setTone(val, doc) {
    const t = clampTone(val);
    saveStoredTone(t);
    applyToneVars(doc || mountedDoc, t);
    return t;
  }

  function mount(doc) {
    if (!doc || !doc.head) return false;
    let st = doc.getElementById ? doc.getElementById(STUDIO_STYLE_ID) : null;
    if (!st) {
      st = doc.createElement('style');
      st.id = STUDIO_STYLE_ID;
      st.setAttribute('data-ag-prism-ink-studio', '1');
      st.textContent = STUDIO_CSS;
      doc.head.appendChild(st);
    } else if (st.textContent !== STUDIO_CSS) {
      st.textContent = STUDIO_CSS;
    }
    currentTone = loadStoredTone();
    active = true;
    mountToneControl(doc);
    enhanceModelCharts(doc);
    ensureObservers(doc);
    return true;
  }

  function unmount(doc) {
    const d = doc || mountedDoc || (typeof document !== 'undefined' ? document : null);
    if (d?.getElementById) {
      try { d.getElementById(STUDIO_STYLE_ID)?.remove?.(); } catch {}
      try { d.getElementById(TONE_CTRL_ID)?.remove?.(); } catch {}
      try { d.getElementById(TIP_ID)?.remove?.(); } catch {}
    }
    if (chartObserver) { try { chartObserver.disconnect(); } catch {} chartObserver = null; }
    if (themeObserver) { try { themeObserver.disconnect(); } catch {} themeObserver = null; }
    if (toneResizeObs) { try { toneResizeObs.disconnect(); } catch {} toneResizeObs = null; }
    toneObservedBar = null;
    toneObservedTb = null;
    if (layoutRaf) {
      const caf = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : G && G.cancelAnimationFrame;
      try { if (caf) caf(layoutRaf); } catch {}
      layoutRaf = 0;
    }
    if (onWinResize) {
      const win = d?.defaultView || (typeof window !== 'undefined' ? window : G);
      try { win?.removeEventListener?.('resize', onWinResize); } catch {}
      onWinResize = null;
    }
    restoreModelCharts(d);
    clearToneVars(d);
    active = false;
  }

  function sync(opts) {
    if (destroyed) return { ok: false, active: false };
    const doc = (opts && opts.doc) || mountedDoc || (typeof document !== 'undefined' ? document : null);
    if (!doc) return { ok: false, active: false };
    mountedDoc = doc;
    const isInk = opts && typeof opts.palette === 'string'
      ? opts.palette === 'ink'
      : Boolean(doc.documentElement?.getAttribute?.(PALETTE_ATTR) === 'ink');
    if (isInk) mount(doc);
    else unmount(doc);
    return { ok: true, active, tone: currentTone };
  }

  function destroy(doc) {
    destroyed = true;
    unmount(doc);
    mountedDoc = null;
  }

  return {
    STUDIO_STYLE_ID,
    TONE_CTRL_ID,
    TIP_ID,
    buildStudioCss: () => STUDIO_CSS,
    getTone: () => currentTone,
    setTone,
    computeToneCenter,
    positionToneControl,
    enhanceModelCharts,
    sync,
    destroy,
    getState: () => ({ active, destroyed, tone: currentTone, styleId: STUDIO_STYLE_ID, toneCtrlId: TONE_CTRL_ID }),
  };
});
