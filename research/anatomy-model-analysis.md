# 解剖模型技术分析

## 资源与许可证据

原站同 commit 的 README 声明：

- Body：Z-Anatomy，CC BY-SA 4.0；基于 BodyParts3D / Database Center for Life Science，CC BY 4.0；原作者做了简化、修复、重新着色并重建部分器官。
- Engine：three.js，MIT。
- Font：Archivo，OFL。
- 练习图：Everkinetic / Greg Priday，CC BY-SA 4.0，经过裁剪和重新着色。

本阶段没有把这些资源拷入产品，也没有重新发布原站模型；`research/evidence/body.bin` 仅作为逆向分析证据缓存，后续实现必须单独审查归属和 ShareAlike 义务。

## 模型文件

- URL：`https://cdn.jsdelivr.net/gh/GalianoAI/bodyguide@6ef8ac721a41c05a4d579177af356dc1c6347d54/body.bin`
- 下载大小：3,132,939 bytes。
- gzip 解压大小：9,350,801 bytes。
- 文件首部：gzip magic `1f 8b 08 00`。
- header JSON：42,256 bytes，包含 `lo`、`sp` 和 4 个 layer。
- 4 层合计从源码层头得到：皮肤 61,163 vertices；肌肉 100,542 vertices / 401 component names；器官 146,113 vertices / 506 component names；其他/神经骨骼层 25,339 vertices / 159 component names。

## 渲染与交互

- `new T.WebGLRenderer({canvas:cv, alpha:true, antialias:true, powerPreference:'high-performance'})`。
- 每个 layer 生成 `BufferGeometry` + `ShaderMaterial`，geometry 写入 position、sid、ao、index；材质通过自定义 GLSL fragment shader 着色。
- 组件名驱动颜色匹配（心室、主动脉、肺、肝、胃、肾等），肌肉层按组件生成色调并将肌腱/韧带变浅。
- `Raycaster` 对当前 layer 做命中；面部三角形映射到 `places.js` 区域正则；肌肉和器官使用 `own` 映射与最近点回退。
- 选中后：隐藏不相关层、将对应组件写入高亮数组、旋转到 `yaw`、聚焦到 `at`、调整 `view.z`，再渲染结构引线和标签。

## 高保真实现要求

1. 必须保留 Canvas/3D 交互与按钮双通道，不能用静态图片替代。
2. 如果使用原模型资源，需要将许可、原作者、修改内容、ShareAlike 方式写入仓库，并确认允许重新发布。
3. 如果不使用原模型，应明确标记“替代模型/降级实现”，不得宣称高保真原站复刻。
4. 任何医学文案必须标注来源和“解释而非诊断”；不把模型命中当作诊断。
