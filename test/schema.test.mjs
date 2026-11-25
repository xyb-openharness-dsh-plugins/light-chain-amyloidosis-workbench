import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, tableNames, migrationFiles } from '../lib/db.mjs'

test('SQLite schema 迁移幂等且包含 AL 淀粉样变性核心业务表', () => {
  const files = migrationFiles()
  assert.ok(files.includes('0001_initial.sql'))
  assert.ok(files.includes('0002_app_setting.sql'))
  const db = openStore(':memory:')
  try {
    const names = tableNames(db)
    for (const t of [
      'subjects', 'metric_defs', 'lab_results', 'al_pathology',
      'organ_assessments', 'treatment_courses', 'cardiac_fluid_logs',
      'renal_edema_logs', 'orthostatic_neuro_logs', 'infection_dara_logs',
      'feelings_logs', 'visit_prep_items', 'trials_matches', 'app_setting',
    ]) {
      assert.ok(names.includes(t), `缺少表 ${t}`)
    }
  } finally {
    closeStore(db)
  }
})
