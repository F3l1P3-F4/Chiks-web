// Auditoría A07.1: sólo lee producción y escribe evidencia en esta carpeta.
import fs from 'node:fs/promises';
const source = await fs.readFile('scripts/test-f04-integration.mjs', 'utf8');
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a07')");
const a06 = await fs.readFile('scripts/test-a061.mjs', 'utf8');
const captureSource = a06.slice(a06.indexOf('  async function capture(name)'), a06.indexOf('  async function signature('));

async function audit() {
  const a = await new Page().init();
  const report = { views: [], console: [], exceptions: [], links: [] };
  let phase = 'inicio';
  /* CAPTURE */
  a.ws.addEventListener('message', event => {
    const m = JSON.parse(event.data);
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) report.console.push({ phase, type: m.params.type, text: m.params.args.map(x => x.value ?? x.description).join(' ') });
  });
  try {
    for (const width of [320, 390, 768, 1024, 1440]) {
      phase = 'trabajos-' + width;
      await a.goto('/trabajos-realizados', width);
      await a.eval("document.querySelectorAll('main img').forEach(i=>i.loading='eager');Promise.all([...document.querySelectorAll('main img')].map(i=>i.decode().catch(()=>{}))).then(()=>true)");
      const view = await a.eval(`(()=>{
        const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y+scrollY,width:r.width,height:r.height,bottom:r.bottom+scrollY}};
        const grid=document.querySelector('main ul'),h1=document.querySelector('main h1'),cta=[...document.querySelectorAll('main a')].find(e=>e.textContent.includes('Consultar en Contacto'));
        return{width:innerWidth,contentWidth:document.documentElement.clientWidth,h1:{text:h1.innerText,box:box(h1),font:getComputedStyle(h1).fontFamily,fontSize:getComputedStyle(h1).fontSize,color:getComputedStyle(h1).color,lineHeight:getComputedStyle(h1).lineHeight},grid:{box:box(grid),columns:getComputedStyle(grid).gridTemplateColumns,gap:getComputedStyle(grid).gap},images:[...grid.querySelectorAll('img')].map(e=>{const r=e.getBoundingClientRect(),scale=Math.max(r.width/e.naturalWidth,r.height/e.naturalHeight);return{alt:e.alt,src:e.getAttribute('src'),loaded:!!e.naturalWidth,naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight,box:box(e),frame:box(e.closest('li')),fit:getComputedStyle(e).objectFit,position:getComputedStyle(e).objectPosition,visibleWidthFraction:r.width/scale/e.naturalWidth,visibleHeightFraction:r.height/scale/e.naturalHeight}}),visibleCaptions:grid.querySelectorAll('figcaption,h2,h3,p').length,imageLinks:grid.querySelectorAll('a,button').length,cta:{text:cta.textContent.trim(),href:cta.getAttribute('href'),box:box(cta)},overflow:document.documentElement.scrollWidth>innerWidth,mainText:document.querySelector('main').innerText};
      })()`);
      report.views.push(view);
      assert.equal(view.images.length, 5); assert(view.images.every(i => i.loaded && i.fit === 'cover')); assert(!view.overflow);
      assert.equal(view.cta.href, '/contacto');
      if ([390, 1440].includes(width)) await capture('a07.1-' + width);
    }
    phase = 'teclado';
    await a.goto('/trabajos-realizados', 390);
    await a.eval("document.querySelector('main nav a').focus();true");
    const mainFocusOrder = [await a.eval('document.activeElement.textContent.trim()')];
    await a.key('Tab', 9); mainFocusOrder.push(await a.eval('document.activeElement.textContent.trim()'));
    assert(await a.eval("document.activeElement.textContent.includes('Consultar en Contacto')&&getComputedStyle(document.activeElement).outlineStyle!=='none'"));
    report.keyboard = { mainFocusOrder, focusVisible: true };
    await a.key('Enter', 13); await a.wait("location.pathname==='/contacto'");
    report.contact = await a.eval("({url:location.pathname,text:document.querySelector('main').innerText,channels:[...document.querySelectorAll('main a')].map(e=>({text:e.textContent.trim(),href:e.getAttribute('href')}))})");
    for (const width of [390, 1440]) {
      phase = 'navegacion-' + width;
      await a.goto('/', width);
      if (width < 1280) await a.click('button[aria-controls="menu-movil"]');
      await a.click('header a[href="/trabajos-realizados"]');
      await a.wait("location.pathname==='/trabajos-realizados'");
      if (width < 1280) await a.wait("!document.getElementById('menu-movil')");
      report.links.push({ width, header: 'correcto', mobileClosed: width < 1280 ? true : null });
    }
    const contact = await fetch(origin + '/contacto'); assert(contact.ok);
    report.exceptions = a.errors;
    report.completed = true;
    console.log(JSON.stringify({views:report.views.length,images:report.views[0].images.length,overflow:report.views.some(v=>v.overflow),console:report.console,exceptions:a.errors.length,contact:contact.status}));
  } catch (error) { report.failure = error.message; process.exitCode = 1; }
  finally { await fs.writeFile(path.join(dir, 'a07.1-pruebas.json'), JSON.stringify(report, null, 2) + '\n'); await a.close(); }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nawait (' + audit.toString().replace('/* CAPTURE */', captureSource) + ')();').toString('base64')); }
catch (error) { console.error(error.message); process.exitCode = 1; }
