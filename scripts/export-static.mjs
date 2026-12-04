import {readFile,writeFile,mkdir,copyFile,stat} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const [packagesArg,outArg,version='0.4.5']=process.argv.slice(2);
if(!packagesArg||!outArg||!/^\d+\.\d+\.\d+$/.test(version))throw new Error('Usage: node export-static.mjs PACKAGES SITE VERSION');
const packages=resolve(packagesArg),out=resolve(outArg),root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const domain='https://flashcast.by-wave.cn';
const downloads={
 android:[`FlashCast-${version}-android.apk`,'下载 Android APK'],
 windows:[`FlashCast-Setup-${version}-windows-x64.exe`,'下载 Windows 版'],
 windowsZip:[`FlashCast-${version}-windows-x64.zip`,'免安装版 ↗'],
 macArm:[`FlashCast-${version}-macos-arm64.dmg`,'下载 Apple 芯片版'],
 macIntel:[`FlashCast-${version}-macos-x86_64.dmg`,'Intel 芯片版 ↗'],
 linuxDeb:[`flashcast_${version}_amd64.deb`,'下载 DEB ↗'],
 linuxTar:[`flashcast-${version}-linux-amd64.tar.gz`,'下载 TAR.GZ ↗'],
};
// Require the checked installer set; never silently link to missing files.
const manifest=[];
for(const [key,[name,label]]of Object.entries(downloads)){
 const file=join(packages,name);
 let data;
 try { data=await readFile(file); }
 catch (err) {
   if (key==='android' && err.code==='ENOENT') continue;
   throw err;
 }
 if(!data.length)throw new Error(`Empty installer: ${name}`);
 manifest.push({key,name,label,size:data.length,sha256:createHash('sha256').update(data).digest('hex')});
}
await mkdir(join(out,'downloads'),{recursive:true});await mkdir(join(out,'assets'),{recursive:true});
await copyFile(join(root,'docs/style.css'),join(out,'style.css'));
await copyFile(join(root,'docs/assets/logo.svg'),join(out,'assets/logo.svg'));
let html=await readFile(join(root,'docs/index.html'),'utf8');
html=html.replace('</head>',`<link rel="canonical" href="${domain}/"></head>`)
 .replace('自动获取最新正式版。','提供手机和电脑的发送端安装包。')
 .replace('正在获取最新正式版…',`版本 v${version}`)
 .replace(/<div class="download-error" id="download-error"[\s\S]*?<\/div>/,'')
 .replace(/<noscript>[\s\S]*?<\/noscript>/,'')
 .replace('<script type="module" src="app.js"></script>','')
 .replace('https://github.com/wuha-like-sleep/flashcast-download/blob/main/PRIVACY.md','privacy.html')
 .replace('<a href="privacy.html"','<a href="about.html">关于闪投</a><a href="privacy.html"');
for(const item of manifest){
 const re=new RegExp(`<a ([^>]*data-asset="${item.key}"[^>]*)>[\\s\\S]*?<\\/a>`);
 html=html.replace(re,(_,attrs)=>`<a ${attrs.replace('aria-disabled="true"','')} href="downloads/${item.name}" download>${item.label}${attrs.includes('class="button')?' ↓':''}</a>`);
 html=html.replace(new RegExp(`(<small data-meta="${item.key}">)[^<]*(</small>)`),`$1v${version} · ${(item.size/1048576).toFixed(1)} MB$2`);
 await copyFile(join(packages,item.name),join(out,'downloads',item.name));
}
if (!manifest.some(x=>x.key==='android')) {
 html=html.replace(/(<a [^>]*data-asset="android"[^>]*>)[^<]*(<\/a>)/,'$1Android 正式签名待完成$2')
          .replace(/(<small data-meta="android">)[^<]*(<\/small>)/,'$1本版本 APK 尚未开放下载$2');
}
await writeFile(join(out,'index.html'),html);
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const inline=s=>escape(s).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g,'<a href="$2">$1</a>');
function markdown(text){let list=false;let parts=[];for(const line of text.split('\n')){if(line.startsWith('- ')){if(!list){parts.push('<ul>');list=true;}parts.push('<li>'+inline(line.slice(2))+'</li>');continue;}if(list){parts.push('</ul>');list=false;}if(!line.trim())continue;const h=line.match(/^(#{1,3}) (.*)$/);if(h)parts.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`);else if(line==='---')parts.push('<hr>');else parts.push('<p>'+inline(line)+'</p>');}if(list)parts.push('</ul>');return parts.join('\n');}
function page(title,path,body){return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · FlashCast 闪投</title><link rel="canonical" href="${domain}/${path}"><link rel="icon" href="assets/logo.svg" type="image/svg+xml"><link rel="stylesheet" href="style.css"><style>.document{max-width:820px;padding:44px 24px 72px}.document h1{font-size:38px;line-height:1.3;margin-bottom:24px}.document h2{font-size:23px;margin:32px 0 12px}.document p,.document li{font-size:16px;line-height:1.9;color:#44506a}.document ul{padding-left:24px}.document a{color:#345ce5}.document hr{border:0;border-top:1px solid #dde3ee;margin:30px 0}</style></head><body><header class="shell"><a class="brand" href="./"><img src="assets/logo.svg" width="32" height="32" alt=""><span>FlashCast <small>闪投</small></span></a><a class="nav-link" href="./">返回下载</a></header><main class="shell document">${body}</main><footer class="shell"><span>FlashCast 闪投</span><div><a href="about.html">关于闪投</a><a href="privacy.html">隐私政策</a><a href="mailto:info@by-wave.com">联系支持 ↗</a></div></footer></body></html>`;}
await writeFile(join(out,'privacy.html'),page('隐私政策','privacy.html',markdown(await readFile(join(root,'PRIVACY.md'),'utf8'))));
await writeFile(join(out,'about.html'),page('关于闪投','about.html',`<h1>把手机与电脑的画面带到大屏</h1><p>闪投（FlashCast）是一款屏幕共享工具，适用于会议演示、课堂展示和日常大屏分享。发送端运行在手机或电脑上，接收端运行在兼容的电视、电脑或投屏设备上。</p><h2>主要功能</h2><ul><li>分享屏幕画面；支持的系统可同时分享声音。</li><li>选择接收端并输入屏幕上的投屏码，通过加密连接开始共享。</li><li>按设备性能和网络条件调整画质，支持最高 4K；实际效果取决于原始画面和接收端能力。</li><li>无需注册账号，可随时停止投屏。</li></ul><h2>连接与权限</h2><p>使用前请确保发送设备可以访问接收设备。校园网、企业网可能需要管理员允许设备之间通信。开始共享时需要授权屏幕录制；声音共享及本地网络权限按系统提示开启。</p><h2>支持的平台</h2><p>iPhone、iPad、Android 手机、Windows、macOS 和 Linux。iOS 版本与兼容性以 App Store 为准。</p><h2>隐私与支持</h2><p>投屏内容直接传送给所选接收端。版本检查的网络行为请阅读<a href="privacy.html">隐私政策</a>。如需帮助，请联系 <a href="mailto:info@by-wave.com">info@by-wave.com</a>。</p><p><a href="./">选择设备并下载安装</a></p>`));
await writeFile(join(out,'downloads/SHA256SUMS.txt'),manifest.map(x=>`${x.sha256}  ${x.name}`).join('\n')+'\n');
await writeFile(join(out,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${domain}/sitemap.xml\n`);
await writeFile(join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/','/about.html','/privacy.html'].map(p=>`<url><loc>${domain}${p}</loc></url>`).join('')}</urlset>`);
console.log(`Static export: ${out}; ${manifest.length} local sender downloads; no runtime API or JavaScript required.`);
