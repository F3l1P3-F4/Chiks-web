// Una instancia aislada de Chromium. Reutiliza el cliente CDP existente de F04.
import fs from 'node:fs/promises';
const source=await fs.readFile(new URL('../../scripts/test-f04-integration.mjs',import.meta.url),'utf8');
const prefix=source.slice(0,source.indexOf('const a=await new Page().init()')).replace("path.resolve('docs/f04-final')","path.resolve('docs/a02.2')");
async function verify(){
 const a=await new Page().init();const result={views:[],checks:[],routes:[],errors:[]};
 const url='http://localhost:3214/';
 const {execFileSync}=await import('node:child_process');const {createHash}=await import('node:crypto');
 const protectedFiles=execFileSync('git',['ls-files','src','AGENTS.md','next.config.ts','package.json','package-lock.json'],{encoding:'utf8'}).trim().split(/\r?\n/);
 const hashes=await Promise.all(protectedFiles.map(async file=>[file,createHash('sha256').update(await fs.readFile(file)).digest('hex')]));
 async function open(width=1440,category='indumentaria'){
  await a.send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
  await a.send('Page.navigate',{url:url+'?categoria='+category});await a.wait(`document.querySelector('.panel')?.dataset.category==='${category}'`);
  await a.eval("document.fonts.ready.then(()=>true)");
  await a.eval("Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(()=>true)");
 }
 async function shot(name){await a.eval('document.activeElement?.blur();scrollTo(0,0);true');const image=await a.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(path.join(dir,'capturas',name+'.png'),Buffer.from(image.data,'base64'));}
 try{
  if(!process.argv.includes('--capturas')){
   await a.goto('/mi-consulta',390);
   await a.eval("localStorage.setItem('las-chikas-design:consulta:v1',JSON.stringify({version:1,items:[{id:'tazas',name:'Tazas',path:'/productos/ficha/tazas',quantity:30,notes:'Prueba aislada A02.2'}]}));true");
   await a.goto('/productos',390);await a.goto('/mi-consulta',390);await a.wait("!!document.querySelector('[data-selection-key]')");
  }
  const expected={indumentaria:3,merchandising:11,grafica:9};const union=new Set();
  for(const width of[320,390,768,1024,1280,1440]){
   await open(width);
   const token=await a.eval("window.__prototypeToken=crypto.randomUUID();true");assert(token);
   const pageToken=await a.eval('window.__prototypeToken');
   let firstGeometry;
   await a.eval("window.__a022Shifts=[];new PerformanceObserver(list=>window.__a022Shifts.push(...list.getEntries().filter(e=>!e.hadRecentInput).map(e=>e.value))).observe({type:'layout-shift',buffered:false});true");
   for(const [category,count]of Object.entries(expected)){
    await a.click(`button[data-category="${category}"]`);
    await a.eval("Promise.all([...document.querySelectorAll('#product-options img')].map(i=>i.decode().catch(()=>{}))).then(()=>true)");
    assert.equal(await a.eval('window.__prototypeToken'),pageToken);
    const measured=await a.eval("(()=>{const panel=document.querySelector('.panel'),r=panel.getBoundingClientRect(),m=document.querySelector('.mosaics').getBoundingClientRect();return{width:innerWidth,category:panel.dataset.category,ids:[...document.querySelectorAll('[data-product]')].map(e=>e.dataset.product),active:[...document.querySelectorAll('.mosaic[aria-pressed=true]')].map(e=>e.dataset.category),overflow:document.documentElement.scrollWidth>innerWidth,panelInternalScroll:panel.scrollHeight>panel.clientHeight+1,panel:{x:r.x,y:r.y+scrollY,w:r.width,h:r.height},selector:{x:m.x,y:m.y+scrollY,w:m.width,h:m.height},mosaics:[...document.querySelectorAll('.mosaic')].map(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height,nameFits:e.querySelector('.category-name').scrollWidth<=e.querySelector('.category-name').clientWidth})),missingPhotos:document.querySelectorAll('.thumb[role=img]').length,brokenImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src),hrefs:[...document.querySelectorAll('#opciones a')].map(a=>a.getAttribute('href'))}})()");
    assert.equal(measured.ids.length,count);measured.ids.forEach(id=>union.add(id));assert.deepEqual(measured.active,[category]);assert(!measured.overflow);assert(!measured.panelInternalScroll);assert.equal(measured.brokenImages.length,0);assert(measured.mosaics.every(m=>m.nameFits),JSON.stringify(measured.mosaics));
    assert.deepEqual(measured.ids,await a.eval(`window.MOSAIC_CATALOG.categories.find(c=>c.slug==='${category}').products.map(p=>p.id)`));
    const geometry={panelX:measured.panel.x,panelW:measured.panel.w,selectorX:measured.selector.x,selectorW:measured.selector.w};if(firstGeometry)assert.deepEqual(geometry,firstGeometry,'Cambio horizontal por aparición de scrollbar');else firstGeometry=geometry;
    if(width>=1280){assert(measured.panel.x>measured.selector.x);const ratio=measured.selector.w/(measured.selector.w+measured.panel.w);assert(Math.abs(ratio-.55)<.015);}
    else assert(measured.panel.y>measured.selector.y);
    result.views.push(measured);
    if(width===1440)await shot('escritorio-'+category);
    if(width===390&&category==='indumentaria')await shot('celular-indumentaria');
   }
   await pause(500);const cls=await a.eval('window.__a022Shifts.reduce((a,b)=>a+b,0)');assert.equal(cls,0);
  }
  assert.equal(union.size,23);result.checks.push({name:'23 productos, categorías 3/11/9, seis anchos, cambio sin recarga, fotos, selección, sin desbordes ni scroll interno',result:'correcto'});
  if(!process.argv.includes('--capturas')){
   await open(390);
   await a.eval("document.querySelector('[data-category=merchandising]').focus();true");await a.key('Enter',13);assert.equal(await a.eval("document.querySelector('.panel').dataset.category"),'merchandising');assert.equal(await a.eval('document.activeElement.dataset.category'),'merchandising');assert(await a.eval("getComputedStyle(document.activeElement).outlineStyle!=='none'"));
   await a.eval("document.querySelector('[data-category=grafica]').focus();true");await a.key(' ',32);assert.equal(await a.eval("document.querySelector('.panel').dataset.category"),'grafica');
   await a.send('Page.reload');await a.wait("document.querySelector('.panel')?.dataset.category==='grafica'");
   await a.click('[data-category=indumentaria]');await a.click('#clothing-lines summary');assert.equal(await a.eval("document.querySelectorAll('.line-list a').length"),5);
   result.checks.push({name:'Tabulación nativa, Enter, Espacio, foco conservado, categoría recuperada al recargar y cinco líneas separadas',result:'correcto'});
   await a.eval("window.MOSAIC_CATALOG.basePath='/Chiks-web';renderCategory('grafica');true");assert(await a.eval("[...document.querySelectorAll('#opciones a')].every(a=>new URL(a.href).pathname.startsWith('/Chiks-web/productos'))"));assert.equal(await a.eval("internalUrl('/mi-consulta')"),'http://localhost:3000/Chiks-web/mi-consulta');
   await a.eval("window.MOSAIC_CATALOG.basePath='';renderCategory('merchandising');true");
   const links=await a.eval("window.MOSAIC_CATALOG.categories.flatMap(c=>c.products.map(p=>p.href)).concat(window.MOSAIC_CATALOG.groups.map(g=>g.href),window.MOSAIC_CATALOG.categories.map(c=>'/productos/'+c.slug))");
   for(const href of new Set(links)){const response=await fetch(origin+href,{signal:AbortSignal.timeout(20000)});assert.equal(response.status,200,href);result.routes.push({href,status:response.status});}
   await a.click('[data-product=tazas]');await a.wait("location.pathname==='/productos/ficha/tazas'");await a.goto('/mi-consulta',390);await a.wait("!!document.querySelector('[data-selection-key]')");
   const saved=await a.items();assert.equal(saved.length,1);assert.equal(saved[0].id,'tazas');assert.equal(saved[0].quantity,30);assert.equal(saved[0].notes,'Prueba aislada A02.2');
   result.checks.push({name:'Rutas reales y basePath; navegación a Tazas y Mi consulta mantiene selección previa sintética',result:'correcto'});
   await open(390);await a.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});assert(await a.eval("[...document.querySelectorAll('.mosaic,.option')].every(e=>getComputedStyle(e).transitionDuration==='0s')"));
   const contrast=await a.eval("(()=>{const el=document.querySelector('.option p');function l(c){const a=c.match(/[\\d.]+/g).slice(0,3).map(n=>{const x=Number(n)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return a[0]*.2126+a[1]*.7152+a[2]*.0722}return(1.05)/(l(getComputedStyle(el).color)+.05)})()");assert(contrast>=4.5);
   result.checks.push({name:'Movimiento reducido y contraste de texto secundario sobre panel blanco',result:'correcto',contrast});
  }
  for(const[file,hash]of hashes)assert.equal(createHash('sha256').update(await fs.readFile(file)).digest('hex'),hash,'Cambió un archivo protegido: '+file);
  result.checks.push({name:'Hashes de archivos de producción y AGENTS.md conservados',result:'correcto',files:hashes.length});
  assert.equal(a.errors.length,0);result.errors=a.errors;
  await fs.writeFile(path.join(dir,process.argv.includes('--capturas')?'capturas.json':'pruebas.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({views:result.views.map(v=>({width:v.width,category:v.category,products:v.ids.length,panel:v.panel,selector:v.selector})),checks:result.checks,routes:result.routes.length,errors:a.errors.length}));
 }finally{await a.close();}
}
try{await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nawait ('+verify.toString()+')();').toString('base64'));}catch(e){console.error(e.message.slice(0,1800));process.exitCode=1;}
