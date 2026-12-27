import fs from 'node:fs/promises';
import path from 'node:path';
import { Page, origin, base } from './browser.mjs';
const root = path.resolve('out'), output = path.resolve('docs/g22/05-cierre/evidencias');
const files = [];
async function scan(dir) { for (const e of await fs.readdir(dir, { withFileTypes:true })) { if (['_next','images'].includes(e.name)) continue; const p=path.join(dir,e.name); if(e.isDirectory()) await scan(p); else if(e.name.endsWith('.html')) files.push(p); } }
await scan(root);
const p = await new Page().init(), pages = [];
try {
  for (const file of files) {
    const html=await fs.readFile(file,'utf8'); let route='/'+path.relative(root,file).replaceAll(path.sep,'/').replace(/\.html$/,'').replace(/\/index$/,''); if(route==='/index')route='/';
    const parsed=await p.eval(`(()=>{const d=new DOMParser().parseFromString(${JSON.stringify(html)},'text/html'),m=d.querySelector('main')??d.body;return {title:d.title,description:d.querySelector('meta[name="description"]')?.content??'',canonical:d.querySelector('link[rel="canonical"]')?.getAttribute('href')??'',robots:d.querySelector('meta[name="robots"]')?.content??'',og:Object.fromEntries([...d.querySelectorAll('meta[property^="og:"]')].map(e=>[e.getAttribute('property'),e.content])),h1:[...m.querySelectorAll('h1')].map(e=>e.textContent.trim()),headings:[...m.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(e=>({level:+e.tagName.slice(1),text:e.textContent.trim()})),allHeadings:[...d.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(e=>({level:+e.tagName.slice(1),text:e.textContent.trim()})),text:m.textContent.trim(),links:[...d.querySelectorAll('a[href]')].map(e=>({href:e.getAttribute('href'),text:e.textContent.trim(),label:e.getAttribute('aria-label')})),assets:[...d.querySelectorAll('img[src],script[src],link[rel="stylesheet"]')].map(e=>e.getAttribute('src')??e.getAttribute('href')),images:[...m.querySelectorAll('img')].map(e=>({src:e.getAttribute('src'),alt:e.getAttribute('alt'),loading:e.getAttribute('loading'),sizes:e.getAttribute('sizes'),width:e.getAttribute('width'),height:e.getAttribute('height')})),ids:[...d.querySelectorAll('[id]')].map(e=>e.id),jsonLd:[...d.querySelectorAll('script[type="application/ld+json"]')].map(e=>{try{return JSON.parse(e.textContent)}catch{return {error:'JSON inválido'}}})}})()`);
    parsed.text=parsed.text.replace(/\s+/g,' '); parsed.markers={lorem:/lorem ipsum/i.test(parsed.text),pending:/pendiente|por confirmar|a confirmar/i.test(parsed.text),placeholder:/\[\s*IMG\s*\]|ficha en desarrollo/i.test(parsed.text)};
    const response=await fetch(origin+base+route,{method:'HEAD'});
    pages.push({route,file:path.relative(process.cwd(),file).replaceAll(path.sep,'/'),status:response.status,bytes:Buffer.byteLength(html),...parsed});
  }
} finally { await p.close(); }
const byRoute=new Map(pages.map(p=>[p.route.replace(/\/$/,'')||'/',p]));
const links=[],missingAssets=[],badAnchors=[];
for(const page of pages){
 for(const link of page.links){const url=new URL(link.href,'https://f3l1p3-f4.github.io'+base+page.route);if(url.origin!=='https://f3l1p3-f4.github.io'||!url.pathname.startsWith(base))continue;const route=decodeURIComponent(url.pathname.slice(base.length)).replace(/\/$/,'')||'/';const target=byRoute.get(route);if(!target)links.push({from:page.route,...link,target:route});else if(url.hash&&!url.hash.includes('configuracion=')&&!target.ids.includes(decodeURIComponent(url.hash.slice(1))))badAnchors.push({from:page.route,...link,target:route});}
 for(const src of page.assets){const url=new URL(src,'https://f3l1p3-f4.github.io'+base+page.route);if(url.origin!=='https://f3l1p3-f4.github.io'||!url.pathname.startsWith(base))continue;const resource=path.join(root,decodeURIComponent(url.pathname.slice(base.length)));try{await fs.access(resource)}catch{missingAssets.push({from:page.route,src})}}
}
const sitemap=await fs.readFile(path.join(root,'sitemap.xml'),'utf8');const sitemapUrls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const duplicates=field=>Object.values(Object.groupBy(pages.filter(p=>!['/404','/404/index','/_not-found'].includes(p.route)),p=>p[field])).filter(a=>a.length>1).map(a=>({value:a[0][field],routes:a.map(p=>p.route)}));
const summary={at:new Date().toISOString(),htmlFiles:pages.length,contentPages:pages.filter(p=>!['/404','/404/index','/_not-found'].includes(p.route)).length,sitemapUrls,robotsExists:await fs.access(path.join(root,'robots.txt')).then(()=>true,()=>false),duplicateTitles:duplicates('title'),duplicateDescriptions:duplicates('description'),missingH1:pages.filter(p=>p.h1.length!==1).map(p=>({route:p.route,h1:p.h1})),missingCanonical:pages.filter(p=>!p.canonical).map(p=>p.route),brokenLinks:links,badAnchors,missingAssets,noindex:pages.filter(p=>p.robots.includes('noindex')).map(p=>p.route),lorem:pages.filter(p=>p.markers.lorem).map(p=>p.route),pending:pages.filter(p=>p.markers.pending).map(p=>p.route)};
await fs.writeFile(path.join(output,'inventario-paginas.json'),JSON.stringify({summary,pages},null,2)+'\n');
console.log(JSON.stringify({...summary,pending:summary.pending.length,sitemapUrls:sitemapUrls.length}));
