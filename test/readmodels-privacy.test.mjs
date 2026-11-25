import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, bootstrapForExit, readDerivedStatus } from '../lib/db.mjs'

test('私密记录三出口隔离：dashboard / export / ai 出口全部排除 is_private=1', () => {
  const db = openStore(':memory:')
  try {
    seedDemoData(db)
    const full = bootstrapForExit(db, 'full')
    assert.ok(full.profiles[0].feelings.length >= 1)

    for (const exit of ['dashboard', 'export', 'ai']) {
      const stripped = bootstrapForExit(db, exit)
      for (const p of stripped.profiles) {
        assert.equal(p.feelings.length, 0, `${exit} 出口不得包含私密感受`)
        assert.ok(p.privateCount >= 1)
      }
    }

    const derived = readDerivedStatus(db, 'A', '2026-11-24')
    assert.equal(derived.latestDflc, 84.5)
    assert.equal(derived.latestNtProbnp, 1380)
    assert.equal(derived.latestProteinuria24h, 4.65)
    assert.ok(derived.privateCount >= 1)
  } finally {
    closeStore(db)
  }
})
