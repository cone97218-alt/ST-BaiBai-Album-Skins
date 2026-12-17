# 柏宝绘相册 · 外置皮肤仓库（ST-BaiBai-Album-Skins）

这是一个**零构建、免改相册源码**的独立皮肤仓库。只要把做好的皮肤文件上传到本仓库的 `skins/` 目录，手机端与电脑端的酒馆就能通过加载器自动同步生效。

---

## 一、如何上传一个新皮肤（无需电脑打包）

1. 打开本仓库的 `skins/` 目录 → 点右上角 **Add file → Upload files**（或 **Create new file**）。
2. 上传以下任意一种格式的皮肤文件：
   - **纯样式皮肤（推荐，`.json`）**：文件名如 `my-paper.json`，格式：
     ```json
     {
       "id": "my-paper",
       "name": "复古手账",
       "hint": "暖色纸感 + 细边框",
       "css": ".bba-root[data-skin=\"my-paper\"] { --bba-radius-card: 10px; } ..."
     }
     ```
   - **带交互脚本的皮肤（`.js`）**：文件名如 `my-widget.js`，加载器会自动传入 `album`（即 `window.STBaiBaiAlbum`）、`host`、`doc`，直接在里面调用 `album.registerSkin(...)` 或相册公开接口即可。
3. 提交到 `main` 分支后，重启酒馆或刷新页面，加载器会自动拉取 `skins/` 下的全部 `.json` 与 `.js` 文件，新皮肤会直接出现在 **「相册设置 → 皮肤」** 里。

> 注：`skins/` 下以 `.sample` 结尾的文件仅作模板参考，不会被加载。

---

## 二、手机端 / 电脑端如何安装加载器

1. 打开 SillyTavern → **酒馆助手（Tavern Helper）** → **导入脚本**；
2. 导入本仓库的 [`loader/album-skins-loader.json`](loader/album-skins-loader.json) 并启用即可；
3. 如需在控制台立即强制拉取刚上传的皮肤，可执行 `STBaiBaiAlbumSkinsLoader.reload()`。

---

## 三、给 AI 用来写皮肤的完整提示词

见 [`PROMPT.md`](PROMPT.md)。
