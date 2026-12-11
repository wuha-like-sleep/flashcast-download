import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chooseSource, offersMirror, mirrorURL} from '../docs/download-routing.mjs';

test('mirror must have the exact released file and checksum',()=>{
  const a={name:'demo.apk',size:1024,sha256:'a'.repeat(64),url:'https://github.com/example/demo.apk'};
  const file={...a,state:'uploaded',browser_download_url:a.url,mirror_url:mirrorURL(a.name)};
  const release={tag_name:'v1.0.0',draft:false,prerelease:false,assets:[file]};
  assert.ok(offersMirror(release,'v1.0.0',a));
  for(const patch of [{size:1},{sha256:'b'.repeat(64)},{name:'other.apk'},{url:'https://example.com/app'}])
    assert.equal(offersMirror(release,'v1.0.0',{...a,...patch}),false);
  assert.equal(offersMirror(release,'v0.9.0',a),false);
});
test('manual selection, unknown country and unavailable files',()=>{
  assert.equal(chooseSource('auto','CN',true),'mirror');
  for(const region of ['','GLOBAL','HK']) assert.equal(chooseSource('auto',region,true),'github');
  assert.equal(chooseSource('github','CN',true),'github');
  assert.equal(chooseSource('mirror','GLOBAL',true),'mirror');
  assert.equal(chooseSource('mirror','CN',false),'github');
});
