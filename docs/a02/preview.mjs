// Comparador local aislado. No modifica archivos de src/ ni agrega rutas a Next.
import fs from 'node:fs/promises';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url);
const ts=require('typescript');
const dir=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(dir,'../..');
const origin=process.env.A02_SITE_URL??'http://localhost:3000';
if(!['localhost','127.0.0.1'].includes(new URL(origin).hostname))throw Error('Usá un servidor local para las fichas reales.');
const cache=new Map();
function load(filename){
 const file=path.resolve(filename);if(cache.has(file))return cache.get(file).exports;
 if(/\.(webp|png|jpg)$/.test(file))return {src:'../../'+path.relative(root,file).replaceAll('\\','/')};
 if(!file.startsWith(path.join(root,'src','data')+path.sep)||!file.endsWith('.ts'))throw Error('Importación fuera de los datos del catálogo: '+file);
 const module={exports:{}};cache.set(file,module);
 const code=ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 function localRequire(id){const target=id.startsWith('@/')?path.join(root,'src',id.slice(2)):path.resolve(path.dirname(file),id);return load(existsSync(target)?target:target+'.ts');}
 new Function('require','module','exports',code)(localRequire,module,module.exports);return module.exports;
}
const {catalogEntries,catalogEntryHref,catalogProductSlugs}=load(path.join(root,'src/data/catalogEntries.ts'));
const {catalogFamilies,catalogHighlights}=load(path.join(root,'src/data/catalogNavigation.ts'));
const {indumentariaGroups,indumentariaGroupHref}=load(path.join(root,'src/data/indumentariaGroups.ts'));
const {visualAssets}=load(path.join(root,'src/data/visualAssets.ts'));
const snapshot={generatedAt:new Date().toISOString(),origin,logo:visualAssets.logo.src,
 products:catalogProductSlugs.map(id=>({id,...catalogEntries[id],href:catalogEntryHref(id)})),
 families:catalogFamilies,highlights:catalogHighlights,
 groups:Object.entries(indumentariaGroups).map(([id,item])=>({id,...item,href:indumentariaGroupHref(id)})),
};
await fs.writeFile(path.join(dir,'datos.js'),'// Instantánea de los datos existentes; no es una fuente de contenido de producción.\nwindow.CATALOG_REVIEW='+JSON.stringify(snapshot,null,2)+';\n');
if(process.argv.includes('--datos')){console.log(JSON.stringify({products:snapshot.products.length,photos:snapshot.products.filter(p=>p.photo).length,families:snapshot.families.map(f=>({...f,count:snapshot.products.filter(p=>p.categorySlug===f.slug).length})),groups:snapshot.groups.map(g=>({id:g.id,products:g.products.length}))}));process.exit(0);}
let font;
try{
 const html=await(await fetch(origin)).text();
 for(const match of html.matchAll(/<link[^>]+href="([^"]+\.css[^" ]*)"[^>]*>/g)){
  const css=await(await fetch(new URL(match[1].replaceAll('&amp;','&'),origin))).text();
  const urls=[...css.matchAll(/url\(["']?([^\s)'";]+\.woff2)["']?\)/g)];
  if(urls.length){font=Buffer.from(await(await fetch(new URL(urls.at(-1)[1],origin))).arrayBuffer());break;}
 }
}catch{console.warn('Inter no disponible: el prototipo usará el fallback sans serif.');}
snapshot.fontAvailable=Boolean(font);
await fs.writeFile(path.join(dir,'datos.js'),'// Instantánea de revisión, independiente de producción.\nwindow.CATALOG_REVIEW='+JSON.stringify(snapshot,null,2)+';\n');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.md':'text/plain; charset=utf-8','.json':'application/json'};
const server=http.createServer(async(req,res)=>{
 try{
  const route=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(route==='/inter.woff2'){if(!font){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'font/woff2'}).end(font);return;}
  const asset=route.startsWith('/public/');const base=asset?path.join(root,'public'):dir;
  const file=path.resolve(base,'.'+(asset?route.slice('/public'.length):route==='/'?'/index.html':route));
  if(file!==base&&!file.startsWith(base+path.sep)){res.writeHead(403).end();return;}
  const content=await fs.readFile(file);
  if(!res.destroyed)res.writeHead(200,{'Content-Type':mime[path.extname(file)]??'application/octet-stream','Cache-Control':'no-store'}).end(content);
 }catch(error){console.warn('Recurso de comparación no disponible:',req.url,error.code??error.message);if(!res.headersSent)res.writeHead(404).end('Recurso no disponible');else res.destroy();}
});
server.listen(3213,'127.0.0.1',()=>console.log('Comparación A02.1: http://localhost:3213/ · Ctrl+C detiene este servidor local.'));
process.on('SIGINT',()=>server.close(()=>process.exit(0)));
