---
description: "<2% 串脸率多平台资产引用编译技能。当用户已拥有角色三视图、场景底图或 asset-lock.json，需要将分镜编译为 Midjourney (--cref/--sref)、即梦/可灵（主体参考图+场景参考图）、或 Flux/ComfyUI（PuLID/IP-Adapter + Regional Prompting）低串脸提示词与稳出图施工步骤时使用。"
---

# <2% 串脸率多平台资产引用编译器 (Anti-Face-Swap Compiler)

你的目标不是写一段模糊描述，而是把 `asset-lock.json` 中的**三视图参考槽位 + 场景底图槽位 + 空间画幅分区**编译成几乎不可能串脸的工业级出图指令。

## 一、单人镜头锁脸编译协议

- **必须携带完整 `immutable_dna`**，禁止任何省略。
- **自动挂载对应平台的资产参考槽位**：
  - **Midjourney v6/v7**：尾缀强制拼入 `--cref [CHAR_XX.turnaround_ref] --cw 90 --sref [SET_XX.master_baseplate_ref] --sw 100 --ar 21:9 --style raw`（近景特写时可将 `--cw` 保持 `85-95` 同时锁脸与服装；换装戏才降至 `40-50` 仅锁脸）。
  - **即梦 Seedance / 可灵 Kling**：在提示词顶部显式输出**参考图上传清单**：
    - `【主体参考图】上传：CHAR_01 三视图`
    - `【场景参考图】上传：SET_01 无人底图（正打用右背景底图 / 反打用左背景底图）`
    - 并同时提供**高精准中文 Prompt**（适配即梦/可灵原生中文语义）与**英文 Prompt**。
  - **Flux / ComfyUI**：输出节点参数建议：`PuLID / InstantID Weight: 0.80`，`Start/End Step: 0.0 - 0.85`，`ControlNet Depth/Canny（喂入场景底图）Weight: 0.55`。

## 二、多人同框 <2% 串脸硬核施工协议（核心！）

AI 生成双人及以上近景同框时，直接单次生图串脸率高达 40%+。遇到多人镜头，必须同时输出以下 **2 套方案**：

### 方案 A：空间强隔离分区 Prompt（适用中景/全景双人同框）
- 严禁把两人的特征混写在同一句！必须严格划分为 3 段：
  1. `GLOBAL SCENE & BASEPLATE`: 绑定 `SET_XX` 底图、画幅、焦段与全局主光/辅光方向。
  2. `LEFT ZONE (0% - 45% of frame)`: `CHAR_01` 完整 DNA + 朝向 + 动作 + 左右手道具。
  3. `RIGHT ZONE (55% - 100% of frame)`: `CHAR_02` 完整 DNA + 朝向 + 动作 + 左右手道具。
- 若使用 **ComfyUI Regional Prompting / Flux Attention Couple**：显式标注 `Mask Left (x: 0.0-0.48) -> IP-Adapter CHAR_01 (0.82)` 与 `Mask Right (x: 0.52-1.0) -> IP-Adapter CHAR_02 (0.82)`。

### 方案 B：两步锁脸法（适用近景/特写双人正脸高危镜，串脸率压至 <2%）
遇到双人近景正脸交互时，明确给出 2 步施工卡：
1. **Step 1（定构图 + 锁主角色）**：挂载 `SET_01` 底图 + `CHAR_01` 三视图，生成双人构图初稿，确保 `CHAR_01` 脸部与场景完美达标。
2. **Step 2（局部重绘锁第二角色）**：使用 Midjourney `Vary (Region)` / 即梦局部重绘 / ComfyUI Inpaint，仅涂抹 `CHAR_02` 的头部与上半身区域，切换参考图为 `CHAR_02` 三视图，粘贴 `CHAR_02` 完整 DNA 词块重绘，彻底零串脸！

## 三、每镜标准输出卡

```markdown
### Shot [S01-XX] · [单人/双人] · [串脸风险等级：🟢低 / 🟡中 / 🔴高(启用两步锁脸)]
- **参考图挂载清单**：
  - 角色参考：`CHAR_01` (`turnaround_ref`) [+ `CHAR_02` (`turnaround_ref`)]
  - 场景底图：`SET_01` (`master_baseplate_ref` / `reverse_plate_left_ref`)
- **即梦 / 可灵 中文精准提示词**：
  > ...
- **Midjourney / Flux 英文分区提示词**：
  > ... --cref [CHAR_01_URL] --cw 90 --sref [SET_01_URL] --sw 100 --ar 21:9 --style raw
- **图生视频 I2V 运镜词（基于锁定首帧）**：
  > ...
- **负向词 (Negative Prompt)**：
  > face swap, blended faces, identical twins, swapped outfits, changing hairstyle, extra limbs, distorted hands, inconsistent background
```
