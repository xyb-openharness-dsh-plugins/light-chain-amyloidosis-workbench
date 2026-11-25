# 小轻宝 ALPal · 系统性轻链淀粉样变性工作台

> **定位声明**：面向系统性轻链淀粉样变性（Systemic Light Chain / AL Amyloidosis · 小轻宝 ALPal · NCCN #30 · ICD-10: E85.81）患者与照护者的本机优先病程整理与就诊准备工具。**仅做客观数据整理与复诊准备，绝不作诊断、不推算 Mayo 心脏/肾脏分期、不推荐处方用药；所有结论与解读归主诊医生。**（当前文档与合成示例均为 `0 患者访谈 · 0 临床审核`。）

---

## 疾病概要

### 1. 定义
系统性轻链淀粉样变性（AL Amyloidosis）是一种由骨髓克隆性浆细胞分泌异常游离轻链（λ 型多于 κ 型），错误折叠形成不溶性淀粉样原纤维并沉积于心脏、肾脏、肝脏、胃肠道及自主/周围神经等脏器的罕见浆细胞疾病。活检刚果红染色呈苹果绿双折光并经激光显微切割质谱（LMD-MS）确认 AL 分型（排除 ATTR 等）是诊疗起点；约 40%–50% 患者伴发 t(11;14) FISH 易位。本工作台仅客观照录活检、质谱、FISH 与 Mayo 分期病历原话，绝不系统推算。

### 2. 医学资料规范和指南情况
对齐 NCCN #30 系统性轻链淀粉样变性指南、ISA 国际淀粉样变性学会血液学与脏器缓解共识、血清 dFLC / NT-proBNP / hs-cTnT / 24h 尿蛋白 / eGFR / ALP 客观记录口径及 NCI CTCAE v5.0 客观分级对照（蛋白尿、肢体水肿、体位性低血压、周围感觉神经病变等），所有数值解读与方案决策均归主诊医生。

### 3. 目前治疗全景概要
覆盖一线 Dara-CyBorD（达雷妥尤单抗皮下 + 环磷酰胺 + 硼替佐米 + 地塞米松，ANDROMEDA 路径）、携带 t(11;14) 患者的 BCL-2 抑制剂（维奈克拉 / Sonrotoclax）靶向探索、符合条件者的自体造血干细胞移植（ASCT）巩固以及限液限盐、利尿体重追踪与防跌倒心肾支持；已通过 ClinicalTrials.gov API v2 实采去重 **272 条**系统性 AL 淀粉样变性登记研究（`research/al/`，快照日期 `2026-11-24`，其中招募中 48 条、含中国研究中心 41 条），粗筛严格排除健康人群与预防性疫苗试验（判「硬性条件不满足」`pct: 0`）。

### 4. 发展趋势
面向 4 组 8 项核心指标（`DFLC`、`NT_PROBNP`、`HS_CTNT`、`PROTEINURIA_24H`、`EGFR`、`ALP`、`WEIGHT_EDEMA`、`AL_ORTHOSTATIC_EDEMA`［离散节点］）与心脏限液利尿体重预警、肾病蛋白尿护肾、体位性低血压防跌倒及 CD38 血型配血卡安全随访，结合私密记录三出口隔离（看板摘要 / 复诊导出 / AI 对话草稿）保护患者隐私。

---

## 界面实渲截图墙（v0.1.0 · 1280×860 @2x）

| 1. 档案 A 看板（初诊 Mayo II 期 Dara-CyBorD 第 1 周期） | 2. 4 组 8 项 194px 定高 3D 翻转指标卡 |
| :---: | :---: |
| ![档案 A 看板](docs/shots/v0.1/01-dashboard-overview.png) | ![3D 翻转指标卡](docs/shots/v0.1/02-metrics-cards-flip.png) |
| 3. 多指标一图秀（曲线 + 泳道 + 离散节点） | 4. 治疗历程与新增治疗事件弹窗 |
| ![病情一图秀](docs/shots/v0.1/03-timeline-chart.png) | ![新增治疗事件](docs/shots/v0.1/04-treatment-dialog.png) |
| 5. 刚果红/质谱 AL 分型与 t(11;14) FISH | 6. 专护：心脏限液限盐与晨起体重日志 |
| ![刚果红质谱分型](docs/shots/v0.1/05-al-pathology-typing.png) | ![心脏限液称重](docs/shots/v0.1/06-care-cardiac-fluid.png) |
| 7. 临床试验三要素与 35 号 `.tc-score` 方块 | 8. 资料库与化验报告原文 |
| ![临床试验对账](docs/shots/v0.1/07-trials-match.png) | ![资料报告](docs/shots/v0.1/08-records-docs.png) |
| 9. 私密记录区（三出口代码级隔离） | 10. `? 疾病概要` 整页浮窗（36 号） |
| ![私密隔离区](docs/shots/v0.1/09-visits-private.png) | ![疾病概要浮窗](docs/shots/v0.1/10-disease-primer.png) |

---

## 开发顺序与架构

- **数据层（`schema/` & `lib/db.mjs`）**：25 张规范化 SQLite 表，0 判读列；`lib/privacy.mjs` 的 `filterPublicRecords()` 负责看板摘要 / 复诊导出 / AI 对话草稿三出口私密隔离；支持 A/B 演示档案（`is_demo=1`）与「＋ 新建档案」（`is_demo=0`）并存。
- **前端工作台（`prototypes/v0.1/` → `public/`）**：9 大一级菜单 × 26 条叶子路由、250px 侧边栏、温润静谧紫罗兰/暮光靛蓝主题、194px 3D 翻转指标卡、全期独立归一化一图秀、治疗事件 `<dialog id="dialog">` 表单真实 POST 落库。
- **DSH 宿主插件（`dsh/` & `src/client.js` → `lib/client.js`）**：`customFrame: true`（业务区 65% / 原生 AI 面板 35%），直接挂载宿主 `conversation` 元素（不使用 `h(conversation)`），`agent-draft` 草稿只填不自动发送。

## 本地验证与打包

```bash
npm test
npm run check
npm run audit
node scripts/probe-al-m2.mjs
npm pack
```

感谢小x宝社区与 DataElement 社区。
