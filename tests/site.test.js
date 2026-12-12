import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,dirname} from 'node:path';
import {renderSite} from '../scripts/site/render.mjs';

const version='v0.4.11';
const name='FlashCast-0.4.11-android.apk';
const url='https://github.com/wuha-like-sleep/flashcast-download/releases/download/'+version+'/'+name;
const assets={android:{name,url,size:1024}};
const editions=['','en/','zh-hant/','ja/','ko/'];
const pages=['index','help','about','privacy','download','legal','manual'];
test('both hosts render all translations, policies, working local links and stable downloads', async () => {
  for(const mirror of [true,false]) {
    const output=await mkdtemp(join(tmpdir(),'flashcast-site-'));
    try {
      const baseUrl=mirror?'https://flashcast.by-wave.cn/':'https://wuha-like-sleep.github.io/flashcast-download/';
      await renderSite(output,{version,assets,baseUrl,mirror});
      for(const dir of editions) {
        for(const page of pages) {
          const file=join(output,dir,page+'.html');
          const html=await readFile(file,'utf8');
          assert.doesNotMatch(html,/\.fcupd\b/i);
          assert.doesNotMatch(html,/undefined|\{\{[A-Z]+\}\}/);
          assert.equal((html.match(/<h1(?: |>)/g)||[]).length,1);
          assert.equal((html.match(/rel="alternate"/g)||[]).length,6);
          assert.ok(html.includes('<link rel="canonical" href="'+baseUrl+dir+(page==='index'?'':page+'.html')+'">'));
          for(const [_,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
            if(/^(?:https?:|mailto:|#)/.test(href)||href.includes('downloads/')) continue;
            const path=resolve(dirname(file),href.split('#')[0]);
            assert.ok((await stat(path)).isFile(),file+': '+href);
          }
          if(page==='index') {
            const figure=html.match(/<figure class="cast-demo">([\s\S]*?)<\/figure>/)?.[1];
            assert.ok(figure && figure.includes('<canvas aria-hidden="true">'));
            assert.doesNotMatch(figure,/<(?:button|input|video)\b/);
          }
          if(page==='index'||page==='download') {
            assert.ok(html.includes(mirror?(dir?'../':'./')+'downloads/'+name:url));
            assert.doesNotMatch(html,/\.ipa|50001/);
            assert.equal(html.includes('id="receivers"'),page==='download');
          }
        }
        const reader=await readFile(join(output,dir,'legal/license.zh-CN.html'),'utf8');
        assert.ok(reader.includes('1. 许可授予') && reader.includes('7. 终止'));
        assert.equal((reader.match(/id="clause-\d+"/g)||[]).length,8);
        const notices=await readFile(join(output,dir,'legal/THIRD_PARTY_NOTICES.html'),'utf8');
        assert.ok(notices.includes('<table>') && !notices.includes('|---|'));
        const legacy=await readFile(join(output,dir,'feedback.html'),'utf8');
        assert.ok(legacy.includes('http-equiv="refresh"') && legacy.includes('/issues/new'));
      }
      assert.equal(await readFile(join(output,'legal/PRIVACY.txt'),'utf8'),await readFile(new URL('../PRIVACY.md',import.meta.url),'utf8'));
      assert.equal((await readFile(join(output,'sitemap.xml'),'utf8')).match(/<url>/g).length,95);
    } finally {
      await rm(output,{recursive:true,force:true});
    }
  }
});
