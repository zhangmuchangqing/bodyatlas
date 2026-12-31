# BodyGuide 原站设计令牌（源码实测）

## 全局

| 令牌 | 值 | 证据 |
|---|---|---|
| 背景 | `#C7D1D9` | `:root --bg` |
| 背景高亮 | `#E4EAEE` | `:root --b2` |
| 墨色 | `#0E1318` | `:root --ink` |
| 辅助文字 | `#46525E` | `:root --mu` |
| 品牌红 | `#D92B21` | `:root --rd`、favicon、风险框 |
| 缓动 | `cubic-bezier(.2,.9,.25,1)` | `:root --ez` |
| 字体 | Archivo variable font + Arial fallback | `@font-face` |
| 根字号 | `17px / 1.45` | `html` |
| 视觉背景 | `radial-gradient(60% 70% at 50% 46%, #E4EAEE, #C7D1D9)` | `body` |

## 组件与尺寸

- Header：桌面 `padding:18px 28px`；移动 `14px 16px`。
- Logo：字体 27px、字距 `-.05em`、SVG 36px。
- 主按钮 `.b`：黑底白字、16px、`padding:12px 19px`、圆角 9px；hover 红底。
- 模式 tab：白底容器 `#tb`，圆角 11px，间隙 4px；tab 18px，active 红底白字。
- 介绍区：桌面左下 `28px`，宽度 `min(330px,27vw)`，正文 18px；小字 13.5px。
- 地点区：桌面右下 `28px`，宽度 `min(430px,31vw)`；按钮白底、圆角 7px、14.5px；间距 6px。
- 详情面板：白底；正文标题约 32px；风险块圆角 12px；红色风险 `#D92B21`、黄色提醒 `#FFD23E`、浅色一般提示 `#E9EEF2`。
- 模型：Canvas 全屏、`z-index:2`、`touch-action:none`、cursor grab；WebGL antialias、最高 DPR 2。

## 响应式

- 821–1180px：tab 移到右上 `top:76px`。
- ≤820px：标题居中、介绍隐藏、地点 chips 底部横向滚动、tabs 固定在 bottom 78px、chips bottom 16px。
- ≤820px 详情面板：底部抽屉，高度 56%，圆角顶部 18px，默认下移 102%。
- `prefers-reduced-motion:reduce`：禁用动画/transition；exercise media 改静态背景。

## 视觉实现判断

- 原站不是用户截图中的静态 3D 图片，而是 Three.js WebGL Canvas；用户截图与源码的浅蓝灰/红/黑视觉关系一致。
- 原站文本布局使用大尺寸左右标题 + 中央人体，模型本身是主要视觉焦点；不能用普通图片 + 卡片网格冒充同一交互。
- 本表仅用于后续实现，不代表已在浏览器计算样式复核；源码值为 `VERIFIED`，实际像素表现为 `INCONCLUSIVE`。
