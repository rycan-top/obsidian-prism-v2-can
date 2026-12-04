import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const cdp = require(path.join(ROOT, 'cdp.js'));
const inkTheme = require(path.join(ROOT, 'src', 'runtime', 'ink-theme.js'));
const inkStudio = require(path.join(ROOT, 'src', 'runtime', 'ink-studio.js'));
const inkOutline = require(path.join(ROOT, 'src', 'runtime', 'ink-outline.js'));
const inkQuota = require(path.join(ROOT, 'src', 'runtime', 'ink-quota.js'));
const i18nExt = require(path.join(ROOT, 'src', 'runtime', 'i18n-ext-beta4.js'));

function createMockDoc(initialPalette = 'obsidian') {
  const styles = new Map();
  const attrs = new Map([['data-ag-cs-palette', initialPalette]]);
  const head = {
    appendChild(el) {
      if (el && el.id) styles.set(el.id, el);
      return el;
    },
  };
  return {
    head,
    documentElement: {
      getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
      setAttribute: (k, v) => attrs.set(k, String(v)),
    },
    getElementById: (id) => styles.get(id) || null,
    createElement: (tag) => {
      const elAttrs = new Map();
      const el = {
        tagName: String(tag).toUpperCase(),
        id: '',
        textContent: '',
        setAttribute: (k, v) => elAttrs.set(k, String(v)),
        getAttribute: (k) => elAttrs.get(k) || null,
        remove() {
          if (this.id) styles.delete(this.id);
        },
      };
      return el;
    },
    _styles: styles,
  };
}

test('Prism Ink config contract: schema allows ink palette while preserving default obsidian', () => {
  assert.equal(cdp.DEFAULT_CONFIG.palette, 'obsidian');
  assert.equal(cdp.validateConfigEntry('palette', 'ink'), true);
  assert.equal(cdp.validateConfigEntry('palette', 'obsidian'), true);
  assert.equal(cdp.validateConfigEntry('palette', 'warm'), true);
  assert.equal(cdp.validateConfigEntry('palette', 'host'), true);
  assert.equal(cdp.validateConfigEntry('palette', 'invalid-pal'), false);
});

test('Prism Ink CSS compliance: 100% ASCII, 0 :has(, both dark Mo Yun and light Xuan Paper tokens', () => {
  const css = inkTheme.buildInkCss();
  assert.equal(/[^\x00-\x7F]/.test(css), false, 'ink-theme CSS must be 100% ASCII');
  assert.equal(/:has\(/.test(css), false, 'ink-theme CSS must contain 0 :has() selectors');
  assert.ok(css.includes('data-ag-cs-palette="ink"'));
  assert.ok(css.includes('data-ag-cs-theme="light"'));
  assert.ok(css.includes('#050505') && css.includes('#0A0A0A') && css.includes('#F0EDE6'));
  assert.ok(css.includes('#F2EFE9') && css.includes('#E5E2DA'));
  assert.ok(css.includes('--ag-prism-ink-painting') && css.includes('data-ag-ink-bright="1"'));
  assert.equal(typeof inkTheme.spawnInkDrop, 'function');
  assert.ok(css.includes('feTurbulence'));
  assert.ok(css.includes('prefers-reduced-motion'));
});

test('Prism Ink runtime mount/unmount lifecycle only injects style when palette === ink', () => {
  const doc = createMockDoc('obsidian');
  const r0 = inkTheme.sync({ doc, palette: 'obsidian' });
  assert.equal(r0.active, false);
  assert.equal(doc.getElementById(inkTheme.STYLE_ID), null);

  const r1 = inkTheme.sync({ doc, palette: 'ink' });
  assert.equal(r1.active, true);
  const st = doc.getElementById(inkTheme.STYLE_ID);
  assert.ok(st && st.textContent.includes('#F0EDE6'));

  const r2 = inkTheme.sync({ doc, palette: 'warm' });
  assert.equal(r2.active, false);
  assert.equal(doc.getElementById(inkTheme.STYLE_ID), null);

  inkTheme.sync({ doc, palette: 'ink' });
  inkTheme.destroy(doc);
  assert.equal(doc.getElementById(inkTheme.STYLE_ID), null);
});

test('Prism Ink 9-locale i18n and Channel 17 registration', () => {
  const nonCjk = ['en', 'ko', 'es', 'fr', 'de', 'tr'];
  const cjkRe = /[\u3400-\u9FFF\uF900-\uFAFF]/;
  for (const loc of i18nExt.LOCALES) {
    const s = i18nExt.getStrings(loc);
    assert.ok(s.optInk && s.optInk.length > 0, `optInk missing for ${loc}`);
    assert.ok(s.lightPresetHintInk && s.lightPresetHintInk.length > 0, `lightPresetHintInk missing for ${loc}`);
    if (nonCjk.includes(loc)) {
      assert.equal(cjkRe.test(s.optInk), false, `optInk leaked CJK in ${loc}`);
      assert.equal(cjkRe.test(s.lightPresetHintInk), false, `lightPresetHintInk leaked CJK in ${loc}`);
    }
  }
  const ch = cdp.findChannel('inkTheme');
  assert.ok(ch, 'inkTheme channel must be registered in CHANNEL_REGISTRY');
  const expr = ch.build({ ...cdp.DEFAULT_CONFIG, palette: 'ink' }, { noDiskCache: true });
  assert.ok(expr.includes('__agPrismInkTheme'));
  assert.ok(expr.includes('__agPrismInkStudio'));
  assert.ok(expr.includes('__agPrismInkOutline'));
  assert.ok(expr.includes('__agPrismInkQuota'));
  assert.ok(Buffer.byteLength(expr, 'utf8') <= ch.budgetBytes);
});

test('Prism Ink Daily Quota: 100% ASCII CSS, 0 :has(, weekly delta math and cycle reset', () => {
  const css = inkQuota.QUOTA_CSS;
  assert.equal(/[^\x00-\x7F]/.test(css), false, 'ink-quota CSS must be 100% ASCII');
  assert.equal(/:has\(/.test(css), false, 'ink-quota CSS must contain 0 :has() selectors');
  assert.ok(css.includes('.ag-ink-q-daily') && css.includes('data-ag-ink-bright="1"'));

  const qRes = {
    response: {
      groups: [
        { displayName: 'Gemini Models', buckets: [{ bucketId: 'gemini-weekly', window: 'weekly', remaining: { value: 0.6 }, resetTime: { seconds: 1796293536 } }] },
        { displayName: 'Claude and GPT models', buckets: [{ bucketId: '3p-weekly', window: 'weekly', remaining: { value: 0.7 }, resetTime: { seconds: 1796391621 } }] },
      ],
    },
  };
  const uRes = { userStatus: { email: 'Test@Example.com', userTier: { name: 'Google AI Pro' } } };
  const s1 = inkQuota.extractOfficialQuotaSample(qRes, uRes);
  assert.equal(s1.accountKey, 'test@example.com');
  assert.equal(s1.tier, 'Google AI Pro');
  assert.equal(s1.pools.length, 2);

  const day1 = Date.parse('2026-11-30T12:00:00Z');
  let store = inkQuota.recordQuotaSample({ version: 1, accounts: {} }, s1, day1);
  // First baseline sample must not falsely attribute prior week's 40% to today
  assert.equal(store.accounts['test@example.com'].days['2026-11-30'].gemini || 0, 0);

  // Same weekly cycle: Gemini drops 0.60 -> 0.54 (+6%), Claude drops 0.70 -> 0.68 (+2%)
  const s2 = { ...s1, pools: [{ ...s1.pools[0], remaining: 0.54 }, { ...s1.pools[1], remaining: 0.68 }] };
  store = inkQuota.recordQuotaSample(store, s2, day1 + 60000);
  assert.ok(Math.abs(store.accounts['test@example.com'].days['2026-11-30'].gemini - 0.06) < 1e-5);
  assert.ok(Math.abs(store.accounts['test@example.com'].days['2026-11-30'].claude_gpt - 0.02) < 1e-5);

  // New weekly cycle reset: resetSec advances +7d, remaining is 0.97 -> +3% used in new cycle
  const s3 = { ...s1, pools: [{ ...s1.pools[0], remaining: 0.97, resetSec: 1796293536 + 604800 }, s2.pools[1]] };
  store = inkQuota.recordQuotaSample(store, s3, day1 + 120000);
  assert.ok(Math.abs(store.accounts['test@example.com'].days['2026-11-30'].gemini - 0.09) < 1e-5);

  const series = inkQuota.buildDaySeries(store.accounts['test@example.com'], 7, day1);
  assert.equal(series.days.length, 7);
  assert.equal(series.days[6].isToday, true);
  assert.ok(Math.abs(series.days[6].sum - 0.11) < 1e-5);
});

test('Prism Ink Outline: 100% ASCII CSS, 0 :has(, turn extraction & token breakdown aggregation', () => {
  const css = inkOutline.OUTLINE_CSS;
  assert.equal(/[^\x00-\x7F]/.test(css), false, 'ink-outline CSS must be 100% ASCII');
  assert.equal(/:has\(/.test(css), false, 'ink-outline CSS must contain 0 :has() selectors');
  assert.ok(css.includes('.ag-ink-nav-list') && css.includes('overflow-y:auto'));
  assert.ok(css.includes('.ag-ink-nav-tok') && css.includes('data-ag-ink-bright="1"'));

  assert.equal(inkOutline.fmtTok(0), '0');
  assert.equal(inkOutline.fmtTok(59437500), '59.4M');
  assert.equal(inkOutline.fmtTok(398762), '399k');
  assert.equal(inkOutline.fmtTok(17014), '17k');

  const t1 = inkOutline.extractTurnInfo(
    {
      startStepIndex: 12,
      responsePreview: 'done',
      firstStep: { step: { case: 'userInput', value: { items: [{ chunk: { case: 'text', value: 'Hello   world' } }], images: [{}] } } },
    },
    { startStepIndex: 12, startTimeMs: 1795928666239 },
    4
  );
  assert.equal(t1.turnNum, 5);
  assert.equal(t1.startStepIndex, 12);
  assert.equal(t1.text, 'Hello world');
  assert.equal(t1.hasMedia, true);

  const prevLs = globalThis.localStorage;
  try {
    globalThis.localStorage = {
      getItem: (k) => (k === 'ag-prism:trajRollup.v1' ? JSON.stringify({
        'conv-1': {
          cascadeId: 'conv-1',
          calls: 10,
          stepCount: 40,
          days: {
            '2026-11-29': {
              calls: 10, input: 1000, output: 500, cacheRead: 9000, cacheWrite: 0, total: 10500,
              models: {
                'Model A': { input: 800, output: 400, cacheRead: 8800, cacheWrite: 0, total: 10000, calls: 8 },
                'Model B': { input: 200, output: 100, cacheRead: 200, cacheWrite: 0, total: 500, calls: 2 },
              },
            },
          },
        },
      }) : null),
    };
    const tok = inkOutline.loadConversationTokens('conv-1');
    assert.ok(tok);
    assert.equal(tok.total, 10500);
    assert.equal(tok.calls, 10);
    assert.equal(Math.round(tok.hitPct), 90);
    assert.equal(tok.models.length, 2);
    assert.equal(tok.models[0].id, 'Model A');
  } finally {
    if (prevLs === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevLs;
  }

  const buckets = inkOutline.bucketGeneratorMetadataByTurn(
    [
      { stepIndices: [1], metadata: { case: 'chatModel', value: { model: 1532, usage: { inputTokens: 1000, outputTokens: 100, thinkingOutputTokens: 40, cacheReadTokens: 0, cacheWriteTokens: 0 } } } },
      { stepIndices: [3, 4], metadata: { case: 'chatModel', value: { model: 1401, usage: { inputTokens: 500, outputTokens: 200, cacheReadTokens: 4500, cacheWriteTokens: 0 } } } },
      { stepIndices: [5], metadata: { case: 'chatModel', value: { model: 1401, usage: { inputTokens: 200, outputTokens: 100, cacheReadTokens: 1800, cacheWriteTokens: 0 } } } },
    ],
    [{ startStepIndex: 0 }, { startStepIndex: 2 }],
    { '1532': 'Gemini 4 Neon (High)', '1401': 'Claude Opus 5.5 (Medium)' }
  );
  assert.equal(buckets.byTurn.get(1).total, 1100);
  assert.equal(buckets.byTurn.get(1).thinking, 40);
  assert.equal(buckets.byTurn.get(1).modelsList[0].id, 'Gemini 4 Neon (High)');
  assert.equal(buckets.byTurn.get(2).total, 7300);
  assert.equal(buckets.byTurn.get(2).calls, 2);
  assert.equal(buckets.byTurn.get(2).modelsList[0].id, 'Claude Opus 5.5 (Medium)');
  assert.equal(buckets.session.total, 8400);
});

test('Prism Ink Studio: 100% ASCII CSS, 0 :has(, 4 ink-wash pigments, zero-jump chart hide & tone slider', () => {
  const css = inkStudio.buildStudioCss();
  assert.equal(/[^\x00-\x7F]/.test(css), false, 'ink-studio CSS must be 100% ASCII');
  assert.equal(/:has\(/.test(css), false, 'ink-studio CSS must contain 0 :has() selectors');
  assert.ok(css.includes('--ag-ink-blue-h') && css.includes('--ag-ink-purp-h') && css.includes('--ag-ink-orng-h') && css.includes('--ag-ink-yell-h'));
  assert.ok(css.includes('.ag-cs-home-chart :is(.ag-cs-home-chart-plot,.ag-cs-home-chart-axis){display:none!important;}'));
  assert.ok(css.includes('left:50%;transform:translateX(-50%)'), 'tone pill CSS must default to top-center');
  assert.equal(css.includes('right:112px'), false, 'tone pill CSS must not hardcode right:112px over titlebar toolbar');
  assert.equal(inkStudio.setTone(120, null), 100);
  assert.equal(inkStudio.setTone(-5, null), 0);
  assert.equal(inkStudio.setTone(50, null), 50);
  assert.equal(inkStudio.getTone(), 50);

  // Smart titlebar centering avoids both breadcrumb and right toolbar (e.g. update button)
  const makeMockLayoutDoc = ({ barLeft, barRight, bcRight, tbLeft, vw = 1240 }) => {
    const bc = { getBoundingClientRect: () => ({ left: barLeft + 8, right: bcRight, top: 6, height: 28, width: bcRight - (barLeft + 8) }) };
    const bar = {
      getBoundingClientRect: () => ({ left: barLeft, right: barRight, top: 0, height: 40, width: barRight - barLeft }),
      querySelector: () => bc,
      children: [bc],
    };
    const tb = {
      parentElement: bar,
      getBoundingClientRect: () => ({ left: tbLeft, right: barRight, top: 6, height: 28, width: barRight - tbLeft }),
    };
    bar.children.push(tb);
    return { defaultView: { innerWidth: vw }, querySelector: (s) => (s.includes('pane-titlebar-toolbar') ? tb : null) };
  };
  const normalPos = inkStudio.computeToneCenter(makeMockLayoutDoc({ barLeft: 257, barRight: 1240, bcRight: 512, tbLeft: 1035 }), { offsetWidth: 94, offsetHeight: 26 });
  assert.equal(normalPos.left, 749);
  assert.equal(normalPos.top, 7);
  const tightPos = inkStudio.computeToneCenter(makeMockLayoutDoc({ barLeft: 257, barRight: 1100, bcRight: 680, tbLeft: 890 }), { offsetWidth: 94, offsetHeight: 26 });
  assert.ok(tightPos.left - 47 >= 692 && tightPos.left + 47 <= 878, `tight gap position ${tightPos.left} must clear breadcrumb and toolbar`);

  // Home page with empty flex-1 spacer stretching to toolbar (no breadcrumb) must center in main pane, never overlap update button
  const emptySpacer = { textContent: '', getBoundingClientRect: () => ({ left: 257, right: 1100, top: 6, height: 28, width: 843 }) };
  const homeBar = { getBoundingClientRect: () => ({ left: 257, right: 1240, top: 0, height: 40, width: 983 }), querySelector: () => null, children: [emptySpacer] };
  const homeTb = { parentElement: homeBar, getBoundingClientRect: () => ({ left: 1104, right: 1240, top: 6, height: 28, width: 136 }) };
  homeBar.children.push(homeTb);
  const homeSpacerPos = inkStudio.computeToneCenter({ defaultView: { innerWidth: 1240 }, querySelector: (s) => (s.includes('pane-titlebar-toolbar') ? homeTb : null) }, { offsetWidth: 94, offsetHeight: 26 });
  assert.equal(homeSpacerPos.left, 749, 'empty flex-1 spacer must not push Ink pill onto right update button');

  // Narrow right-corner bar wrapper on home must expand to .agy-home span and clear app-update-button
  const narrowBar = { getBoundingClientRect: () => ({ left: 1090, right: 1240, top: 0, height: 40, width: 150 }), querySelector: () => null, children: [] };
  const narrowTb = { parentElement: narrowBar, getBoundingClientRect: () => ({ left: 1196, right: 1240, top: 6, height: 28, width: 44 }) };
  narrowBar.children.push(narrowTb);
  const updateBtn = { getBoundingClientRect: () => ({ left: 1095, right: 1192, top: 8, height: 24, width: 97, bottom: 32 }) };
  const homePane = { getBoundingClientRect: () => ({ left: 257, right: 1240, top: 0, height: 800, width: 983 }) };
  const narrowDoc = {
    defaultView: { innerWidth: 1240 },
    querySelector: (s) => (s.includes('pane-titlebar-toolbar') ? narrowTb : s.includes('.agy-home') ? homePane : null),
    querySelectorAll: (s) => (s.includes('app-update-button') ? [narrowTb, updateBtn] : []),
  };
  const narrowPos = inkStudio.computeToneCenter(narrowDoc, { offsetWidth: 94, offsetHeight: 26 });
  assert.equal(narrowPos.left, 749, 'narrow right-corner bar must center in .agy-home span');
  assert.ok(narrowPos.left + 47 <= 1095 - 12, 'Ink pill must stay strictly left of app-update-button');

  assert.equal(inkStudio.computeToneCenter({ querySelector: () => null }, { offsetWidth: 94, offsetHeight: 26 }), null);
});

test('Prism Ink Rail (Scroll Axis + Cinnabar Seal): high-contrast capsule, vertical axis & active diamond seal', () => {
  const css = inkQuota.QUOTA_CSS;
  assert.equal(/[^\x00-\x7F]/.test(css), false, 'rail CSS must be 100% ASCII');
  assert.equal(/:has\(/.test(css), false, 'rail CSS must contain 0 :has() selectors');
  assert.ok(css.includes('[data-testid="conversation-navigator"] ol::before'), 'vertical scroll axis line missing');
  assert.ok(css.includes('.ag-cs-nav-outline-trigger{opacity:1!important'), 'outline trigger high-contrast rule missing');
  assert.ok(css.includes('span.bg-foreground{border-radius:2px!important;transform:rotate(45deg)!important'), 'cinnabar diamond seal rule missing');
});

test('Prism Ink compliance (P0/P1/P2): zero frontend LS reflection/polling, passive snapshot ingestion, disableCsrfProcessScan & configurable cooldown', async () => {
  const fs = await import('node:fs');
  const quotaSrc = fs.readFileSync(path.join(ROOT, 'src', 'runtime', 'ink-quota.js'), 'utf8');
  const outlineSrc = fs.readFileSync(path.join(ROOT, 'src', 'runtime', 'ink-outline.js'), 'utf8');

  // P0: ink-quota.js must not scan React Fiber LS, call retrieveUserQuotaSummary directly, or run setInterval
  assert.equal(quotaSrc.includes('findLsClient'), false, 'ink-quota.js must not contain findLsClient');
  assert.equal(quotaSrc.includes('__agPrismLsRef'), false, 'ink-quota.js must not touch __agPrismLsRef');
  assert.equal(quotaSrc.includes('retrieveUserQuotaSummary'), false, 'ink-quota.js must not call retrieveUserQuotaSummary directly');
  assert.equal(quotaSrc.includes('setInterval'), false, 'ink-quota.js must not run independent setInterval polling');

  // P0: normalized MetricsStore.snapshot() ingestion
  const snap = {
    quotaUpdatedAt: '2026-12-02T12:00:00.000Z',
    account: { email: 'Safe@Example.com', tier: 'Google AI Pro' },
    groups: [
      {
        id: 'gemini',
        name: 'Gemini Models',
        windows: {
          '5h': { available: true, remaining: 0.9, resetAt: '2026-12-02T17:00:00.000Z' },
          weekly: { available: true, id: 'gemini-weekly', remaining: 0.72, resetAt: '2026-12-08T00:00:00.000Z' },
        },
      },
      {
        id: 'claude',
        name: 'Claude / GPT',
        windows: {
          weekly: { available: true, id: '3p-weekly', remaining: 0.85, resetAt: '2026-12-08T00:00:00.000Z' },
        },
      },
    ],
  };
  const extracted = inkQuota.extractQuotaSampleFromSnapshot(snap);
  assert.equal(extracted.accountKey, 'safe@example.com');
  assert.equal(extracted.tier, 'Google AI Pro');
  assert.equal(extracted.pools.length, 2);
  assert.equal(extracted.pools[0].id, 'gemini');
  assert.equal(extracted.pools[0].remaining, 0.72);
  assert.equal(extracted.pools[0].fiveHourRem, 0.9);
  assert.equal(extracted.pools[1].id, 'claude_gpt');
  assert.equal(extracted.pools[1].remaining, 0.85);

  // P1: ink-outline.js must not scan React Fiber LS or call getUserStatus/getCascadeTrajectory directly
  assert.equal(outlineSrc.includes('findLsClient'), false, 'ink-outline.js must not contain findLsClient');
  assert.equal(outlineSrc.includes('__agPrismLsRef'), false, 'ink-outline.js must not touch __agPrismLsRef');
  assert.equal(outlineSrc.includes('getUserStatus'), false, 'ink-outline.js must not call getUserStatus directly');
  assert.equal(outlineSrc.includes('getCascadeTrajectory'), false, 'ink-outline.js must not call getCascadeTrajectory directly');
  assert.ok(outlineSrc.includes('__agPrismUsageBridge') && outlineSrc.includes('getTurnUsage'), 'ink-outline.js must route per-turn tokens through __agPrismUsageBridge.getTurnUsage');

  // P2: schema validation for telemetryDisableProcessScan and quotaRefreshCooldownSec
  assert.equal(cdp.DEFAULT_CONFIG.telemetryDisableProcessScan, true);
  assert.equal(cdp.validateConfigEntry('telemetryDisableProcessScan', true), true);
  assert.equal(cdp.validateConfigEntry('telemetryDisableProcessScan', false), true);
  assert.equal(cdp.DEFAULT_CONFIG.quotaRefreshCooldownSec, 60);
  assert.equal(cdp.validateConfigEntry('quotaRefreshCooldownSec', 120), true);
  assert.equal(cdp.validateConfigEntry('quotaRefreshCooldownSec', 30), false);
  assert.equal(cdp.validateConfigEntry('quotaRefreshCooldownSec', 900), false);

  // P2: AntigravityClient with disableCsrfProcessScan: true performs 0 process/log scans and uses renderer-proxy
  const { AntigravityClient } = await import('../vendor/pulse-dashboard/sidecars/panel/client.mjs');
  let procCalls = 0;
  let logCalls = 0;
  let probeCalls = 0;
  let clock = 500_000;
  const safeClient = new AntigravityClient({
    now: () => clock,
    disableCsrfProcessScan: true,
    quotaCooldownMs: 120_000,
    processes: async () => { procCalls += 1; return []; },
    readLog: async () => { logCalls += 1; return ''; },
    rendererRpc: async (method, body) => {
      if (method === 'Probe') { probeCalls += 1; return { available: true }; }
      if (method === 'RetrieveUserQuotaSummary') return { seq: clock, forceRefresh: body.forceRefresh };
      return {};
    },
  });
  const srv = await safeClient.discover(true);
  assert.equal(srv.mode, 'renderer-proxy');
  assert.equal(procCalls, 0, 'disableCsrfProcessScan must skip OS process scanning');
  assert.equal(logCalls, 0, 'disableCsrfProcessScan must skip log file scanning');
  assert.equal(probeCalls, 1);

  // P2: configurable 120s cooldown throttles at +90s and allows at +121s
  const q1 = await safeClient.call('RetrieveUserQuotaSummary', { forceRefresh: true });
  clock += 90_000;
  const q2 = await safeClient.call('RetrieveUserQuotaSummary', { forceRefresh: true });
  assert.deepEqual(q2, q1, '120s cooldown must still reuse cache at +90s');
  clock += 31_000;
  const q3 = await safeClient.call('RetrieveUserQuotaSummary', { forceRefresh: true });
  assert.notEqual(q3.seq, q1.seq, '120s cooldown must allow forceRefresh after +121s');
});
