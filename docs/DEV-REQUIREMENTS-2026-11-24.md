# 开发强约束核验清单（2026-11-24 · 小轻宝 ALPal）

- **项目**：`@xyb-community/light-chain-amyloidosis-workbench`（系统性轻链淀粉样变性 AL Amyloidosis · 小轻宝 ALPal · NCCN #30）
- **基线日期**：2026-11-24
- **审核状态声明**：**0 患者访谈 / 0 临床审核**（当前约束全部围绕工程可验证性与公开医疗边界制定）。

每条约束均对应唯一可复算命令或浏览器探针证据，禁止仅凭文档自述放行：

| 编号 | 强约束条目 | 验证方式 / 门禁命令 | 通过判据 |
| --- | --- | --- | --- |
| **DR-01** | 版本四处一致（`VERSION` / `package.json` / `lib/version.js` / `public/index.html`） | `node scripts/check-version-literal.mjs` & `npm run audit` | 退出码 0，无版本字面量漂移 |
| **DR-02** | DSH 宿主合同：`customFrame: true`、`businessWidth: 0.65`（≤0.7）、避让 `--dsh-frame-leading-clearance`、`public/` 随包发出 | `node scripts/check-host-contract.mjs` & `node scripts/check-conformance.mjs .` | `panel/*`、`pkg/*`、`ui/*` 全绿 |
| **DR-03** | 原生 AI 对话面板常挂载 + `display` 显隐 + `currentSession/ownsSession` 归属校验 | `node scripts/check-agent-pane-contract.mjs .` | 退出码 0，隐藏不丢草稿与状态 |
| **DR-04** | 无他病种、非 AL 亚型误混及家族底本品牌残留词 | `node scripts/check-derivative-leftovers.mjs .` + 全仓关键词扫描 | 0 命中 |
| **DR-05** | 临床试验真实快照完整性：`research/al/` 四件套（272 条去重 AL 试验，快照 2026-11-24）与 `research/trials-snapshot.json` | `node scripts/check-trial-snapshot.mjs .` | `PASS snapshot consistency: 1 snapshot(s)`，`records=272/272`，`sourceStatuses=3` |
| **DR-06** | 临床试验四段链路与三态匹配：有 `pct`（可对照 `<2` 守卫）、`登记字段符合度`、`n / m 项对得上`、三态、无 `eligible`/`suitability`/`match_score`、带「不是入组资格」「未核实」「快照」 | `node scripts/check-trial-chain.mjs .` & `node scripts/check-trial-matching.mjs .` | 两个脚本均退出码 0 |
| **DR-07** | 4 组 8 项 AL 指标与「一图秀」：dFLC / NT-proBNP / hs-cTnT / 24h 尿蛋白 / eGFR / ALP / 晨起体重 / 浮肿与低血压自评，全期独立归一化，上限 4 条，关治疗条曲线不变 | `node scripts/probe-page-view.mjs` & `npm test` | 曲线坐标不变，窄屏 390px 无横向溢出 |
| **DR-08** | 疾病概要（`?` 整页面板）：四段顺序正确、`primer-data.js` 唯一源、`landscape` 含固定出口句、`trend` 零禁止词 | `node scripts/check-primer-links.mjs` & `node scripts/probe-disease-primer.mjs` | P1–P8 全绿，`primer/*` 全绿 |
| **DR-09** | 前端语法、CSS 类覆盖、文案红线、Schema 词表、无占位符、UI 一致性与路由前缀 | `npm run check` | 全部 25 项子检查退出码 0 |
| **DR-10** | 9 大一级菜单 × 26 条叶子路由可访问且无控制台报错 | `python3 scripts/verify-tabs-on-artifact.py` & `node scripts/verify-desktop-load.mjs` | 26 路由切换无异常，桌面加载通过 |
| **DR-11** | 本机优先数据目录与患者建档流程可用 | `node scripts/check-data-dir.mjs .` & `node scripts/check-patient-create.mjs .` | 退出码 0 |
| **DR-12** | 打包与发布自检 | `npm run release:check` & `npm run pack:check` | 零 FAIL，`npm pack --dry-run` 包含 `dsh/`、`lib/`、`public/`、`assets/` |
