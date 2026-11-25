import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeApiBase, validateApiBase, buildApiUrl, guardStartupApiBase, detectForm } from '../lib/api-base.js'

test('apiBase 契约：支持独立态与宿主前缀态，拒绝末尾 /api 与跨源 URL', () => {
  assert.equal(normalizeApiBase(''), '')
  assert.equal(normalizeApiBase('/'), '')
  assert.equal(normalizeApiBase('/api/amyloidosis/'), '/api/amyloidosis')
  assert.equal(validateApiBase('/api/amyloidosis').ok, true)
  assert.equal(validateApiBase('/api/amyloidosis/api').ok, false)
  assert.equal(validateApiBase('https://example.com/api').ok, false)
  assert.equal(buildApiUrl('/api/amyloidosis', '/api/bootstrap'), '/api/amyloidosis/api/bootstrap')
  assert.equal(buildApiUrl('', '/api/health'), '/api/health')
  assert.equal(detectForm(''), 'standalone')
  assert.equal(detectForm('/api/amyloidosis'), 'hosted')
  assert.equal(guardStartupApiBase('/api').ok, false)
})
