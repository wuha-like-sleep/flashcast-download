import {readFile, writeFile} from 'node:fs/promises';
import {manifestURL, offersMirror} from '../docs/download-routing.mjs';
import {loadCatalog, manifestFor} from './release-catalog.mjs';
import {renderSite} from './site/render.mjs';

const [metadataFile, output = '_site', mirrorFile] = process.argv.slice(2);
const {latest, downloads, files} = await loadCatalog(metadataFile);
let mirror;
try {
  if (mirrorFile) mirror = JSON.parse(await readFile(mirrorFile, 'utf8'));
  else {
    const response = await fetch(manifestURL,{signal:AbortSignal.timeout(4000)});
    if (response.ok) mirror = await response.json();
  }
} catch { /* An unavailable mirror must never block a GitHub download. */ }
for (const asset of Object.values(downloads)) asset.ready = offersMirror(mirror,asset.version,asset);
await renderSite(output, {
  version: latest.tag_name, assets: downloads, baseUrl: 'https://wuha-like-sleep.github.io/flashcast-download/',
});
await writeFile(output+'/latest.json', JSON.stringify(manifestFor(latest,files),null,2)+'\n');
console.log('Published site build:', latest.tag_name, files.length, 'release downloads');
