import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {Page,pause} from './browser.mjs';
const origin='http://127.0.0.1:3111',base='/Chiks-web',report={views:[],services:[],categories:[],routes:[],console:[],httpErrors:[]};
const p=await new Page().init();await p.send('Network.enable');
await p.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
p.ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')report.console.push(m.params.args.map(a=>a.value??a.description));if(m.method==='Network.responseReceived'&&m.params.response.status>=400)report.httpErrors.push({url:m.params.response.url,status:m.params.response.status});});
const menu='button[aria-controls="menu-movil"]';
const link=width=>width<1280?'#menu-movil a[href="/Chiks-web/productos"]':'header nav[aria-label="Principal"] a[href="/Chiks-web/productos"]';
async function catalogShape(width){
  const selector=link(width);
  const data=await p.eval(`(()=>{const a=document.querySelector(${JSON.stringify(selector)});const labels=[...document.querySelectorAll('header a')].map(e=>e.textContent.trim());return{tag:a?.tagName,href:a?.getAttribute('href'),expanded:a?.hasAttribute('aria-expanded'),controls:a?.hasAttribute('aria-controls'),popup:a?.hasAttribute('aria-haspopup'),arrow:!!a?.querySelector('svg'),submenu:!!document.getElementById('submenu-productos'),categoryLabels:labels.filter(s=>['Indumentaria','Merchandising','Gráfica','Ver todo el catálogo →'].includes(s))}})()`);
  assert.equal(data.tag,'A');assert.equal(data.href,base+'/productos');assert(!data.expanded&&!data.controls&&!data.popup&&!data.arrow&&!data.submenu);assert.equal(data.categoryLabels.length,0);
  const point=await p.eval(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});await pause(100);assert(!await p.eval("!!document.getElementById('submenu-productos')"));return data;
}
try{
  await p.goto('/');await p.eval("localStorage.setItem('las-chikas-design:consulta:v1',JSON.stringify({version:1,items:[{id:'tazas',name:'Tazas',path:'/productos/ficha/tazas',quantity:30,notes:'Consulta sintética G22.3'}]}))");
  for(const width of [320,390,768,1440]){
    await p.goto('/',width);await p.wait("document.querySelector('header a[href$=\"/mi-consulta\"]').getAttribute('aria-label')==='Mi consulta (1)'");
    if(width<1280)await p.click(menu);
    const shape=await catalogShape(width);
    if(width<1280){
      await p.eval(`document.querySelector(${JSON.stringify(link(width))}).focus()`);await p.key('Escape',27);
      assert(await p.eval("!document.getElementById('menu-movil')&&document.activeElement.getAttribute('aria-controls')==='menu-movil'"));
      await p.click(menu);
    }
    await p.eval(`document.querySelector(${JSON.stringify(link(width))}).focus()`);await p.key('Enter',13);
    await p.wait(`location.pathname==='${base}/productos'&&!document.getElementById('menu-movil')&&!!document.querySelector('[data-active-category]')`);
    assert.equal(await p.eval('location.search'),'');
    assert(!await p.eval("!!document.activeElement?.closest('#menu-movil')"));
    if(width<1280)await p.click(menu);
    const active=await p.eval(`(()=>{const a=document.querySelector(${JSON.stringify(link(width))});return{current:a.getAttribute('aria-current'),active:a.className.includes('active')}})()`);
    assert.equal(active.current,'page');assert(active.active);
    if(width<1280){await p.key('Escape',27);await p.click(menu);await p.click('header a[href="/Chiks-web/mi-consulta"]');await p.wait(`location.pathname==='${base}/mi-consulta'&&!document.getElementById('menu-movil')`);await p.wait("!!document.querySelector('[data-selection-key=tazas]')");}
    await p.goto('/',width);
    await p.eval("document.querySelector('section[aria-labelledby=soluciones-title] a').focus({preventScroll:true})");
    await p.key('Tab',9);await p.eval("document.querySelector('section[aria-labelledby=soluciones-title] a').focus({preventScroll:true})");
    const count=await p.eval("document.querySelectorAll('section[aria-labelledby=soluciones-title] a').length");assert.equal(count,20);
    for(let i=0;i<count;i++){
      const focused=await p.eval(`document.activeElement===document.querySelectorAll('section[aria-labelledby=soluciones-title] a')[${i}]&&getComputedStyle(document.activeElement).outlineStyle!=='none'`);assert(focused,`Foco ${width}/${i}`);
      if(i<count-1)await p.key('Tab',9);
    }
    assert(!await p.eval('document.documentElement.scrollWidth>innerWidth'));
    report.views.push({width,catalog:shape,keyboardCatalog:true,active,escape:width<1280,consultationCounter:1,profileKeyboardLinks:count,overflow:false});
  }
  // El catálogo sigue mostrando las tres categorías y los 23 destinos, sin modificar sus datos.
  await p.goto('/productos',390);const destinations=new Set();
  assert.equal(await p.eval("document.querySelectorAll('[data-category]').length"),3);
  for(const category of ['indumentaria','merchandising','grafica']){
    await p.click(`[data-category=${category}]`);await p.wait(`document.querySelector('[data-active-category]').dataset.activeCategory===${JSON.stringify(category)}`);
    const routes=await p.eval("[...document.querySelectorAll('#opciones a[href]')].map(a=>a.getAttribute('href'))");for(const href of routes)destinations.add(href);
    report.categories.push({category,count:routes.length});
  }
  assert.equal(destinations.size,23);
  report.routes=await Promise.all([...destinations].map(async href=>({href,status:(await fetch(origin+href)).status})));
  assert(report.routes.every(r=>r.status===200));
  // Resto de accesos del Header, por navegación real.
  report.headerRoutes=[];
  for(const route of ['/soluciones','/trabajos-realizados','/nosotros','/faq','/contacto','/mi-consulta','/']){
    await p.goto('/',1440);
    const scope=['/contacto','/mi-consulta'].includes(route)?'header':'header nav[aria-label="Principal"]';
    if(route==='/')await p.text('Inicio',scope);else await p.click(`${scope} a[href="${base+route}"]`);
    const expectedPath=route==='/'?base:base+route;
    await p.wait(`(location.pathname===${JSON.stringify(expectedPath)}||location.pathname===${JSON.stringify(expectedPath+'/')})&&!!document.querySelector('main h1')`);
    report.headerRoutes.push({route,passed:true});
  }
  await p.goto('/productos/indumentaria/remeras-personalizadas',1440);
  assert(await p.eval("document.querySelector('header nav[aria-label=Principal] a[href=\"/Chiks-web/productos\"]').className.includes('active')"));
  // Los quince enlaces se activan mediante eventos touch; se comprueban también sus anclas.
  await p.goto('/',390);const services=await p.eval("[...document.querySelectorAll('main ul li > a')].map(a=>({text:a.textContent.trim(),href:a.getAttribute('href')}))");
  await p.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  for(let i=0;i<services.length;i++){
    await p.goto('/',390);
    const target=await p.eval(`(()=>{const a=document.querySelectorAll('main ul li > a')[${i}];a.scrollIntoView({block:'center',behavior:'instant'});const r=a.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2;return{x,y,hit:document.elementFromPoint(x,y)?.closest('a')===a}})()`);assert(target.hit);
    await p.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:target.x,y:target.y}]});await p.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    const expected=new URL(services[i].href,origin);await p.wait(`location.pathname===${JSON.stringify(expected.pathname)}&&location.search===${JSON.stringify(expected.search)}&&location.hash===${JSON.stringify(expected.hash)}`);
    if(expected.hash)await p.wait(`!!document.getElementById(${JSON.stringify(decodeURIComponent(expected.hash.slice(1)))})`);
    report.services.push({...services[i],touch:true,passed:true});
  }
  await p.send('Emulation.setTouchEmulationEnabled',{enabled:false});
  assert.equal(report.console.length,0);assert.equal(report.httpErrors.length,0);assert.deepEqual(p.errors,[]);report.passed=true;
}catch(error){report.failure=String(error).slice(0,1800);console.log(report.failure);process.exitCode=1;}finally{await fs.writeFile('docs/g22/05-cierre/navegacion.json',JSON.stringify(report,null,2));await p.close();}
console.log(JSON.stringify({passed:report.passed,views:report.views.length,products:report.routes.length,services:report.services.length,errors:report.console.length,httpErrors:report.httpErrors.length}));
