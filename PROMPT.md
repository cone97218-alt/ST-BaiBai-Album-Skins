# 写给 AI 的提示词：为「柏宝绘相册（ST-BaiBai-Album-Skins）」编写外置皮肤

你可以直接复制下面这段完整提示词发给 AI，并在最后补上一句你想要的风格描述（例如“帮我写一套复古黑胶唱片风的皮肤，输出 `.json` 格式”）：

---

```markdown
你正在为 SillyTavern 的「柏宝绘相册（ST-BaiBai-Album）」编写一个**外置皮肤**，成品将直接上传到独立仓库 `ST-BaiBai-Album-Skins` 的 `skins/` 目录，由加载器自动注入生效。

## 一、输出格式（二选一）

### 方式 A：纯 CSS 皮肤（推荐，输出为 `skins/<skin-id>.json`）
直接输出合法 JSON 对象，字段如下：
- `id`：2~40 位英文/数字/短横线/下划线（正则 `^[a-zA-Z0-9_-]{2,40}$`），不可与内置 `gallery` / `magazine` / `sheet` 重名；
- `name`：设置面板显示的中文皮肤名；
- `hint`：一句话说明；
- `css`：完整 CSS 字符串，所有规则必须以 `.bba-root[data-skin="<id>"]` 开头。

### 方式 B：带 JS 扩展逻辑的皮肤（输出为 `skins/<skin-id>.js`）
加载器执行该脚本时会自动注入三个变量：
- `album`：`window.STBaiBaiAlbum` 实例
- `host`：宿主窗口 `window`
- `doc`：宿主 `document`
直接调用 `album.registerSkin({ id, name, hint, css })` 即可，**不需要**自己再写等待事件或热更新代码。
如额外挂载了全局事件/DOM，务必通过 `host` 操作、禁止使用 `alert / confirm / prompt` 与彩色 Emoji。

---

## 二、明暗双态与 CSS 变量规范

相册根节点挂有双属性：
`.bba-root[data-skin="<id>"][data-mode="light" | "dark"]`

- **结构、圆角、排版、网格密度**：写在 `.bba-root[data-skin="<id>"]` 下；
- **浅色/深色配色**：分别写在 `.bba-root[data-skin="<id>"][data-mode="light"]` 和 `.bba-root[data-skin="<id>"][data-mode="dark"]` 下，确保用户切换日夜模式时都不会文字看不清或刺眼。

### 可覆盖的核心 CSS 变量（定义在 `.bba-root`）
- **墨色与文字**：`--bba-ink-rgb`（纯数字 RGB 三元组，如 `28, 25, 23`）、`--bba-text`、`--bba-text-strong`、`--bba-dim`
- **面板与背景**：`--bba-panel-bg`（建议带 0.94~0.98 不透明度防透底重影）、`--bba-panel-solid`、`--bba-panel-border`、`--bba-scrim`、`--bba-bar-bg`、`--bba-toast-bg`、`--bba-strong-bg`、`--bba-strong-text`
- **强调色**：`--bba-accent`、`--bba-accent-rgb`、`--bba-accent-soft`、`--bba-accent-line`
- **灯箱独立色板**：`--bba-lb-bg`、`--bba-lb-panel`、`--bba-lb-ink-rgb`、`--bba-lb-text`
- **圆角与布局**：`--bba-radius-panel`、`--bba-radius-card`、`--bba-radius-btn`、`--bba-gap`、`--bba-tile-min`、`--bba-hero-h`
- **动效与字体**：`--bba-blur`、`--bba-ease`、`--bba-font`、`--bba-serif`

---

## 三、稳定 DOM 锚点类名

- **主容器与顶栏**：`.bba-root`、`.bba-panel`、`.bba-head`、`.bba-scroll`
- **相册主页**：`.bba-hero`（轮播头条）、`.bba-rail`（角色圆环栏）、`.bba-filterbar`（筛选条）、`.bba-section`、`.bba-section-head`、`.bba-grid`、`.bba-tile`
- **画卷（漫画）视图**：`.bba-scroll-view`（作品架、章节列表都在此容器下，可直接用 `.bba-root[data-skin="<id>"] .bba-scroll-view` 统一换肤）
- **大图灯箱**：`.bba-lb`、`.bba-lb-bar`、`.bba-lb-stage`、`.bba-lb-dock`、`.bba-lb-drawer`

---

## 四、`album`（`STBaiBaiAlbum`）可用公开接口（仅方式 B 需要时调用）
- `album.open(opts?)` / `album.openScroll(floor?)` / `album.openVoice()` / `album.close()` / `album.toggle()`
- `album.setScrollSkin('grid' | 'list')` / `album.setReaderMode('flip' | 'strip')`
- `album.count()` / `album.favorites()` / `album.scrollWorks()` / `album.ensureScrollWorks()` / `album.skins()`
```
