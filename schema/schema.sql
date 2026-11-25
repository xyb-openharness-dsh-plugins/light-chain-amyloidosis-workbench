/* 系统性轻链淀粉样变性（AL Amyloidosis · 小轻宝 ALPal · NCCN #30）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患者/照护者视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 系统性 AL 淀粉样变性数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、分期类、评分分级类、线序类、疗效类或入选资格类列名；
 *   B. 刚果红染色、激光显微切割质谱（LMD-MS）AL 分型、t(11;14) FISH 与 Mayo 心脏/肾脏分期仅在 al_pathology.mayo_documented_text 原文照录，严禁系统推算；
 *   C. dFLC、NT-proBNP、hs-cTnT、24h 尿蛋白、eGFR、ALP 与晨起体重仅存客观数值与化验单自带参考区间，不作脏器缓解自动判定；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 AL-λ · Mayo II 期 · Dara-CyBorD 第 1 周期 / 长期脏器缓解随访）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- Dara-CyBorD 启治或 ASCT/巩固完成随访锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「Dara-CyBorD 第 1 周期启治日」「血液学深度缓解长期随访锚点」
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- flc_liver / cardiac_markers / renal_markers / fluid_symptom
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（数值平滑曲线） / discrete_node（分类自评只画节点不连线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct（检验类百分比） / abs（体重与症状绝对差值）
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE v5.0 条目（如 蛋白尿 / 体位性低血压 / 肢体水肿），无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

/* 化验与监测时序：可比组 = care_phase + method + org + unit，不做跨组合并 */
CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 初诊基线 / Dara-CyBorD诱导期 / 维奈克拉靶向期 / ASCT巩固期 / 脏器缓解长期随访
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本，与 value 可并存或二选一
  unit          TEXT,
  ref_low       REAL,            -- 本张化验单自带参考下限
  ref_high      REAL,            -- 本张化验单自带参考上限
  method        TEXT,            -- 散射比浊法FLC / 电化学发光法 / 邻苯三酚红法 / CKD-EPI估算 / 居家晨起称重 / 自评记录
  org           TEXT,            -- 检验机构或「本人自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、系统性 AL 淀粉样变性专属临床实体（7） ---------- */

/* 1. 刚果红染色、质谱 LMD-MS 分型、t(11;14) FISH 与 Mayo 心脏/肾脏分期原话照录 */
CREATE TABLE IF NOT EXISTS al_pathology (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date             TEXT,            -- 活检/质谱/FISH 报告日期
  biopsy_site               TEXT NOT NULL,   -- 如 腹壁脂肪抽吸 + 肾穿刺活检 + 骨髓活检
  histology_text            TEXT NOT NULL,   -- 组织学描述原话（刚果红染色阳性，偏振光下呈苹果绿双折光）
  congo_red_result          TEXT,            -- positive / negative / not_tested
  ms_typing_text            TEXT,            -- 激光显微切割质谱（LMD-MS）或免疫电镜分型原话（如 AL-λ 型）
  involved_light_chain      TEXT,            -- lambda / kappa
  bm_plasma_cell_pct        REAL,            -- 骨髓克隆性浆细胞比例（%）
  fish_t11_14_status        TEXT,            -- positive / negative / not_tested
  fish_other_text           TEXT,            -- 其他 FISH 细胞遗传学原话（如 1q21 扩增阴性 / del(17p) 阴性）
  mayo_documented_text      TEXT,            -- 病历原话照录 Mayo 2004/2012 心脏分期与肾脏分期（工作台绝不推算）
  organ_involvement_text    TEXT,            -- 病历原话记录的受累脏器清单（如 心脏、肾脏；排除 ATTR 野生型/遗传型）
  pathology_org             TEXT,
  report_ref                TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER,
  created_on                TEXT
);

/* 2. 血液学（dFLC/IFE）与心肾肝多脏器随访评估记录 */
CREATE TABLE IF NOT EXISTS organ_assessments (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on           TEXT NOT NULL,
  timepoint_label       TEXT NOT NULL,   -- baseline / cycle_1 / cycle_3 / cycle_6 / post_asct / long_followup
  dflc_mg_l             REAL,            -- 血清游离轻链差值 dFLC（mg/L）
  nt_probnp_pg_ml       REAL,            -- NT-proBNP（pg/mL）
  proteinuria_g_24h     REAL,            -- 24 小时尿蛋白定量（g/24h）
  echo_gls_text         TEXT,            -- 心脏超声室间隔厚度 / LVEF / 纵向应变 GLS 原话
  ife_urine_text        TEXT,            -- 血/尿免疫固定电泳（IFE）原话
  doctor_note_verbatim  TEXT,            -- 血液科/心内科病历原话照录（不自动判定缓解深度）
  scan_org              TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER,
  created_on            TEXT
);

/* 3. Dara-CyBorD、维奈克拉（t(11;14)）、ASCT 移植与利尿支持治疗历程 */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- dara_cybord / venetoclax / asct / cybord / dara_maint / diuretic_support / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道，如 Dara-CyBorD 诱导 / 维奈克拉 / ASCT 巩固 / 达雷维持）
  regimen_text     TEXT,              -- 完整方案原话（如 达雷妥尤单抗 1800 mg 皮下 + 环磷酰胺 + 硼替佐米 + 地塞米松）
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  cycle_count      INTEGER,           -- 周期数（如 6 周期）
  dara_sc_note     TEXT,              -- 皮下注射耐受/血型配血（CD38 干扰交叉配血）备注
  status_text      TEXT,              -- 已完成 / 进行中 / 维持随访中 / 计划中
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 4. 心脏容量负荷、限液限盐与利尿剂体重预警日志 */
CREATE TABLE IF NOT EXISTS cardiac_fluid_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  morning_weight_kg    REAL,            -- 晨起排尿后空腹体重（kg）
  fluid_intake_ml      INTEGER,         -- 当日饮水/汤液总量（mL，如限液 ≤1500 mL）
  urine_output_ml      INTEGER,         -- 当日尿量估计（mL）
  diuretic_text        TEXT,            -- 利尿剂医嘱执行记录（如 托拉塞米 10 mg qd + 螺内酯 20 mg qd）
  dyspnea_orthopnea    INTEGER DEFAULT 0, -- 活动气促或夜间不能平卧（0 否 / 1 是）
  bp_hr_text           TEXT,            -- 静息血压与心率（如 106/68 mmHg · HR 74）
  emergency_flag       INTEGER DEFAULT 0, -- 是否触发 3 日体重骤增 ≥2 kg 或气促急诊评估提示（0 否 / 1 是）
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 5. 肾病综合征浮肿、24h 尿蛋白与肾功能随访日志 */
CREATE TABLE IF NOT EXISTS renal_edema_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  proteinuria_24h      REAL,            -- 24 小时尿蛋白定量（g/24h）
  serum_albumin_g_l    REAL,            -- 血清白蛋白（g/L）
  egfr_val             REAL,            -- eGFR（mL/min/1.73m²）
  edema_site_text      TEXT,            -- 下肢凹陷性水肿部位与程度描述
  salt_limit_note      TEXT,            -- 低盐饮食（<3g/日）与避免肾毒性药物（NSAIDs/造影剂）记录
  org                  TEXT,
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 6. 体位性低血压、防跌倒与自主/周围神经随访日志 */
CREATE TABLE IF NOT EXISTS orthostatic_neuro_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on          TEXT NOT NULL,
  supine_bp_text       TEXT,            -- 卧位血压（如 114/72 mmHg）
  standing_bp_text     TEXT,            -- 起立 1–3 分钟立位血压（如 92/60 mmHg）
  orthostatic_level    INTEGER,         -- 浮肿与体位性低血压综合自评（0–4 离散节点）
  dizzy_syncope_flag   INTEGER DEFAULT 0, -- 起身黑矇/头晕或险些跌倒（0 否 / 1 是）
  gi_neuro_text        TEXT,            -- 腹泻/便秘交替、早饱、手足麻木（硼替佐米相关）记录
  fall_prevention_note TEXT,            -- 慢起身三步法、弹力袜、米多君医嘱与防跌倒措施备注
  org                  TEXT,
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 7. 抗感染预防（带状疱疹/PJP）与达雷妥尤单抗/硼替佐米安全日志 */
CREATE TABLE IF NOT EXISTS infection_dara_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  anc_val              REAL,            -- 中性粒细胞绝对值（×10^9/L）
  igg_val              REAL,            -- 血清 IgG（g/L，评估低丙种球蛋白）
  temp_max_c           REAL,            -- 当日最高体温（℃）
  antiviral_pjp_note   TEXT,            -- 阿昔洛韦防带状疱疹（硼替佐米/达雷期）与复方新诺明备注
  cd38_blood_card_flag INTEGER DEFAULT 1, -- 是否随身携带 CD38 单抗血型配血提示卡（0 否 / 1 是）
  emergency_flag       INTEGER DEFAULT 0, -- 是否曾触发 ≥38.0℃ 发热或晕厥急诊提示（0 否 / 1 是）
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

/* 私密与心理感受日志（缺省 is_private=1，强隔离） */
CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / organ_anxiety / diet_burden / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 初诊确诊震惊 / 限液限盐疲惫 / 起身头晕怕跌倒 / 照护分担
  body          TEXT NOT NULL,
  author        TEXT,            -- 本人 / 家属
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* 复诊准备条目与问题清单 */
CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 dFLC 下降幅度 / NT-proBNP 与利尿剂调整 / t(11;14) 后续方案）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

/* 临床试验匹配线索与本地收藏（pct 只在展示层计算） */
CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,          -- JSON 数组：逐条判据三态证据链
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

/* 患者/照护者看法（恒不为结论） */
CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（8） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 刚果红与质谱AL分型 / 骨髓与t(11;14)FISH / 心脏超声与MRI / 游离轻链与24h尿蛋白 / 治疗随访小结
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0, -- 核对采用才置 1；未采用不进事实层
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_al_pathology_profile ON al_pathology(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_organ_assess_profile ON organ_assessments(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_treatments_profile ON treatment_courses(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_cardiac_fluid_profile ON cardiac_fluid_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_renal_edema_profile ON renal_edema_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_ortho_neuro_profile ON orthostatic_neuro_logs(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_inf_dara_profile ON infection_dara_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
