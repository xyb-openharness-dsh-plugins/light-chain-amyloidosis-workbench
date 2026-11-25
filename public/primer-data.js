/* 36 号 · 疾病概要（系统性轻链淀粉样变性 Systemic Light Chain Amyloidosis / AL · 小轻宝 ALPal · NCCN #30）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: '系统性轻链淀粉样变性（Systemic Light Chain / AL Amyloidosis · ICD-10: E85.81）',
  brand: '小轻宝 ALPal',
  updated: '2026-11-24',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供背景认知与复诊沟通准备，不构成诊断或个体化治疗选择。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义',
      intro: '系统性轻链淀粉样变性（AL 型淀粉样变性）是一种由骨髓克隆性浆细胞分泌异常游离轻链（λ 型多于 κ 型），错误折叠形成不溶性淀粉样原纤维并沉积在心脏、肾脏、肝脏、胃肠道及自主/周围神经等脏器的罕见浆细胞疾病。',
      points: [
        '精准分型是第一步：组织活检刚果红染色偏振光下呈苹果绿双折光可确认淀粉样沉积，但必须通过激光显微切割质谱（LMD-MS）或免疫电镜明确为 AL 型（排除 ATTR 野生型/遗传型、AA 型等），因为不同分型的治疗路径完全不同。',
        't(11;14) FISH 细胞遗传学特征：约 40%–50% 的 AL 患者携带 t(11;14) 易位，该标志与 BCL-2 抑制剂（如维奈克拉、Sonrotoclax）的敏感性及硼替佐米敏感度密切相关，是主诊医生制定个体化方案的重要参考。',
        'Mayo 心脏/肾脏分期原话口径：心脏受累程度（NT-proBNP、hs-cTnT）与肾脏蛋白尿/eGFR 决定管理重心；本工作台仅原文照录医生病历中的 Mayo 分期与脏器受累结论，绝不系统推算。'
      ],
      sources: [
        {
          org: 'NCCN Clinical Practice Guidelines in Oncology',
          doc: 'Systemic Light Chain Amyloidosis (NCCN #30)',
          version: '公开指南条目',
          original: false,
          secondaryUrl: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1513',
          note: '官方入口（需注册访问原件）'
        },
        {
          org: 'Amyloidosis Foundation / ISA',
          doc: 'Systemic Light Chain (AL) Amyloidosis Consensus & Patient Overview',
          version: '国际共识',
          original: false,
          secondaryUrl: 'https://www.amyloidosis.org/facts/al/',
          note: '国际淀粉样变性基金会与共识教育入口'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台仅对照公开权威指南整理客观字段结构，明确标注来源与原件取得状态，所有数值解读与治疗决策均归主诊医生。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ['NCCN', 'Systemic Light Chain Amyloidosis Guidelines (#30)', '公开条目', { url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1513', kind: 'hub', text: '官方入口（需自行注册）↗', note: 'NCCN 临床版需在官网注册登录后阅读，本台未随包分发原件' }, '对齐刚果红/质谱 AL 分型、t(11;14) FISH、Dara-CyBorD/维奈克拉/ASCT 路径与随访重点'],
          ['ISA / 中华医学会', 'ISA 血液学与脏器缓解共识及中国 AL 淀粉样变性诊治指南', '国际/国内共识', { nolink: true, text: '公开文献口径已核', note: '对齐 dFLC、NT-proBNP、hs-cTnT、24h 尿蛋白、eGFR 与 ALP 监测口径' }, '明确心脏限液利尿、肾病浮肿与体位性低血压防跌倒记录字段，仅照录医生原话'],
          ['NCI CTCAE', 'Common Terminology Criteria for Adverse Events', 'v5.0', { url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf', kind: 'pdf', text: '官方 PDF 原件 ↗' }, '蛋白尿、肢体水肿、体位性低血压与周围感觉神经病变不良反应对照'],
          ['ClinicalTrials.gov', 'API v2 离线快照（272 条）', '2026-11-24', { url: 'https://clinicaltrials.gov/search?cond=AL%20Amyloidosis', kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供粗筛对账' }, '展示研究三要素与粗筛符合度（登记状态未核实）']
        ]
      },
      sources: [
        {
          org: 'NCCN',
          doc: 'Systemic Light Chain Amyloidosis Guidelines (#30)',
          version: '官方入口',
          entry: true,
          url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1513',
          note: 'NCCN 官网目录入口（需注册）'
        },
        {
          org: 'NCI CTCAE',
          doc: 'CTCAE v5.0 Quick Reference',
          version: 'v5.0',
          original: true,
          kind: 'pdf',
          url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf',
          note: '公开 PDF 原件'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 治疗版图与核心监测维度',
      ordering: {
        mode: 'source-order',
        sourceUrl: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1513',
        rationale: '严格按照 NCCN #30 与 ANDROMEDA 循证路径，依次呈现一线 Dara-CyBorD、t(11;14) 靶向 BCL-2 抑制剂、符合条件者的 ASCT 巩固与心肾支持专护，不作个体排序推荐。'
      },
      intro: '系统性 AL 淀粉样变性的治疗目标是快速、深度清除产生异常轻链的浆细胞克隆（压低 dFLC），为已受损的心脏、肾脏与肝脏争取数月至数年的逐步脏器缓解与功能修复时间。',
      points: [
        '一线抗浆细胞治疗（Dara-CyBorD）：基于 ANDROMEDA 研究，达雷妥尤单抗皮下注射联合环磷酰胺、硼替佐米与地塞米松（Dara-CyBorD）是初治 AL 患者广泛采用的诱导方案；用药期间需随身携带 CD38 单抗血型配血提示卡并按医嘱预防带状疱疹。',
        't(11;14) 靶向与 ASCT 巩固：携带 t(11;14) 的复发/难治或特定初治患者，临床常关注 BCL-2 抑制剂（维奈克拉、Sonrotoclax）方案；经严格心肾评估符合条件的患者，医生也可能讨论自体造血干细胞移植（ASCT）巩固。',
        '4 组 8 项核心监测：轻链与肝受累（DFLC、ALP）、心脏标志（NT_PROBNP、HS_CTNT）、肾脏功能（PROTEINURIA_24H、EGFR）及液体与体位自评（WEIGHT_EDEMA、AL_ORTHOSTATIC_EDEMA 离散节点）。',
        '以上仅为公开指南中的常见治疗路径与监测框架，不代表任何一项适合你；具体治疗方案与利尿/用药调整需要问你的医生。'
      ],
      sources: [
        {
          org: 'NCCN / ANDROMEDA Study',
          doc: 'Daratumumab-CyBorD and Organ Supportive Care in Systemic AL Amyloidosis',
          version: '2025–2026',
          original: false,
          url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1513',
          secondaryUrl: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1513',
          note: '一线 Dara-CyBorD、t(11;14) 靶向与心肾支持治疗循证摘要'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 临床研究趋势与长期心肾专护',
      intro: '近年 AL 淀粉样变性临床研究聚焦两大方向：一是更深度清除浆细胞克隆（BCMA×CD3 双抗如 Linvoseltamab/Teclistamab、CD19/BCMA 双靶点 CAR-T 如 GC012F、新一代 BCL-2 抑制剂 Sonrotoclax），二是直接清除已沉积淀粉样原纤维的单抗药物。',
      points: [
        '双抗、CAR-T 与新一代 BCL-2 抑制剂：中国多家血液中心（如北大第一医院、北大人民医院、上海中山医院等）正开展针对 t(11;14) AL 的 Sonrotoclax 联合方案、Dara-CyBorD MRD 随访以及针对复发难治 AL 的 BCMA CAR-T/双抗临床研究。',
        '日常心肾专护与防跌倒：心脏/肾脏受累者每日晨起空腹称重（警惕 3 日骤增 ≥2 kg）、严格遵医嘱限液限盐、避免 NSAIDs 止痛药与非必要含碘造影剂；伴自主神经受累者起身执行“慢起身三步法”以防体位性低血压跌倒。',
        '本台临床试验检索采用「研究目的 / 给药方式 / 用药方案与关键入排」三要素展示，并严格执行健康人群/预防性疫苗红线排除（直接判定「硬性条件不满足」pct: 0）。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'Systemic Light Chain (AL) Amyloidosis Studies Snapshot (272 Studies)',
          version: 'API v2',
          entry: true,
          url: 'https://clinicaltrials.gov/search?cond=AL%20Amyloidosis',
          note: '公开试验检索入口，具体入组资格以研究中心现场核实为准'
        }
      ]
    }
  ]
};
