(() => {
  'use strict';

  /* =========================================================================
   * 柏宝绘相册（ST-BaiBai-Album）深度交互改版皮肤：醉花阴 · 宣纸画谱
   * 灵感源自 SillyTavern「醉花阴」主题（宣纸、淡墨、朱砂印、直棱双线、单字古风交互）
   * 兼容：ST-BaiBai-Album-Skins 仓库自动注入 / 酒馆助手单文件直跑
   * ========================================================================= */

  const _host = (typeof host !== 'undefined' && host)
    ? host
    : ((window.parent && window.parent !== window) ? window.parent : window);
  const _doc = (typeof doc !== 'undefined' && doc) ? doc : _host.document;
  const _album = (typeof album !== 'undefined' && album) ? album : _host.STBaiBaiAlbum;

  const SKIN_ID = 'zuihuayin';
  const SKIN_NAME = '醉花阴 · 宣纸画谱';
  const SKIN_HINT = '宣纸朱砂线装画谱，支持册页、长卷、碑帖、印谱四重装裱与玉圭浮岛导航';
  const CLEANUP_KEY = Symbol.for(`bba-skin-cleanup:${SKIN_ID}`);
  const STORAGE_KEY = 'bba-skin-zuihuayin-prefs-v1';

  // 幂等热重载清理
  if (typeof _host[CLEANUP_KEY] === 'function') {
    try { _host[CLEANUP_KEY](); } catch (_) {}
  }

  const disposers = [];
  _host[CLEANUP_KEY] = () => {
    while (disposers.length) {
      try { disposers.pop()(); } catch (_) {}
    }
    delete _host[CLEANUP_KEY];
  };

  // 古典题跋句（源自醉花阴意境，点击卷首题跋可切换）
  const EPIGRAPHS = [
    '何处不禁愁，雨滴花腮，和泪胭脂落',
    '西去玉堂深，魄冷魂清，独引金莲烛',
    '东篱把酒黄昏后，有暗香盈袖',
    '薄雾浓云愁永昼，瑞脑消金兽',
    '莫道不销魂，帘卷西风，人比黄花瘦'
  ];

  // 版式与纸韵选项
  const LAYOUTS = [
    { id: 'album',   char: '册', label: '册页', desc: '绫边装裱' },
    { id: 'scroll',  char: '卷', label: '长卷', desc: '横向手卷' },
    { id: 'rubbing', char: '帖', label: '碑帖', desc: '单栏赏画' },
    { id: 'grid',    char: '印', label: '印谱', desc: '密格图录' }
  ];

  const TONES = [
    { id: 'plain', label: '素宣' },
    { id: 'aged',  label: '古绢' },
    { id: 'ink',   label: '水墨' }
  ];

  // 内联单色 SVG 纹理与装饰（零外链依赖、极速渲染）
  const SVG_PAPER_GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.045'/%3E%3C/svg%3E\")";
  const SVG_SPINE_STITCH = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='120' viewBox='0 0 14 120'%3E%3Cline x1='11' y1='0' x2='11' y2='120' stroke='%23332c28' stroke-opacity='0.22' stroke-width='1'/%3E%3Cline x1='0' y1='30' x2='11' y2='30' stroke='%238b3a2a' stroke-opacity='0.48' stroke-width='1.1'/%3E%3Cline x1='0' y1='90' x2='11' y2='90' stroke='%238b3a2a' stroke-opacity='0.48' stroke-width='1.1'/%3E%3Ccircle cx='11' cy='30' r='1.6' fill='%238b3a2a' fill-opacity='0.55'/%3E%3Ccircle cx='11' cy='90' r='1.6' fill='%238b3a2a' fill-opacity='0.55'/%3E%3C/svg%3E\")";
  const SVG_SPINE_STITCH_DARK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='120' viewBox='0 0 14 120'%3E%3Cline x1='11' y1='0' x2='11' y2='120' stroke='%23e8e0d2' stroke-opacity='0.18' stroke-width='1'/%3E%3Cline x1='0' y1='30' x2='11' y2='30' stroke='%23c45843' stroke-opacity='0.52' stroke-width='1.1'/%3E%3Cline x1='0' y1='90' x2='11' y2='90' stroke='%23c45843' stroke-opacity='0.52' stroke-width='1.1'/%3E%3Ccircle cx='11' cy='30' r='1.6' fill='%23c45843' fill-opacity='0.6'/%3E%3Ccircle cx='11' cy='90' r='1.6' fill='%23c45843' fill-opacity='0.6'/%3E%3C/svg%3E\")";
  const SVG_CORNER_FRET = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'%3E%3Cpath d='M1 21V1h20M5 17V5h12' fill='none' stroke='%238b3a2a' stroke-opacity='0.55' stroke-width='1.2'/%3E%3C/svg%3E\")";
  const SVG_DIVIDER = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='16' viewBox='0 0 240 16'%3E%3Cline x1='0' y1='8' x2='106' y2='8' stroke='%23332c28' stroke-opacity='0.25' stroke-width='1'/%3E%3Cpath d='M120 2l6 6-6 6-6-6z' fill='none' stroke='%238b3a2a' stroke-opacity='0.75' stroke-width='1.1'/%3E%3Ccircle cx='120' cy='8' r='1.8' fill='%238b3a2a' fill-opacity='0.8'/%3E%3Cline x1='134' y1='8' x2='240' y2='8' stroke='%23332c28' stroke-opacity='0.25' stroke-width='1'/%3E%3C/svg%3E\")";

  const css = `
@font-face {
  font-family: "青云直上肌理楷书";
  src: url("https://cdn.jsdelivr.net/gh/rainyyy0624-spec/sillytavern-assets@main/青云直上肌理楷书.woff2") format("woff2");
  font-display: swap;
}
@font-face {
  font-family: "汇文明朝体";
  src: url("https://cdn.jsdelivr.net/gh/rainyyy0624-spec/sillytavern-assets@main/汇文明朝体.woff2") format("woff2");
  font-display: swap;
}

/* ==========================================================================
   1. 根节点基础变量与结构（直棱宣纸、线装画谱）
   ========================================================================== */
.bba-root[data-skin="${SKIN_ID}"] {
  --bba-radius-panel: 0px;
  --bba-radius-card: 0px;
  --bba-radius-btn: 0px;
  --bba-gap: 14px;
  --bba-tile-min: 152px;
  --bba-hero-h: 220px;
  --bba-blur: 0px;
  --bba-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --bba-font: "青云直上肌理楷书", "汇文明朝体", "Songti SC", "STSong", "Noto Serif SC", Georgia, serif;
  --bba-serif: "汇文明朝体", "青云直上肌理楷书", "Songti SC", "Noto Serif SC", serif;

  --zhy-seal: #8b3a2a;
  --zhy-seal-rgb: 139, 58, 42;
  --zhy-celadon: #738b78;
  --zhy-paper-edge: rgba(245, 240, 232, 0.92);
  --zhy-hairline: rgba(51, 44, 40, 0.36);
  --zhy-hairline-soft: rgba(51, 44, 40, 0.16);
  --zhy-card-bg: rgba(250, 247, 240, 0.96);
  --zhy-card-shadow: 0 2px 8px rgba(51, 44, 40, 0.14);
  --zhy-spine-bg: ${SVG_SPINE_STITCH};

  font-family: var(--bba-font) !important;
  letter-spacing: 0.4px;
}

/* 昼 · 宣纸微醺 */
.bba-root[data-skin="${SKIN_ID}"][data-mode="light"] {
  --bba-ink-rgb: 51, 44, 40;
  --bba-text: #594b3e;
  --bba-text-strong: #2e2621;
  --bba-dim: rgba(51, 44, 40, 0.56);

  --bba-panel-bg: rgba(246, 241, 231, 0.97);
  --bba-panel-solid: #f6f1e7;
  --bba-panel-border: rgba(51, 44, 40, 0.38);
  --bba-scrim: rgba(34, 28, 24, 0.52);
  --bba-bar-bg: rgba(250, 247, 240, 0.96);
  --bba-toast-bg: rgba(250, 247, 240, 0.98);
  --bba-strong-bg: #8b3a2a;
  --bba-strong-text: #faf7f0;

  --bba-accent: #8b3a2a;
  --bba-accent-rgb: 139, 58, 42;
  --bba-accent-soft: rgba(139, 58, 42, 0.11);
  --bba-accent-line: rgba(139, 58, 42, 0.45);

  --bba-lb-bg: rgba(24, 20, 18, 0.95);
  --bba-lb-panel: rgba(250, 247, 240, 0.96);
  --bba-lb-ink-rgb: 51, 44, 40;
  --bba-lb-text: #332c28;
}

/* 夜 · 孤灯残墨 */
.bba-root[data-skin="${SKIN_ID}"][data-mode="dark"] {
  --bba-ink-rgb: 232, 224, 210;
  --bba-text: #d6cbb8;
  --bba-text-strong: #f5efe4;
  --bba-dim: rgba(232, 224, 210, 0.56);

  --bba-panel-bg: rgba(24, 21, 19, 0.97);
  --bba-panel-solid: #181513;
  --bba-panel-border: rgba(232, 224, 210, 0.24);
  --bba-scrim: rgba(8, 7, 6, 0.72);
  --bba-bar-bg: rgba(32, 28, 25, 0.96);
  --bba-toast-bg: rgba(36, 31, 27, 0.98);
  --bba-strong-bg: #c45843;
  --bba-strong-text: #faf7f0;

  --bba-accent: #c45843;
  --bba-accent-rgb: 196, 88, 67;
  --bba-accent-soft: rgba(196, 88, 67, 0.18);
  --bba-accent-line: rgba(196, 88, 67, 0.55);

  --bba-lb-bg: rgba(12, 10, 9, 0.97);
  --bba-lb-panel: rgba(32, 28, 25, 0.96);
  --bba-lb-ink-rgb: 232, 224, 210;
  --bba-lb-text: #ede5d8;

  --zhy-seal: #c45843;
  --zhy-seal-rgb: 196, 88, 67;
  --zhy-paper-edge: rgba(232, 224, 210, 0.14);
  --zhy-hairline: rgba(232, 224, 210, 0.24);
  --zhy-hairline-soft: rgba(232, 224, 210, 0.12);
  --zhy-card-bg: rgba(34, 30, 27, 0.96);
  --zhy-card-shadow: 0 3px 12px rgba(0, 0, 0, 0.42);
  --zhy-spine-bg: ${SVG_SPINE_STITCH_DARK};
}

/* ==========================================================================
   2. 主面板：线装书脊 + 宣纸水墨底纹
   ========================================================================== */
.bba-root[data-skin="${SKIN_ID}"] .bba-panel {
  position: relative !important;
  border-radius: 0 !important;
  border: 1px solid var(--zhy-hairline) !important;
  outline: 1px solid var(--zhy-paper-edge) !important;
  outline-offset: -4px !important;
  background-color: var(--bba-panel-bg) !important;
  background-image:
    ${SVG_PAPER_GRAIN},
    radial-gradient(ellipse at 88% 8%, rgba(var(--zhy-seal-rgb), 0.06), transparent 44%),
    radial-gradient(ellipse at 12% 92%, rgba(var(--bba-ink-rgb), 0.05), transparent 48%) !important;
  box-shadow: 0 12px 38px rgba(0, 0, 0, 0.28) !important;
  overflow: hidden !important;
}

/* 左侧线装书脊装订线（绝不阻挡点击） */
.bba-root[data-skin="${SKIN_ID}"] .bba-panel::before {
  content: "" !important;
  position: absolute !important;
  top: 0 !important;
  bottom: 0 !important;
  left: 0 !important;
  width: 14px !important;
  background-image: var(--zhy-spine-bg) !important;
  background-repeat: repeat-y !important;
  background-position: left top !important;
  pointer-events: none !important;
  z-index: 6 !important;
}

/* 顶部栏：雕版题头 */
.bba-root[data-skin="${SKIN_ID}"] .bba-head {
  background: var(--bba-bar-bg) !important;
  border-bottom: 1px solid var(--zhy-hairline) !important;
  box-shadow: 0 2px 0 var(--zhy-paper-edge), 0 4px 10px rgba(var(--bba-ink-rgb), 0.07) !important;
  padding-left: 22px !important;
  border-radius: 0 !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-head button,
.bba-root[data-skin="${SKIN_ID}"] .bba-filterbar button,
.bba-root[data-skin="${SKIN_ID}"] .bba-filterbar input,
.bba-root[data-skin="${SKIN_ID}"] .bba-filterbar select {
  border-radius: 0 !important;
  font-family: var(--bba-serif) !important;
  border: 1px solid var(--zhy-hairline) !important;
  background: var(--zhy-card-bg) !important;
  color: var(--bba-text-strong) !important;
  transition: transform 0.2s var(--bba-ease), border-color 0.2s ease, background-color 0.2s ease !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-head button:active,
.bba-root[data-skin="${SKIN_ID}"] .bba-filterbar button:active {
  transform: translateY(1px) scale(0.95) !important;
}

/* 滚动区：隐藏滚动条、避开左侧线装线与底部玉圭浮岛 */
.bba-root[data-skin="${SKIN_ID}"] .bba-scroll {
  padding-left: 22px !important;
  padding-right: 16px !important;
  padding-bottom: 88px !important;
  scrollbar-width: none !important;
  -webkit-overflow-scrolling: touch !important;
}
.bba-root[data-skin="${SKIN_ID}"] .bba-scroll::-webkit-scrollbar {
  display: none !important;
}

/* ==========================================================================
   3. 注入组件：卷首题跋牌（.zhy-masthead）
   ========================================================================== */
.bba-root[data-skin="${SKIN_ID}"] .zhy-masthead {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 8px 0 16px 0;
  padding: 14px 16px 12px 18px;
  background: var(--zhy-card-bg);
  border: 1px solid var(--zhy-hairline);
  outline: 1px solid var(--zhy-paper-edge);
  outline-offset: -4px;
  box-shadow: var(--zhy-card-shadow);
  contain: layout style;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-masthead::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--zhy-seal);
  pointer-events: none;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-mast-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-mast-left {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-mast-kicker {
  font-family: var(--bba-serif);
  font-size: 11px;
  letter-spacing: 3px;
  color: var(--zhy-seal);
  text-transform: uppercase;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-epigraph {
  margin: 0;
  padding: 2px 0;
  font-family: var(--bba-font);
  font-size: 15px;
  line-height: 1.65;
  letter-spacing: 1.4px;
  color: var(--bba-text-strong);
  cursor: pointer;
  user-select: none;
  transition: opacity 0.25s ease;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-epigraph.is-fading {
  opacity: 0.15;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-stats-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  font-family: var(--bba-serif);
  font-size: 11px;
  color: var(--bba-dim);
  letter-spacing: 1px;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-stat-item::before {
  content: "❖";
  margin-right: 4px;
  color: var(--zhy-seal);
  opacity: 0.82;
}

/* 右上角朱砂竖排方印 */
.bba-root[data-skin="${SKIN_ID}"] .zhy-seal-stamp {
  flex: 0 0 auto;
  writing-mode: vertical-rl;
  text-orientation: upright;
  padding: 5px 4px;
  font-family: var(--bba-serif);
  font-size: 13px;
  line-height: 1.15;
  letter-spacing: 2px;
  color: var(--zhy-seal);
  border: 1.5px solid var(--zhy-seal);
  outline: 1px solid rgba(var(--zhy-seal-rgb), 0.32);
  outline-offset: -3px;
  background: rgba(var(--zhy-seal-rgb), 0.06);
  user-select: none;
  cursor: pointer;
  transition: transform 0.2s var(--bba-ease), background-color 0.2s ease;
}
.bba-root[data-skin="${SKIN_ID}"] .zhy-seal-stamp:active {
  transform: scale(0.92);
}

/* 四重版式切换条 + 纸韵切换 */
.bba-root[data-skin="${SKIN_ID}"] .zhy-controls-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--zhy-hairline-soft);
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-seg-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-seg-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 9px;
  min-height: 28px;
  background: transparent;
  border: 1px solid var(--zhy-hairline-soft);
  border-radius: 0;
  color: var(--bba-text);
  font-family: var(--bba-serif);
  font-size: 11.5px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.16s var(--bba-ease);
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-seg-btn:active {
  transform: scale(0.94);
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-seg-btn.is-active {
  background: var(--zhy-seal);
  border-color: var(--zhy-seal);
  color: #faf7f0;
  box-shadow: inset 0 0 0 1px rgba(250, 247, 240, 0.35);
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-seg-char {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  font-size: 10px;
  border: 1px solid currentColor;
  opacity: 0.85;
}

/* ==========================================================================
   4. 头条展框、角色条与筛选栏重构
   ========================================================================== */
.bba-root[data-skin="${SKIN_ID}"] .bba-hero {
  position: relative !important;
  border-radius: 0 !important;
  border: 1px solid var(--zhy-hairline) !important;
  outline: 1px solid var(--zhy-paper-edge) !important;
  outline-offset: -5px !important;
  box-shadow: var(--zhy-card-shadow) !important;
  padding: 8px !important;
  background: var(--zhy-card-bg) !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-hero::after {
  content: "卷首特展" !important;
  position: absolute !important;
  top: 14px !important;
  right: 14px !important;
  writing-mode: vertical-rl !important;
  padding: 5px 4px !important;
  font-family: var(--bba-serif) !important;
  font-size: 10px !important;
  letter-spacing: 2px !important;
  color: #faf7f0 !important;
  background: rgba(var(--zhy-seal-rgb), 0.88) !important;
  border: 1px solid rgba(250, 247, 240, 0.72) !important;
  pointer-events: none !important;
  z-index: 4 !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-rail {
  gap: 10px !important;
  padding: 6px 2px 10px 2px !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-rail > * {
  border-radius: 0 !important;
  border: 1px solid var(--zhy-hairline) !important;
  background: var(--zhy-card-bg) !important;
  box-shadow: 0 2px 6px rgba(var(--bba-ink-rgb), 0.1) !important;
  transition: transform 0.25s var(--bba-ease), border-color 0.2s ease !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-rail > *.is-active,
.bba-root[data-skin="${SKIN_ID}"] .bba-rail > *[aria-selected="true"],
.bba-root[data-skin="${SKIN_ID}"] .bba-rail > *[aria-pressed="true"] {
  border-color: var(--zhy-seal) !important;
  outline: 1px solid var(--zhy-seal) !important;
  outline-offset: -3px !important;
  transform: translateY(-2px) !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-filterbar {
  background: var(--zhy-card-bg) !important;
  border: 1px solid var(--zhy-hairline) !important;
  outline: 1px solid var(--zhy-paper-edge) !important;
  outline-offset: -3px !important;
  border-radius: 0 !important;
  padding: 8px 10px !important;
  box-shadow: var(--zhy-card-shadow) !important;
}

/* ==========================================================================
   5. 分节卷目与画作装裱（四重版式核心）
   ========================================================================== */
.bba-root[data-skin="${SKIN_ID}"] .bba-section {
  position: relative !important;
  margin-bottom: 20px !important;
  padding: 14px 12px 16px 12px !important;
  background: var(--zhy-card-bg) !important;
  border: 1px solid var(--zhy-hairline) !important;
  outline: 1px solid var(--zhy-paper-edge) !important;
  outline-offset: -4px !important;
  border-radius: 0 !important;
  box-shadow: var(--zhy-card-shadow) !important;
  counter-reset: zhy-tile;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-section-head {
  position: relative !important;
  padding: 4px 0 12px 12px !important;
  margin-bottom: 12px !important;
  border-bottom: none !important;
  font-family: var(--bba-serif) !important;
  letter-spacing: 2px !important;
  color: var(--bba-text-strong) !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-section-head::before {
  content: "" !important;
  position: absolute !important;
  left: 0 !important;
  top: 4px !important;
  bottom: 14px !important;
  width: 3px !important;
  background: var(--zhy-seal) !important;
  pointer-events: none !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-section-head::after {
  content: "" !important;
  position: absolute !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  height: 12px !important;
  background: ${SVG_DIVIDER} center / 100% 100% no-repeat !important;
  pointer-events: none !important;
}

/* 通用画作卡片（.bba-tile）装裱 */
.bba-root[data-skin="${SKIN_ID}"] .bba-tile {
  position: relative !important;
  counter-increment: zhy-tile;
  border-radius: 0 !important;
  background: var(--bba-panel-solid) !important;
  border: 1px solid var(--zhy-hairline) !important;
  outline: 1px solid var(--zhy-paper-edge) !important;
  outline-offset: -4px !important;
  padding: 7px 7px 26px 7px !important;
  box-shadow: 0 3px 10px rgba(var(--bba-ink-rgb), 0.14) !important;
  overflow: hidden !important;
  transition: transform 0.25s var(--bba-ease), border-color 0.2s ease !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-tile img {
  border-radius: 0 !important;
  display: block !important;
  transition: filter 0.3s ease, transform 0.35s var(--bba-ease) !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-tile:hover {
  transform: translateY(-2px) !important;
  border-color: var(--zhy-seal) !important;
}

/* 自动题跋编号（纯 CSS 计数器） */
.bba-root[data-skin="${SKIN_ID}"] .bba-tile::after {
  content: "❖ 图 " counter(zhy-tile, decimal-leading-zero) !important;
  position: absolute !important;
  left: 9px !important;
  bottom: 5px !important;
  font-family: var(--bba-serif) !important;
  font-size: 10px !important;
  letter-spacing: 1.5px !important;
  color: var(--bba-dim) !important;
  pointer-events: none !important;
  z-index: 3 !important;
}

/* 右下角微缩朱砂角印 */
.bba-root[data-skin="${SKIN_ID}"] .bba-tile::before {
  content: "鉴" !important;
  position: absolute !important;
  right: 8px !important;
  bottom: 4px !important;
  width: 15px !important;
  height: 15px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-family: var(--bba-serif) !important;
  font-size: 9px !important;
  line-height: 1 !important;
  color: var(--zhy-seal) !important;
  border: 1px solid rgba(var(--zhy-seal-rgb), 0.65) !important;
  opacity: 0.72 !important;
  pointer-events: none !important;
  z-index: 3 !important;
}

/* --- 版式一：册页（album，默认） --- */
.bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="album"] .bba-grid {
  display: grid !important;
  grid-template-columns: repeat(auto-fill, minmax(var(--bba-tile-min), 1fr)) !important;
  gap: var(--bba-gap) !important;
}

/* --- 版式二：长卷（scroll，横向手卷展轴） --- */
.bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="scroll"] .bba-grid {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  overflow-x: auto !important;
  overflow-y: hidden !important;
  gap: 16px !important;
  padding: 10px 14px 14px 14px !important;
  scroll-snap-type: x mandatory !important;
  -webkit-overflow-scrolling: touch !important;
  border-top: 2px solid var(--zhy-hairline) !important;
  border-bottom: 2px solid var(--zhy-hairline) !important;
  background: rgba(var(--bba-ink-rgb), 0.03) !important;
  scrollbar-width: none !important;
}
.bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="scroll"] .bba-grid::-webkit-scrollbar {
  display: none !important;
}
.bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="scroll"] .bba-tile {
  flex: 0 0 210px !important;
  width: 210px !important;
  scroll-snap-align: center !important;
  padding: 10px 10px 30px 10px !important;
}

/* --- 版式三：碑帖（rubbing，单栏古籍大图赏析） --- */
.bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="rubbing"] .bba-grid {
  display: grid !important;
  grid-template-columns: 1fr !important;
  gap: 20px !important;
  max-width: 540px !important;
  margin: 0 auto !important;
}
.bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="rubbing"] .bba-tile {
  padding: 12px 12px 34px 12px !important;
}
.bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="rubbing"] .bba-tile::after {
  content: "❖ 拓本 · 第 " counter(zhy-tile, decimal-leading-zero) " 帧" !important;
  font-size: 11px !important;
  bottom: 8px !important;
}
.bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="rubbing"] .bba-tile::before {
  bottom: 7px !important;
  right: 12px !important;
}

/* --- 版式四：印谱（grid，紧凑密格） --- */
.bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="grid"] .bba-grid {
  display: grid !important;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)) !important;
  gap: 8px !important;
}
.bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="grid"] .bba-tile {
  padding: 4px 4px 18px 4px !important;
  outline: none !important;
}
.bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="grid"] .bba-tile::after {
  content: counter(zhy-tile, decimal-leading-zero) !important;
  font-size: 9px !important;
  left: 5px !important;
  bottom: 2px !important;
}
.bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="grid"] .bba-tile::before {
  display: none !important;
}

/* --- 三重纸韵滤镜（素宣 / 古绢 / 水墨） --- */
.bba-root[data-skin="${SKIN_ID}"][data-zhy-tone="aged"] .bba-tile img {
  filter: sepia(0.22) contrast(0.97) brightness(0.98) !important;
}
.bba-root[data-skin="${SKIN_ID}"][data-zhy-tone="aged"] .bba-tile:hover img {
  filter: none !important;
}
.bba-root[data-skin="${SKIN_ID}"][data-zhy-tone="ink"] .bba-tile img {
  filter: grayscale(0.68) contrast(1.08) sepia(0.12) !important;
}
.bba-root[data-skin="${SKIN_ID}"][data-zhy-tone="ink"] .bba-tile:hover img {
  filter: none !important;
}

/* ==========================================================================
   6. 画卷（漫画）视图覆写
   ========================================================================== */
.bba-root[data-skin="${SKIN_ID}"] .bba-scroll-view {
  padding-left: 20px !important;
  padding-bottom: 88px !important;
  background: transparent !important;
}
.bba-root[data-skin="${SKIN_ID}"] .bba-scroll-view button,
.bba-root[data-skin="${SKIN_ID}"] .bba-scroll-view select,
.bba-root[data-skin="${SKIN_ID}"] .bba-scroll-view input {
  border-radius: 0 !important;
  font-family: var(--bba-serif) !important;
  border: 1px solid var(--zhy-hairline) !important;
}

/* ==========================================================================
   7. 大图灯箱：四隅回纹取景框 + 雕版底栏
   ========================================================================== */
.bba-root[data-skin="${SKIN_ID}"] .bba-lb {
  background: var(--bba-lb-bg) !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-lb-stage {
  position: relative !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-lb-stage::before,
.bba-root[data-skin="${SKIN_ID}"] .bba-lb-stage::after {
  content: "" !important;
  position: absolute !important;
  width: 24px !important;
  height: 24px !important;
  background: ${SVG_CORNER_FRET} center / contain no-repeat !important;
  pointer-events: none !important;
  z-index: 4 !important;
}
.bba-root[data-skin="${SKIN_ID}"] .bba-lb-stage::before {
  top: 12px !important;
  left: 12px !important;
}
.bba-root[data-skin="${SKIN_ID}"] .bba-lb-stage::after {
  bottom: 12px !important;
  right: 12px !important;
  transform: rotate(180deg) !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-lb-bar,
.bba-root[data-skin="${SKIN_ID}"] .bba-lb-dock,
.bba-root[data-skin="${SKIN_ID}"] .bba-lb-drawer {
  border-radius: 0 !important;
  background: var(--bba-lb-panel) !important;
  color: var(--bba-lb-text) !important;
  border: 1px solid var(--zhy-hairline) !important;
  outline: 1px solid var(--zhy-paper-edge) !important;
  outline-offset: -3px !important;
  font-family: var(--bba-serif) !important;
}

.bba-root[data-skin="${SKIN_ID}"] .bba-lb-dock button,
.bba-root[data-skin="${SKIN_ID}"] .bba-lb-bar button {
  border-radius: 0 !important;
  font-family: var(--bba-serif) !important;
}

/* ==========================================================================
   8. 注入组件：底部「玉圭浮岛」导航栏与「鉴赏签」抽屉
   ========================================================================== */
.bba-root[data-skin="${SKIN_ID}"] .zhy-dock-wrap {
  position: absolute;
  left: 50%;
  bottom: 12px;
  transform: translateX(-50%);
  z-index: 40;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: max-content;
  max-width: calc(100% - 28px);
  pointer-events: none;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-dock {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 5px 8px;
  background: var(--zhy-card-bg);
  border: 1px solid var(--zhy-hairline);
  outline: 1px solid var(--zhy-paper-edge);
  outline-offset: -3px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.24);
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-dock-btn {
  appearance: none;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 40px;
  padding: 4px 8px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 0;
  color: var(--bba-text-strong);
  font-family: var(--bba-serif);
  cursor: pointer;
  transition: background-color 0.18s ease, border-color 0.18s ease, transform 0.16s var(--bba-ease);
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-dock-btn:active {
  transform: translateY(1px) scale(0.92);
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-dock-btn.is-accent {
  background: rgba(var(--zhy-seal-rgb), 0.12);
  border-color: rgba(var(--zhy-seal-rgb), 0.52);
  color: var(--zhy-seal);
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-dock-glyph {
  font-size: 14px;
  line-height: 1.1;
  font-weight: normal;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-dock-sub {
  font-size: 9px;
  letter-spacing: 1px;
  color: var(--bba-dim);
  margin-top: 2px;
}
.bba-root[data-skin="${SKIN_ID}"] .zhy-dock-btn.is-accent .zhy-dock-sub {
  color: var(--zhy-seal);
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-dock-sep {
  width: 1px;
  height: 20px;
  background: var(--zhy-hairline-soft);
  margin: 0 2px;
}

/* 鉴赏签弹出面板 */
.bba-root[data-skin="${SKIN_ID}"] .zhy-drawer {
  pointer-events: auto;
  width: min(336px, calc(100vw - 36px));
  padding: 12px 14px;
  background: var(--zhy-card-bg);
  border: 1px solid var(--zhy-hairline);
  outline: 1px solid var(--zhy-paper-edge);
  outline-offset: -4px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  gap: 10px;
  transform-origin: bottom center;
  animation: zhyDrawerIn 0.22s var(--bba-ease) both;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-drawer[hidden] {
  display: none !important;
}

@keyframes zhyDrawerIn {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-drawer-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--bba-serif);
  font-size: 12px;
  letter-spacing: 2px;
  color: var(--zhy-seal);
  padding-bottom: 6px;
  border-bottom: 1px solid var(--zhy-hairline-soft);
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-drawer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.bba-root[data-skin="${SKIN_ID}"] .zhy-drawer-label {
  font-family: var(--bba-serif);
  font-size: 11px;
  letter-spacing: 1px;
  color: var(--bba-dim);
  white-space: nowrap;
}

/* ==========================================================================
   9. 手机端深度适配（<= 640px）
   ========================================================================== */
@media (max-width: 640px) {
  .bba-root[data-skin="${SKIN_ID}"] {
    --bba-gap: 10px;
    --bba-tile-min: 132px;
    --bba-hero-h: 176px;
  }

  .bba-root[data-skin="${SKIN_ID}"] .bba-panel::before {
    width: 10px !important;
  }

  .bba-root[data-skin="${SKIN_ID}"] .bba-head {
    padding-left: 16px !important;
  }

  .bba-root[data-skin="${SKIN_ID}"] .bba-scroll,
  .bba-root[data-skin="${SKIN_ID}"] .bba-scroll-view {
    padding-left: 15px !important;
    padding-right: 10px !important;
    padding-bottom: 84px !important;
  }

  .bba-root[data-skin="${SKIN_ID}"] .zhy-masthead {
    padding: 11px 12px 10px 14px;
    margin: 6px 0 12px 0;
  }

  .bba-root[data-skin="${SKIN_ID}"] .zhy-epigraph {
    font-size: 13.5px;
    letter-spacing: 0.8px;
  }

  .bba-root[data-skin="${SKIN_ID}"] .zhy-seal-stamp {
    font-size: 11.5px;
    padding: 4px 3px;
  }

  .bba-root[data-skin="${SKIN_ID}"] .zhy-seg-btn {
    padding: 3px 7px;
    font-size: 11px;
  }

  .bba-root[data-skin="${SKIN_ID}"] .bba-section {
    padding: 10px 9px 12px 9px !important;
    margin-bottom: 14px !important;
  }

  .bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="scroll"] .bba-tile {
    flex: 0 0 68vw !important;
    width: 68vw !important;
  }

  .bba-root[data-skin="${SKIN_ID}"][data-zhy-layout="grid"] .bba-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    gap: 6px !important;
  }

  .bba-root[data-skin="${SKIN_ID}"] .zhy-dock-wrap {
    bottom: max(8px, env(safe-area-inset-bottom));
    max-width: calc(100% - 16px);
  }

  .bba-root[data-skin="${SKIN_ID}"] .zhy-dock {
    padding: 4px 5px;
  }

  .bba-root[data-skin="${SKIN_ID}"] .zhy-dock-btn {
    min-width: 40px;
    min-height: 38px;
    padding: 3px 6px;
  }
}
`;

  /* =========================================================================
   * 偏好状态管理（安全读写 localStorage）
   * ========================================================================= */
  const state = {
    layout: 'album',
    tone: 'plain',
    epigraphIdx: 0,
    drawerOpen: false,
    scrollSkin: 'grid',
    readerMode: 'strip',
    lastCountKey: ''
  };

  function loadPrefs() {
    try {
      const raw = _host.localStorage && _host.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (LAYOUTS.some((l) => l.id === parsed.layout)) state.layout = parsed.layout;
      if (TONES.some((t) => t.id === parsed.tone)) state.tone = parsed.tone;
      if (Number.isInteger(parsed.epigraphIdx)) {
        state.epigraphIdx = ((parsed.epigraphIdx % EPIGRAPHS.length) + EPIGRAPHS.length) % EPIGRAPHS.length;
      }
    } catch (_) {}
  }

  function savePrefs() {
    try {
      if (_host.localStorage) {
        _host.localStorage.setItem(STORAGE_KEY, JSON.stringify({
          layout: state.layout,
          tone: state.tone,
          epigraphIdx: state.epigraphIdx
        }));
      }
    } catch (_) {}
  }

  loadPrefs();

  /* =========================================================================
   * 手机端防冒泡工具（严防误触收起 SillyTavern 顶栏扩展抽屉）
   * ========================================================================= */
  function stopBubble(el) {
    if (!el) return;
    const stop = (e) => { e.stopPropagation(); };
    el.addEventListener('pointerdown', stop);
    el.addEventListener('mousedown', stop);
    el.addEventListener('touchstart', stop, { passive: true });
    el.addEventListener('click', stop);
  }

  /* =========================================================================
   * 应用布局与纸韵属性（纯 CSS 属性切换，零卡顿）
   * ========================================================================= */
  function applyRootAttrs(root) {
    if (!root) return;
    if (root.getAttribute('data-zhy-layout') !== state.layout) {
      root.setAttribute('data-zhy-layout', state.layout);
    }
    if (root.getAttribute('data-zhy-tone') !== state.tone) {
      root.setAttribute('data-zhy-tone', state.tone);
    }
  }

  function refreshActiveButtons(root) {
    if (!root) return;
    root.querySelectorAll('.zhy-layout-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.val === state.layout);
    });
    root.querySelectorAll('.zhy-tone-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.val === state.tone);
    });
    const drawerBtn = root.querySelector('.zhy-dock-drawer-btn');
    if (drawerBtn) drawerBtn.classList.toggle('is-accent', state.drawerOpen);
    const drawer = root.querySelector('.zhy-drawer');
    if (drawer) drawer.hidden = !state.drawerOpen;
  }

  function readStats(api) {
    let total = 0;
    let favs = 0;
    let works = 0;
    try {
      if (typeof api.count === 'function') total = Number(api.count()) || 0;
      if (typeof api.favorites === 'function') {
        const list = api.favorites();
        favs = Array.isArray(list) ? list.length : 0;
      }
      if (typeof api.scrollWorks === 'function') {
        const list = api.scrollWorks();
        works = Array.isArray(list) ? list.length : 0;
      }
    } catch (_) {}
    return { total, favs, works };
  }

  function updateMastheadStats(root, api) {
    const statsEl = root.querySelector('.zhy-stats-row');
    if (!statsEl) return;
    const { total, favs, works } = readStats(api);
    const key = `${total}|${favs}|${works}`;
    if (key === state.lastCountKey) return;
    state.lastCountKey = key;
    statsEl.innerHTML =
      `<span class="zhy-stat-item">藏画 ${total} 幅</span>` +
      `<span class="zhy-stat-item">珍藏 ${favs} 帧</span>` +
      (works > 0 ? `<span class="zhy-stat-item">画卷 ${works} 册</span>` : '');
  }

  /* =========================================================================
   * 构建卷首题跋牌（挂载于 .bba-scroll 顶部）
   * ========================================================================= */
  function buildMasthead(root, api) {
    const box = _doc.createElement('section');
    box.className = 'zhy-masthead zhy-injected';
    box.setAttribute('aria-label', '醉花阴画谱卷首');

    const top = _doc.createElement('div');
    top.className = 'zhy-mast-top';

    const left = _doc.createElement('div');
    left.className = 'zhy-mast-left';

    const kicker = _doc.createElement('div');
    kicker.className = 'zhy-mast-kicker';
    kicker.textContent = '宣纸画谱 · ZUI HUA YIN';

    const epigraph = _doc.createElement('p');
    epigraph.className = 'zhy-epigraph';
    epigraph.title = '轻触换句';
    epigraph.textContent = EPIGRAPHS[state.epigraphIdx];
    epigraph.addEventListener('click', (e) => {
      e.stopPropagation();
      epigraph.classList.add('is-fading');
      _host.setTimeout(() => {
        state.epigraphIdx = (state.epigraphIdx + 1) % EPIGRAPHS.length;
        epigraph.textContent = EPIGRAPHS[state.epigraphIdx];
        epigraph.classList.remove('is-fading');
        savePrefs();
      }, 150);
    });

    const stats = _doc.createElement('div');
    stats.className = 'zhy-stats-row';

    left.append(kicker, epigraph, stats);

    const seal = _doc.createElement('button');
    seal.type = 'button';
    seal.className = 'zhy-seal-stamp';
    seal.title = '刷新画谱目录';
    seal.textContent = '醉花阴';
    seal.addEventListener('click', (e) => {
      e.stopPropagation();
      try { if (typeof api.refresh === 'function') api.refresh(); } catch (_) {}
      state.lastCountKey = '';
      updateMastheadStats(root, api);
    });

    top.append(left, seal);

    // 版式与纸韵控制栏
    const bar = _doc.createElement('div');
    bar.className = 'zhy-controls-bar';

    const layoutGroup = _doc.createElement('div');
    layoutGroup.className = 'zhy-seg-group';
    LAYOUTS.forEach((item) => {
      const btn = _doc.createElement('button');
      btn.type = 'button';
      btn.className = 'zhy-seg-btn zhy-layout-btn';
      btn.dataset.val = item.id;
      btn.title = item.desc;
      btn.innerHTML = `<span class="zhy-seg-char">${item.char}</span><span>${item.label}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.layout = item.id;
        applyRootAttrs(root);
        refreshActiveButtons(root);
        savePrefs();
      });
      layoutGroup.appendChild(btn);
    });

    const toneGroup = _doc.createElement('div');
    toneGroup.className = 'zhy-seg-group';
    TONES.forEach((item) => {
      const btn = _doc.createElement('button');
      btn.type = 'button';
      btn.className = 'zhy-seg-btn zhy-tone-btn';
      btn.dataset.val = item.id;
      btn.textContent = item.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.tone = item.id;
        applyRootAttrs(root);
        refreshActiveButtons(root);
        savePrefs();
      });
      toneGroup.appendChild(btn);
    });

    bar.append(layoutGroup, toneGroup);
    box.append(top, bar);
    stopBubble(box);
    return box;
  }

  /* =========================================================================
   * 构建底部「玉圭浮岛」导航栏与「鉴赏签」快捷抽屉
   * ========================================================================= */
  function buildDock(root, api) {
    const wrap = _doc.createElement('div');
    wrap.className = 'zhy-dock-wrap zhy-injected';

    // 鉴赏签弹出抽屉
    const drawer = _doc.createElement('div');
    drawer.className = 'zhy-drawer';
    drawer.hidden = !state.drawerOpen;

    const drawerTitle = _doc.createElement('div');
    drawerTitle.className = 'zhy-drawer-title';
    const titleSpan = _doc.createElement('span');
    titleSpan.textContent = '❖ 鉴赏签 · 装裱与阅读';
    const closeBtn = _doc.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'zhy-seg-btn';
    closeBtn.textContent = '阖';
    closeBtn.title = '收起鉴赏签';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.drawerOpen = false;
      refreshActiveButtons(root);
    });
    drawerTitle.append(titleSpan, closeBtn);

    // 行1：版式
    const rowLayout = _doc.createElement('div');
    rowLayout.className = 'zhy-drawer-row';
    const lblLayout = _doc.createElement('span');
    lblLayout.className = 'zhy-drawer-label';
    lblLayout.textContent = '装裱版式';
    const grpLayout = _doc.createElement('div');
    grpLayout.className = 'zhy-seg-group';
    LAYOUTS.forEach((item) => {
      const b = _doc.createElement('button');
      b.type = 'button';
      b.className = 'zhy-seg-btn zhy-layout-btn';
      b.dataset.val = item.id;
      b.textContent = item.label;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        state.layout = item.id;
        applyRootAttrs(root);
        refreshActiveButtons(root);
        savePrefs();
      });
      grpLayout.appendChild(b);
    });
    rowLayout.append(lblLayout, grpLayout);

    // 行2：纸韵
    const rowTone = _doc.createElement('div');
    rowTone.className = 'zhy-drawer-row';
    const lblTone = _doc.createElement('span');
    lblTone.className = 'zhy-drawer-label';
    lblTone.textContent = '纸韵色泽';
    const grpTone = _doc.createElement('div');
    grpTone.className = 'zhy-seg-group';
    TONES.forEach((item) => {
      const b = _doc.createElement('button');
      b.type = 'button';
      b.className = 'zhy-seg-btn zhy-tone-btn';
      b.dataset.val = item.id;
      b.textContent = item.label;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        state.tone = item.id;
        applyRootAttrs(root);
        refreshActiveButtons(root);
        savePrefs();
      });
      grpTone.appendChild(b);
    });
    rowTone.append(lblTone, grpTone);

    // 行3：画卷阅读控制
    const rowScroll = _doc.createElement('div');
    rowScroll.className = 'zhy-drawer-row';
    const lblScroll = _doc.createElement('span');
    lblScroll.className = 'zhy-drawer-label';
    lblScroll.textContent = '画卷阅览';
    const grpScroll = _doc.createElement('div');
    grpScroll.className = 'zhy-seg-group';

    const btnStrip = _doc.createElement('button');
    btnStrip.type = 'button';
    btnStrip.className = 'zhy-seg-btn';
    btnStrip.textContent = '条漫';
    btnStrip.addEventListener('click', (e) => {
      e.stopPropagation();
      state.readerMode = 'strip';
      try { if (typeof api.setReaderMode === 'function') api.setReaderMode('strip'); } catch (_) {}
      btnStrip.classList.add('is-active');
      btnFlip.classList.remove('is-active');
    });

    const btnFlip = _doc.createElement('button');
    btnFlip.type = 'button';
    btnFlip.className = 'zhy-seg-btn';
    btnFlip.textContent = '翻页';
    btnFlip.addEventListener('click', (e) => {
      e.stopPropagation();
      state.readerMode = 'flip';
      try { if (typeof api.setReaderMode === 'function') api.setReaderMode('flip'); } catch (_) {}
      btnFlip.classList.add('is-active');
      btnStrip.classList.remove('is-active');
    });

    const btnShelf = _doc.createElement('button');
    btnShelf.type = 'button';
    btnShelf.className = 'zhy-seg-btn';
    btnShelf.textContent = '书架切换';
    btnShelf.addEventListener('click', (e) => {
      e.stopPropagation();
      state.scrollSkin = state.scrollSkin === 'grid' ? 'list' : 'grid';
      try { if (typeof api.setScrollSkin === 'function') api.setScrollSkin(state.scrollSkin); } catch (_) {}
    });

    grpScroll.append(btnStrip, btnFlip, btnShelf);
    rowScroll.append(lblScroll, grpScroll);

    drawer.append(drawerTitle, rowLayout, rowTone, rowScroll);
    stopBubble(drawer);

    // 底部玉圭主条
    const dock = _doc.createElement('nav');
    dock.className = 'zhy-dock';
    dock.setAttribute('aria-label', '醉花阴玉圭导航');

    const makeDockBtn = (glyph, sub, extraClass, onClick) => {
      const btn = _doc.createElement('button');
      btn.type = 'button';
      btn.className = `zhy-dock-btn${extraClass ? ' ' + extraClass : ''}`;
      btn.innerHTML = `<span class="zhy-dock-glyph">${glyph}</span><span class="zhy-dock-sub">${sub}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onClick();
      });
      return btn;
    };

    const makeSep = () => {
      const s = _doc.createElement('span');
      s.className = 'zhy-dock-sep';
      s.setAttribute('aria-hidden', 'true');
      return s;
    };

    dock.append(
      makeDockBtn('画', '画谱', '', () => {
        state.drawerOpen = false;
        refreshActiveButtons(root);
        try { if (typeof api.open === 'function') api.open({ view: 'album' }); } catch (_) {}
      }),
      makeDockBtn('卷', '画卷', '', () => {
        state.drawerOpen = false;
        refreshActiveButtons(root);
        try { if (typeof api.openScroll === 'function') api.openScroll(); } catch (_) {}
      }),
      makeDockBtn('声', '留声', '', () => {
        state.drawerOpen = false;
        refreshActiveButtons(root);
        try { if (typeof api.openVoice === 'function') api.openVoice(); } catch (_) {}
      }),
      makeSep(),
      makeDockBtn('印', '鉴赏', 'zhy-dock-drawer-btn', () => {
        state.drawerOpen = !state.drawerOpen;
        refreshActiveButtons(root);
      }),
      makeDockBtn('溯', '归顶', '', () => {
        const sc = root.querySelector('.bba-scroll') || root.querySelector('.bba-scroll-view');
        if (sc && typeof sc.scrollTo === 'function') {
          sc.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }),
      makeDockBtn('设', '设置', '', () => {
        state.drawerOpen = false;
        refreshActiveButtons(root);
        try { if (typeof api.settings === 'function') api.settings(); } catch (_) {}
      })
    );

    stopBubble(dock);
    wrap.append(drawer, dock);
    return wrap;
  }

  /* =========================================================================
   * 卸载清理（切皮肤零污染）
   * ========================================================================= */
  function unmountInjected(root) {
    _doc.querySelectorAll('.zhy-injected').forEach((n) => n.remove());
    if (root) {
      root.removeAttribute('data-zhy-layout');
      root.removeAttribute('data-zhy-tone');
    }
    state.lastCountKey = '';
  }

  /* =========================================================================
   * RAF 节流同步（确保手机端 60fps 丝滑无卡顿）
   * ========================================================================= */
  let rafId = 0;

  function syncUiNow(api) {
    rafId = 0;
    const root = _doc.querySelector('.bba-root');
    if (!root) return;

    if (root.getAttribute('data-skin') !== SKIN_ID) {
      unmountInjected(root);
      return;
    }

    applyRootAttrs(root);

    // 1. 挂载卷首题跋牌
    const scrollEl = root.querySelector('.bba-scroll');
    if (scrollEl && !scrollEl.querySelector('.zhy-masthead')) {
      const masthead = buildMasthead(root, api);
      scrollEl.insertBefore(masthead, scrollEl.firstChild);
      state.lastCountKey = '';
    }

    // 2. 挂载底部玉圭浮岛导航
    const panelEl = root.querySelector('.bba-panel');
    if (panelEl && !panelEl.querySelector('.zhy-dock-wrap')) {
      const dock = buildDock(root, api);
      panelEl.appendChild(dock);
    }

    refreshActiveButtons(root);
    updateMastheadStats(root, api);
  }

  function scheduleSync(api) {
    if (rafId) return;
    rafId = _host.requestAnimationFrame(() => syncUiNow(api));
  }

  /* =========================================================================
   * 注册皮肤与挂载观察器
   * ========================================================================= */
  function mount(api) {
    if (!api || typeof api.registerSkin !== 'function') return;

    const exists = typeof api.skins === 'function' && api.skins().some((s) => s && s.id === SKIN_ID);
    if (!exists) {
      try {
        api.registerSkin({ id: SKIN_ID, name: SKIN_NAME, hint: SKIN_HINT, css });
      } catch (_) {}
    }

    // 热更新已存在的样式节点
    const styleEl = _doc.getElementById(`bba-skin-${SKIN_ID}`);
    if (styleEl && styleEl.textContent !== css) {
      styleEl.textContent = css;
    }

    // 预热画卷目录（静默异步，不阻塞渲染）
    try {
      if (typeof api.ensureScrollWorks === 'function') {
        Promise.resolve(api.ensureScrollWorks()).then(() => scheduleSync(api)).catch(() => {});
      }
    } catch (_) {}

    const obs = new _host.MutationObserver(() => scheduleSync(api));
    obs.observe(_doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-skin', 'data-mode']
    });

    disposers.push(() => {
      obs.disconnect();
      if (rafId) {
        _host.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      unmountInjected(_doc.querySelector('.bba-root'));
    });

    scheduleSync(api);
  }

  if (_album) {
    mount(_album);
  } else {
    const onReady = () => {
      if (_host.STBaiBaiAlbum) mount(_host.STBaiBaiAlbum);
    };
    _host.addEventListener('st-baibai-album:ready', onReady, { once: true });
    disposers.push(() => _host.removeEventListener('st-baibai-album:ready', onReady));
  }
})();