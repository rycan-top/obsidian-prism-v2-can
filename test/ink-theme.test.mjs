import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const cdp = require(path.join(ROOT, 'cdp.js'));
const inkTheme = require(path.join(ROOT, 'src', 'runtime', 'ink-theme.js'));
const inkStudio = require(path.join(ROOT, 'src', 'runtime', 'ink-studio.js'));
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
  assert.ok(Buffer.byteLength(expr, 'utf8') <= ch.budgetBytes);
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
