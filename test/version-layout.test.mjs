import test from 'node:test'
import assert from 'node:assert/strict'
import { version, displayVersion } from '../lib/version.js'
import { PANEL, AGENT_PANE, assertPanelConfig } from '../lib/layout.js'

test('version 与 PANEL/AGENT_PANE 互补布局契约', () => {
  assert.equal(version, '0.1.0')
  assert.equal(displayVersion, 'v0.1.0')
  assert.equal(assertPanelConfig(PANEL), true)
  assert.equal(PANEL.businessWidth + AGENT_PANE.default, 1)
})
