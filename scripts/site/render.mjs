import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const translations = new URL('./locales/', import.meta.url);
const editions = [
  ['zh-CN', '', '简体中文'], ['zh-Hant', 'zh-hant/', '繁體中文'],
  ['en', 'en/', 'English'], ['ja', 'ja/', '日本語'], ['ko', 'ko/', '한국어'],
];
const pages = ['home', 'help', 'about', 'feedback', 'privacy', 'legal'];
const filename = page => page === 'home' ? 'index.html' : page + '.html';
const route = (dir, page) => dir + (page === 'home' ? '' : filename(page));
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const issues = 'https://github.com/wuha-like-sleep/flashcast-download/issues';
const email = 'info@by-wave.com';
const apple = 'https://apps.apple.com/app/id6828070623';
const logo = root => '<img width="34" height="34" src="' + root + 'assets/logo.svg" alt=""><strong>FlashCast</strong>';
const components = [
  ['FFmpeg','LGPL-2.1-or-later','ffmpeg-LGPL-2.1.txt','https://ffmpeg.org/legal.html'],
  ['OpenH264','BSD-2-Clause','openh264.txt','https://github.com/cisco/openh264'],
  ['Opus','BSD-3-Clause','opus.txt','https://opus-codec.org/'],
  ['SDL2','zlib','SDL2.txt','https://www.libsdl.org/license.php'],
  ['SDL2_ttf','zlib','SDL2_ttf.txt','https://github.com/libsdl-org/SDL_ttf'],
  ['BoringSSL','Apache-2.0','boringssl.txt','https://github.com/google/boringssl/tree/95f9e9f22f23f429c441c93d476ea52ee05b25e0'],
  ['Noto Sans CJK','SIL OFL 1.1','noto-sans-cjk.txt','https://github.com/notofonts/noto-cjk'],
];
function anchor(url, label, attr = '') {
  return '<a href="' + esc(url) + '"' + (attr ? ' ' + attr : '') + '>' + esc(label) + '</a>';
}
function policyHtml(source) {
  const inline = str => esc(str).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)]+|mailto:[^)]+)\)/g,'<a href="$2">$1</a>');
  return source.split('\n---')[0].split(/\n\s*\n/).slice(2).map(block => {
    if (block.startsWith('## ')) return '<h2>' + esc(block.slice(3)) + '</h2>';
    if (block.startsWith('- ')) return '<ul>' + block.split('\n').map(s => '<li>' + inline(s.slice(2)) + '</li>').join('') + '</ul>';
    return '<p>' + inline(block) + '</p>';
  }).join('\n');
}

function frame({ t, root, lang, page }, content) {
  const nav = key => anchor(key === 'download' ? filename('home')+'#download-heading' : filename(key), t.nav[key],
    key === page ? 'aria-current="page"' : '');
  const languages = editions.map(([code,folder,name]) => anchor(root + folder + filename(page), name,
    'lang="'+code+'" hreflang="'+code+'"'+(lang===code ? ' aria-current="true"' : ''))).join('');
  const word = '<a class="brand" href="index.html" aria-label="FlashCast">' + logo(root) + '</a>';
  const choices = '<details class="lang-switch"><summary aria-label="'+esc(t.language)+'"><span aria-hidden="true">◎</span> '+
    esc(editions.find(x => x[0]===lang)[2])+' <span aria-hidden="true">⌄</span></summary><div>'+languages+'</div></details>';
  const header = '<header class="header"><div class="shell head-row">'+word+'<nav aria-label="'+esc(t.menu)+'">'+
    ['home','download','help','about','feedback'].map(nav).join('')+'</nav>'+choices+'</div></header>';
  const footer = '<footer><div class="shell footer-row">'+word+'<nav aria-label="'+esc(t.navSupport)+'">'+
    ['about','help','feedback','privacy','legal'].map(nav).join('')+'</nav></div></footer>';
  return '<a class="skip" href="#main">'+esc(t.skip)+'</a>'+header+'<main id="main">'+content+'</main>'+footer;
}
function home(c) {
  const {t,root,assets,version,mirror} = c;
  const address = asset => mirror ? root+'downloads/'+asset.name : asset.url;
  const assetLink = (key, label, primary) => {
    const a = assets[key];
    return a ? anchor(address(a), label, 'class="'+(primary?'download-btn':'file-link')+'" data-asset="'+key+'"'+
      (mirror?' download':'')) : '<span class="unavailable">'+esc(t.unavailable)+'</span>';
  };
  const platforms = [
    ['ios','iPhone & iPad',[],[]],['android','Android',['android'],[0]],
    ['windows','Windows',['windows','windowsZip'],[1,2]],
    ['macos','macOS',['macArm','macIntel'],[3,4]],['linux','Linux',['linuxDeb','linuxTar'],[5,6]],
  ];
  const cards = platforms.map(([id,name,keys,labels],i) => {
    const links = id==='ios' ? anchor(apple,t.app,'class="download-btn"') :
      keys.map((key,j)=>assetLink(key,t.files[labels[j]],j===0)).join('');
    const meta = id==='ios' ? t.storeHint : keys.filter(key=>assets[key]).map(key=>assets[key].name.split('.').at(-1).toUpperCase()+' · '+(assets[key].size/1048576).toFixed(1)+' MiB').join(' / ');
    return '<article class="platform" data-platform="'+id+'" id="download-'+id+'"><div class="platform-title"><svg class="os" aria-hidden="true"><use href="'+root+'assets/platforms.svg#'+(id==='linux'?'macos':id)+'"/></svg><h3>'+esc(name)+'</h3><small class="this-device" hidden>'+esc(t.current)+'</small></div><p>'+esc(t.platforms[i])+'</p><div class="files">'+links+'</div><small class="file-meta">'+esc(meta)+'</small></article>';
  }).join('');
  const facts=t.features.map(([h,p])=>'<div><h2>'+esc(h)+'</h2><p>'+esc(p)+'</p></div>').join('');
  return '<section class="hero shell"><div class="hero-copy"><h1>'+esc(t.headline[0])+'<br><em>'+esc(t.headline[1])+'</em></h1><p>'+esc(t.intro)+'</p><div class="hero-actions">'+
    anchor('#download-heading',t.get,'class="cta" id="recommended-download"')+anchor('help.html',t.guide,'class="guide-link"')+
    '</div></div><picture class="hero-photo"><source media="(max-width: 720px)" srcset="'+root+'assets/studio-768.webp"><img src="'+root+'assets/studio-1440.webp" alt="'+esc(t.image)+'" width="1440" height="960" fetchpriority="high"></picture></section>'+
    '<section class="facts shell">'+facts+'</section><section class="downloads shell"><div class="section-head"><div><h2 id="download-heading" tabindex="-1">'+esc(t.dlTitle)+'</h2><p>'+esc(t.dlIntro)+'</p></div><span class="release">'+esc(t.stable)+' · '+esc(version)+'</span></div><div class="platforms">'+cards+'</div></section>'+
    '<section class="receivers shell" id="receivers"><div><h2>'+esc(t.tvTitle)+'</h2><p>'+esc(t.tvText)+'</p></div><ul>'+t.tvRows.map(([name,desc])=>'<li><strong>'+esc(name)+'</strong><span>'+esc(desc)+'</span></li>').join('')+'</ul></section>'+
    '<div class="shell support-callout" id="how"><h2>'+esc(t.helpTitle)+'</h2>'+anchor('help.html',t.guide,'class="guide-link"')+'</div>';
}
function top(title,description) {
  return '<div class="page-head"><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div>';
}
function document(c) {
  const {t,page,root,lang,privacy,original,version}=c;
  let html='';
  const link = (p,label) => anchor(p,label,'class="text-link"');
  if(page==='help') {
    html=top(t.helpTitle,t.helpIntro)+'<ol class="steps">'+t.steps.map(([h,p])=>'<li><h2>'+esc(h)+'</h2><p>'+esc(p)+'</p></li>').join('')+'</ol>'+
      '<section class="faq"><h2>'+esc(t.faq)+'</h2>'+t.questions.map(([q,a])=>'<details><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('')+
      '</section><aside class="panel"><h2>'+esc(t.unresolved)+'</h2><p>'+esc(t.helpFeedback)+'</p>'+link('feedback.html',t.feedbackTitle)+'</aside>';
  } else if(page==='about') {
    const before050 = version.localeCompare('v0.5.0','en',{numeric:true}) < 0;
    html=top(t.aboutTitle,t.aboutText)+'<section class="panel"><h2>'+esc(t.progress)+'</h2><p>'+link('index.html#download-heading',t.stable+' · '+version)+'</p>'+
      (before050?'<h3>'+esc(t.previewTitle)+'</h3><p>'+esc(t.previewText)+'</p>':'')+'</section>'+
      '<div class="info-row"><span>'+esc(t.record)+'</span><span lang="zh-CN">沪ICP备2021023412号-8A</span></div><div class="doc-links">'+
      ['help','feedback','privacy','legal'].map(p=>link(filename(p),t.nav[p])).join('')+'</div>';
  } else if(page==='privacy') {
    html=top(t.nav.privacy,t.privacyDate)+'<article class="prose">'+(lang==='zh-CN'?policyHtml(original):'<p>'+esc(t.privacyRead)+'</p>'+privacy.map(([h,p])=>'<h2>'+esc(h)+'</h2><p>'+esc(p)+'</p>').join(''))+'</article><div class="doc-links">'+
      link(root+'legal/PRIVACY.txt',t.original)+link('mailto:'+email,email)+link(issues,'GitHub Issues')+'</div>';
  } else if(page==='legal') {
    const files=root+'legal/';
    html=top(t.legalTitle,t.legalIntro)+'<section class="panel"><h2>'+esc(t.agreement)+'</h2><p>'+esc(t.terms)+'</p><div class="doc-links">'+link(files+'license.zh-CN.txt','简体中文')+link(files+'license.en.txt','English')+link(files+'FlashCast-LICENSE.txt',t.rights)+'</div></section>'+
      '<section class="prose"><h2>'+esc(t.components)+'</h2><table><thead><tr><th scope="col">'+esc(t.component)+'</th><th scope="col">'+esc(t.license)+'</th></tr></thead><tbody>'+
      components.map(([name,term,file,url])=>'<tr><th scope="row">'+anchor(url,name)+'</th><td>'+anchor(files+file,term)+'</td></tr>').join('')+'</tbody></table><p>'+esc(t.otherLibs)+'</p>'+
      '<p>'+link(files+'THIRD_PARTY_NOTICES.txt',t.notices)+'</p><h3>'+esc(t.ffText)+'</h3><div class="doc-links">'+link('https://github.com/FFmpeg/FFmpeg/archive/refs/tags/n7.1.tar.gz','FFmpeg 7.1')+link(files+'ffmpeg-hevc-low-delay.patch',t.patch)+'</div></section>';
  } else if(page==='feedback') {
    const platforms=['iPhone / iPad','Android','Windows','macOS','Linux','Android TV','Apple TV','Samsung TV',t.other];
    html=top(t.feedbackTitle,t.feedbackIntro)+'<form id="feedback-form" hidden data-copied="'+esc(t.copied)+'" data-copy-fail="'+esc(t.copyFail)+'" data-draft="'+esc(t.draft)+'"><div class="field-row"><label>'+esc(t.platform)+'<select name="platform" required><option value="">'+esc(t.choosePlatform)+'</option>'+platforms.map(p=>'<option>'+esc(p)+'</option>').join('')+'</select></label><label>'+esc(t.version)+'<input name="version" maxlength="60" placeholder="'+esc(t.versionHint)+'"></label></div>'+
      '<label>'+esc(t.detail)+'<textarea name="detail" rows="5" maxlength="1200" required placeholder="'+esc(t.detailHint)+'"></textarea></label><p>'+esc(t.feedbackNote)+'</p><div class="form-actions"><button class="cta" type="submit">'+esc(t.prepare)+'</button><button type="button" id="copy-report">'+esc(t.copy)+'</button></div><p id="form-status" role="status"></p><textarea id="report-text" readonly hidden aria-label="'+esc(t.detail)+'"></textarea></form>'+
      '<aside class="panel"><h2>'+esc(t.mail)+'</h2>'+link('mailto:'+email,email)+'<p>'+link(issues,t.publicIssues)+' · '+esc(t.publicNote)+'</p></aside>';
  }
  return '<div class="shell document">'+html+'</div>';
}

export async function renderSite(output,{version,assets,baseUrl,mirror=false}) {
  const template=await readFile(join(repo,'docs/index.html'),'utf8');
  const original=await readFile(join(repo,'PRIVACY.md'),'utf8');
  await mkdir(output,{recursive:true});
  for(const file of ['assets','legal','style.css','app.js','.nojekyll']) await cp(join(repo,'docs',file),join(output,file),{recursive:true});
  await writeFile(join(output,'legal/PRIVACY.txt'),original);
  const urls=[];
  for(const [lang,dir] of editions) {
    const json=async name=>JSON.parse(await readFile(new URL(name+'.json',translations),'utf8'));
    const t=await json(lang), privacy=lang==='zh-CN'?null:await json('privacy-'+lang);
    const root=dir?'../':'./';
    await mkdir(join(output,dir),{recursive:true});
    for(const page of pages) {
      const c={t,root,lang,dir,page,version,assets,mirror,privacy,original};
      const canonical=new URL(route(dir,page),baseUrl).href;
      const description=({home:t.intro,help:t.helpIntro,about:t.aboutText,privacy:t.privacyRead,feedback:t.feedbackIntro,legal:t.legalIntro})[page];
      const alternates=[...editions,['x-default','']].map(([code,folder])=>
        '<link rel="alternate" hreflang="'+code+'" href="'+esc(new URL(route(folder,page),baseUrl).href)+'">').join('\n  ');
      const tokens={LANG:lang,ROOT:root,CANONICAL:esc(canonical),IMAGE:esc(new URL('assets/studio-1440.webp',baseUrl).href),ALTERNATES:alternates,
        TITLE:esc(page==='home'?'FlashCast · '+t.site:t.nav[page]+' · FlashCast'),DESCRIPTION:esc(description),BODY:frame(c,page==='home'?home(c):document(c))};
      await writeFile(join(output,dir,filename(page)),template.replace(/\{\{(\w+)\}\}/g,(_,key)=>tokens[key]));
      urls.push(canonical);
    }
  }
  await writeFile(join(output,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+esc(u)+'</loc></url>').join('')+'</urlset>\n');
  await writeFile(join(output,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+new URL('sitemap.xml',baseUrl)+'\n');
}
