// Prism Ink v5 (Channel 17): dark scroll + Xuan-paper scroll, click ink-bloom, 0 innerHTML, 0 :has().
(function (root, factory) {
  const api = factory(root);
  if (root) root.__agPrismInkTheme = api;
  if (typeof window !== 'undefined' && window && window !== root) window.__agPrismInkTheme = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  const STYLE_ID = 'ag-prism-ink-css';
  const ART_STYLE_ID = 'ag-prism-ink-art-css';
  const BLOOM_CANVAS_ID = 'ag-prism-ink-bloom-cv';
  const PALETTE_ATTR = 'data-ag-cs-palette';
  const I = 'html[data-ag-cs-style][data-ag-cs-palette="ink"]';
  const N = I + ':not([data-ag-prism-wallpaper="on"]):not([data-ag-cs-ambient="0"]) ';
  const M = (p) => 'color-mix(in srgb,var(--foreground) ' + p + '%,transparent)';

  const svgUri = (svg) => 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  const INK_GRAIN_URI = svgUri(
    "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>" +
      "<filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/>" +
      "<feColorMatrix type='saturate' values='0'/></filter>" +
      "<rect width='240' height='240' filter='url(#g)' opacity='1'/></svg>"
  );
  const INK_BRUSH_URI = svgUri(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 360 32' preserveAspectRatio='none'>" +
      "<path d='M4,18 C28,11 76,9 144,12 C214,15 276,12 346,15 C284,18 214,17 142,17 C78,17 30,21 4,18 Z' fill='#000' opacity='.9'/>" +
      "<path d='M16,22 C66,19 138,20 206,19 C264,18 312,19 354,17 C308,23 248,24 182,23 C112,22 54,26 16,22 Z' fill='#000' opacity='.78'/>" +
      "<path d='M18,12 C78,7 166,9 246,8 C288,8 324,10 348,10 C312,12 262,11 206,11 C134,11 66,13 18,12 Z' fill='#000' opacity='.58'/>" +
      "<path d='M36,26 C108,24 192,26 278,24 C308,23 332,24 344,23 C312,26 254,27 188,27 C124,27 72,28 36,26 Z' fill='#000' opacity='.42'/>" +
      "<circle cx='336' cy='9' r='1.3' fill='#000' opacity='.65'/><circle cx='350' cy='21' r='1.1' fill='#000' opacity='.55'/><circle cx='316' cy='27' r='.9' fill='#000' opacity='.5'/></svg>"
  );

  function hash2(ix, iy) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  // Pure-black circular click ink-bloom engine (0fps idle + VRAM reclaim)
  let bloomCanvas = null, bloomCtx = null, bloomRaf = 0, bloomIdleTimer = 0, bloomDrops = [];
  let bloomListenerBound = false, bloomW = 0, bloomH = 0, bloomDpr = 1;

  function isBloomAllowed(doc) {
    const de = doc && doc.documentElement;
    if (!de || !de.getAttribute || de.getAttribute(PALETTE_ATTR) !== 'ink') return false;
    if (de.getAttribute('data-ag-cs-motion') === 'off' || de.getAttribute('data-ag-cs-ambient') === '0') return false;
    if (de.getAttribute('data-has-browser-hole') === 'true' || doc.body?.getAttribute?.('data-has-browser-hole') === 'true') return false;
    const win = doc.defaultView || (typeof window !== 'undefined' ? window : G);
    if (de.getAttribute('data-ag-cs-ignore-rm') !== '1' && win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return false;
    return true;
  }

  function ensureBloomCanvas(doc) {
    if (!doc || !doc.body) return null;
    if (!bloomCanvas || !bloomCanvas.isConnected) {
      bloomCanvas = doc.getElementById ? doc.getElementById(BLOOM_CANVAS_ID) : null;
      if (!bloomCanvas) {
        bloomCanvas = doc.createElement('canvas');
        bloomCanvas.id = BLOOM_CANVAS_ID;
        bloomCanvas.setAttribute('aria-hidden', 'true');
        bloomCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9990;display:block;';
        doc.body.appendChild(bloomCanvas);
      }
      bloomCtx = bloomCanvas.getContext ? bloomCanvas.getContext('2d') : null;
    }
    const win = doc.defaultView || (typeof window !== 'undefined' ? window : G);
    const vw = Math.max(1, Math.round((win && win.innerWidth) || 1280));
    const vh = Math.max(1, Math.round((win && win.innerHeight) || 800));
    const dpr = Math.min(1.5, Math.max(1, (win && win.devicePixelRatio) || 1));
    const tw = Math.round(vw * dpr), th = Math.round(vh * dpr);
    if (bloomCanvas.width !== tw || bloomCanvas.height !== th) {
      bloomCanvas.width = tw; bloomCanvas.height = th; bloomW = vw; bloomH = vh; bloomDpr = dpr;
    }
    return bloomCtx;
  }

  function reclaimBloomVram() {
    bloomIdleTimer = 0;
    if (bloomDrops.length > 0 || !bloomCanvas) return;
    try { bloomCanvas.width = 0; bloomCanvas.height = 0; bloomW = 0; bloomH = 0; } catch {}
  }

  function stepBloomFrame(now) {
    bloomRaf = 0;
    const doc = mountedDoc || (typeof document !== 'undefined' ? document : null);
    if (destroyed || !doc || !active || bloomDrops.length === 0) {
      if (bloomCtx && bloomCanvas && bloomCanvas.width > 0) bloomCtx.clearRect(0, 0, bloomCanvas.width, bloomCanvas.height);
      return;
    }
    const ctx = ensureBloomCanvas(doc);
    if (!ctx) { bloomDrops = []; return; }
    const isLight = doc.documentElement?.getAttribute?.('data-ag-cs-theme') === 'light' || doc.documentElement?.getAttribute?.('data-ag-ink-bright') === '1';
    ctx.save();
    ctx.setTransform(bloomDpr, 0, 0, bloomDpr, 0, 0);
    ctx.clearRect(0, 0, bloomW, bloomH);

    const alive = [];
    for (let i = 0; i < bloomDrops.length; i++) {
      const d = bloomDrops[i], elapsed = now - d.t0;
      if (elapsed >= d.dur) continue;
      alive.push(d);
      const p = clamp01(elapsed / d.dur);
      const spread = 1 - Math.pow(1 - p, 2.5);
      const fade = Math.pow(1 - p, 1.55);
      const curR = 12 + spread * d.maxR;
      const rgb = isLight ? '38,37,34' : '0,0,0';

      const haloR = curR * 1.35, haloG = ctx.createRadialGradient(d.x, d.y, curR * 0.2, d.x, d.y, haloR), haloA = (isLight ? 0.085 : 0.17) * fade;
      haloG.addColorStop(0, 'rgba(' + rgb + ',0)'); haloG.addColorStop(0.5, 'rgba(' + rgb + ',' + haloA.toFixed(4) + ')');
      haloG.addColorStop(0.82, 'rgba(' + rgb + ',' + (haloA * 0.36).toFixed(4) + ')'); haloG.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = haloG; ctx.beginPath(); ctx.arc(d.x, d.y, haloR, 0, Math.PI * 2); ctx.fill();
      const ringG = ctx.createRadialGradient(d.x, d.y, curR * 0.24, d.x, d.y, curR), peakA = (isLight ? 0.20 : 0.42) * fade;
      ringG.addColorStop(0, 'rgba(' + rgb + ',0)'); ringG.addColorStop(0.34, 'rgba(' + rgb + ',' + (peakA * 0.4).toFixed(4) + ')');
      ringG.addColorStop(0.6, 'rgba(' + rgb + ',' + peakA.toFixed(4) + ')'); ringG.addColorStop(0.84, 'rgba(' + rgb + ',' + (peakA * 0.34).toFixed(4) + ')');
      ringG.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = ringG; ctx.beginPath(); ctx.arc(d.x, d.y, curR, 0, Math.PI * 2); ctx.fill();
      if (p < 0.38) {
        const coreA = (1 - p / 0.38) * (isLight ? 0.11 : 0.18), coreR = 8 + spread * 24, cg = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, coreR);
        cg.addColorStop(0, 'rgba(' + rgb + ',' + coreA.toFixed(4) + ')'); cg.addColorStop(1, 'rgba(' + rgb + ',0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(d.x, d.y, coreR, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
    bloomDrops = alive;

    const win = doc.defaultView || (typeof window !== 'undefined' ? window : G);
    if (bloomDrops.length > 0 && win?.requestAnimationFrame) {
      bloomRaf = win.requestAnimationFrame(stepBloomFrame);
    } else if (win?.setTimeout) {
      if (bloomIdleTimer) win.clearTimeout(bloomIdleTimer);
      bloomIdleTimer = win.setTimeout(reclaimBloomVram, 1500);
    }
  }

  function spawnInkDrop(x, y, doc) {
    const d = doc || mountedDoc || (typeof document !== 'undefined' ? document : null);
    if (!d || !isBloomAllowed(d)) return false;
    const win = d.defaultView || (typeof window !== 'undefined' ? window : G);
    if (!win || typeof win.requestAnimationFrame !== 'function') return false;
    if (bloomIdleTimer) { win.clearTimeout(bloomIdleTimer); bloomIdleTimer = 0; }
    if (bloomDrops.length >= 8) bloomDrops.shift();
    const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    bloomDrops.push({ x, y, t0: now, dur: 1600, maxR: 112 + hash2(Math.round(x), Math.round(y)) * 34 });
    if (!bloomRaf) bloomRaf = win.requestAnimationFrame(stepBloomFrame);
    return true;
  }

  function onPointerDown(ev) {
    if (!active || destroyed || !ev) return;
    if (typeof ev.button === 'number' && ev.button !== 0) return;
    if (typeof ev.clientX !== 'number' || typeof ev.clientY !== 'number') return;
    spawnInkDrop(ev.clientX, ev.clientY, mountedDoc);
  }

  function bindBloomListener(doc) {
    if (bloomListenerBound || !doc || typeof doc.addEventListener !== 'function') return;
    doc.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
    bloomListenerBound = true;
  }

  function unbindBloomListener(doc) {
    const d = doc || mountedDoc || (typeof document !== 'undefined' ? document : null);
    if (bloomListenerBound && d?.removeEventListener) {
      try { d.removeEventListener('pointerdown', onPointerDown, { capture: true }); } catch {}
    }
    bloomListenerBound = false; bloomDrops = [];
    const win = (d && d.defaultView) || (typeof window !== 'undefined' ? window : G);
    if (bloomRaf && win?.cancelAnimationFrame) { try { win.cancelAnimationFrame(bloomRaf); } catch {} }
    bloomRaf = 0;
    if (bloomIdleTimer && win?.clearTimeout) { try { win.clearTimeout(bloomIdleTimer); } catch {} }
    bloomIdleTimer = 0;
    if (bloomCanvas) { try { bloomCanvas.remove(); } catch {} bloomCanvas = null; bloomCtx = null; }
    else if (d?.getElementById) { try { d.getElementById(BLOOM_CANVAS_ID)?.remove?.(); } catch {} }
  }

  const INK_CSS = [
    I + ',' + I + '[data-ag-cs-theme="dark"]{color-scheme:dark!important;' +
      '--ag-prism-ink-abyss:#050505;--ag-prism-ink-scorched:#0A0A0A;--ag-prism-ink-thick:#141413;--ag-prism-ink-heavy:#262624;' +
      '--ag-prism-ink-light:#888782;--ag-prism-ink-clear:#C6C4BD;--ag-prism-ink-xuan:#F0EDE6;--ag-prism-ink-red:#C8282B;--ag-prism-ink-red-hi:#E0453E;--ag-prism-ink-red-lo:#8E181C;' +
      '--background:#0A0A0A!important;--content:#0A0A0A!important;--shell:#050505!important;--body-background:#050505!important;' +
      '--sidebar:#080808!important;--sidebar-muted:rgba(240,237,230,.048)!important;--sidebar-secondary:rgba(240,237,230,.085)!important;' +
      '--card:#141413!important;--card-border:rgba(240,237,230,.12)!important;--border:rgba(240,237,230,.085)!important;' +
      '--ag-cs-tonal-0:#050505;--ag-cs-tonal-1:#0A0A0A;--ag-cs-tonal-2:#141413;--ag-cs-tonal-3:#1E1E1C;--ag-cs-tonal-4:#282825;' +
      '--secondary:#1B1B19!important;--muted:#121211!important;--foreground:#F0EDE6!important;--secondary-foreground:#C6C4BD!important;' +
      '--muted-foreground:#888782!important;--placeholder:#6E6D68!important;--primary:#E4E1D9!important;--primary-foreground:#0A0A0A!important;' +
      '--link:#DFDCD4!important;--error:#D8D5CD!important;--warning:#C6C4BD!important;--success:#E2DFD7!important;--scrim:rgba(4,4,4,.82)!important;' +
      '--bg-selection:rgba(240,237,230,.22)!important;--focus-ring-color:rgba(240,237,230,.40)!important;--fg-cursor:#F0EDE6!important;' +
      '--ag-prism-cobalt:#E4E1D9;--ag-prism-iris:#B8B6AE;--ag-prism-coral:#8E8C86;--ag-prism-amber:#F0EDE6;' +
      '--ag-cs-specular:rgba(240,237,230,.10);--ag-cs-accent:#DFDCD4;--_sb:linear-gradient(180deg,#F0EDE6,#9E9C95);--_sg:none;' +
      '--_rb:linear-gradient(180deg,#F0EDE6,#A6A49D 50%,#5C5B57);--_rr:conic-gradient(#1E1E1C 0deg,#9E9C95 120deg,#F0EDE6 235deg,#666560 320deg,#1E1E1C 360deg);--_ro:none;' +
      '--_x4:conic-gradient(#343432 0deg,#9E9C95 130deg,#F0EDE6 240deg,#6E6D68 320deg,#343432 360deg);--_ks:0 2px 8px rgba(0,0,0,.55);--_rs:none;--_cs:none;--_ng:none;' +
      '--_cb:#C8C5BC;--_na:#F0EDE6;--_nd:color-mix(in srgb,#F0EDE6 30%,var(--muted-foreground));--_sh:linear-gradient(180deg,rgba(240,237,230,.032),rgba(6,6,6,.22));' +
      '--_ss:rgba(240,237,230,.075);--_sy:inset 0 1px 0 rgba(240,237,230,.12),0 2px 8px -4px rgba(0,0,0,.55);' +
      '--_d0:#EAE7E0;--_d1:#D0CEC6;--_d2:#B6B4AC;--_d3:#9C9A93;--_d4:#84827C;--_d5:#6E6C67;--_d6:#C2C0B8;--_d7:#A8A69E;--_d8:#8F8D86;--_d9:#5C5B56;' +
      '--ag-cs-panel-bg:rgba(13,13,12,.86);--ag-cs-popover-bg:rgba(16,16,15,.95);--ag-cs-pill-bg:rgba(26,26,24,.88);--ag-cs-menu-bg:rgba(12,12,11,.95);' +
      '--ag-cs-menu-sheen:linear-gradient(rgba(240,237,230,.04),transparent 42%);--ag-cs-menu-bd:rgba(240,237,230,.14);' +
      '--ag-cs-dlg-bg:#0E0E0D;--ag-cs-dlg-nav-bg:#070706;--ag-cs-dlg-nav-hov:#161614;--ag-cs-dlg-nav-act:#1E1E1C;' +
      '--ag-cs-bubble:rgba(18,18,17,.88);--ag-cs-ripple-ink:#888782;--ag-cs-ripple-wave:#DFDCD4;--ag-cs-thought-rule:rgba(240,237,230,.24);' +
      '--ag-cs-run-core:#0C0C0B;--ag-cs-run-star:#F0EDE6;--ag-cs-run-wash:linear-gradient(90deg,rgba(240,237,230,.09),rgba(240,237,230,.02) 55%,transparent);' +
      '--ag-stream-f0:#F0EDE62E;--ag-stream-f1:#F0EDE66B;--ag-stream-f2:#F0EDE6A8;--ag-stream-f3:#F0EDE6D9;--ag-stream-f4:#F0EDE6F2;' +
      '--ag-prism-ink-diff-add-bg:rgba(240,237,230,.11);--ag-prism-ink-diff-add-word:rgba(240,237,230,.22);' +
      '--ag-prism-ink-diff-del-bg:rgba(120,118,112,.14);--ag-prism-ink-diff-del-word:rgba(160,158,150,.24);' +
      '--editor-diff-inserted-line-background:var(--ag-prism-ink-diff-add-bg)!important;--editor-diff-inserted-text-background:var(--ag-prism-ink-diff-add-word)!important;' +
      '--editor-diff-removed-line-background:var(--ag-prism-ink-diff-del-bg)!important;--editor-diff-removed-text-background:var(--ag-prism-ink-diff-del-word)!important;' +
      '--vscode-diffEditor-insertedLineBackground:var(--ag-prism-ink-diff-add-bg)!important;--vscode-diffEditor-insertedTextBackground:var(--ag-prism-ink-diff-add-word)!important;' +
      '--vscode-diffEditor-removedLineBackground:var(--ag-prism-ink-diff-del-bg)!important;--vscode-diffEditor-removedTextBackground:var(--ag-prism-ink-diff-del-word)!important;' +
      '--vscode-editor-selectionBackground:rgba(240,237,230,.22)!important;--vscode-editor-findMatchHighlightBackground:rgba(240,237,230,.20)!important;' +
      '--vscode-editor-findMatchBackground:rgba(240,237,230,.34)!important;--vscode-editor-lineHighlightBackground:rgba(240,237,230,.05)!important;' +
      '--rt-color-info:#DFDCD4!important;--rt-color-success:#F0EDE6!important;--rt-color-warning:#C4C2BB!important;--rt-color-error:#A6A49D!important;' +
      '--ag-prism-ink-feibai-h:linear-gradient(90deg,transparent,rgba(240,237,230,.22) 16%,rgba(240,237,230,.36) 50%,rgba(240,237,230,.18) 84%,transparent);' +
      '--ag-prism-ink-feibai-v:linear-gradient(180deg,transparent,rgba(240,237,230,.16) 16%,rgba(240,237,230,.26) 50%,rgba(240,237,230,.12) 84%,transparent);' +
      '--ag-prism-ink-art-op-conv:.78;--ag-prism-ink-art-op-home:.92;--ag-prism-ink-veil-sb:linear-gradient(180deg,rgba(6,6,6,.82),rgba(6,6,6,.70) 55%,rgba(6,6,6,.84));--ag-prism-ink-veil-read:linear-gradient(90deg,transparent 0%,rgba(8,8,7,.46) 11%,rgba(8,8,7,.68) 25%,rgba(8,8,7,.68) 75%,rgba(8,8,7,.46) 89%,transparent 100%);--ag-prism-ink-grain-op:.025;' +
      '--ag-prism-ink-syn-kw:#F5F2EB;--ag-prism-ink-syn-fn:#E2DFD7;--ag-prism-ink-syn-str:#C8C6BE;--ag-prism-ink-syn-num:#D6D4CC;' +
      '--ag-prism-ink-syn-type:#B5B3AB;--ag-prism-ink-syn-com:#7D7C77;--ag-prism-ink-syn-var:#CECCC4;--ag-prism-ink-syn-del:#9C9A93;' +
      '--sw-c:linear-gradient(90deg,rgba(244,241,234,.42),rgba(218,215,208,.32) 56%,rgba(164,162,155,.16) 86%,transparent);}',
    I + '[data-ag-cs-theme="light"],' + I + '[data-ag-ink-bright="1"]{color-scheme:light!important;' +
      '--ag-prism-ink-abyss:#E5E2DA;--ag-prism-ink-scorched:#F2EFE9;--ag-prism-ink-thick:#FAF8F3;--ag-prism-ink-heavy:#D0CCC2;' +
      '--ag-prism-ink-light:#6D6B65;--ag-prism-ink-clear:#3E3D39;--ag-prism-ink-xuan:#161614;--ag-prism-ink-red:#B51F24;--ag-prism-ink-red-hi:#D43532;--ag-prism-ink-red-lo:#7E1418;' +
      '--background:#F4EFE2!important;--content:#F4EFE2!important;--shell:#EAE3D4!important;--body-background:#EAE3D4!important;' +
      '--sidebar:#EDE6D8!important;--sidebar-muted:rgba(28,24,18,.055)!important;--sidebar-secondary:rgba(28,24,18,.09)!important;' +
      '--card:#FAF6EC!important;--card-border:rgba(28,24,18,.16)!important;--border:rgba(28,24,18,.12)!important;' +
      '--ag-cs-tonal-0:#E3DCCB;--ag-cs-tonal-1:#F4EFE2;--ag-cs-tonal-2:#FAF6EC;--ag-cs-tonal-3:#EFE9DA;--ag-cs-tonal-4:#FDFBF4;' +
      '--secondary:#ECE5D7!important;--muted:#EFE9DB!important;--foreground:#1B1814!important;--secondary-foreground:#443E36!important;' +
      '--muted-foreground:#6D6B65!important;--placeholder:#7E7C76!important;--primary:#1D1D1A!important;--primary-foreground:#FAF8F3!important;' +
      '--link:#262622!important;--error:#2C2B28!important;--warning:#484642!important;--success:#1D1D1A!important;--scrim:rgba(22,22,20,.34)!important;' +
      '--bg-selection:rgba(22,22,20,.16)!important;--focus-ring-color:rgba(22,22,20,.36)!important;--fg-cursor:#161614!important;' +
      '--ag-prism-cobalt:#1D1D1A;--ag-prism-iris:#454440;--ag-prism-coral:#6D6B65;--ag-prism-amber:#2A2926;' +
      '--ag-cs-specular:rgba(255,254,250,.85);--ag-cs-accent:#1D1D1A;--_sb:linear-gradient(180deg,#161614,#565550);--_sg:none;' +
      '--_rb:linear-gradient(180deg,#161614,#5E5D58 55%,#9C9A93);--_rr:conic-gradient(#D8D5CD 0deg,#6D6B65 120deg,#161614 235deg,#8E8C85 320deg,#D8D5CD 360deg);--_ro:none;' +
      '--_x4:conic-gradient(#B5B2AA 0deg,#5C5B56 130deg,#161614 240deg,#7E7C76 320deg,#B5B2AA 360deg);--_ks:0 2px 6px rgba(22,22,20,.14);--_rs:none;--_cs:none;--_ng:none;' +
      '--_cb:#3E3D39;--_na:#161614;--_nd:color-mix(in srgb,#161614 30%,var(--muted-foreground));--_sh:linear-gradient(180deg,rgba(255,254,250,.92),rgba(242,239,233,.48));' +
      '--_ss:rgba(250,248,243,.84);--_sy:inset 0 1px 0 rgba(255,254,250,.9),0 1px 4px rgba(22,22,20,.09);' +
      '--_d0:#1A1A18;--_d1:#32312E;--_d2:#4A4945;--_d3:#62605B;--_d4:#7A7872;--_d5:#929089;--_d6:#3E3D39;--_d7:#565550;--_d8:#6E6D67;--_d9:#A8A69F;' +
      '--ag-cs-panel-bg:rgba(250,246,236,.90);--ag-cs-popover-bg:rgba(252,248,240,.97);--ag-cs-pill-bg:rgba(236,229,215,.90);--ag-cs-menu-bg:rgba(252,248,240,.97);--ag-cs-menu-bg-l:rgba(252,248,240,.97);--_tg:#FAF6EC;--_tc:#1B1814;' +
      '--ag-cs-menu-sheen:linear-gradient(rgba(255,253,245,.86),transparent 42%);--ag-cs-menu-bd:rgba(28,24,18,.16);' +
      '--ag-cs-dlg-bg:#F4EFE2;--ag-cs-dlg-nav-bg:#EAE3D4;--ag-cs-dlg-nav-hov:rgba(28,24,18,.055);--ag-cs-dlg-nav-act:#FAF6EC;' +
      '--ag-cs-bubble:rgba(248,243,232,.93);--ag-cs-ripple-ink:#5D574E;--ag-cs-ripple-wave:#1B1814;--ag-cs-thought-rule:rgba(28,24,18,.26);' +
      '--ag-cs-run-core:#FAF8F3;--ag-cs-run-star:#161614;--ag-cs-run-wash:linear-gradient(90deg,rgba(22,22,20,.07),rgba(22,22,20,.02) 55%,transparent);' +
      '--ag-stream-f0:#1616142E;--ag-stream-f1:#1616146B;--ag-stream-f2:#161614A8;--ag-stream-f3:#161614D9;--ag-stream-f4:#161614F2;' +
      '--ag-prism-ink-diff-add-bg:rgba(22,22,20,.065);--ag-prism-ink-diff-add-word:rgba(22,22,20,.14);' +
      '--ag-prism-ink-diff-del-bg:rgba(22,22,20,.10);--ag-prism-ink-diff-del-word:rgba(22,22,20,.18);' +
      '--vscode-editor-selectionBackground:rgba(22,22,20,.16)!important;--vscode-editor-findMatchHighlightBackground:rgba(22,22,20,.15)!important;' +
      '--vscode-editor-findMatchBackground:rgba(22,22,20,.26)!important;--vscode-editor-lineHighlightBackground:rgba(22,22,20,.045)!important;' +
      '--rt-color-info:#2A2926!important;--rt-color-success:#161614!important;--rt-color-warning:#4A4945!important;--rt-color-error:#383734!important;' +
      '--ag-prism-ink-feibai-h:linear-gradient(90deg,transparent,rgba(22,22,20,.20) 16%,rgba(22,22,20,.34) 50%,rgba(22,22,20,.16) 84%,transparent);' +
      '--ag-prism-ink-feibai-v:linear-gradient(180deg,transparent,rgba(22,22,20,.16) 16%,rgba(22,22,20,.26) 50%,rgba(22,22,20,.12) 84%,transparent);' +
      '--ag-prism-ink-art-op-conv:.86;--ag-prism-ink-art-op-home:.94;--ag-prism-ink-veil-sb:linear-gradient(180deg,rgba(237,230,216,.84),rgba(237,230,216,.74) 55%,rgba(237,230,216,.86));--ag-prism-ink-veil-read:linear-gradient(90deg,transparent 0%,rgba(244,239,226,.18) 12%,rgba(244,239,226,.34) 28%,rgba(244,239,226,.34) 72%,rgba(244,239,226,.18) 88%,transparent 100%);--ag-prism-ink-grain-op:.042;' +
      '--ag-prism-ink-syn-kw:#0E0E0C;--ag-prism-ink-syn-fn:#242420;--ag-prism-ink-syn-str:#44433E;--ag-prism-ink-syn-num:#34332F;' +
      '--ag-prism-ink-syn-type:#52504B;--ag-prism-ink-syn-com:#7A7872;--ag-prism-ink-syn-var:#2C2B28;--ag-prism-ink-syn-del:#5C5B56;' +
      '--sw-c:linear-gradient(90deg,rgba(24,22,18,.34),rgba(52,48,42,.26) 56%,rgba(96,92,84,.12) 86%,transparent);}',
    I + ' :is(.ag-cs-conv-aura-host,.ag-cs-conv-glow,.ag-cs-prism-rim-cv,.ag-cs-ripple-host,.ag-cs-ripple-canvas,.ag-cs-brand-glow){display:none!important;opacity:0!important;}',
    N + ':is([data-ag-cs-conv-seat="1"],.agy-home):not([data-has-browser-hole="true"]){position:relative!important;overflow:hidden!important;isolation:isolate!important;background-color:var(--ag-prism-ink-canvas-bg,var(--background))!important;background-image:none!important;}',
    N + '[data-ag-cs-conv-seat="1"]:not([data-has-browser-hole="true"])::before,' + N + '.agy-home:not([data-has-browser-hole="true"])::before{content:""!important;position:absolute!important;inset:0!important;pointer-events:none!important;z-index:0!important;background-color:transparent!important;background-image:var(--ag-prism-ink-painting,none)!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;opacity:var(--ag-prism-ink-art-op-conv,.78)!important;filter:var(--ag-prism-ink-art-filter,none)!important;}',
    N + '.agy-home:not([data-has-browser-hole="true"])::before{opacity:var(--ag-prism-ink-art-op-home,.90)!important;}',
    N + '[data-ag-cs-conv-seat="1"]:not([data-has-browser-hole="true"])::after{content:""!important;position:absolute!important;inset:0!important;pointer-events:none!important;z-index:0!important;background:var(--ag-prism-ink-veil-read,none)!important;}',
    N + '[data-ag-cs-conv-seat="1"]>*,' + N + '.agy-home>:not(.ag-cs-ripple-host){position:relative;z-index:1;}',
    N + '[data-testid="sidebar-split"]>div:first-child{background-image:var(--ag-prism-ink-veil-sb),var(--ag-prism-ink-painting,none)!important;background-size:cover,cover!important;background-position:left center,left center!important;background-repeat:no-repeat!important;}',
    N + '.agy-shell:not([data-has-browser-hole="true"]){position:relative;}',
    N + '.agy-shell:not([data-has-browser-hole="true"])::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:1;opacity:var(--ag-prism-ink-grain-op,.025);background-image:' + INK_GRAIN_URI + ';background-repeat:repeat;background-size:240px 240px;}',
    I + ' [data-testid="home-greeting"] .home-greeting-mark{color:var(--foreground)!important;filter:grayscale(1)!important;}',
    I + ' :is(#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],#ag-pulse-status-bar,[data-ag-pulse-bar="true"]){filter:grayscale(1) contrast(1.06)!important;}',
    I + ' :is(.ag-cs-model-glyph,[data-testid="model-selector-trigger"] span,[data-testid="model-selector-panel"] .ag-cs-model-glyph){filter:grayscale(1)!important;}',
    I + ' .ag-cs-model-glyph{--glyph-color:var(--secondary-foreground)!important;--glyph-color-hi:var(--foreground)!important;--glyph-glow:transparent!important;}',
    I + ' :is([data-testid="sidebar-split"],[data-testid="aux-pane-split"][data-ag-cs-aux-dual="1"])>div:nth-child(2):not([data-sash-handle]){background:var(--ag-prism-ink-feibai-v)!important;opacity:1!important;}',
    I + ' :is([data-testid="planner-response-text"],[data-testid="agent-response"],[data-testid="artifact-view"]) hr{border:0!important;height:1px!important;background:var(--ag-prism-ink-feibai-h)!important;}',
    I + '[data-ag-cs-sidebar="on"] :is([data-testid="conversation-row-sidebar"],.agy-sidebar-row)[data-selected="true"]{background-color:var(--_ss)!important;background-image:linear-gradient(90deg,color-mix(in srgb,var(--ag-prism-ink-red) 14%,transparent),color-mix(in srgb,var(--ag-prism-ink-red) 3%,transparent) 42%,transparent)!important;box-shadow:inset 0 1px 0 ' + M(12) + '!important;color:var(--foreground)!important;font-weight:500!important;}',
    I + '[data-ag-cs-sidebar="on"] :is([data-testid="conversation-row-sidebar"],.agy-sidebar-row)[data-selected="true"]:not([data-ag-cs-row-running="1"])::after{width:3px!important;left:5px!important;top:6px!important;bottom:6px!important;border-radius:1.5px!important;background:linear-gradient(180deg,var(--ag-prism-ink-red-hi),var(--ag-prism-ink-red) 62%,var(--ag-prism-ink-red-lo))!important;box-shadow:0 0 6px color-mix(in srgb,var(--ag-prism-ink-red) 40%,transparent)!important;}',
    I + ' .agy-aux-tab{position:relative!important;transition:background-color .22s var(--ag-ease-out),color .22s var(--ag-ease-out)!important;}',
    I + ' .agy-aux-tab:is([aria-selected="true"],[data-active="true"],[data-state="active"])::after{content:"";position:absolute;left:16%;right:16%;bottom:0;height:2px;border-radius:1px;background:linear-gradient(90deg,transparent,var(--ag-prism-ink-red) 28%,var(--ag-prism-ink-red-hi) 72%,transparent);pointer-events:none;}',
    I + ' div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-nav-active="1"]{position:relative!important;}',
    I + ' div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-nav-active="1"]::before{content:"";position:absolute;left:3px;top:6px;bottom:6px;width:3px;border-radius:1.5px;background:linear-gradient(180deg,var(--ag-prism-ink-red-hi),var(--ag-prism-ink-red));pointer-events:none;}',
    I + '[data-ag-cs-has-crab="1"] [data-ag-cs-top-toolbar="1"]~.surface-composer-card{margin-top:-40px!important;}',
    I + '[data-ag-cs-composer="on"] #antigravity\\.agentSidePanelInputBox [data-testid="input-box-bottom-toolbar"]{padding-bottom:4px!important;}',
    I + '[data-ag-cs-composer="on"] .surface-composer-card,' + I + ' .surface-composer-card{background-color:var(--ag-cs-panel-bg)!important;background-image:none!important;border:1px solid var(--card-border)!important;border-radius:10px!important;box-shadow:inset 0 1px 0 ' + M(12) + ',0 10px 28px -14px rgba(0,0,0,.52)!important;transition:border-color .22s var(--ag-ease-out),box-shadow .22s var(--ag-ease-out)!important;}',
    I + '[data-ag-cs-composer="on"] .surface-composer-card:focus-within,' + I + ' .surface-composer-card:focus-within{border-color:color-mix(in srgb,var(--ag-prism-ink-red) 42%,var(--card-border))!important;background-image:linear-gradient(90deg,transparent 8%,color-mix(in srgb,var(--ag-prism-ink-red) 48%,transparent) 26%,var(--ag-prism-ink-red) 50%,color-mix(in srgb,var(--ag-prism-ink-red) 48%,transparent) 74%,transparent 92%)!important;background-size:100% 1.5px!important;background-position:0 100%!important;background-repeat:no-repeat!important;box-shadow:inset 0 1px 0 ' + M(16) + ',0 12px 30px -14px rgba(0,0,0,.58)!important;}',
    I + '[data-ag-cs-composer="on"] :is([data-ag-cs-prism-box="1"],[data-ag-cs-prism-box="1"] .surface-composer-card)::before{display:none!important;opacity:0!important;}',
    I + ' :is([data-testid="user-message-bubble"],.agy-user-bubble){background-color:var(--ag-cs-bubble)!important;background-image:none!important;border:1px solid var(--card-border)!important;border-radius:8px!important;box-shadow:inset 0 1px 0 ' + M(10) + ',0 4px 14px -8px rgba(0,0,0,.42)!important;}',
    I + ' [data-testid="send-button"]:not(:disabled){background:linear-gradient(135deg,var(--ag-prism-ink-red-hi),var(--ag-prism-ink-red) 58%,var(--ag-prism-ink-red-lo))!important;color:#FAF8F3!important;border:1px solid color-mix(in srgb,var(--ag-prism-ink-red-hi) 42%,transparent)!important;box-shadow:0 3px 12px -4px color-mix(in srgb,var(--ag-prism-ink-red) 55%,transparent)!important;transition:filter .18s var(--ag-ease-out),transform .18s var(--ag-ease-out)!important;}',
    I + ' [data-testid="send-button"]:not(:disabled):hover{filter:brightness(1.08);box-shadow:0 4px 16px -4px color-mix(in srgb,var(--ag-prism-ink-red) 68%,transparent)!important;}',
    I + ' [data-testid="input-cancel-button"]{background:linear-gradient(135deg,var(--ag-prism-ink-red),var(--ag-prism-ink-red-lo))!important;color:#FAF8F3!important;box-shadow:0 2px 10px -3px color-mix(in srgb,var(--ag-prism-ink-red) 45%,transparent)!important;}',
    I + ' :is(button,a,[role="button"]):focus-visible{outline:1.5px solid color-mix(in srgb,var(--ag-prism-ink-red) 58%,transparent)!important;outline-offset:1px!important;box-shadow:none!important;}',
    I + ' :is([data-testid="planner-response-text"],[data-testid="agent-response"],[data-testid="artifact-view"]) a{text-decoration-color:color-mix(in srgb,var(--ag-prism-ink-red) 48%,transparent)!important;}',
    I + ' :is([data-testid="planner-response-text"],[data-testid="agent-response"],[data-testid="artifact-view"]) a:hover{color:var(--ag-prism-ink-red-hi)!important;}',
    I + ' .markdown-alert{--ag-prism-ink-ma:var(--ag-prism-ink-red);border-radius:6px!important;background-image:linear-gradient(90deg,color-mix(in srgb,var(--ag-prism-ink-red) 7%,transparent),transparent 80%)!important;}',
    I + ' .markdown-alert>.markdown-alert-title{color:var(--ag-prism-ink-ma)!important;}',
    I + ' .markdown-alert::before{background:var(--ag-prism-ink-ma)!important;box-shadow:none!important;}',
    I + ' :is(pre:not([data-ag-cs-rich-pre="1"]),pre>div:is(.border,.bg-muted)){position:relative;z-index:2;isolation:isolate;background-color:color-mix(in srgb,var(--ag-prism-ink-scorched) 92%,transparent)!important;border:1px solid var(--card-border)!important;border-radius:6px!important;box-shadow:none!important;}',
    I + ' pre>div>:is([data-ag-cs-code-sticky="1"],div.border-b:first-child){background-color:var(--ag-prism-ink-thick)!important;border-bottom:1px solid transparent!important;background-image:var(--ag-prism-ink-feibai-h)!important;background-size:100% 1px!important;background-repeat:no-repeat!important;background-position:0 100%!important;}',
    I + ' .monaco-editor,' + I + ' .monaco-editor .margin{background-color:var(--ag-prism-ink-scorched)!important;isolation:isolate;}',
    I + ' pre code{color:var(--ag-prism-ink-syn-var);}',
    I + ' :is(.hljs-comment,.hljs-quote,.token.comment,.token.prolog,.token.doctype,.token.cdata){color:var(--ag-prism-ink-syn-com)!important;font-style:italic!important;}',
    I + ' :is(.hljs-keyword,.hljs-selector-tag,.token.keyword,.token.control,.token.operator,.token.important){color:var(--ag-prism-ink-syn-kw)!important;font-weight:600!important;}',
    I + ' :is(.hljs-title,.hljs-title.function_,.hljs-title.class_,.hljs-section,.token.function,.token.class-name,.token.atrule){color:var(--ag-prism-ink-syn-fn)!important;font-weight:500!important;}',
    I + ' :is(.hljs-type,.hljs-built_in,.token.builtin,.token.attr-name,.token.selector,.token.tag,.token.namespace){color:var(--ag-prism-ink-syn-type)!important;}',
    I + ' :is(.hljs-string,.hljs-template-tag,.hljs-literal,.token.string,.token.template-string,.token.char,.token.attr-value,.token.boolean){color:var(--ag-prism-ink-syn-str)!important;}',
    I + ' :is(.hljs-number,.hljs-symbol,.token.number,.token.constant,.token.symbol,.token.url){color:var(--ag-prism-ink-syn-num)!important;}',
    I + ' :is(.hljs-variable,.hljs-params,.hljs-attr,.hljs-property,.token.variable,.token.property,.token.punctuation,.token.interpolation-punctuation){color:var(--ag-prism-ink-syn-var)!important;}',
    I + ' :is(.hljs-deletion,.hljs-meta,.token.deleted,.token.regex){color:var(--ag-prism-ink-syn-del)!important;text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ag-prism-ink-syn-del) 45%,transparent);}',
    I + ' :is(.hljs-addition,.token.inserted){color:var(--ag-prism-ink-syn-kw)!important;font-weight:600!important;}',
    I + ' :is([data-testid="planner-response-text"],[data-testid="agent-response"],[data-testid="artifact-view"]) :is(h1,h2,h3),' + I + ' [data-testid="home-greeting"] .home-greeting-title{font-family:"LXGW WenKai","Songti SC","Noto Serif SC","STSong",Georgia,serif!important;letter-spacing:.03em;}',
    I + ' :is(.agy-dialog,div[role="dialog"]:not(.agy-overlay):not(.ces-set)){border:1px solid var(--card-border)!important;box-shadow:0 20px 52px -16px rgba(0,0,0,.68)!important;}',
    I + ' :is([role="tooltip"],.compact-tooltip,.reactTooltipComponenttooltip,.surface-glass,.agy-overlay[data-hover-card-popup]){background-color:var(--ag-cs-popover-bg)!important;background-image:none!important;color:var(--foreground)!important;border:1px solid var(--card-border)!important;box-shadow:0 8px 24px -10px rgba(0,0,0,.38)!important;}',
    I + ' :is([role="tooltip"],.compact-tooltip,.reactTooltipComponenttooltip) :is(span,kbd,div){color:var(--foreground)!important;}',
    I + ' mark,' + I + ' .findMatch{background-color:' + M(20) + '!important;color:var(--foreground)!important;border-radius:2px;}',
    '@keyframes ag-ink-sw{0%{opacity:0;clip-path:inset(0 100% 0 0)}14%{opacity:.96}56%{opacity:.92;clip-path:inset(0 0 0 0)}100%{opacity:0;clip-path:inset(0 0 0 22%)}}',
    I + ' [data-ag-cs-caustic="1"]:not([data-ag-ink-sweep="1"])::after{display:none!important;animation:none!important;opacity:0!important;}',
    I + ' [data-ag-ink-sweep="1"]{position:relative!important;overflow:hidden!important;}',
    I + ' [data-ag-ink-sweep="1"]::after{display:block!important;content:""!important;position:absolute!important;left:2px!important;top:auto!important;bottom:1px!important;height:12px!important;width:min(270px,74%)!important;pointer-events:none;z-index:6;opacity:0;background:var(--sw-c)!important;-webkit-mask:' + INK_BRUSH_URI + ' 0 0/100% 100% no-repeat;mask:' + INK_BRUSH_URI + ' 0 0/100% 100% no-repeat;animation:ag-ink-sw 1.15s cubic-bezier(.22,.82,.32,1) forwards!important;}',
    '@media (prefers-reduced-motion:reduce){' + I + ':not([data-ag-cs-ignore-rm="1"]) :is([data-ag-cs-conv-seat="1"],.agy-home,[data-ag-cs-home-sheet="1"])::before{animation:none!important;transform:none!important;}' + I + ':not([data-ag-cs-ignore-rm="1"]) [data-ag-ink-sweep="1"]::after{animation:none!important;display:none!important;}' + I + ':not([data-ag-cs-ignore-rm="1"]) :is(.agy-aux-tab,.surface-composer-card,[data-testid="send-button"]){transition:none!important;}}',
    I + '[data-ag-cs-motion="off"] :is(.agy-aux-tab,.surface-composer-card,[data-testid="send-button"]){transition:none!important;}',
    I + '[data-ag-cs-motion="off"] [data-ag-ink-sweep="1"]::after{animation:none!important;display:none!important;}',
  ].join('\n');

  let attrObserver = null, causticObserver = null, mountedDoc = null, active = false, destroyed = false, storedDarkBg = '', storedLightBg = '';
  const sweepTimers = new WeakMap();
  const triggerInkSweep = (el) => {
    if (!el || !active || destroyed) return;
    const prev = sweepTimers.get(el); if (prev) clearTimeout(prev);
    el.removeAttribute('data-ag-ink-sweep'); void el.offsetWidth; el.setAttribute('data-ag-ink-sweep', '1');
    sweepTimers.set(el, setTimeout(() => { sweepTimers.delete(el); try { if (el.isConnected) el.removeAttribute('data-ag-ink-sweep'); } catch {} }, 1180));
  };
  const bindCausticObserver = (doc) => {
    if (causticObserver || destroyed || !doc?.body) return;
    const MO = typeof MutationObserver === 'function' ? MutationObserver : G?.MutationObserver;
    if (!MO) return;
    try {
      causticObserver = new MO((ms) => { if (!active || destroyed) return; for (let i = 0; i < ms.length; i++) { const t = ms[i].target; if (t?.nodeType === 1 && t.getAttribute('data-ag-cs-caustic') === '1') triggerInkSweep(t); } });
      causticObserver.observe(doc.body, { attributes: true, subtree: true, attributeFilter: ['data-ag-cs-caustic'] });
    } catch { causticObserver = null; }
  };
  const unbindCausticObserver = (doc) => {
    if (causticObserver) { try { causticObserver.disconnect(); } catch {} causticObserver = null; }
    try { doc?.querySelectorAll?.('[data-ag-ink-sweep]')?.forEach?.((n) => n.removeAttribute('data-ag-ink-sweep')); } catch {}
  };

  const buildInkCss = () => INK_CSS;
  const isInkActive = (doc, cfg) => (cfg && typeof cfg.palette === 'string' ? cfg.palette === 'ink' : Boolean(doc?.documentElement?.getAttribute?.(PALETTE_ATTR) === 'ink'));
  const getStudio = () => (G && G.__agPrismInkStudio) || (typeof window !== 'undefined' && window.__agPrismInkStudio) || null;
  const getOutline = () => (G && G.__agPrismInkOutline) || (typeof window !== 'undefined' && window.__agPrismInkOutline) || null;

  function mountArtStyle(doc) {
    if (!doc || !doc.head) return;
    if (!storedDarkBg && !storedLightBg) return;
    const artCss =
      (storedDarkBg ? I + '{--ag-prism-ink-painting:url("' + storedDarkBg + '");}\n' : '') +
      (storedLightBg ? I + '[data-ag-cs-theme="light"],' + I + '[data-ag-ink-bright="1"]{--ag-prism-ink-painting:url("' + storedLightBg + '");}' : '');
    let st = doc.getElementById ? doc.getElementById(ART_STYLE_ID) : null;
    if (!st) { st = doc.createElement('style'); st.id = ART_STYLE_ID; st.setAttribute('data-ag-prism-ink-art', '1'); st.textContent = artCss; doc.head.appendChild(st); }
    else if (st.textContent !== artCss) st.textContent = artCss;
  }

  function mountStyle(doc) {
    if (!doc || !doc.head) return false;
    let st = doc.getElementById ? doc.getElementById(STYLE_ID) : null;
    if (!st) { st = doc.createElement('style'); st.id = STYLE_ID; st.setAttribute('data-ag-prism-ink', '1'); st.textContent = INK_CSS; doc.head.appendChild(st); }
    else if (st.textContent !== INK_CSS) st.textContent = INK_CSS;
    mountArtStyle(doc);
    bindBloomListener(doc);
    bindCausticObserver(doc);
    active = true;
    try { getStudio()?.sync?.({ doc, palette: 'ink' }); } catch {}
    try { getOutline()?.sync?.({ doc, palette: 'ink' }); } catch {}
    return true;
  }

  function unmountStyle(doc) {
    const d = doc || mountedDoc || (typeof document !== 'undefined' ? document : null);
    if (d?.getElementById) { try { d.getElementById(STYLE_ID)?.remove?.(); } catch {} try { d.getElementById(ART_STYLE_ID)?.remove?.(); } catch {} }
    try { getStudio()?.sync?.({ doc: d, palette: 'obsidian' }); } catch {}
    try { getOutline()?.sync?.({ doc: d, palette: 'obsidian' }); } catch {}
    unbindBloomListener(d);
    unbindCausticObserver(d);
    active = false;
  }

  function ensureObserver(doc) {
    if (attrObserver || destroyed) return;
    const MO = typeof MutationObserver === 'function' ? MutationObserver : G && G.MutationObserver;
    const de = doc && doc.documentElement;
    if (!MO || !de) return;
    try {
      attrObserver = new MO(() => {
        if (destroyed) return;
        const on = de.getAttribute && de.getAttribute(PALETTE_ATTR) === 'ink';
        if (on && !active) mountStyle(doc);
        else if (!on && active) unmountStyle(doc);
      });
      attrObserver.observe(de, { attributes: true, attributeFilter: [PALETTE_ATTR] });
    } catch { attrObserver = null; }
  }

  function sync(opts) {
    if (destroyed) return { ok: false, active: false };
    const doc = (opts && opts.doc) || mountedDoc || (typeof document !== 'undefined' ? document : null);
    if (!doc) return { ok: false, active: false };
    if (opts && typeof opts.darkBgUrl === 'string' && opts.darkBgUrl) storedDarkBg = opts.darkBgUrl;
    if (opts && typeof opts.lightBgUrl === 'string' && opts.lightBgUrl) storedLightBg = opts.lightBgUrl;
    mountedDoc = doc;
    if (isInkActive(doc, opts && typeof opts === 'object' ? opts : null)) mountStyle(doc);
    else unmountStyle(doc);
    ensureObserver(doc);
    return { ok: true, active };
  }

  function destroy(doc) {
    destroyed = true;
    if (attrObserver) { try { attrObserver.disconnect(); } catch {} attrObserver = null; }
    try { getStudio()?.destroy?.(doc || mountedDoc); } catch {}
    try { getOutline()?.destroy?.(doc || mountedDoc); } catch {}
    unmountStyle(doc);
    mountedDoc = null;
  }

  const getState = () => ({ active, destroyed, styleId: STYLE_ID, artStyleId: ART_STYLE_ID, bloomCanvasId: BLOOM_CANVAS_ID, hasArtwork: Boolean(storedDarkBg || storedLightBg), activeDrops: bloomDrops.length });

  return { STYLE_ID, ART_STYLE_ID, BLOOM_CANVAS_ID, buildInkCss, spawnInkDrop, mountStyle, unmountStyle, sync, destroy, getState };
});
