import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { FILES, expected, OUT } from '../scripts/migrate-public.mjs'

test('public/ 与 prototypes/v0.1 定点移植 10 件完全一致', () => {
  for (const f of FILES) {
    const pub = readFileSync(join(OUT, f), 'utf8')
    assert.equal(pub, expected(f), `public/${f} 与原型定点移植不一致`)
  }
})
