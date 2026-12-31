# BodyGuide 阶段四：中文内容与关联阅读

## 交付

- `data/pain.js`：15 条疼痛入口，按原站 ID 顺序；每条有介绍、可能原因、当天行动、温和动作/复发预防、urgent/today/visit 提示和 aliases。
- `data/muscles.js`：18 组肌肉，按原站 ID 顺序；每条有功能、拉伸、常见错误、aliases；89 个引用动作均有中文名称与动作要领。
- `data/organs.js`：23 个器官/系统，按原站 ID 顺序；每条有功能、风险因素、日常保护、分级提示和 aliases。
- `data/catalog.js`：56 个对象的英文名、类型、外部来源、关联对象、动作归属和设备归属。
- `data/structures.js`：56 个对象各自 3 个结构标签，与上游 places/guides 结构关系对应。
- `guides.js`：统一渲染正文、分级提示、动作筛选、关联指南、来源链接和搜索。搜索按名称、别名、结构、动作匹配，并跨疼痛/肌肉/器官类别返回。
- `public/exercises/`：89 个固定编号 WebP，全部 700×316、格式正确；来源是原站使用的 Everkinetic/Greg Priday 图示，许可和修改说明写入 `CREDITS.md`。
- `CREDITS.md`：BodyGuide/ Z-Anatomy/ BodyParts3D/ Everkinetic/ NHS 等来源、CC BY-SA/CC BY/MIT、修改范围和中文改编边界。
- `app.js` + `anatomy.js` + `layers.js`：替换原来的单文件占位脚本；详情不再用 `NOT VERIFIED` 占位正文，按钮、关联、搜索和 3D model 使用同一个 guides/regions 数据层。

## 内容与工程检查

| 检查 | 状态 | 证据 |
|---|---|---|
| 15 pain IDs、18 muscle IDs、23 organ IDs | `VERIFIED` | `node check-phase4.mjs` 输出 `Data: 56 IDs and links, 89 exercises`；源码顺序与 research/public-data.json 对账 |
| 56 详情对象均有正文结构、3 个 structures、来源 URL | `VERIFIED` | check 脚本逐对象断言，错误为空 |
| 89 动作图存在且 WebP 700×316 | `VERIFIED` | Python/PIL 逐文件检查，89/89，坏文件 0，缺失 0 |
| HTML/JS 语法、diff 空白 | `VERIFIED` | `node --check`、`git diff --check` |
| 详情无解锁流程 | `VERIFIED` | `app.js` 直接调用 `select` / `renderGuide`；没有 GATE/X/登录代码 |
| 3D 模型资源与组件关联 | `VERIFIED` | `anatomy.js` 使用 `regions` ids、层索引和部件命中；未知命中保留列表路径 |
| 医疗安全边界 | `VERIFIED`（内容契约） | chest/heart/肺/腹部等内容先写 urgent；无诊断式命中结论；页脚和来源提示持续可见 |

## 浏览器路径

Chrome 159 隔离 profile 通过本地 HTTP 4178 实测：

- 逐一打开 15 pain + 18 muscle + 23 organ；56/56 标题、关联按钮、正文和来源都存在。
- 肌肉详情显示训练动作；`居家 / 哑铃 / 健身房` 筛选会更新列表，图片均自然宽度。
- `腰痛` 搜索直接打开 `back`；详情里的 `腹肌` 关联打开 `m_abs`；不存在的搜索显示中文空结果。
- Canvas 区域命中在胸、头、腹部的固定测试点打开对应指南，胸部指南包含急救提示；按钮路径是精确可靠的降级入口。
- 视口 1440/1024/768/390/320/375/430/758/1920：同一滚动根 `scrollWidth <= clientWidth+1`；移动端使用底部横滑 chips 和底部抽屉；截图在 `research/screenshots/phase4/`。
- 结果保存在 `research/phase4-results.json`；部分过程中 Chrome 的 composition 输入会吞掉代理字符串，但由直接 DOM 选择器回归覆盖，未改变产品代码。

## 有意保留的边界

- 中文是基于公开数据的健康教育改编，不是原站逐字翻译；README/CREDITS 明确不冒充官方中文版、未经临床审校。
- 3D 组件命中使用上游层和 ID 映射；无法判定的模型点不自动下诊断，只保留 chips/搜索入口。
- 本阶段没有远程发布、合并、部署；GitHub Pages 仍是上一版线上内容，当前第四阶段只在本地工作树。
