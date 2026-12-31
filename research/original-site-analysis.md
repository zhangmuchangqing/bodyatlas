# BodyGuide 原站逆向分析（阶段一）

- 目标站点：<https://bodyguide.tech/>
- 观测时间：2026-12-30（Asia/Shanghai）
- 观测方式：`web_fetch`、Python `urllib`、`curl` 下载首页/脚本/模型，静态源码分析；随后用隔离临时 profile 的 Chrome 159 实际打开原站，在 1366/1024/768/430/390/375/1920 CSS 视口采集截图并驱动按钮/面板。
- 版本指纹：首页 preload 指向 `GalianoAI/bodyguide@6ef8ac721a41c05a4d579177af356dc1c6347d54`；同一 commit 的 `index.html`、`app.js`、`guides.js`、`places.js`、`body.bin` 已保存到 `research/evidence/` 作为可复核证据。

## 已验证的产品结构

1. 单页、无构建步骤：原仓库 README 明确写明 one page / no build step。
2. 主入口由三个模式组成：`What hurts`（`p`）、`Muscles`（`m`）、`Organs`（`o`）。`app.js` 的 `setMode()` 更新 `body.dataset.m`、按钮 `aria-pressed`、身体模型显隐和 chips。
3. 主舞台是全屏 `<canvas id="cv">`，`role="application"`，`tabindex="0"`，ARIA 名称为“A 3D human body. Tap a place on it, or use the buttons”。
4. 交互流程：模式切换 → 3D 模型点击/拖动/按钮选择 → `go(k)` 设置目标、旋转、缩放、隐藏层和高亮 → `panel(k, 0)` 打开详情预览；点击 `Open the full guide, $0` 后显示完整指南（非付费门控在默认 `GATE=link` 下仍需要 X 链接/关注流程）。
5. 详情在桌面端为右侧/覆盖面板 `#pn`，移动端 CSS 将其改成底部抽屉：`top:auto; left:0; width:auto; height:56%; border-radius:18px 18px 0 0; transform:translateY(102%)`。
6. 身体部位 chips 由 `places.js` 的 `CHIPS` 与 `GR[mode]` 生成，不是静态复制的按钮；疼痛模式的主列表有 15 个地方。

## 已确认的品牌、文案和数据规模

- 页面标题：`bodyguide. The guide to your body`
- SEO 描述：`Tap any muscle, organ or sore spot on a 3D body. How to train it, what kills it, and when to run to a doctor. Free.`
- 主标题：`Guide to your body.`
- 介绍：`How to train it, what kills it, and when to run to a doctor.`
- 规模：`18 muscles, 23 organs, 15 pains. Free.`
- 免责声明：`Not a doctor. In an emergency call 911 or 112.`
- 模型署名：`Body: Z-Anatomy and BodyParts3D, CC BY-SA 4.0`
- 资源/许可：原仓库 README 还列出 three.js（MIT）、Archivo（OFL）、Everkinetic exercise drawings（CC BY-SA 4.0），健康资料链接到 NHS、NHS inform、US National Eye Institute、Chartered Society of Physiotherapy。

## 九项勘察状态

| 编号 | 任务 | 状态 | 证据/缺口 |
|---|---|---|---|
| 01 | 人体图谱真实外观 | `INCONCLUSIVE` | 源码确认全屏 3D Canvas、着色器和 4 层模型；没有本环境生成的原站截图。用户提供的两张截图可作为视觉参考，但不是本次浏览器实测证据。 |
| 02 | 三维模型具体实现 | `VERIFIED`（源码） | `app.js` 导入 `three.module.min.js`，创建 `WebGLRenderer`、`Scene`、`PerspectiveCamera`、`Raycaster`，读取 gzip `body.bin`，支持 drag / wheel / pointer hit。 |
| 03 | 18 块肌肉清单 | `VERIFIED`（源码） | `guides.js` `MUS` 对象有 18 项，清单见 `content-inventory.md`。 |
| 04 | 23 个器官清单 | `VERIFIED`（源码） | `guides.js` `ORG` 对象有 23 项，清单见 `content-inventory.md`。 |
| 05 | 15 种疼痛 | `VERIFIED`（源码） | `places.js` pain places 有 15 项；`guides.js` 的 `PAIN` 有 14 项，`back` 作为 `GUIDE.back` 单独实现，合计 15。 |
| 06 | 三个导航实际交互 | `VERIFIED`（源码） | `setMode()`、`chips()`、`go()`、`panel()` 和按钮事件均可追踪；动态视觉状态未截图复核。 |
| 07 | 所有详情页面 | `VERIFIED`（源码覆盖） | 18+23+15 的数据对象与通用 `panel/guide` 渲染路径存在；无法证明每个对象已在真实浏览器逐一打开。 |
| 08 | CSS 与字体 | `VERIFIED`（源码） | Archivo、颜色变量、断点、组件规则均已读取，见 `design-tokens.md`。 |
| 09 | 移动端布局 | `VERIFIED`（源码）/ `INCONCLUSIVE`（实渲染） | 820px 断点、底部导航、横向 chips、56% 底部抽屉已确认；没有 375/390/430/768 的真实截图。 |

## 运行时补充证据

- Chrome 实测：`window.__ready=1`，HTML、`body.bin`、Archivo、Three.js、`places.js`、`guides.js`、`app.js` 均返回 HTTP 200；网络证据见 `evidence/network-probe.json` 和 `inventory.json`。
- 首屏截图：`screenshots/1366-p.png`；肌肉模式：`1366-m.png`；器官模式：`1366-o.png`；Chest 聚焦详情：`1366-chest.png`；详情解锁 dialog：`1366-dialog.png`。
- 移动截图：`375-home.png`、`390-home.png`、`390-m-detail.png`、`390-o-detail.png`、`430-home.png`、`768-home.png`；额外 1024/1920 截图也已保存。
- 实际逐项打开 15 个 pain place、18 个 muscle、23 个 organ，共 56 个对象；每项读取标题、短介绍、3 个模型提示标签和 TOC；对象结果见 `inventory.json`。
- 运行时确认详情流程不是“点击即全文”：点击地点先显示预览面板；`Open the full guide, $0` 打开 X 链接 dialog；默认按钮文案为 `Insert link`。移动端详情是底部抽屉，桌面端是右侧面板。
- 真实运行期间 `scrollWidth === clientWidth`：375/390/430/768/1024/1920 均无横向溢出；移动端底部抽屉在 375/390/430/768 的宽度等于视口宽度。

## 中文版明确产品决策

- 中文版详情**不需要解锁**：点击人体部位、痛点 chip、肌肉或器官按钮后，直接进入该对象的完整指南，不显示 `Insert link`、X 链接输入、关注流程或“Open the full guide”二次门槛。
- 仍保留原站的安全边界：胸痛/呼吸困难等红旗提示、健康教育而非诊断、来源/归属说明；直接开放只改变访问流程，不扩大医学结论。
- 这是一项有意的产品差异，不应在复刻报告中误写成“原站行为”。

## 不应在本阶段声称的内容

- 已取得实测截图和 56 个对象的动态打开证据，但这仍不是像素级视觉对齐验收；截图只证明采集时刻和状态。
- 已逐一打开 56 个对象的预览并读取 DOM，但未逐一滚动每个完整指南到末尾，也未逐一核验所有外部来源链接。
- 没有把原站模型或内容复制到产品实现；当前证据仅用于勘察和后续合法重建规划。

下一阶段入口：只有用户确认本报告后，才进入基础页面/交互实现；模型资源使用需先锁定许可与归属策略。
