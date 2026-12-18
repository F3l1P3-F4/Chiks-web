// A06.1: un único Chromium aislado. Reutiliza CDP/servidor de F04, sin consultas reales.
// --before conserva referencia previa; --production verifica out bajo /Chiks-web.
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a06')");

async function verify() {
  const a = await new Page().init();
  const before = process.argv.includes('--before');
  const captureIntermediate = process.argv.includes('--capture-intermediate');
  const accessibility = process.argv.includes('--accessibility');
  const report = { production, before, views: [], profiles: [], routes: [], console: [] };
  const expected = {
    'clubes-y-equipos': ['conjuntos-deportivos', 'remeras-personalizadas', 'botineros', 'banderas-deportivas'],
    comercios: ['vinilos', 'marquesinas', 'vidrieras', 'ploteo-vehicular'],
    eventos: ['banners', 'stands-y-carteleria', 'tazas', 'gorras'],
    empresas: ['remeras-personalizadas', 'regalos-empresariales', 'buzos-y-hoodies', 'tazas'],
    obras: ['lonas', 'banners', 'stands-y-carteleria'],
  };
  const inventory = JSON.parse(await fs.readFile('docs/a03-a05/inventario.json', 'utf8'));
  a.ws.addEventListener('message', event => {
    const m = JSON.parse(event.data);
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) report.console.push(m.params.args.map(x => x.value ?? x.description).join(' '));
  });
  async function settleImages() {
    await a.eval("document.querySelectorAll('main img').forEach(i=>i.loading='eager');Promise.all([...document.querySelectorAll('main img')].map(i=>i.decode().catch(()=>{}))).then(()=>true)");
  }
  async function capture(name) {
    // El full-page de CDP puede quitar la barra del sistema y cambiar el ancho
    // después de medir. Ocultarla antes y medir el DOM evita recortes/colas blancas.
    await a.send('Emulation.setScrollbarsHidden', { hidden: true });
    try {
      await a.eval("document.activeElement?.blur();scrollTo({top:0,behavior:'instant'});document.querySelectorAll('img').forEach(i=>i.loading='eager');Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(()=>document.fonts.ready).then(()=>true)");
      const measure = () => a.eval("({width:innerWidth,height:document.documentElement.scrollHeight,footerBottom:document.querySelector('body>footer').getBoundingClientRect().bottom+scrollY})");
      await a.eval("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))).then(()=>true)");
      let size = await measure();
      let picture;
      for (let attempt = 0; attempt < 3; attempt++) {
        assert(Math.abs(size.height - size.footerBottom) < 2);
        picture = await a.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: size.width, height: size.height, scale: 1 } });
        const after = await measure();
        if (after.height === size.height) break;
        assert(attempt < 2, 'El tamaño de captura no se estabilizó');
        size = after;
      }
      await fs.writeFile(path.join(dir, 'capturas', name + '.png'), Buffer.from(picture.data, 'base64'));
      return { name, ...size };
    } finally { await a.send('Emulation.setScrollbarsHidden', { hidden: false }); }
  }
  async function signature(route, width) {
    await a.goto(route, width); await settleImages();
    return a.eval(`(()=>{const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y+scrollY,width:r.width,height:r.height}};const cards=[...document.querySelectorAll('main [class*=profileCard]')];return{width:innerWidth,h1:document.querySelector('main h1').innerText,overflow:document.documentElement.scrollWidth>innerWidth,cards:cards.map(e=>({box:box(e),title:e.querySelector('h3').innerText,color:getComputedStyle(e).borderColor,radius:getComputedStyle(e).borderRadius,titleSize:getComputedStyle(e.querySelector('h3')).fontSize,links:[...e.querySelectorAll('a')].map(a=>({text:a.innerText,href:a.getAttribute('href')}))})),products:[...document.querySelectorAll('[data-product]')].map(e=>e.dataset.product),groups:[...document.querySelectorAll('[data-commercial-group] strong')].map(e=>e.innerText)}})()`);
  }
  try {
    if (accessibility) {
      await a.goto('/soluciones', 390);
      const metrics = await a.eval(`(()=>{
        const luminance=c=>{const values=c.match(/[\\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return values[0]*.2126+values[1]*.7152+values[2]*.0722};
        const selectors=['[data-profile-title]','[data-profile-title]+span','[data-profile-action]','[data-solution-product] strong','[data-solution-product] strong+span','#productos-perfil-title+p'];
        const contrasts=selectors.flatMap(s=>[...document.querySelectorAll(s)].map(e=>{let ancestor=e;while(ancestor&&getComputedStyle(ancestor).backgroundColor==='rgba(0, 0, 0, 0)')ancestor=ancestor.parentElement;const foreground=getComputedStyle(e).color,background=getComputedStyle(ancestor).backgroundColor;const a=luminance(foreground),b=luminance(background);return{text:e.textContent.trim(),foreground,background,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)}}));
        return{contrasts,targets:[...document.querySelectorAll('[data-solution-profile],[data-solution-product],#productos-por-perfil button,#productos-por-perfil [data-button-variant]')].map(e=>({name:e.getAttribute('aria-label')??e.textContent.trim(),width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))};
      })()`);
      assert(metrics.contrasts.every(item=>item.ratio>=4.5)); assert(metrics.targets.every(item=>item.width>=44&&item.height>=44));
      await a.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      metrics.reducedMotion = await a.eval("[...document.querySelectorAll('[data-solution-profile],[data-solution-product]')].every(e=>getComputedStyle(e).transitionDuration==='0s')");
      assert(metrics.reducedMotion);
      await fs.writeFile(path.join(dir, 'a06.1-accesibilidad.json'), JSON.stringify(metrics, null, 2) + '\n');
      console.log(JSON.stringify({contrasts:metrics.contrasts.length,minContrast:Math.min(...metrics.contrasts.map(i=>i.ratio)),targets:metrics.targets.length,reducedMotion:metrics.reducedMotion})); return;
    }
    if (captureIntermediate) {
      const captures = [];
      for (const width of [320, 390, 768, 1024, 1440]) {
        await a.goto('/soluciones', width); captures.push(await capture('a06.1-' + width));
        if ([390, 1440].includes(width)) { await a.click('[data-solution-profile=obras]'); captures.push(await capture('a06.1-obras-' + width)); }
      }
      await fs.writeFile(path.join(dir, 'a06.1-capturas.json'), JSON.stringify(captures, null, 2) + '\n');
      console.log('Siete capturas validadas contra el tamaño real del documento.'); return;
    }
    if (before) {
      for (const width of [1440, 390]) {
        await a.goto('/soluciones', width); await capture('a06.1-antes-' + width);
        report.views.push({ width, home: await signature('/', width), catalog: await signature('/productos', width) });
      }
      await fs.writeFile(path.join(dir, 'a06.1-antes.json'), JSON.stringify(report, null, 2) + '\n');
      console.log('Referencia previa y dos capturas conservadas.'); return;
    }
    for (const width of (production ? [390, 1440] : [320, 390, 768, 1024, 1440])) {
      await a.goto('/soluciones', width); await settleImages();
      const view = await a.eval(`(()=>{const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y+scrollY,width:r.width,height:r.height}};return{width:innerWidth,title:document.querySelector('main h1').innerText,description:document.querySelector('[data-solutions-intro]').innerText,overflow:document.documentElement.scrollWidth>innerWidth,cards:[...document.querySelectorAll('[data-solution-profile]')].map(e=>({id:e.dataset.solutionProfile,title:e.querySelector('[data-profile-title]').innerText,box:box(e),image:box(e.querySelector('img')),loaded:!!e.querySelector('img').naturalWidth,fit:getComputedStyle(e.querySelector('img')).objectFit,actionBottom:e.querySelector('[data-profile-action]').getBoundingClientRect().bottom+scrollY,pressed:e.getAttribute('aria-pressed')}))}})()`);
      assert.equal(view.title, '¿Qué querés hacer?'); assert.equal(view.description, 'Encontrá productos y servicios para darle forma a tu idea.');
      assert.deepEqual(view.cards.map(c => c.title), ['Clubes y Equipos', 'Comercio', 'Eventos', 'Empresas', 'Obras']);
      assert(!view.overflow); assert(view.cards.every(c => c.loaded && c.fit === 'cover' && c.box.height >= 44));
      if (width >= 1280) { assert(view.cards.every(c => Math.abs(c.box.y - view.cards[0].box.y) < 1)); assert(view.cards.every(c => Math.abs(c.box.height - view.cards[0].box.height) < 1)); assert(view.cards.every(c => Math.abs(c.actionBottom - view.cards[0].actionBottom) < 1)); }
      if (width < 640) assert(view.cards.every(c => c.image.width < c.box.width / 2 && c.box.width > c.box.height));
      report.views.push(view);
      for (const [id, products] of Object.entries(expected)) {
        await a.click(`[data-solution-profile="${id}"]`);
        await a.wait(`document.querySelector('[data-solution-results]')?.dataset.solutionResults==='${id}'&&document.activeElement.id==='productos-perfil-title'`);
        const result = await a.eval("({ids:[...document.querySelectorAll('[data-solution-product]')].map(e=>e.dataset.solutionProduct),links:[...document.querySelectorAll('[data-solution-product]')].map(e=>({id:e.dataset.solutionProduct,href:e.getAttribute('href')})),overflow:document.documentElement.scrollWidth>innerWidth,pressed:[...document.querySelectorAll('[data-solution-profile][aria-pressed=true]')].map(e=>e.dataset.solutionProfile)})");
        // A06.3 conserva las asociaciones originales en primer lugar y amplía el carrusel.
        assert.deepEqual(result.ids.slice(0, products.length), products);
        assert.equal(new Set(result.ids).size, result.ids.length);
        if (id === 'obras') assert(!result.ids.includes('microperforados'));
        assert.deepEqual(result.pressed, [id]); assert(!result.overflow);
        for (const link of result.links) assert.equal(link.href, base + inventory.products.find(p => p.slug === link.id).href);
        await a.text('Cambiar perfil'); assert.equal(await a.eval('document.activeElement.dataset.solutionProfile'), id);
        report.profiles.push({ width, id, ...result });
      }
    }
    await a.goto('/soluciones', 390);
    await a.eval("document.querySelector('[data-solution-profile=comercios]').focus();true");
    assert(await a.eval("getComputedStyle(document.activeElement).outlineStyle!=='none'"));
    await a.key('Enter', 13); await a.wait("document.activeElement.id==='productos-perfil-title'&&document.querySelector('[data-solution-results]').dataset.solutionResults==='comercios'");
    await a.key('Tab', 9); assert(await a.eval("document.activeElement.textContent.trim()==='Cambiar perfil'&&getComputedStyle(document.activeElement).outlineStyle!=='none'"));
    await a.key('Enter', 13); assert.equal(await a.eval('document.activeElement.dataset.solutionProfile'), 'comercios');
    await a.key('Enter', 13); await a.wait("document.activeElement.id==='productos-perfil-title'");
    await a.eval("document.querySelector('[data-solution-product]').focus();true"); await a.key('Enter', 13);
    await a.wait(`location.pathname==='${base}/productos/ficha/vinilos'`);
    report.keyboard = 'Enter selecciona, foco en resultados, Tab llega a Cambiar perfil, retorno al selector, enlace a ficha funcional';
    const unique = [...new Set(Object.values(expected).flat())];
    for (const id of unique) { const route = inventory.products.find(p => p.slug === id).href; const r = await fetch(origin + base + route); assert(r.ok); report.routes.push({ route, status: r.status }); }
    for (const id of Object.keys(expected)) { const r = await fetch(origin + base + '/soluciones/' + id); assert(r.ok); report.routes.push({ route: '/soluciones/' + id, status: r.status }); }
    if (!production) {
      const baseline = JSON.parse(await fs.readFile(path.join(dir, 'a06.1-antes.json'), 'utf8'));
      for (const width of [1440, 390]) {
        const original = baseline.views.find(v => v.width === width);
        assert.deepEqual(await signature('/', width), original.home, 'Inicio cambió a ' + width);
        assert.deepEqual(await signature('/productos', width), original.catalog, 'Catálogo cambió a ' + width);
        await a.goto('/soluciones', width); await capture('a06.1-' + width);
        await a.click('[data-solution-profile=obras]'); await capture('a06.1-obras-' + width);
      }
      report.regression = 'Inicio y Catálogo: mismas dimensiones, textos, enlaces, colores y radios de referencia en 390/1440';
    }
    assert.equal(a.errors.length, 0); assert.equal(report.console.length, 0); report.passed = true;
    console.log(JSON.stringify({ production, views: report.views.length, selections: report.profiles.length, routes: report.routes.length, errors: a.errors.length, passed: true }));
  } catch (error) {
    report.passed = false; report.failure = String(error);
    report.screen = await a.eval("({url:location.href,width:innerWidth,focus:document.activeElement?.outerHTML,text:document.querySelector('main')?.innerText})");
    throw error;
  } finally {
    if (!before && !captureIntermediate && !accessibility) await fs.writeFile(path.join(dir, production ? 'a06.1-produccion.json' : 'a06.1-pruebas.json'), JSON.stringify(report, null, 2) + '\n');
    await a.close(); if (server) await new Promise(resolve => server.close(resolve));
  }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nawait (' + verify.toString() + ')();').toString('base64')); }
catch (error) { console.error(error.message.slice(0, 2200)); process.exitCode = 1; }
