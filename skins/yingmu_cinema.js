/**
 * 柏宝绘相册（ST-BaiBai-Album）外置深度改版皮肤（方式 B：CSS + JS 交互重构）
 * 文件路径：ST-BaiBai-Album-Skins/skins/yingmu-cinema.js
 * 皮肤名称：影幕·放映厅（豆瓣淡色毛玻璃 + 电影档案馆交互全套改版）
 *
 * 特色改动（与原版完全不同的 UI 与交互体验）：
 * 1. 顶部「影幕放映厅」电影头牌栏 + 可展开的豆瓣同款「影评评分分布卡」（联动实时馆藏/珍藏/画卷数）。
 * 2. 一键切换 3 种截然不同的画廊版式：「海报墙（3:4装裱）」「35mm胶片卷（双侧电影齿孔）」「拍立得画报册」。
 * 3. 一键切换「原色 / 银盐淡雅」预览滤镜与画卷「网格/列表」「翻页/条漫」快捷控制。
 * 4. 手机端原生 App 风格「底部毛玻璃浮岛导航栏」（影集 / 画卷 / 留声 / 置顶 / 设置）。
 * 5. 自动胶片帧号（FRAME 01…）、NO.1 豆瓣口碑徽标、放映厅四角取景框 HUD、日夜双模式完整适配。
 * 6. 切换至其他皮肤时自动卸载全部扩展 DOM，零残留、不污染其他皮肤。
 */
(() => {
  'use strict';

  // =========================================================================
  // 0. 兼容方式 B 加载器注入（album / host / doc）与单文件直跑
  // =========================================================================
  const _host = (typeof host !== 'undefined' && host)
    ? host
    : ((window.parent && window.parent !== window) ? window.parent : window);
  const _doc = (typeof doc !== 'undefined' && doc) ? doc : _host.document;
  const _album = (typeof album !== 'undefined' && album) ? album : _host.STBaiBaiAlbum;

  const SKIN_ID = 'yingmu-cinema';
  const SKIN_NAME = '影幕·放映厅';
  const SKIN_HINT = '豆瓣影幕毛玻璃全套重构 · 评分档案卡、35mm胶片卷/拍立得三版式切换与底部浮岛导航';

  // 可自定义配置（按需替换底图 URL 或模糊强度）
  const CONFIG = {
    panelBgImage: 'https://iili.io/oonYQKF.jpg',
    blurPx: 14,
    defaultLayout: 'poster', // 'poster' | 'filmstrip' | 'polaroid'
    defaultTone: 'normal',   // 'normal' | 'silver'
    storageKey: 'bba_yingmu_cinema_prefs_v2',
  };

  // =========================================================================
  // 1. 幂等热重载清理
  // =========================================================================
  const CLEANUP_KEY = Symbol.for(`bba-skin-cleanup:${SKIN_ID}`);
  if (typeof _host[CLEANUP_KEY] === 'function') {
    try { _host[CLEANUP_KEY](); } catch (_) {}
  }

  const disposers = [];
  const addDisposer = (fn) => { if (typeof fn === 'function') disposers.push(fn); };
  _host[CLEANUP_KEY] = () => {
    while (disposers.length) {
      try { disposers.pop()(); } catch (_) {}
    }
    delete _host[CLEANUP_KEY];
  };

  // =========================================================================
  // 2. 状态持久化（记住用户的版式、滤镜与评分卡展开状态）
  // =========================================================================
  function loadPrefs() {
    const fallback = {
      layout: CONFIG.defaultLayout,
      tone: CONFIG.defaultTone,
      scoreOpen: false,
      scrollSkin: 'grid',
      readerMode: 'strip',
    };
    try {
      const raw = _host.localStorage?.getItem(CONFIG.storageKey);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return { ...fallback, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
    } catch (_) {
      return fallback;
    }
  }

  function savePrefs(prefs) {
    try {
      _host.localStorage?.setItem(CONFIG.storageKey, JSON.stringify(prefs));
    } catch (_) {}
  }

  const state = loadPrefs();

  // =========================================================================
  // 3. 单色矢量 SVG 工具（严禁彩色 Emoji）
  // =========================================================================
  const encSvg = (svg) =>
    `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}")`;

  function buildSvgs(isDark) {
    const ink = isDark ? '#F2F2F6' : '#26262A';
    const inkSub = isDark ? '#D2D2DC' : '#3A3A40';
    const dim = isDark ? '#9898A6' : '#8A8A94';
    const pillBg = isDark ? '#1E1E24' : '#FFFFFF';
    const pillBgOp = isDark ? '0.80' : '0.82';
    const pillStrokeOp = isDark ? '0.22' : '0.96';
    const badgeFg = isDark ? '#18181C' : '#FFFFFF';
    const lineColor = isDark ? '#FFFFFF' : '#26262A';
    const lineOp = isDark ? '0.18' : '0.14';

    return {
      rankTag: encSvg(`
        <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 148 24' fill='none'>
          <rect x='0.6' y='0.6' width='146.8' height='22.8' rx='7' fill='${pillBg}' fill-opacity='${pillBgOp}' stroke='#FFFFFF' stroke-opacity='${pillStrokeOp}' stroke-width='1.1'/>
          <rect x='3' y='3' width='34' height='18' rx='4.5' fill='${ink}'/>
          <text x='20' y='14.8' text-anchor='middle' fill='${badgeFg}' font-family='-apple-system,BlinkMacSystemFont,sans-serif' font-size='8.2' font-weight='700' letter-spacing='0.3'>NO.1</text>
          <text x='44' y='15.2' fill='${inkSub}' font-family='-apple-system,PingFang SC,sans-serif' font-size='9.5' font-weight='600' letter-spacing='0.25'>影幕口碑珍藏</text>
          <polyline points='135,9 138.4,12 135,15' stroke='${dim}' stroke-width='1.35' stroke-linecap='round' stroke-linejoin='round'/>
        </svg>
      `),
      divider: encSvg(`
        <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 280 12' fill='none'>
          <line x1='0' y1='6' x2='126' y2='6' stroke='${lineColor}' stroke-opacity='${lineOp}' stroke-width='1' stroke-dasharray='2 3'/>
          <rect x='137' y='3' width='6' height='6' rx='1.4' transform='rotate(45 140 6)' stroke='${ink}' stroke-opacity='0.52' stroke-width='1.15'/>
          <line x1='154' y1='6' x2='280' y2='6' stroke='${lineColor}' stroke-opacity='${lineOp}' stroke-width='1' stroke-dasharray='2 3'/>
        </svg>
      `),
      recBadge: encSvg(`
        <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 116 20' fill='none'>
          <rect x='0.5' y='0.5' width='115' height='19' rx='9.5' fill='${pillBg}' fill-opacity='${isDark ? '0.68' : '0.76'}' stroke='#FFFFFF' stroke-opacity='${isDark ? '0.18' : '0.94'}'/>
          <circle cx='12' cy='10' r='2.4' fill='${ink}' fill-opacity='0.8'/>
          <text x='20' y='13' fill='${inkSub}' font-family='-apple-system,BlinkMacSystemFont,sans-serif' font-size='8.2' font-weight='600' letter-spacing='1.4'>REC · 24FPS</text>
        </svg>
      `),
      lbFrame: encSvg(`
        <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 360 540' preserveAspectRatio='none' fill='none'>
          <path d='M18 38 V18 H38 M322 18 H342 V38 M18 502 V522 H38 M322 522 H342 V502' stroke='${lineColor}' stroke-opacity='${isDark ? '0.28' : '0.24'}' stroke-width='1.2' stroke-linecap='round'/>
        </svg>
      `),
      selectArrow: encSvg(`
        <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14' fill='none'>
          <path d='M3.5 5.3L7 8.8L10.5 5.3' stroke='${dim}' stroke-width='1.45' stroke-linecap='round' stroke-linejoin='round'/>
        </svg>
      `),
      checkTick: encSvg(`
        <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'>
          <path d='M3.8 8.4L6.7 11.2L12.4 5.2' stroke='${badgeFg}' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'/>
        </svg>
      `),
      sprocket: encSvg(`
        <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 22' fill='none'>
          <rect x='3' y='5' width='8' height='12' rx='2' fill='${isDark ? '#141418' : '#F4F5F8'}' fill-opacity='0.88'/>
        </svg>
      `),
    };
  }

  // 底部浮岛导航栏与头牌栏使用的内联单色 SVG 图标
  const ICONS = {
    album: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="14" height="12" rx="2.2"/><circle cx="7.5" cy="8.2" r="1.2"/><path d="M3.5 14l4-3.6 3 2.7 2.4-2.2 3.6 3.1"/></svg>`,
    scroll: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 4h11v12h-11z"/><line x1="7.5" y1="4" x2="7.5" y2="16"/><line x1="12.5" y1="4" x2="12.5" y2="16"/><line x1="4.5" y1="8" x2="7.5" y2="8"/><line x1="4.5" y1="12" x2="7.5" y2="12"/><line x1="12.5" y1="8" x2="15.5" y2="8"/><line x1="12.5" y1="12" x2="15.5" y2="12"/></svg>`,
    voice: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><line x1="4" y1="8" x2="4" y2="12"/><line x1="7" y1="5.5" x2="7" y2="14.5"/><line x1="10" y1="3.5" x2="10" y2="16.5"/><line x1="13" y1="6" x2="13" y2="14"/><line x1="16" y1="8.5" x2="16" y2="11.5"/></svg>`,
    top: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5L10 7.5l5 5"/><line x1="5" y1="4.8" x2="15" y2="4.8"/></svg>`,
    settings: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><line x1="3.5" y1="6.5" x2="10.5" y2="6.5"/><line x1="13.5" y1="6.5" x2="16.5" y2="6.5"/><circle cx="12" cy="6.5" r="1.6"/><line x1="3.5" y1="13.5" x2="6.5" y2="13.5"/><line x1="9.5" y1="13.5" x2="16.5" y2="13.5"/><circle cx="8" cy="13.5" r="1.6"/></svg>`,
    refresh: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15.8 10a5.8 5.8 0 1 1-1.5-3.9"/><polyline points="15.8 3.8 15.8 7 12.6 7"/></svg>`,
    chevron: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 6 8 10 12 6"/></svg>`,
    star: `<svg viewBox="0 0 12 12" fill="currentColor"><path d="M6 .8l1.5 3.1 3.4.5-2.5 2.4.6 3.4L6 8.6 3 10.2l.6-3.4L1.1 4.4l3.4-.5z"/></svg>`,
  };

  // =========================================================================
  // 4. 完整 CSS（覆盖全部核心变量、三种布局模式与 JS 注入组件样式）
  // =========================================================================
  function buildCss() {
    const S = `.bba-root[data-skin="${SKIN_ID}"]`;
    const SL = `${S}[data-mode="light"]`;
    const SD = `${S}[data-mode="dark"]`;
    const svgL = buildSvgs(false);
    const svgD = buildSvgs(true);
    const bgUrl = (CONFIG.panelBgImage || '').trim().replace(/"/g, '\\"');

    const lightSurface = bgUrl
      ? `linear-gradient(180deg, rgba(248, 249, 252, 0.80) 0%, rgba(242, 244, 248, 0.72) 48%, rgba(248, 249, 252, 0.88) 100%), url("${bgUrl}") center / cover no-repeat, linear-gradient(180deg, #eff1f5 0%, #e5e8ef 52%, #eceef3 100%)`
      : `radial-gradient(circle at 15% 10%, rgba(255,255,255,0.95) 0%, transparent 48%), linear-gradient(180deg, #eff1f5 0%, #e4e7ee 52%, #eceef3 100%)`;

    const darkSurface = bgUrl
      ? `linear-gradient(180deg, rgba(20, 20, 24, 0.88) 0%, rgba(15, 15, 19, 0.82) 48%, rgba(19, 19, 23, 0.92) 100%), url("${bgUrl}") center / cover no-repeat, linear-gradient(180deg, #17171c 0%, #121216 55%, #16161b 100%)`
      : `radial-gradient(circle at 18% 10%, rgba(62,62,74,0.36) 0%, transparent 48%), linear-gradient(180deg, #17171c 0%, #111115 55%, #16161b 100%)`;

    return `
/* ==========================================================================
   影幕·放映厅（ST-BaiBai-Album 深度改版皮肤）
   ========================================================================== */

/* --- 1. 结构、圆角、排版与密度 --- */
${S} {
  --bba-radius-panel: 18px;
  --bba-radius-card: 13px;
  --bba-radius-btn: 10px;
  --bba-gap: 11px;
  --bba-tile-min: 146px;
  --bba-hero-h: 228px;
  --bba-blur: ${CONFIG.blurPx}px;
  --bba-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --bba-font: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", "Noto Sans SC", sans-serif;
  --bba-serif: Georgia, "Songti SC", "Noto Serif SC", "Times New Roman", serif;
}

/* --- 2. 浅色模式：影幕·淡色（高不透明防透底 + 通透白玻璃分层） --- */
${SL} {
  --bba-ink-rgb: 30, 30, 34;
  --bba-text: #3A3A40;
  --bba-text-strong: #1E1E22;
  --bba-dim: #767680;

  --bba-panel-bg: rgba(244, 245, 248, 0.95);
  --bba-panel-solid: #EEF0F4;
  --bba-panel-border: rgba(255, 255, 255, 0.94);
  --bba-scrim: rgba(24, 24, 28, 0.32);
  --bba-bar-bg: rgba(255, 255, 255, 0.84);
  --bba-toast-bg: rgba(255, 255, 255, 0.95);
  --bba-strong-bg: #26262A;
  --bba-strong-text: #FFFFFF;

  --bba-accent: #26262A;
  --bba-accent-rgb: 38, 38, 42;
  --bba-accent-soft: rgba(38, 38, 42, 0.08);
  --bba-accent-line: rgba(38, 38, 42, 0.22);

  --bba-lb-bg: rgba(242, 243, 247, 0.95);
  --bba-lb-panel: rgba(255, 255, 255, 0.88);
  --bba-lb-ink-rgb: 30, 30, 34;
  --bba-lb-text: #1E1E22;

  --ym-panel-surface: ${lightSurface};
  --ym-glass-bg: linear-gradient(180deg, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.48) 46%, rgba(255,255,255,0.72) 100%);
  --ym-glass-strong: linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.72) 55%, rgba(255,255,255,0.88) 100%);
  --ym-glass-border: 1.2px solid rgba(255, 255, 255, 0.94);
  --ym-glass-shadow: inset 0 1px 0 rgba(255,255,255,0.98), inset 0 0 14px rgba(255,255,255,0.65), 0 6px 20px rgba(0,0,0,0.055);
  --ym-sub-bg: rgba(255, 255, 255, 0.58);
  --ym-sub-border: 1px solid rgba(255, 255, 255, 0.88);
  --ym-sub-shadow: inset 0 1px 0 rgba(255,255,255,0.92), 0 2px 8px rgba(0,0,0,0.035);
  --ym-btn-bg: linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.62) 100%);
  --ym-btn-shadow: inset 0 1px 0 rgba(255,255,255,0.98), inset 0 -1px 2px rgba(0,0,0,0.055), 0 2px 7px rgba(0,0,0,0.05);
  --ym-input-bg: linear-gradient(180deg, rgba(255,255,255,0.54) 0%, rgba(255,255,255,0.84) 100%);
  --ym-input-shadow: inset 0 2px 5px rgba(0,0,0,0.07), inset 0 -1px 0 rgba(255,255,255,0.94);
  --ym-poster-frame-bg: linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.66) 100%);
  --ym-poster-shadow: 0 7px 20px rgba(0, 0, 0, 0.11);
  --ym-card-selected-bg: rgba(255, 255, 255, 0.96);
  --ym-dashed-line: rgba(38, 38, 42, 0.16);
  --ym-film-bg: #26262A;
  --ym-film-fg: rgba(255, 255, 255, 0.72);
  --ym-bar-track: rgba(38, 38, 42, 0.08);
  --ym-rank-svg: ${svgL.rankTag};
  --ym-divider-svg: ${svgL.divider};
  --ym-rec-svg: ${svgL.recBadge};
  --ym-lb-frame-svg: ${svgL.lbFrame};
  --ym-select-arrow: ${svgL.selectArrow};
  --ym-check-tick: ${svgL.checkTick};
  --ym-sprocket-svg: ${svgL.sprocket};
}

/* --- 3. 深色模式：影幕·暗室 --- */
${SD} {
  --bba-ink-rgb: 242, 242, 246;
  --bba-text: #D4D4DC;
  --bba-text-strong: #F4F4F8;
  --bba-dim: #92929E;

  --bba-panel-bg: rgba(20, 20, 24, 0.95);
  --bba-panel-solid: #16161B;
  --bba-panel-border: rgba(255, 255, 255, 0.14);
  --bba-scrim: rgba(6, 6, 9, 0.74);
  --bba-bar-bg: rgba(26, 26, 32, 0.88);
  --bba-toast-bg: rgba(30, 30, 36, 0.96);
  --bba-strong-bg: #ECECF2;
  --bba-strong-text: #18181C;

  --bba-accent: #ECECF2;
  --bba-accent-rgb: 236, 236, 242;
  --bba-accent-soft: rgba(236, 236, 242, 0.12);
  --bba-accent-line: rgba(236, 236, 242, 0.28);

  --bba-lb-bg: rgba(12, 12, 15, 0.96);
  --bba-lb-panel: rgba(26, 26, 32, 0.90);
  --bba-lb-ink-rgb: 242, 242, 246;
  --bba-lb-text: #F4F4F8;

  --ym-panel-surface: ${darkSurface};
  --ym-glass-bg: linear-gradient(180deg, rgba(40,40,48,0.72) 0%, rgba(26,26,32,0.60) 48%, rgba(36,36,44,0.76) 100%);
  --ym-glass-strong: linear-gradient(180deg, rgba(50,50,60,0.88) 0%, rgba(32,32,40,0.78) 55%, rgba(44,44,54,0.88) 100%);
  --ym-glass-border: 1.1px solid rgba(255, 255, 255, 0.16);
  --ym-glass-shadow: inset 0 1px 0 rgba(255,255,255,0.14), 0 8px 26px rgba(0,0,0,0.38);
  --ym-sub-bg: rgba(34, 34, 42, 0.66);
  --ym-sub-border: 1px solid rgba(255, 255, 255, 0.13);
  --ym-sub-shadow: inset 0 1px 0 rgba(255,255,255,0.09), 0 3px 10px rgba(0,0,0,0.26);
  --ym-btn-bg: linear-gradient(180deg, rgba(52,52,62,0.88) 0%, rgba(34,34,42,0.78) 100%);
  --ym-btn-shadow: inset 0 1px 0 rgba(255,255,255,0.16), inset 0 -1px 2px rgba(0,0,0,0.30), 0 2px 8px rgba(0,0,0,0.26);
  --ym-input-bg: linear-gradient(180deg, rgba(18,18,22,0.80) 0%, rgba(28,28,35,0.88) 100%);
  --ym-input-shadow: inset 0 2px 5px rgba(0,0,0,0.36), inset 0 -1px 0 rgba(255,255,255,0.08);
  --ym-poster-frame-bg: linear-gradient(180deg, rgba(48,48,58,0.84) 0%, rgba(28,28,35,0.74) 100%);
  --ym-poster-shadow: 0 10px 26px rgba(0, 0, 0, 0.50);
  --ym-card-selected-bg: rgba(54, 54, 64, 0.94);
  --ym-dashed-line: rgba(255, 255, 255, 0.15);
  --ym-film-bg: #0D0D10;
  --ym-film-fg: rgba(242, 242, 246, 0.72);
  --ym-bar-track: rgba(255, 255, 255, 0.10);
  --ym-rank-svg: ${svgD.rankTag};
  --ym-divider-svg: ${svgD.divider};
  --ym-rec-svg: ${svgD.recBadge};
  --ym-lb-frame-svg: ${svgD.lbFrame};
  --ym-select-arrow: ${svgD.selectArrow};
  --ym-check-tick: ${svgD.checkTick};
  --ym-sprocket-svg: ${svgD.sprocket};
}

/* --- 4. 主面板、顶栏与滚动区域（为底部浮岛留出呼吸空间） --- */
${S} .bba-panel {
  position: relative !important;
  background: var(--ym-panel-surface) !important;
  border: var(--ym-glass-border) !important;
  border-radius: var(--bba-radius-panel) !important;
  box-shadow: var(--ym-glass-shadow) !important;
  backdrop-filter: blur(var(--bba-blur)) saturate(148%) !important;
  -webkit-backdrop-filter: blur(var(--bba-blur)) saturate(148%) !important;
  font-family: var(--bba-font) !important;
  color: var(--bba-text) !important;
}

${S} .bba-head {
  background: var(--ym-glass-strong) !important;
  border-bottom: var(--ym-glass-border) !important;
  box-shadow: 0 3px 14px rgba(0, 0, 0, 0.045) !important;
  backdrop-filter: blur(calc(var(--bba-blur) + 2px)) saturate(155%) !important;
  -webkit-backdrop-filter: blur(calc(var(--bba-blur) + 2px)) saturate(155%) !important;
}

${S} .bba-head button,
${S} .bba-filterbar button,
${S} .bba-scroll-view button,
${S} .bba-lb-bar button,
${S} .bba-lb-dock button {
  background: var(--ym-btn-bg) !important;
  border: var(--ym-sub-border) !important;
  border-radius: 99px !important;
  box-shadow: var(--ym-btn-shadow) !important;
  color: var(--bba-text-strong) !important;
  font-weight: 600 !important;
  transition: transform 0.16s var(--bba-ease), box-shadow 0.18s ease, background 0.18s ease !important;
}

${S} .bba-head button:active,
${S} .bba-filterbar button:active,
${S} .bba-scroll-view button:active,
${S} .bba-lb-bar button:active,
${S} .bba-lb-dock button:active {
  transform: translateY(1px) scale(0.97) !important;
}

${S} .bba-head button[aria-pressed="true"],
${S} .bba-head button[aria-selected="true"],
${S} .bba-head button.active,
${S} .bba-head button.is-active,
${S} .bba-head button[data-active="true"],
${S} .bba-filterbar button[aria-pressed="true"],
${S} .bba-filterbar button[aria-selected="true"],
${S} .bba-filterbar button.active,
${S} .bba-filterbar button.is-active,
${S} .bba-filterbar button[data-active="true"],
${S} .bba-scroll-view button[aria-pressed="true"],
${S} .bba-scroll-view button.active,
${S} .bba-scroll-view button.is-active,
${S} .bba-lb-dock button[aria-pressed="true"],
${S} .bba-lb-dock button.active,
${S} .bba-lb-dock button.is-active {
  background: var(--bba-strong-bg) !important;
  color: var(--bba-strong-text) !important;
  border-color: var(--bba-strong-bg) !important;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.14) !important;
}

${S} .bba-scroll {
  padding: 12px 12px 84px !important;
  overscroll-behavior: contain !important;
  -webkit-overflow-scrolling: touch !important;
  scrollbar-width: none !important;
}

${S} .bba-scroll::-webkit-scrollbar {
  display: none !important;
}

/* --- 5. JS 注入组件 ①：豆瓣影幕头牌档案卡 (.ym-cinema-masthead) --- */
${S} .ym-cinema-masthead {
  position: relative;
  margin: 0 0 14px 0;
  padding: 12px 14px 11px;
  border-radius: 16px;
  background: var(--ym-glass-strong);
  border: var(--ym-glass-border);
  box-shadow: var(--ym-glass-shadow);
  backdrop-filter: blur(var(--bba-blur)) saturate(150%);
  -webkit-backdrop-filter: blur(var(--bba-blur)) saturate(150%);
  box-sizing: border-box;
  overflow: hidden;
}

${S} .ym-masthead-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

${S} .ym-brand-wrap {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}

${S} .ym-brand-title {
  font-family: var(--bba-serif);
  font-style: italic;
  font-size: 16px;
  font-weight: 700;
  color: var(--bba-text-strong);
  letter-spacing: 0.6px;
  white-space: nowrap;
}

${S} .ym-brand-sub {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--bba-dim);
  letter-spacing: 0.4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

${S} .ym-masthead-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

${S} .ym-mini-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 26px;
  padding: 0 10px;
  border-radius: 99px;
  background: var(--ym-btn-bg);
  border: var(--ym-sub-border);
  box-shadow: var(--ym-btn-shadow);
  color: var(--bba-text-strong);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s var(--bba-ease), background 0.18s ease;
}

${S} .ym-mini-btn:active {
  transform: translateY(1px) scale(0.96);
}

${S} .ym-mini-btn svg {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
}

${S} .ym-mini-btn.is-open svg.ym-chev {
  transform: rotate(180deg);
}

${S} .ym-mini-btn svg.ym-chev {
  transition: transform 0.22s var(--bba-ease);
}

/* 豆瓣同款可折叠「影评评分分布卡」 */
${S} .ym-score-card {
  margin-top: 10px;
  padding: 10px 12px 8px;
  border-radius: 12px;
  background: var(--ym-sub-bg);
  border: var(--ym-sub-border);
  box-shadow: var(--ym-sub-shadow);
  display: none;
}

${S} .ym-score-card.is-open {
  display: block;
}

${S} .ym-score-upper {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--ym-dashed-line);
}

${S} .ym-score-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 68px;
}

${S} .ym-score-label {
  font-size: 9.5px;
  font-weight: 600;
  color: var(--bba-dim);
  letter-spacing: 0.4px;
}

${S} .ym-score-num {
  font-size: 26px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--bba-text-strong);
  letter-spacing: -0.8px;
  margin: 2px 0;
}

${S} .ym-score-stars {
  display: inline-flex;
  gap: 2px;
  color: var(--bba-accent);
}

${S} .ym-score-stars svg {
  width: 9px;
  height: 9px;
}

${S} .ym-score-bars {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

${S} .ym-bar-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 9px;
  color: var(--bba-dim);
}

${S} .ym-bar-row span {
  width: 24px;
  text-align: right;
  flex-shrink: 0;
}

${S} .ym-bar-track {
  flex: 1;
  height: 5px;
  border-radius: 99px;
  background: var(--ym-bar-track);
  overflow: hidden;
}

${S} .ym-bar-fill {
  height: 100%;
  border-radius: 99px;
  background: var(--bba-accent);
  transition: width 0.35s var(--bba-ease);
}

${S} .ym-score-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding-top: 8px;
  text-align: center;
}

${S} .ym-stat-cell {
  font-size: 11px;
  font-weight: 600;
  color: var(--bba-text);
  position: relative;
}

${S} .ym-stat-cell + .ym-stat-cell::before {
  content: "";
  position: absolute;
  left: 0;
  top: 2px;
  bottom: 2px;
  width: 1px;
  background: var(--ym-dashed-line);
}

${S} .ym-stat-cell b {
  color: var(--bba-text-strong);
  font-weight: 700;
  margin-right: 2px;
}

/* 版式与滤镜切换控制带 */
${S} .ym-control-ribbon {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px dashed var(--ym-dashed-line);
}

${S} .ym-seg-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px;
  border-radius: 99px;
  background: var(--ym-sub-bg);
  border: var(--ym-sub-border);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.05);
}

${S} .ym-seg-btn {
  height: 24px;
  padding: 0 10px;
  border: none;
  border-radius: 99px;
  background: transparent;
  color: var(--bba-dim);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease, transform 0.15s ease;
  white-space: nowrap;
}

${S} .ym-seg-btn.is-active {
  background: var(--bba-strong-bg);
  color: var(--bba-strong-text);
  box-shadow: 0 2px 7px rgba(0, 0, 0, 0.14);
}

${S} .ym-seg-btn:active {
  transform: scale(0.96);
}

/* --- 6. 头条轮播 (.bba-hero)：豆瓣口碑专题展框 --- */
${S} .bba-hero {
  position: relative !important;
  padding: 8px !important;
  margin-bottom: 14px !important;
  border-radius: 16px !important;
  background: var(--ym-poster-frame-bg) !important;
  border: var(--ym-glass-border) !important;
  box-shadow: var(--ym-glass-shadow), var(--ym-poster-shadow) !important;
  backdrop-filter: blur(var(--bba-blur)) saturate(145%) !important;
  -webkit-backdrop-filter: blur(var(--bba-blur)) saturate(145%) !important;
  overflow: hidden !important;
  box-sizing: border-box !important;
}

${S} .bba-hero img {
  border-radius: 11px !important;
}

${S} .bba-hero::before {
  content: "" !important;
  position: absolute !important;
  top: 16px !important;
  left: 16px !important;
  width: 148px !important;
  height: 24px !important;
  background: var(--ym-rank-svg) left center / contain no-repeat !important;
  pointer-events: none !important;
  z-index: 6 !important;
}

${S} .bba-hero::after {
  content: "" !important;
  position: absolute !important;
  top: 18px !important;
  right: 16px !important;
  width: 108px !important;
  height: 19px !important;
  background: var(--ym-rec-svg) right center / contain no-repeat !important;
  pointer-events: none !important;
  z-index: 6 !important;
}

/* --- 7. 角色圆环栏 (.bba-rail)：豆瓣演职员剧照卡 + 底部选中横条 --- */
${S} .bba-rail {
  padding: 8px 6px 12px !important;
  margin-bottom: 12px !important;
  gap: 9px !important;
  border-radius: 15px !important;
  background: var(--ym-glass-bg) !important;
  border: var(--ym-glass-border) !important;
  box-shadow: var(--ym-sub-shadow) !important;
  backdrop-filter: blur(var(--bba-blur)) saturate(140%) !important;
  -webkit-backdrop-filter: blur(var(--bba-blur)) saturate(140%) !important;
  scrollbar-width: none !important;
}

${S} .bba-rail::-webkit-scrollbar {
  display: none !important;
}

${S} .bba-rail > * {
  position: relative !important;
  padding: 5px 7px 11px !important;
  border-radius: 13px !important;
  background: var(--ym-sub-bg) !important;
  border: var(--ym-sub-border) !important;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.04) !important;
  opacity: 0.72;
  transition: transform 0.18s var(--bba-ease), opacity 0.18s ease, background 0.18s ease !important;
}

${S} .bba-rail > *:hover {
  opacity: 0.96;
  transform: translateY(-1px) !important;
}

${S} .bba-rail > * img {
  border-radius: 9px !important;
  box-shadow: 0 3px 9px rgba(0, 0, 0, 0.10) !important;
}

${S} .bba-rail > *[aria-pressed="true"],
${S} .bba-rail > *[aria-selected="true"],
${S} .bba-rail > *.active,
${S} .bba-rail > *.is-active,
${S} .bba-rail > *.selected,
${S} .bba-rail > *[data-active="true"] {
  opacity: 1 !important;
  background: var(--ym-card-selected-bg) !important;
  border: var(--ym-glass-border) !important;
  box-shadow: var(--ym-glass-shadow) !important;
}

${S} .bba-rail > *[aria-pressed="true"]::after,
${S} .bba-rail > *[aria-selected="true"]::after,
${S} .bba-rail > *.active::after,
${S} .bba-rail > *.is-active::after,
${S} .bba-rail > *.selected::after,
${S} .bba-rail > *[data-active="true"]::after {
  content: "" !important;
  position: absolute !important;
  left: 50% !important;
  bottom: 4px !important;
  transform: translateX(-50%) !important;
  width: 18px !important;
  height: 2.5px !important;
  border-radius: 99px !important;
  background: var(--bba-accent) !important;
  pointer-events: none !important;
}

/* --- 8. 筛选条与表单控件 --- */
${S} .bba-filterbar {
  padding: 8px 10px !important;
  margin-bottom: 14px !important;
  border-radius: 16px !important;
  background: var(--ym-glass-strong) !important;
  border: var(--ym-glass-border) !important;
  box-shadow: var(--ym-glass-shadow) !important;
  backdrop-filter: blur(var(--bba-blur)) saturate(150%) !important;
  -webkit-backdrop-filter: blur(var(--bba-blur)) saturate(150%) !important;
}

${S} .bba-panel input[type="search"],
${S} .bba-panel input[type="text"],
${S} .bba-panel input[type="number"],
${S} .bba-panel textarea {
  background: var(--ym-input-bg) !important;
  border: var(--ym-sub-border) !important;
  border-radius: 99px !important;
  box-shadow: var(--ym-input-shadow) !important;
  color: var(--bba-text-strong) !important;
  font-family: var(--bba-font) !important;
}

${S} .bba-panel textarea {
  border-radius: 13px !important;
}

${S} .bba-panel input::placeholder {
  font-family: var(--bba-serif) !important;
  font-style: italic !important;
  color: var(--bba-dim) !important;
}

${S} .bba-panel select {
  appearance: none !important;
  -webkit-appearance: none !important;
  background: var(--ym-select-arrow) right 10px center / 13px 13px no-repeat, var(--ym-btn-bg) !important;
  border: var(--ym-sub-border) !important;
  border-radius: 99px !important;
  padding-right: 28px !important;
  box-shadow: var(--ym-btn-shadow) !important;
  color: var(--bba-text-strong) !important;
}

${S} .bba-panel input[type="checkbox"] {
  appearance: none !important;
  -webkit-appearance: none !important;
  width: 17px !important;
  height: 17px !important;
  border-radius: 6px !important;
  background: var(--ym-input-bg) !important;
  border: var(--ym-sub-border) !important;
  box-shadow: var(--ym-input-shadow) !important;
  vertical-align: middle !important;
  cursor: pointer !important;
}

${S} .bba-panel input[type="checkbox"]:checked {
  background: var(--ym-check-tick) center / 11px 11px no-repeat, var(--bba-strong-bg) !important;
  border-color: var(--bba-strong-bg) !important;
}

/* --- 9. 分组区块 (.bba-section)：影评档案卡 + 虚线菱形分隔 --- */
${S} .bba-section {
  position: relative !important;
  padding: 12px 11px 14px !important;
  margin: 0 0 18px 0 !important;
  border-radius: 15px !important;
  background: var(--ym-glass-bg) !important;
  border: var(--ym-glass-border) !important;
  box-shadow: var(--ym-glass-shadow) !important;
  backdrop-filter: blur(var(--bba-blur)) saturate(142%) !important;
  -webkit-backdrop-filter: blur(var(--bba-blur)) saturate(142%) !important;
  box-sizing: border-box !important;
}

${S} .bba-section + .bba-section {
  margin-top: 24px !important;
}

${S} .bba-section + .bba-section::before {
  content: "" !important;
  position: absolute !important;
  top: -18px !important;
  left: 0 !important;
  right: 0 !important;
  height: 12px !important;
  background: var(--ym-divider-svg) center / min(260px, 76%) 12px no-repeat !important;
  pointer-events: none !important;
}

${S} .bba-section-head {
  position: relative !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding: 2px 2px 9px 12px !important;
  margin: 0 0 12px 0 !important;
  border-bottom: 1px dashed var(--ym-dashed-line) !important;
  color: var(--bba-text-strong) !important;
  font-weight: 700 !important;
  letter-spacing: 0.4px !important;
}

${S} .bba-section-head::before {
  content: "" !important;
  position: absolute !important;
  left: 0 !important;
  top: 4px !important;
  width: 3.2px !important;
  height: 14px !important;
  border-radius: 99px !important;
  background: var(--bba-accent) !important;
}

${S} .bba-section-head::after {
  content: "ARCHIVE ›" !important;
  margin-left: auto !important;
  padding-left: 10px !important;
  font-family: var(--bba-serif) !important;
  font-style: italic !important;
  font-size: 10px !important;
  font-weight: 500 !important;
  letter-spacing: 1px !important;
  color: var(--bba-dim) !important;
  opacity: 0.8 !important;
}

/* --- 10. 三大截然不同的画廊版式（海报墙 / 35mm胶片卷 / 拍立得画报） --- */
${S} .bba-grid {
  counter-reset: ym-frame;
  gap: var(--bba-gap) !important;
}

${S} .bba-tile {
  counter-increment: ym-frame;
  position: relative !important;
  box-sizing: border-box !important;
  overflow: hidden !important;
  transition: transform 0.22s var(--bba-ease), box-shadow 0.22s var(--bba-ease), border-color 0.2s ease !important;
}

/* 银盐淡雅滤镜（仅影响网格预览，灯箱看原图不偏色） */
${S}[data-ym-tone="silver"] .bba-tile img {
  filter: saturate(0.76) contrast(1.04) brightness(1.02) !important;
}

/* 版式 A：豆瓣电影海报墙（默认：白框装裱 + 右上胶片编号） */
${S}[data-ym-layout="poster"] .bba-tile,
${S}:not([data-ym-layout]) .bba-tile {
  padding: 5px 5px 8px 5px !important;
  border-radius: var(--bba-radius-card) !important;
  background: var(--ym-poster-frame-bg) !important;
  border: var(--ym-glass-border) !important;
  box-shadow: var(--ym-sub-shadow), 0 4px 12px rgba(0, 0, 0, 0.06) !important;
}

${S}[data-ym-layout="poster"] .bba-tile::after,
${S}:not([data-ym-layout]) .bba-tile::after {
  content: "NO." counter(ym-frame, decimal-leading-zero);
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 2px 6px;
  border-radius: 5px;
  background: rgba(38, 38, 42, 0.72);
  color: #FFFFFF;
  font-family: var(--bba-serif);
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.6px;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  pointer-events: none;
  z-index: 4;
}

${S}[data-ym-layout="poster"] .bba-tile img,
${S}:not([data-ym-layout]) .bba-tile img {
  border-radius: 8px !important;
}

/* 版式 B：35mm 电影胶片卷（彻底改写为双侧齿孔暗房胶片带！） */
${S}[data-ym-layout="filmstrip"] .bba-grid {
  display: flex !important;
  flex-direction: column !important;
  gap: 14px !important;
  padding: 12px 18px !important;
  border-radius: 12px !important;
  background: var(--ym-film-bg) !important;
  background-image:
    var(--ym-sprocket-svg),
    var(--ym-sprocket-svg) !important;
  background-position: left 2px top 0, right 2px top 0 !important;
  background-size: 13px 22px, 13px 22px !important;
  background-repeat: repeat-y, repeat-y !important;
  box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.35) !important;
}

${S}[data-ym-layout="filmstrip"] .bba-tile {
  width: 100% !important;
  max-width: 560px !important;
  margin: 0 auto !important;
  padding: 20px 6px 8px 6px !important;
  border-radius: 6px !important;
  background: rgba(255, 255, 255, 0.06) !important;
  border: 1px solid rgba(255, 255, 255, 0.14) !important;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.32) !important;
}

${S}[data-ym-layout="filmstrip"] .bba-tile::before {
  content: "35MM · FRAME " counter(ym-frame, decimal-leading-zero) " · 24FPS";
  position: absolute;
  top: 4px;
  left: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 9px;
  letter-spacing: 1.2px;
  color: var(--ym-film-fg);
  pointer-events: none;
  z-index: 4;
}

${S}[data-ym-layout="filmstrip"] .bba-tile img {
  border-radius: 3px !important;
  max-height: 360px !important;
  object-fit: cover !important;
}

/* 版式 C：拍立得画报册（加宽白底留白 + 衬线手写档案编号） */
${S}[data-ym-layout="polaroid"] .bba-tile {
  padding: 7px 7px 28px 7px !important;
  border-radius: 6px !important;
  background: var(--ym-card-selected-bg) !important;
  border: var(--ym-glass-border) !important;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.95) !important;
}

${S}[data-ym-layout="polaroid"] .bba-tile::after {
  content: "ARCHIVE #" counter(ym-frame, decimal-leading-zero);
  position: absolute;
  left: 0;
  right: 0;
  bottom: 7px;
  text-align: center;
  font-family: var(--bba-serif);
  font-style: italic;
  font-size: 10px;
  letter-spacing: 1.1px;
  color: var(--bba-dim);
  pointer-events: none;
  z-index: 4;
}

${S}[data-ym-layout="polaroid"] .bba-tile img {
  border-radius: 3px !important;
}

${S} .bba-tile:hover {
  transform: translateY(-2.5px) !important;
  box-shadow: var(--ym-poster-shadow) !important;
}

/* --- 11. 画卷（漫画）视图 (.bba-scroll-view) --- */
${S} .bba-scroll-view {
  color: var(--bba-text) !important;
  font-family: var(--bba-font) !important;
}

${S} .bba-scroll-view .bba-tile,
${S} .bba-scroll-view article,
${S} .bba-scroll-view section {
  background: var(--ym-glass-bg) !important;
  border: var(--ym-glass-border) !important;
  border-radius: 14px !important;
  box-shadow: var(--ym-glass-shadow) !important;
  backdrop-filter: blur(var(--bba-blur)) saturate(142%) !important;
  -webkit-backdrop-filter: blur(var(--bba-blur)) saturate(142%) !important;
}

/* --- 12. JS 注入组件 ②：手机端原生风格「底部毛玻璃浮岛导航栏」(.ym-float-dock) --- */
${S} .ym-float-dock {
  position: absolute;
  left: 50%;
  bottom: 12px;
  transform: translateX(-50%);
  z-index: 40;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 7px;
  border-radius: 99px;
  background: var(--ym-glass-strong);
  border: var(--ym-glass-border);
  box-shadow: var(--ym-glass-shadow), 0 10px 28px rgba(0, 0, 0, 0.14);
  backdrop-filter: blur(calc(var(--bba-blur) + 4px)) saturate(165%);
  -webkit-backdrop-filter: blur(calc(var(--bba-blur) + 4px)) saturate(165%);
  max-width: calc(100% - 20px);
  box-sizing: border-box;
}

${S} .ym-dock-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 32px;
  padding: 0 12px;
  border: none;
  border-radius: 99px;
  background: transparent;
  color: var(--bba-text);
  font-family: var(--bba-font);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.18s ease, color 0.18s ease, transform 0.15s var(--bba-ease);
}

${S} .ym-dock-btn svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

${S} .ym-dock-btn:hover {
  background: var(--bba-accent-soft);
  color: var(--bba-text-strong);
}

${S} .ym-dock-btn:active {
  transform: scale(0.95);
}

${S} .ym-dock-btn.is-active {
  background: var(--bba-strong-bg);
  color: var(--bba-strong-text);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.18);
}

/* --- 13. 大图灯箱 (.bba-lb)：影幕放映厅全屏取景框 --- */
${S} .bba-lb {
  background: var(--bba-lb-bg) !important;
  backdrop-filter: blur(calc(var(--bba-blur) + 6px)) saturate(145%) !important;
  -webkit-backdrop-filter: blur(calc(var(--bba-blur) + 6px)) saturate(145%) !important;
  color: var(--bba-lb-text) !important;
}

${S} .bba-lb-bar {
  background: var(--ym-glass-strong) !important;
  border-bottom: var(--ym-glass-border) !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06) !important;
  backdrop-filter: blur(var(--bba-blur)) saturate(155%) !important;
  -webkit-backdrop-filter: blur(var(--bba-blur)) saturate(155%) !important;
}

${S} .bba-lb-stage {
  position: relative !important;
}

${S} .bba-lb-stage::before {
  content: "" !important;
  position: absolute !important;
  inset: 10px !important;
  background: var(--ym-lb-frame-svg) center / 100% 100% no-repeat !important;
  pointer-events: none !important;
  z-index: 2 !important;
}

${S} .bba-lb-stage::after {
  content: "" !important;
  position: absolute !important;
  top: 22px !important;
  left: 22px !important;
  width: 108px !important;
  height: 19px !important;
  background: var(--ym-rec-svg) left center / contain no-repeat !important;
  opacity: 0.78 !important;
  pointer-events: none !important;
  z-index: 2 !important;
}

${S} .bba-lb-stage img {
  border-radius: 10px !important;
  box-shadow: var(--ym-poster-shadow) !important;
}

${S} .bba-lb-dock {
  background: var(--ym-glass-strong) !important;
  border: var(--ym-glass-border) !important;
  border-radius: 18px !important;
  box-shadow: var(--ym-glass-shadow) !important;
  backdrop-filter: blur(calc(var(--bba-blur) + 2px)) saturate(155%) !important;
  -webkit-backdrop-filter: blur(calc(var(--bba-blur) + 2px)) saturate(155%) !important;
}

${S} .bba-lb-drawer {
  background: var(--ym-glass-strong) !important;
  border-left: var(--ym-glass-border) !important;
  box-shadow: var(--ym-glass-shadow) !important;
  backdrop-filter: blur(calc(var(--bba-blur) + 4px)) saturate(155%) !important;
  -webkit-backdrop-filter: blur(calc(var(--bba-blur) + 4px)) saturate(155%) !important;
  color: var(--bba-text) !important;
}

/* --- 14. 手机端优先排版适配 --- */
@media (max-width: 640px) {
  ${S} {
    --bba-radius-panel: 14px;
    --bba-radius-card: 11px;
    --bba-radius-btn: 9px;
    --bba-gap: 8px;
    --bba-tile-min: 112px;
    --bba-hero-h: 188px;
  }

  ${S} .bba-scroll {
    padding: 10px 8px 80px !important;
  }

  ${S} .ym-cinema-masthead {
    padding: 10px 10px 9px;
    border-radius: 14px;
  }

  ${S} .ym-brand-sub {
    display: none;
  }

  ${S} .ym-dock-btn {
    padding: 0 9px;
    font-size: 11px;
  }

  ${S} .bba-section {
    padding: 10px 8px 12px !important;
    border-radius: 13px !important;
  }

  ${S}[data-ym-layout="poster"] .bba-tile,
  ${S}:not([data-ym-layout]) .bba-tile {
    padding: 4px 4px 6px 4px !important;
  }

  ${S}[data-ym-layout="polaroid"] .bba-tile {
    padding: 5px 5px 24px 5px !important;
  }

  ${S} .bba-lb-stage::before {
    inset: 6px !important;
  }

  ${S} .bba-lb-stage::after {
    top: 16px !important;
    left: 16px !important;
    width: 94px !important;
  }
}
`.trim();
  }

  // =========================================================================
  // 5. JS 交互增强层（仅当 data-skin="yingmu-cinema" 激活时挂载，切皮肤立即卸载）
  // =========================================================================
  function stopBubble(el) {
    ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((evt) => {
      el.addEventListener(evt, (e) => e.stopPropagation(), { passive: evt !== 'click' });
    });
  }

  function safeReadStats(api) {
    let total = 0;
    let favs = 0;
    let works = 0;
    try { total = Number(api?.count?.() || 0); } catch (_) {}
    try {
      const f = api?.favorites?.();
      favs = Array.isArray(f) ? f.length : 0;
    } catch (_) {}
    try {
      const w = api?.scrollWorks?.();
      works = Array.isArray(w) ? w.length : 0;
    } catch (_) {}
    const favRate = total > 0 ? Math.min(100, Math.round((favs / total) * 100)) : 0;
    // 基于珍藏比例与馆藏数量生成 8.6 ~ 9.8 的影幕评分感数字
    const score = total === 0 ? '9.0' : Math.min(9.8, 8.8 + (favRate / 100) * 0.9 + Math.min(0.1, total / 500)).toFixed(1);
    return { total, favs, works, favRate, score };
  }

  function applyRootAttrs(root) {
    if (!root) return;
    root.setAttribute('data-ym-layout', state.layout);
    root.setAttribute('data-ym-tone', state.tone);
  }

  function clearRootAttrs(root) {
    if (!root) return;
    root.removeAttribute('data-ym-layout');
    root.removeAttribute('data-ym-tone');
  }

  function unmountUi(root) {
    if (!root) return;
    root.querySelectorAll('.ym-cinema-masthead, .ym-float-dock').forEach((el) => el.remove());
    clearRootAttrs(root);
  }

  function updateMastheadStats(root, api) {
    const masthead = root?.querySelector('.ym-cinema-masthead');
    if (!masthead) return;
    const stats = safeReadStats(api);
    const scoreEl = masthead.querySelector('[data-ym-score]');
    const totalEl = masthead.querySelector('[data-ym-total]');
    const favEl = masthead.querySelector('[data-ym-fav]');
    const worksEl = masthead.querySelector('[data-ym-works]');
    const bar5 = masthead.querySelector('[data-ym-bar="5"]');
    const bar4 = masthead.querySelector('[data-ym-bar="4"]');
    if (scoreEl) scoreEl.textContent = stats.score;
    if (totalEl) totalEl.textContent = String(stats.total);
    if (favEl) favEl.textContent = `${stats.favs} (${stats.favRate}%)`;
    if (worksEl) worksEl.textContent = String(stats.works);
    if (bar5) bar5.style.width = `${Math.max(48, Math.min(92, 62 + Math.round(stats.favRate * 0.3)))}%`;
    if (bar4) bar4.style.width = `${Math.max(18, Math.min(46, 36 - Math.round(stats.favRate * 0.15)))}%`;
  }

  function buildMasthead(root, api) {
    const el = _doc.createElement('div');
    el.className = 'ym-cinema-masthead';
    el.innerHTML = `
      <div class="ym-masthead-top">
        <div class="ym-brand-wrap">
          <span class="ym-brand-title">YINGMU</span>
          <span class="ym-brand-sub">影幕放映厅 · 胶片档案</span>
        </div>
        <div class="ym-masthead-actions">
          <button type="button" class="ym-mini-btn" data-ym-action="toggle-score" aria-expanded="${state.scoreOpen ? 'true' : 'false'}">
            <span>馆藏评分</span>
            <span class="ym-chev-wrap">${ICONS.chevron.replace('<svg', '<svg class="ym-chev"')}</span>
          </button>
          <button type="button" class="ym-mini-btn" data-ym-action="refresh" title="重新扫描柏宝绘目录">
            ${ICONS.refresh}
            <span>刷新</span>
          </button>
        </div>
      </div>

      <div class="ym-score-card ${state.scoreOpen ? 'is-open' : ''}">
        <div class="ym-score-upper">
          <div class="ym-score-left">
            <span class="ym-score-label">影幕评分</span>
            <span class="ym-score-num" data-ym-score>9.4</span>
            <span class="ym-score-stars">${ICONS.star.repeat(5)}</span>
          </div>
          <div class="ym-score-bars">
            <div class="ym-bar-row"><span>5星</span><div class="ym-bar-track"><div class="ym-bar-fill" data-ym-bar="5" style="width:74%"></div></div></div>
            <div class="ym-bar-row"><span>4星</span><div class="ym-bar-track"><div class="ym-bar-fill" data-ym-bar="4" style="width:28%;opacity:.62"></div></div></div>
            <div class="ym-bar-row"><span>3星</span><div class="ym-bar-track"><div class="ym-bar-fill" style="width:10%;opacity:.36"></div></div></div>
          </div>
        </div>
        <div class="ym-score-stats">
          <div class="ym-stat-cell"><b data-ym-total>0</b>帧馆藏</div>
          <div class="ym-stat-cell"><b data-ym-fav>0</b>珍藏</div>
          <div class="ym-stat-cell"><b data-ym-works>0</b>部画卷</div>
        </div>
      </div>

      <div class="ym-control-ribbon">
        <div class="ym-seg-group" role="group" aria-label="画廊版式">
          <button type="button" class="ym-seg-btn ${state.layout === 'poster' ? 'is-active' : ''}" data-ym-set-layout="poster">海报墙</button>
          <button type="button" class="ym-seg-btn ${state.layout === 'filmstrip' ? 'is-active' : ''}" data-ym-set-layout="filmstrip">胶片卷</button>
          <button type="button" class="ym-seg-btn ${state.layout === 'polaroid' ? 'is-active' : ''}" data-ym-set-layout="polaroid">画报册</button>
        </div>
        <div class="ym-seg-group" role="group" aria-label="影院影调">
          <button type="button" class="ym-seg-btn ${state.tone === 'normal' ? 'is-active' : ''}" data-ym-set-tone="normal">原色</button>
          <button type="button" class="ym-seg-btn ${state.tone === 'silver' ? 'is-active' : ''}" data-ym-set-tone="silver">银盐</button>
        </div>
      </div>
    `;

    stopBubble(el);

    const scoreBtn = el.querySelector('[data-ym-action="toggle-score"]');
    const scoreCard = el.querySelector('.ym-score-card');
    if (state.scoreOpen) scoreBtn?.classList.add('is-open');

    scoreBtn?.addEventListener('click', () => {
      state.scoreOpen = !state.scoreOpen;
      savePrefs(state);
      scoreCard?.classList.toggle('is-open', state.scoreOpen);
      scoreBtn.classList.toggle('is-open', state.scoreOpen);
      scoreBtn.setAttribute('aria-expanded', state.scoreOpen ? 'true' : 'false');
      updateMastheadStats(root, api);
    });

    el.querySelector('[data-ym-action="refresh"]')?.addEventListener('click', () => {
      try { api?.refresh?.(); } catch (_) {}
      setTimeout(() => updateMastheadStats(root, api), 400);
    });

    el.querySelectorAll('[data-ym-set-layout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-ym-set-layout');
        if (!next) return;
        state.layout = next;
        savePrefs(state);
        applyRootAttrs(root);
        el.querySelectorAll('[data-ym-set-layout]').forEach((b) =>
          b.classList.toggle('is-active', b === btn)
        );
      });
    });

    el.querySelectorAll('[data-ym-set-tone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-ym-set-tone');
        if (!next) return;
        state.tone = next;
        savePrefs(state);
        applyRootAttrs(root);
        el.querySelectorAll('[data-ym-set-tone]').forEach((b) =>
          b.classList.toggle('is-active', b === btn)
        );
      });
    });

    return el;
  }

  function buildFloatDock(root, api) {
    const dock = _doc.createElement('nav');
    dock.className = 'ym-float-dock';
    dock.setAttribute('aria-label', '影幕快捷导航');
    dock.innerHTML = `
      <button type="button" class="ym-dock-btn" data-ym-nav="album">${ICONS.album}<span>影集</span></button>
      <button type="button" class="ym-dock-btn" data-ym-nav="scroll">${ICONS.scroll}<span>画卷</span></button>
      <button type="button" class="ym-dock-btn" data-ym-nav="voice">${ICONS.voice}<span>留声</span></button>
      <button type="button" class="ym-dock-btn" data-ym-nav="top" title="回到顶部">${ICONS.top}</button>
      <button type="button" class="ym-dock-btn" data-ym-nav="settings" title="相册设置">${ICONS.settings}</button>
    `;

    stopBubble(dock);

    const setNavActive = (key) => {
      dock.querySelectorAll('[data-ym-nav]').forEach((b) => {
        const k = b.getAttribute('data-ym-nav');
        b.classList.toggle('is-active', k === key);
      });
    };

    dock.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ym-nav]');
      if (!btn) return;
      const action = btn.getAttribute('data-ym-nav');
      if (action === 'album') {
        try { api?.open?.({ view: 'album' }); } catch (_) {}
        setNavActive('album');
      } else if (action === 'scroll') {
        try { api?.open?.({ view: 'scroll' }); } catch (_) {}
        setNavActive('scroll');
      } else if (action === 'voice') {
        try { api?.openVoice?.(); } catch (_) {}
        setNavActive('voice');
      } else if (action === 'top') {
        const scroller = root.querySelector('.bba-scroll');
        scroller?.scrollTo?.({ top: 0, behavior: 'smooth' });
      } else if (action === 'settings') {
        try { api?.settings?.(); } catch (_) {}
      }
    });

    return dock;
  }

  function syncActiveViewOnDock(root) {
    const dock = root?.querySelector('.ym-float-dock');
    if (!dock) return;
    const hasScrollView = Boolean(root.querySelector('.bba-scroll-view'));
    const activeKey = hasScrollView ? 'scroll' : 'album';
    dock.querySelectorAll('[data-ym-nav]').forEach((b) => {
      const k = b.getAttribute('data-ym-nav');
      if (k === 'album' || k === 'scroll') {
        b.classList.toggle('is-active', k === activeKey);
      }
    });
  }

  function syncUi(api) {
    const root = _doc.querySelector('.bba-root');
    if (!root) return;

    const isActive = root.getAttribute('data-skin') === SKIN_ID;
    if (!isActive) {
      unmountUi(root);
      return;
    }

    applyRootAttrs(root);

    const scrollBox = root.querySelector('.bba-scroll');
    if (scrollBox && !scrollBox.querySelector('.ym-cinema-masthead')) {
      scrollBox.prepend(buildMasthead(root, api));
    }

    const panel = root.querySelector('.bba-panel');
    if (panel && !panel.querySelector('.ym-float-dock')) {
      panel.appendChild(buildFloatDock(root, api));
    }

    updateMastheadStats(root, api);
    syncActiveViewOnDock(root);
  }

  // =========================================================================
  // 6. 注册皮肤并启动 DOM 监听（切皮肤自动启停，热重载零残留）
  // =========================================================================
  function mount(api) {
    if (!api || typeof api.registerSkin !== 'function') return;

    const css = buildCss();
    const styleId = `bba-skin-${SKIN_ID}`;
    const existing = typeof api.skins === 'function' ? api.skins() : [];
    const registered = Array.isArray(existing) && existing.some((s) => s && s.id === SKIN_ID);

    if (!registered) {
      try {
        api.registerSkin({
          id: SKIN_ID,
          name: SKIN_NAME,
          hint: SKIN_HINT,
          css,
        });
      } catch (_) {}
    }

    const styleEl = _doc.getElementById(styleId);
    if (styleEl && styleEl.textContent !== css) {
      styleEl.textContent = css;
    }

    let rafId = 0;
    const scheduleSync = () => {
      if (rafId) return;
      rafId = _host.requestAnimationFrame(() => {
        rafId = 0;
        syncUi(api);
      });
    };

    const observer = new _host.MutationObserver(scheduleSync);
    observer.observe(_doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-skin', 'data-mode'],
    });

    addDisposer(() => {
      observer.disconnect();
      if (rafId) _host.cancelAnimationFrame(rafId);
      const root = _doc.querySelector('.bba-root');
      unmountUi(root);
    });

    syncUi(api);
  }

  if (_album) {
    mount(_album);
  } else {
    const onReady = () => {
      if (_host.STBaiBaiAlbum) mount(_host.STBaiBaiAlbum);
    };
    _host.addEventListener('st-baibai-album:ready', onReady, { once: true });
    addDisposer(() => _host.removeEventListener('st-baibai-album:ready', onReady));
  }
})();