// Auditoría dirigida y capturas del comparador. Reutiliza el cliente CDP existente.
import fs from 'node:fs/promises';
const source=await fs.readFile(new URL('../../scripts/test-f04-integration.mjs',import.meta.url),'utf8');
const prefix=source.slice(0,source.indexOf('const a=await new Page().init()')).replace("path.resolve('docs/f04-final')","path.resolve('docs/a02')");
async function verify(){
 const a=await new Page().init();const report={actual:[],proposals:[],checks:[],routes:[],errors:[]};
 const onlyProposals=process.argv.includes('--propuestas');
 const routes=['/productos','/productos/indumentaria','/productos/merchandising','/productos/grafica',...['egresados','deportiva','empresarial','bandas','personalizada'].map(s=>'/productos/ficha/'+s)];
 async function shot(name){const pic=await a.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(path.join(dir,'capturas',name+'.png'),Buffer.from(pic.data,'base64'));}
 async function images(){await a.eval("document.querySelectorAll('main img').forEach(i=>i.loading='eager');Promise.race([Promise.all([...document.querySelectorAll('main img')].map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,4000))]).then(()=>true)");}
 async function proposal(option,width){await a.send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await a.send('Page.navigate',{url:'http://localhost:3213/#'+option});await a.wait(`document.querySelector('main')?.dataset.proposal==='${option}'`);await a.eval('document.fonts.ready.then(()=>true)');await images();await a.eval('document.activeElement?.blur();scrollTo(0,0);true');}
 try{
  if(!onlyProposals){
   for(const route of routes)for(const width of[390,1440]){
    await a.goto(route,width);await images();
    const result=await a.eval(`(()=>{
     const cards=[...document.querySelectorAll('main .internal-surface')].filter(c=>c.querySelector('a')&&c.querySelector('img,[data-image-placeholder]'));
     const first=cards[0];const photo=document.querySelector('main .internal-surface img');
     const sample=cards.map(c=>{const r=c.getBoundingClientRect(),img=c.querySelector('img'),link=c.querySelector('a');const ir=img?.getBoundingClientRect();return{title:c.querySelector('h3,h4')?.textContent.trim(),y:r.y+scrollY,width:r.width,height:r.height,hasPhoto:!!img,imageClickable:!!img?.closest('a'),linkHeight:link?.getBoundingClientRect().height,photo:img?{width:ir.width,height:ir.height,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,fit:getComputedStyle(img).objectFit}:null}});
     const nav=[...document.querySelectorAll('main nav a')].map(e=>({text:e.textContent.trim(),height:e.getBoundingClientRect().height,href:e.getAttribute('href')}));
     return{route:location.pathname,width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,documentHeight:document.documentElement.scrollHeight,mainY:document.querySelector('main').getBoundingClientRect().y+scrollY,firstCardY:first?.getBoundingClientRect().y+scrollY,firstPhotoY:photo?.getBoundingClientRect().y+scrollY,directoryY:document.getElementById('todos-los-productos')?.getBoundingClientRect().y+scrollY,placeholders:document.querySelectorAll('main [data-image-placeholder]').length,cards:sample,nav,links:[...document.querySelectorAll('main a')].map(a=>a.getAttribute('href')),headings:[...document.querySelectorAll('main h1,main h2,main h3,main h4')].map(h=>({level:h.tagName,text:h.textContent.trim()})),mainText:document.querySelector('main').innerText};
    })()`);
    report.actual.push(result);
    if(routes.indexOf(route)<4||(width===390&&['/productos/ficha/bandas','/productos/ficha/egresados'].includes(route)))await shot('actual-'+route.split('/').at(-1)+'-'+width);
   }
   await a.goto('/productos',390);
   report.checks.push({name:'Foco del enlace Ver ficha actual',...await a.eval("(()=>{const a=document.querySelector('main .internal-surface a');a.focus();return{outline:getComputedStyle(a).outlineStyle,offset:getComputedStyle(a).outlineOffset,height:a.getBoundingClientRect().height}})()")});
   const snapshot=await fs.readFile(path.join(dir,'datos.js'),'utf8');const data=JSON.parse(snapshot.slice(snapshot.indexOf('=')+1).replace(/;\s*$/,''));
   const hrefs=new Set(['/productos','/contacto',...data.products.map(p=>p.href),...data.groups.map(g=>g.href),...data.families.map(f=>'/productos/'+f.slug)]);
   for(const href of hrefs){try{const response=await fetch(origin+href,{signal:AbortSignal.timeout(20000)});report.routes.push({href,status:response.status});}catch(e){report.routes.push({href,error:e.message});}}
   await fs.writeFile(path.join(dir,'auditoria-actual.json'),JSON.stringify(report,null,2)+'\n');
  }
  for(const option of['a','b','c'])for(const width of[390,768,1440]){
   await proposal(option,width);
   const measure=await a.eval("(()=>{const cards=[...document.querySelectorAll('[data-product]')];const photo=document.querySelector('main img');return{option:document.querySelector('main').dataset.proposal,mainY:document.querySelector('main').getBoundingClientRect().y+scrollY,width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,firstCardY:cards[0]?.getBoundingClientRect().y+scrollY,firstPhotoY:photo?.getBoundingClientRect().y+scrollY,cards:cards.length,uniqueProducts:new Set(cards.map(c=>c.dataset.product)).size,cardLinks:cards.map(c=>c.querySelectorAll('a').length),brokenImages:[...document.querySelectorAll('main img')].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src),fonts:[...document.fonts].map(f=>({family:f.family,status:f.status})),linkTargets:[...document.querySelectorAll('main a')].map(a=>a.getAttribute('href'))}})()");
   assert(!measure.overflow);assert.equal(measure.brokenImages.length,0,JSON.stringify(measure.brokenImages));assert(measure.cardLinks.every(n=>n===1));assert.equal(measure.uniqueProducts,option==='a'?9:23);
   report.proposals.push(measure);if(width!==768)await shot('propuesta-'+option+'-'+width);
  }
  await proposal('b',390);await a.click('a[href="#grupo-grafica"]');await a.send('Page.reload');await a.wait("document.querySelector('main')?.dataset.proposal==='b'&&!!document.getElementById('grupo-grafica')");report.checks.push({name:'B: salto a productos y recarga conservan la propuesta',result:'correcto'});
  await proposal('c',390);
  const counts={todos:23,indumentaria:3,merchandising:11,grafica:9};for(const [filter,count]of Object.entries(counts)){await a.click(`[data-filter="${filter}"]`);assert.equal(await a.eval("document.querySelectorAll('[data-product]:not([hidden])').length"),count);}
  await a.eval("document.querySelector('[data-filter=indumentaria]').focus();true");await a.key('Enter',13);assert.equal(await a.eval('document.activeElement.dataset.filter'),'indumentaria');assert(await a.eval("getComputedStyle(document.activeElement).outlineStyle!=='none'"));assert.equal(await a.eval("document.querySelectorAll('[data-product]:not([hidden])').length"),3);
  await a.click('[data-filter=todos]');await a.click('[data-product=tazas] .visual');await a.wait("location.pathname==='/productos/ficha/tazas'&&!!document.querySelector('main h1')");
  report.checks.push({name:'Filtros 23/3/11/9, Enter, foco visible y clic en foto hacia Tazas real',result:'correcto'});
  assert.equal(a.errors.length,0);report.errors=a.errors;
  await fs.writeFile(path.join(dir,onlyProposals?'pruebas-propuestas.json':'auditoria.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({actual:report.actual.map(p=>({route:p.route,width:p.width,firstCardY:p.firstCardY,firstPhotoY:p.firstPhotoY,directoryY:p.directoryY,placeholders:p.placeholders,overflow:p.overflow})),proposals:report.proposals.map(p=>({option:p.option,width:p.width,cards:p.cards,firstCardY:p.firstCardY,firstPhotoY:p.firstPhotoY,fonts:p.fonts})),checks:report.checks,brokenRoutes:report.routes.filter(r=>r.status!==200),errors:a.errors.length}));
 }finally{await a.close();}
}
try{await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nawait ('+verify.toString()+')();').toString('base64'));}catch(e){console.error(e.message.slice(0,1600));process.exitCode=1;}
