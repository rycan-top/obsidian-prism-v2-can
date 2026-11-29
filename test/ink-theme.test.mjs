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
  assert.ok(Buffer.byteLength(expr, 'utf8') <= ch.budgetBytes);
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
  assert.equal(inkStudio.setTone(120, null), 100);
  assert.equal(inkStudio.setTone(-5, null), 0);
  assert.equal(inkStudio.setTone(50, null), 50);
  assert.equal(inkStudio.getTone(), 50);
});
