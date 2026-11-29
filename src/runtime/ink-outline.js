// Prism Ink Outline Enhancer (Ch17): full scrollable turns + per-turn Token breakdown. 0 innerHTML, 0 :has().
(function (root, factory) {
  const api = factory(root);
  if (root) root.__agPrismInkOutline = api;
  if (typeof window !== 'undefined' && window && window !== root) window.__agPrismInkOutline = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  const STYLE_ID = 'ag-prism-ink-outline-css';
  const PALETTE_ATTR = 'data-ag-cs-palette';
  const ROLLUP_KEY = 'ag-prism:trajRollup.v1';
  const I = 'html[data-ag-cs-style][data-ag-cs-palette="ink"]';
  const L = I + '[data-ag-cs-theme="light"],' + I + '[data-ag-ink-bright="1"]';
  const P = I + ' .ag-cs-nav-outline-popover[data-ag-ink-outline="1"]';
  const C = I + ' .ag-ink-';
  const PURE_HEX = ['#3B82F6', '#8B5CF6', '#F97316', '#EAB308', '#EF4444'];

  const OUTLINE_CSS = [
    I + '{--io-bg:rgba(14,14,16,0.95);--io-bd:rgba(255,255,255,0.13);--io-sh:0 16px 40px rgba(0,0,0,0.58),0 1px 0 rgba(255,255,255,0.06) inset;--io-fg:rgba(244,242,238,0.94);--io-fg2:rgba(238,236,232,0.86);--io-mut:rgba(232,230,226,0.52);--io-mut2:rgba(232,230,226,0.44);--io-surf:rgba(255,255,255,0.045);--io-surf2:rgba(255,255,255,0.075);--io-act:rgba(255,255,255,0.095);--io-bar:rgba(255,255,255,0.08);--io-sc:rgba(255,255,255,0.20);--io-red:#C8282B;--io-red-fg:#F08A8C;--io-red-bg:rgba(200,40,43,0.19);--io-red-bd:rgba(200,40,43,0.36);}',
    L + '{--io-bg:rgba(249,245,235,0.97);--io-bd:rgba(40,34,26,0.16);--io-sh:0 16px 38px rgba(38,30,20,0.18),0 1px 0 rgba(255,255,255,0.7) inset;--io-fg:#1A1815;--io-fg2:rgba(28,24,20,0.86);--io-mut:rgba(40,34,26,0.56);--io-mut2:rgba(40,34,26,0.48);--io-surf:rgba(34,28,22,0.042);--io-surf2:rgba(34,28,22,0.07);--io-act:rgba(34,28,22,0.09);--io-bar:rgba(34,28,22,0.09);--io-sc:rgba(40,34,26,0.22);--io-red:#B51F24;--io-red-fg:#A81D22;--io-red-bg:rgba(181,31,36,0.12);--io-red-bd:rgba(181,31,36,0.28);}',
    P + '{width:366px!important;max-width:min(366px,calc(100vw - 28px))!important;max-height:min(628px,calc(100vh - 68px))!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;padding:10px 10px 8px!important;gap:6px!important;background:var(--io-bg)!important;border:1px solid var(--io-bd)!important;box-shadow:var(--io-sh)!important;backdrop-filter:blur(16px)!important;-webkit-backdrop-filter:blur(16px)!important;}',
    P + '[hidden]{display:none!important;}',
    P + '>.ag-cs-nav-outline-list{display:none!important;}',
    P + ' .ag-cs-nav-outline-head{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px;}',
    P + ' .ag-cs-nav-outline-title{font-size:12.5px;font-weight:600;letter-spacing:0.01em;color:var(--io-fg);}',
    P + ' .ag-cs-nav-outline-search-wrap{flex:0 0 auto;}',
    P + ' .ag-cs-nav-outline-search{width:100%;height:30px;padding:0 10px;border-radius:8px;font-size:12px;color:var(--io-fg);background:var(--io-surf);border:1px solid var(--io-bd);outline:none;}',
    P + ' .ag-cs-nav-outline-search:focus{border-color:var(--io-red);box-shadow:0 0 0 1px var(--io-red-bd);}',
    C + 'nav-meta,' + C + 'tok-hd,' + C + 'tok-subbar{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 2px;}',
    C + 'nav-meta{flex:0 0 auto;font-size:10.5px;color:var(--io-mut);}',
    C + 'nav-list{flex:1 1 auto;min-height:148px;max-height:300px;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:2px;padding:2px 2px 4px 0;scrollbar-width:thin;scrollbar-color:var(--io-sc) transparent;}',
    C + 'nav-list::-webkit-scrollbar{width:5px;}',
    C + 'nav-list::-webkit-scrollbar-thumb{background:var(--io-sc);border-radius:999px;}',
    C + 'nav-item{position:relative;display:flex;align-items:flex-start;gap:7px;width:100%;padding:6px 8px 6px 9px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--io-fg2);font-size:12px;line-height:1.38;text-align:left;cursor:pointer;transition:background-color 110ms ease,border-color 110ms ease,color 110ms ease;}',
    C + 'nav-item:hover{background:var(--io-surf2);color:var(--io-fg);}',
    C + 'nav-item[data-active="1"]{background:var(--io-act);border-color:var(--io-bd);color:var(--io-fg);font-weight:500;}',
    C + 'nav-item[data-active="1"]::before{content:"";position:absolute;left:0;top:5px;bottom:5px;width:2.5px;border-radius:999px;background:var(--io-red);}',
    C + 'nav-num{flex:0 0 auto;min-width:26px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;line-height:1.5;color:var(--io-mut);}',
    C + 'nav-item[data-active="1"] .ag-ink-nav-num{color:var(--io-red-fg);font-weight:600;}',
    C + 'nav-body{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;}',
    C + 'nav-txt{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word;}',
    C + 'nav-sub{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:10px;color:var(--io-mut2);}',
    C + 'nav-tok-pill{padding:0 5px;border-radius:4px;font-size:9.5px;font-weight:500;background:var(--io-surf2);color:var(--io-fg2);}',
    C + 'nav-item[data-active="1"] .ag-ink-nav-tok-pill{background:var(--io-red-bg);color:var(--io-red-fg);}',
    C + 'nav-tag{padding:0 4px;border-radius:4px;font-size:9.5px;background:var(--io-surf2);color:var(--io-mut);}',
    C + 'nav-empty{padding:18px 8px;text-align:center;font-size:11.5px;color:var(--io-mut);}',
    C + 'nav-tok{flex:0 0 auto;border-top:1px solid var(--io-bd);padding-top:8px;margin-top:2px;display:flex;flex-direction:column;gap:6px;}',
    C + 'tok-hd{user-select:none;}',
    C + 'tok-title-wrap{display:flex;align-items:center;gap:5px;min-width:0;flex-wrap:wrap;}',
    C + 'tok-title{font-size:11.5px;font-weight:600;color:var(--io-fg);white-space:nowrap;}',
    C + 'tok-hit{padding:1px 6px;border-radius:999px;font-size:9.8px;font-weight:600;background:var(--io-red-bg);color:var(--io-red-fg);border:1px solid var(--io-red-bd);white-space:nowrap;}',
    C + 'tok-hd-r{display:flex;align-items:center;gap:5px;flex:0 0 auto;}',
    C + 'tok-tabs{display:inline-flex;align-items:center;padding:1.5px;border-radius:6px;background:var(--io-surf);border:1px solid var(--io-bd);gap:1px;}',
    C + 'tok-tab{border:none;background:transparent;color:var(--io-mut);font-size:9.8px;padding:2px 6px;border-radius:4.5px;cursor:pointer;line-height:1.2;}',
    C + 'tok-tab[data-on="1"]{background:var(--io-red-bg);color:var(--io-red-fg);font-weight:600;}',
    C + 'tok-sum{font-size:10.8px;font-weight:600;color:var(--io-fg);white-space:nowrap;}',
    C + 'tok-toggle{border:none;background:var(--io-surf2);color:var(--io-fg2);border-radius:5px;width:19px;height:18px;font-size:10px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;}',
    C + 'tok-body{display:flex;flex-direction:column;gap:6px;}',
    C + 'nav-tok[data-collapsed="1"] .ag-ink-tok-body{display:none!important;}',
    C + 'tok-subbar{font-size:10px;color:var(--io-mut);}',
    C + 'tok-subtxt,' + C + 'tok-mname{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}',
    C + 'tok-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;}',
    C + 'tok-kpi{padding:5px 6px;border-radius:7px;background:var(--io-surf);border:1px solid var(--io-bd);display:flex;flex-direction:column;gap:1px;}',
    C + 'tok-kl{font-size:9.5px;color:var(--io-mut);}',
    C + 'tok-kv{font-size:11px;font-weight:600;color:var(--io-fg);}',
    C + 'tok-models{display:flex;flex-direction:column;gap:5px;max-height:112px;overflow-y:auto;overscroll-behavior:contain;padding-right:2px;scrollbar-width:thin;scrollbar-color:var(--io-sc) transparent;}',
    C + 'tok-model{padding:5px 7px;border-radius:7px;background:var(--io-surf);border:1px solid var(--io-bd);display:flex;flex-direction:column;gap:3px;}',
    C + 'tok-mrow{display:flex;align-items:center;gap:6px;font-size:11px;}',
    C + 'tok-dot{width:7px;height:7px;border-radius:999px;flex:0 0 auto;}',
    C + 'tok-mname{flex:1 1 auto;font-weight:500;color:var(--io-fg);}',
    C + 'tok-mtot{flex:0 0 auto;font-weight:600;font-size:10.5px;color:var(--io-fg);}',
    C + 'tok-bar{height:2.5px;width:100%;border-radius:999px;background:var(--io-bar);overflow:hidden;}',
    C + 'tok-bar-fill{height:100%;border-radius:999px;}',
    C + 'tok-mmeta{font-size:9.8px;line-height:1.35;color:var(--io-mut);}',
    C + 'tok-empty{font-size:10.5px;color:var(--io-mut);padding:3px 2px;}',
    C + 'nav-num,' + C + 'nav-sub,' + C + 'tok-hit,' + C + 'tok-sum,' + C + 'tok-kv,' + C + 'tok-mtot,' + C + 'tok-mmeta{font-variant-numeric:tabular-nums;}',
  ].join('\n');

  let mountedDoc = null, active = false, destroyed = false;
  let bodyObs = null, popObs = null, observedPop = null;
  let tokCollapsed = false, tokScope = 'turn';
  let fetchSeq = 0, tokSeq = 0, lastConvId = '', lastTurnCount = 0;
  let cachedLs = null, modelLabelMap = null, modelLabelPromise = null;
  const turnCache = new Map();
  const tokBucketCache = new Map();
  const boundSearchInputs = new WeakSet();

  function mk(doc, tag, cls, txt) {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (txt != null) el.textContent = txt;
    return el;
  }

  function fmtTok(n) {
    const v = Number(n || 0);
    if (!Number.isFinite(v) || v <= 0) return '0';
    if (v >= 1e9) return (v / 1e9).toFixed(v >= 1e10 ? 1 : 2).replace(/\.0+$/, '') + 'B';
    if (v >= 1e6) return (v / 1e6).toFixed(v >= 1e8 ? 0 : v >= 1e7 ? 1 : 2).replace(/\.0+$/, '') + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(v >= 1e5 ? 0 : 1).replace(/\.0+$/, '') + 'k';
    return String(Math.round(v));
  }

  function fmtTime(ms) {
    const n = Number(ms || 0);
    if (!Number.isFinite(n) || n <= 0) return '';
    try { const d = new Date(n); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
    catch { return ''; }
  }

  function prettyModelSlug(raw, labels) {
    const s = String(raw || '').trim();
    if (!s) return 'Unknown';
    if (labels && labels[s]) return labels[s];
    if (modelLabelMap && modelLabelMap[s]) return modelLabelMap[s];
    if (/^\d+$/.test(s)) return 'Model #' + s;
    return s.replace(/[-_]+/g, ' ').replace(/\b([a-z])/g, (_, c) => c.toUpperCase());
  }

  function findNavFiber(doc) {
    let props = null, ctx = null;
    try {
      const nav = doc?.querySelector?.('[data-testid="conversation-navigator"]');
      const fk = nav && Object.keys(nav).find((k) => k.startsWith('__reactFiber'));
      if (!fk) return { props, ctx };
      for (let f = nav[fk], d = 0; d < 18 && f; d++, f = f.return) {
        const p = f.memoizedProps;
        if (!ctx && p?.value && typeof p.value.jumpTo === 'function') ctx = p.value;
        if (!props && p && typeof p === 'object' && (typeof p.fetchTurns === 'function' || Array.isArray(p.turns))) props = p;
        if (props && ctx) break;
      }
    } catch {}
    return { props, ctx };
  }

  function findLsClient(doc) {
    if (cachedLs && typeof cachedLs.getCascadeTrajectory === 'function') return cachedLs;
    try {
      const ref = G?.__agPrismLsRef;
      const v = ref ? (typeof ref.deref === 'function' ? ref.deref() : ref.value || ref) : null;
      if (v && typeof v.getCascadeTrajectory === 'function') return (cachedLs = v);
    } catch {}
    try {
      const root = doc?.getElementById?.('root') || doc?.body;
      const fk = root && Object.keys(root).find((k) => k.startsWith('__reactContainer$') || k.startsWith('__reactFiber$'));
      if (!fk || !root[fk]) return null;
      const q = [root[fk]], seen = new Set();
      for (let qi = 0; qi < q.length && qi < 4000; qi++) {
        const f = q[qi];
        if (!f || seen.has(f)) continue;
        seen.add(f);
        const v = f.memoizedProps && f.memoizedProps.value;
        if (v && typeof v === 'object' && typeof v.getCascadeTrajectory === 'function') return (cachedLs = v);
        if (f.child) q.push(f.child);
        if (f.sibling) q.push(f.sibling);
      }
    } catch {}
    return null;
  }

  async function ensureModelLabels(ls) {
    if (modelLabelMap) return modelLabelMap;
    if (modelLabelPromise) return modelLabelPromise;
    if (!ls || typeof ls.getUserStatus !== 'function') return {};
    modelLabelPromise = (async () => {
      const map = {};
      try {
        const us = await ls.getUserStatus({});
        const cfgs = us?.userStatus?.cascadeModelConfigData?.clientModelConfigs || [];
        for (let i = 0; i < cfgs.length; i++) {
          const c = cfgs[i], id = c?.modelOrAlias?.choice?.value ?? c?.modelOrAlias?.value ?? c?.modelOrAlias?.model;
          if (id != null && c?.label) map[String(id)] = String(c.label);
        }
        modelLabelMap = map;
      } catch {}
      modelLabelPromise = null;
      return modelLabelMap || map;
    })();
    return modelLabelPromise;
  }

  function resolveConversationId(doc, props) {
    if (props && typeof props.conversationId === 'string' && props.conversationId) return props.conversationId;
    try {
      const m = /\/c\/([a-zA-Z0-9_-]{8,})/.exec(String(doc?.defaultView?.location?.href || (typeof location !== 'undefined' ? location.href : '') || ''));
      if (m) return m[1];
    } catch {}
    try {
      const cid = doc?.querySelector?.('[data-cascade-id]')?.getAttribute?.('data-cascade-id');
      if (cid) return String(cid).trim();
    } catch {}
    return '';
  }

  function extractTurnInfo(turnObj, meta, index) {
    const val = turnObj?.firstStep?.step?.value || {};
    const chunks = [];
    if (Array.isArray(val.items)) {
      for (let i = 0; i < val.items.length; i++) {
        const it = val.items[i], c = it?.chunk;
        if (c && c.case === 'text' && typeof c.value === 'string' && c.value.trim()) chunks.push(c.value);
        else if (typeof it?.text === 'string' && it.text.trim()) chunks.push(it.text);
      }
    }
    let text = chunks.join(' ') || (typeof val.userResponse === 'string' ? val.userResponse : '') || (typeof val.query === 'string' ? val.query : '');
    text = String(text || '').replace(/\s+/g, ' ').trim();
    const hasMedia = Boolean((val.images?.length > 0) || (val.media?.length > 0) || val.items?.some?.((it) => it?.chunk?.case && it.chunk.case !== 'text'));
    const preview = typeof turnObj?.responsePreview === 'string' ? turnObj.responsePreview.replace(/\s+/g, ' ').trim() : '';
    if (!text) text = hasMedia ? '[图片/附件]' : (preview || ('第 ' + (index + 1) + ' 轮提问'));
    return {
      turnNum: index + 1,
      startStepIndex: Number.isFinite(Number(meta?.startStepIndex)) ? Number(meta.startStepIndex) : Number(turnObj?.startStepIndex),
      startTimeMs: Number(meta?.startTimeMs || 0),
      text: text.length > 140 ? text.slice(0, 140) + '...' : text,
      fullText: text.slice(0, 400),
      preview: preview.slice(0, 140),
      hasMedia,
      fallbackEl: null,
    };
  }

  function bucketGeneratorMetadataByTurn(gms, turnsMeta, labels) {
    const mkBucket = () => ({ total: 0, input: 0, output: 0, thinking: 0, responseOut: 0, cacheRead: 0, cacheWrite: 0, calls: 0, hitPct: 0, models: new Map() });
    const byTurn = new Map(), session = mkBucket();
    const starts = Array.isArray(turnsMeta) ? turnsMeta.map((t, idx) => ({ turnNum: idx + 1, start: Number(t?.startStepIndex) })) : [];

    const addUsage = (b, u, modelName) => {
      const inp = Number(u.inputTokens || 0), out = Number(u.outputTokens || 0), think = Number(u.thinkingOutputTokens || 0);
      const resp = Number(u.responseOutputTokens || 0), cr = Number(u.cacheReadTokens || 0), cw = Number(u.cacheWriteTokens || 0);
      const tot = inp + out + cr + cw;
      if (tot <= 0 && !inp && !out) return false;
      b.calls++; b.input += inp; b.output += out; b.thinking += think; b.responseOut += resp; b.cacheRead += cr; b.cacheWrite += cw; b.total += tot;
      let m = b.models.get(modelName);
      if (!m) { m = { id: modelName, total: 0, input: 0, output: 0, thinking: 0, cacheRead: 0, cacheWrite: 0, calls: 0 }; b.models.set(modelName, m); }
      m.calls++; m.input += inp; m.output += out; m.thinking += think; m.cacheRead += cr; m.cacheWrite += cw; m.total += tot;
      return true;
    };

    const list = Array.isArray(gms) ? gms : [];
    for (let i = 0; i < list.length; i++) {
      const gm = list[i];
      const cm = (gm?.metadata?.case === 'chatModel' && gm.metadata.value) || gm?.metadata?.value || gm?.chatModel;
      const u = cm?.usage || cm?.retryInfos?.[cm.retryInfos.length - 1]?.usage || gm?.usage;
      if (!u) continue;
      const modelName = prettyModelSlug(cm?.model ?? u?.model ?? gm?.plannerConfig?.planModel ?? gm?.plannerConfig?.modelName ?? '', labels);
      if (!addUsage(session, u, modelName)) continue;

      const sIndices = Array.isArray(gm?.stepIndices) ? gm.stepIndices : [];
      const stepIdx = sIndices.length > 0 ? Number(sIndices[0]) : NaN;
      if (!Number.isFinite(stepIdx) || starts.length === 0) continue;
      let matchedTurn = -1;
      for (let ti = starts.length - 1; ti >= 0; ti--) {
        if (Number.isFinite(starts[ti].start) && stepIdx >= starts[ti].start) { matchedTurn = starts[ti].turnNum; break; }
      }
      if (matchedTurn > 0) {
        let tb = byTurn.get(matchedTurn);
        if (!tb) { tb = mkBucket(); byTurn.set(matchedTurn, tb); }
        addUsage(tb, u, modelName);
      }
    }
    const finalize = (b) => {
      const denom = b.input + b.cacheRead + b.cacheWrite;
      b.hitPct = denom > 0 ? (b.cacheRead / denom) * 100 : 0;
      b.modelsList = Array.from(b.models.values()).sort((a, x) => x.total - a.total);
      return b;
    };
    finalize(session);
    for (const tb of byTurn.values()) finalize(tb);
    return { byTurn, session };
  }

  function loadConversationTokens(convId) {
    if (!convId) return null;
    try {
      const raw = G?.localStorage?.getItem?.(ROLLUP_KEY) || (typeof localStorage !== 'undefined' ? localStorage.getItem(ROLLUP_KEY) : null);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object') return null;
      const rec = obj[convId] || (Array.isArray(obj) ? obj : Object.values(obj)).find((r) => r && r.cascadeId === convId);
      if (!rec || !rec.days || typeof rec.days !== 'object') return null;
      let total = 0, input = 0, output = 0, cacheRead = 0, cacheWrite = 0, calls = 0;
      const byModel = new Map();
      for (const dv of Object.values(rec.days)) {
        if (!dv || typeof dv !== 'object') continue;
        total += Number(dv.total || 0); input += Number(dv.input || 0); output += Number(dv.output || 0);
        cacheRead += Number(dv.cacheRead || 0); cacheWrite += Number(dv.cacheWrite || 0); calls += Number(dv.calls || 0);
        if (dv.models && typeof dv.models === 'object') {
          for (const [mid, mv] of Object.entries(dv.models)) {
            if (!mv || typeof mv !== 'object') continue;
            let ma = byModel.get(mid);
            if (!ma) { ma = { id: mid, total: 0, input: 0, output: 0, thinking: 0, cacheRead: 0, cacheWrite: 0, calls: 0 }; byModel.set(mid, ma); }
            ma.total += Number(mv.total || 0); ma.input += Number(mv.input || 0); ma.output += Number(mv.output || 0);
            ma.cacheRead += Number(mv.cacheRead || 0); ma.cacheWrite += Number(mv.cacheWrite || 0); ma.calls += Number(mv.calls || 0);
          }
        }
      }
      const modelsList = Array.from(byModel.values()).sort((a, b) => b.total - a.total);
      const denom = input + cacheRead + cacheWrite;
      return { convId, total, input, output, thinking: 0, responseOut: 0, cacheRead, cacheWrite, calls: calls || Number(rec.calls || 0), hitPct: denom > 0 ? (cacheRead / denom) * 100 : 0, models: modelsList, modelsList };
    } catch { return null; }
  }

  function collectFallbackTurns(pop) {
    const items = [], orig = pop?.querySelectorAll?.('.ag-cs-nav-outline-list > .ag-cs-nav-outline-item');
    if (!orig) return items;
    for (let i = 0; i < orig.length; i++) {
      const btn = orig[i], n = Number(btn.getAttribute?.('data-turn-num') || (i + 1));
      const txt = String(btn.querySelector?.('.ag-cs-nav-outline-text')?.textContent || btn.textContent || '').trim();
      items.push({ turnNum: Number.isFinite(n) && n > 0 ? n : (i + 1), startStepIndex: NaN, startTimeMs: 0, text: txt || ('#' + (i + 1)), fullText: txt, preview: '', hasMedia: false, fallbackEl: btn });
    }
    return items;
  }

  function detectActiveTurnNum(pop, items, ctx) {
    if (!items.length) return -1;
    if (ctx && Number.isFinite(Number(ctx.activeIndex)) && Number(ctx.activeIndex) >= 0) {
      const n = Number(ctx.activeIndex) + 1;
      if (n <= items.length) return n;
    }
    const origAct = pop?.querySelector?.('.ag-cs-nav-outline-list > .ag-cs-nav-outline-item[data-active="1"]');
    const n = origAct ? Number(origAct.getAttribute?.('data-turn-num')) : NaN;
    return Number.isFinite(n) && n > 0 ? n : items[items.length - 1].turnNum;
  }

  function ensureInkContainers(doc, pop) {
    const ensure = (cls) => {
      let el = pop.querySelector(':scope > .' + cls);
      if (!el) { el = mk(doc, 'div', cls); el.setAttribute('data-ag-prism-ink-ui', '1'); pop.appendChild(el); }
      return el;
    };
    return { meta: ensure('ag-ink-nav-meta'), list: ensure('ag-ink-nav-list'), tok: ensure('ag-ink-nav-tok') };
  }

  function renderTokenPanel(doc, pop, tokEl) {
    while (tokEl.firstChild) tokEl.removeChild(tokEl.firstChild);
    if (tokCollapsed) tokEl.setAttribute('data-collapsed', '1'); else tokEl.removeAttribute('data-collapsed');

    const buckets = pop.__agInkTokBuckets || null, loadingTok = Boolean(pop.__agInkTokLoading), items = pop.__agInkItems || [];
    const focusTurn = Number(pop.__agInkHoverTurn || pop.__agInkActiveTurn || (items.length ? items[items.length - 1].turnNum : -1));
    const focusItem = items.find((it) => it.turnNum === focusTurn) || null;
    const sessionData = (buckets?.session?.total > 0) ? buckets.session : (pop.__agInkSessionFallback || null);
    const turnData = (buckets?.byTurn && focusTurn > 0) ? (buckets.byTurn.get(focusTurn) || null) : null;
    const isTurn = tokScope === 'turn';
    const data = isTurn ? turnData : sessionData;
    const models = data ? (data.modelsList || data.models || []) : [];

    const hd = mk(doc, 'div', 'ag-ink-tok-hd'), tWrap = mk(doc, 'div', 'ag-ink-tok-title-wrap');
    tWrap.appendChild(mk(doc, 'span', 'ag-ink-tok-title', isTurn ? (focusTurn > 0 ? ('第 #' + focusTurn + ' 轮 Token') : '单轮 Token') : '整会话 Token'));
    if (data && data.total > 0) tWrap.appendChild(mk(doc, 'span', 'ag-ink-tok-hit', '命中 ' + data.hitPct.toFixed(1) + '%'));

    const hdR = mk(doc, 'div', 'ag-ink-tok-hd-r'), tabs = mk(doc, 'div', 'ag-ink-tok-tabs');
    const mkTab = (label, mode) => {
      const b = mk(doc, 'button', 'ag-ink-tok-tab', label); b.type = 'button'; b.setAttribute('data-no-press-spring', '1');
      if (tokScope === mode) b.setAttribute('data-on', '1');
      b.addEventListener('click', (ev) => { ev?.preventDefault?.(); ev?.stopPropagation?.(); tokScope = mode; renderTokenPanel(doc, pop, tokEl); });
      return b;
    };
    tabs.appendChild(mkTab('本条', 'turn'));
    tabs.appendChild(mkTab('整会话', 'session'));

    const toggle = mk(doc, 'button', 'ag-ink-tok-toggle', tokCollapsed ? '▸' : '▾');
    toggle.type = 'button'; toggle.setAttribute('data-no-press-spring', '1');
    toggle.addEventListener('click', (ev) => {
      ev?.preventDefault?.(); ev?.stopPropagation?.();
      tokCollapsed = !tokCollapsed;
      if (tokCollapsed) tokEl.setAttribute('data-collapsed', '1'); else tokEl.removeAttribute('data-collapsed');
      toggle.textContent = tokCollapsed ? '▸' : '▾';
    });
    hdR.appendChild(tabs); hdR.appendChild(toggle);
    hd.appendChild(tWrap); hd.appendChild(hdR);
    tokEl.appendChild(hd);

    const body = mk(doc, 'div', 'ag-ink-tok-body');
    const sub = mk(doc, 'div', 'ag-ink-tok-subbar');
    sub.appendChild(mk(doc, 'span', 'ag-ink-tok-subtxt', isTurn ? (focusItem ? focusItem.text : '选中或悬停上方问题查看该条消耗') : ('共 ' + items.length + ' 轮提问累计')));
    sub.appendChild(mk(doc, 'span', 'ag-ink-tok-sum', data && data.total > 0 ? (fmtTok(data.total) + (data.calls > 0 ? (' · ' + data.calls + '次') : '')) : (loadingTok ? '统计中...' : '0')));
    body.appendChild(sub);

    if (!data || data.total <= 0) {
      body.appendChild(mk(doc, 'div', 'ag-ink-tok-empty', loadingTok ? '正在读取各轮 Token 明细...' : (isTurn ? '该轮暂无模型调用记录' : '暂无本会话 Token 统计')));
      tokEl.appendChild(body);
      return;
    }

    const kpis = mk(doc, 'div', 'ag-ink-tok-kpis');
    for (const [k, v] of [['输入', fmtTok(data.input)], ['输出', fmtTok(data.output)], ['缓存读取', fmtTok(data.cacheRead)], ['缓存写入', fmtTok(data.cacheWrite)]]) {
      const cell = mk(doc, 'div', 'ag-ink-tok-kpi');
      cell.appendChild(mk(doc, 'span', 'ag-ink-tok-kl', k));
      cell.appendChild(mk(doc, 'span', 'ag-ink-tok-kv', v));
      kpis.appendChild(cell);
    }
    body.appendChild(kpis);

    if (models.length > 0) {
      const mList = mk(doc, 'div', 'ag-ink-tok-models');
      for (let i = 0; i < models.length; i++) {
        const m = models[i], color = PURE_HEX[i % PURE_HEX.length];
        const share = data.total > 0 ? (m.total / data.total) * 100 : 0;
        const mDenom = m.input + m.cacheRead + m.cacheWrite;
        const mHit = mDenom > 0 ? ((m.cacheRead / mDenom) * 100).toFixed(1) + '%' : '0%';
        const card = mk(doc, 'div', 'ag-ink-tok-model'), row = mk(doc, 'div', 'ag-ink-tok-mrow');
        const dot = mk(doc, 'span', 'ag-ink-tok-dot'); dot.style.backgroundColor = color;
        const nm = mk(doc, 'span', 'ag-ink-tok-mname', m.id); nm.title = m.id;
        row.appendChild(dot); row.appendChild(nm); row.appendChild(mk(doc, 'span', 'ag-ink-tok-mtot', fmtTok(m.total) + ' (' + share.toFixed(1) + '%)'));
        const bar = mk(doc, 'div', 'ag-ink-tok-bar'), fill = mk(doc, 'div', 'ag-ink-tok-bar-fill');
        fill.style.width = Math.max(2, Math.min(100, share)).toFixed(1) + '%'; fill.style.backgroundColor = color;
        bar.appendChild(fill);
        const meta = mk(doc, 'div', 'ag-ink-tok-mmeta',
          '入 ' + fmtTok(m.input) + ' · 出 ' + fmtTok(m.output) +
          (m.thinking > 0 ? (' (思考 ' + fmtTok(m.thinking) + ')') : '') +
          ' · 缓读 ' + fmtTok(m.cacheRead) +
          (m.cacheWrite > 0 ? (' · 缓写 ' + fmtTok(m.cacheWrite)) : '') +
          ' · 命中 ' + mHit + (m.calls > 0 ? (' · ' + m.calls + '次') : ''));
        card.appendChild(row); card.appendChild(bar); card.appendChild(meta);
        mList.appendChild(card);
      }
      body.appendChild(mList);
    }
    tokEl.appendChild(body);
  }

  function renderTurnList(doc, pop, listEl, metaEl, tokEl, items, props, filterText, activeNum, loading) {
    const q = String(filterText || '').trim().toLowerCase();
    const prevScroll = listEl.scrollTop, hadItems = listEl.childElementCount > 0;
    const byTurn = pop.__agInkTokBuckets?.byTurn || null;
    while (listEl.firstChild) listEl.removeChild(listEl.firstChild);

    let shown = 0, activeBtn = null;
    for (let i = 0; i < items.length; i++) {
      const it = items[i], numStr = '#' + it.turnNum;
      if (q && !it.fullText.toLowerCase().includes(q) && !numStr.includes(q) && !it.preview.toLowerCase().includes(q)) continue;
      const btn = mk(doc, 'button', 'ag-ink-nav-item');
      btn.type = 'button'; btn.setAttribute('data-no-press-spring', '1'); btn.setAttribute('data-turn-num', String(it.turnNum));
      if (it.fullText) btn.title = numStr + ' ' + it.fullText;
      if (it.turnNum === activeNum) { btn.setAttribute('data-active', '1'); activeBtn = btn; }

      const bodyEl = mk(doc, 'span', 'ag-ink-nav-body');
      bodyEl.appendChild(mk(doc, 'span', 'ag-ink-nav-txt', it.text));
      const timeStr = fmtTime(it.startTimeMs), tTok = byTurn ? byTurn.get(it.turnNum) : null;
      if (timeStr || it.hasMedia || (tTok && tTok.total > 0)) {
        const subEl = mk(doc, 'span', 'ag-ink-nav-sub');
        if (timeStr) subEl.appendChild(mk(doc, 'span', '', timeStr));
        if (tTok && tTok.total > 0) subEl.appendChild(mk(doc, 'span', 'ag-ink-nav-tok-pill', fmtTok(tTok.total) + (tTok.calls > 0 ? (' · ' + tTok.calls + '次') : '')));
        if (it.hasMedia) subEl.appendChild(mk(doc, 'span', 'ag-ink-nav-tag', '附件'));
        bodyEl.appendChild(subEl);
      }
      btn.appendChild(mk(doc, 'span', 'ag-ink-nav-num', numStr));
      btn.appendChild(bodyEl);

      btn.addEventListener('pointerenter', () => {
        if (!active || destroyed || tokScope !== 'turn' || pop.__agInkHoverTurn === it.turnNum) return;
        pop.__agInkHoverTurn = it.turnNum;
        renderTokenPanel(doc, pop, tokEl);
      });
      btn.addEventListener('click', (ev) => {
        ev?.preventDefault?.(); ev?.stopPropagation?.();
        const prev = listEl.querySelector('.ag-ink-nav-item[data-active="1"]');
        if (prev && prev !== btn) prev.removeAttribute('data-active');
        btn.setAttribute('data-active', '1');
        pop.__agInkActiveTurn = it.turnNum; pop.__agInkHoverTurn = 0;
        renderTokenPanel(doc, pop, tokEl);
        const lv = findNavFiber(doc), np = lv.props || props;
        let ok = false;
        try { if (lv.ctx?.jumpTo) ok = Boolean(lv.ctx.jumpTo(it.turnNum - 1)); } catch {}
        try { if (!ok && np?.navigateTo && Number.isFinite(it.startStepIndex)) { np.navigateTo(it.startStepIndex); ok = true; } } catch {}
        try { if (!ok && it.fallbackEl?.click) it.fallbackEl.click(); } catch {}
      });
      listEl.appendChild(btn);
      shown++;
    }

    if (!listEl.__agInkLeaveBound) {
      listEl.__agInkLeaveBound = true;
      listEl.addEventListener('pointerleave', () => {
        if (!active || destroyed || !pop.__agInkHoverTurn) return;
        pop.__agInkHoverTurn = 0;
        if (tokScope === 'turn') renderTokenPanel(doc, pop, tokEl);
      });
    }
    if (shown === 0) {
      listEl.appendChild(mk(doc, 'div', 'ag-ink-nav-empty', loading ? '正在加载全部提问...' : (q ? '没有匹配的提问' : '暂无提问记录')));
    }
    while (metaEl.firstChild) metaEl.removeChild(metaEl.firstChild);
    metaEl.appendChild(mk(doc, 'span', '', q ? ('匹配 ' + shown + ' / ' + items.length + ' 轮') : ('全部提问 (' + items.length + ' 轮)')));
    metaEl.appendChild(mk(doc, 'span', '', loading ? '同步中...' : '悬停看明细 · 点击跳转'));

    if (hadItems && !q) listEl.scrollTop = prevScroll;
    else if (activeBtn && !q && typeof activeBtn.scrollIntoView === 'function') { try { activeBtn.scrollIntoView({ block: 'nearest' }); } catch {} }
  }

  async function fetchAllTurns(props) {
    const convId = props.conversationId, metas = Array.isArray(props.turns) ? props.turns : [];
    const byStep = new Map(), stepIndices = metas.map((t) => t.startStepIndex);
    for (let i = 0; i < stepIndices.length; i += 50) {
      const res = await props.fetchTurns({ conversationId: convId, stepIndices: stepIndices.slice(i, i + 50) });
      const rows = Array.isArray(res?.turns) ? res.turns : [];
      for (let j = 0; j < rows.length; j++) if (rows[j] != null) byStep.set(Number(rows[j].startStepIndex), rows[j]);
    }
    return metas.map((meta, idx) => extractTurnInfo(byStep.get(Number(meta.startStepIndex)), meta, idx));
  }

  async function fetchPerTurnTokens(doc, convId, props) {
    const ls = findLsClient(doc);
    if (!ls || !convId) return null;
    const labels = await ensureModelLabels(ls);
    const res = await ls.getCascadeTrajectory({ cascadeId: convId });
    return bucketGeneratorMetadataByTurn(res?.trajectory?.generatorMetadata || [], props?.turns || [], labels);
  }

  function enhancePopover(doc, pop) {
    if (!active || destroyed || !doc || !pop || pop.hidden) return;
    pop.setAttribute('data-ag-ink-outline', '1');
    pop.__agInkHoverTurn = 0;

    const { meta, list, tok } = ensureInkContainers(doc, pop);
    const searchInput = pop.querySelector('.ag-cs-nav-outline-search');
    const { props, ctx } = findNavFiber(doc);
    const convId = resolveConversationId(doc, props);
    if (convId !== lastConvId) { pop.__agInkTokBuckets = null; pop.__agInkActiveTurn = 0; }
    lastConvId = convId;
    pop.__agInkSessionFallback = loadConversationTokens(convId);

    if (searchInput && !boundSearchInputs.has(searchInput)) {
      boundSearchInputs.add(searchInput);
      searchInput.addEventListener('input', () => {
        if (!active || destroyed || pop.hidden) return;
        const curItems = pop.__agInkItems || collectFallbackTurns(pop);
        const live = findNavFiber(doc);
        const curAct = Number(pop.__agInkActiveTurn || detectActiveTurnNum(pop, curItems, live.ctx));
        renderTurnList(doc, pop, list, meta, tok, curItems, live.props, searchInput.value, curAct, false);
      });
      searchInput.addEventListener('keydown', (ev) => {
        if (!active || destroyed || pop.hidden || ev.key !== 'Enter') return;
        const firstBtn = list.querySelector('.ag-ink-nav-item');
        if (firstBtn) { ev.preventDefault(); ev.stopPropagation(); firstBtn.click(); }
      }, true);
    }

    const titleEl = pop.querySelector('.ag-cs-nav-outline-title');
    const metas = Array.isArray(props?.turns) ? props.turns : [];
    const totalGm = Number(props?.trajectorySlice?.totalGeneratorMetadataLength ?? -1);
    const tokKey = convId + '|' + metas.length + '|' + totalGm;
    const cachedBuckets = convId ? tokBucketCache.get(tokKey) : null;

    const paint = (items, loading) => {
      const actNum = Number(pop.__agInkActiveTurn || detectActiveTurnNum(pop, items, ctx));
      pop.__agInkActiveTurn = actNum;
      renderTurnList(doc, pop, list, meta, tok, items, props, searchInput ? searchInput.value : '', actNum, loading);
      renderTokenPanel(doc, pop, tok);
    };

    if (cachedBuckets) {
      pop.__agInkTokBuckets = cachedBuckets; pop.__agInkTokLoading = false;
    } else if (convId && metas.length > 0) {
      pop.__agInkTokLoading = true;
      const myTokSeq = ++tokSeq;
      fetchPerTurnTokens(doc, convId, props).then((buckets) => {
        if (destroyed || !active || myTokSeq !== tokSeq) return;
        pop.__agInkTokLoading = false;
        if (buckets) {
          if (tokBucketCache.size >= 8) { const old = tokBucketCache.keys().next().value; if (old !== undefined) tokBucketCache.delete(old); }
          tokBucketCache.set(tokKey, buckets);
          pop.__agInkTokBuckets = buckets;
        }
        if (!pop.hidden) paint(pop.__agInkItems || collectFallbackTurns(pop), false);
      }).catch(() => {
        if (destroyed || !active || myTokSeq !== tokSeq) return;
        pop.__agInkTokLoading = false;
        if (!pop.hidden) renderTokenPanel(doc, pop, tok);
      });
    } else {
      pop.__agInkTokLoading = false;
    }

    if (props && typeof props.fetchTurns === 'function' && metas.length > 0 && convId) {
      lastTurnCount = metas.length;
      if (titleEl) titleEl.textContent = '提问导航 · ' + metas.length + ' 轮';
      const cacheKey = convId + '|' + metas.length + '|' + String((metas[metas.length - 1] || {}).startStepIndex ?? '');
      const cached = turnCache.get(cacheKey);
      if (cached) { pop.__agInkItems = cached; pop.__agInkActiveTurn = detectActiveTurnNum(pop, cached, ctx); paint(cached, false); return; }
      const fallback = collectFallbackTurns(pop);
      pop.__agInkItems = fallback; pop.__agInkActiveTurn = detectActiveTurnNum(pop, fallback, ctx);
      paint(fallback, true);
      const mySeq = ++fetchSeq;
      fetchAllTurns(props).then((allItems) => {
        if (destroyed || !active || mySeq !== fetchSeq) return;
        if (turnCache.size >= 12) { const old = turnCache.keys().next().value; if (old !== undefined) turnCache.delete(old); }
        turnCache.set(cacheKey, allItems);
        pop.__agInkItems = allItems;
        if (!pop.hidden) { pop.__agInkActiveTurn = detectActiveTurnNum(pop, allItems, findNavFiber(doc).ctx); paint(allItems, false); }
      }).catch(() => {
        if (!destroyed && active && mySeq === fetchSeq && !pop.hidden) paint(fallback, false);
      });
      return;
    }

    const fallback = collectFallbackTurns(pop);
    lastTurnCount = fallback.length; pop.__agInkItems = fallback; pop.__agInkActiveTurn = detectActiveTurnNum(pop, fallback, ctx);
    paint(fallback, false);
  }

  function watchPopover(doc, pop) {
    if (!pop || observedPop === pop) { if (pop && !pop.hidden) enhancePopover(doc, pop); return; }
    if (popObs) { try { popObs.disconnect(); } catch {} popObs = null; }
    observedPop = pop;
    const MO = typeof MutationObserver === 'function' ? MutationObserver : G && G.MutationObserver;
    if (MO) {
      try {
        popObs = new MO(() => { if (!destroyed && active && !pop.hidden) enhancePopover(doc, pop); });
        popObs.observe(pop, { attributes: true, attributeFilter: ['hidden', 'data-open'] });
      } catch { popObs = null; }
    }
    if (!pop.hidden) enhancePopover(doc, pop);
  }

  function mountStyle(doc) {
    if (!doc || !doc.head) return;
    let st = doc.getElementById ? doc.getElementById(STYLE_ID) : null;
    if (!st) { st = doc.createElement('style'); st.id = STYLE_ID; st.setAttribute('data-ag-prism-ink-outline', '1'); st.textContent = OUTLINE_CSS; doc.head.appendChild(st); }
    else if (st.textContent !== OUTLINE_CSS) st.textContent = OUTLINE_CSS;
  }

  function startObserver(doc) {
    if (bodyObs || destroyed || !doc || !doc.body) return;
    const MO = typeof MutationObserver === 'function' ? MutationObserver : G && G.MutationObserver;
    if (!MO) return;
    try {
      bodyObs = new MO((muts) => {
        if (destroyed || !active) return;
        for (let i = 0; i < muts.length; i++) {
          const added = muts[i].addedNodes;
          for (let j = 0; added && j < added.length; j++) {
            const n = added[j];
            if (!n || n.nodeType !== 1) continue;
            if (n.classList?.contains?.('ag-cs-nav-outline-popover')) { watchPopover(doc, n); return; }
            const nested = n.querySelector?.('.ag-cs-nav-outline-popover');
            if (nested) { watchPopover(doc, nested); return; }
          }
        }
      });
      bodyObs.observe(doc.body, { childList: true, subtree: true });
    } catch { bodyObs = null; }
  }

  function teardownDom(doc) {
    const d = doc || mountedDoc || (typeof document !== 'undefined' ? document : null);
    if (bodyObs) { try { bodyObs.disconnect(); } catch {} bodyObs = null; }
    if (popObs) { try { popObs.disconnect(); } catch {} popObs = null; }
    observedPop = null;
    if (!d) return;
    try { d.getElementById?.(STYLE_ID)?.remove?.(); } catch {}
    try {
      d.querySelectorAll?.('.ag-cs-nav-outline-popover[data-ag-ink-outline]')?.forEach?.((p) => {
        p.removeAttribute('data-ag-ink-outline');
        delete p.__agInkItems; delete p.__agInkActiveTurn; delete p.__agInkHoverTurn;
        delete p.__agInkTokBuckets; delete p.__agInkTokLoading; delete p.__agInkSessionFallback;
      });
    } catch {}
    try { d.querySelectorAll?.('.ag-ink-nav-meta,.ag-ink-nav-list,.ag-ink-nav-tok')?.forEach?.((n) => n.remove()); } catch {}
  }

  function sync(opts) {
    if (destroyed) return { ok: false, active: false };
    const doc = (opts && opts.doc) || mountedDoc || (typeof document !== 'undefined' ? document : null);
    if (!doc) return { ok: false, active: false };
    mountedDoc = doc;
    const isInk = opts && typeof opts.palette === 'string' ? opts.palette === 'ink' : Boolean(doc.documentElement?.getAttribute?.(PALETTE_ATTR) === 'ink');
    if (isInk) {
      active = true; mountStyle(doc); startObserver(doc);
      const pop = doc.querySelector?.('.ag-cs-nav-outline-popover');
      if (pop) watchPopover(doc, pop);
    } else {
      active = false; teardownDom(doc);
    }
    return { ok: true, active };
  }

  function destroy(doc) {
    destroyed = true; active = false; turnCache.clear(); tokBucketCache.clear(); cachedLs = null;
    teardownDom(doc); mountedDoc = null;
  }

  const getState = () => ({ active, destroyed, styleId: STYLE_ID, cacheSize: turnCache.size, tokCacheSize: tokBucketCache.size, lastConvId, lastTurnCount });

  return { STYLE_ID, OUTLINE_CSS, fmtTok, extractTurnInfo, bucketGeneratorMetadataByTurn, loadConversationTokens, enhancePopover, sync, destroy, getState };
});
