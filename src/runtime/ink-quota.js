// Prism Ink Daily Account Quota Ledger & Chart (Channel 17 companion)
// Tracks official RetrieveUserQuotaSummary weekly remainingFraction deltas per calendar day.
// 100% ASCII CSS, 0 innerHTML, 0 :has().
(function (root, factory) {
  const api = factory(root);
  if (root) root.__agPrismInkQuota = api;
  if (typeof window !== 'undefined' && window && window !== root) window.__agPrismInkQuota = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  const STYLE_ID = 'ag-prism-ink-quota-css';
  const TIP_ID = 'ag-prism-ink-qtip';
  const LEDGER_KEY = 'ag-prism:quotaDailyLedger.v1';
  const PALETTE_ATTR = 'data-ag-cs-palette';
  const I = 'html[data-ag-cs-style][data-ag-cs-palette="ink"]';
  const L = I + '[data-ag-cs-theme="light"],' + I + '[data-ag-ink-bright="1"]';
  const C = I + ' .ag-ink-q-';
  const N = I + ' [data-testid="conversation-navigator"]';
  const POOL_COLORS = { gemini: '#3B82F6', claude_gpt: '#8B5CF6' };
  const FALLBACK_COLORS = ['#3B82F6', '#8B5CF6', '#F97316', '#EAB308', '#EF4444'];

  const QUOTA_CSS = [
    I + '{--iq-bg:rgba(16,16,18,0.72);--iq-bg2:rgba(255,255,255,0.038);--iq-bd:rgba(255,255,255,0.10);--iq-fg:rgba(244,242,238,0.94);--iq-fg2:rgba(232,230,224,0.76);--iq-mut:rgba(228,226,220,0.52);--iq-track:rgba(255,255,255,0.07);--iq-red-bg:rgba(200,40,43,0.18);--iq-red-bd:rgba(200,40,43,0.34);--iq-red-fg:#F08A8C;--iq-tip-bg:rgba(14,14,16,0.96);--iq-tip-sh:0 12px 28px rgba(0,0,0,0.56);--ir-bg:rgba(14,15,18,0.86);--ir-bd:rgba(242,239,232,0.24);--ir-sh:0 4px 16px rgba(0,0,0,0.65);--ir-btn-bg:rgba(16,17,20,0.88);--ir-btn-fg:rgba(242,239,232,0.94);--ir-btn-bd:rgba(242,239,232,0.30);--ir-btn-sh:0 2px 10px rgba(0,0,0,0.60);--ir-bar:rgba(238,234,226,0.68);--ir-dot:rgba(238,234,226,0.56);--ir-hov:rgba(252,249,242,0.96);--ir-axis:linear-gradient(180deg,rgba(242,239,232,0.10),rgba(242,239,232,0.38) 20%,rgba(242,239,232,0.38) 80%,rgba(242,239,232,0.10));--ir-ring:rgba(14,15,18,0.92);--ir-red:#D44B3A;--ir-red-glow:rgba(212,75,58,0.78);}',
    L + '{--iq-bg:rgba(250,246,236,0.82);--iq-bg2:rgba(34,28,22,0.04);--iq-bd:rgba(40,34,26,0.13);--iq-fg:#1A1815;--iq-fg2:rgba(34,28,22,0.78);--iq-mut:rgba(44,38,30,0.56);--iq-track:rgba(34,28,22,0.08);--iq-red-bg:rgba(181,31,36,0.11);--iq-red-bd:rgba(181,31,36,0.28);--iq-red-fg:#A81D22;--iq-tip-bg:rgba(250,246,236,0.98);--iq-tip-sh:0 12px 28px rgba(38,30,20,0.18);--ir-bg:rgba(248,244,235,0.92);--ir-bd:rgba(28,26,23,0.20);--ir-sh:0 3px 12px rgba(24,22,18,0.14);--ir-btn-bg:rgba(248,244,235,0.94);--ir-btn-fg:rgba(28,26,23,0.88);--ir-btn-bd:rgba(28,26,23,0.26);--ir-btn-sh:0 2px 8px rgba(24,22,18,0.14);--ir-bar:rgba(32,30,26,0.52);--ir-dot:rgba(32,30,26,0.44);--ir-hov:rgba(16,15,13,0.94);--ir-axis:linear-gradient(180deg,rgba(28,26,23,0.08),rgba(28,26,23,0.32) 20%,rgba(28,26,23,0.32) 80%,rgba(28,26,23,0.08));--ir-ring:rgba(248,244,235,0.95);--ir-red:#B83A2A;--ir-red-glow:rgba(184,58,42,0.55);}',
    N + ' .ag-cs-nav-outline-trigger{opacity:1!important;width:22px!important;height:22px!important;border-radius:7px!important;background:var(--ir-btn-bg)!important;color:var(--ir-btn-fg)!important;border:1px solid var(--ir-btn-bd)!important;box-shadow:var(--ir-btn-sh)!important;backdrop-filter:blur(8px)!important;-webkit-backdrop-filter:blur(8px)!important;}',
    N + ' .ag-cs-nav-outline-trigger:hover{border-color:var(--ir-red)!important;color:var(--ir-hov)!important;}',
    N + ' ol{position:relative!important;opacity:1!important;width:20px!important;padding:7px 0!important;border-radius:999px!important;background:var(--ir-bg)!important;border:1px solid var(--ir-bd)!important;box-shadow:var(--ir-sh)!important;backdrop-filter:blur(10px)!important;-webkit-backdrop-filter:blur(10px)!important;}',
    N + ' ol::before{content:""!important;position:absolute!important;top:10px!important;bottom:10px!important;left:50%!important;width:1px!important;transform:translateX(-0.5px)!important;background:var(--ir-axis)!important;pointer-events:none!important;z-index:0!important;}',
    N + ' ol>li{position:relative!important;z-index:1!important;}',
    N + ' button[data-testid="conversation-navigator-group"],' + N + ' button[data-testid="conversation-navigator-turn"]{width:20px!important;}',
    N + ' button[data-testid="conversation-navigator-group"]>span{background-color:var(--ir-bar)!important;opacity:1!important;}',
    N + ' button[data-testid="conversation-navigator-turn"]>span{background-color:var(--ir-dot)!important;opacity:1!important;box-shadow:0 0 0 2px var(--ir-ring)!important;}',
    N + ' button[data-testid="conversation-navigator-group"]:hover>span,' + N + ' button[data-testid="conversation-navigator-turn"]:hover>span{background-color:var(--ir-hov)!important;}',
    N + ' button[data-testid="conversation-navigator-turn"]>span.bg-foreground{border-radius:2px!important;transform:rotate(45deg)!important;width:7px!important;height:7px!important;background-color:var(--ir-red)!important;box-shadow:0 0 0 2px var(--ir-ring),0 0 9px var(--ir-red-glow)!important;}',
    I + ' .ag-cs-quota-wrap{gap:7px!important;margin-top:2px!important;}',
    I + ' .ag-cs-quota-card{padding:8px 10px!important;gap:5px!important;}',
    C + 'acct{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;padding:5px 9px;margin:0;border-radius:8px;background:var(--iq-bg2);border:1px solid var(--iq-bd);font-size:11px;color:var(--iq-fg2);}',
    C + 'acct-l,' + C + 'acct-r,' + C + 'hd-l,' + C + 'hd-r,' + C + 'leg{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}',
    C + 'tier{padding:1px 7px;border-radius:999px;font-size:10px;font-weight:600;background:var(--iq-red-bg);color:var(--iq-red-fg);border:1px solid var(--iq-red-bd);}',
    C + 'email{font-weight:500;color:var(--iq-fg);}',
    C + 'badge{font-size:10px;color:var(--iq-mut);}',
    C + 'daily{margin-top:0;padding:8px 10px 7px;border-radius:9px;background:var(--iq-bg);border:1px solid var(--iq-bd);display:flex;flex-direction:column;gap:6px;}',
    C + 'hd{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
    C + 'title{font-size:11.5px;font-weight:600;color:var(--iq-fg);}',
    C + 'dot{width:7px;height:7px;border-radius:999px;display:inline-block;flex:0 0 auto;}',
    C + 'leg-it{display:inline-flex;align-items:center;gap:4px;font-size:10px;color:var(--iq-fg2);}',
    C + 'tabs{display:inline-flex;padding:1.5px;border-radius:6px;background:var(--iq-bg2);border:1px solid var(--iq-bd);gap:1px;}',
    C + 'tab{border:none;background:transparent;color:var(--iq-mut);font-size:10px;padding:1.5px 7px;border-radius:4.5px;cursor:pointer;line-height:1.25;}',
    C + 'tab[data-on="1"]{background:var(--iq-red-bg);color:var(--iq-red-fg);font-weight:600;}',
    C + 'kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:6px;}',
    C + 'kpi{padding:6px 9px;border-radius:8px;background:var(--iq-bg2);border:1px solid var(--iq-bd);display:flex;flex-direction:column;gap:2px;}',
    C + 'kpi-top,' + C + 'kpi-bot{display:flex;align-items:baseline;justify-content:space-between;gap:6px;font-size:10.5px;color:var(--iq-fg2);}',
    C + 'kpi-nm{display:inline-flex;align-items:center;gap:5px;font-weight:500;color:var(--iq-fg);}',
    C + 'kpi-today{font-size:13px;font-weight:700;color:var(--iq-fg);font-variant-numeric:tabular-nums;}',
    C + 'kpi-sub{font-size:10px;color:var(--iq-mut);font-variant-numeric:tabular-nums;}',
    C + 'chart{display:grid;align-items:end;gap:5px;height:78px;padding:8px 4px 2px;border-top:1px solid var(--iq-bd);border-bottom:1px solid var(--iq-bd);}',
    C + 'col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:2px;cursor:default;}',
    C + 'val{font-size:9.5px;line-height:1;color:var(--iq-mut);font-variant-numeric:tabular-nums;min-height:10px;}',
    C + 'track{width:100%;max-width:24px;flex:1 1 auto;display:flex;flex-direction:column;justify-content:flex-end;border-radius:4px 4px 2px 2px;background:var(--iq-track);overflow:hidden;min-height:12px;}',
    C + 'seg{width:100%;min-height:6px;transition:height 180ms ease;}',
    C + 'col:hover .ag-ink-q-track{box-shadow:0 0 0 1px var(--iq-red-bd);}',
    C + 'dt{font-size:9.8px;color:var(--iq-mut);font-variant-numeric:tabular-nums;white-space:nowrap;}',
    C + 'col[data-today="1"] .ag-ink-q-dt{color:var(--iq-red-fg);font-weight:600;}',
    C + 'note{font-size:10px;line-height:1.4;color:var(--iq-mut);}',
    I + ' #' + TIP_ID + '{position:fixed;z-index:9999;pointer-events:none;opacity:0;transform:translateY(3px);transition:opacity 110ms ease,transform 110ms ease;min-width:176px;max-width:250px;padding:8px 10px;border-radius:9px;background:var(--iq-tip-bg);border:1px solid var(--iq-bd);box-shadow:var(--iq-tip-sh);color:var(--iq-fg);font-size:11px;display:flex;flex-direction:column;gap:4px;}',
    I + ' #' + TIP_ID + '[data-show="1"]{opacity:1;transform:none;}',
    I + ' #' + TIP_ID + ' .ag-ink-qtip-hd{display:flex;justify-content:space-between;gap:10px;font-weight:600;padding-bottom:3px;border-bottom:1px solid var(--iq-bd);font-variant-numeric:tabular-nums;}',
    I + ' #' + TIP_ID + ' .ag-ink-qtip-row{display:flex;align-items:center;justify-content:space-between;gap:8px;font-variant-numeric:tabular-nums;color:var(--iq-fg2);}',
  ].join('\n');

  let mountedDoc = null, active = false, destroyed = false;
  let bodyObs = null, pollTimer = 0, bootTimer = 0, rangeDays = 7;
  let cachedLs = null, lastSampleAt = 0, inFlight = false;
  let latestSnap = null;
  const boundRefreshBtns = new WeakSet();

  function mk(doc, tag, cls, txt) {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (txt != null) el.textContent = txt;
    return el;
  }

  function localDayKey(ms) {
    const d = new Date(ms || Date.now());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + dd;
  }

  function shortDayLabel(dk) {
    const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(String(dk || ''));
    return m ? (Number(m[1]) + '/' + Number(m[2])) : String(dk || '');
  }

  function fmtPct(frac, showPlus) {
    const p = Math.max(0, Number(frac || 0) * 100);
    const s = p >= 10 ? p.toFixed(1) : p >= 0.1 ? p.toFixed(2).replace(/0$/, '') : p > 0 ? p.toFixed(2) : '0';
    return (showPlus && p > 0 ? '+' : '') + s + '%';
  }

  function fmtTime(ms) {
    const n = Number(ms || 0);
    if (!n) return '';
    try { const d = new Date(n); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
    catch { return ''; }
  }

  function normalizePoolId(group, bucket) {
    const bid = String(bucket?.bucketId || '').toLowerCase();
    const nm = String(group?.displayName || '').toLowerCase();
    if (bid.includes('gemini') || nm.includes('gemini')) return 'gemini';
    if (bid.includes('3p') || nm.includes('claude') || nm.includes('gpt')) return 'claude_gpt';
    return (bid || nm || 'pool').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'pool';
  }

  function poolDisplayName(pid, fallback) {
    if (pid === 'gemini') return 'Gemini';
    if (pid === 'claude_gpt') return 'Claude / GPT';
    return String(fallback || pid);
  }

  function poolColor(pid, idx) {
    return POOL_COLORS[pid] || FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
  }

  function parseResetSec(rt) {
    if (!rt) return 0;
    if (typeof rt === 'object' && rt.seconds != null) return Number(rt.seconds) || 0;
    if (typeof rt === 'string') { const ms = Date.parse(rt); return Number.isFinite(ms) ? Math.floor(ms / 1000) : 0; }
    const n = Number(rt);
    return Number.isFinite(n) && n > 0 ? (n > 1e11 ? Math.floor(n / 1000) : Math.floor(n)) : 0;
  }

  function extractOfficialQuotaSample(quotaRes, userStatusRes) {
    const root = quotaRes?.response || quotaRes || {};
    const groups = Array.isArray(root.groups) ? root.groups : [];
    const pools = [];
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      const buckets = Array.isArray(g?.buckets) ? g.buckets : [];
      const wk = buckets.find((b) => b && (b.window === 'weekly' || /weekly/i.test(String(b.bucketId || ''))));
      const fh = buckets.find((b) => b && (b.window === '5h' || /5h/i.test(String(b.bucketId || ''))));
      if (!wk) continue;
      const rawRem = wk.remaining?.value ?? wk.remainingFraction;
      const rem = Number(rawRem);
      if (!Number.isFinite(rem)) continue;
      const pid = normalizePoolId(g, wk);
      const fhRem = fh ? Number(fh.remaining?.value ?? fh.remainingFraction) : NaN;
      pools.push({
        id: pid,
        label: poolDisplayName(pid, g.displayName),
        remaining: Math.max(0, Math.min(1, rem)),
        resetSec: parseResetSec(wk.resetTime),
        fiveHourRem: Number.isFinite(fhRem) ? Math.max(0, Math.min(1, fhRem)) : null,
      });
    }
    const u = userStatusRes?.userStatus || {};
    const email = String(u.email || '').trim();
    const tier = String(u.userTier?.name || u.planStatus?.planInfo?.planName || '').trim();
    const accountKey = email ? email.toLowerCase() : (tier ? 'tier:' + tier.toLowerCase() : 'default');
    return { accountKey, email, tier, pools };
  }

  function readLedgerStore() {
    try {
      const raw = G?.localStorage?.getItem?.(LEDGER_KEY) || (typeof localStorage !== 'undefined' ? localStorage.getItem(LEDGER_KEY) : null);
      if (!raw) return { version: 1, accounts: {} };
      const obj = JSON.parse(raw);
      if (obj && typeof obj === 'object' && obj.accounts && typeof obj.accounts === 'object') return obj;
    } catch {}
    return { version: 1, accounts: {} };
  }

  function writeLedgerStore(store) {
    try {
      const str = JSON.stringify(store);
      if (G?.localStorage?.setItem) G.localStorage.setItem(LEDGER_KEY, str);
      else if (typeof localStorage !== 'undefined') localStorage.setItem(LEDGER_KEY, str);
    } catch {}
  }

  function recordQuotaSample(store, sample, nowMs) {
    const ts = Number(nowMs || Date.now());
    const dk = localDayKey(ts);
    const out = store && typeof store === 'object' && store.accounts ? store : { version: 1, accounts: {} };
    const ak = sample?.accountKey || 'default';
    let acct = out.accounts[ak];
    if (!acct || typeof acct !== 'object') acct = { email: '', tier: '', last: {}, days: {} };
    if (sample.email) acct.email = sample.email;
    if (sample.tier) acct.tier = sample.tier;
    if (!acct.last || typeof acct.last !== 'object') acct.last = {};
    if (!acct.days || typeof acct.days !== 'object') acct.days = {};
    if (!acct.days[dk] || typeof acct.days[dk] !== 'object') acct.days[dk] = {};

    const pools = Array.isArray(sample?.pools) ? sample.pools : [];
    for (let i = 0; i < pools.length; i++) {
      const p = pools[i];
      const prev = acct.last[p.id];
      let delta = 0;
      if (prev && typeof prev.remaining === 'number') {
        const sameCycle = !p.resetSec || !prev.resetSec || Math.abs(p.resetSec - prev.resetSec) <= 3600;
        if (sameCycle) {
          if (p.remaining < prev.remaining) {
            delta = prev.remaining - p.remaining;
          } else if (p.remaining > prev.remaining + 0.05) {
            // Quota refreshed into a new cycle even without resetSec change
            delta = Math.max(0, 1 - p.remaining);
          }
        } else if (p.resetSec > prev.resetSec + 3600) {
          // New weekly cycle started
          delta = Math.max(0, 1 - p.remaining);
        }
      }
      if (delta > 0.00001) {
        acct.days[dk][p.id] = Number(((acct.days[dk][p.id] || 0) + delta).toFixed(6));
      }
      acct.last[p.id] = {
        remaining: p.remaining,
        resetSec: p.resetSec,
        fiveHourRem: p.fiveHourRem,
        label: p.label,
        ts,
      };
    }

    // Retain most recent 60 days
    const keys = Object.keys(acct.days).sort();
    while (keys.length > 60) {
      delete acct.days[keys.shift()];
    }
    acct.updatedAt = ts;
    out.accounts[ak] = acct;
    out.activeAccount = ak;
    return out;
  }

  function buildDaySeries(acct, numDays, nowMs) {
    const days = [];
    const base = new Date(nowMs || Date.now());
    base.setHours(12, 0, 0, 0);
    const todayKey = localDayKey(base.getTime());
    const poolOrder = [];
    const addPool = (id) => { if (id && !poolOrder.includes(id)) poolOrder.push(id); };
    addPool('gemini');
    addPool('claude_gpt');
    if (acct?.last) Object.keys(acct.last).forEach(addPool);

    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date(base.getTime() - i * 86400000);
      const dk = localDayKey(d.getTime());
      const raw = (acct?.days && acct.days[dk]) || {};
      let sum = 0;
      const byPool = {};
      for (let j = 0; j < poolOrder.length; j++) {
        const pid = poolOrder[j];
        const v = Math.max(0, Number(raw[pid] || 0));
        byPool[pid] = v;
        sum += v;
      }
      days.push({ key: dk, label: shortDayLabel(dk), isToday: dk === todayKey, sum, byPool });
    }
    return { days, poolOrder };
  }

  function findLsClient(doc) {
    if (cachedLs && typeof cachedLs.retrieveUserQuotaSummary === 'function') return cachedLs;
    try {
      const ref = G?.__agPrismLsRef;
      const v = ref ? (typeof ref.deref === 'function' ? ref.deref() : ref.value || ref) : null;
      if (v && typeof v.retrieveUserQuotaSummary === 'function') return (cachedLs = v);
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
        if (v && typeof v === 'object' && typeof v.retrieveUserQuotaSummary === 'function') return (cachedLs = v);
        if (f.child) q.push(f.child);
        if (f.sibling) q.push(f.sibling);
      }
    } catch {}
    return null;
  }

  async function sampleOfficialQuota(doc, force) {
    if (destroyed || !active || inFlight) return latestSnap;
    const now = Date.now();
    if (!force && now - lastSampleAt < 15000 && latestSnap) return latestSnap;
    const ls = findLsClient(doc);
    if (!ls) return latestSnap;
    inFlight = true;
    try {
      const [qRes, uRes] = await Promise.all([
        ls.retrieveUserQuotaSummary(force ? { forceRefresh: true } : {}),
        typeof ls.getUserStatus === 'function' ? ls.getUserStatus({}).catch(() => null) : Promise.resolve(null),
      ]);
      const sample = extractOfficialQuotaSample(qRes, uRes);
      if (sample.pools.length > 0) {
        const store = recordQuotaSample(readLedgerStore(), sample, Date.now());
        writeLedgerStore(store);
        latestSnap = { store, accountKey: sample.accountKey, sample };
        lastSampleAt = Date.now();
        if (!destroyed && active) renderIntoQuotaTab(doc);
      }
    } catch {}
    inFlight = false;
    return latestSnap;
  }

  function ensureTip(doc) {
    if (!doc?.body) return null;
    let tip = doc.getElementById?.(TIP_ID);
    if (!tip) {
      tip = mk(doc, 'div');
      tip.id = TIP_ID;
      tip.setAttribute('data-ag-ink-quota-ui', '1');
      doc.body.appendChild(tip);
    }
    return tip;
  }

  function hideTip(doc) {
    const tip = (doc || mountedDoc)?.getElementById?.(TIP_ID);
    if (tip) tip.removeAttribute('data-show');
  }

  function showDayTip(doc, anchor, day, poolOrder) {
    const tip = ensureTip(doc);
    if (!tip) return;
    while (tip.firstChild) tip.removeChild(tip.firstChild);
    const hd = mk(doc, 'div', 'ag-ink-qtip-hd');
    hd.appendChild(mk(doc, 'span', '', day.key + (day.isToday ? ' (今日)' : '')));
    hd.appendChild(mk(doc, 'span', '', fmtPct(day.sum, false)));
    tip.appendChild(hd);

    for (let i = 0; i < poolOrder.length; i++) {
      const pid = poolOrder[i], v = day.byPool[pid] || 0;
      const row = mk(doc, 'div', 'ag-ink-qtip-row');
      const l = mk(doc, 'span', 'ag-ink-q-leg-it');
      const dot = mk(doc, 'span', 'ag-ink-q-dot'); dot.style.backgroundColor = poolColor(pid, i);
      l.appendChild(dot); l.appendChild(mk(doc, 'span', '', poolDisplayName(pid)));
      row.appendChild(l);
      row.appendChild(mk(doc, 'span', '', fmtPct(v, false) + ' 周额度'));
      tip.appendChild(row);
    }

    tip.setAttribute('data-show', '1');
    const win = doc.defaultView || G;
    const vw = win?.innerWidth || 1280, vh = win?.innerHeight || 800;
    const ar = anchor.getBoundingClientRect(), tr = tip.getBoundingClientRect();
    let x = ar.left + ar.width / 2 - tr.width / 2;
    let y = ar.top - tr.height - 8;
    if (y < 10) y = ar.bottom + 8;
    if (y + tr.height > vh - 10) y = Math.max(10, vh - tr.height - 10);
    tip.style.left = Math.round(Math.max(10, Math.min(vw - tr.width - 10, x))) + 'px';
    tip.style.top = Math.round(y) + 'px';
  }

  function renderIntoQuotaTab(doc) {
    if (!active || destroyed || !doc) return;
    const wrap = doc.querySelector?.('.ag-cs-quota-wrap');
    if (!wrap) return;

    const refBtn = wrap.querySelector('.ag-cs-quota-refresh');
    if (refBtn && !boundRefreshBtns.has(refBtn)) {
      boundRefreshBtns.add(refBtn);
      refBtn.addEventListener('click', () => { void sampleOfficialQuota(doc, true); });
    }

    const store = latestSnap?.store || readLedgerStore();
    const ak = latestSnap?.accountKey || store.activeAccount || Object.keys(store.accounts || {})[0] || '';
    const acct = ak ? store.accounts?.[ak] : null;
    if (!acct || !acct.last || Object.keys(acct.last).length === 0) {
      void sampleOfficialQuota(doc, false);
      return;
    }

    // 1. Account header banner above .ag-cs-quota-grid
    let acctBar = wrap.querySelector(':scope > .ag-ink-q-acct');
    if (!acctBar) {
      acctBar = mk(doc, 'div', 'ag-ink-q-acct');
      acctBar.setAttribute('data-ag-ink-quota-ui', '1');
      const grid = wrap.querySelector('.ag-cs-quota-grid');
      if (grid) wrap.insertBefore(acctBar, grid);
      else wrap.appendChild(acctBar);
    }
    while (acctBar.firstChild) acctBar.removeChild(acctBar.firstChild);
    const al = mk(doc, 'div', 'ag-ink-q-acct-l');
    if (acct.tier) al.appendChild(mk(doc, 'span', 'ag-ink-q-tier', acct.tier));
    if (acct.email) al.appendChild(mk(doc, 'span', 'ag-ink-q-email', acct.email));
    al.appendChild(mk(doc, 'span', 'ag-ink-q-badge', '官方云端账号额度 · 跨设备共享'));
    const ar = mk(doc, 'div', 'ag-ink-q-acct-r');
    const tStr = fmtTime(acct.updatedAt);
    ar.appendChild(mk(doc, 'span', 'ag-ink-q-badge', tStr ? ('同步 ' + tStr) : '已同步'));
    acctBar.appendChild(al);
    acctBar.appendChild(ar);

    // 2. Daily quota consumption card below .ag-cs-quota-grid
    let daily = wrap.querySelector(':scope > .ag-ink-q-daily');
    if (!daily) {
      daily = mk(doc, 'div', 'ag-ink-q-daily');
      daily.setAttribute('data-ag-ink-quota-ui', '1');
      wrap.appendChild(daily);
    }
    while (daily.firstChild) daily.removeChild(daily.firstChild);

    const { days, poolOrder } = buildDaySeries(acct, rangeDays, Date.now());
    const todayRec = days[days.length - 1] || { byPool: {}, sum: 0 };

    // Card header + legend + 7d/14d switcher
    const hd = mk(doc, 'div', 'ag-ink-q-hd');
    const hdL = mk(doc, 'div', 'ag-ink-q-hd-l');
    hdL.appendChild(mk(doc, 'span', 'ag-ink-q-title', '每日账号额度消耗（周额度 %）'));
    const leg = mk(doc, 'div', 'ag-ink-q-leg');
    for (let i = 0; i < poolOrder.length; i++) {
      const pid = poolOrder[i];
      const it = mk(doc, 'span', 'ag-ink-q-leg-it');
      const dot = mk(doc, 'span', 'ag-ink-q-dot'); dot.style.backgroundColor = poolColor(pid, i);
      it.appendChild(dot); it.appendChild(mk(doc, 'span', '', poolDisplayName(pid)));
      leg.appendChild(it);
    }
    hdL.appendChild(leg);

    const hdR = mk(doc, 'div', 'ag-ink-q-hd-r');
    const tabs = mk(doc, 'div', 'ag-ink-q-tabs');
    for (const dCnt of [7, 14]) {
      const b = mk(doc, 'button', 'ag-ink-q-tab', dCnt + '天');
      b.type = 'button'; b.setAttribute('data-no-press-spring', '1');
      if (rangeDays === dCnt) b.setAttribute('data-on', '1');
      b.addEventListener('click', (ev) => {
        ev?.preventDefault?.(); ev?.stopPropagation?.();
        rangeDays = dCnt;
        renderIntoQuotaTab(doc);
      });
      tabs.appendChild(b);
    }
    hdR.appendChild(tabs);
    hd.appendChild(hdL); hd.appendChild(hdR);
    daily.appendChild(hd);

    // Per-pool KPI cards: Today's recorded delta + Current week's official total used/remaining
    const kpis = mk(doc, 'div', 'ag-ink-q-kpis');
    for (let i = 0; i < poolOrder.length; i++) {
      const pid = poolOrder[i], lastP = acct.last[pid];
      if (!lastP) continue;
      const todayUsed = todayRec.byPool[pid] || 0;
      const weekUsed = Math.max(0, 1 - Number(lastP.remaining || 0));
      const card = mk(doc, 'div', 'ag-ink-q-kpi');
      const top = mk(doc, 'div', 'ag-ink-q-kpi-top');
      const nm = mk(doc, 'span', 'ag-ink-q-kpi-nm');
      const dot = mk(doc, 'span', 'ag-ink-q-dot'); dot.style.backgroundColor = poolColor(pid, i);
      nm.appendChild(dot); nm.appendChild(mk(doc, 'span', '', poolDisplayName(pid, lastP.label)));
      top.appendChild(nm);
      top.appendChild(mk(doc, 'span', '', '周余 ' + fmtPct(lastP.remaining, false)));
      card.appendChild(top);
      const bot = mk(doc, 'div', 'ag-ink-q-kpi-bot');
      bot.appendChild(mk(doc, 'span', 'ag-ink-q-kpi-today', '今日 ' + fmtPct(todayUsed, true)));
      bot.appendChild(mk(doc, 'span', 'ag-ink-q-kpi-sub', '本周已用 ' + fmtPct(weekUsed, false)));
      card.appendChild(bot);
      kpis.appendChild(card);
    }
    daily.appendChild(kpis);

    // Date-dimension stacked bar chart
    const maxSum = Math.max(0.05, ...days.map((d) => d.sum));
    const chart = mk(doc, 'div', 'ag-ink-q-chart');
    chart.style.gridTemplateColumns = 'repeat(' + days.length + ',minmax(0,1fr))';
    for (let i = 0; i < days.length; i++) {
      const day = days[i];
      const col = mk(doc, 'div', 'ag-ink-q-col');
      if (day.isToday) col.setAttribute('data-today', '1');
      col.appendChild(mk(doc, 'span', 'ag-ink-q-val', day.sum > 0.0005 ? fmtPct(day.sum, false) : ''));

      const track = mk(doc, 'div', 'ag-ink-q-track');
      // Stack pools bottom-up (render reverse order inside column flex-end)
      for (let j = poolOrder.length - 1; j >= 0; j--) {
        const pid = poolOrder[j], v = day.byPool[pid] || 0;
        if (v <= 0) continue;
        const seg = mk(doc, 'div', 'ag-ink-q-seg');
        seg.style.height = Math.max(4, Math.round((v / maxSum) * 100)) + '%';
        seg.style.backgroundColor = poolColor(pid, j);
        track.appendChild(seg);
      }
      col.appendChild(track);
      col.appendChild(mk(doc, 'span', 'ag-ink-q-dt', day.label));
      col.addEventListener('pointerenter', () => showDayTip(doc, col, day, poolOrder));
      col.addEventListener('pointerleave', () => hideTip(doc));
      chart.appendChild(col);
    }
    daily.appendChild(chart);

    daily.appendChild(mk(doc, 'div', 'ag-ink-q-note',
      '基于官方周额度（Weekly）实时剩余比例按日差分累计 · 跨设备自动汇总 · 从启用时刻起逐日记录'));
  }

  function mountStyle(doc) {
    if (!doc?.head) return;
    let st = doc.getElementById?.(STYLE_ID);
    if (!st) {
      st = doc.createElement('style');
      st.id = STYLE_ID;
      st.setAttribute('data-ag-prism-ink-quota', '1');
      st.textContent = QUOTA_CSS;
      doc.head.appendChild(st);
    } else if (st.textContent !== QUOTA_CSS) {
      st.textContent = QUOTA_CSS;
    }
  }

  function startWatchers(doc) {
    if (!bodyObs && doc?.body) {
      const MO = typeof MutationObserver === 'function' ? MutationObserver : G?.MutationObserver;
      if (MO) {
        try {
          bodyObs = new MO((muts) => {
            if (destroyed || !active) return;
            for (let i = 0; i < muts.length; i++) {
              const added = muts[i].addedNodes;
              for (let j = 0; added && j < added.length; j++) {
                const n = added[j];
                if (!n || n.nodeType !== 1) continue;
                if (n.classList?.contains?.('ag-cs-quota-wrap') || n.querySelector?.('.ag-cs-quota-wrap')) {
                  renderIntoQuotaTab(doc);
                  void sampleOfficialQuota(doc, false);
                  return;
                }
              }
            }
          });
          bodyObs.observe(doc.body, { childList: true, subtree: true });
        } catch { bodyObs = null; }
      }
    }
    const win = doc?.defaultView || G;
    if (!bootTimer && win?.setTimeout) {
      bootTimer = win.setTimeout(() => { bootTimer = 0; if (active && !destroyed) void sampleOfficialQuota(doc, false); }, 1500);
    }
    if (!pollTimer && win?.setInterval) {
      pollTimer = win.setInterval(() => {
        if (!active || destroyed || doc?.hidden) return;
        void sampleOfficialQuota(doc, false);
      }, 180000);
    }
  }

  function teardownDom(doc) {
    const d = doc || mountedDoc || (typeof document !== 'undefined' ? document : null);
    const win = d?.defaultView || G;
    if (bodyObs) { try { bodyObs.disconnect(); } catch {} bodyObs = null; }
    if (bootTimer && win?.clearTimeout) { try { win.clearTimeout(bootTimer); } catch {} bootTimer = 0; }
    if (pollTimer && win?.clearInterval) { try { win.clearInterval(pollTimer); } catch {} pollTimer = 0; }
    if (!d) return;
    try { d.getElementById?.(STYLE_ID)?.remove?.(); } catch {}
    try { d.getElementById?.(TIP_ID)?.remove?.(); } catch {}
    try { d.querySelectorAll?.('[data-ag-ink-quota-ui="1"]')?.forEach?.((n) => n.remove()); } catch {}
  }

  function sync(opts) {
    if (destroyed) return { ok: false, active: false };
    const doc = (opts && opts.doc) || mountedDoc || (typeof document !== 'undefined' ? document : null);
    if (!doc) return { ok: false, active: false };
    mountedDoc = doc;
    const isInk = opts && typeof opts.palette === 'string'
      ? opts.palette === 'ink'
      : Boolean(doc.documentElement?.getAttribute?.(PALETTE_ATTR) === 'ink');
    if (isInk) {
      active = true;
      mountStyle(doc);
      startWatchers(doc);
      renderIntoQuotaTab(doc);
    } else {
      active = false;
      teardownDom(doc);
    }
    return { ok: true, active };
  }

  function destroy(doc) {
    destroyed = true;
    active = false;
    cachedLs = null;
    teardownDom(doc);
    mountedDoc = null;
  }

  const getState = () => ({
    active,
    destroyed,
    styleId: STYLE_ID,
    lastSampleAt,
    accountKey: latestSnap?.accountKey || '',
  });

  return {
    STYLE_ID,
    QUOTA_CSS,
    LEDGER_KEY,
    extractOfficialQuotaSample,
    recordQuotaSample,
    buildDaySeries,
    sampleOfficialQuota,
    renderIntoQuotaTab,
    sync,
    destroy,
    getState,
  };
});
