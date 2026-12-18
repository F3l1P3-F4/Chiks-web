import fs from 'node:fs/promises';
const source=await fs.readFile(new URL('../../scripts/test-f04-integration.mjs',import.meta.url),'utf8');
const prefix=source.slice(0,source.indexOf('const a=await new Page().init()')).replace("path.resolve('docs/f04-final')","path.resolve('docs/a03.1')");
async function check(){
 const a=await new Page().init();const report={views:[],filters:[],links:[],keyboard:[]};
 try{
  const urls=new Set();
  for(const width of [320,390,768,1024,1440])for(const variant of ['a','b','c']){
   await a.send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
   await a.send('Page.navigate',{url:'http://localhost:3216/?variante='+variant});
   await a.wait("!!document.querySelector('main h1')&&document.querySelector('main').className==='variant-"+variant+"'");
   await a.eval("Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(()=>true)");
   const view=await a.eval("(()=>{const m=document.querySelector('main');return{variant:m.className,width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,broken:[...document.images].filter(i=>!i.naturalWidth).length,firstPhoto:[...m.querySelectorAll('img')][0]?.getBoundingClientRect().top+scrollY,links:[...m.querySelectorAll('a')].map(e=>e.href),lineNames:[...m.querySelectorAll('[data-line] h3')].map(e=>e.textContent),products:[...m.querySelectorAll('[data-product]')].map(e=>e.dataset.product),smallControls:[...document.querySelectorAll('button')].filter(e=>e.checkVisibility()&&(e.getBoundingClientRect().height<44||e.getBoundingClientRect().width<24)).map(e=>e.textContent)}})()");
   assert(!view.overflow,'Overflow: '+JSON.stringify(view));assert.equal(view.broken,0,'Imágenes: '+JSON.stringify(view));assert.equal(view.smallControls.length,0,'Controles: '+JSON.stringify(view));for(const url of view.links)urls.add(url);report.views.push(view);
   if(width===390||width===1440){await a.eval('scrollTo(0,0);true');const h=await a.eval('document.documentElement.scrollHeight');const shot=await a.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:h,scale:1}});await fs.writeFile(path.join(dir,'capturas',`propuesta-${variant}-${width}.png`),Buffer.from(shot.data,'base64'));}
  }
  await a.eval("document.getElementById('tab-a').focus();true");await a.key('ArrowRight',39);assert(await a.eval("document.activeElement.id==='tab-b'&&document.querySelector('main').className==='variant-b'"));report.keyboard.push('Pestañas con flechas y foco coherente');
  await a.key('End',35);assert(await a.eval("document.activeElement.id==='tab-c'"));
  for(const slug of ['egresados','deportiva','empresarial','bandas','personalizada','all']){
   await a.click('[data-filter="'+slug+'"]');
   const current=await a.eval("({slug:document.activeElement.dataset.filter,selected:document.activeElement.getAttribute('aria-pressed'),products:[...document.querySelectorAll('[data-product]')].map(e=>e.dataset.product),text:document.querySelector('[role=status]').textContent,links:[...document.querySelectorAll('main a')].map(e=>e.href)})");
   assert.equal(current.slug,slug);assert.equal(current.selected,'true');for(const url of current.links)urls.add(url);report.filters.push(current);
  }
  const expected={egresados:['remeras-personalizadas'],deportiva:['conjuntos-deportivos'],empresarial:['remeras-personalizadas'],bandas:[],personalizada:['remeras-personalizadas','camperas'],all:['remeras-personalizadas','camperas','conjuntos-deportivos']};
  for(const filter of report.filters)assert.deepEqual(filter.products,expected[filter.slug]);
  await a.eval("document.querySelector('[data-filter=personalizada]').focus();true");await a.key('Tab',9);assert(await a.eval("document.activeElement.matches('[data-product]')&&getComputedStyle(document.activeElement).outlineStyle!=='none'"));report.keyboard.push('Foco visible al llegar por Tab a la tarjeta');
  await a.key('Enter',13);await a.wait("location.pathname==='/productos/indumentaria/remeras-personalizadas'");report.keyboard.push('Enter navega a la ficha existente');
  for(const url of urls){assert(url.startsWith(origin));const response=await fetch(url);assert(response.ok);report.links.push({url,status:response.status});}
  report.exceptions=a.errors;assert.equal(a.errors.length,0);
  await fs.writeFile(path.join(dir,'pruebas-prototipos.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({views:report.views.length,filters:report.filters.length,links:report.links.length,keyboard:report.keyboard,exceptions:a.errors.length}));
 }finally{await a.close();}
}
try{await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nawait ('+check.toString()+')();').toString('base64'));}
catch(error){console.error(error.message.slice(0,2500));process.exitCode=1;}
