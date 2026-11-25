/* 系统性轻链淀粉样变性（AL Amyloidosis · 小轻宝 ALPal · NCCN #30）演示数据
 * 全部为虚构合成示例（0 患者访谈 · 0 临床审核），用于交互演示与单元测试；
 * 档案 A（林婉清）：初诊 Mayo II 期肾心受累 · Dara-CyBorD 第 1 周期；
 * 档案 B（陈志远）：经 Dara-CyBorD/ASCT 达血液学 CR/VGPR 及心脏脏器缓解后长期随访。
 */
;(function (global) {
  'use strict'

  var METRIC_GROUPS = [
    { key: 'flc_liver', title: '轻链克隆与肝受累标志' },
    { key: 'cardiac_markers', title: '心脏受累与心肌标志' },
    { key: 'renal_markers', title: '肾脏蛋白尿与滤过率' },
    { key: 'fluid_symptom', title: '晨起体重与浮肿低血压自评' }
  ]

  var METRIC_DEFS = [
    {
      key: 'DFLC', title: '血清游离轻链差值（dFLC）', shortTitle: '血清 dFLC',
      category: 'flc_liver', catTitle: '轻链克隆与肝受累标志',
      unit: 'mg/L', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#5b4b8a', ctcaeTerm: null,
      refNote: 'dFLC = 受累轻链 − 非受累轻链；同院同法连续追踪压低趋势，治疗评估由主诊医生结合血/尿 IFE 综合判定'
    },
    {
      key: 'ALP', title: '碱性磷酸酶（ALP / 肝受累）', shortTitle: '碱性磷酸酶 ALP',
      category: 'flc_liver', catTitle: '轻链克隆与肝受累标志',
      unit: 'U/L', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#7c63b5', ctcaeTerm: '碱性磷酸酶升高',
      refNote: '参考区间 35–100 U/L；明显高于 1.5 倍正常上限并伴肝大时常提示医生关注肝脏淀粉样受累'
    },
    {
      key: 'NT_PROBNP', title: '氨基末端脑钠肽前体（NT-proBNP）', shortTitle: 'NT-proBNP',
      category: 'cardiac_markers', catTitle: '心脏受累与心肌标志',
      unit: 'pg/mL', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#3e3263', ctcaeTerm: null,
      refNote: '常规参考 <125 pg/mL；受肾功能与容量负荷影响明显，需结合晨起体重、利尿剂与心内科/血液科原话理解'
    },
    {
      key: 'HS_CTNT', title: '高敏肌钙蛋白 T（hs-cTnT）', shortTitle: '高敏肌钙蛋白 T',
      category: 'cardiac_markers', catTitle: '心脏受累与心肌标志',
      unit: 'ng/L', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#b35c44', ctcaeTerm: null,
      refNote: '参考区间 <14.0 ng/L；反映心肌微损伤趋势，不同医院检测试剂（cTnT vs cTnI）不跨法合并比较'
    },
    {
      key: 'PROTEINURIA_24H', title: '24 小时尿蛋白定量', shortTitle: '24h 尿蛋白',
      category: 'renal_markers', catTitle: '肾脏蛋白尿与滤过率',
      unit: 'g/24h', decimals: 2, chartMode: 'curve', changeMode: 'pct',
      color: '#2d7d6b', ctcaeTerm: '蛋白尿',
      refNote: '参考区间 <0.15 g/24h；肾病综合征样蛋白尿常伴低白蛋白与下肢浮肿，需准确留取全天 24 小时尿液'
    },
    {
      key: 'EGFR', title: '估算肾小球滤过率（eGFR）', shortTitle: '肾小球滤过率 eGFR',
      category: 'renal_markers', catTitle: '肾脏蛋白尿与滤过率',
      unit: 'mL/min/1.73m²', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#3c6e8c', ctcaeTerm: null,
      refNote: '参考区间 ≥90 mL/min/1.73m²；日常避免 NSAIDs 止痛药与非必要含碘造影剂，利尿期间监测肌酐与电解质'
    },
    {
      key: 'WEIGHT_EDEMA', title: '晨起空腹体重（液体潴留追踪）', shortTitle: '晨起空腹体重',
      category: 'fluid_symptom', catTitle: '晨起体重与浮肿低血压自评',
      unit: 'kg', decimals: 1, chartMode: 'curve', changeMode: 'abs',
      color: '#b36b12', ctcaeTerm: '肢体水肿',
      refNote: '每日清晨排尿后、进食前固定秤称重；若 3 天内体重骤增 ≥2.0 kg 或夜间平卧气促，需及时联系医生评估容量'
    },
    {
      key: 'AL_ORTHOSTATIC_EDEMA', title: '浮肿与体位性低血压自评', shortTitle: '浮肿低血压自评',
      category: 'fluid_symptom', catTitle: '晨起体重与浮肿低血压自评',
      unit: '级', decimals: 0, chartMode: 'discrete_node', changeMode: 'abs',
      color: '#c05621', ctcaeTerm: '体位性低血压 / 肢体水肿',
      refNote: '0 无不适 · 1 轻度踝肿或偶发起身头晕 · 2 中度凹陷水肿/起身黑矇 · 3 明显气促或险些跌倒 · 4 需急诊评估（仅画离散节点）'
    }
  ]

  var TRIAL_SNAPSHOT_META = {
    snapshotDate: '2026-11-24',
    source: 'ClinicalTrials.gov API v2',
    total: 272,
    recruiting: 48,
    chinaCount: 41,
    honestyNote: '登记状态一律「未核实」；是否可入组需人工核对官方登记页与主诊医生核实；健康人群/预防性疫苗试验已做硬性排除。'
  }

  var TRIAL_SAMPLES = [
    {
      recordId: 'NCT07215494',
      nctId: 'NCT07215494',
      title: '系统性轻链（AL）淀粉样变性一线 Dara-BorCyD 治疗与微小残留病（MRD）多中心临床研究（北大一院等）',
      fullTitle: 'A Clinical Study on Minimal Residual Disease in Patients With Systemic Light Chain Amyloidosis',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['NA'],
      conditions: ['Light Chain (AL) Amyloidosis', 'MRD'],
      interventions: ['First-Line Dara-BorCyD Treatment'],
      countries: ['China'],
      hasChinaSite: true,
      isAlSpecific: true,
      purposeSummary: '在初治系统性 AL 淀粉样变性中国患者中评估一线 Dara-BorCyD 诱导后的深度血液学缓解与 MRD 动力学特征。',
      routeSummary: '达雷妥尤单抗皮下注射联合硼替佐米皮下、环磷酰胺与地塞米松',
      regimenSummary: '一线 Dara-BorCyD 标准诱导 + 骨髓多参数流式 MRD 监测；重点核对初治状态、质谱/病理确诊与心肾分期入排。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT07215494',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-24'
    },
    {
      recordId: 'NCT07335887',
      nctId: 'NCT07335887',
      title: '新一代 BCL-2 抑制剂 Sonrotoclax 联合地塞米松 ± 达雷妥尤单抗治疗 t(11;14) 阳性原发性 AL 淀粉样变性 II 期研究（北大人民医院）',
      fullTitle: 'Sonrotoclax Plus Dexamethasone With or Without Daratumumab Regimen in Patients With t(11;14) Primary AL Amyloidosis',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2'],
      conditions: ['AL Amyloidosis (AL)', 't(11;14) Positive'],
      interventions: ['Sonrotoclax', 'Daratumumab', 'Dexamethasone'],
      countries: ['China'],
      hasChinaSite: true,
      isAlSpecific: true,
      purposeSummary: '针对携带 t(11;14) 易位的原发性 AL 淀粉样变性患者，评估高选择性 BCL-2 抑制剂 Sonrotoclax 联合方案的深度缓解与耐受性。',
      routeSummary: '口服 Sonrotoclax 联合地塞米松，联用或不联用达雷妥尤单抗皮下注射',
      regimenSummary: '要求 FISH 确认 t(11;14) 阳性；入排需核对心脏 Mayo 分期、dFLC 基线水平与肝肾功能要求。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT07335887',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-24'
    },
    {
      recordId: 'NCT07250269',
      nctId: 'NCT07250269',
      title: 'CD19/BCMA 双靶点 CAR-T（GC012F）治疗中国复发/难治性系统性 AL 淀粉样变性 I 期临床研究',
      fullTitle: 'Study of GC012F, CAR-T Therapy Targeting CD19 and BCMA in Chinese Participants With Relapsed or Refractory AL Amyloidosis',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE1'],
      conditions: ['Relapsed/Refractory AL Amyloidosis'],
      interventions: ['GC012F Injection'],
      countries: ['China'],
      hasChinaSite: true,
      isAlSpecific: true,
      purposeSummary: '探索自体 CD19/BCMA 双靶点快速制备 CAR-T（GC012F）在复发/难治性 AL 淀粉样变性中国患者中的安全性与初步疗效。',
      routeSummary: '单次静脉回输自体 CAR-T 细胞（住院严密心肾监护）',
      regimenSummary: 'GC012F 静脉输注（清淋预处理后回输）；重点核对既往抗 CD38/蛋白酶体抑制剂治疗史及 LVEF/心功能耐受标准。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT07250269',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-24'
    },
    {
      recordId: 'NCT06292780',
      nctId: 'NCT06292780',
      title: 'BCMA×CD3 双特异性抗体 Linvoseltamab 治疗复发/难治性系统性轻链淀粉样变性 I/II 期国际多中心研究',
      fullTitle: 'A Trial to Learn if Linvoseltamab is Safe and Works in Adults With Relapsed or Refractory Systemic Light Chain Amyloidosis (AL Amyloidosis)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE1', 'PHASE2'],
      conditions: ['Relapsed/Refractory Systemic Light Chain Amyloidosis'],
      interventions: ['Linvoseltamab'],
      countries: ['Taiwan', 'United States', 'United Kingdom', 'Spain', 'South Korea'],
      hasChinaSite: true,
      isAlSpecific: true,
      purposeSummary: '评估 BCMA×CD3 双特异性抗体 Linvoseltamab 在既往经治后复发或难治的系统性 AL 淀粉样变性成人患者中的安全性与血液学缓解率。',
      routeSummary: '静脉输注（阶梯递增给药以降低 CRS 风险）',
      regimenSummary: 'Linvoseltamab 单药阶梯剂量递增后维持；需核对既往治疗线数、NT-proBNP 上限与感染预防要求。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT06292780',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-24'
    },
    {
      recordId: 'NCT07638683',
      nctId: 'NCT07638683',
      title: 'Teclistamab 联合达雷妥尤单抗（Tec-Dara）治疗初治伴系统性 AL 淀粉样变性的 II 期研究（上海中山医院）',
      fullTitle: 'A Phase II Study to Evaluate the Efficacy and Safety of Teclistamab in Combination With Daratumumab (Tec-Dara) in Newly Diagnosed Multiple Myeloma With Concurrent Light Chain Amyloidosis (MM+AL).',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Multiple Myeloma', 'AL Amyloidosis'],
      interventions: ['Teclistamab', 'Daratumumab'],
      countries: ['China'],
      hasChinaSite: true,
      isAlSpecific: true,
      purposeSummary: '评估皮下 BCMA×CD3 双抗 Teclistamab 联合达雷妥尤单抗在初治伴发 AL 淀粉样变性患者中的快速克隆清除与脏器改善潜力。',
      routeSummary: '皮下注射双免疫靶向联合（门诊/日间随访）',
      regimenSummary: 'Teclistamab 联合 Daratumumab；需核对并发诊断标准、免疫球蛋白 IgG 监测与抗感染预防方案。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT07638683',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-24'
    }
  ]

  var profiles = [
    {
      id: 'A',
      name: '林婉清',
      ageYears: 58,
      tag: 'AL-λ · Mayo II 期肾心受累 · Dara-CyBorD 第 1 周期',
      headline: '初诊系统性 AL-λ 淀粉样变性（肾心受累、质谱确诊 AL-λ、t(11;14) 阴性），正处于 Dara-CyBorD 第 1 周期诱导；dFLC 由 268 mg/L 降至 84.5 mg/L，严格限液 ≤1500 mL 并每日晨起称重。',
      anchorDate: '2026-10-28',
      anchorLabel: 'Dara-CyBorD 第 1 周期启治日',
      actionPlan: '【血液科/心内科联合病历原话】按 ANDROMEDA 方案完成 Dara-CyBorD 第 1 周期皮下达雷妥尤单抗+硼替佐米+环磷酰胺+地塞米松；每日限液 1500 mL、低盐 <3g/日、晨起空腹称重，托拉塞米 10 mg qd + 螺内酯 20 mg qd 维持；坚持口服阿昔洛韦防带状疱疹，随身携带 CD38 血型配血卡；第 2 周期前复查 dFLC、NT-proBNP、hs-cTnT 与 24h 尿蛋白。',
      isDemo: true,
      pathology: {
        specimenDate: '2026-10-15',
        biopsySite: '腹壁皮下脂肪抽吸 + 肾穿刺活检 + 髂后上棘骨髓活检',
        histologyText: '肾小球系膜区及毛细血管壁见均质粉染无结构物质沉积，刚果红染色强阳性，偏振光显微镜下呈特征性苹果绿双折光；骨髓浆细胞占 8.5%，流式提示单克隆 λ 轻链限制性表达。',
        congoRedResult: 'positive',
        msTypingText: '激光显微切割质谱（LMD-MS）：检出高丰度免疫球蛋白 λ 轻链恒定区肽段，明确分型为 AL-λ 型淀粉样变性（排除 ATTR 与 AA 型）。',
        involvedLightChain: 'lambda',
        bmPlasmaCellPct: 8.5,
        fishT1114Status: 'negative',
        fishOtherText: 'FISH：t(11;14) 阴性，del(17p) 阴性，1q21 扩增阴性，t(4;14) 阴性。',
        mayoDocumentedText: '【病历原文】Mayo 2012 心脏分期 II 期（基线 dFLC 268 mg/L，NT-proBNP 1620 pg/mL，hs-cTnT 32.4 ng/L）；肾脏分期 II 期（24h 尿蛋白 5.42 g，eGFR 64）。',
        organInvolvementText: '心脏（室间隔 13.2 mm，LVEF 58%，心尖保留型 GLS -13.5%）、肾脏（肾病综合征样蛋白尿）；肝脏 ALP 正常。',
        typingLabel: 'AL-λ 型 · t(11;14) 阴性 · Mayo II 期',
        pathologyOrg: '北京某三甲医院病理科与血液专科实验室',
        reportRef: 'rep-a-path'
      },
      organAssessments: [
        {
          id: 'oa-a1', assessedOn: '2026-10-18', timepointLabel: 'baseline',
          dflcMgL: 268.0, ntProbnpPgMl: 1620, proteinuriaG24h: 5.42,
          echoGlsText: '室间隔 13.2 mm，左室后壁 12.8 mm，LVEF 58%，GLS -13.5%（心尖相对保留）',
          ifeUrineText: '血/尿免疫固定电泳均见单克隆 IgG-λ 及游离 λ 条带',
          doctorNoteVerbatim: '【原话】初诊基线肾心双脏器受累，Mayo II 期，适合一线 Dara-CyBorD 诱导。',
          scanOrg: '血液内科/心内科', note: '治疗前完整基线'
        },
        {
          id: 'oa-a2', assessedOn: '2026-11-20', timepointLabel: 'cycle_1',
          dflcMgL: 84.5, ntProbnpPgMl: 1380, proteinuriaG24h: 4.65,
          echoGlsText: '计划第 3 周期末复查心脏超声与 GLS',
          ifeUrineText: '血 IFE 仍见弱 λ 条带（较初诊变淡）',
          doctorNoteVerbatim: '【原话】Dara-CyBorD 第 1 周期末 dFLC 明显回落，容量控制尚可，继续第 2 周期。',
          scanOrg: '血液内科', note: '第 1 周期末复评'
        }
      ],
      treatments: [
        {
          id: 'tr-a1', courseKind: 'diuretic_support', title: '限液利尿心肾支持',
          regimenText: '限液 ≤1500 mL/日 + 低盐 <3g/日 + 托拉塞米 10 mg qd + 螺内酯 20 mg qd',
          startDate: '2026-10-18', endDate: null, cycleCount: null, daraScNote: null,
          statusText: '进行中', org: '心内科 / 肾内科联合门诊', note: '每日晨起称重监测浮肿'
        },
        {
          id: 'tr-a2', courseKind: 'dara_cybord', title: 'Dara-CyBorD 第 1 周期',
          regimenText: '达雷妥尤单抗 1800 mg 皮下每周一次 + 环磷酰胺 300 mg/m² + 硼替佐米 1.3 mg/m² 皮下 + 地塞米松 20 mg',
          startDate: '2026-10-28', endDate: null, cycleCount: 1,
          daraScNote: '首剂皮下注射无严重输注反应；已领取并随身携带 CD38 单抗血型配血提示卡',
          statusText: '进行中', org: '血液内科日间病房', note: '同步口服阿昔洛韦 400 mg bid 预防带状疱疹'
        }
      ],
      labs: [
        { id: 'la1', metricKey: 'DFLC', date: '2026-10-18', carePhase: '初诊基线', value: 268.0, unit: 'mg/L', refLow: 0, refHigh: 20, method: '散射比浊法FLC', org: '检验科', note: '受累 λ 286 - κ 18' },
        { id: 'la2', metricKey: 'DFLC', date: '2026-11-04', carePhase: 'Dara-CyBorD诱导期', value: 192.4, unit: 'mg/L', refLow: 0, refHigh: 20, method: '散射比浊法FLC', org: '检验科', note: 'C1D8 复查' },
        { id: 'la3', metricKey: 'DFLC', date: '2026-11-12', carePhase: 'Dara-CyBorD诱导期', value: 126.0, unit: 'mg/L', refLow: 0, refHigh: 20, method: '散射比浊法FLC', org: '检验科', note: 'C1D15 复查' },
        { id: 'la4', metricKey: 'DFLC', date: '2026-11-20', carePhase: 'Dara-CyBorD诱导期', value: 84.5, unit: 'mg/L', refLow: 0, refHigh: 20, method: '散射比浊法FLC', org: '检验科', note: '第 1 周期末' },

        { id: 'la5', metricKey: 'NT_PROBNP', date: '2026-10-18', carePhase: '初诊基线', value: 1620, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光法', org: '检验科', note: '初诊基线' },
        { id: 'la6', metricKey: 'NT_PROBNP', date: '2026-11-04', carePhase: 'Dara-CyBorD诱导期', value: 1710, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光法', org: '检验科', note: '激素期轻度波动' },
        { id: 'la7', metricKey: 'NT_PROBNP', date: '2026-11-12', carePhase: 'Dara-CyBorD诱导期', value: 1510, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光法', org: '检验科', note: '限液利尿后回落' },
        { id: 'la8', metricKey: 'NT_PROBNP', date: '2026-11-20', carePhase: 'Dara-CyBorD诱导期', value: 1380, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光法', org: '检验科', note: '较基线下降' },

        { id: 'la9', metricKey: 'HS_CTNT', date: '2026-10-18', carePhase: '初诊基线', value: 32.4, unit: 'ng/L', refLow: 0, refHigh: 14, method: '电化学发光法', org: '检验科', note: '基线轻度升高' },
        { id: 'la10', metricKey: 'HS_CTNT', date: '2026-11-04', carePhase: 'Dara-CyBorD诱导期', value: 31.8, unit: 'ng/L', refLow: 0, refHigh: 14, method: '电化学发光法', org: '检验科', note: '稳定' },
        { id: 'la11', metricKey: 'HS_CTNT', date: '2026-11-20', carePhase: 'Dara-CyBorD诱导期', value: 28.6, unit: 'ng/L', refLow: 0, refHigh: 14, method: '电化学发光法', org: '检验科', note: '稳中有降' },

        { id: 'la12', metricKey: 'PROTEINURIA_24H', date: '2026-10-18', carePhase: '初诊基线', value: 5.42, unit: 'g/24h', refLow: 0, refHigh: 0.15, method: '邻苯三酚红法', org: '检验科', note: '肾病范围蛋白尿' },
        { id: 'la13', metricKey: 'PROTEINURIA_24H', date: '2026-11-05', carePhase: 'Dara-CyBorD诱导期', value: 5.10, unit: 'g/24h', refLow: 0, refHigh: 0.15, method: '邻苯三酚红法', org: '检验科', note: 'C1 期间复查' },
        { id: 'la14', metricKey: 'PROTEINURIA_24H', date: '2026-11-20', carePhase: 'Dara-CyBorD诱导期', value: 4.65, unit: 'g/24h', refLow: 0, refHigh: 0.15, method: '邻苯三酚红法', org: '检验科', note: '开始小幅回落' },

        { id: 'la15', metricKey: 'EGFR', date: '2026-10-18', carePhase: '初诊基线', value: 64, unit: 'mL/min/1.73m²', refLow: 90, refHigh: 140, method: 'CKD-EPI估算', org: '检验科', note: '基线' },
        { id: 'la16', metricKey: 'EGFR', date: '2026-11-04', carePhase: 'Dara-CyBorD诱导期', value: 62, unit: 'mL/min/1.73m²', refLow: 90, refHigh: 140, method: 'CKD-EPI估算', org: '检验科', note: '利尿期稳定' },
        { id: 'la17', metricKey: 'EGFR', date: '2026-11-20', carePhase: 'Dara-CyBorD诱导期', value: 66, unit: 'mL/min/1.73m²', refLow: 90, refHigh: 140, method: 'CKD-EPI估算', org: '检验科', note: '肾功稳定' },

        { id: 'la18', metricKey: 'ALP', date: '2026-10-18', carePhase: '初诊基线', value: 78, unit: 'U/L', refLow: 35, refHigh: 100, method: '生化速率法', org: '检验科', note: '正常范围' },
        { id: 'la19', metricKey: 'ALP', date: '2026-11-20', carePhase: 'Dara-CyBorD诱导期', value: 74, unit: 'U/L', refLow: 35, refHigh: 100, method: '生化速率法', org: '检验科', note: '无肝受累迹象' },

        { id: 'la20', metricKey: 'WEIGHT_EDEMA', date: '2026-10-18', carePhase: '初诊基线', value: 62.8, unit: 'kg', refLow: null, refHigh: null, method: '居家晨起称重', org: '本人自录', note: '双踝中度水肿' },
        { id: 'la21', metricKey: 'WEIGHT_EDEMA', date: '2026-11-04', carePhase: 'Dara-CyBorD诱导期', value: 61.4, unit: 'kg', refLow: null, refHigh: null, method: '居家晨起称重', org: '本人自录', note: '利尿后渐退肿' },
        { id: 'la22', metricKey: 'WEIGHT_EDEMA', date: '2026-11-12', carePhase: 'Dara-CyBorD诱导期', value: 60.2, unit: 'kg', refLow: null, refHigh: null, method: '居家晨起称重', org: '本人自录', note: '限液达标' },
        { id: 'la23', metricKey: 'WEIGHT_EDEMA', date: '2026-11-22', carePhase: 'Dara-CyBorD诱导期', value: 59.6, unit: 'kg', refLow: null, refHigh: null, method: '居家晨起称重', org: '本人自录', note: '水肿明显减轻' },

        { id: 'la24', metricKey: 'AL_ORTHOSTATIC_EDEMA', date: '2026-10-18', carePhase: '初诊基线', value: 2, unit: '级', refLow: 0, refHigh: 4, method: '自评记录', org: '本人自录', note: '双踝凹陷性水肿，快起身偶发头晕' },
        { id: 'la25', metricKey: 'AL_ORTHOSTATIC_EDEMA', date: '2026-11-05', carePhase: 'Dara-CyBorD诱导期', value: 2, unit: '级', refLow: 0, refHigh: 4, method: '自评记录', org: '本人自录', note: '水肿减轻，仍需慢起身' },
        { id: 'la26', metricKey: 'AL_ORTHOSTATIC_EDEMA', date: '2026-11-22', carePhase: 'Dara-CyBorD诱导期', value: 1, unit: '级', refLow: 0, refHigh: 4, method: '自评记录', org: '本人自录', note: '仅傍晚轻度踝肿，无黑矇' }
      ],
      cardiacFluidLogs: [
        {
          id: 'cf-a1', loggedOn: '2026-10-20', morningWeightKg: 62.6, fluidIntakeMl: 1450, urineOutputMl: 1650,
          diureticText: '托拉塞米 10 mg qd + 螺内酯 20 mg qd', dyspneaOrthopnea: 0,
          bpHrText: '108/70 mmHg · HR 78', emergencyFlag: 0, note: '登楼 2 层略气短，夜间可平卧'
        },
        {
          id: 'cf-a2', loggedOn: '2026-11-22', morningWeightKg: 59.6, fluidIntakeMl: 1380, urineOutputMl: 1720,
          diureticText: '托拉塞米 10 mg qd + 螺内酯 20 mg qd', dyspneaOrthopnea: 0,
          bpHrText: '104/66 mmHg · HR 72', emergencyFlag: 0, note: '体重较初诊回落 3.2 kg，活动耐量改善'
        }
      ],
      renalEdemaLogs: [
        {
          id: 're-a1', loggedOn: '2026-11-20', proteinuria24h: 4.65, serumAlbuminGL: 28.4, egfrVal: 66,
          edemaSiteText: '双踝轻度可凹陷水肿（较上月明显消退）',
          saltLimitNote: '严格低盐 <3g/日，已停用所有非甾体止痛药，避免造影剂',
          org: '肾内科随访', note: '白蛋白由 25.1 升至 28.4 g/L'
        }
      ],
      orthostaticNeuroLogs: [
        {
          id: 'on-a1', assessedOn: '2026-11-21', supineBpText: '110/70 mmHg', standingBpText: '96/62 mmHg',
          orthostaticLevel: 1, dizzySyncopeFlag: 0,
          giNeuroText: '双足趾轻微针刺感（已告知医生关注硼替佐米周围神经），无腹泻',
          fallPreventionNote: '执行床边坐 1 分钟再起立三步法，浴室已铺防滑垫',
          org: '血液内科门诊', note: '立位收缩压降幅 14 mmHg，无黑矇'
        }
      ],
      infectionDaraLogs: [
        {
          id: 'id-a1', loggedOn: '2026-11-20', ancVal: 2.6, iggVal: 6.4, tempMaxC: 36.6,
          antiviralPjpNote: '阿昔洛韦 400 mg bid 规律口服防带状疱疹；乙肝表面抗原阴性',
          cd38BloodCardFlag: 1, emergencyFlag: 0, note: '随身携带 CD38 单抗血型配血提示卡（达雷妥尤单抗可干扰间接抗人球蛋白试验）'
        }
      ],
      meds: [
        { id: 'med-a1', name: '达雷妥尤单抗注射液（皮下）', schedule: '1800 mg 皮下注射，第 1–2 周期每周一次', since: '2026-10-28', note: '已留存基线红细胞抗原表型与配血卡' },
        { id: 'med-a2', name: '托拉塞米 + 螺内酯', schedule: '托拉塞米 10 mg 晨服 + 螺内酯 20 mg 晨服', since: '2026-10-18', note: '按晨起体重与血钾随诊微调' },
        { id: 'med-a3', name: '阿昔洛韦片', schedule: '400 mg 每日两次口服', since: '2026-10-28', note: '硼替佐米/达雷期预防带状疱疹' }
      ],
      visitPrep: [
        { id: 'vp-a1', itemKind: 'question', content: '第 1 周期末 dFLC 已从 268 降到 84.5 mg/L，第 2 周期地塞米松剂量是否需要根据心功能微调？', sourceRef: 'dFLC 与 NT-proBNP 趋势衍生', selectedForExport: true, addedOn: '2026-11-22', answered: false },
        { id: 'vp-a2', itemKind: 'question', content: '双足趾出现轻微针刺感，硼替佐米皮下每周一次的剂量或频次是否需要调整？', sourceRef: '神经随访日志衍生', selectedForExport: true, addedOn: '2026-11-22', answered: false },
        { id: 'vp-a3', itemKind: 'checklist', content: '复诊携带：24h 尿蛋白化验单、近 2 周晨起体重本、CD38 血型配血提示卡', sourceRef: '复诊清单', selectedForExport: true, addedOn: '2026-11-22', answered: false }
      ],
      feelings: [
        { id: 'feel-a1', kind: 'feel', notedOn: '2026-11-18', topic: '限液限盐与初诊压力', body: '每天量水杯、吃无盐饭一开始很难适应，晚上口渴睡不好，但看到脚踝消肿、dFLC 降下来还是有了信心。（私密记录，不进入摘要、导出或 AI 对话）', author: '本人', private: true }
      ],
      reports: [
        {
          id: 'rep-a-path', title: '肾穿刺活检 + 刚果红染色 + 质谱 LMD-MS AL 分型与 FISH 报告', kind: '刚果红与质谱AL分型',
          reportedOn: '2026-10-15', sourceState: '原件已登记',
          keyFinding: '刚果红阳性呈苹果绿双折光；质谱确认 AL-λ 型（排除 ATTR）；骨髓浆细胞 8.5%；FISH t(11;14) 阴性；Mayo 2012 心脏 II 期。',
          fullText: '【报告原文摘录（虚构示例）】\n送检标本：肾穿刺活检组织 + 腹壁脂肪抽吸 + 骨髓活检与细胞遗传学 FISH。\n1. 组织病理：肾小球系膜区及小动脉壁见均质粉染无结构物沉积，刚果红染色强阳性，偏振光下呈特征性苹果绿双折光。\n2. 激光显微切割质谱（LMD-MS）：高丰度免疫球蛋白 λ 轻链恒定区肽段，确认为系统性 AL-λ 型淀粉样变性，排除 ATTR 与 AA 型。\n3. 骨髓与 FISH：克隆性浆细胞占 8.5%，λ 轻链限制性；FISH 示 t(11;14) 阴性，del(17p) 阴性，1q21 扩增阴性。\n4. 多学科病历原话：Mayo 2012 心脏分期 II 期，肾脏分期 II 期；建议一线 Dara-CyBorD 方案并联合心肾容量专护。'
        },
        {
          id: 'rep-a-c1', title: 'Dara-CyBorD 第 1 周期末血清游离轻链与心肾标志物复查单', kind: '游离轻链与24h尿蛋白',
          reportedOn: '2026-11-20', sourceState: '原件已登记',
          keyFinding: 'dFLC 84.5 mg/L（基线 268），NT-proBNP 1380 pg/mL，hs-cTnT 28.6 ng/L，24h 尿蛋白 4.65 g，eGFR 66。',
          fullText: '【化验单摘录（虚构示例）】\n日期：2026-11-20\n血清游离 λ 轻链：101.5 mg/L；血清游离 κ 轻链：17.0 mg/L；dFLC = 84.5 mg/L。\nNT-proBNP：1380 pg/mL；hs-cTnT：28.6 ng/L；24h 尿蛋白定量：4.65 g/24h；血清白蛋白：28.4 g/L；eGFR：66 mL/min/1.73m²；ALP：74 U/L。'
        }
      ],
      docs: [
        { id: 'doc-a1', name: '质谱LMD-MS与肾活检刚果红报告.pdf', docType: '病理与质谱原件', docDate: '2026-10-15', state: '已核对' },
        { id: 'doc-a2', name: 'Dara-CyBorD_C1末_dFLC与NTproBNP化验单.pdf', docType: '检验报告', docDate: '2026-11-20', state: '已核对' }
      ],
      hospitals: [
        { id: 'h-a1', name: '北京某三甲医院', dept: '血液内科（浆细胞病与淀粉样变性专病组）', contact: '主诊门诊每周二/四上午', ver: 1 },
        { id: 'h-a2', name: '北京某三甲医院', dept: '心内科 / 肾内科 MDT 联合随访', contact: '心脏超声与 24h 尿蛋白定期复查', ver: 1 }
      ],
      savedTrials: ['NCT07215494']
    },
    {
      id: 'B',
      name: '陈志远',
      ageYears: 63,
      tag: 'AL-λ · t(11;14)+ · CR/VGPR 心脏脏器缓解后长期随访',
      headline: 't(11;14) 阳性系统性 AL-λ 淀粉样变性（初诊 Mayo II 期心脏受累），经 Dara-CyBorD 诱导联合 ASCT 巩固后达血液学 CR/VGPR 与心脏脏器缓解；dFLC 稳定在 8.6 mg/L，NT-proBNP 由 2480 降至 460 pg/mL。',
      anchorDate: '2025-11-15',
      anchorLabel: 'ASCT 巩固完成与长期随访起点',
      actionPlan: '【血液科长期随访病历原话】血液学持续维持 CR/VGPR（dFLC <10 mg/L，血/尿 IFE 阴性），心脏 NT-proBNP 较基线降幅 >80%，达心脏脏器缓解；目前停化疗进入每 3 个月规律监测 dFLC、NT-proBNP、hs-cTnT 与 24h 尿蛋白；继续日常防跌倒与缓慢起身，维持低盐饮食与适度步行康复。',
      isDemo: true,
      pathology: {
        specimenDate: '2025-04-10',
        biopsySite: '腹壁脂肪抽吸 + 骨髓活检 + 心脏 MRI 延迟强化',
        histologyText: '腹壁脂肪血管壁见淀粉样物质沉积，刚果红阳性呈苹果绿双折光；骨髓克隆性浆细胞 11%，λ 轻链限制性；心脏 MRI 见弥漫心内膜下延迟强化（LGE），符合心肌淀粉样变性表现。',
        congoRedResult: 'positive',
        msTypingText: '激光显微切割质谱（LMD-MS）：确诊系统性 AL-λ 型淀粉样变性（排除 ATTR 型）。',
        involvedLightChain: 'lambda',
        bmPlasmaCellPct: 11.0,
        fishT1114Status: 'positive',
        fishOtherText: 'FISH：t(11;14) 阳性（72% 克隆浆细胞），del(17p) 阴性，1q21 阴性。',
        mayoDocumentedText: '【病历原文】初诊 Mayo 2012 心脏分期 II 期（基线 dFLC 312 mg/L，NT-proBNP 2480 pg/mL，hs-cTnT 46.5 ng/L）；经诱导+ASCT 巩固后当前病历原话：血液学 CR/VGPR、心脏脏器缓解。',
        organInvolvementText: '初诊心脏与轻度肾脏受累（24h 尿蛋白 1.85 g）；目前心肾功能持续改善。',
        typingLabel: 'AL-λ 型 · t(11;14) 阳性 · CR/VGPR 长期随访',
        pathologyOrg: '上海某三甲医院淀粉样变性多学科中心',
        reportRef: 'rep-b-path'
      },
      organAssessments: [
        {
          id: 'oa-b1', assessedOn: '2025-04-12', timepointLabel: 'baseline',
          dflcMgL: 312.0, ntProbnpPgMl: 2480, proteinuriaG24h: 1.85,
          echoGlsText: '室间隔 14.5 mm，LVEF 54%，GLS -11.8%',
          ifeUrineText: '血/尿 IFE 见明显游离 λ 条带',
          doctorNoteVerbatim: '【原话】初诊 Mayo II 期，t(11;14) 阳性，拟行 Dara-CyBorD 诱导后评估 ASCT。',
          scanOrg: '血液内科', note: '初诊基线'
        },
        {
          id: 'oa-b2', assessedOn: '2025-11-15', timepointLabel: 'post_asct',
          dflcMgL: 11.4, ntProbnpPgMl: 980, proteinuriaG24h: 0.72,
          echoGlsText: '室间隔 13.8 mm，LVEF 60%，GLS -14.6%',
          ifeUrineText: '血/尿 IFE 转阴',
          doctorNoteVerbatim: '【原话】ASCT 后 100 天评估达血液学 CR/VGPR，启动心脏脏器缓解长期随访。',
          scanOrg: '血液内科/移植中心', note: '移植后复评'
        },
        {
          id: 'oa-b3', assessedOn: '2026-11-18', timepointLabel: 'long_followup',
          dflcMgL: 8.6, ntProbnpPgMl: 460, proteinuriaG24h: 0.36,
          echoGlsText: '室间隔 12.6 mm，LVEF 63%，GLS -16.8%',
          ifeUrineText: '血/尿 IFE 持续阴性',
          doctorNoteVerbatim: '【原话】移植后 1 年持续血液学深度缓解与心脏/肾脏脏器缓解，每 3 月随访一次。',
          scanOrg: '血液内科/心内科', note: '1 年期随访'
        }
      ],
      treatments: [
        {
          id: 'tr-b1', courseKind: 'dara_cybord', title: 'Dara-CyBorD 4 周期诱导',
          regimenText: '达雷妥尤单抗皮下 + 环磷酰胺 + 硼替佐米 + 地塞米松 × 4 周期',
          startDate: '2025-04-20', endDate: '2025-08-15', cycleCount: 4,
          daraScNote: '4 周期诱导顺利，dFLC 快速压低至 22 mg/L',
          statusText: '已完成', org: '血液内科', note: '达到移植前深度血液学缓解'
        },
        {
          id: 'tr-b2', courseKind: 'asct', title: '美法仑预处理 ASCT 巩固',
          regimenText: '大剂量美法仑（140 mg/m² 减量保护心功能）预处理自体造血干细胞移植',
          startDate: '2025-09-10', endDate: '2025-11-15', cycleCount: 1, daraScNote: null,
          statusText: '已完成', org: '造血干细胞移植病房', note: '造血重建顺利，+100 天血/尿 IFE 阴性'
        },
        {
          id: 'tr-b3', courseKind: 'dara_maint', title: '无化疗脏器缓解长期随访',
          regimenText: '每 3 个月监测 dFLC、NT-proBNP、hs-cTnT 与 24h 尿蛋白，维持心肾康复与防跌倒',
          startDate: '2025-11-16', endDate: null, cycleCount: null, daraScNote: null,
          statusText: '维持随访中', org: '血液内科专病门诊', note: '如有复发迹象可评估 t(11;14) 靶向 BCL-2 抑制剂'
        }
      ],
      labs: [
        { id: 'lb1', metricKey: 'DFLC', date: '2025-04-12', carePhase: '初诊基线', value: 312.0, unit: 'mg/L', refLow: 0, refHigh: 20, method: '散射比浊法FLC', org: '检验科', note: '初诊基线' },
        { id: 'lb2', metricKey: 'DFLC', date: '2025-08-10', carePhase: 'Dara-CyBorD诱导期', value: 22.4, unit: 'mg/L', refLow: 0, refHigh: 20, method: '散射比浊法FLC', org: '检验科', note: '4 周期诱导后' },
        { id: 'lb3', metricKey: 'DFLC', date: '2025-11-15', carePhase: 'ASCT巩固期', value: 11.4, unit: 'mg/L', refLow: 0, refHigh: 20, method: '散射比浊法FLC', org: '检验科', note: '移植后 +100 天' },
        { id: 'lb4', metricKey: 'DFLC', date: '2026-05-15', carePhase: '脏器缓解长期随访', value: 9.2, unit: 'mg/L', refLow: 0, refHigh: 20, method: '散射比浊法FLC', org: '检验科', note: '持续深度缓解' },
        { id: 'lb5', metricKey: 'DFLC', date: '2026-11-18', carePhase: '脏器缓解长期随访', value: 8.6, unit: 'mg/L', refLow: 0, refHigh: 20, method: '散射比浊法FLC', org: '检验科', note: '1 年随访稳定' },

        { id: 'lb6', metricKey: 'NT_PROBNP', date: '2025-04-12', carePhase: '初诊基线', value: 2480, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光法', org: '检验科', note: '初诊基线' },
        { id: 'lb7', metricKey: 'NT_PROBNP', date: '2025-08-10', carePhase: 'Dara-CyBorD诱导期', value: 1640, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光法', org: '检验科', note: '诱导末回落' },
        { id: 'lb8', metricKey: 'NT_PROBNP', date: '2025-11-15', carePhase: 'ASCT巩固期', value: 980, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光法', org: '检验科', note: '移植后明显改善' },
        { id: 'lb9', metricKey: 'NT_PROBNP', date: '2026-05-15', carePhase: '脏器缓解长期随访', value: 620, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光法', org: '检验科', note: '心脏脏器缓解' },
        { id: 'lb10', metricKey: 'NT_PROBNP', date: '2026-11-18', carePhase: '脏器缓解长期随访', value: 460, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光法', org: '检验科', note: '较基线下降 >80%' },

        { id: 'lb11', metricKey: 'HS_CTNT', date: '2025-04-12', carePhase: '初诊基线', value: 46.5, unit: 'ng/L', refLow: 0, refHigh: 14, method: '电化学发光法', org: '检验科', note: '基线升高' },
        { id: 'lb12', metricKey: 'HS_CTNT', date: '2025-11-15', carePhase: 'ASCT巩固期', value: 22.8, unit: 'ng/L', refLow: 0, refHigh: 14, method: '电化学发光法', org: '检验科', note: '显著回落' },
        { id: 'lb13', metricKey: 'HS_CTNT', date: '2026-05-15', carePhase: '脏器缓解长期随访', value: 15.2, unit: 'ng/L', refLow: 0, refHigh: 14, method: '电化学发光法', org: '检验科', note: '接近正常' },
        { id: 'lb14', metricKey: 'HS_CTNT', date: '2026-11-18', carePhase: '脏器缓解长期随访', value: 12.4, unit: 'ng/L', refLow: 0, refHigh: 14, method: '电化学发光法', org: '检验科', note: '恢复参考区间内' },

        { id: 'lb15', metricKey: 'PROTEINURIA_24H', date: '2025-04-12', carePhase: '初诊基线', value: 1.85, unit: 'g/24h', refLow: 0, refHigh: 0.15, method: '邻苯三酚红法', org: '检验科', note: '基线蛋白尿' },
        { id: 'lb16', metricKey: 'PROTEINURIA_24H', date: '2025-11-15', carePhase: 'ASCT巩固期', value: 0.72, unit: 'g/24h', refLow: 0, refHigh: 0.15, method: '邻苯三酚红法', org: '检验科', note: '降幅 >60%' },
        { id: 'lb17', metricKey: 'PROTEINURIA_24H', date: '2026-11-18', carePhase: '脏器缓解长期随访', value: 0.36, unit: 'g/24h', refLow: 0, refHigh: 0.15, method: '邻苯三酚红法', org: '检验科', note: '持续改善' },

        { id: 'lb18', metricKey: 'EGFR', date: '2025-04-12', carePhase: '初诊基线', value: 74, unit: 'mL/min/1.73m²', refLow: 90, refHigh: 140, method: 'CKD-EPI估算', org: '检验科', note: '基线' },
        { id: 'lb19', metricKey: 'EGFR', date: '2026-11-18', carePhase: '脏器缓解长期随访', value: 82, unit: 'mL/min/1.73m²', refLow: 90, refHigh: 140, method: 'CKD-EPI估算', org: '检验科', note: '肾功平稳改善' },

        { id: 'lb20', metricKey: 'ALP', date: '2025-04-12', carePhase: '初诊基线', value: 92, unit: 'U/L', refLow: 35, refHigh: 100, method: '生化速率法', org: '检验科', note: '正常' },
        { id: 'lb21', metricKey: 'ALP', date: '2026-11-18', carePhase: '脏器缓解长期随访', value: 76, unit: 'U/L', refLow: 35, refHigh: 100, method: '生化速率法', org: '检验科', note: '正常稳定' },

        { id: 'lb22', metricKey: 'WEIGHT_EDEMA', date: '2025-04-12', carePhase: '初诊基线', value: 71.5, unit: 'kg', refLow: null, refHigh: null, method: '居家晨起称重', org: '本人自录', note: '基线伴轻度水肿' },
        { id: 'lb23', metricKey: 'WEIGHT_EDEMA', date: '2025-11-15', carePhase: 'ASCT巩固期', value: 67.2, unit: 'kg', refLow: null, refHigh: null, method: '居家晨起称重', org: '本人自录', note: '无水肿' },
        { id: 'lb24', metricKey: 'WEIGHT_EDEMA', date: '2026-11-18', carePhase: '脏器缓解长期随访', value: 68.0, unit: 'kg', refLow: null, refHigh: null, method: '居家晨起称重', org: '本人自录', note: '干体重稳定' },

        { id: 'lb25', metricKey: 'AL_ORTHOSTATIC_EDEMA', date: '2025-04-12', carePhase: '初诊基线', value: 3, unit: '级', refLow: 0, refHigh: 4, method: '自评记录', org: '本人自录', note: '起身黑矇伴活动气促' },
        { id: 'lb26', metricKey: 'AL_ORTHOSTATIC_EDEMA', date: '2025-11-15', carePhase: 'ASCT巩固期', value: 1, unit: '级', refLow: 0, refHigh: 4, method: '自评记录', org: '本人自录', note: '偶发久蹲起身轻度头晕' },
        { id: 'lb27', metricKey: 'AL_ORTHOSTATIC_EDEMA', date: '2026-11-18', carePhase: '脏器缓解长期随访', value: 0, unit: '级', refLow: 0, refHigh: 4, method: '自评记录', org: '本人自录', note: '无浮肿、无体位性头晕，日行 5000 步' }
      ],
      cardiacFluidLogs: [
        {
          id: 'cf-b1', loggedOn: '2026-11-18', morningWeightKg: 68.0, fluidIntakeMl: 1650, urineOutputMl: 1700,
          diureticText: '已停常规袢利尿剂，仅低盐饮食维持', dyspneaOrthopnea: 0,
          bpHrText: '118/74 mmHg · HR 68', emergencyFlag: 0, note: '可平稳步行 5000 步无气促'
        }
      ],
      renalEdemaLogs: [
        {
          id: 're-b1', loggedOn: '2026-11-18', proteinuria24h: 0.36, serumAlbuminGL: 41.2, egfrVal: 82,
          edemaSiteText: '双下肢无水肿', saltLimitNote: '日常清淡饮食，避免 NSAIDs 与肾毒性药物',
          org: '血液/肾内科随访', note: '血清白蛋白完全恢复正常'
        }
      ],
      orthostaticNeuroLogs: [
        {
          id: 'on-b1', assessedOn: '2026-11-18', supineBpText: '120/74 mmHg', standingBpText: '114/72 mmHg',
          orthostaticLevel: 0, dizzySyncopeFlag: 0,
          giNeuroText: '手足无麻木，胃纳良好',
          fallPreventionNote: '继续保持慢起身习惯，已停用米多君',
          org: '血液内科门诊', note: '卧立位血压差正常，无体位性低血压'
        }
      ],
      infectionDaraLogs: [
        {
          id: 'id-b1', loggedOn: '2026-11-18', ancVal: 3.8, iggVal: 9.6, tempMaxC: 36.5,
          antiviralPjpNote: '已完成移植后灭活疫苗重接种计划（流感/肺炎球菌）',
          cd38BloodCardFlag: 0, emergencyFlag: 0, note: '免疫重建良好'
        }
      ],
      meds: [
        { id: 'med-b1', name: '无化疗随访观察', schedule: '每 3 个月复查 dFLC、NT-proBNP、hs-cTnT 与 24h 尿蛋白', since: '2025-11-16', note: '保持低盐饮食与规律步行' }
      ],
      visitPrep: [
        { id: 'vp-b1', itemKind: 'question', content: '移植后已满 1 年且 NT-proBNP 降至 460，后续复查间隔是否可以继续维持每 3 个月一次？', sourceRef: '心脏脏器缓解随访衍生', selectedForExport: true, addedOn: '2026-11-20', answered: false },
        { id: 'vp-b2', itemKind: 'question', content: '我携带 t(11;14) 阳性，若将来出现轻链波动，是否建议优先了解维奈克拉或 Sonrotoclax 临床研究？', sourceRef: 'FISH t(11;14) 与临床试验衍生', selectedForExport: true, addedOn: '2026-11-20', answered: false }
      ],
      feelings: [
        { id: 'feel-b1', kind: 'feel', notedOn: '2026-11-19', topic: '康复期心境', body: '去年刚确诊时连走 200 米都喘，现在能陪家人散步半小时，每次等 dFLC 结果还是会紧张，但已经学会和随访和平共处。（私密记录，不进入摘要、导出或 AI 对话）', author: '本人', private: true }
      ],
      reports: [
        {
          id: 'rep-b-path', title: '腹壁脂肪刚果红 + 质谱 AL-λ 分型 + FISH t(11;14) 阳性报告', kind: '刚果红与质谱AL分型',
          reportedOn: '2025-04-10', sourceState: '原件已登记',
          keyFinding: '刚果红阳性苹果绿双折光；质谱确认 AL-λ 型；FISH t(11;14) 阳性；初诊 Mayo II 期。',
          fullText: '【报告原文摘录（虚构示例）】\n送检标本：腹壁皮下脂肪抽吸 + 骨髓活检 + FISH。\n1. 刚果红染色阳性，偏振光下呈苹果绿双折光；质谱 LMD-MS 确认 AL-λ 型淀粉样变性。\n2. 骨髓克隆性浆细胞 11%，FISH 检出 t(11;14) 阳性（72%）。\n3. 2026-11-18 随访病历原话：经 Dara-CyBorD 诱导联合 ASCT 巩固后，持续维持血液学 CR/VGPR 及心脏脏器缓解。'
        }
      ],
      docs: [
        { id: 'doc-b1', name: '质谱AL分型与FISH_t11_14报告.pdf', docType: '病理与FISH原件', docDate: '2025-04-10', state: '已核对' },
        { id: 'doc-b2', name: 'ASCT移植后1年_心肾脏器缓解评估小结.pdf', docType: '随访小结', docDate: '2026-11-18', state: '已核对' }
      ],
      hospitals: [
        { id: 'h-b1', name: '上海某三甲医院', dept: '血液内科（淀粉样变性与浆细胞病中心）', contact: '每 3 个月专病随访', ver: 1 }
      ],
      savedTrials: ['NCT07335887']
    }
  ]

  global.DEMO_DATA = {
    TODAY: '2026-11-24',
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SNAPSHOT_META: TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
