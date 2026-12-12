import {readFile} from 'node:fs/promises';
import {API, publicDownloads, updateAssets} from '../docs/releases.js';

const stable = r => r?.draft === false && r.prerelease === false && /^v\d+\.\d+\.\d+$/.test(r.tag_name);

function compare(a, b) {
  const parts = r => r.tag_name.slice(1).split('.').map(Number);
  const x = parts(a), y = parts(b);
  return x[0]-y[0] || x[1]-y[1] || x[2]-y[2];
}

export function releaseCatalog(input) {
  const [latest, ...past] = Array.isArray(input) ? input : [input];
  if (!stable(latest)) throw new Error('Expected the latest stable release');
  const versions = [latest, ...past.filter(r => stable(r) && compare(r,latest)<0).sort((a,b)=>compare(b,a))];
  const downloads = {}, files = {};
  for (const release of versions) {
    let updateFiles;
    try { updateFiles = updateAssets(release); }
    catch (error) {
      if (release !== latest && error.message === 'No matching release downloads') continue;
      throw error;
    }
    const add = (dest, assets) => {
      for (const [key, asset] of Object.entries(assets)) {
        if (dest[key]) continue;
        const source = release.assets.find(a => a.name === asset.name && a.browser_download_url === asset.url);
        dest[key] = {...asset, version:release.tag_name, sha256:source?.digest?.replace(/^sha256:/,'') || ''};
      }
    };
    add(files, updateFiles);
    add(downloads, publicDownloads(release));
  }
  return {latest, downloads, files:Object.values(files)};
}

export async function loadCatalog(metadataFile) {
  if (metadataFile) return releaseCatalog(JSON.parse(await readFile(metadataFile,'utf8')));
  const headers = {Accept:'application/vnd.github+json'};
  if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
  async function fetchJSON(url) {
    const res = await fetch(url,{headers,signal:AbortSignal.timeout(30000)});
    if (!res.ok) throw new Error('Release lookup failed: '+res.status);
    return res.json();
  }
  const [latest, history] = await Promise.all([fetchJSON(API), fetchJSON(API.replace('/latest','?per_page=100'))]);
  return releaseCatalog([latest,...history]);
}

export function manifestFor(latest, files) {
  return {tag_name:latest.tag_name, published_at:latest.published_at, synchronized_at:new Date().toISOString(),
    draft:false, prerelease:false, assets:files.map(f=>({
      tag_name:f.version, name:f.name, size:f.size, state:'uploaded', browser_download_url:f.url, sha256:f.sha256,
      ...(f.mirror_url ? {mirror_url:f.mirror_url} : {})
    }))};
}
