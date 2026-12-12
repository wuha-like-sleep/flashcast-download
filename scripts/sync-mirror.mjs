import { createReadStream, createWriteStream } from 'node:fs';
import { mkdtemp, mkdir, writeFile, rm, rename, copyFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { loadCatalog, manifestFor } from './release-catalog.mjs';
import { renderSite } from './site/render.mjs';

const [outputArg, metadataFile, packageDir] = process.argv.slice(2);
if (!outputArg || Boolean(metadataFile) !== Boolean(packageDir)) {
  throw new Error('Usage: node scripts/sync-mirror.mjs NEW_OUTPUT_DIRECTORY [GITHUB_RELEASE_JSON LOCAL_PACKAGES]');
}
const output = resolve(outputArg);
const mirror = 'https://flashcast.by-wave.cn/downloads/';
async function request(url, timeout) {
  const result = await fetch(url, { signal: AbortSignal.timeout(timeout) });
  if (!result.ok) throw new Error('Download failed (' + result.status + '): ' + url);
  return result;
}
const {latest, files:selected, downloads} = await loadCatalog(metadataFile);
await mkdir(dirname(output), { recursive: true });
const stage = await mkdtemp(join(dirname(output), '.flashcast-mirror-'));
try {
  const site = join(stage, 'site');
  const files = join(site, 'downloads');
  await mkdir(files,{recursive:true});
  const assets = [];
  for (const asset of selected) {
    if (!/^[0-9a-f]{64}$/.test(asset.sha256)) throw new Error('Missing release digest: ' + asset.name);
    const file = join(files, asset.name);
    if (packageDir) await copyFile(join(packageDir, asset.name), file);
    else await pipeline(Readable.fromWeb((await request(asset.url, 900000)).body), createWriteStream(file));
    const hash = createHash('sha256');
    let size = 0;
    for await (const chunk of createReadStream(file)) { size += chunk.length; hash.update(chunk); }
    const sha256 = hash.digest('hex');
    if (size !== asset.size || sha256 !== asset.sha256) throw new Error('Release verification failed: ' + asset.name);
    assets.push({...asset, mirror_url:mirror + asset.name});
  }
  for (const asset of Object.values(downloads)) asset.ready = true;
  await renderSite(site,{version:latest.tag_name,assets:downloads,baseUrl:'https://flashcast.by-wave.cn/',mirror:true});
  const manifest = manifestFor(latest,assets);
  await writeFile(join(site, 'latest.json'), JSON.stringify(manifest, null, 2) + '\n');
  await writeFile(join(site, 'downloads/SHA256SUMS.txt'), assets.map(a => a.sha256 + '  ' + a.name).join('\n') + '\n');
  await rename(site, output);
  console.log('Verified mirror: ' + latest.tag_name + ' (' + assets.length + ' downloads) in ' + output);
} finally {
  await rm(stage, { recursive:true, force:true });
}
