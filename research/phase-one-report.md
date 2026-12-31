# BodyGuide 阶段一勘察验收报告

- 目标：在不改写、不发布原站的前提下，完成 BodyGuide 的首页、模型、交互、内容、设计令牌和移动布局勘察。
- 观测版本：首页和源码固定指纹 `6ef8ac721a41c05a4d579177af356dc1c6347d54`；实时页面在 2026-12-30 用 Chrome 159 打开。
- 产物目录：`research/`；截图：`research/screenshots/`；下载证据：`research/evidence/`。

## 九项勘察结果

| # | 结论 | 证据 |
|---:|---|---|
| 01 人体真实外观 | `VERIFIED`（截图/运行） | `1366-p.png`、`1366-m.png`、`1366-o.png`、`1366-chest.png`、`390-m-detail.png`；中央模型为可旋转、可聚焦的 Three.js WebGL 3D 人体。 |
| 02 三维模型实现 | `VERIFIED`（源码/网络） | `app.js` 导入 Three.js，创建 WebGLRenderer/Raycaster/ShaderMaterial；`body.bin` HTTP 200、3,132,939 bytes，4 层模型。 |
| 03 18 块肌肉 | `VERIFIED`（源码/运行） | `guides.js` `MUS` 18 项；`inventory.json` 对每项动态打开并读到标题/标签/TOC。 |
| 04 23 个器官 | `VERIFIED`（源码/运行） | `guides.js` `ORG` 23 项；`inventory.json` 对每项动态打开并读到标题/标签/TOC。 |
| 05 15 种疼痛 | `VERIFIED`（源码/运行） | `places.js` 15 个 pain places；`PAIN` 14 项 + `GUIDE.back`；15 项均动态打开。 |
| 06 三个导航交互 | `VERIFIED`（运行） | `What hurts/Muscles/Organs` 实际切换模型层、按钮 active、提示文案和 chips；截图 `1366-p/m/o.png`。 |
| 07 详情页面 | `VERIFIED`（对象路径） | 56 对象均走 `go -> panel(k,0)`，读取预览；详情完整内容走 `guide(k)`/`panel(k,1)`，未逐项滚到底部。 |
| 08 CSS/字体 | `VERIFIED`（源码/计算样式） | Archivo、CSS variables、组件尺寸和断点见 `design-tokens.md`；Chrome 采集了计算样式。 |
| 09 移动端 | `VERIFIED`（运行） | 375/390/430/768/1024/1920 实测；无横向溢出；移动详情为底部抽屉；截图见 `screenshots/`。 |

## 核心运行事实

- 原站默认展示的是 `Insert link` 解锁按钮；点击完整指南会弹出 X 链接输入 dialog。截图：`1366-dialog.png`。
- 原站 pain 预览在 Chest 处有红色急救提示；`1366-chest.png` 显示右侧详情面板和红色 `Call 911 or 112 if`。
- 原站 mobile 390：logo + Insert link 在顶部，标题居中，模型中部，What hurts/Muscles/Organs 固定底部，pain chips 在最底部横向滚动，详情抽屉覆盖下半屏。
- 原站 1024/1920：详情面板是右侧白色栏，模型区域保留在左侧。

## 证据命令与结果

- `python urllib.request` 下载 `https://bodyguide.tech/`、固定 commit 资源：HTTP 200，源码和脚本保存于 `research/evidence/`。
- `curl -L ... body.bin`：退出码 0；下载 3,132,939 bytes；gzip 解压后 9,350,801 bytes。
- `node observe.mjs`：退出码 0；Chrome 159；首页 ready；HTML、Three.js、模型、脚本均 HTTP 200；截图写入 `research/screenshots/`。
- `node observe.mjs inventory`：退出码 0；15 pain + 18 muscle + 23 organ 全部打开，结果写入 `inventory.json`。
- `node observe.mjs mobile`：退出码 0；375/390/430/768/1024/1920 视口采集，结果写入 `mobile.json`。

## 未完成/需要确认

1. 真实原站截图已足够进入实现，但仍未做像素级逐点 diff；下一阶段再做。
2. 56 个对象已运行打开预览，完整正文未逐页人工审校；实现阶段应采用真实数据映射，并对未翻译内容标注 `NOT VERIFIED`，不把自写内容冒充原站原文。
3. 原站的 X 解锁流程与用户新的要求冲突：中文版按用户要求**直接打开完整指南，不需要解锁**。
4. 许可边界必须保留：若复用 Z-Anatomy/BodyParts3D 模型，需要公开归属、修改说明和 CC BY-SA 4.0 条件；否则使用清晰标记的替代模型，不声称高保真原模型。
5. 当前 `research/evidence/` 含原站模型和脚本缓存，仅作为本地勘察证据；进入产品实现前要单独决定是否保留、隔离或删除，不能无说明地随产品部署。

**阶段结论：`VERIFIED`（勘察报告与运行证据已完成），实现阶段 `OPEN`，等待用户确认后再开始第二阶段。**
