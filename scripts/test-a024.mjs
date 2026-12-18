// Migración A02.4: un Chromium aislado, sin envíos ni datos personales.
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a02.4')");

async function verify() {
  const { createHash } = await import('node:crypto');
  const a = await new Page().init();
  const visualOnly = process.argv.includes('--visual-only');
  const report = { production, views: [], checks: [], routes: [], consoleErrors: [] };
  const hashes = new Map();
  a.ws.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      report.consoleErrors.push(message.params.args.map(arg => arg.value ?? arg.description ?? '').join(' '));
    }
  });
  async function imageHash(url) {
    if (!hashes.has(url)) {
      const response = await fetch(url);
      assert.equal(response.status, 200, url);
      hashes.set(url, createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'));
    }
    return hashes.get(url);
  }
  async function ready() {
    await a.wait("!!document.querySelector('#opciones h2')");
    await a.eval("Promise.all([...document.querySelectorAll('#opciones img,button[data-category] img')].map(i=>i.decode().catch(()=>{}))).then(()=>document.fonts.ready).then(()=>true)");
  }
  async function measure() {
    await a.eval('scrollTo(0,0);true');
    return a.eval(`(()=>{
      const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y+scrollY,w:r.width,h:r.height}};
      const panel=document.getElementById('opciones'),selector=document.querySelector('nav[aria-label="Elegí una categoría del catálogo"]');
      return{width:innerWidth,category:panel.querySelector('h2').textContent,description:panel.querySelector('header p').textContent,panel:box(panel),selector:box(selector),
        pressed:[...document.querySelectorAll('button[data-category][aria-pressed=true]')].map(e=>e.dataset.category),
        mosaics:[...document.querySelectorAll('button[data-category]')].map(e=>({box:box(e),images:[...e.querySelectorAll('img')].map(i=>({src:i.src,position:getComputedStyle(i).objectPosition})),nameFits:e.querySelector('[class*=category-name]').scrollWidth<=e.querySelector('[class*=category-name]').clientWidth})),
        products:[...panel.querySelectorAll('[data-product]')].map(e=>({id:e.dataset.product,title:e.querySelector('h4').textContent,href:e.getAttribute('href'),photo:e.querySelector('img')?.src,box:box(e),thumb:box(e.querySelector('a>span,span')),descriptions:e.querySelectorAll('p').length,titleFits:e.querySelector('h4').scrollWidth<=e.querySelector('h4').clientWidth,pictogram:[...e.querySelectorAll('svg[data-product-placeholder] path,svg[data-product-placeholder] rect,svg[data-product-placeholder] circle,svg.product-placeholder path,svg.product-placeholder rect,svg.product-placeholder circle')].map(s=>s.outerHTML)})),
        broken:[...document.querySelectorAll('#opciones img,button[data-category] img')].filter(i=>!i.complete||!i.naturalWidth).length,
        overflow:document.documentElement.scrollWidth>innerWidth,internalScroll:panel.scrollHeight>panel.clientHeight+1,
        ctaColor:getComputedStyle(panel.querySelector('footer a')).color};})()`);
  }
  async function shot(name) {
    await a.eval('document.activeElement?.blur();scrollTo(0,0);true');
    const image = await a.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await fs.writeFile(path.join(dir, 'capturas', name + '.png'), Buffer.from(image.data, 'base64'));
  }
  try {
    if (process.argv.includes('--navigation-only')) {
      await a.goto('/', 390);
      await a.click('button[aria-controls="menu-movil"]');
      await a.click(`#menu-movil a[href="${base}/productos"]`); await ready();
      assert(!await a.eval("!!document.getElementById('menu-movil')"));
      await a.click('[data-category=merchandising]'); await a.click('[data-category=grafica]');
      await a.eval('history.back();true');
      await a.wait("document.querySelector('[data-active-category]').dataset.activeCategory==='merchandising'");
      await a.goto('/productos#grafica', 390); await ready();
      await a.wait("document.querySelector('[data-active-category]').dataset.activeCategory==='grafica'");
      await a.eval("document.querySelector('[data-product=lonas]').focus();true"); await a.key('Enter', 13);
      await a.wait(`location.pathname==='${base}/productos/ficha/lonas'`);
      await a.goto('/productos', 390); await ready();
      const seam = await a.eval("(()=>{const root=document.querySelector('[data-catalog-mosaic]').getBoundingClientRect(),footer=document.querySelector('body>footer').getBoundingClientRect();return footer.top-root.bottom})()");
      assert(Math.abs(seam) < 1, 'Separación antes del Footer');
      assert.equal(a.errors.length, 0); assert.equal(report.consoleErrors.length, 0);
      report.checks = ['Header móvil abre el nuevo catálogo y cierra el menú', 'Atrás recupera la categoría anterior', 'Ancla #grafica conservada', 'Enter abre Lonas', 'Continuidad con Footer sin franja vacía'];
      await fs.writeFile(path.join(dir, production ? 'navegacion-produccion.json' : 'navegacion-desarrollo.json'), JSON.stringify(report, null, 2) + '\n');
      console.log(JSON.stringify({ production, checks: report.checks }));
      return;
    }
    let reference;
    if (production || visualOnly) reference = JSON.parse(await fs.readFile(path.join(dir, 'desarrollo.json'), 'utf8'));
    else {
      reference = { views: [] };
      for (const width of [320, 390, 768, 1024, 1280, 1440]) {
        await a.send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
        await a.send('Page.navigate', { url: 'http://localhost:3214/' });
        await ready();
        for (const category of ['indumentaria', 'merchandising', 'grafica']) {
          await a.click(`[data-category="${category}"]`); await ready();
          const view = await measure(); reference.views.push({ ...view, slug: category });
          if (width === 1440 || width === 390 && category === 'indumentaria') await shot(`prototipo-${category}-${width}`);
        }
      }
    }
    let stored;
    if (!visualOnly) {
      await a.goto('/mi-consulta', 390);
      await a.eval("localStorage.setItem('las-chikas-design:consulta:v1',JSON.stringify({version:1,items:[{id:'tazas',name:'Tazas',path:'/productos/ficha/tazas',quantity:30,notes:'Prueba aislada A02.4'}]}));true");
      await a.goto('/mi-consulta', 390); await a.wait("!!document.querySelector('[data-selection-key]')");
      stored = await a.items();
    }
    const union = new Set();
    for (const width of [320, 390, 768, 1024, 1280, 1440]) {
      await a.goto('/productos', width); await ready();
      const token = await a.eval('window.__pageToken');
      for (const category of ['indumentaria', 'merchandising', 'grafica']) {
        await a.click(`[data-category="${category}"]`); await ready();
        const view = await measure();
        const expected = reference.views.find(v => v.width === width && v.slug === category);
        assert.deepEqual(view.products.map(p => [p.id, p.title]), expected.products.map(p => [p.id, p.title]));
        assert.equal(view.description, expected.description); assert.deepEqual(view.pressed, [category]);
        assert.equal(view.products.filter(p => p.photo).length, expected.products.filter(p => p.photo).length);
        assert(!view.overflow); assert(!view.internalScroll); assert.equal(view.broken, 0);
        assert(view.products.every(p => p.descriptions === 0 && p.titleFits)); assert(view.mosaics.every(m => m.nameFits));
        assert.equal(view.ctaColor, 'rgb(255, 255, 255)');
        assert.equal(await a.eval('window.__pageToken'), token, 'Cambio de categoría recarga el documento');
        for (let i = 0; i < view.mosaics.length; i++) {
          assert(Math.abs(view.mosaics[i].box.w - expected.mosaics[i].box.w) < 2);
          assert.equal(view.mosaics[i].box.h, expected.mosaics[i].box.h);
          assert.deepEqual(view.mosaics[i].images.map(p => p.position), expected.mosaics[i].images.map(p => p.position));
          for (let n = 0; n < 2; n++) assert.equal(await imageHash(view.mosaics[i].images[n].src), await imageHash(expected.mosaics[i].images[n].src));
        }
        for (let i = 0; i < view.products.length; i++) {
          const p = view.products[i], old = expected.products[i]; union.add(p.id);
          assert.equal(p.href, production ? base + old.href : old.href.replace('http://localhost:3000', ''));
          if (p.photo) assert.equal(await imageHash(p.photo), await imageHash(old.photo));
          if (!p.photo) assert.deepEqual(p.pictogram, old.pictogram);
        }
        report.views.push({ ...view, slug: category });
        if (width === 1440 || width === 390 && category === 'indumentaria') await shot(`${production ? 'produccion' : 'integrado'}-${category}-${width}`);
      }
    }
    assert.equal(union.size, 23);
    if (visualOnly) {
      assert.equal(a.errors.length, 0); assert.equal(report.consoleErrors.length, 0);
      report.checks = ['18 vistas con los estilos finales', '23 tarjetas y encuadres conservados', 'Fotos idénticas por SHA-256', 'Sin desbordes ni errores JavaScript'];
      await fs.writeFile(path.join(dir, production ? 'visual-produccion.json' : 'visual-desarrollo.json'), JSON.stringify(report, null, 2) + '\n');
      console.log(JSON.stringify({ production, visualOnly, views: report.views.length, checks: report.checks }));
      return;
    }
    await a.goto('/productos', 390); await ready();
    await a.eval("document.querySelector('[data-category=grafica]').focus();true"); await a.key('Tab', 9);
    assert.equal(await a.eval('document.activeElement.dataset.product'), 'remeras-personalizadas');
    assert(await a.eval("getComputedStyle(document.activeElement).outlineStyle!=='none'"));
    await a.eval("document.querySelector('[data-category=merchandising]').focus();true"); await a.key('Enter', 13);
    await a.wait("document.querySelector('[data-active-category]').dataset.activeCategory==='merchandising'");
    assert.equal(await a.eval('document.activeElement.dataset.category'), 'merchandising');
    await a.eval("document.querySelector('[data-category=grafica]').focus();true"); await a.key(' ', 32);
    await a.wait("document.querySelector('[data-active-category]').dataset.activeCategory==='grafica'");
    await a.send('Page.reload'); await ready(); await a.wait("document.querySelector('[data-active-category]').dataset.activeCategory==='grafica'");
    await a.click('[data-category=indumentaria]'); await a.click('#opciones details summary');
    assert.equal(await a.eval("document.querySelectorAll('#opciones details a').length"), 5);
    await a.eval("document.querySelector('[data-product=remeras-personalizadas] img').src='" + origin + base + "/recurso-inexistente-a024.webp';true");
    await a.wait("!!document.querySelector('[data-product=remeras-personalizadas] [data-product-placeholder]')");
    const routes = [...new Set(report.views.flatMap(v => v.products.map(p => p.href)))];
    for (const route of [...routes, ...['indumentaria','merchandising','grafica'].map(s => base + '/productos/' + s), ...['egresados','deportiva','empresarial','bandas','personalizada'].map(s => base + '/productos/ficha/' + s)]) {
      const response = await fetch(origin + route); assert.equal(response.status, 200, route); report.routes.push({ route, status: response.status });
    }
    await a.goto('/', 1440);
    await a.click(`header nav a[href="${base}/productos"]`); await ready();
    assert(await a.eval("!!document.querySelector('[data-catalog-mosaic]')"));
    await a.click('[data-category=merchandising]'); await a.click('[data-product=tazas]');
    await a.wait(`location.pathname==='${base}/productos/ficha/tazas'`);
    await a.goto('/mi-consulta', 390); await a.wait("!!document.querySelector('[data-selection-key]')"); assert.deepEqual(await a.items(), stored);
    await a.goto('/productos', 390); await ready();
    await a.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    assert(await a.eval("[...document.querySelectorAll('[data-product],button[data-category]')].every(e=>getComputedStyle(e).transitionDuration==='0s')"));
    assert.equal(a.errors.length, 0); assert.equal(report.consoleErrors.length, 0, report.consoleErrors.join('\n'));
    report.checks = ['23 fichas: 3/11/9; 7 fotos y 16 pictogramas', '18 vistas sin desbordes; mosaicos y encuadres conservados', 'Recursos idénticos al prototipo y pictogramas equivalentes', 'Tab/Enter/Espacio, foco y recarga de categoría', 'Fallback ante error de imagen', '31 rutas existentes y navegación desde Header', 'Mi consulta anterior conservada', 'Movimiento reducido y ausencia de errores JavaScript'];
    await fs.writeFile(path.join(dir, production ? 'produccion.json' : 'desarrollo.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify({ production, views: report.views.length, routes: report.routes.length, checks: report.checks }));
  } finally { await a.close(); if (server) await new Promise(resolve => server.close(resolve)); }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nawait (' + verify.toString() + ')();').toString('base64')); }
catch (error) { console.error(error.message.slice(0, 1800)); process.exitCode = 1; }
