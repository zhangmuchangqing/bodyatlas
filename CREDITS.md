# 身体指南：来源与许可

本项目是 [GalianoAI / BodyGuide](https://github.com/GalianoAI/bodyguide) 的中文改编，不是原站的官方中文版。原站：[bodyguide.tech](https://bodyguide.tech/)，[上游许可说明](https://github.com/GalianoAI/bodyguide/blob/6ef8ac721a41c05a4d579177af356dc1c6347d54/README.md)。

中文内容、分区、数据映射、图形渲染和界面等改编部分按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。再次分发时应保留署名、来源、许可及修改说明，对改编部分按相同许可共享。不能暗示原作者认可中文内容。第三方材料仍适用各自许可。

- 人体：[Z-Anatomy](https://www.z-anatomy.com/)（CC BY-SA 4.0），基于 BodyParts3D，The Database Center for Life Science（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。上游简化、修复、重新着色、重建部分器官。此处使用原二进制文件，未修改几何。模型解码、着色器、可见性遮罩从 BodyGuide `app.js` 6ef8ac7 提取、拆分并调整接口；另接中文选区和镜头控制。
- 动作：[Everkinetic](https://github.com/everkinetic/data)，Greg Priday，CC BY-SA 4.0。原站裁切及重着色。本项目选用其 89 张已引用的双帧 WebP，配中文动作提示，编号对应 [上游版本](https://cdn.jsdelivr.net/gh/GalianoAI/bodyguide@6ef8ac721a41c05a4d579177af356dc1c6347d54/)。
- 指南：根据 BodyGuide 的 `places.js`、`guides.js` 和其公开的结构关系表翻译、缩写、重排。紧急提示优先，部分用药及具体用量建议删减，全文无需解锁。各指南列出上游引用的 NHS、NHS inform、NEI 或 CSP 页面，不表示这些机构审校或认可此改编。仅供科普，不能作为诊断或治疗方案。
- 字体：V2 标题使用 [Noto Serif SC](https://fonts.google.com/noto/specimen/Noto+Serif+SC) 的本地子集（[SIL OFL 1.1](./editorial/OFL.txt)），缺字使用系统宋体。正文采用系统字体；未重新分发原站的 Archivo。
- Three.js：使用 [Three.js](https://threejs.org/) 核心与模块构建，保留原始文件头。许可如下。

## 首页摄影

首页摄影缓存来自 Pexels；Pexels 说明其上传照片可依 Pexels License 免费个人/商业使用。保留来源链接以便复核：

- [Mike Jones — 肩背主摄影，照片 #8875088](https://www.pexels.com/photo/man-in-bending-position-with-muscular-body-8875088/)
- [登山跑辅助摄影，照片 #2294361](https://www.pexels.com/photo/2294361/)
- [杠铃前蹲栏目摄影，照片 #1552249](https://www.pexels.com/photo/1552249/)
- [Pexels License](https://www.pexels.com/license/)

首页仅使用这些摄影作视觉引导，不把照片中的人物、动作或形体当作医学结论；摄影以裁切、灰阶和 WebP 转码后的响应式版本展示。肩胛与上臂、背部肌群线稿来自 Gray’s Anatomy 的公版插图 [Fig. 412](https://commons.wikimedia.org/wiki/File:Gray412.png) 和 [Fig. 409](https://commons.wikimedia.org/wiki/File:Gray409.png)。

## Three.js — MIT

Copyright © 2010-2025 Three.js Authors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
