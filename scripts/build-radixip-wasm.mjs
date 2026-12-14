import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const wasmPackage = path.join('lib', 'rust', 'wasm-playground', 'Cargo.toml');
const candidates = [
  process.env.RADIXIP_SOURCE,
  path.resolve(docsRoot, '../radixip'),
  path.resolve(docsRoot, 'sdk/radixip'),
].filter(Boolean);
let radixipRoot = candidates.find((candidate) => existsSync(path.join(candidate, wasmPackage)));

const output = path.join(docsRoot, 'public', 'wasm');
mkdirSync(output, { recursive: true });
const wasmPack = spawnSync('wasm-pack', ['--version'], { stdio: 'ignore' });
if (radixipRoot && wasmPack.status === 0) {
  const build = spawnSync('wasm-pack', [
    'build', path.join(radixipRoot, 'lib/rust/wasm-playground'),
    '--target', 'web', '--out-dir', output, '--out-name', 'radixip_playground', '--release',
  ], { stdio: 'inherit', cwd: radixipRoot });
  if (build.status !== 0) process.exit(build.status ?? 1);
} else {
  const version = process.env.RADIXIP_WASM_VERSION || '1.2.2';
  const temp = mkdtempSync(path.join(tmpdir(), 'radixip-wasm-package-'));
  const pack = spawnSync('npm', ['pack', `radixip-wasm-playground@${version}`, '--pack-destination', temp], {
    cwd: docsRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  if (pack.status !== 0) process.exit(pack.status ?? 1);
  const archive = readdirSync(temp).find((filename) => filename.endsWith('.tgz'));
  if (!archive) throw new Error('npm pack did not produce a WASM package archive');
  const extract = spawnSync('tar', ['-xzf', path.join(temp, archive), '-C', temp], { stdio: 'inherit' });
  if (extract.status !== 0) process.exit(extract.status ?? 1);
  for (const filename of ['radixip_playground.js', 'radixip_playground_bg.wasm']) {
    const asset = path.join(temp, 'package', filename);
    if (!existsSync(asset)) throw new Error(`WASM package is missing ${filename}`);
    copyFileSync(asset, path.join(output, filename));
  }
  rmSync(temp, { recursive: true, force: true });
}
if (build.status !== 0) process.exit(build.status ?? 1);
