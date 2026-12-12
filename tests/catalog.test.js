import {test} from 'node:test';
import assert from 'node:assert/strict';
import {manifestFor,releaseCatalog} from '../scripts/release-catalog.mjs';
import {offersMirror,mirrorURL} from '../docs/download-routing.mjs';

function release(version,names) {
  return {tag_name:'v'+version, draft:false, prerelease:false, assets:names.map(n=>{
    const name=n.replace('@',version);
    return {name,size:24000,state:'uploaded',digest:'sha256:'+'b'.repeat(64),
      browser_download_url:'https://github.com/wuha-like-sleep/flashcast-download/releases/download/v'+version+'/'+name};
  })};
}
test('phone-only release keeps the published TV and desktop downloads and their own mirror versions',()=>{
  const current=release('0.5.0',['FlashCast-@-android.apk']);
  const previous=release('0.4.11',['FlashCast-@-android.apk','FlashCast-TV-@-androidtv.apk','FlashCast-Setup-@-windows-x64.exe']);
  const {latest,downloads,files}=releaseCatalog([current,{...previous,draft:true},release('0.6.0',['FlashCast-TV-@-androidtv.apk']),previous]);
  assert.equal(downloads.android.version,'v0.5.0');
  assert.equal(downloads.androidTV.version,'v0.4.11');
  assert.equal(downloads.windows.version,'v0.4.11');
  assert.equal(files.length,3);
  const manifest=manifestFor(latest,files.map(f=>({...f,mirror_url:mirrorURL(f.name)})));
  assert.ok(offersMirror(manifest,'v0.4.11',downloads.androidTV));
  assert.equal(offersMirror(manifest,'v0.5.0',downloads.androidTV),false);
});
