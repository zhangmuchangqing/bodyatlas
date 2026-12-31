# 页面与状态清单

## 首页初始状态

- 固定视口页面：`html, body { height:100%; overflow:hidden }`。
- 背景：`#C7D1D9` 与 `#E4EAEE` 的 radial-gradient。
- 顶部 header：左侧 SVG 身体标记 + `bodyguide`；中部/右侧模式导航；右上角解锁按钮。
- 中央：全屏人体模型 Canvas；两侧标题 “Guide to your body.”。
- 左下：主张、统计、医疗免责声明和资源署名。
- 右下：根据当前模式生成的地点/结构 chips。
- 选中后：人体聚焦、热点高亮、标签/引线出现，详情面板进入。

## 公开内容对象

- Pain：15 个身体部位入口，清单见 `content-inventory.md`。
- Muscles：18 个肌肉对象。
- Organs：23 个器官对象。
- Detail：所有对象共用 `panel(k, all)` 和 `guide(k)` 生成；肌肉指南包含训练项目、数量、拉伸、避免事项、停止提示、相关痛点与来源；器官指南包含功能、伤害因素、照护、警告信号、相关痛点与来源；疼痛指南包含发生机制、今日行动、舒缓动作、复发计划、就医红旗、相关肌肉/器官与来源。

## 交互状态

| 状态 | 可观察行为 | 源码证据 |
|---|---|---|
| loading | `#ld` 人体 SVG 与百分比进度；`body.bin` 读取并解压 | `index.html`、`app.js:get/load` |
| ready | `load().then(...)` 初始化模型，`window.__ready=1` | `app.js` 末尾 |
| mode=p/m/o | `body.dataset.m`、按钮 `aria-pressed`、模型显隐/颜色层变化、chips 文案变化 | `setMode`, `chips`, `flags` |
| hover | 非触摸指针设置 `over`，展示 `#tip` | `onpointermove`, `frame` |
| drag | pointer down/up 记录 `dragging`，水平移动改变 `yaw` | `cv.onpointerdown/up/move` |
| wheel | 非详情状态用 wheel 改变 `yaw` | `cv.addEventListener('wheel')` |
| select | `go(k)` 设置旋转、缩放、目标点、材质高亮、面板预览 | `go` |
| guide preview | 详情面板含标题、短句、红色风险提示（胸部）、“Open the full guide, $0”与 TOC | `panel(k,0)` |
| gate | dialog 要求 X 链接/关注流程；localStorage `bodyguide=open` 后开放 | `gate`, `follow`, `done` |
| full guide | `panel(k,1)` 进入完整内容；肌肉有 exercise filter | `guide`, `panel`, `data-f` |
| back/escape | `home()` 回到人体；Escape 在无 dialog 时回退 | `#bk`, global keydown |
| reduced motion | 全局动画关闭，模型使用静态过渡 | `@media(prefers-reduced-motion:reduce)`, `RM` |

## URL 与持久化

- 导航与选择均为局部状态，没有源码证据显示会切换到详情 URL。
- `?gate=` 控制链接门（默认 `link`，也可 `quote`）；`?fresh` 清除本地解锁状态。
- `localStorage.bodyguide='open'` 保存“已解锁”状态。
- 外部链接打开 X、NHS、NHS inform、NEI、CSP、Z-Anatomy、Everkinetic。

## 实测视口矩阵

Chrome 159 实测结果（`mobile.json`）：

| CSS 视口 | 首页滚动根 | 详情面板形态 | 备注 |
|---:|---|---|---|
| 375×812 | `scrollWidth=clientWidth=375` | 底部抽屉，宽 375，高约 455 | tabs 固定底部，pain chips 横向滚动 |
| 390×844 | `390=390` | 底部抽屉，宽 390，高约 473 | 另采集 Muscles/Organs 及详情截图 |
| 430×932 | `430=430` | 底部抽屉，宽 430，高约 522 | 无横向溢出 |
| 768×1024 | `768=768` | 底部抽屉，宽 768，高约 573 | 仍使用移动断点 |
| 1024×768 | `1024=1024` | 右侧面板约 379px | tab 右上位置 |
| 1920×1080 | `1920=1920` | 右侧面板 460px | 桌面宽度封顶 |
