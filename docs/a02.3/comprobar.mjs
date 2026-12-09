// Comprobación acotada del prototipo. Usa un solo Chromium de pruebas aislado.
import fs from 'node:fs/promises';
const source=await fs.readFile(new URL('../../scripts/test-f04-integration.mjs',import.meta.url),'utf8');
const prefix=source.slice(0,source.indexOf('const a=await new Page().init()')).replace("path.resolve('docs/f04-final')","path.resolve('docs/a02.3')");
async function verify(){
 const {execFileSync}=await import('node:child_process');
 const {createHash}=await import('node:crypto');
 const before=process.argv.includes('--antes');
 const a=await new Page().init();const result={views:[],checks:[]};
 const protectedFiles=execFileSync('git',['ls-files','src','AGENTS.md','next.config.ts','package.json','package-lock.json'],{encoding:'utf8'}).trim().split(/\r?\n/);
 const hashes=Object.fromEntries(await Promise.all(protectedFiles.map(async file=>[file,createHash('sha256').update(await fs.readFile(file)).digest('hex')])));
 const baseline=before?null:JSON.parse(await fs.readFile(path.join(dir,'antes.json'),'utf8'));
 async function open(width,category='indumentaria'){
  await a.send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
  await a.send('Page.navigate',{url:'http://localhost:3214/?categoria='+category});
  await a.wait(`document.querySelector('.panel')?.dataset.category==='${category}'`);
  await a.eval("Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(()=>document.fonts.ready).then(()=>true)");
 }
 async function shot(name){await a.eval('document.activeElement?.blur();scrollTo(0,0);true');const image=await a.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(path.join(dir,'capturas',name+'.png'),Buffer.from(image.data,'base64'));}
 try{
  for(const width of[320,390,768,1024,1280,1440]){
   for(const category of['indumentaria','merchandising','grafica']){
    await open(width,category);
    const view=await a.eval(`(()=>{
     const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y+scrollY,w:r.width,h:r.height}};
     return{width:innerWidth,category:document.querySelector('.panel').dataset.category,mosaic:document.querySelector('.mosaics').outerHTML,mosaicBoxes:[...document.querySelectorAll('.mosaic')].map(box),
      products:[...document.querySelectorAll('.option')].map(e=>({id:e.dataset.product,href:e.getAttribute('href'),title:e.querySelector('h4').textContent,descriptions:e.querySelectorAll('p').length,photo:!!e.querySelector('img'),fallback:!!e.querySelector('.product-placeholder'),box:box(e),thumb:box(e.querySelector('.thumb')),titleFits:e.querySelector('h4').scrollWidth<=e.querySelector('h4').clientWidth})),
      brokenImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).length,overflow:document.documentElement.scrollWidth>innerWidth,
      expected:window.MOSAIC_CATALOG.categories.find(c=>c.slug==='${category}').products.map(p=>({id:p.id,title:p.title,href:internalUrl(p.href),photo:!!p.photo}))};})()`);
    if(!before){
     const prior=baseline.views.find(v=>v.width===width&&v.category===category);
     assert.equal(view.mosaic,prior.mosaic,'Cambió el mosaico izquierdo');assert.deepEqual(view.mosaicBoxes,prior.mosaicBoxes);
     assert(!view.overflow);assert.equal(view.brokenImages,0);
     assert.deepEqual(view.products.map(p=>({id:p.id,title:p.title,href:p.href,photo:p.photo})),view.expected);
     assert(view.products.every(p=>p.descriptions===0&&p.titleFits&&p.box.h>=44&&p.box.w>=44));
     assert(view.products.every(p=>p.photo!==p.fallback),'Toda tarjeta debe tener foto o silueta');
     assert(new Set(view.products.map(p=>p.thumb.w)).size===1);assert(new Set(view.products.map(p=>p.thumb.h)).size===1);
    }
    result.views.push(view);
    if(width===1440&&(before?category==='indumentaria':true))await shot((before?'antes-':'despues-')+category+'-1440');
    if(width===390&&category==='indumentaria')await shot((before?'antes-':'despues-')+category+'-390');
   }
  }
  if(!before){
   assert.deepEqual(hashes,baseline.hashes,'Cambió un archivo protegido');
   await open(390);
   await a.eval("document.querySelector('[data-category=grafica]').focus();true");await a.key('Tab',9);
   assert.equal(await a.eval('document.activeElement.dataset.product'),'remeras-personalizadas');
   assert(await a.eval("getComputedStyle(document.activeElement).outlineStyle!=='none'"));
   await a.key('Tab',9);assert.equal(await a.eval('document.activeElement.dataset.product'),'camperas');
   await a.eval("document.querySelector('[data-category=merchandising]').focus();true");await a.key('Enter',13);assert.equal(await a.eval("document.querySelector('.panel').dataset.category"),'merchandising');
   await a.eval("document.querySelector('[data-category=indumentaria]').focus();true");await a.key(' ',32);assert.equal(await a.eval("document.querySelector('.panel').dataset.category"),'indumentaria');
   await a.eval("document.querySelector('[data-product=remeras-personalizadas] img').src='/recurso-inexistente-a023.webp';true");
   await a.wait("!!document.querySelector('[data-product=remeras-personalizadas] .product-placeholder')");
   assert.equal(await a.eval("document.querySelector('[data-product=remeras-personalizadas] .thumb').getAttribute('aria-label')"),'Sin fotografía de Remeras Personalizadas');
   await a.eval("window.MOSAIC_CATALOG.basePath='/Chiks-web';renderCategory('grafica');true");
   assert(await a.eval("[...document.querySelectorAll('.option')].every(a=>new URL(a.href).pathname.startsWith('/Chiks-web/productos/'))"));
   await a.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});assert(await a.eval("[...document.querySelectorAll('.option')].every(e=>getComputedStyle(e).transitionDuration==='0s')"));
   result.checks=['23 fichas: 7 fotos y 16 siluetas; nombres y destinos conservados','18 vistas: alineación, títulos y ausencia de desbordes','Mosaico izquierdo idéntico en DOM y geometría','Tab, Enter, Espacio y foco visible','Error real de carga activa el reemplazo del producto','Enlaces compatibles con /Chiks-web y movimiento reducido',`${protectedFiles.length} archivos de producción y AGENTS.md conservados`];
   assert.equal(a.errors.length,0);result.errors=a.errors;
  }else result.hashes=hashes;
  await fs.writeFile(path.join(dir,before?'antes.json':'pruebas.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({before,views:result.views.length,checks:result.checks,errors:a.errors.length}));
 }finally{await a.close();}
}
try{await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nawait ('+verify.toString()+')();').toString('base64'));}catch(e){console.error(e.message.slice(0,1800));process.exitCode=1;}
