<div align="center">

<img src="assets/logo.svg" width="88" height="88" alt="Obsidian Prism Ink Logo" />

# Obsidian Prism · 墨韵（Prism Ink）

**基于 Obsidian Prism 二次开发的东方水墨美学主题与增强套件（for Google Antigravity）**

玄墨暗卷 · 素宣亮卷 · 朱砂飞白笔触 · 全量提问大纲与逐轮 Token 拆解 · 官方账号每日额度趋势

[**简体中文**](./README.md) · [**English**](./README.en.md) · [**原版项目说明 (Upstream README)**](https://github.com/RMvdesi/obsidian-prism/blob/main/README.md) · [**更新日志**](./CHANGELOG.md)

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
  <img src="assets/screenshots/ink-hero-dark.jpg" width="100%" alt="Obsidian Prism 墨韵主题预览" />
</picture>

</div>

> **关于原版项目（Upstream）**
>
> 本仓库是基于 [**RMvdesi/obsidian-prism**](https://github.com/RMvdesi/obsidian-prism) 二次开发的 **「墨韵（Prism Ink）」水墨主题定制分支**。
> 原版 Obsidian Prism 的完整基础功能、架构设计、其他内置配色与详尽文档，请全部参阅原版文档：
> **[https://github.com/RMvdesi/obsidian-prism/blob/main/README.md](https://github.com/RMvdesi/obsidian-prism/blob/main/README.md)**

> **非官方社区项目与商标免责声明 (Non-Affiliation Disclaimer)**
>
> **Obsidian Prism is an independent open-source project and is not affiliated with or endorsed by Google LLC.**
> 本项目为独立的开源社区工程，与 Google LLC 无任何隶属、赞助或官方背书关系；文中提及的 “Antigravity” 与 “Google” 仅作兼容性说明用途。

---

## 本二开版本核心特性（墨韵 · Prism Ink）

### 1. 玄墨暗卷 & 素宣亮卷（0%–100% 墨韵可调）

- **双态静态水墨画卷**：新增 `palette: "ink"` 主题，内置玄墨朱砂暗卷（`assets/ink-bg-dark.jpg`）与烟波素宣亮卷（`assets/ink-bg-light.jpg`），中轴加入护眼留白雾层，保证长文与代码的高可读性。
- **0%–100% 墨韵滑块**：顶栏右上角常驻 `墨韵` 快捷胶囊，可实时无级调节暗墨到素宣的画面明度，自动同步所有气泡、边框、浮窗与文字对比度。
- **克制水墨交互细节**：全局清除赛博霓虹配色，收束为纯水墨五色调板（玄墨、淡墨、宣纸、烟灰、朱砂）；支持轻柔的点击落墨涟漪效果。

| 暗卷（玄墨朱砂） | 亮卷（烟波素宣） |
| :---: | :---: |
| <img src="assets/screenshots/ink-hero-dark.jpg" width="100%" alt="墨韵暗卷" /> | <img src="assets/screenshots/ink-hero-light.jpg" width="100%" alt="墨韵素宣亮卷" /> |

### 2. 干笔「飞白」文件变更扫光

- 替换默认彩色扫光，文件变更卡片（`changed-files-card-header`）采用纯矢量 SVG 干笔飞白墨痕（`INK_BRUSH_URI`），悬停/更新时自左向右轻描收笔，暗卷与素宣双模式自适应墨色。

<p align="center">
  <img src="assets/screenshots/ink-feibai-dark.jpg" width="76%" alt="干笔飞白墨迹扫光效果" />
</p>

### 3. 全量提问大纲 + 逐轮 Token 拆解

- **全会话加载与实时搜索**：通过官方虚拟列表分批拉取会话全部提问（`#1..#N`），支持关键字实时过滤、回车直达首条匹配，以及点击任意条目调用原生导航精准滚动跳转。
- **逐轮 Token 精细统计**：自动将轨迹元数据按轮次归桶，每条提问直接显示本轮 Token 消耗与调用次数；底部面板支持**悬停预览 + 点击锁定 + `本条 / 整会话` 切换**，清晰展示输入、输出、思考、缓存读取/命中率及分模型占比。

<p align="center">
  <img src="assets/screenshots/ink-outline-dark.jpg" width="46%" alt="全量提问大纲与逐轮 Token 拆解" />
</p>

### 4. 官方账号每日额度趋势（无需 iCloud）

- **纯官方本地接口**：通过 Antigravity 本地 Language Server 只读调用 `retrieveUserQuotaSummary` 与 `getUserStatus`，识别当前登录账号与实时周额度余量。
- **每日增量本地账本**：在 `localStorage` 按账号持久化记录每日周额度增量消耗（60 天留存、自动识别重置周期），在 Home Studio 面板直接绘制 **7 日 / 14 日**堆叠柱状图（Gemini / Claude & GPT 分色统计与悬停详情），无需任何第三方同步服务。

### 5. 合规与安全说明

- **零第三方反代**：纯本地 CDP/UI 主题渲染与官方本地只读查询，不劫持或转发任何账号 Token。
- **零额度放大**：不发起任何额外的 LLM 推理请求，不会造成 Antigravity 官方额度额外消耗。

---

## 快速安装与热更新

> 详细安装原理、多端说明与常见问题请参阅 [原版 README](https://github.com/RMvdesi/obsidian-prism/blob/main/README.md)。

### 从源码安装到 Antigravity 插件目录（推荐）

```bash
git clone https://github.com/rycan-top/obsidian-prism-v2-can.git
cd obsidian-prism-v2-can

# 安装 / 同步到 ~/.gemini/config/plugins/obsidian-prism 并热生效
npm run install:plugin

# 检查插件与守护进程状态
node tools/install-plugin.cjs --status
```

> **AI 代装 / 开发注意**：请始终使用 `npm run install:plugin` 完成同步与热更新，**严禁仅执行 `npm run inject`**（后者仅为临时一次性注入，重启后不持久）。若启用了思考翻译遇到连接问题，可在卡片顶部点击「一键诊断」排查；详细说明见 [原版 README](https://github.com/RMvdesi/obsidian-prism/blob/main/README.md)。

### 启用「墨韵」主题

1. 在 Antigravity 打开 **设置 → 外观**（或在配置中将 `palette` 设为 `"ink"`）。
2. 在窗口右上角点击 **墨韵** 胶囊即可切换暗卷 / 素宣明度；在会话左侧点击大纲图标即可展开全量提问导航与逐轮 Token 统计。

### 运行质量门禁与测试

```bash
# 运行墨韵主题单元测试
node --test test/ink-theme.test.mjs

# 运行完整仓库安全与大小门禁
npm run test:gates
```

---

## 模块结构（二开新增）

所有墨韵定制逻辑收敛于独立通道（Channel 17 `inkTheme`），严格遵循 [AGENTS.md](./AGENTS.md) 的零 `innerHTML`、零宿主机改动与体积上限约束：

- `src/runtime/ink-theme.js`：玄墨/素宣 Token、水墨画卷背景、干笔飞白扫光、落墨涟漪与通道装配
- `src/runtime/ink-studio.js`：墨韵明度滑块、Home Studio 水墨重绘、日期堆叠统计与防赛博样式覆盖
- `src/runtime/ink-outline.js`：全量提问大纲、关键字检索、原生精准跳转与逐轮 Token 拆解
- `src/runtime/ink-quota.js`：官方账号每日周额度增量采集与 7d/14d 趋势图
- `test/ink-theme.test.mjs`：墨韵主题与新增模块的回归测试

---

## 开源协议与致谢

本项目沿用原版 [**GNU General Public License v3.0 (GPL-3.0-only)**](./LICENSE) 开源协议，完整声明见 [NOTICE](./NOTICE) 与 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。

- **上游基础项目**：[RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism/blob/main/README.md)

<details>
<summary>展开查看原版继承的上游开源项目致谢（Upstream Credits）</summary>

原版 Obsidian Prism 及本分支继承并致谢以下开源项目（完整许可证文本见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) 与 [NOTICE](./NOTICE)）：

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
