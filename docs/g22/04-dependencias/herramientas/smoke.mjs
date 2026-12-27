import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {Page} from './browser.mjs';
const p=await new Page().init(),report={views:[],categories:[],routes:[],errors:[],httpErrors:[],externalRequests:[]};
const base='/Chiks-web',key='las-chikas-design:consulta:v1',shirt='/productos/indumentaria/remeras-personalizadas',prefix='guiada-remeras-personalizadas-ficha';
await p.send('Network.enable');await p.send('Fetch.enable',{patterns:[{urlPattern:'*://wa.me/*'},{urlPattern:'*://*.whatsapp.com/*'}]});
p.ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')report.errors.push(m.params.args.map(a=>a.value??a.description));if(m.method==='Network.responseReceived'&&m.params.response.status>=400)report.httpErrors.push({url:m.params.response.url,status:m.params.response.status});if(m.method==='Fetch.requestPaused'){report.externalRequests.push(m.params.request.url);void p.send('Fetch.failRequest',{requestId:m.params.requestId,errorReason:'Aborted'});}});
await p.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
try{
  for(const width of [390,1440])for(const route of ['/', '/productos',shirt,'/mi-consulta']){
    await p.goto(route,width);
    const row=await p.eval("({h1:document.querySelector('main h1').textContent,overflow:document.documentElement.scrollWidth>innerWidth,canonical:document.querySelector('link[rel=canonical]')?.href,robots:document.querySelector('meta[name=robots]')?.content,brokenImages:[...document.querySelectorAll('main img')].filter(i=>{const r=i.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&i.complete&&i.naturalWidth===0}).map(i=>i.src)})");
    assert(!row.overflow);assert.equal(row.brokenImages.length,0);report.views.push({width,route,...row});
  }
  await p.goto('/productos',390);const routes=new Set();
  for(const category of ['indumentaria','merchandising','grafica']){
    await p.click(`[data-category=${category}]`);await p.wait(`document.querySelector('[data-active-category]').dataset.activeCategory===${JSON.stringify(category)}`);
    const links=await p.eval("[...document.querySelectorAll('#opciones a[href]')].map(a=>a.getAttribute('href'))");for(const href of links)routes.add(href);report.categories.push({category,count:links.length});
  }
  assert.equal(routes.size,23);report.routes=await Promise.all([...routes].map(async href=>({href,status:(await fetch('http://127.0.0.1:3111'+href)).status})));assert(report.routes.every(r=>r.status===200));
  await p.goto('/');await p.eval(`localStorage.setItem('${key}',JSON.stringify({version:1,items:[{id:'tazas',name:'Tazas',path:'/productos/ficha/tazas',quantity:30,notes:'Prueba G22.4'}]}))`);
  await p.goto(shirt,390);await p.wait(`!!document.getElementById('${prefix}-next')`);
  await p.click('#'+prefix+'-next');await p.fill('#'+prefix+'-quantity',20);await p.click('#'+prefix+'-next');
  await p.click('#'+prefix+'-technique-dtf');await p.click('#'+prefix+'-placement-frente');await p.click('#'+prefix+'-color-azul-francia');await p.fill('#'+prefix+'-notes','Prueba de personalización G22.4');
  await p.click('#'+prefix+'-next');await p.text('Agregar a mi consulta');await p.wait(`JSON.parse(localStorage.getItem('${key}')).items.length===2`);
  const saved=(await p.items()).find(i=>i.id==='remeras-personalizadas');assert.equal(saved.quantity,20);assert.equal(saved.configuration.choices.technique.id,'dtf');assert.equal(saved.configuration.choices.color.id,'azul-francia');
  await p.click('header a[href="/Chiks-web/mi-consulta"]');await p.wait(`location.pathname==='${base}/mi-consulta'&&!!document.getElementById('cliente-fullName')`);
  const before=await p.items();await p.goto('/mi-consulta',1440);assert.deepEqual(await p.items(),before);
  await p.wait(`!!document.querySelector('[data-selection-value="${saved.configurationId}"]')`);await p.click(`[data-selection-value="${saved.configurationId}"]`);
  assert(await p.eval("document.querySelector('main').textContent.includes('Prueba de personalización G22.4')"));
  await p.fill('#cliente-fullName','Prueba de regresión G22.4');await p.click('#consulta-whatsapp-consent');
  await p.wait("!!document.querySelector('[data-consultation-open][href]')");
  const action=await p.eval("document.querySelector('[data-consultation-open]').href");const url=new URL(action);assert.equal(url.searchParams.get('phone')??url.pathname.slice(1),'5491163372060');
  const message=url.searchParams.get('text');for(const value of ['Tazas','20','30','DTF','Azul Francia','Prueba de personalización G22.4','Prueba de regresión G22.4'])assert(message.includes(value),value);
  report.whatsapp={number:'5491163372060',multipleProducts:true,preparedOnly:true};
  await p.click(`[data-selection-key="${saved.configurationId}"] a[href*="#configuracion="]`);await p.wait(`!!document.getElementById('${prefix}-next')`);
  await p.click('#'+prefix+'-next');assert.equal(await p.eval(`document.getElementById('${prefix}-quantity').value`),'20');await p.fill('#'+prefix+'-quantity',25);await p.click('#'+prefix+'-next');await p.fill('#'+prefix+'-notes','Prueba editada G22.4');await p.click('#'+prefix+'-next');await p.text('Guardar cambios');
  await p.wait(`location.pathname==='${base}/mi-consulta'&&!!document.getElementById('cliente-fullName')`);
  const edited=await p.items();assert.equal(edited.length,2);assert.equal(edited.find(i=>i.configurationId===saved.configurationId).quantity,25);assert.equal(edited.find(i=>i.id==='tazas').quantity,30);assert.equal(await p.eval("document.getElementById('cliente-fullName').value"),'Prueba de regresión G22.4');
  report.consultation={add20:true,personalization:true,reload:true,edit25:true,noDuplicates:true,temporaryCustomerPreserved:true};
  for(let remaining=1;remaining>=0;remaining--){await p.click('[data-remove-product]');await p.wait(`JSON.parse(localStorage.getItem('${key}')).items.length===${remaining}`);}
  await p.wait("!!document.querySelector('[data-consultation-empty]')");assert(!await p.eval("[...document.querySelectorAll('[data-consultation-open]')].some(e=>e.checkVisibility())"));report.empty=true;
  assert.deepEqual(p.errors,[]);assert.equal(report.errors.length,0);assert.equal(report.httpErrors.length,0);assert.equal(report.externalRequests.length,0);report.passed=true;
}catch(error){report.failure=String(error).slice(0,1600);console.log(report.failure);process.exitCode=1;}finally{await fs.writeFile('docs/g22/04-dependencias/navegador.json',JSON.stringify(report,null,2));await p.close();}
console.log(JSON.stringify({passed:report.passed,views:report.views.length,products:report.routes.length,consultation:report.consultation,empty:report.empty,externalRequests:report.externalRequests.length}));
