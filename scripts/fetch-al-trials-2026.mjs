#!/usr/bin/env node
/**
 * fetch-al-trials-2026.mjs — 从 ClinicalTrials.gov API v2 拉取系统性轻链淀粉样变性（AL Amyloidosis）
 * 临床试验真实快照，生成：
 *   1. research/al/trials.jsonl
 *   2. research/al/trials.sqlite
 *   3. research/al/SUMMARY.md
 *   4. research/al/manifest.json
 *   5. research/trials-snapshot.json
 *
 * 严格过滤：
 *   - 仅保留条件或标题明确指向系统性 AL / 轻链 / 原发性淀粉样变性的研究；
 *   - 排除单纯非 AL 型（如单纯转甲状腺素蛋白型/继发性 AA 型而未纳入 AL 队列）的混入；
 *   - 排除健康受试者（acceptsHealthyVolunteers）与预防性疫苗研究。
 */
import { createHash } from 'node:crypto'
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { join, resolve } from 'node:path'

const ROOT = resolve(process.argv[2] || '.')
const OUT_DIR = join(ROOT, 'research', 'al')
const SNAPSHOT_JSON = join(ROOT, 'research', 'trials-snapshot.json')
const SNAPSHOT_DATE = '2026-11-24'
const RETRIEVED_AT = new Date().toISOString()

const QUERIES = [
  { id: 'al-amyloidosis', label: 'AL Amyloidosis', param: 'AL Amyloidosis' },
  { id: 'light-chain-amyloidosis', label: 'Light Chain Amyloidosis', param: 'Light Chain Amyloidosis' },
  { id: 'primary-systemic-amyloidosis', label: 'Primary Systemic Amyloidosis', param: 'Primary Systemic Amyloidosis' },
]

const STATUS_ZH = {
  RECRUITING: '招募中',
  NOT_YET_RECRUITING: '尚未招募',
  ACTIVE_NOT_RECRUITING: '进行中（停止招募）',
  ENROLLING_BY_INVITATION: '邀请入组',
  COMPLETED: '已完成',
  TERMINATED: '已终止',
  WITHDRAWN: '已撤回',
  SUSPENDED: '已暂停',
  UNKNOWN: '状态未知',
}

const AL_INCLUDE_RE = /\b(?:al\s+amyloidosis|systemic\s+al\b|light[- ]chain\s+amyloidosis|immunoglobulin\s+light[- ]chain|primary\s+(?:systemic\s+)?amyloidosis|amyloid\s+light[- ]chain|amyloidosis,\s*al\b|al\s+cardiac\s+amyloidosis|al\s+renal\s+amyloidosis)\b/i
const VACCINE_EXCLUDE_RE = /\b(?:preventive\s+vaccine|prophylactic\s+vaccine|covid-19\s+vaccine|influenza\s+vaccine|sars-cov-2\s+vaccine)\b/i

function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex')
}

async function fetchQuery(q) {
  const studies = []
  let nextPageToken = null
  let pages = 0
  const maxPages = 12

  while (pages < maxPages) {
    const url = new URL('https://clinicaltrials.gov/api/v2/studies')
    url.searchParams.set('query.cond', q.param)
    url.searchParams.set('pageSize', '100')
    url.searchParams.set('format', 'json')
    if (nextPageToken) url.searchParams.set('pageToken', nextPageToken)

    const res = await fetch(url, {
      headers: { 'User-Agent': 'ALPal-Workbench/0.1.0 (clinicaltrials-v2-snapshot)' },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status} for query "${q.param}"`)
    const data = await res.json()
    if (Array.isArray(data.studies)) studies.push(...data.studies)
    nextPageToken = data.nextPageToken || null
    pages += 1
    if (!nextPageToken) break
  }
  return studies
}

function isRelevantALStudy(study) {
  const ps = study?.protocolSection || {}
  const idm = ps.identificationModule || {}
  const cm = ps.conditionsModule || {}
  const dm = ps.designModule || {}
  const em = ps.eligibilityModule || {}
  const am = ps.armsInterventionsModule || {}

  const conditions = cm.conditions || []
  const keywords = cm.keywords || []
  const titleText = [idm.briefTitle, idm.officialTitle].filter(Boolean).join(' ')
  const condText = [...conditions, ...keywords].join(' | ')
  const combined = `${condText} | ${titleText}`

  if (!AL_INCLUDE_RE.test(combined)) {
    return { keep: false, reason: 'not_al_amyloidosis' }
  }

  // Exclude studies accepting healthy volunteers only / healthy volunteer pharmacology
  const healthyVolunteers = em.healthyVolunteers === true
  const studyType = dm.studyType || ''
  if (healthyVolunteers && /healthy/i.test(combined)) {
    return { keep: false, reason: 'healthy_volunteers' }
  }

  // Exclude preventive vaccines
  const interventionsText = (am.interventions || []).map((i) => `${i.type || ''} ${i.name || ''}`).join(' ')
  if (VACCINE_EXCLUDE_RE.test(`${titleText} ${interventionsText}`)) {
    return { keep: false, reason: 'preventive_vaccine' }
  }

  // Exclude pure non-AL amyloidosis if title explicitly says non-AL only
  if (/\bnon-al\b/i.test(titleText) && !/\bal\s+amyloidosis\b/i.test(condText)) {
    return { keep: false, reason: 'non_al_excluded' }
  }

  return { keep: true, reason: 'matched_al', studyType }
}

function inferOrganFocus(text) {
  const focus = []
  if (/cardiac|heart|mayo|nt-probnp|troponin|myocard/i.test(text)) focus.push('心脏受累')
  if (/renal|kidney|proteinuria|nephro|egfr/i.test(text)) focus.push('肾脏受累')
  if (/hepatic|liver|alp\b/i.test(text)) focus.push('肝脏受累')
  if (/neuropath|nerve|autonomic/i.test(text)) focus.push('神经/自主神经')
  if (!focus.length) focus.push('系统性/多脏器')
  return focus
}

function inferLineOfTherapy(text) {
  const lines = []
  if (/newly diagnosed|untreated|front[- ]?line|first[- ]?line|initial/i.test(text)) lines.push('初治/一线')
  if (/relapsed|refractory|previously treated|second[- ]?line|salvage/i.test(text)) lines.push('复发/难治')
  if (/transplant|asct|autologous|melphalan/i.test(text)) lines.push('移植相关')
  if (!lines.length) lines.push('未限定线数/待核方案')
  return lines
}

function normalizeStudy(study, matchedQueries) {
  const ps = study.protocolSection || {}
  const idm = ps.identificationModule || {}
  const sm = ps.statusModule || {}
  const spm = ps.sponsorCollaboratorsModule || {}
  const dm = ps.designModule || {}
  const cm = ps.conditionsModule || {}
  const am = ps.armsInterventionsModule || {}
  const em = ps.eligibilityModule || {}
  const lm = ps.contactsLocationsModule || {}
  const desc = ps.descriptionModule || {}

  const nctId = idm.nctId
  const title = idm.briefTitle || idm.officialTitle || nctId
  const status = sm.overallStatus || 'UNKNOWN'
  const studyType = dm.studyType || 'UNKNOWN'
  const phases = Array.isArray(dm.phases) && dm.phases.length ? dm.phases : ['NA']
  const conditions = cm.conditions || []
  const interventions = (am.interventions || []).map((i) => ({
    type: i.type || 'OTHER',
    name: i.name || '',
  }))
  const locations = lm.locations || []
  const countries = [...new Set(locations.map((l) => l.country).filter(Boolean))].sort()
  const chinaLocations = locations.filter((l) => /china|hong kong|taiwan/i.test(l.country || ''))
  const chinaCities = [...new Set(chinaLocations.map((l) => [l.city, l.country].filter(Boolean).join(', ')).filter(Boolean))]
  const hasChinaSite = chinaLocations.length > 0

  const sponsor = {
    lead: spm.leadSponsor?.name || 'Unknown',
    leadClass: spm.leadSponsor?.class || 'UNKNOWN',
    collaborators: (spm.collaborators || []).map((c) => c.name).filter(Boolean),
  }

  const registryNumbers = {
    nctId,
    orgStudyId: idm.orgStudyIdInfo?.id || null,
    secondaryIds: (idm.secondaryIdInfos || []).map((s) => s.id).filter(Boolean),
  }

  const dates = {
    startDate: sm.startDateStruct?.date || null,
    primaryCompletionDate: sm.primaryCompletionDateStruct?.date || null,
    completionDate: sm.completionDateStruct?.date || null,
    lastUpdatePostDate: sm.lastUpdatePostDateStruct?.date || null,
  }

  const fullText = [
    title,
    idm.officialTitle,
    conditions.join(' '),
    interventions.map((i) => i.name).join(' '),
    desc.briefSummary,
    em.eligibilityCriteria,
  ].filter(Boolean).join(' ')

  const t1114Relevant = /t\(11;14\)|venetoclax|bcl-?2/i.test(fullText)
  const antiFibrilRelevant = /birtamimab|cael-?101|anselamimab|nnc6019|prx004|fibril|amyloid\s+depleter/i.test(fullText)
  const daratumumabRelevant = /daratumumab|isatuximab|cd38/i.test(fullText)
  const bcmaRelevant = /bcma|teclistamab|elranatamab|car-?t|belantamab|linvoseltamab/i.test(fullText)

  return {
    // Required fields for check-trial-snapshot.mjs
    recordId: nctId,
    mergedSources: ['clinicaltrials_gov'],
    sourceId: 'clinicaltrials_gov',
    title,
    studyType,
    sponsor,
    registryNumbers,
    dates,
    sourceUrl: `https://clinicaltrials.gov/study/${nctId}`,
    retrievedAt: RETRIEVED_AT,
    statusNote: `${status} (${STATUS_ZH[status] || status})`,
    snapshotDate: SNAPSHOT_DATE,

    // Rich AL-specific structured fields
    nctId,
    officialTitle: idm.officialTitle || null,
    status,
    statusLabel: STATUS_ZH[status] || status,
    phases,
    phaseLabel: phases.join(' / '),
    conditions,
    interventions,
    enrollment: dm.enrollmentInfo?.count ?? null,
    countries,
    hasChinaSite,
    chinaCities,
    minAge: em.minimumAge || null,
    maxAge: em.maximumAge || null,
    sex: em.sex || 'ALL',
    healthyVolunteers: em.healthyVolunteers === true,
    briefSummary: (desc.briefSummary || '').slice(0, 600),
    eligibilityCriteria: (em.eligibilityCriteria || '').slice(0, 2400),
    organFocus: inferOrganFocus(fullText),
    lineOfTherapy: inferLineOfTherapy(fullText),
    tags: [
      ...(daratumumabRelevant ? ['抗CD38'] : []),
      ...(t1114Relevant ? ['t(11;14)/BCL-2'] : []),
      ...(antiFibrilRelevant ? ['抗淀粉样原纤维'] : []),
      ...(bcmaRelevant ? ['BCMA/CAR-T/双抗'] : []),
    ],
    matchedQueries: [...matchedQueries].sort(),
  }
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })

  const byNct = new Map()
  const queryMatches = new Map()
  const sourceStatuses = []
  const excludedCounts = { not_al_amyloidosis: 0, healthy_volunteers: 0, preventive_vaccine: 0, non_al_excluded: 0 }

  for (const q of QUERIES) {
    console.log(`Fetching ClinicalTrials.gov v2: query.cond="${q.param}" ...`)
    const rawStudies = await fetchQuery(q)
    let kept = 0
    for (const s of rawStudies) {
      const nctId = s?.protocolSection?.identificationModule?.nctId
      if (!nctId) continue
      const check = isRelevantALStudy(s)
      if (!check.keep) {
        excludedCounts[check.reason] = (excludedCounts[check.reason] || 0) + 1
        continue
      }
      kept += 1
      if (!byNct.has(nctId)) byNct.set(nctId, s)
      if (!queryMatches.has(nctId)) queryMatches.set(nctId, new Set())
      queryMatches.get(nctId).add(q.id)
    }
    sourceStatuses.push({
      query: q.param,
      source_id: 'clinicaltrials_gov',
      state: `ok:fetched=${rawStudies.length},kept=${kept}`,
      fetched: rawStudies.length,
      kept,
    })
    console.log(`  -> fetched=${rawStudies.length}, kept=${kept}`)
  }

  const records = [...byNct.entries()]
    .map(([nctId, study]) => normalizeStudy(study, queryMatches.get(nctId)))
    .sort((a, b) => {
      const rank = (st) => (st === 'RECRUITING' ? 0 : st === 'NOT_YET_RECRUITING' ? 1 : st === 'ACTIVE_NOT_RECRUITING' ? 2 : 3)
      const r = rank(a.status) - rank(b.status)
      if (r !== 0) return r
      return (b.dates.lastUpdatePostDate || '').localeCompare(a.dates.lastUpdatePostDate || '') || a.recordId.localeCompare(b.recordId)
    })

  // 1. Write trials.jsonl
  const jsonlName = 'trials.jsonl'
  const jsonlPath = join(OUT_DIR, jsonlName)
  const jsonlText = records.map((r) => JSON.stringify(r)).join('\n') + '\n'
  await writeFile(jsonlPath, jsonlText, 'utf8')

  // 2. Write trials.sqlite
  const dbName = 'trials.sqlite'
  const dbPath = join(OUT_DIR, dbName)
  if (existsSync(dbPath)) await rm(dbPath)
  const db = new DatabaseSync(dbPath)
  db.exec(`
    CREATE TABLE trials (
      record_id TEXT PRIMARY KEY,
      merged_sources TEXT NOT NULL,
      source_id TEXT NOT NULL,
      title TEXT NOT NULL,
      study_type TEXT,
      sponsors TEXT,
      registry_numbers TEXT,
      dates TEXT,
      source_url TEXT,
      retrieved_at TEXT,
      status_note TEXT,
      snapshot_date TEXT,
      status TEXT,
      phases TEXT,
      conditions TEXT,
      interventions TEXT,
      countries TEXT,
      has_china_site INTEGER,
      tags TEXT
    );
    CREATE TABLE source_statuses (
      query TEXT NOT NULL,
      source_id TEXT NOT NULL,
      state TEXT NOT NULL,
      PRIMARY KEY (query, source_id)
    );
    CREATE INDEX idx_trials_status ON trials(status);
    CREATE INDEX idx_trials_china ON trials(has_china_site);
  `)

  const insertTrial = db.prepare(`
    INSERT INTO trials (
      record_id, merged_sources, source_id, title, study_type, sponsors,
      registry_numbers, dates, source_url, retrieved_at, status_note, snapshot_date,
      status, phases, conditions, interventions, countries, has_china_site, tags
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  for (const r of records) {
    insertTrial.run(
      r.recordId,
      JSON.stringify(r.mergedSources),
      r.sourceId,
      r.title,
      r.studyType,
      JSON.stringify(r.sponsor),
      JSON.stringify(r.registryNumbers),
      JSON.stringify(r.dates),
      r.sourceUrl,
      r.retrievedAt,
      r.statusNote,
      r.snapshotDate,
      r.status,
      JSON.stringify(r.phases),
      JSON.stringify(r.conditions),
      JSON.stringify(r.interventions),
      JSON.stringify(r.countries),
      r.hasChinaSite ? 1 : 0,
      JSON.stringify(r.tags),
    )
  }

  const insertStatus = db.prepare('INSERT INTO source_statuses (query, source_id, state) VALUES (?, ?, ?)')
  for (const st of sourceStatuses) {
    insertStatus.run(st.query, st.source_id, st.state)
  }
  db.close()

  // Compute stats
  const counts = {
    total: records.length,
    recruiting: records.filter((r) => r.status === 'RECRUITING').length,
    notYetRecruiting: records.filter((r) => r.status === 'NOT_YET_RECRUITING').length,
    activeNotRecruiting: records.filter((r) => r.status === 'ACTIVE_NOT_RECRUITING').length,
    completed: records.filter((r) => r.status === 'COMPLETED').length,
    interventional: records.filter((r) => r.studyType === 'INTERVENTIONAL').length,
    observational: records.filter((r) => r.studyType === 'OBSERVATIONAL').length,
    chinaSites: records.filter((r) => r.hasChinaSite).length,
    chinaRecruiting: records.filter((r) => r.hasChinaSite && (r.status === 'RECRUITING' || r.status === 'NOT_YET_RECRUITING')).length,
    phase1: records.filter((r) => r.phases.includes('PHASE1') || r.phases.includes('EARLY_PHASE1')).length,
    phase2: records.filter((r) => r.phases.includes('PHASE2')).length,
    phase3: records.filter((r) => r.phases.includes('PHASE3')).length,
    antiCD38: records.filter((r) => r.tags.includes('抗CD38')).length,
    t1114Bcl2: records.filter((r) => r.tags.includes('t(11;14)/BCL-2')).length,
    antiFibril: records.filter((r) => r.tags.includes('抗淀粉样原纤维')).length,
    bcma: records.filter((r) => r.tags.includes('BCMA/CAR-T/双抗')).length,
  }

  // 3. Write SUMMARY.md
  const recruitingSamples = records.filter((r) => r.status === 'RECRUITING').slice(0, 12)
  const chinaSamples = records.filter((r) => r.hasChinaSite).slice(0, 10)
  const summaryMd = `# 系统性轻链淀粉样变性（AL Amyloidosis）临床试验快照摘要

- **快照日期**：${SNAPSHOT_DATE}
- **抓取时间（UTC）**：${RETRIEVED_AT}
- **数据来源**：ClinicalTrials.gov API v2（\`https://clinicaltrials.gov/api/v2/studies\`）
- **重要声明**：本快照仅用于工作台离线粗筛与复诊准备，**所有状态与入排标准均属未核实快照**，不构成入组资格判断，最终以官方登记页与研究中心核实为准。

## 1. 检索口径与去重统计

| 检索词（\`query.cond\`） | 原始返回 | 规则过滤后保留 |
| --- | ---: | ---: |
${sourceStatuses.map((s) => `| \`${s.query}\` | ${s.fetched} | ${s.kept} |`).join('\n')}

- **合并去重后总条数**：**${counts.total} 条**（以 NCT 编号唯一去重）
- **过滤排除统计**：非系统性 AL 淀粉样变性无关项 ${excludedCounts.not_al_amyloidosis} 条；健康受试者研究 ${excludedCounts.healthy_volunteers} 条；预防性疫苗研究 ${excludedCounts.preventive_vaccine} 条；明确仅非 AL 型 ${excludedCounts.non_al_excluded} 条。

## 2. 状态、类型与阶段分布

| 维度 | 统计 |
| --- | --- |
| 招募中（RECRUITING） | ${counts.recruiting} 条 |
| 尚未招募（NOT_YET_RECRUITING） | ${counts.notYetRecruiting} 条 |
| 进行中停止招募（ACTIVE_NOT_RECRUITING） | ${counts.activeNotRecruiting} 条 |
| 已完成（COMPLETED） | ${counts.completed} 条 |
| 干预性研究（INTERVENTIONAL） | ${counts.interventional} 条 |
| 观察性研究（OBSERVATIONAL） | ${counts.observational} 条 |
| 含 I 期（PHASE1 / EARLY_PHASE1） | ${counts.phase1} 条 |
| 含 II 期（PHASE2） | ${counts.phase2} 条 |
| 含 III 期（PHASE3） | ${counts.phase3} 条 |
| 含中国研究中心（含港澳台） | ${counts.chinaSites} 条（其中招募中/待招募 ${counts.chinaRecruiting} 条） |

## 3. AL 重点机制方向分布（标签可重叠）

- **抗 CD38 单抗相关（Daratumumab / Isatuximab）**：${counts.antiCD38} 条
- **t(11;14) / BCL-2 抑制剂（Venetoclax 等）**：${counts.t1114Bcl2} 条
- **抗淀粉样原纤维清除剂（Birtamimab / CAEL-101 / Anselamimab / NNC6019 等）**：${counts.antiFibril} 条
- **BCMA 靶向（CAR-T / 双抗 / ADC）**：${counts.bcma} 条

## 4. 招募中代表性试验（前 ${recruitingSamples.length} 条）

| NCT 编号 | 阶段 | 中心地区 | 方向标签 | 标题 |
| --- | --- | --- | --- | --- |
${recruitingSamples.map((r) => `| [${r.nctId}](${r.sourceUrl}) | ${r.phaseLabel} | ${r.hasChinaSite ? '含中国' : (r.countries.slice(0, 2).join(', ') || '未列')} | ${r.tags.join('、') || '综合/其他'} | ${r.title.replace(/\|/g, '/')} |`).join('\n')}

## 5. 含中国研究中心试验样本（前 ${chinaSamples.length} 条）

| NCT 编号 | 状态 | 阶段 | 中国城市/地区 | 标题 |
| --- | --- | --- | --- | --- |
${chinaSamples.map((r) => `| [${r.nctId}](${r.sourceUrl}) | ${r.statusLabel} | ${r.phaseLabel} | ${r.chinaCities.slice(0, 3).join('；') || 'China'} | ${r.title.replace(/\|/g, '/')} |`).join('\n')}
`
  const summaryName = 'SUMMARY.md'
  const summaryPath = join(OUT_DIR, summaryName)
  await writeFile(summaryPath, summaryMd, 'utf8')

  // 4. Write manifest.json with exact SHA-256
  const jsonlBytes = await readFile(jsonlPath)
  const dbBytes = await readFile(dbPath)
  const summaryBytes = await readFile(summaryPath)

  const manifest = {
    schemaVersion: '1.0',
    disease: 'Systemic Light Chain (AL) Amyloidosis',
    diseaseZh: '系统性轻链淀粉样变性（AL 型）',
    workbench: '小轻宝 ALPal',
    snapshotDate: SNAPSHOT_DATE,
    retrievedAt: RETRIEVED_AT,
    source: 'ClinicalTrials.gov API v2',
    recordCount: records.length,
    dbCount: records.length,
    sourceStatusRows: sourceStatuses.length,
    counts,
    exclusionRules: [
      '仅保留条件或标题明确指向系统性 AL / 轻链 / 原发性淀粉样变性的登记研究',
      '排除健康受试者试验与预防性疫苗研究',
      '排除明确仅针对非 AL 型淀粉样变性的研究',
    ],
    files: {
      [jsonlName]: { sha256: sha256(jsonlBytes), bytes: jsonlBytes.length },
      [dbName]: { sha256: sha256(dbBytes), bytes: dbBytes.length },
      [summaryName]: { sha256: sha256(summaryBytes), bytes: summaryBytes.length },
    },
  }
  await writeFile(join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8')

  // 5. Write research/trials-snapshot.json
  const snapshotPayload = {
    schemaVersion: '1.0',
    disease: '系统性轻链淀粉样变性（AL Amyloidosis）',
    workbench: '小轻宝 ALPal',
    snapshotDate: SNAPSHOT_DATE,
    retrievedAt: RETRIEVED_AT,
    source: 'ClinicalTrials.gov API v2',
    disclaimer: '登记状态未核实，仅供患者与照护者了解临床研究进展及复诊沟通，不构成入组资格判断，以官方登记页与研究中心为准。',
    counts,
    queries: sourceStatuses,
    trials: records,
  }
  await writeFile(SNAPSHOT_JSON, JSON.stringify(snapshotPayload, null, 2) + '\n', 'utf8')

  console.log(`\nDONE: wrote ${records.length} AL Amyloidosis trials to research/al/ and research/trials-snapshot.json`)
  console.log(JSON.stringify(counts, null, 2))
}

main().catch((err) => {
  console.error('FETCH FAILED:', err)
  process.exit(1)
})
