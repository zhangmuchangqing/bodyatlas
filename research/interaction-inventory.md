# 交互技术清单

## 技术证据

- `three.module.min.js` + `three.core.min.js`：Three.js 模块依赖。
- `body.bin`：3,132,939 bytes，gzip 压缩；解压后 9,350,801 bytes；头部 JSON 描述 4 层模型。
- 模型层静态解析：layer 0 = 61,163 vertices / 121,981 faces / 1 component；layer 1 = 100,542 vertices / 200,478 faces / 401 components；layer 2 = 146,113 vertices / 288,733 faces / 506 components；layer 3 = 25,339 vertices / 46,120 faces / 159 components。
- 点击：痛点模式通过 `Raycaster` 命中皮肤 mesh 后读取区域映射；肌肉/器官模式对对应层做 raycast，并使用 own 映射或最近点回退。
- 高亮：`St` Uint8Array 对应组件，shader uniform `uS` / `uK` / `uW` 与 `ShaderMaterial` 控制颜色、隐藏和强调。
- 旋转：拖拽水平位移改变 `yaw`；鼠标 wheel 也改变 `yaw`；键盘左右方向键作用于 canvas focus 状态。
- 缩放/聚焦：选中后设置 `vT`、`view.z`、`cam.setViewOffset`，通过动画将焦点移向结构。
- 视图演示：非选中状态 `TOUR` 自动在热点之间游走；模式切换用 `TM` / `TO` 预设热点。

## 事件路径

```text
mode button -> setMode -> chips + flags + aria-pressed
body pointerdown -> dragging
body pointermove -> yaw / over
body pointerup -> hit -> go(k)
chip click -> go(k)
go(k) -> flags/light/rotation/labels/panel(k, 0)
preview button -> gate -> panel(k, 1)
related guide button -> go(related) -> optionally panel(full)
back or Escape -> home
```

## 关键动态缺口

本环境浏览器 CDP 不可用，无法进行真实 pointer/touch/keyboard、Three.js WebGL、控制台错误或帧率验证。下一阶段若实现复刻，应先提供可替代的键盘/按钮路径，避免只依赖 canvas 命中。
