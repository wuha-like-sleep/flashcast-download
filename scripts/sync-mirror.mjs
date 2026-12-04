import { createReadStream, createWriteStream } from 'node:fs';
import { mkdtemp, mkdir, readFile, writeFile, rm, rename, copyFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { execFileSync } from 'node:child_process';
import { API, updateAssets } from '../docs/releases.js';

const [outputArg, metadataFile, packageDir] = process.argv.slice(2);
if (!outputArg || Boolean(metadataFile) !== Boolean(packageDir)) {
  throw new Error('Usage: node scripts/sync-mirror.mjs NEW_OUTPUT_DIRECTORY [GITHUB_RELEASE_JSON LOCAL_PACKAGES]');
}
const output = resolve(outputArg);
const mirror = 'https://flashcast.by-wave.cn/downloads/';
const exporter = fileURLToPath(new URL('export-static.mjs', import.meta.url));
async function request(url, timeout) {
  const result = await fetch(url, { signal: AbortSignal.timeout(timeout) });
  if (!result.ok) throw new Error('Download failed (' + result.status + '): ' + url);
  return result;
}
const release = metadataFile
  ? JSON.parse(await readFile(metadataFile, 'utf8'))
  : await (await request(API, 30000)).json();
const selected = Object.values(updateAssets(release));
await mkdir(dirname(output), { recursive: true });
const stage = await mkdtemp(join(dirname(output), '.flashcast-mirror-'));
try {
  const files = join(stage, 'packages');
  const site = join(stage, 'site');
  await mkdir(files);
  const assets = [];
  for (const asset of selected) {
    const upstream = release.assets.find(a => a.name === asset.name && a.browser_download_url === asset.url);
    if (!/^sha256:[0-9a-f]{64}$/.test(upstream?.digest)) throw new Error('Missing release digest: ' + asset.name);
    const file = join(files, asset.name);
    if (packageDir) await copyFile(join(packageDir, asset.name), file);
    else await pipeline(Readable.fromWeb((await request(asset.url, 900000)).body), createWriteStream(file));
    const hash = createHash('sha256');
    let size = 0;
    for await (const chunk of createReadStream(file)) { size += chunk.length; hash.update(chunk); }
    const sha256 = hash.digest('hex');
    if (size !== asset.size || 'sha256:' + sha256 !== upstream.digest) throw new Error('Release verification failed: ' + asset.name);
    assets.push({ name: asset.name, size, state: 'uploaded', browser_download_url: asset.url, mirror_url: mirror + asset.name, sha256 });
  }
  execFileSync(process.execPath, [exporter, files, site, release.tag_name.replace(/^v/, '')], { stdio:'inherit' });
  for (const asset of assets) await rename(join(files, asset.name), join(site, 'downloads', asset.name));
  const manifest = { tag_name: release.tag_name, draft:false, prerelease:false, published_at:release.published_at, assets };
  await writeFile(join(site, 'latest.json'), JSON.stringify(manifest, null, 2) + '\n');
  await writeFile(join(site, 'downloads/SHA256SUMS.txt'), assets.map(a => a.sha256 + '  ' + a.name).join('\n') + '\n');
  await rename(site, output);
  console.log('Verified mirror: ' + release.tag_name + ' (' + assets.length + ' downloads) in ' + output);
} finally {
  await rm(stage, { recursive:true, force:true });
}
