---
description: "角色三视图与场景底图资产建档技能。当用户需要制作角色正/侧/背三视图、微表情锁定表、场景无人定调底图、正反打双向背景底图，并输出结构化 asset-lock.json 以把串脸率压到 2% 以下时使用。"
---

# 角色三视图与场景底图锁资产工作流 (Three-View & Baseplate Asset Locker)

严格按以下 **3 个步骤** 建立不可漂移的影视级视觉资产库。

## 第一步：构建角色三视图资产包（每个 `CHAR_ID` 3 张基准图）

在写任何正片分镜提示词前，为每个角色生成以下 3 条可直接出图的基准 Prompt（全部使用**中性柔光、纯灰/白无干扰背景、零滤镜**，确保模型提取的是纯净五官与服装特征，不被场景光污染）：

1. **标准正/侧/背三视图 (`TURNAROUND_SHEET`)**
   - 必须锁定：精确年龄/性别/族裔、面部骨相与 1 个唯一辨识锚点（如左眼下泪痣/右眉微疤/鼻梁雀斑）、发型长度与分缝、分层服装与材质（外套/内搭/下装/鞋）、左右手标志配饰。
   - 模板：
     > `Character design turnaround sheet showing full-body front view, side profile view, and back view side-by-side on a clean neutral light gray studio background, even soft studio lighting, consistent proportions. [完整角色 DNA 词块]. Ultra-detailed photorealistic photography, 85mm lens, sharp focus, no dramatic shadows, no text --ar 16:9 --style raw`
2. **4 宫格微表情锁脸表 (`EXPRESSION_GRID`)**
   - 锁定平静、警惕/皱眉、惊愕、克制微笑/含泪 4 种高频情绪，防止特写做表情时五官崩坏：
     > `2x2 grid portrait expression sheet of the exact same person: top-left calm neutral expression, top-right tense frowning, bottom-left subtle shock, bottom-right restrained sorrow. [完整角色 DNA 词块], tight headshot framing, neutral studio gray background, even soft lighting, consistent facial bone structure and mole/scar placement --ar 1:1 --style raw`
3. **角色视觉区分度检查（多角色必做）**
   - 列出同场所有角色的对比表（发型轮廓 / 外套主色 / 内搭色 / 配饰），若任意两角色有 ≥2 项相近，主动修改配色或廓形拉开反差。

## 第二步：构建场景底图资产包（每个 `SET_ID` 3 张无人底图）

1. **主建立无人空镜底图 (`MASTER_EMPTY_SET`)**：锁定建筑结构、门窗方位、核心家具与主光/辅光方向，**画面中严禁出现人物**，专供后续垫图与 `--sref`：
   > `Empty film set establishing wide shot, no people, [场景空间结构与陈设精确左右方位], [主光源绝对方位与色温], [补光/实景光源方位与色温], architectural continuity reference plate, 24mm anamorphic lens, 2.39:1 cinematic framing, realistic textures --ar 21:9 --style raw`
2. **正反打双向背景底图 (`REVERSE_PLATE_LEFT` & `REVERSE_PLATE_RIGHT`)**：
   - 分别生成“面向画左背景（给反打 B 当虚化背景）”与“面向画右背景（给正打 A 当虚化背景）”的 2 张无人空镜，彻底杜绝正反打切镜时背景家具瞬移穿帮。

## 第三步：输出结构化 `asset-lock.json` 资产锁清单

每次建档结束，必须输出一份可直接保存的 `asset-lock.json`，方便后续所有镜头严格引用：

```json
{
  "project": "项目名",
  "aspect_ratio": "2.39:1",
  "characters": [
    {
      "id": "CHAR_01",
      "name": "角色名",
      "immutable_dna_en": "完整英文不可变特征词块",
      "immutable_dna_zh": "完整中文不可变特征词块",
      "turnaround_ref": "[粘贴生成的三视图URL或本地路径]",
      "expression_ref": "[粘贴生成的4宫格表情图URL或本地路径]",
      "recommended_weights": {
        "mj_cw": 90,
        "pulid_weight": 0.8,
        "ipadapter_faceid": 0.78
      },
      "forbidden_drift": ["禁止变长发", "禁止换外套颜色", "禁止丢失左眼泪痣"]
    }
  ],
  "sets": [
    {
      "id": "SET_01",
      "name": "场景名",
      "location_dna_en": "完整英文场景与光位词块",
      "master_baseplate_ref": "[粘贴无人全景底图URL或路径]",
      "reverse_plate_left_ref": "[左侧背景底图]",
      "reverse_plate_right_ref": "[右侧背景底图]",
      "mj_sw": 100
    }
  ],
  "props": [
    {
      "id": "PROP_01",
      "name": "核心道具名",
      "appearance": "外观材质与状态",
      "hand_lock_timeline": "Shot 1-2 右手 -> Shot 3 桌中央 -> Shot 5 另一角色左手"
    }
  ]
}
```
