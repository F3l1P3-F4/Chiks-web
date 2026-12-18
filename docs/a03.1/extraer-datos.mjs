// Lee únicamente los módulos actuales de datos necesarios para esta auditoría.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import ts from 'typescript';
const cache=new Map();
function load(file){
  const absolute=path.resolve(file);
  if(cache.has(absolute))return cache.get(absolute).exports;
  if(/\.(webp|png|jpe?g)$/.test(absolute))return {src:'/'+absolute.replaceAll('\\','/').split('/public/')[1]};
  const loadedModule={exports:{}};cache.set(absolute,loadedModule);
  const input=fs.readFileSync(absolute,'utf8');
  const {outputText}=ts.transpileModule(input,{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}});
  const requireLocal=(name)=>{
    let target=name.startsWith('@/')?path.resolve('src',name.slice(2)):path.resolve(path.dirname(absolute),name);
    if(!path.extname(target))target+='.ts';
    return load(target);
  };
  vm.runInThisContext('(function(require,module,exports){'+outputText+'\n})',{filename:absolute})(requireLocal,loadedModule,loadedModule.exports);
  return loadedModule.exports;
}
const {catalogEntries,catalogEntryHref}=load('src/data/catalogEntries.ts');
const {indumentariaGroups,indumentariaGroupHref}=load('src/data/indumentariaGroups.ts');
const {catalogFamilyDescriptions}=load('src/data/catalogNavigation.ts');
const groups=Object.entries(indumentariaGroups).map(([slug,x])=>({slug,title:x.title,description:x.description,href:indumentariaGroupHref(slug),photo:x.photo?.src.src??null,products:x.products.map(p=>p.href)}));
const ids=['remeras-personalizadas','camperas','conjuntos-deportivos','buzos-y-hoodies'];
const products=ids.map(slug=>({...catalogEntries[slug],slug,href:catalogEntryHref(slug),guide:'/images/catalogo/guias/'+slug+'.webp'}));
fs.mkdirSync('docs/a03.1',{recursive:true});
fs.writeFileSync('docs/a03.1/datos.json',JSON.stringify({description:catalogFamilyDescriptions.indumentaria,groups,products},null,2)+'\n');
const hashes={};for(const root of ['src','public/images']){function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=d+'/'+e.name;if(e.isDirectory())walk(p);else hashes[p]=crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');}}walk(root);}
hashes['AGENTS.md']=crypto.createHash('sha256').update(fs.readFileSync('AGENTS.md')).digest('hex');
fs.writeFileSync('docs/a03.1/estado-inicial.json',JSON.stringify(hashes,null,2)+'\n');
console.log(JSON.stringify({groups:groups.map(x=>({name:x.title,products:x.products.length,href:x.href})),products:products.map(x=>({name:x.title,category:x.categorySlug,href:x.href}))}));
