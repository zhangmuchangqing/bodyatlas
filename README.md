# 身体指南 BodyAtlas

这是 [BodyGuide](https://bodyguide.tech/) 的非官方中文改编。首页采用编辑式健身/运动科学入口，图谱页通过三维人体、部位列表或搜索直接阅读 15 条疼痛指南、18 组肌肉训练和 23 个器官与系统的介绍。无需登录、关注或粘贴链接。

第四至第六阶段：按原始 ID 关联正文、解剖位置、参考出处和 89 个练习；完成搜索、关联阅读、动作筛选、移动抽屉、键盘 Esc/方向键、触屏和 WebGL 降级；新增首页编辑式视觉、动作百科/运动科学/训练计划/恢复营养入口和图谱外围导航。练习可按居家、哑铃和健身房筛选。未支持 WebGL 的浏览器仍可使用列表和搜索。

## 在线版本

- GitHub Pages：https://zhangmuchangqing.github.io/bodyatlas/
- 仓库：https://github.com/zhangmuchangqing/bodyatlas

## 来源与修改

中文正文是依据原站公开资料整理的教育性改编，不是逐字译文，也未经临床审校。模型、着色器、动作图和数据源的署名及修改记录见 [来源与许可](./CREDITS.md)。改编作品采用 CC BY-SA 4.0，第三方许可分别保留。

## 本地运行

```bash
python -m http.server 4178 --bind 127.0.0.1
```

然后打开 `http://127.0.0.1:4178/`。请勿直接双击 HTML，模块和模型需要 HTTP。浏览器检查需要 Node.js 24、Chrome 和勘察数据：在另一个终端运行 `cd research`，再运行 `node check-phase4.mjs`；可用 `CHROME` 指定浏览器路径。

首页视觉回归：`node research/home-check.mjs after`。它会从 `atlas.html` 运行隔离的原图谱，检查 9 个视口、模型资源哈希、点选、拖动、键盘、触屏和 WebGL 失败护栏。

本地运行依赖入口、根目录下的 CSS/JS、`data/`、`public/` 和 `CREDITS.md`。`research/` 是独立的勘察与测试证据，不作为产品资源发布。

## 使用范围

这是健康教育界面，不是医疗建议或诊断工具。突发、剧烈或危及生命的症状，请及时联系当地急救服务。
