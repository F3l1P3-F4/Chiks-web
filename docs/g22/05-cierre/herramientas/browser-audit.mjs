import fs from 'node:fs/promises';
import { Page, pause } from './browser.mjs';
import { products, profiles } from './datos.mjs';
const inv=JSON.parse(await fs.readFile('docs/g22/05-cierre/evidencias/inventario-paginas.json','utf8'));
const main=['/','/productos','/productos/indumentaria/remeras-personalizadas','/productos/ficha/lonas','/soluciones','/trabajos-realizados','/nosotros','/faq','/contacto','/mi-consulta'];
const routes=inv.pages.filter(p=>!['/404','/_not-found'].includes(p.route)).map(p=>p.route);
const report={at:new Date().toISOString(),views:[],console:[],exceptions:[],httpErrors:[],tests:[],public:[]};
const p=await new Page().init();let context='';
p.ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(m.params.type))report.console.push({context,text:m.params.args.map(a=>a.value??a.description).join(' ')});if(m.method==='Network.responseReceived'&&m.params.response.status>=400)report.httpErrors.push({context,url:m.params.response.url,status:m.params.response.status});if(m.method==='Fetch.requestPaused')void p.send('Fetch.failRequest',{requestId:m.params.requestId,errorReason:'Aborted'});});
await p.send('Network.enable');await p.send('Fetch.enable',{patterns:[{urlPattern:'*://wa.me/*'},{urlPattern:'*://*.whatsapp.com/*'}]});
try{
 for(const width of [320,390,768,1440]){
  for(const route of width===390?routes:main){
   context=`local ${width} ${route}`;p.errors=[];await p.goto(route,width);
   const view=await p.eval(`(()=>{const m=document.querySelector('main');const visible=e=>e.checkVisibility();const targets=[...m.querySelectorAll('a,button,input,textarea,select,summary')].filter(visible);return{width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,h1:[...m.querySelectorAll('h1')].filter(visible).map(e=>e.textContent),unlabelledInputs:targets.filter(e=>e.matches('input,textarea,select')&&!e.labels?.length&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).map(e=>({id:e.id,type:e.type})),emptyControls:targets.filter(e=>e.matches('button,a')&&!e.getAttribute('aria-label')&&!e.textContent.trim()&&![...e.querySelectorAll('img')].some(i=>i.alt)).map(e=>e.outerHTML.slice(0,200)),smallTargets:targets.filter(e=>e.matches('a,button,summary')).map(e=>({text:(e.getAttribute('aria-label')||e.textContent).trim().slice(0,70),w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height})).filter(r=>r.w<24||r.h<24),missingAlts:[...m.querySelectorAll('img')].filter(e=>!e.hasAttribute('alt')).map(e=>e.src),visibleBrokenImages:[...m.querySelectorAll('img')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&e.complete&&!e.naturalWidth}).map(e=>e.src),facts:!!document.querySelector('[data-product-facts]'),generalForm:!!document.querySelector('[id^="cantidad-"]'),guidedForm:!!document.querySelector('[id*="guiada-"]')}})()`);
   report.views.push({route,...view});report.exceptions.push(...p.errors.map(e=>({context,error:e.exceptionDetails?.text??JSON.stringify(e)})));
  }
 }
 // Las tres URL directas y todos los productos accesibles desde el panel dinámico.
 const reached=[];
 for(const family of ['indumentaria','merchandising','grafica']){
  context='catalogo '+family;await p.goto('/productos?categoria='+family,390);await p.wait(`document.querySelector('[data-active-category]')?.dataset.activeCategory===${JSON.stringify(family)}`);
  const links=await p.eval("[...document.querySelectorAll('#opciones a[href]')].map(e=>({href:new URL(e.href).pathname.replace('/Chiks-web',''),text:e.textContent.trim()}))");reached.push(...links);report.tests.push({name:'Categoría directa '+family,passed:true,count:links.length,links});
 }
 const missing=products.filter(item=>!reached.some(link=>link.href===item.path));report.tests.push({name:'Acceso a las 23 fichas desde catálogo',passed:missing.length===0,missing:missing.map(p=>p.slug),distinct:new Set(reached.map(p=>p.href)).size});
 // Menú móvil, Escape y acceso al indicador Mi consulta.
 await p.goto('/productos',390);await p.click('button[aria-label="Abrir menú"]');await p.eval("document.querySelector('#menu-movil a').focus()");await p.key('Escape',27);
 report.tests.push({name:'Escape menú móvil',passed:await p.eval("!document.getElementById('menu-movil')&&document.activeElement.getAttribute('aria-label')==='Abrir menú'")});
 await p.click('button[aria-label="Abrir menú"]');await p.click('header a[href="/Chiks-web/mi-consulta"]');await p.wait("location.pathname.endsWith('/mi-consulta')&&!document.getElementById('menu-movil')");report.tests.push({name:'Indicador cierra menú móvil',passed:true});
 // Carruseles por perfil, teclado, flechas y exclusión de Microperforados en Obras.
 for(const width of [320,390,768,1440]){
  await p.goto('/soluciones',width);
  for(const profile of profiles){
   await p.click('#perfil-'+profile.slug);await p.wait(`document.querySelector('[data-solution-results]')?.dataset.solutionResults===${JSON.stringify(profile.slug)}`);
   const result=await p.eval("(()=>{const c=document.querySelector('[data-solution-carousel]');return{products:[...c.querySelectorAll('[data-solution-product]')].map(e=>e.dataset.solutionProduct),pages:+c.dataset.pages,perPage:+c.dataset.perPage,current:+c.dataset.currentPage}})()");
   if(result.pages>1){await p.click('[data-solution-carousel] button[aria-label="Página siguiente de productos"]');await p.wait("document.querySelector('[data-solution-carousel]').dataset.currentPage==='2'");}
   await p.eval("document.querySelector('[data-solution-carousel] ul').focus()");await p.key('Home',36);await p.wait("document.querySelector('[data-solution-carousel]').dataset.currentPage==='1'");
   report.tests.push({name:`Carrusel ${profile.slug} ${width}`,passed:result.products.length===profile.products.length&&(profile.slug!=='obras'||!result.products.includes('microperforados')),...result});
  }
 }
 // Gesto táctil sintetizado: no equivale a un teléfono físico.
 await p.goto('/soluciones',390);await p.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 const touch=await p.eval("(()=>{const e=document.querySelector('[data-solution-carousel] ul');e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return{x:r.x+r.width*.8,y:r.y+r.height/2,before:e.scrollLeft}})()");
 await p.send('Input.synthesizeScrollGesture',{x:touch.x,y:touch.y,xDistance:-250,yDistance:0,speed:400,gestureSourceType:'touch'});await pause(800);
 const after=await p.eval("document.querySelector('[data-solution-carousel] ul').scrollLeft");report.tests.push({name:'Deslizamiento táctil sintetizado en carrusel',passed:after>touch.before,before:touch.before,after});await p.send('Emulation.setTouchEmulationEnabled',{enabled:false});
 // Galería fotográfica de Remeras.
 await p.goto('/productos/indumentaria/remeras-personalizadas',390);const before=await p.eval("document.querySelector('#product-main-image img')?.src");const thumb=await p.eval("document.querySelectorAll('[aria-label=Miniaturas] button').length");
 if(thumb>1){await p.click('[aria-label=Miniaturas] button:nth-child(2)');report.tests.push({name:'Miniaturas de Remeras',passed:(await p.eval("document.querySelector('#product-main-image img')?.src"))!==before,thumbs:thumb});}
 // FAQ desplegables.
 await p.goto('/faq',390);const q=await p.eval("document.querySelectorAll('main details').length");if(q){await p.click('main details summary');report.tests.push({name:'FAQ desplegable',passed:await p.eval("document.querySelector('main details').open"),questions:q});}
 // Trabajos: cinco destinos provisionales válidos (implementación futura fuera del alcance).
 await p.goto('/trabajos-realizados',1440);const galleries=await p.eval("[...document.querySelectorAll('main a[href]')].filter(a=>new URL(a.href).pathname.startsWith('/Chiks-web/trabajos-realizados/')).map(a=>new URL(a.href).pathname.replace('/Chiks-web',''))");
 report.tests.push({name:'Cinco galerías con destino',passed:new Set(galleries).size===5,galleries});
 await fs.writeFile('docs/g22/05-cierre/evidencias/navegador.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({views:report.views.length,overflow:report.views.filter(v=>v.overflow),emptyControls:report.views.filter(v=>v.emptyControls.length),unlabelled:report.views.filter(v=>v.unlabelledInputs.length),tests:report.tests,public:report.public,errors:report.console.length,httpErrors:report.httpErrors.length}));
}finally{await p.close();await fs.writeFile('docs/g22/05-cierre/evidencias/navegador.json',JSON.stringify(report,null,2)+'\n');}
