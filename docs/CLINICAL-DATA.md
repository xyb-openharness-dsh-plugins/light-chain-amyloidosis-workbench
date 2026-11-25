# 临床数据与试验快照规范（系统性轻链淀粉样变性 · 小轻宝 ALPal）

- **病种**：系统性轻链淀粉样变性（AL Amyloidosis，NCCN #30）
- **快照日期**：2026-11-24
- **数据来源**：ClinicalTrials.gov API v2（`https://clinicaltrials.gov/api/v2/studies`）
- **审核状态声明**：**0 患者访谈 / 0 临床审核**。本快照仅用于工作台离线粗筛与复诊准备，**所有试验状态与入排标准均为未核实快照**，不构成入组资格判断，最终以官方登记页与研究中心核实为准。

## 1. 临床试验快照实测结果（2026-11-24）

通过 `scripts/fetch-al-trials-2026.mjs` 向 ClinicalTrials.gov API v2 执行三条核心检索式，经规则过滤（排除无关条目、健康受试者研究、预防性疫苗研究及明确仅非 AL 型研究）并按 NCT 编号去重后，形成本仓真实快照：

| 检索式（`query.cond`） | API 原始返回 | 过滤后保留 |
| --- | ---: | ---: |
| `AL Amyloidosis` | 300 条 | 272 条 |
| `Light Chain Amyloidosis` | 302 条 | 268 条 |
| `Primary Systemic Amyloidosis` | 304 条 | 270 条 |

- **合并去重总条数**：**272 条**（`records=272/272`，`sourceStatuses=3`）
- **排除计数**：非系统性 AL 淀粉样变性无关项 87 条；健康受试者研究 6 条；预防性疫苗研究 3 条。
- **状态分布**：招募中（`RECRUITING`）**48 条**；尚未招募（`NOT_YET_RECRUITING`）**11 条**；进行中停止招募（`ACTIVE_NOT_RECRUITING`）**16 条**；已完成（`COMPLETED`）**134 条**。
- **研究类型**：干预性研究（`INTERVENTIONAL`）**221 条**；观察性研究（`OBSERVATIONAL`）**50 条**。
- **阶段分布（可重叠）**：含 I 期（`PHASE1` / `EARLY_PHASE1`）**75 条**；含 II 期（`PHASE2`）**110 条**；含 III 期（`PHASE3`）**37 条**。
- **中国研究中心覆盖**：含中国研究中心（含港澳台）**41 条**，其中招募中或尚未招募 **21 条**（覆盖北京、上海、广州、天津、南京、西安、长春、哈尔滨、重庆、福州、青岛、台北、台南等中心，如 `NCT07250269`、`NCT07335887`、`NCT06192979`、`NCT07388602`、`NCT06292780` 等）。
- **AL 重点机制标签分布（标签仅作单列展示，不计入匹配分母）**：
  - 抗 CD38 单抗相关（Daratumumab / Isatuximab）：51 条
  - 抗淀粉样原纤维清除剂（Birtamimab / CAEL-101 / Anselamimab / NNC6019 等）：48 条
  - BCMA 靶向（CAR-T / 双抗 / ADC）：31 条
  - `t(11;14)` / BCL-2 抑制剂（Venetoclax / Sonrotoclax 等）：11 条

## 2. 快照产物清单与一致性校验

所有快照产物由 `node scripts/fetch-al-trials-2026.mjs .` 一键生成，并通过 `node scripts/check-trial-snapshot.mjs .` 全量校验（SHA-256、JSONL 与 SQLite 逐行逐字段比对、`PRAGMA integrity_check`、`source_statuses` 唯一性）：

| 文件路径 | 用途 | 校验结果 |
| --- | --- | --- |
| `research/al/manifest.json` | 元信息、统计计数与文件 SHA-256 清单 | 已通过 `check-trial-snapshot.mjs` |
| `research/al/trials.jsonl` | 272 条标准化 AL 临床试验 JSONL 源 | 272 行，recordId 唯一 |
| `research/al/trials.sqlite` | SQLite 只读检索库（`trials` 表 272 行 + `source_statuses` 表 3 行） | `integrity_check = ok`，与 JSONL 逐字段一致 |
| `research/al/SUMMARY.md` | 快照统计摘要与招募中/中国中心代表性样本 | SHA-256 已写入 manifest |
| `research/trials-snapshot.json` | 供前端/服务端直接读取的标准化离线快照包 | 272 条完整结构化记录 |

## 3. AL 核心指标与可比性数据口径（4 组 8 项）

| 组别 | 指标编码 | 中文名 | 标准单位 | 精度 | 变化口径 | 可比性与安全提示 |
| --- | --- | --- | --- | --- | --- | --- |
| 1. 血液学轻链 | `dflc` | 血清游离轻链差值（dFLC） | `mg/L` | 1 位小数 | 百分比 + 绝对值 | 需注明检测试剂品牌（如 Freelite / N Latex），跨平台不强行混比 |
| 2. 心脏标志物 | `nt_probnp` | N 末端 B 型利钠肽原（NT-proBNP） | `pg/mL` | 整数 | 百分比 | 需结合肾功能与容量状态由医生综合解读 |
| 2. 心脏标志物 | `hs_ctnt` | 高敏肌钙蛋白 T（hs-cTnT） | `ng/L` | 1 位小数 | 百分比 | **严禁与 cTnI 或普通 cTnT 混轴**；录入时记录检测法 |
| 3. 肾脏与肝脏 | `urine_protein_24h` | 24 小时尿蛋白定量 | `g/24h` | 2 位小数 | 百分比 | 注明留尿完整性 |
| 3. 肾脏与肝脏 | `egfr` | 估算肾小球滤过率（eGFR） | `mL/min/1.73m²` | 1 位小数 | 绝对值 | 按报告原值记录，不自动替医生套用公式 |
| 3. 肾脏与肝脏 | `alp` | 碱性磷酸酶（ALP） | `U/L` | 整数 | 百分比 | 记录所在医院参考上限便于核对 |
| 4. 居家专护 | `morning_weight` | 晨起空腹体重 | `kg` | 1 位小数 | 绝对值 | 每日晨起排尿后、进食前同秤测量；短期急增触发就医提示 |
| 4. 居家专护 | `edema_oh_score` | 浮肿与体位性低血压自评 | `分（0–10）` | 整数 | 绝对值 | 主观感受评分，配套记录双下肢水肿与起身头晕频次 |

## 4. 临床试验匹配引擎数据边界（35 号规范）

- **参与匹配的档案字段**（仅「已确认」字段参与，未确认字段不进分母）：
  1. 确诊分型（是否组织证实为系统性 AL 型）；
  2. 治疗线数（初治/一线 vs 复发/难治 vs 移植相关）；
  3. 器官受累方向（心脏/肾脏/肝脏/神经）；
  4. 分子遗传学（`t(11;14)` 阳性/阴性，仅当试验明确要求或聚焦时对照）；
  5. 患者年龄范围对照（对照试验 `minAge` / `maxAge`）。
- **三态与展示层公式**：
  - 每项判据输出 `met`（对得上）/ `unmet`（对不上）/ `unknown`（待确认，需核方案原文）；
  - `compared = met + unmet`；当 `compared < 2` 时 `pct = null`（不显示百分数）；否则 `pct = Math.round(met / compared * 100)`；
  - 药物靶点标签（抗 CD38 / BCL-2 / 抗淀粉样原纤维 / BCMA）单列展示，**绝不计入分母**；
  - **严禁落库** `eligible`、`suitability`、`match_score` 字段。
