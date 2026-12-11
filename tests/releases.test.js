import {test} from 'node:test';
import assert from 'node:assert/strict';
import {senderAssets, updateAssets} from '../docs/releases.js';
const names=['FlashCast-0.4.5-android.apk','FlashCast-TV-0.4.5-androidtv.apk','FlashCast-Setup-0.4.5-windows-x64.exe','FlashCast-Receiver-Setup-0.4.5-windows-x64.exe','ByWave-TV-0.4.5-androidtv.apk','FlashCast-Box-0.4.5-amd64.img.xz'];
const release={tag_name:'v0.4.5',draft:false,prerelease:false,assets:names.map(name=>({name,state:'uploaded',size:123,browser_download_url:`https://github.com/wuha-like-sleep/flashcast-download/releases/download/v0.4.5/${name}`}))};
test('Only full sender packages are selected; TV, receiver, brand and box assets are excluded',()=>assert.deepEqual(Object.keys(senderAssets(release)),['android','windows']));
test('Drafts and previews cannot become download targets',()=>{for(const patch of [{draft:true},{prerelease:true},{tag_name:'v0.4.6-preview'}]) assert.throws(()=>senderAssets({...release,...patch}));});
test('Unexpected external download URLs are rejected',()=>assert.throws(()=>senderAssets({...release,assets:[{...release.assets[0],browser_download_url:'https://example.com/package.apk'}]})));
test('An incomplete release does not fall back to old packages',()=>{const assets=senderAssets({...release,assets:[release.assets[0]]});assert.equal(assets.windows,undefined);});

test('Update manifest includes matching receiver packages without adding them to the sender page', () => {
  assert.deepEqual(Object.keys(updateAssets(release)), ['android','windows','androidTV','receiverWindows','box']);
  assert.throws(() => updateAssets({...release, tag_name:'v0.4.6'}));
});

test('Mac downloads prefer the same-version wizard per chip and keep DMGs in the update manifest', () => {
  const asset = name => ({...release.assets[0], name, browser_download_url:
    `https://github.com/wuha-like-sleep/flashcast-download/releases/download/v0.4.5/${name}`});
  const armDmg = asset('FlashCast-0.4.5-macos-arm64.dmg');
  const armPkg = asset('FlashCast-0.4.5-macos-arm64.pkg');
  const intelDmg = asset('FlashCast-0.4.5-macos-x86_64.dmg');
  for (const pair of [[armDmg, armPkg], [armPkg, armDmg]]) {
    const r = {...release, assets: [...pair, intelDmg, asset('FlashCast-0.4.4-macos-x86_64.pkg')]};
    assert.equal(senderAssets(r).macArm.name, armPkg.name);
    assert.equal(senderAssets(r).macIntel.name, intelDmg.name);
    assert.equal(updateAssets(r).macArm.name, armDmg.name);
    assert.equal(updateAssets(r).macArmPkg.name, armPkg.name);
  }
  const invalid = {...armPkg, browser_download_url: 'https://example.com/installer.pkg'};
  assert.equal(senderAssets({...release, assets: [invalid, armDmg]}).macArm.name, armDmg.name);
});
