// Prueba dirigida: reutiliza el cliente CDP existente, sin ejecutar la batería F04.
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a01')");
async function verify() {
  const page = await new Page().init();
  const before = process.argv.includes('--before');
  const stage = before ? 'antes' : 'despues';
  const smoke = process.argv.includes('--smoke');
  const capturesOnly = process.argv.includes('--captures-only');
  const measurements = [];
  const checks = [];
  async function check(name, run) {
    const detail = await run(); checks.push({name,result:'correcto',detail}); console.log('OK: '+name);
  }
  const next = 'button[aria-label="Fotografía siguiente"]';
  const activePhoto = () => page.eval("document.querySelector('#hero-fotografias img:not([aria-hidden])').alt");
  async function release() {
    await page.eval("document.activeElement?.blur();true");
    await page.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
    await pause(100);
  }
  await page.send('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.__a01Timers=new Map();window.__a01History=[];window.__a01Max=0;
    const schedule=window.setTimeout, cancel=window.clearTimeout;
    window.setTimeout=function(callback,delay,...args){
      if(delay!==6000)return schedule(callback,delay,...args);
      const start=performance.now();const id=schedule(()=>{
        window.__a01Timers.delete(id);window.__a01History.push({event:'fire',elapsed:performance.now()-start});callback(...args);
      },delay);window.__a01Timers.set(id,start);window.__a01Max=Math.max(window.__a01Max,window.__a01Timers.size);return id;
    };
    window.clearTimeout=function(id){window.__a01Timers.delete(id);return cancel(id)};
  `});
  async function capture(selector, name) {
    // Conserva el espacio del scrollbar cuando CDP captura una región de la página.
    await page.eval("document.documentElement.style.scrollbarGutter='stable';true");
    await page.eval(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'start',behavior:'instant'});true`);
    await page.eval(`Promise.all([...document.querySelector(${JSON.stringify(selector)}).querySelectorAll('img')].map(i=>{i.loading='eager';return i.decode().catch(()=>{})}))`);
    const rect = await page.eval(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()`);
    const shot = await page.send('Page.captureScreenshot', {format:'png',captureBeyondViewport:true,clip:rect});
    await fs.writeFile(path.join(dir,'capturas',name+'.png'),Buffer.from(shot.data,'base64'));
  }
  try {
    for (const width of [390,768,1024,1440]) {
      await page.goto('/',width);
      measurements.push(await page.eval(`(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,header:rect('header'),logo:rect('header a[aria-label="Las Chikas Design — Inicio"]'),contact:rect('header a[href$="/contacto"]'),consultation:rect('header a[href$="/mi-consulta"]'),viewport:rect('#hero-fotografias')}})()`));
      if(width===390||width===1440){await capture('header',`${stage}-header-${width}${production?'-produccion':''}`);await capture('footer',`${stage}-footer-${width}${production?'-produccion':''}`);}
    }
    if(capturesOnly){
      await capture('div:has(> #hero-fotografias)', 'despues-carrusel-1440-produccion');
      await page.goto('/',390);await capture('div:has(> #hero-fotografias)', 'despues-carrusel-390-produccion');
    }
    if(!before&&!capturesOnly){
      for(const row of measurements)assert(row.scrollWidth<=row.width,`Desborde a ${row.width}`);
      for(const row of measurements.filter(row=>row.width>=640))assert.equal(row.contact.y,row.consultation.y);
      await capture('div:has(> #hero-fotografias)', 'despues-carrusel-1440'+(production?'-produccion':''));
      await check('Header móvil: contador, Mi consulta, Escape, foco y enlaces',async()=>{
        await page.goto('/',390);
        await page.eval(`localStorage.setItem('las-chikas-design:consulta:v1',JSON.stringify({version:1,items:[{id:'tazas',name:'Tazas',path:'/productos/ficha/tazas',quantity:30,notes:''}]}));true`);
        await page.goto('/',390);
        await page.wait("document.querySelector('header a[href$=\"/mi-consulta\"]').textContent.includes('(1)')");
        await page.click('button[aria-controls="menu-movil"]');
        await page.eval("document.querySelector('#menu-movil a').focus();true");
        await page.key('Escape',27);
        assert(await page.eval("!document.getElementById('menu-movil')&&document.activeElement.getAttribute('aria-controls')==='menu-movil'"));
        await page.key('Enter',13);
        await page.eval("document.querySelector('header a[href$=\"/mi-consulta\"]').focus();true");
        await page.key('Tab',9);await page.key('Tab',9);
        await page.eval("document.querySelector('header a[href$=\"/mi-consulta\"]').focus();true");
        await page.key('Enter',13);
        await page.wait(`location.pathname==='${base}/mi-consulta'&&!document.getElementById('menu-movil')`);
        assert(await page.eval("document.querySelector('header a[href$=\"/mi-consulta\"]').textContent.includes('(1)')"));
        await page.click('button[aria-controls="menu-movil"]');
        await page.click('#menu-movil a[href$="/contacto"]');
        await page.wait(`location.pathname==='${base}/contacto'&&!document.getElementById('menu-movil')`);
        assert(await page.eval("document.activeElement===document.body||document.activeElement.checkVisibility()"));
      });
      await check('Catálogo: hover, clic, teclado y cierre de submenú',async()=>{
        await page.goto('/',1440);
        const point=await page.eval("(()=>{const r=document.querySelector('button[aria-controls=\"submenu-productos\"]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
        await page.send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});
        await page.wait("!!document.getElementById('submenu-productos')");
        await page.click('button[aria-controls="submenu-productos"]');
        assert(await page.eval("!!document.getElementById('submenu-productos')"));
        await page.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:100});
        await page.wait("!document.getElementById('submenu-productos')");
        await page.eval("document.querySelector('button[aria-controls=\"submenu-productos\"]').focus();true");
        await page.key('Enter',13);await page.key('Tab',9);
        assert(await page.eval("document.getElementById('submenu-productos').contains(document.activeElement)"));
        await page.key('Escape',27);
        assert(await page.eval("!document.getElementById('submenu-productos')&&document.activeElement.getAttribute('aria-controls')==='submenu-productos'"));
        await page.key('Enter',13);await page.click('#submenu-productos a[href$="/productos/indumentaria"]');
        await page.wait(`location.pathname==='${base}/productos/indumentaria'&&!document.getElementById('submenu-productos')`);
      });
      await check('Regresión compartida y destinos del Header/Footer',async()=>{
        const links=new Set();
        for(const width of[390,768,1024,1440]){
          await page.goto('/productos/ficha/tazas',width);
          assert(await page.eval('document.documentElement.scrollWidth<=innerWidth'));
          const sources=await page.eval("[...document.querySelectorAll('header img,footer img')].map(i=>({src:i.currentSrc,w:i.naturalWidth,h:i.naturalHeight,fit:getComputedStyle(i).objectFit}))");
          assert(sources.every(i=>i.w>0&&i.w===i.h));
          const hrefs=await page.eval("[...document.querySelectorAll('header a,footer a')].map(a=>a.getAttribute('href'))");hrefs.forEach(h=>links.add(h));
        }
        for(const href of links){assert(href===base||href.startsWith(base+'/'),href);const response=await fetch(origin+href);assert.equal(response.status,200,href);}
        return{routes:[...links]};
      });
      await check('Carrusel: 6 segundos reales, fundido 500 ms y cinco fotos en orden',async()=>{
        await page.goto('/',1440);await release();
        const first=await activePhoto();
        await page.wait("window.__a01History.length>0");
        const history=await page.eval('window.__a01History');
        assert(history[0].elapsed>=5900);assert.notEqual(await activePhoto(),first);
        const animation=await page.eval("[...document.querySelectorAll('#hero-fotografias img')].map(i=>getComputedStyle(i).animationDuration)");
        assert(animation.includes('0.5s'));
        await page.eval("document.getElementById('hero-fotografias').focus();true");await page.key('Home',36);
        const seen=[];for(let i=0;i<5;i++){seen.push(await activePhoto());await page.key('ArrowRight',39);}
        assert.equal(new Set(seen).size,5);assert.equal(await activePhoto(),first);
        return{firstAdvanceMilliseconds:history[0].elapsed,photos:seen,animation};
      });
      if(!smoke){
      await check('Pausa con foco/hover y reinicio completo tras navegación manual',async()=>{
        const start=await activePhoto();await pause(6200);assert.equal(await activePhoto(),start);
        await release();await pause(4000);await page.click(next);const manual=await activePhoto();await release();
        await pause(2300);assert.equal(await activePhoto(),manual);
        await page.wait(`document.querySelector('#hero-fotografias img:not([aria-hidden])').alt!==${JSON.stringify(manual)}`);
        const point=await page.eval("(()=>{const r=document.getElementById('hero-fotografias').getBoundingClientRect();return{x:r.x+20,y:r.y+20}})()");
        await page.send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});await pause(150);
        const hovered=await activePhoto();await pause(6200);assert.equal(await activePhoto(),hovered);
        await release();
        await page.eval("document.getElementById('hero-fotografias').focus();true");await page.key('End',35);await release();
        await page.wait("document.querySelector('#hero-fotografias img:not([aria-hidden])').alt==='Remeras con estampados personalizados'");
      });
      await check('Pausa explícita accesible, movimiento reducido y controles manuales',async()=>{
        await page.click('button[aria-label="Pausar rotación automática"]');await release();
        const stopped=await activePhoto();await pause(6200);assert.equal(await activePhoto(),stopped);
        await page.eval("document.querySelector('button[aria-label=\"Reanudar rotación automática\"]').focus();true");
        await page.key('Tab',9);assert.equal(await page.eval('document.activeElement.getAttribute("aria-label")'),'Fotografía anterior');
        assert(await page.eval("getComputedStyle(document.activeElement).outlineStyle!=='none'"));
        await page.key('Enter',13);assert.notEqual(await activePhoto(),stopped);
        await page.click('button[aria-label="Reanudar rotación automática"]');await release();
        await page.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
        await pause(100);assert.equal(await page.eval('window.__a01Timers.size'),0);
        const reduced=await activePhoto();await pause(6200);assert.equal(await activePhoto(),reduced);
        await page.click(next);assert.notEqual(await activePhoto(),reduced);
        await page.goto('/',390);await release();assert.equal(await page.eval('window.__a01Timers.size'),0);
        const media=await activePhoto();await pause(6200);assert.equal(await activePhoto(),media);
        await capture('div:has(> #hero-fotografias)', 'despues-carrusel-390'+(production?'-produccion':''));
        await page.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});await release();
      });
      await check('Un único temporizador, limpieza al desmontar y ancho mínimo',async()=>{
        await page.wait('window.__a01Timers.size===1');assert.equal(await page.eval('window.__a01Max'),1);
        await page.click('header a[href$="/mi-consulta"]');await page.wait(`location.pathname==='${base}/mi-consulta'&&!document.getElementById('hero-fotografias')`);
        assert.equal(await page.eval('window.__a01Timers.size'),0);
        await page.goto('/',320);assert(await page.eval('document.documentElement.scrollWidth<=innerWidth'));
        await page.eval("localStorage.removeItem('las-chikas-design:consulta:v1');true");
      });
      }
      if(production){
        await page.goto('/',390);await release();
        await capture('div:has(> #hero-fotografias)', 'despues-carrusel-390-produccion');
        const html=await(await fetch(origin+base+'/')).text();
        assert(html.includes(base+'/_next/'));
        assert.equal((await fetch(origin+base+'/sitemap.xml')).status,200);
      }
      assert.equal(page.errors.length,0);
    }
    await fs.writeFile(path.join(dir,capturesOnly?'capturas.json':stage+(production?'-produccion':'')+'.json'),JSON.stringify({measurements,checks,errors:page.errors},null,2)+'\n');
    console.log(JSON.stringify({stage,measurements,checks:checks.length,errors:page.errors.length}));
  } finally {await page.close();if(server)await new Promise(resolve=>server.close(resolve));}
}
try {await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nawait ('+verify.toString()+')();').toString('base64'));}
catch(error){console.error(error.message.slice(0,1200));process.exitCode=1;}
