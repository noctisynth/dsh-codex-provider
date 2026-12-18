import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { evaluatePluginCompatibility, getDshRuntimeVersion } from '@deepseek-ai/dsh-app-boot'

const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const peerOnlyManifest = { ...manifest, engines: { node: manifest.engines.node } }

test('DSH admission accepts the supported 0.3.x range from rc.2', () => {
  for (const version of [
    '0.3.0-rc.2',
    '0.3.0-rc.2+build.1',
    '0.3.0-rc.2.1',
    '0.3.0-rc.3',
    '0.3.0-rc.4',
    '0.3.0',
    '0.3.1-rc.1',
    '0.3.1',
    '0.3.9',
  ]) {
    assert.equal(evaluatePluginCompatibility(manifest, {}, version), undefined, version)
    assert.equal(evaluatePluginCompatibility(peerOnlyManifest, {}, version), undefined, version)
  }
  for (const version of [
    '0.2.1',
    '0.2.2-rc.2',
    '0.2.2',
    '0.2.3-alpha.2',
    '0.3.0-alpha.1',
    '0.3.0-rc.1',
    '0.4.0-rc.1',
    '0.4.0',
    '1.0.0',
  ]) {
    const issue = evaluatePluginCompatibility(manifest, {}, version)
    assert.ok(issue, version)
    assert.equal(issue.exempted, false, version)
    assert.deepEqual(issue.requirements, { 'engines.dsh': manifest.engines.dsh })
    const peerIssue = evaluatePluginCompatibility(peerOnlyManifest, {}, version)
    assert.ok(peerIssue, version)
    assert.equal(peerIssue.exempted, false, version)
    assert.deepEqual(
      peerIssue.requirements,
      Object.fromEntries(
        Object.entries(manifest.peerDependencies).filter(([name]) =>
          name.startsWith('@deepseek-ai/dsh-'),
        ),
      ),
    )
  }
})

test('DSH peer ranges agree with admission and the development SDK uses one exact release', () => {
  for (const [name, range] of Object.entries(manifest.peerDependencies)) {
    if (name.startsWith('@deepseek-ai/dsh-')) assert.equal(range, manifest.engines.dsh, name)
  }
  const pinned = manifest.devDependencies['@deepseek-ai/dsh-app-boot']
  assert.equal(getDshRuntimeVersion(), pinned)
  for (const [name, version] of Object.entries(manifest.devDependencies)) {
    if (name.startsWith('@deepseek-ai/dsh-')) assert.equal(version, pinned, name)
  }
})
