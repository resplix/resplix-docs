import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const wasmPackage = path.join('lib', 'rust', 'wasm-playground', 'Cargo.toml');
const output = path.join(docsRoot, 'src', 'generated', 'radixip-wasm');
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

if (process.env.RADIXIP_SOURCE) {
  const radixipRoot = path.resolve(process.env.RADIXIP_SOURCE);
  if (!existsSync(path.join(radixipRoot, wasmPackage))) {
    throw new Error(`RADIXIP_SOURCE does not contain ${wasmPackage}: ${radixipRoot}`);
  }
  const wasmPack = spawnSync('wasm-pack', ['--version'], { stdio: 'ignore' });
  if (wasmPack.status !== 0) {
    throw new Error('RADIXIP_SOURCE was set but wasm-pack is unavailable');
  }
  const build = spawnSync('wasm-pack', [
    'build', path.join(radixipRoot, 'lib/rust/wasm-playground'),
    '--target', 'web', '--out-dir', output, '--out-name', 'radixip_playground', '--release',
  ], { stdio: 'inherit', cwd: radixipRoot });
  if (build.status !== 0) process.exit(build.status ?? 1);
} else {
  const checkedInAssets = path.join(docsRoot, 'public', 'wasm');
  const assetNames = ['radixip_playground.js', 'radixip_playground_bg.wasm'];
  if (assetNames.every((filename) => existsSync(path.join(checkedInAssets, filename)))) {
    for (const filename of assetNames) {
      copyFileSync(path.join(checkedInAssets, filename), path.join(output, filename));
    }
  } else {
    const version = process.env.RADIXIP_WASM_VERSION || '1.2.2';
    const temp = mkdtempSync(path.join(tmpdir(), 'radixip-wasm-package-'));
    try {
      const pack = spawnSync('npm', ['pack', `radixip-wasm-playground@${version}`, '--pack-destination', temp], {
        cwd: docsRoot,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'inherit'],
      });
      if (pack.status !== 0) throw new Error(`npm pack failed for radixip-wasm-playground@${version}`);
      const archive = readdirSync(temp).find((filename) => filename.endsWith('.tgz'));
      if (!archive) throw new Error('npm pack did not produce a WASM package archive');
      const extract = spawnSync('tar', ['-xzf', path.join(temp, archive), '-C', temp], { stdio: 'inherit' });
      if (extract.status !== 0) throw new Error('Could not extract the RadixIP WASM npm package');
      for (const filename of assetNames) {
        const asset = path.join(temp, 'package', filename);
        if (!existsSync(asset)) throw new Error(`WASM package is missing ${filename}`);
        copyFileSync(asset, path.join(output, filename));
      }
    } finally {
      rmSync(temp, { recursive: true, force: true });
    }
  }
}

for (const filename of ['radixip_playground.js', 'radixip_playground_bg.wasm']) {
  if (!existsSync(path.join(output, filename))) throw new Error(`WASM build is missing ${filename}`);
}
