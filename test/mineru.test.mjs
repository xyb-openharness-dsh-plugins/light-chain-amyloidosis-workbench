import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Workbench } from '../dsh/workbench.js'
import { extractObservationCandidates, resolveMineruToken } from '../dsh/mineru.js'

test('MinerU 闭环：本机抽取 AL 指标 → 候选(in_use=0) → 人工核对入库 → 重复进冲突', () => {
  const dir = mkdtempSync(join(tmpdir(), 'al-mineru-'))
  const tokenFile = join(dir, 'mineru-token')
  const wb = new Workbench({ root: dir, tokenFile })
  try {
    wb.open()
    const saved = wb.saveMineruToken({ token: 'secret-token-al-9876' })
    assert.equal(saved.ok, true)
    assert.equal(saved.masked, '****9876')

    const resTok = resolveMineruToken({ tokenFile, env: { MINERU_TOKEN: 'env-fallback' } })
    assert.equal(resTok.source, 'file')

    const text = '日期：2026-11-23\n血清dFLC: 72.5 mg/L\nNT-proBNP: 1180 pg/mL\n24h尿蛋白: 3.95 g/24h'
    const cands = extractObservationCandidates(text)
    assert.equal(cands.length, 3)

    const imp = wb.mineruImport({ profileKey: 'A', files: [{ name: 'al-lab.txt', size: 120 }] })
    assert.equal(imp.ok, true)
    const ext = wb.mineruExtractLocal({ batchRowId: imp.batchRowId, name: 'al-lab.txt', text })
    assert.equal(ext.candidates.length, 3)

    const v1 = wb.mineruVerify({ profileKey: 'A', acceptIds: ext.candidates.map((c) => c.candidateId) })
    assert.equal(v1.accepted.length, 3)

    // 再次导入相同数据应走冲突分流
    const imp2 = wb.mineruImport({ profileKey: 'A', files: [{ name: 'al-lab-dup.txt', size: 120 }] })
    const ext2 = wb.mineruExtractLocal({ batchRowId: imp2.batchRowId, name: 'al-lab-dup.txt', text })
    const v2 = wb.mineruVerify({ profileKey: 'A', acceptIds: ext2.candidates.map((c) => c.candidateId) })
    assert.equal(v2.accepted.length, 0)
    assert.equal(v2.conflicts.length, 3)
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
