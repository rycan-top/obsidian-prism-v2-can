<div align="center">

<img src="assets/logo.svg" width="88" height="88" alt="Obsidian Prism Ink Logo" />

# Obsidian Prism · Ink (`墨韵`)

**A Chinese Ink-Wash Fork & Enhancement Suite for Google Antigravity, built on Obsidian Prism**

Obsidian Ink Scroll · Raw Xuan Paper Light Mode · Dry-Brush Sweep · Full Turn Outline & Per-Turn Token Breakdown · Official Daily Account Quota Tracker

[**简体中文**](./README.md) · [**English**](./README.en.md) · [**Upstream README**](https://github.com/RMvdesi/obsidian-prism/blob/main/README.md) · [**CHANGELOG**](./CHANGELOG.md)

<p>
  <img src="https://img.shields.io/badge/Theme-Prism%20Ink%20%E5%A2%A8%E9%9F%B5-18181b?style=flat-square" alt="Theme: Prism Ink" />
  <img src="https://img.shields.io/badge/Base-Obsidian%20Prism%201.0.8--beta.5-3186ff?style=flat-square" alt="Base Version 1.0.8-beta.5" />
  <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows-1e293b?style=flat-square" alt="Platform" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-b91c1c?style=flat-square" alt="License: GPL-3.0" /></a>
  <a href="./NOTICE"><img src="https://img.shields.io/badge/Attribution-Required%20(NOTICE)-8b5cf6?style=flat-square" alt="Attribution Required" /></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/ink-hero-dark.jpg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/screenshots/ink-hero-light.jpg" />
  <img src="assets/screenshots/ink-hero-dark.jpg" width="100%" alt="Obsidian Prism Ink Theme Preview" />
</picture>

</div>

> **About Upstream**
>
> This repository is a customized **Prism Ink (`墨韵`)** fork of [**RMvdesi/obsidian-prism**](https://github.com/RMvdesi/obsidian-prism).
> For all original Obsidian Prism features, built-in palettes, architecture overview, and full documentation, please refer to the upstream README:
> **[https://github.com/RMvdesi/obsidian-prism/blob/main/README.md](https://github.com/RMvdesi/obsidian-prism/blob/main/README.md)**

> **Non-Affiliation Disclaimer**
>
> **Obsidian Prism is an independent open-source project and is not affiliated with or endorsed by Google LLC.**
> Mentions of "Antigravity" and "Google" are strictly for compatibility identification.

---

## What's New in This Fork (`Prism Ink`)

### 1. Dual Ink-Wash Scrolls (`墨韵` Dark & `素宣` Light) with 0%–100% Tone Slider

- **Custom Ink-Wash Artwork**: Adds `palette: "ink"` featuring dark obsidian crimson-ribbon artwork (`assets/ink-bg-dark.jpg`) and warm misty Xuan-paper artwork (`assets/ink-bg-light.jpg`) with a center reading veil for crisp contrast.
- **Continuous Tone Control**: A top-bar `墨韵` pill lets you smoothly tune luminance from `0%` (deep obsidian ink) to `100%` (warm Xuan paper) while keeping all cards, borders, tooltips, and typography legible.
- **Restrained 5-Color Ink Palette**: Replaces neon/cyberpunk accents across the UI with obsidian, charcoal ink, Xuan ivory, mist grey, and cinnabar red, paired with subtle ink-bloom click ripples.

| Dark Scroll (Obsidian Crimson) | Light Scroll (Misty Xuan Paper) |
| :---: | :---: |
| <img src="assets/screenshots/ink-hero-dark.jpg" width="100%" alt="Prism Ink Dark Scroll" /> | <img src="assets/screenshots/ink-hero-light.jpg" width="100%" alt="Prism Ink Light Scroll" /> |

### 2. Dry-Brush Calligraphy Sweep (`飞白`)

- Replaces the rainbow caustic sweep on changed-files cards (`changed-files-card-header`) with a crisp monochrome SVG dry-brush stroke (`INK_BRUSH_URI`) animated left-to-right in both dark and Xuan-paper modes.

<p align="center">
  <img src="assets/screenshots/ink-feibai-dark.jpg" width="76%" alt="Dry-Brush Calligraphy Sweep" />
</p>

### 3. Full Scrollable Outline & Per-Turn Token Breakdown

- **All Turns Loaded & Searchable**: Fetches all conversation turns (`#1..#N`) in batches with instant search filtering and native click-to-jump navigation across both mounted and virtualized turns.
- **Per-Turn Token Attribution**: Buckets trajectory generator metadata into each turn so every row shows its exact token usage and call count; the footer panel supports hover preview, click lock, and a per-turn vs. whole-session toggle with input/output/thinking/cache-hit and per-model breakdowns.

<p align="center">
  <img src="assets/screenshots/ink-outline-dark.jpg" width="46%" alt="Full Outline and Per-Turn Token Breakdown" />
</p>

### 4. Official Daily Account Quota Tracker (No iCloud Required)

- **Official Local Read-Only RPCs**: Queries Antigravity's local Language Server (`retrieveUserQuotaSummary` & `getUserStatus`) to display the active signed-in account and live weekly quota remaining.
- **Daily Delta Ledger**: Persists per-account daily weekly-quota deltas in `localStorage` (60-day retention, cycle-reset aware) and renders a compact 7d / 14d stacked bar chart (Gemini vs. Claude/GPT) directly inside Home Studio.

### 5. Compliance & Quota Safety

- **Zero Reverse Proxy**: Pure local UI styling and read-only local telemetry; never intercepts or relays account credentials.
- **Zero Extra Token Spend**: Makes no additional LLM generation calls and never amplifies official Antigravity quota consumption.

---

## Installation & Sync

> For full cross-platform installation details and original plugin guides, see the [Upstream README](https://github.com/RMvdesi/obsidian-prism/blob/main/README.md).

```bash
git clone https://github.com/rycan-top/obsidian-prism-v2-can.git
cd obsidian-prism-v2-can

# Install / hot-sync into ~/.gemini/config/plugins/obsidian-prism
npm run install:plugin

# Verify plugin & daemon status
node tools/install-plugin.cjs --status
```

> **Note for AI-Assisted Installs**: Always use `npm run install:plugin` for persistent plugin sync. Do NOT use `npm run inject` as a substitute for full installation. For thought-translation troubleshooting, use the card header's **1-Click Diagnose** button or check the [Upstream README](https://github.com/RMvdesi/obsidian-prism/blob/main/README.md).

### Verification & Gates

```bash
node --test test/ink-theme.test.mjs
npm run test:gates
```

---

## Added Modules (Channel 17 `inkTheme`)

- `src/runtime/ink-theme.js` — Ink/Xuan tokens, ink-wash scroll backgrounds, dry-brush sweep, ink-bloom canvas, and channel orchestration
- `src/runtime/ink-studio.js` — `墨韵` 0%–100% tone slider, Home Studio ink styling, and anti-cyberpunk overrides
- `src/runtime/ink-outline.js` — Full turn outline, search filter, native jump-to-turn, and per-turn token breakdown
- `src/runtime/ink-quota.js` — Official account daily weekly-quota delta ledger and 7d/14d stacked chart
- `test/ink-theme.test.mjs` — Unit tests for Prism Ink modules

---

## License & Upstream Credits

Licensed under [**GNU General Public License v3.0 (GPL-3.0-only)**](./LICENSE). See [NOTICE](./NOTICE) and [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for complete attribution.

- **Upstream Base Project**: [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism/blob/main/README.md)

<details>
<summary>Inherited Upstream Open-Source Credits</summary>

Full license notices are preserved in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) and [NOTICE](./NOTICE):

- [0DNANCY/agy-claude-style](https://github.com/0DNANCY/agy-claude-style)
- [ATtacK030130/antigrative-dashboard](https://github.com/ATtacK030130/antigrative-dashboard)
- [LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider](https://github.com/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider)
- [yiheng8023/antigravity-chinese](https://github.com/yiheng8023/antigravity-chinese)
- [Nwflower/dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)
- [Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)
- [mobius/dsh-performance-slider](https://github.com/mobius/dsh-performance-slider)
- [claudenoshujin/claude-web](https://github.com/claudenoshujin/claude-web)
- [wp3171216237/dsh-TUI](https://github.com/wp3171216237/dsh-TUI)

</details>
