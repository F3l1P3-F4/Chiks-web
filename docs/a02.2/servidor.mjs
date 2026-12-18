// Prototipo A02.2: solo loopback, sin rutas Next ni escrituras en el catálogo.
import fs from 'node:fs/promises';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const ts=require('typescript');
const directory=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(directory,'../..');
const siteOrigin=process.env.A022_SITE_URL??'http://localhost:3000';
const basePath=process.env.A022_BASE_PATH??'';
if(!['localhost','127.0.0.1'].includes(new URL(siteOrigin).hostname)||!/^$|^\/[\w-]+(?:\/[\w-]+)*$/.test(basePath))throw Error('Configurá un origen local y un basePath válido.');
const cache=new Map();
function readData(filename){
 const file=path.resolve(filename);if(cache.has(file))return cache.get(file).exports;
 if(/\.(webp|png|jpg)$/.test(file))return{src:'../../'+path.relative(root,file).replaceAll('\\','/')};
 if(!file.startsWith(path.join(root,'src/data')+path.sep)||!file.endsWith('.ts'))throw Error('Solo se cargan los módulos de datos locales.');
 const context={exports:{}};cache.set(file,context);
 const code=ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 new Function('require','module','exports',code)((id)=>{const target=id.startsWith('@/')?path.join(root,'src',id.slice(2)):path.resolve(path.dirname(file),id);return readData(existsSync(target)?target:target+'.ts');},context,context.exports);
 return context.exports;
}
const {catalogEntries,catalogEntryHref,catalogProductSlugs}=readData(path.join(root,'src/data/catalogEntries.ts'));
const {catalogFamilies,catalogFamilyDescriptions}=readData(path.join(root,'src/data/catalogNavigation.ts'));
const {indumentariaGroups,indumentariaGroupHref}=readData(path.join(root,'src/data/indumentariaGroups.ts'));
const {visualAssets}=readData(path.join(root,'src/data/visualAssets.ts'));
const covers={
 indumentaria:[{src:visualAssets.corporativa.src,position:'80% 50%',alt:'Detalle de una remera con estampados corporativos'},{src:visualAssets.deportiva.src,position:'55% 38%',alt:'Remera personalizada para un club'}],
 merchandising:[{src:visualAssets.merchandising.src,position:'54% 28%',alt:'Taza y cintas personalizadas'},{src:visualAssets.gorras.src,position:'50% 52%',alt:'Gorras personalizadas'}],
 grafica:[{src:visualAssets.stand.src,position:'80% 56%',alt:'Paneles gráficos de un stand'},{src:visualAssets.vidriera.src,position:'34% 25%',alt:'Gráfica aplicada a una vidriera'}],
};
const categories=catalogFamilies.map(category=>{
 const page=readFileSync(path.join(root,'src/app/productos',category.slug,'page.tsx'),'utf8');
 const description=catalogFamilyDescriptions?.[category.slug]??page.match(/<CatalogIntro\b[^>]*>([\s\S]*?)<\/CatalogIntro>/)?.[1].replace(/\s+/g,' ').trim()??'';
 const order=[...page.matchAll(/catalogEntries\[['"]([^'"]+)['"]\]/g)].map(m=>m[1]);
 const ids=catalogProductSlugs.filter(id=>catalogEntries[id].categorySlug===category.slug);
 const ordered=[...new Set([...order.filter(id=>ids.includes(id)),...ids])];
 return{...category,description,photos:covers[category.slug],products:ordered.map(id=>({id,...catalogEntries[id],href:catalogEntryHref(id)}))};
});
const data={siteOrigin,basePath,logo:visualAssets.logo.src,categories,groups:Object.entries(indumentariaGroups).map(([id,g])=>({id,...g,href:indumentariaGroupHref(id)}))};
if(categories.reduce((count,c)=>count+c.products.length,0)!==23)throw Error('Revisá el inventario antes de continuar.');
const bytes=Buffer.from('/* Generado desde los datos vigentes, sin asociaciones nuevas. */\nwindow.MOSAIC_CATALOG='+JSON.stringify(data,null,2)+';\n');
await fs.writeFile(path.join(directory,'datos.js'),bytes);
if(process.argv.includes('--datos')){console.log(categories.map(c=>`${c.title}: ${c.products.length}`).join(' · '));process.exit(0);}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.md':'text/plain; charset=utf-8','.json':'application/json'};
const server=http.createServer(async(req,res)=>{
 try{
  const route=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const publicAsset=route.startsWith('/public/');
  const base=publicAsset?path.join(root,'public'):directory;
  const file=path.resolve(base,'.'+(publicAsset?route.slice('/public'.length):route==='/'?'/index.html':route));
  if(file!==base&&!file.startsWith(base+path.sep)){res.writeHead(403).end();return;}
  const content=await fs.readFile(file);if(!res.destroyed)res.writeHead(200,{'Content-Type':mime[path.extname(file)]??'application/octet-stream','Cache-Control':'no-store'}).end(content);
 }catch{if(!res.headersSent)res.writeHead(404).end('Recurso no disponible');else res.destroy();}
});
server.listen(3214,'127.0.0.1',()=>console.log('A02.2: http://localhost:3214/ · Ctrl+C para detener el prototipo local.'));
process.on('SIGINT',()=>server.close(()=>process.exit(0)));
