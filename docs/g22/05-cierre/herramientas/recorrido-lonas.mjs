// Primeros cinco recorridos existentes de F04, adaptados sólo a los controles actuales.
import fs from 'node:fs/promises';
let source=await fs.readFile('scripts/test-f04-integration.mjs','utf8');
source=source.slice(0,source.indexOf(" await record('Mensaje único real de prueba"));
const start=source.indexOf('if(production){const root='),end=source.indexOf('\nclass Page',start);source=source.slice(0,start)+source.slice(end);
source=source.replace("path.resolve('docs/f04-final')","path.resolve('docs/g22/05-cierre/recorrido-lonas')").replaceAll('li[data-selection-key','[data-selection-key');
source=source.replace("async function edit(page,id){", "async function edit(page,id){await page.eval(`document.querySelector('[data-selection-value=\"${id}\"]')?.click()`);");
source=source.replace("if(dimensions){const found", "if(dimensions){await page.click('#'+p(id)+'-measure-known');const found");
source=source.replace("await page.fill('#'+p(id)+'-unit',dimensions.unit);", "if(await page.eval(`!!document.getElementById('${p(id)}-unit')`))await page.fill('#'+p(id)+'-unit',dimensions.unit);");
source=source.replace("async function throughCatalog(page,route){", "async function throughCatalog(page,route){");
source=source.replace("await page.eval(`(()=>{const e=document.querySelector('main a", "if(route.endsWith('/lonas')){await page.click('[data-category=\"grafica\"]');await page.wait(\"document.querySelector('[data-active-category]').dataset.activeCategory==='grafica'\");}await page.eval(`(()=>{const e=document.querySelector('main a");
source=source.replace("const label=[...document.querySelectorAll('label')].find(e=>e.textContent.trim()==='Terminación');label.querySelector('input').click();", "document.getElementById('guiada-lonas-ficha-preference-finish-asesoramiento').click();");
if(process.argv.includes('--solo-lonas')){const first=source.indexOf(" await record('Remeras:"),last=source.indexOf(" await record('Lonas:");source=(source.slice(0,first)+" await a.goto('/mi-consulta');\n"+source.slice(last)).replace('items.length===4','items.length===2');}
source=source.replace(/await a\.shot\([^;]+;/g,'');
source+='\n}finally{await a.close();await b.close();}\n';
try{await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));}catch(error){console.error(error.message.slice(0,1500));process.exitCode=1;}
