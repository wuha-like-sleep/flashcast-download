import {createReadStream} from 'node:fs';
import {copyFile, mkdir, readdir, stat, writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {publicDownloads} from '../docs/releases.js';
import {renderSite} from './site/render.mjs';

const [packagesArg,outArg,version='0.4.5']=process.argv.slice(2);
if (!packagesArg || !outArg || !/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Usage: node export-static.mjs PACKAGES SITE VERSION');
const packages=resolve(packagesArg), output=resolve(outArg);
const release={tag_name:'v'+version, draft:false, prerelease:false, assets:[]};
const base='https://github.com/wuha-like-sleep/flashcast-download/releases/download/'+release.tag_name+'/';
for(const entry of await readdir(packages,{withFileTypes:true})) {
  if(!entry.isFile()) continue;
  const size=(await stat(join(packages,entry.name))).size;
  release.assets.push({name:entry.name,size,state:'uploaded',browser_download_url:base+encodeURIComponent(entry.name)});
}
const assets=publicDownloads(release);
for(const key of ['windows','windowsZip','macArm','macIntel','linuxDeb','linuxTar']) {
  if(!assets[key]) throw new Error('Missing sender package: '+key);
}
await mkdir(join(output,'downloads'),{recursive:true});
const checksums=[];
for(const asset of Object.values(assets)) {
  const {name}=asset;
  const dest=join(output,'downloads',name);
  await copyFile(join(packages,name),dest);
  const hash=createHash('sha256');
  for await(const chunk of createReadStream(dest)) hash.update(chunk);
  asset.sha256 = hash.digest('hex');
  asset.ready = true;
  checksums.push(asset.sha256+'  '+name);
}
await writeFile(join(output,'downloads/SHA256SUMS.txt'),checksums.join('\n')+'\n');
await renderSite(output,{version:release.tag_name, assets, baseUrl:'https://flashcast.by-wave.cn/',mirror:true});
console.log('Static mirror site:', release.tag_name, Object.keys(assets).length, 'public downloads');
