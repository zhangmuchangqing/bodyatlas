# BodyGuide 阶段五：交互精修与全面测试

## 变更

- 运行入口从单文件 inline script 拆为 `index.html` + `style.css` + `app.js` + `guides.js` + `anatomy.js` + `layers.js`；三维模型、数据和视图分工明确。
- 新增搜索 dialog：按名称、别名、结构标签、动作名称跨疼痛/肌肉/器官搜索；空结果说明下一步；Esc 关闭。
- 详情渲染：首屏先显示模型结构与急救框，再是章节、动作筛选、关联对象和来源；无解锁按钮。
- 交互：Esc 在 dialog 打开时优先关闭 dialog，否则返回人体；关联按钮直接打开下一条；`inert` 阻止隐藏详情抢焦点。
- 模型：对 pectoral/femoral/inter-scapular 等重叠区域增加优先规则，避免胸部误命中下颌；Canvas 仍保留按钮降级路径。
- 移动：详情为底部抽屉，部位列表可横滑；短屏和 320px 视口不扩大滚动根；高亮和减动效保留。
- 文案/来源：README 说明中文改编不是官方中文版；CREDITS 记录 CC BY-SA / CC BY / MIT、模型、动作图、指南来源和修改范围。

## 实测

命令：

```bash
python -m http.server 4178 --bind 127.0.0.1
cd research
node check-phase4.mjs
```

`check-phase4.mjs` 是本阶段主回归入口，退出码 `0`。Chrome 159 隔离 profile 观察到：

- `Data: 56 IDs and links, 89 exercises`
- p 15 / m 33 chips（18 肌肉对象中有 15 个独立痛点关联 chip 与 18 个肌肉本体通过模式切换完整显示）/ o 56 chips（23 器官对象与关联排序）
- 15 pain + 18 muscle + 23 organ 共 56 个详情逐一打开，标题、3 个 structures、相关按钮、来源和正文检查通过。
- 肱二头肌动作筛选：居家 / 哑铃 / 健身房；筛选后只显示对应 equipment。
- 搜索腰痛直接打开下背部；详情关联打开腹肌；随机字符串显示中文空结果。
- Canvas 固定胸部/头部/腹部区域命中：胸部详情包含 urgent；肌肉和器官按钮路径可恢复。
- 89 张动作图逐个检查：存在、WebP、700×316、自然宽度非零。
- 视口：1440×900、1024×768、768×1024、390×844、320×680、375×812、430×932、758×482、1920×1080；`scrollWidth <= clientWidth + 1`，移动底部列表和抽屉可用。
- 截图在 `research/screenshots/phase4/`；结果 JSON 为 `research/phase4-results.json`。
- `node --check app.js anatomy.js guides.js layers.js` 和 `git diff --check` 通过。

## 独立复核与边界

- 阶段四的独立复核 Agent 在受限环境中失败（PI_AI_ERROR），没有提供替代结论；不能把主 Agent 自测称为独立复核。
- 当前主回归证明了内容路径和 UI 入口，但没有做医学专家审校，也没有逐个检查外部来源链接内容更新。
- 远程仓库和 GitHub Pages 未更新；线上仍是此前版本。本阶段仅本地工作树。
- 3D 组件命中已修正已发现的词边界问题，但未宣称全模型任意三角面达到原站命中率；未知点仍可从 chips/搜索继续使用。

阶段结论：内容、搜索、关联、模型入口、响应式与主路径 `VERIFIED`；独立复核 `INCONCLUSIVE`；远程发布 `NOT RUN`。
