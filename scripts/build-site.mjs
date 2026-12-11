import {readFile, writeFile} from 'node:fs/promises';
import {API, publicDownloads, updateAssets} from '../docs/releases.js';
import {manifestURL, offersMirror} from '../docs/download-routing.mjs';
import {renderSite} from './site/render.mjs';

const [metadataFile, output = '_site', mirrorFile] = process.argv.slice(2);
async function currentRelease() {
  const headers = {Accept: 'application/vnd.github+json'};
  if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
  const response = await fetch(API, {headers, signal: AbortSignal.timeout(20000)});
  if (!response.ok) throw new Error('Release lookup failed: ' + response.status);
  return response.json();
}
const release = metadataFile ? JSON.parse(await readFile(metadataFile,'utf8')) : await currentRelease();
const files = Object.values(updateAssets(release));
const manifest = {
  tag_name: release.tag_name, published_at: release.published_at, synchronized_at: new Date().toISOString(),
  draft: false, prerelease: false,
  assets: files.map(a => ({name:a.name,size:a.size,state:'uploaded',browser_download_url:a.url})),
};
const downloads = publicDownloads(release);
let mirror;
try {
  if (mirrorFile) mirror = JSON.parse(await readFile(mirrorFile, 'utf8'));
  else {
    const response = await fetch(manifestURL,{signal:AbortSignal.timeout(4000)});
    if (response.ok) mirror = await response.json();
  }
} catch { /* An unavailable mirror must never block a GitHub download. */ }
for (const asset of Object.values(downloads)) {
  asset.sha256 = release.assets.find(a => a.browser_download_url === asset.url)?.digest?.replace(/^sha256:/,'') || '';
  asset.ready = offersMirror(mirror,release.tag_name,asset);
}
await renderSite(output, {
  version: release.tag_name,
  assets: downloads,
  baseUrl: 'https://wuha-like-sleep.github.io/flashcast-download/',
});
await writeFile(output+'/latest.json',JSON.stringify(manifest,null,2)+'\n');
console.log('Published site build:', release.tag_name, files.length, 'release downloads');
