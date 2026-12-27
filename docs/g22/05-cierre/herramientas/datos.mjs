import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const root=process.cwd(),cache=new Map();
function load(file){
 const p=path.resolve(file);if(cache.has(p))return cache.get(p).exports;
 if(/\.(webp|png|jpe?g|svg)$/i.test(p))return{src:'/'+path.relative(path.join(root,'public'),p).replaceAll(path.sep,'/')};
 if(!p.startsWith(path.join(root,'src')+path.sep)||!p.endsWith('.ts'))throw Error('Módulo fuera de datos/lib: '+p);
 const item={exports:{}};cache.set(p,item);
 const code=ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 const requireLocal=id=>{const candidate=id.startsWith('@/')?path.join(root,'src',id.slice(2)):path.resolve(path.dirname(p),id);return load(fs.existsSync(candidate)?candidate:candidate+'.ts')};
 new Function('require','module','exports',code)(requireLocal,item,item.exports);return item.exports;
}
const catalog=load(path.join(root,'src/data/catalogEntries.ts'));
export const products=catalog.catalogProductSlugs.map(slug=>({slug,path:catalog.catalogEntryHref(slug),...catalog.catalogEntries[slug]}));
export const profiles=load(path.join(root,'src/data/solutionDiscovery.ts')).getSolutionDiscovery();
const fields=['materials','variants','sizes','customization','minQuantity'];
fs.writeFileSync('docs/g22/05-cierre/evidencias/datos-comerciales.json',JSON.stringify({products:products.map(p=>({slug:p.slug,path:p.path,title:p.title,category:p.category,description:p.description,applications:p.applications,hasPhoto:!!p.photo,additionalPhotos:p.additionalPhotos?.length??0,pendingFields:fields.filter(f=>!p[f]?.length),unansweredFaqs:p.faqs?.filter(f=>!f.answer).map(f=>f.question)??[]})),profiles:profiles.map(p=>({slug:p.slug,title:p.title,products:p.products.map(x=>({id:x.id,href:x.href}))}))},null,2)+'\n');
