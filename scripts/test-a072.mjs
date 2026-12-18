// A07.2: navegador aislado, sólo datos locales; no publica ni envía consultas.
// F04_CDP_URL selecciona CDP. --production sirve out con /Chiks-web.
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a07/a07.2')");
const a06 = await fs.readFile(new URL('./test-a061.mjs', import.meta.url), 'utf8');
const captureSource = a06.slice(a06.indexOf('  async function capture(name)'), a06.indexOf('  async function signature('));

async function verify() {
  const a = await new Page().init();
  const captureOnly = process.argv.includes('--capture-only');
  /* CAPTURE */
  const expected = [
    ['indumentaria-personalizada', 'Indumentaria personalizada'], ['grafica-comercial', 'Gráfica comercial'],
    ['produccion-de-eventos', 'Producción de eventos'], ['merchandising-personalizado', 'Merchandising personalizado'], ['grafica-para-obras', 'Gráfica para obras'],
  ];
  const report = { production, views: [], hover: [], galleries: [], touch: [], console: [], exceptions: [] };
  let phase = 'inicio';
  a.ws.addEventListener('message', event => { const m = JSON.parse(event.data); if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) report.console.push({phase,type:m.params.type,text:m.params.args.map(x=>x.value??x.description).join(' ')}); });
  const mediaState = () => a.eval("[...document.querySelectorAll('[data-work-link]')].map(e=>({id:e.dataset.workLink,focused:e.matches(':focus-visible'),filter:getComputedStyle(e.querySelector('[data-work-media]')).filter,opacity:getComputedStyle(e.querySelector('[data-work-media]')).opacity,labelFilter:getComputedStyle(e.querySelector('[data-work-label]')).filter,transform:getComputedStyle(e.querySelector('[data-work-frame]')).transform,transition:getComputedStyle(e.querySelector('[data-work-frame]')).transitionDuration}))");
  async function home(width) {
    await a.goto('/trabajos-realizados', width); await a.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 });
    await a.eval("document.activeElement?.blur();Promise.all([...document.querySelectorAll('[data-work-mosaic] img')].map(i=>i.decode().catch(()=>{}))).then(()=>true)"); await pause(300);
  }
  async function point(id) {
    return a.eval(`(()=>{const e=document.querySelector('[data-work-link="${id}"]');e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  }
  try {
    for (const width of (production ? [390,1440] : [320,390,768,1024,1440])) {
      phase='viewport-'+width; await home(width);
      const view = await a.eval("(()=>{const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y+scrollY,width:r.width,height:r.height}};return{width:innerWidth,title:document.querySelector('main h1').innerText,overflow:document.documentElement.scrollWidth>innerWidth,cards:[...document.querySelectorAll('[data-work-link]')].map(e=>({id:e.dataset.workLink,title:e.querySelector('[data-work-label]').textContent,href:e.getAttribute('href'),box:box(e),frame:box(e.querySelector('[data-work-frame]')),label:box(e.querySelector('[data-work-label]')),image:e.querySelector('img').getAttribute('src'),loaded:!!e.querySelector('img').naturalWidth,fit:getComputedStyle(e.querySelector('img')).objectFit})),reference:document.getElementById('referencia-grafica-para-obras')?.innerText}})()");
      assert(!view.overflow); assert.deepEqual(view.cards.map(c=>[c.id,c.title]),expected); assert(view.cards.every(c=>c.loaded&&c.fit==='cover'));
      assert(view.cards.every(c=>c.box.width>=44&&c.box.height>=44&&c.label.x>=0&&c.label.x+c.label.width<=width+1));
      assert.equal(view.reference,'Imagen de referencia: ploteo vehicular');
      assert((await mediaState()).every(s=>s.filter==='none'&&s.opacity==='1'));
      for(const card of view.cards)assert.equal(card.href,base+'/trabajos-realizados/'+card.id);
      if(width>=1100)assert(new Set(view.cards.map(c=>Math.round(c.box.height))).size>1,'El mosaico debe ser asimétrico');
      report.views.push(view); if(!production)await capture('a07.2-'+width);
    }
    if(captureOnly){await home(1440);await a.send('Input.dispatchMouseEvent',{type:'mouseMoved',...await point(expected[0][0])});await pause(320);await capture('a07.2-hover-1440');report.passed=true;console.log('Capturas finales y límites de los cinco anchos verificados.');return;}
    phase='hover'; await home(1440);
    for(const[id]of expected){
      const target=await point(id);await a.send('Input.dispatchMouseEvent',{type:'mouseMoved',...target});
      await a.wait(`document.querySelector('[data-work-link="${id}"]')?.matches(':hover')&&[...document.querySelectorAll('[data-work-link]')].filter(e=>e.dataset.workLink!==${JSON.stringify(id)}).every(e=>getComputedStyle(e.querySelector('[data-work-media]')).filter.includes('blur(2.4px)')&&Number(getComputedStyle(e.querySelector('[data-work-media]')).opacity)<1)`);
      await pause(100);
      const states=await mediaState();report.lastMediaState={phase,id,states,environment:await a.eval("({hover:matchMedia('(hover: hover)').matches,pointer:matchMedia('(pointer: fine)').matches,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,hovered:document.querySelector('[data-work-link]:hover')?.dataset.workLink})")};assert.equal(states.find(s=>s.id===id).filter,'none');assert(states.filter(s=>s.id!==id).every(s=>s.filter.includes('blur(2.4px)')&&Number(s.opacity)<1));assert(states.every(s=>s.labelFilter==='none'));
      assert(await a.eval("getComputedStyle(document.querySelector('main h1')).filter==='none'&&getComputedStyle(document.querySelector('body>header')).filter==='none'"));
      report.hover.push({id,states});if(!production&&id===expected[0][0])await capture('a07.2-hover-1440');
    }
    await a.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});await pause(300);assert((await mediaState()).every(s=>s.filter==='none'&&s.opacity==='1'));
    phase='reduced-motion';await a.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await a.send('Input.dispatchMouseEvent',{type:'mouseMoved',...await point(expected[0][0])});await pause(50);
    const reduced=await mediaState();assert(reduced.every(s=>s.filter==='none'&&s.opacity==='1'&&s.transition==='0s'));report.reducedMotion=reduced;
    await a.send('Emulation.setEmulatedMedia',{features:[]});await home(1440);
    phase='keyboard';await a.eval("document.querySelector('main nav a').focus();true");
    report.keyboard=[];
    for(const[id]of expected){await a.key('Tab',9);await pause(300);assert.equal(await a.eval('document.activeElement.dataset.workLink'),id);assert(await a.eval("getComputedStyle(document.activeElement).outlineStyle!=='none'"));const states=await mediaState();assert(states.find(s=>s.id===id).focused);assert(states.filter(s=>s.id!==id).every(s=>s.filter.includes('blur(2.4px)')));report.keyboard.push({id,states});}
    await a.key('Enter',13);await a.wait(`location.pathname==='${base}/trabajos-realizados/grafica-para-obras'`);
    for(const[id,title]of expected){
      phase='galeria-'+id;await home(1440);await a.click(`[data-work-link="${id}"]`);await a.wait(`location.pathname==='${base}/trabajos-realizados/${id}'&&document.querySelector('main h1')?.textContent===${JSON.stringify(title)}`);
      const state=await a.eval("({title:document.querySelector('main h1').textContent,empty:document.getElementById('galeria-estado')?.textContent==='Estamos trabajando en su visualización.',photos:document.querySelectorAll('main img').length,robots:document.querySelector('meta[name=robots]')?.content,canonical:document.querySelector('link[rel=canonical]')?.href,back:document.querySelector('main a[data-button-variant=outline]')?.getAttribute('href'),backLabel:document.querySelector('main a[data-button-variant=outline]')?.textContent,overflow:document.documentElement.scrollWidth>innerWidth})");
      assert(state.empty&&state.photos===0&&state.robots.includes('noindex')&&!state.overflow);assert.equal(state.back,base+'/trabajos-realizados');assert.equal(state.backLabel,'Volver a Trabajos realizados');report.galleries.push({id,...state});
      if(id===expected[0][0])await capture('galeria-provisional-1440');
      await a.eval("[...document.querySelectorAll('main nav a')].at(-1).focus()");await a.key('Tab',9);assert(await a.eval("document.activeElement.matches('main a[data-button-variant=outline]')&&getComputedStyle(document.activeElement).outlineStyle!=='none'"));
      await a.key('Enter',13);await a.wait(`location.pathname==='${base}/trabajos-realizados'`);
    }
    phase='touch';
    await a.send('Emulation.setTouchEmulationEnabled',{enabled:true});
    for(const[id]of expected){
      await home(320);await a.send('Emulation.setDeviceMetricsOverride',{width:320,height:1000,deviceScaleFactor:1,mobile:true});await pause(100);
      assert(await a.eval("matchMedia('(hover: none)').matches"));const states=await mediaState();assert(states.every(s=>s.filter==='none'));
      const target=await point(id);await a.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...target,id:1}]});await a.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await a.wait(`location.pathname==='${base}/trabajos-realizados/${id}'&&document.getElementById('galeria-estado')?.textContent==='Estamos trabajando en su visualización.'`);const overflow=await a.eval('document.documentElement.scrollWidth>innerWidth');assert(!overflow);
      if(id===expected[0][0])await capture('galeria-provisional-320');
      const back=await a.eval("(()=>{const e=document.querySelector('main a[data-button-variant=outline]');e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,width:r.width,height:r.height}})()");assert(back.width>=44&&back.height>=44);
      await a.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:back.x,y:back.y,id:1}]});await a.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await a.wait(`location.pathname==='${base}/trabajos-realizados'`);
      report.touch.push({id,width:320,opened:true,returned:true,overflow});
    }
    await a.send('Emulation.setTouchEmulationEnabled',{enabled:false});
    phase='regresion';
    for(const route of['/','/productos','/soluciones','/mi-consulta']){const response=await fetch(origin+base+route);assert(response.ok);}
    const sitemap=await(await fetch(origin+base+'/sitemap.xml')).text();assert(expected.every(([id])=>!sitemap.includes('/trabajos-realizados/'+id)));
    const unknown=await fetch(origin+base+'/trabajos-realizados/categoria-inexistente');assert.equal(unknown.status,404);
    report.exceptions=a.errors;assert.equal(a.errors.length,0);assert.equal(report.console.length,0);report.passed=true;
    console.log(JSON.stringify({production,views:report.views.length,hover:report.hover.length,keyboard:report.keyboard.length,galleries:report.galleries.length,touch:report.touch.length,console:report.console.length,exceptions:a.errors.length,passed:true}));
  }catch(error){report.passed=false;report.failure={phase,error:String(error)};report.screen=await a.eval("({url:location.href,focus:document.activeElement?.outerHTML,text:document.querySelector('main')?.innerText})");throw error;}
  finally{await fs.writeFile(path.join(dir,captureOnly?'capturas.json':production?'pruebas-produccion.json':'pruebas-desarrollo.json'),JSON.stringify(report,null,2)+'\n');await a.close();if(server)await new Promise(r=>server.close(r));}
}
try{await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nawait ('+verify.toString().replace('/* CAPTURE */',captureSource)+')();').toString('base64'));}
catch(error){console.error(error.message.slice(0,2000));process.exitCode=1;}
