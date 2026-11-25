# 开发与验证计划（小轻宝 ALPal · 系统性轻链淀粉样变性）

- **项目**：`@xyb-community/light-chain-amyloidosis-workbench`（小轻宝 ALPal · NCCN #30）
- **版本与日期**：v0.1.0（2026-11-24）
- **审核声明**：**0 患者访谈 / 0 临床审核**。

## 1. 里程碑拆分与责任边界

| 阶段 | 目标与交付物 | 负责人 | 文件边界 | 验收证据 | 状态 |
| --- | --- | --- | --- | --- | --- |
| **M0–M1 规格与调研** | 补全 10 份本病种原创文档（`SPEC.md`、`DEV-REQUIREMENTS.md`、`DEV-REQUIREMENTS-2026-11-24.md`、`DIFF-MATRIX.md`、`PATIENT-FLOW.md`、`SCENARIOS.md`、`USER-RESEARCH.md`、`INTERACTION-DESIGN.md`、`CLINICAL-DATA.md`、`DEV-PLAN.md`） | `al-analyst` | 仅 `docs/` | 零他病种残留、注明 0 访谈/0 临床审核、`check-conformance` 文档段全绿 | 已完成 |
| **M4 临床试验快照库** | 编写 `scripts/fetch-al-trials-2026.mjs` 拉取 ClinicalTrials.gov API v2 真实 AL 试验，生成 `research/al/` 四件套与 `research/trials-snapshot.json` | `al-analyst` | `scripts/fetch-al-trials-2026.mjs`、`research/al/*`、`research/trials-snapshot.json` | `node scripts/check-trial-snapshot.mjs .` 输出 `PASS`（272/272 条，3 条 sourceStatuses） | 已完成 |
| **M2–M3 原型与产品实现** | 落地 `prototypes/v0.2/`（含 `primer-data.js` 唯一源）、提升至 `public/`、实现 9 大菜单 26 路由、4 组 8 项指标与一图秀、三态试验匹配（`trial-match.js`）、`dsh/index.js` 与 `lib/client.js` 宿主接入、更新 `README.md` 疾病概要与单测 `test/*.test.mjs` | `al-builder` | `prototypes/`、`public/`、`src/`、`lib/`、`dsh/`、`test/`、`README.md` | `npm run build`、`npm run check`、`npm test`、`npm run audit` 全绿 | 待执行 |
| **M5 浏览器探针与装机验证** | 运行三套浏览器探针（`probe-disease-primer.mjs`、`probe-page-view.mjs`、`verify-tabs-on-artifact.py`）、`verify-desktop-load.mjs` 与 `npm run pack:check` | `al-verifier` / `al-builder` | 仅测试与验证报告 | 探针全绿、截图无重叠无溢出、DSH Desktop 加载成功 | 待执行 |

## 2. 给 Builder 的直接衔接指引

1. **临床试验数据直接消费**：
   - 前端/服务端可直接读取 `research/trials-snapshot.json`（272 条去重 AL 试验，快照日期 `2026-11-24`，含 `nctId`、`status`、`statusLabel`、`phases`、`countries`、`hasChinaSite`、`chinaCities`、`organFocus`、`lineOfTherapy`、`tags`、`eligibilityCriteria`、`sourceUrl`）。
   - 离线 SQLite 位于 `research/al/trials.sqlite`，元数据位于 `research/al/manifest.json`。
2. **试验匹配门禁要点**（对照 `scripts/check-trial-chain.mjs` 与 `scripts/check-trial-matching.mjs`）：
   - 独立模块 `trial-match.js` 计算展示层 `pct`（`comparable.length < 2 ? null : Math.round(ok / comparable.length * 100)`）；
   - 卡片渲染「登记字段符合度」方块 + `n / m 项对得上` 分母行 + 四档中文标签（「字段都对得上 / 部分对得上 / 多数对不上 / 信息不足待核」）；
   - 显式呈现三态（「待确认，需核方案原文」），带「不是入组资格」「登记状态未核实」「快照 2026-11-24」；
   - `tags`（抗 CD38 / t(11;14)/BCL-2 / 抗淀粉样原纤维 / BCMA）单列展示，不进 `cat:` 判据分母。
3. **核心指标与疾病概要要点**：
   - 4 组 8 项指标：`dFLC`、`NT-proBNP`、`hs-cTnT`、`24h 尿蛋白`、`eGFR`、`ALP`、`晨起体重`、`浮肿与体位性低血压自评`；
   - `primer-data.js` 固定 `definition / evidence / landscape / trend` 四段，`landscape` 末条原话照抄肿瘤/血液疾病固定出口句，`trend` 段零预测词。

## 3. 回归验证命令总表

```bash
node scripts/check-trial-snapshot.mjs .
npm run build
npm run release:check
npm run pack:check
```
