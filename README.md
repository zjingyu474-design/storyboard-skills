# storyboard-skills

四个低串脸分镜技能，把 AI 生图/生视频的分镜串脸率压到 2% 以下，并消除轴线与光影穿帮。

Four low-face-swap storyboard skills for AI image/video production.

## 技能列表 · Skills

| 技能 | 作用 |
|---|---|
| `three-view-asset-locker` | 角色三视图 / 微表情锁定表 / 场景无人底图，输出 `asset-lock.json` |
| `fast-lens-lighting-director` | 3 分钟拆解焦段、三点布光时钟方位、180° 轴线，批量出防穿帮提示词 |
| `anti-faceswap-compiler` | 把 asset-lock 编译为 Midjourney / 即梦 / 可灵 / Flux 低串脸出图指令 |
| `axis-lighting-continuity-check` | 8 项物理核验（轴线 + 光影），定位穿帮并给一键修复版 |

## 安装 · Install

```bash
dsh plugin add @zjy/storyboard-skills
```

或在 DSH 的 **插件 → 添加插件** 里输入 `@zjy/storyboard-skills`。

## 用法 · Usage

对话里直接说需求，或输入 `/技能名` 触发：

- `/three-view-asset-locker` — 建立角色与场景资产锁
- `/fast-lens-lighting-director` — 快速拆解焦段/布光/轴线
- `/anti-faceswap-compiler` — 编译多平台低串脸提示词
- `/axis-lighting-continuity-check` — 校验轴线与光影穿帮

## 许可 · License

MIT
