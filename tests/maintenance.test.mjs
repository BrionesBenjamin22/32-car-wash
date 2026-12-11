import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, mkdir, writeFile, symlink, lstat, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { checkedPath, prepareCleanup, applyCleanup, inside } from '../scripts/maintenance.mjs'

test('rechaza escapes, rutas protegidas y junctions; conserva archivos ocultos', async () => {
  const root = await mkdtemp(resolve(tmpdir(), 'carwash-maintenance-'))
  try {
    for (const path of ['../outside', '/absolute', 'C:/outside', '', 'dist/../src', 'dist\\file', '.git.', 'dist/hidden ']) {
      await assert.rejects(checkedPath(root, path))
    }
    for (const path of ['.git/config', '.GiT/config', '.env.local', 'src/App.tsx', 'assets/original.jpg', 'tests/verify-catalog.mjs', 'backend/README.md']) {
      await assert.rejects(prepareCleanup(root, [{ path }]))
    }
    assert.equal(inside(root, root), false)
    await mkdir(resolve(root, 'dist/nested'), { recursive: true })
    await writeFile(resolve(root, 'dist/nested/.hidden'), 'preservar')
    await writeFile(resolve(root, 'dist/.env'), 'secreto de prueba')
    await assert.rejects(prepareCleanup(root, [{ path: 'dist' }]), /protegido/)
    await rm(resolve(root, 'dist/.env'))
    const emptyPlan = await prepareCleanup(root, [{ path: 'dist', emptyOnly: true }])
    assert.ok(emptyPlan[0].skipped)
    await applyCleanup(root, emptyPlan)
    assert.ok((await lstat(resolve(root, 'dist/nested/.hidden'))).isFile())
    await symlink(resolve(root, 'dist'), resolve(root, 'junction'), process.platform === 'win32' ? 'junction' : 'dir')
    await assert.rejects(checkedPath(root, 'junction/nested'))
    await assert.rejects(prepareCleanup(root, [{ path: 'dist' }, { path: 'junction' }]))
    assert.ok((await lstat(resolve(root, 'dist/nested/.hidden'))).isFile(), 'preflight no modifica archivos')
    await applyCleanup(root, await prepareCleanup(root, [{ path: 'dist' }]))
    await assert.rejects(lstat(resolve(root, 'dist')), { code: 'ENOENT' })
  } finally {
    assert.ok(root.startsWith(resolve(tmpdir(), 'carwash-maintenance-')))
    await rm(root, { recursive: true, force: true })
  }
})
