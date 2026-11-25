# 开发强约束总则（小轻宝 ALPal · 系统性轻链淀粉样变性）

- **适用仓**：`@xyb-community/light-chain-amyloidosis-workbench`
- **日期**：2026-11-24（当日可验证约束清单见 `docs/DEV-REQUIREMENTS-2026-11-24.md`）
- **证据与审核声明**：**0 患者访谈 / 0 临床审核**。

## 1. 医疗安全与表达红线（零容忍）
1. **不自动计算分期**：Mayo 2004 / 欧版改良 / Mayo 2012 / Palladini 肾脏分期仅支持原样抄录医生诊断原话与出处，界面与代码不得出现自动分期算分逻辑。
2. **不给出诊疗或调药建议**：对于 Dara-CyBorD、CyBorD、HDM-ASCT、维奈克拉、利尿剂或限液量，工作台只记录医嘱与已发生事件，绝不排序推荐、不比较疗效优劣、不指导自行加减药。
3. **不混串他病种**：严格限定为**系统性 AL 型轻链淀粉样变性**；不得与其他淀粉样变性亚型或其他瘤种/血液病底本文案混用，必须通过 `scripts/check-derivative-leftovers.mjs`。
4. **私密记录严格隔离**：情绪与照护压力笔记独立存储，默认不进入复诊导出摘要与 AI 默认上下文。

## 2. 宿主与面板工程硬约束
1. `lib/layout.js` 唯一来源声明 `customFrame: true`、`businessWidth: 0.65`（严禁超过 `0.7`）、`AGENT_PANE` 区间 `25%–45%`。
2. 顶栏左侧必须使用 `--dsh-frame-leading-clearance` 避让 macOS 窗口按钮。
3. 原生 AI 面板必须常挂载并以 `display` 切换显隐，并通过 `currentSession()` + `ownsSession()` 校验会话归属。
4. `public/` 必须随包发出（位于 `package.json` `files` 白名单），`lib/client.js` 通过 `UI_ENTRY` 加载，`dsh/index.js` 注册对应 UI 静态路由。

## 3. 核心指标与「一图秀」强约束
1. 固定覆盖 4 组 8 项 AL 核心指标：`dFLC`、`NT-proBNP`、`hs-cTnT`、`24h 尿蛋白`、`eGFR`、`ALP`、`晨起体重`、`浮肿与体位性低血压自评`。
2. 「一图秀」采用左栏控制两列版式，最多同时勾选 4 条曲线，按各指标**全期** min/max 独立归一化，常显「区间是全部记录的最小–最大，不是正常范围」。
3. 开关治疗节点泳道后，上方所有指标曲线路径与点位坐标保持不变。
4. 指标卡固定高度、正反面翻转不位移且状态独立。

## 4. 临床试验四段链路强约束（35 号规范）
1. **快照真实且一致**：`research/al/` 四件套（`manifest.json`、`trials.jsonl`、`trials.sqlite`、`SUMMARY.md`）与 `research/trials-snapshot.json` 必须源自 ClinicalTrials.gov API v2 真实拉取，并通过 `node scripts/check-trial-snapshot.mjs .` SHA-256 与逐字段校验。
2. **三态与展示层粗筛**：
   - 每条判据输出三态（对得上 / 对不上 / 待确认，需核方案原文）；
   - 展示「登记字段符合度」方块 + `n / m 项对得上` 分母行 + 四档标签；
   - 可对照项 `< 2` 时 `pct = null`（不显示百分数）；
   - 药物靶点（抗 CD38、BCL-2、抗淀粉样原纤维、BCMA）只作标签展示，绝不计入分母；
   - 严禁出现 `suitability`、`适配度`、`入组概率`、`match_score` 或落库 `eligible` 列；
   - 常显「不是入组资格」「登记状态未核实」「快照 2026-11-24」「以官方登记页为准」。

## 5. 疾病概要（36 号规范）强约束
1. 唯一内容源在 `prototypes/<vX>/primer-data.js`（`definition / evidence / landscape / trend` 四段齐全），README 同步 `## 疾病概要` 四段。
2. `landscape` 末条原话照抄固定出口句；`trend` 段零预测词、零推荐词，只写带日期/版本号的已发生事实。
