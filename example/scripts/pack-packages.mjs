// Packs the library's packages into vendor/ under fixed names, so the example installs exactly
// what npm would ship (a symlink would pull in the workspace's own React and toolchain).
// Run `bun run packages` after changing a package, then reload the app (or rebuild it after a
// native change).
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const example = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const packages = resolve(example, '../packages')
const vendor = join(example, 'vendor')

/** Package folder → the tarball name package.json points at. */
const PACKAGES = {
  core: 'nitro-ui-maps',
  maplibre: 'nitro-ui-maps-maplibre',
  'apple-maps': 'nitro-ui-maps-apple-maps',
  'google-maps': 'nitro-ui-maps-google-maps',
}

rmSync(vendor, { recursive: true, force: true })
mkdirSync(vendor)
for (const [folder, name] of Object.entries(PACKAGES)) {
  const dir = join(packages, folder)
  execFileSync('pnpm', ['pack', '--pack-destination', vendor], { cwd: dir, stdio: 'ignore' })
  // `gugell-nitro-ui-maps-0.3.0.tgz`, not `gugell-nitro-ui-maps-maplibre-0.3.0.tgz`: the version follows the name.
  const prefix = `gugell-${name}-`
  const packed = readdirSync(vendor).find((file) => file.startsWith(prefix) && /^\d/.test(file.slice(prefix.length)))
  if (!packed) throw new Error(`no tarball for ${folder}`)
  renameSync(join(vendor, packed), join(vendor, `${name}.tgz`))
}
// bun keeps a tarball it has seen: drop the installed copies so the new ones are unpacked.
for (const name of Object.values(PACKAGES))
  rmSync(join(example, 'node_modules/@gugell', name), { recursive: true, force: true })
execFileSync('bun', ['install', '--force'], { cwd: example, stdio: 'inherit' })
