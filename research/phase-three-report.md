# BodyGuide 阶段三：Three.js 人体模型接入报告

## 完成内容

- `public/body.bin`：按原站公开 README 的许可证说明放入本地，来源为 Z-Anatomy/BodyParts3D 体系，CC BY-SA 4.0 / CC BY 4.0 归属说明见 `public/MODEL-LICENSE.md`。
- `public/three.module.min.js`、`public/three.core.min.js`：Three.js MIT 运行时副本。
- `index.html`：新增 Three.js module script、gzip body.bin 解压、压缩几何解析、WebGLRenderer、层切换、拖拽旋转、键盘左右旋转、点击命中和详情联动。
- 中文版行为：点击按钮或模型命中后直接打开中文详情，不复用原站的 X 链接解锁流程。

## 运行验证

- 本地 HTTP：`python -m http.server 4176`，页面返回 HTTP 200。
- 隔离 Chrome：Chrome 159，加载 `public/three.module.min.js`（HTTP 200）和 `public/body.bin`（HTTP 200，3,132,939 bytes）。
- 页面状态：Canvas 已从默认 300×150 调整为运行时 stage 尺寸；`body.bin` 请求在 Performance Resource Timing 中可见；模型加载提示被隐藏，错误提示保持隐藏。
- 模式联动：Chrome 实测点击“肌肉”后 `body.className=mode-m`，chips 首项为“颈部肌肉 / 斜方肌 / 肩部肌群”。
- 详情联动：Chrome 实测点击“肱二头肌”后详情标题为“肱二头肌”，详情 `open=true`，完整指南文本存在。
- 截图：`research/screenshots/phase3/phase3-model.png`。
- 脚本语法：三个 inline script 均 `node --check` 退出 0；`git diff --check` 无空白错误。

## 交互边界

- 模型拖拽水平移动会改变 `group.rotation.y`；键盘左右方向键也会改变旋转。
- pain 模式当前用模型包围盒的高度/横向区域估算 pain key；肌肉/器官模式根据组件名称正则映射到已有中文 key。该路径是阶段三可用切片，不等同于原站组件级所有区域命中精度。
- 页面已有按钮路径是完整可靠的降级入口，即使浏览器不支持 WebGL，部位 chips 仍可以打开中文详情。
- 当前 Canvas 在无 WebGL 环境下会显示模型降级提示；完整内容仍可浏览。

## 未完成

- 未逐个把 506 个器官组件和 401 个肌肉组件做精确 ID 到 56 个内容对象的完整映射。
- 未把原站 exercise drawings 全量接入。
- 未完成最终发布/远程部署；本阶段只改本地工作树。
- 真实浏览器 screenshot 证明了页面布局和加载，但模型点击的具体 3D 命中点仍需更多固定坐标回归；按钮点击路径已验证。

阶段结论：`VERIFIED`（Three.js 模型加载与模式/详情切片已实测），完整高保真模型交互为 `OPEN`。
