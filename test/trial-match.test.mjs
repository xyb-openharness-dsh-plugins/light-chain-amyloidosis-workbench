import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const code = readFileSync(join(ROOT, 'prototypes/v0.1/trial-match.js'), 'utf8')
const box = { window: {} }
box.globalThis = box.window
runInNewContext(code, box)
const TM = box.window.AlTrialMatch

test('临床试验粗筛纯函数：AL 正常匹配 + 健康人群/预防性疫苗硬性排除（pct: 0）', () => {
  const alTrial = {
    title: 'Sonrotoclax Plus Dexamethasone With or Without Daratumumab in Patients With t(11;14) Primary AL Amyloidosis',
    conditions: ['AL Amyloidosis (AL)', 't(11;14) Positive'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    isAlSpecific: true,
  }
  const sc1 = TM.score(TM.items(alTrial, { type: 'interventional', region: 'china', subtype: 'al_t11_14_bcl2' }))
  assert.ok(sc1.pct >= 75)
  assert.equal(sc1.tier, '字段都对得上')

  const healthyTrial = {
    title: 'Phase 1 Safety and Immunogenicity Study of Preventive Vaccine in Healthy Adult Volunteers',
    conditions: ['Healthy Volunteers', 'AL Amyloidosis'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
  }
  const sc2 = TM.score(TM.items(healthyTrial, { type: 'interventional', region: 'china', subtype: 'all' }))
  assert.equal(sc2.pct, 0)
  assert.equal(sc2.tier, '硬性条件不满足')

  const nonAl = {
    title: 'Study of Drug X in Glioblastoma Patients',
    conditions: ['Glioblastoma'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
  }
  const sc3 = TM.score(TM.items(nonAl, { type: 'all', region: 'all', subtype: 'all' }))
  assert.equal(sc3.pct, 0)
  assert.equal(sc3.tier, '硬性条件不满足')
})
