# BodyGuide 第六阶段：PRD 首页视觉重构与模型保护验收

## 范围

本阶段实现 PRD 第一阶段首页，不改 3D 模型内部实现：

- 首页 Header / 一级导航 / 搜索入口
- 编辑式 Hero 与暖白视觉基础
- 人体图谱外围说明与编号部位索引
- 动作百科、运动科学、训练计划、恢复与营养入口
- 精选内容与页脚
- 移动导航、全屏 iframe 图谱与返回首页路径

模型保护：旧 `index.html` 复制为 `atlas.html`，模型 Canvas、`app.js`、`anatomy.js`、`layers.js`、`body.bin` 与 `public/three*.js` 的 SHA-256 在 `research/home-audit/before/guard.json` 和 `after/guard.json` 一致。首页只通过 iframe、`post-free` anchor、`atlas-nav.js` 的外围列表控制，不改模型 DOM 及内部 JavaScript。

## 视觉决策

- 暖白 `#f7f7f5`、纯白内容面、黑 `#171717`，黑白摄影为主，避免健身 SaaS 卡片墙。
- 中文大标题用本地 `editorial/serif.woff` 子集（Noto Serif SC，OFL），正文使用系统中文字体。
- Hero 是文字 + 黑白人体摄影 + 小幅训练摄影 + Gray’s Anatomy 线稿的非对称三图板。
- “人体图谱”保留独立全屏模型入口；模型区域只由 atlas 原有样式和脚本控制。
- 未有真实站内内容的训练计划/营养入口只链接到公开 NHS/MedlinePlus 资料，不伪造文章卡片。

## 实测

- 基线和改版均用隔离 Chrome 159，9 个视口：1366/1440/1280/1024/768/375/430/320/390。
- `node research/home-check.mjs before`、`node research/home-check.mjs after`：均退出 0。
- 每个视口均记录模型尺寸、canvas 真实尺寸、资源哈希和截图；`research/home-audit/{before,after}/`。
- 模型文件、脚本、数据和 `atlas` stage 片段哈希一致；关键固定点选仍为 head/chest/belly；移动 touch 记录存在。
- 加载失败护栏：通过阻断 `body.bin` 后，canvas 隐藏并显示失败信息；直接选择 chips 仍打开 chest 详情。
- 前端脚本 `node --check editorial/home.js editorial/atlas-nav.js` 通过；`git diff --check` 通过。
- 首页 HTTP 静态资源核对：`index.html`、`atlas.html`、`editorial/home.css`、`editorial/home.js`、`editorial/atlas.css`、`public/body.bin`、Three.js 均可被本地服务器返回。

## 尚未做/边界

- 本阶段不更改原有 GitHub Pages，尚未远程发布。
- 首页用了 Pexels 图片缓存，相关照片许可证说明仍需在下一次发布前补进 `CREDITS.md`；当前素材目录仅为本地实现证据。
- iframe 方案让图谱拥有独立滚动/焦点上下文；这是保护模型内部实现的刻意取舍，不是把模型重排进首页 DOM。
- Chrome 动态实测由 Lead 完成；verification role 的独立浏览器 CDP 不可用，独立动态验收为 `INCONCLUSIVE`。
