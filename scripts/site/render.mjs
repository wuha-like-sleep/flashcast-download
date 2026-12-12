import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const translations = new URL('./locales/', import.meta.url);
const editions = [
  ['zh-CN', '', '简体中文'], ['zh-Hant', 'zh-hant/', '繁體中文'],
  ['en', 'en/', 'English'], ['ja', 'ja/', '日本語'], ['ko', 'ko/', '한국어'],
];
const pages = ['home', 'download', 'help', 'about', 'privacy', 'legal', 'manual'];
const filename = page => page === 'home' ? 'index.html' : page + '.html';
const route = (dir, page) => dir + (page === 'home' ? '' : filename(page));
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const issues = 'https://github.com/wuha-like-sleep/flashcast-download/issues';
const reportIssue = issues + '/new';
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
const marketSources=[
  [['《中华人民共和国密码法》','https://www.nca.gov.cn/sca/xxgk/2023-06/04/content_1057225.shtml']],
  [['BIS · EAR','https://www.bis.gov/learn-support/encryption-controls/mass-market']],
  [['EUR-Lex · 2021/821','https://eur-lex.europa.eu/eli/reg/2021/821']],
  [['ANSSI','https://cyber.gouv.fr/reglementation/reglementation-identite-confiance-numerique/controles-reglementaires-cryptographie/controle-moyen-de-cryptologie/'],['App Store Connect','https://developer.apple.com/help/app-store-connect/reference/app-information/export-compliance-documentation-for-encryption/']],
  [['METI','https://www.meti.go.jp/policy/anpo/qanda08.html']],
  [['Yestrade','https://www.yestrade.go.kr/usage-guidance/strategic-material-introduction/item-status']],
];
function anchor(url, label, attr = '') {
  return '<a href="' + esc(url) + '"' + (attr ? ' ' + attr : '') + '>' + esc(label) + '</a>';
}
// Only the block types used by the bundled documents are supported.
function inlineText(line) {
  return esc(line).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/`([^`]+)`/g,'<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)]+|mailto:[^)]+)\)/g,'<a href="$2">$1</a>');
}
function markdownBlock(block) {
  if (block.startsWith('## ')) return '<h2>'+esc(block.slice(3))+'</h2>';
  if (block==='---') return '<hr>';
  const lines=block.split(/\r?\n/);
  if (block.startsWith('- ')) return '<ul>'+lines.map(s=>'<li>'+inlineText(s.slice(2))+'</li>').join('')+'</ul>';
  if (lines.length>=2 && /^\|[- :|]+\|$/.test(lines[1])) {
    const cells=line=>line.slice(1,-1).split('|').map(x=>inlineText(x.trim()));
    const header=cells(lines[0]).map(c=>'<th scope="col">'+c+'</th>').join('');
    const rows=lines.slice(2).map(line=>'<tr>'+cells(line).map((c,i)=>i===0?'<th scope="row">'+c+'</th>':'<td>'+c+'</td>').join('')+'</tr>').join('');
    return '<table><thead><tr>'+header+'</tr></thead><tbody>'+rows+'</tbody></table>';
  }
  return '<p>'+inlineText(block)+'</p>';
}
function policyHtml(source) {
  return source.split('\n---')[0].split(/\n\s*\n/).slice(2).map(markdownBlock).join('\n');
}

function frame({ t, root, lang, page, sectionRoot='', localePath=filename(page) }, content) {
  const nav = key => anchor(key === 'feedback' ? reportIssue : sectionRoot+filename(key), t.nav[key],
    key === page ? 'aria-current="page"' : key === 'feedback' ? 'title="'+esc(t.issueLink)+'"' : '');
  const languages = editions.map(([code,folder,name]) => anchor(root + folder + localePath, name,
    'lang="'+code+'" hreflang="'+code+'"'+(lang===code ? ' aria-current="true"' : ''))).join('');
  const word = '<a class="brand" href="'+sectionRoot+'index.html" aria-label="FlashCast">' + logo(root) + '</a>';
  const choices = '<details class="lang-switch"><summary aria-label="'+esc(t.language)+'"><span aria-hidden="true">◎</span> '+
    esc(editions.find(x => x[0]===lang)[2])+' <span aria-hidden="true">⌄</span></summary><div>'+languages+'</div></details>';
  const primary=['home','download','help','about'];
  const current=primary.includes(page)?page:page==='manual'?'help':'about';
  const header = '<header class="header"><div class="shell head-row">'+word+'<nav class="primary-nav" aria-label="'+esc(t.menu)+'">'+
    primary.map(key=>'<a href="'+sectionRoot+filename(key)+'"'+(key===current?' aria-current="'+(key===page?'page':'location')+'"':'')+'>'+
      '<svg aria-hidden="true" width="19" height="19"><use href="'+root+'assets/platforms.svg#nav-'+key+'"/></svg>'+esc(t.nav[key])+'</a>').join('')+'</nav>'+choices+'</div></header>';
  const footer = '<footer><div class="shell footer-row">'+word+'<nav aria-label="'+esc(t.navSupport)+'">'+
    ['about','help','feedback','privacy','legal'].map(nav).join('')+'</nav></div></footer>';
  return '<a class="skip" href="#main">'+esc(t.skip)+'</a>'+header+'<main id="main" class="page-'+page+'">'+content+'</main>'+footer;
}
function downloads(c, homePage = false) {
  const {t,root,assets,version,mirror} = c;
  const picker = '<details class="source-picker" id="source-picker" hidden data-version="'+esc(version)+'" data-site="'+(mirror?'mirror':'pages')+
    '" data-manifest="'+root+'latest.json" data-github="'+esc(t.usingGithub)+'" data-mirror="'+esc(t.usingMirror)+'" data-mixed="'+esc(t.usingMixed)+'" data-missing="'+esc(t.mirrorMissing)+'">'+
    '<summary>'+esc(t.sourceLabel)+'</summary><div class="source-options"><label>'+esc(t.sourceLabel)+'<select><option value="auto">'+esc(t.automatic)+'</option><option value="github">GitHub</option><option value="mirror">'+esc(t.mirrorName)+'</option></select></label>'+
    '<span role="status"></span><p>'+esc(t.routingNote)+' '+anchor('https://db-ip.com','IP Geolocation by DB-IP')+'</p></div></details>';
  const platformSender = key => ['android','windows','windowsZip','macArm','macIntel','linuxDeb','linuxTar'].includes(key);
  const assetLink = (key, label, primary) => {
    const asset = assets[key];
    if (!asset) return '<span class="unavailable">'+esc(t.unavailable)+'</span>';
    const mirrorPath = mirror ? root+'downloads/'+asset.name : 'https://flashcast.by-wave.cn/downloads/'+asset.name;
    const attributes = 'class="'+(primary?'download-btn':'file-link')+'" data-asset="'+key+'" data-version="'+esc(asset.version || version)+'" data-name="'+esc(asset.name)+
      '" data-size="'+asset.size+'" data-sha256="'+esc(asset.sha256 || '')+'" data-mirror="'+esc(mirrorPath)+'"'+(asset.ready?' data-ready':'');
    const offline = mirror ? '<noscript>'+anchor(mirrorPath,label+' · '+t.mirrorName,'download')+'</noscript>' : '';
    return anchor(asset.url,label,attributes)+offline+(asset.version && asset.version!==version && !platformSender(key) ? '<small class="file-meta">'+esc(asset.version)+'</small>' : '');
  };
  const platforms = [
    ['ios','iPhone & iPad',[],[]],['android','Android',['android'],[0]],
    ['windows','Windows',['windows','windowsZip'],[1,2]],
    ['macos','macOS',['macArm','macIntel'],[3,4]],['linux','Linux',['linuxDeb','linuxTar'],[5,6]],
  ];
  const cards = platforms.map(([id,name,keys,labels],i) => {
    const links = id==='ios' ? anchor(apple,t.app,'class="download-btn"') :
      keys.map((key,j)=>assetLink(key,t.files[labels[j]],j===0)).join('');
    const meta = id==='ios' ? t.storeHint : keys.filter(key=>assets[key]).map(key=>(assets[key].version || version)+' · '+assets[key].name.split('.').at(-1).toUpperCase()+' · '+(assets[key].size/1048576).toFixed(1)+' MiB').join(' / ');
    return '<article class="platform" data-platform="'+id+'" id="download-'+id+'"><div class="platform-title"><svg class="os" aria-hidden="true"><use href="'+root+'assets/platforms.svg#'+(id)+'"/></svg><h3>'+esc(name)+'</h3><small class="this-device" hidden>'+esc(t.current)+'</small></div><p>'+esc(t.platforms[i])+'</p><div class="files">'+links+'</div><small class="file-meta">'+esc(meta)+'</small></article>';
  }).join('');
  const d=t.publicDownloads;
  const titleTag=homePage?'h2':'h1';
  const title=homePage?t.dlTitle:t.downloadCenter;
  const heading='<div class="section-head"><div><'+titleTag+' id="download-heading">'+esc(title)+'</'+titleTag+'><p>'+esc(t.dlIntro)+'</p></div><span class="release">'+esc(t.stable)+' · '+esc(version)+'</span></div>';
  const devicePicker='<div class="device-picker" hidden><div class="device-tabs" role="tablist" aria-label="'+esc(t.dlTitle)+'">'+
    platforms.map(([id,name])=>'<button type="button" role="tab" id="tab-'+id+'" aria-controls="download-'+id+'" data-device="'+id+'">'+esc(name)+'</button>').join('')+
    '</div><select aria-label="'+esc(t.dlTitle)+'">'+platforms.map(([id,name])=>'<option value="'+id+'">'+esc(name)+'</option>').join('')+'</select></div>';
  const senderCards='<div class="sender-library">'+devicePicker+'<div class="platforms">'+cards+'</div></div>';
  const senderSection='<section class="shell downloads">'+heading+(homePage?'':'<h2 id="senders">'+esc(d[0])+'</h2>')+senderCards+picker+
    '<div class="doc-links">'+anchor(homePage?'download.html':'help.html',homePage?t.downloadCenter:t.guide,'class="guide-link"')+'</div></section>';
  if(homePage) return senderSection;
  const receiver=(title,links,description='')=>'<article class="platform"><h3>'+esc(title)+'</h3>'+description+'<div class="files">'+links+'</div></article>';
  return senderSection+'<section class="receiver-downloads shell" id="receivers"><h2>'+esc(d[1])+'</h2><div class="platforms">'+
    receiver('Windows',assetLink('receiverWindows',d[5],true)+assetLink('receiverWindowsZip',d[6],false))+
    receiver('Android TV',assetLink('androidTV',d[7],true))+
    receiver('Linux · x86-64',assetLink('box',d[2],true)+anchor('manual.html',t.nav.manual,'class="file-link"'),'<p>'+esc(d[9])+'</p>')+
    '</div><p class="release-note">'+(assets.standardUpdate?assetLink('standardUpdate',d[3],true):esc(d[3])+' · '+esc(d[4]))+'</p><ul class="tv-status">'+t.tvRows.map(([name,msg])=>'<li><strong>'+esc(name)+'</strong> '+esc(msg)+'</li>').join('')+'</ul></section>';
}

function home(c) {
  const {t,root}=c;
  const facts=t.features.map(([h,p])=>'<div><h2>'+esc(h)+'</h2><p>'+esc(p)+'</p></div>').join('');
  return '<script defer src="'+root+'demo.js"></script><section class="hero"><div class="hero-inner shell"><div class="hero-copy"><h1>'+esc(t.headline[0])+'<br><em>'+esc(t.headline[1])+'</em></h1><p>'+esc(t.intro)+'</p><div class="hero-actions">'+
    anchor('#download-heading',t.get,'class="cta"')+anchor('help.html',t.guide,'class="guide-link"')+
    '</div></div><figure class="cast-demo"><div class="demo-stage"><picture class="hero-photo"><source media="(max-width: 720px)" srcset="'+root+'assets/studio-768.webp"><img src="'+root+'assets/studio-1440.webp" alt="'+esc(t.image)+'" width="1440" height="960" fetchpriority="high"></picture><canvas aria-hidden="true"></canvas></div></figure></div></section>'+
    '<section class="facts shell">'+facts+'</section>'+downloads(c,true)+
    '<div class="shell support-callout" id="how"><h2>'+esc(t.helpTitle)+'</h2>'+anchor('help.html',t.guide,'class="guide-link"')+'</div>';
}
function top(title,description) {
  return '<div class="page-head"><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div>';
}
function readingLayout(t,links,body) {
  return '<div class="reading-layout"><details class="reading-index" open><summary>'+esc(t.contents)+'</summary><nav aria-label="'+esc(t.contents)+'">'+links+'</nav></details><div class="reading-content">'+body+'</div></div>';
}
function document(c) {
  const {t,page,root,lang,privacy,original,version}=c;
  let html='';
  const link = (p,label) => anchor(p,label,'class="text-link"');
  if(page==='help') {
    html=top(t.helpTitle,t.helpIntro)+'<ol class="steps">'+t.steps.map(([h,p])=>'<li><h2>'+esc(h)+'</h2><p>'+esc(p)+'</p></li>').join('')+'</ol>'+
      '<section class="faq" id="faq"><h2>'+esc(t.faq)+'</h2><label class="faq-search" hidden>'+esc(t.searchFAQ)+'<input type="search" autocomplete="off"></label>'+
      t.faqGroups.map((group,i)=>'<section class="faq-group"><h3>'+esc(t.faqCategories[i])+'</h3>'+group.map(([id,q,a])=>
        '<details id="'+id+'"><summary>'+esc(q)+'</summary><p>'+esc(a)+(id==='source'?' '+link('download.html',t.downloadCenter):id==='box'?' '+link('manual.html#update',t.nav.manual):'')+'</p></details>').join('')+'</section>').join('')+
      '<p class="faq-empty" role="status" hidden>'+esc(t.emptyFAQ)+'</p></section><aside class="panel"><h2>'+esc(t.unresolved)+'</h2><p>'+esc(t.helpFeedback)+'</p>'+link(reportIssue,t.issueLink)+' · '+link('mailto:'+email,email)+'</aside>';
  } else if(page==='about') {
    const before050 = version.localeCompare('v0.5.0','en',{numeric:true}) < 0;
    const f=t.aboutFlow;
    html='<div class="about-mark"><img src="'+root+'assets/logo.svg" alt="" width="64" height="64"></div>'+top(t.aboutTitle,t.aboutText)+
      '<section class="flow"><h2>'+esc(f[0])+'</h2><dl>'+[1,3].map(i=>'<div><dt>'+esc(f[i])+'</dt><dd>'+esc(f[i+1])+'</dd></div>').join('')+'</dl><p>'+esc(f[5])+'</p></section>'+'<section class="panel"><h2>'+esc(t.progress)+'</h2><p>'+link('download.html',t.stable+' · '+version)+'</p>'+
      (before050?'<h3>'+esc(t.previewTitle)+'</h3><p>'+esc(t.previewText)+'</p>':'')+'</section>'+
      '<div class="info-row"><span>'+esc(t.record)+'</span><span lang="zh-CN">沪ICP备2021023412号-8A</span></div><div class="doc-links">'+
      ['help','feedback','privacy','legal'].map(p=>link(p==='feedback'?reportIssue:filename(p),p==='feedback'?t.issueLink:t.nav[p])).join('')+'</div>';
  } else if(page==='privacy') {
    const sections=lang==='zh-CN'?policyHtml(original):[...privacy.slice(0,4),t.securePrivacy,t.webPrivacy,...privacy.slice(4)].map(([h,p])=>'<h2>'+esc(h)+'</h2><p>'+esc(p)+'</p>').join('');
    const headings=[];
    const body=sections.replace(/<h2>(.*?)<\/h2>/g,(_,title)=>{
      const id='section-'+(headings.length+1); headings.push('<a href="#'+id+'">'+title+'</a>'); return '<h2 id="'+id+'">'+title+'</h2>';
    });
    html=top(t.nav.privacy,t.privacyDate)+readingLayout(t,headings.join(''),'<article class="prose">'+body+'</article><div class="doc-links">'+
      link('legal.html#encryption',t.regional[0])+link('legal/PRIVACY.html',t.nav.privacy)+link('mailto:'+email,email)+link(issues,'GitHub Issues')+'</div>');
  } else if(page==='manual') {
    const m=t.manual,h=t.hardware;
    const table='<section class="hw-guide" id="hardware"><h2>'+esc(h[0][0])+'</h2><p>'+esc(h[0][1])+'</p><table><thead><tr>'+h[0].slice(2).map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+
      h.slice(1,4).map(([key,min,rec])=>'<tr><th scope="row">'+esc(key)+'</th><td>'+esc(min)+'</td><td>'+esc(rec)+'</td></tr>').join('')+'</tbody></table><h3>'+esc(h[4][0])+'</h3><p>'+esc(h[4][1])+'</p><div class="doc-links">'+link('https://www.intel.com/content/www/us/en/products/sku/197305/intel-celeron-processor-j4125-4m-cache-up-to-2-70-ghz/specifications.html','Intel J4125')+link('https://www.intel.com/content/www/us/en/products/sku/231803/intel-processor-n100-6m-cache-up-to-3-40-ghz/specifications.html','Intel N100')+'</div></section>';
    const ids=['prepare','usb','install','first-cast','update','troubleshooting'];
    html=top(...m[0])+readingLayout(t,m.slice(1).map(([v],i)=>anchor('#'+ids[i],v)).join('')+anchor('#hardware',h[0][0]),'<article class="prose">'+
      m.slice(1).map(([title,body],i)=>'<section id="'+ids[i]+'"><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p>'+(i===1?link('download.html#receivers',t.publicDownloads[2]):i===3?link('download.html#senders',t.publicDownloads[0]):'')+'</section>').join('')+table+'</article>');
  } else if(page==='legal') {
    const files='legal/';
    html='<section class="panel" id="agreement"><h2>'+esc(t.agreement)+'</h2><p>'+esc(t.terms)+'</p><div class="doc-links">'+link(files+'license.zh-CN.html','简体中文')+link(files+'license.en.html','English')+link(files+'FlashCast-LICENSE.html',t.rights)+'</div></section>'+
      '<section class="prose" id="components"><h2>'+esc(t.components)+'</h2><table><thead><tr><th scope="col">'+esc(t.component)+'</th><th scope="col">'+esc(t.license)+'</th></tr></thead><tbody>'+
      components.map(([name,term,file,url])=>'<tr><th scope="row">'+anchor(url,name)+'</th><td>'+anchor(files+file.replace(/\.txt$/,'.html'),term)+'</td></tr>').join('')+'</tbody></table><p>'+esc(t.otherLibs)+'</p>'+
      '<p>'+link(files+'THIRD_PARTY_NOTICES.html',t.notices)+'</p><h3>'+esc(t.ffText)+'</h3><div class="doc-links">'+link('https://github.com/FFmpeg/FFmpeg/archive/refs/tags/n7.1.tar.gz','FFmpeg 7.1')+link(root+'legal/ffmpeg-hevc-low-delay.patch',t.patch)+'</div></section>';
    html+='<section class="prose" id="encryption"><h2>'+esc(t.regional[0])+'</h2><p>'+esc(t.regional[1])+'</p><p>'+esc(t.regional[2])+'</p><dl class="markets">'+t.markets.map(([name,body],i)=>'<div><dt>'+esc(name)+'</dt><dd>'+esc(body)+' '+marketSources[i].map(([label,url])=>anchor(url,label)).join(' · ')+'</dd></div>').join('')+'</dl>'+link('privacy.html',t.nav.privacy)+'</section>';

    html=top(t.legalTitle,t.legalIntro)+readingLayout(t,[anchor('#agreement',t.agreement),anchor('#components',t.components),anchor('#encryption',t.regional[0])].join(''),html);
  }
  return '<div class="shell document">'+html+'</div>';
}

async function writeReaders({output,template,dir,lang,t,baseUrl,original},urls) {
  const dest=join(output,dir,'legal');
  await mkdir(dest,{recursive:true});
  const books=[
    ['license.zh-CN',t.agreement+' · 简体中文','zh-CN'],
    ['license.en',t.agreement+' · English','en'],
    ['FlashCast-LICENSE',t.rights,'en'],['THIRD_PARTY_NOTICES',t.notices,'zh-CN'],
    ['PRIVACY',t.nav.privacy,'zh-CN'],
    ...components.map(([name,term,file])=>[file.replace(/\.txt$/,''),name+' · '+term,'en'])
  ];
  for(const [slug,title,bodyLang] of books) {
    const source=slug==='PRIVACY'?original:await readFile(join(repo,'docs/legal',slug+'.txt'),'utf8');
    const path='legal/'+slug+'.html';
    const root=dir?'../../':'../';
    const canonical=new URL(dir+path,baseUrl).href;
    const alternates=[...editions,['x-default','']].map(([code,folder])=>'<link rel="alternate" hreflang="'+code+'" href="'+esc(new URL(folder+path,baseUrl).href)+'">').join('');
    const blocks=source.trim().split(/\r?\n\s*\n/);
    const clauses=[];
    let heading=title;
    let content;
    if(slug.startsWith('license.')) {
      heading=blocks.shift().trim();
      content=blocks.map(block=>{
        const lines=block.split(/\r?\n/);
        if (!/^\d+\./.test(lines[0])) return '<p>'+esc(block)+'</p>';
        const label=lines.shift(), id='clause-'+(clauses.length+1);
        clauses.push(anchor('#'+id,label));
        return '<section id="'+id+'"><h2>'+esc(label)+'</h2><p>'+esc(lines.join('\n'))+'</p></section>';
      }).join('');
    } else if (slug==='PRIVACY' || slug==='THIRD_PARTY_NOTICES') {
      if (blocks[0].startsWith('# ')) heading=blocks.shift().slice(2);
      content=blocks.map(markdownBlock).join('');
    } else {
      content=blocks.map(b=>'<p>'+esc(b)+'</p>').join('');
    }
    const reading='<div class="license-body" lang="'+bodyLang+'">'+content+'</div>';
    const main='<article class="shell document reader'+(clauses.length?' with-index':'')+'"><div class="reader-back">'+anchor('../legal.html','← '+t.nav.legal)+'</div><div lang="'+bodyLang+'"><h1>'+esc(heading)+'</h1></div>'+(clauses.length?readingLayout(t,clauses.join(''),reading):reading)+'</article>';
    const body=frame({t,root,lang,page:'legal',sectionRoot:'../',localePath:path},main);
    const tokens={LANG:lang,ROOT:root,CANONICAL:esc(canonical),IMAGE:esc(new URL('assets/studio-1440.webp',baseUrl).href),ALTERNATES:alternates,TITLE:esc(heading+' · FlashCast'),DESCRIPTION:esc(title),BODY:body};
    await writeFile(join(dest,slug+'.html'),template.replace(/\{\{(\w+)\}\}/g,(_,k)=>tokens[k]));
    urls.push(canonical);
  }
}

export async function renderSite(output,{version,assets,baseUrl,mirror=false}) {
  const template=await readFile(join(repo,'docs/index.html'),'utf8');
  const original=await readFile(join(repo,'PRIVACY.md'),'utf8');
  await mkdir(output,{recursive:true});
  for(const file of ['assets','legal','style.css','app.js','demo.js','download-routing.mjs','.nojekyll']) await cp(join(repo,'docs',file),join(output,file),{recursive:true});
  await writeFile(join(output,'legal/PRIVACY.txt'),original);
  const urls=[];
  for(const [lang,dir] of editions) {
    const json=async name=>JSON.parse(await readFile(new URL(name+'.json',translations),'utf8'));
    const t=await json(lang), privacy=lang==='zh-CN'?null:await json('privacy-'+lang);
    const root=dir?'../':'./';
    await mkdir(join(output,dir),{recursive:true});
    const legacy = '<!doctype html><html lang="'+lang+'"><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url='+reportIssue+'"><title>'+esc(t.nav.feedback)+'</title><p>'+anchor(reportIssue,t.issueLink)+'</p></html>';
    await writeFile(join(output,dir,'feedback.html'),legacy);
    await writeReaders({output,template,dir,lang,t,baseUrl,original},urls);
    for(const page of pages) {
      const c={t,root,lang,dir,page,version,assets,mirror,privacy,original};
      const canonical=new URL(route(dir,page),baseUrl).href;
      const description=({home:t.intro,manual:t.manual[0][1],help:t.helpIntro,about:t.aboutText,privacy:t.privacyRead,download:t.dlIntro,legal:t.legalIntro})[page];
      const alternates=[...editions,['x-default','']].map(([code,folder])=>
        '<link rel="alternate" hreflang="'+code+'" href="'+esc(new URL(route(folder,page),baseUrl).href)+'">').join('\n  ');
      const tokens={LANG:lang,ROOT:root,CANONICAL:esc(canonical),IMAGE:esc(new URL('assets/studio-1440.webp',baseUrl).href),ALTERNATES:alternates,
        TITLE:esc(page==='home'?'FlashCast · '+t.site:t.nav[page]+' · FlashCast'),DESCRIPTION:esc(description),BODY:frame(c,page==='home'?home(c):page==='download'?downloads(c):document(c))};
      await writeFile(join(output,dir,filename(page)),template.replace(/\{\{(\w+)\}\}/g,(_,key)=>tokens[key]));
      urls.push(canonical);
    }
  }
  await writeFile(join(output,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+esc(u)+'</loc></url>').join('')+'</urlset>\n');
  await writeFile(join(output,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+new URL('sitemap.xml',baseUrl)+'\n');
}
