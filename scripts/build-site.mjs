import {readFile, writeFile} from 'node:fs/promises';
import {API, senderAssets, updateAssets} from '../docs/releases.js';
import {renderSite} from './site/render.mjs';

const [metadataFile, output = '_site'] = process.argv.slice(2);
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
await renderSite(output, {
  version: release.tag_name,
  assets: senderAssets(release),
  baseUrl: 'https://wuha-like-sleep.github.io/flashcast-download/',
});
await writeFile(output+'/latest.json',JSON.stringify(manifest,null,2)+'\n');
console.log('Published site build:', release.tag_name, files.length, 'release downloads');
