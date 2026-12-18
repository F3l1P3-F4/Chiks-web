// Navegación dirigida; reutiliza el navegador aislado de F04 y sólo datos sintéticos.
// F04_CDP_URL selecciona el navegador. --production verifica out con /Chiks-web.
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
const output = process.env.CATALOG_NAV_OUTPUT_DIR ?? 'docs/a03-a05/a03-a05.4';
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", `path.resolve(${JSON.stringify(output)})`);

async function verify() {
  const a = await new Page().init();
  const report = { production, navigation: [], direct: [], products: [], oldPages: [], contexts: [], consultation: [], consoleErrors: [] };
  const inventory = JSON.parse(await fs.readFile('docs/a03-a05/inventario.json', 'utf8'));
  const categories = ['indumentaria', 'merchandising', 'grafica'];
  const labels = { indumentaria: ['Egresados', 'Deportiva', 'Empresarial', 'Bandas', 'Personalizada'], merchandising: ['General', 'Deportiva'], grafica: ['Impresión ecosolvente', 'Cartelería y servicios'] };
  const key = 'las-chikas-design:consulta:v1';
  a.ws.addEventListener('message', event => {
    const m = JSON.parse(event.data);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') report.consoleErrors.push(m.params.args.map(x => x.value ?? x.description).join(' '));
  });
  async function selected(category) {
    await a.wait(`document.readyState==='complete'&&location.pathname==='${base}/productos'&&new URLSearchParams(location.search).get('categoria')==='${category}'&&document.querySelector('[data-active-category]')?.dataset.activeCategory==='${category}'`);
    await a.eval('document.fonts.ready.then(() => true)');
    const state = await a.eval(`({category:document.querySelector('[data-active-category]').dataset.activeCategory, products:[...document.querySelectorAll('[data-product]')].map(e=>({id:e.dataset.product,href:e.getAttribute('href')})),groups:[...document.querySelectorAll('[data-commercial-group] strong')].map(e=>e.textContent),groupActions:document.querySelector('[data-commercial-groups]').querySelectorAll('a,button,[tabindex],[role=button]').length,overflow:document.documentElement.scrollWidth>innerWidth})`);
    assert.equal(state.groupActions, 0); assert(!state.overflow); assert.deepEqual(state.groups, labels[category]);
    const expected = inventory.products.filter(p => p.category === category);
    assert.equal(state.products.length, expected.length);
    for (const item of state.products) assert.equal(item.href, base + expected.find(p => p.slug === item.id).href);
    return state;
  }
  async function headerCategory(category, mobile) {
    const menu = mobile ? 'menu-movil' : 'submenu-productos';
    if (!await a.eval(`!!document.getElementById('${menu}')`)) await a.click(`button[aria-controls="${menu}"]`);
    await a.click(`#${menu} a[href="${base}/productos?categoria=${category}"]`);
    const state = await selected(category);
    await a.wait(`!document.getElementById('${menu}')`);
    report.navigation.push({ width: mobile ? 390 : 1440, ...state, menuClosed: true });
  }
  try {
    for (const width of [1440, 390]) {
      await a.goto('/', width);
      await a.click(`main a[href="${base}/productos"]`);
      await a.wait(`location.pathname==='${base}/productos'&&!!document.querySelector('[data-active-category]')`);
      report.navigation.push({ width, homeToCatalog: true });
      // Cambios sucesivos sobre la misma ruta: no basta una carga directa.
      for (const category of categories) await headerCategory(category, width < 1280);
      const menu = width < 1280 ? 'menu-movil' : 'submenu-productos';
      await a.eval(`document.querySelector('button[aria-controls="${menu}"]').focus();true`);
      await a.key('Enter', 13); await a.wait(`!!document.getElementById('${menu}')`);
      await a.eval(`document.querySelector('#${menu} a[href="${base}/productos?categoria=merchandising"]').focus();true`);
      assert(await a.eval("getComputedStyle(document.activeElement).outlineStyle!=='none'"));
      await a.key('Escape', 27); await a.wait(`!document.getElementById('${menu}')`);
      assert.equal(await a.eval('document.activeElement.getAttribute("aria-controls")'), menu);
      await a.key('Enter', 13); await a.wait(`!!document.getElementById('${menu}')`);
      await a.eval(`document.querySelector('#${menu} a[href="${base}/productos?categoria=merchandising"]').focus();true`);
      await a.key('Enter', 13); await selected('merchandising');
      await a.wait(`!document.getElementById('${menu}')`);
      report.navigation.push({ width, keyboard: 'Enter navega; Escape devuelve foco al control; menú cerrado' });
    }
    for (const category of categories) {
      await a.send('Page.navigate', { url: `${origin}${base}/productos?categoria=${category}` });
      const state = await selected(category); report.direct.push(state);
      for (const product of inventory.products.filter(p => p.category === category)) {
        const response = await fetch(origin + base + product.href); assert(response.ok, product.href);
        const html = await response.text();
        assert(!html.includes(`href="${base}/productos/${category}"`), 'Breadcrumb general antiguo: ' + product.href);
        assert(html.includes(`href="${base}/productos?categoria=${category}"`), 'Falta retorno general: ' + product.href);
        report.products.push({ id: product.slug, status: response.status, breadcrumb: 'catálogo con categoría' });
      }
    }
    assert.equal(new Set(report.products.map(p => p.id)).size, 23);
    for (const route of ['/productos/indumentaria', '/productos/merchandising', '/productos/grafica', ...['egresados', 'deportiva', 'empresarial', 'bandas', 'personalizada'].map(s => '/productos/ficha/' + s)]) {
      const response = await fetch(origin + base + route); assert(response.ok, route);
      report.oldPages.push({ route, status: response.status });
    }
    await a.goto('/nosotros', 1440);
    for (const category of categories) assert(await a.eval(`!!document.querySelector('main a[href="${base}/productos?categoria=${category}"]')`));
    report.contexts.push('Nosotros: tres accesos generales directos');
    for (const profile of ['clubes-y-equipos', 'empresas', 'comercios', 'eventos', 'obras']) {
      const html = await (await fetch(origin + base + '/soluciones/' + profile)).text();
      const category = ['clubes-y-equipos', 'empresas'].includes(profile) ? 'indumentaria' : 'grafica';
      assert(html.includes(`href="${base}/productos?categoria=${category}"`), profile);
    }
    report.contexts.push('Soluciones: cinco accesos generales directos');
    await a.goto('/', 390);
    for (const href of ['/productos/merchandising#articulos-clubes', '/productos/merchandising#articulos-generales', '/productos/grafica#carteleria-servicios', '/productos/grafica#impresion-ecosolvente', '/productos/ficha/deportiva', '/productos/ficha/empresarial']) assert(await a.eval(`!!document.querySelector('main a[href="${base + href}"]')`), href);
    assert.equal(await a.eval(`document.querySelectorAll('main a[href="${base}/productos?categoria=grafica"]').length`), 2);
    report.contexts.push('Inicio: dos accesos generales actualizados; enlaces específicos conservados');
    if (!production) {
      await a.goto('/productos', 390); await a.eval(`localStorage.removeItem('${key}')`); await a.goto('/productos', 390);
      await a.click('[data-product="remeras-personalizadas"]');
      await a.wait("!!document.getElementById('guiada-remeras-personalizadas-ficha-next')");
      const shirt = 'guiada-remeras-personalizadas-ficha';
      await a.click('#' + shirt + '-next'); await a.fill('#' + shirt + '-quantity', 20); await a.click('#' + shirt + '-next');
      await a.fill('#' + shirt + '-notes', 'Prueba de navegación A03–A05.4'); await a.click('#' + shirt + '-next');
      await a.text('Agregar a mi consulta'); await a.wait(`JSON.parse(localStorage.getItem('${key}')).items.length===1`);
      await a.click('header a[href$="/mi-consulta"]'); await a.wait(`location.pathname==='${base}/mi-consulta'&&!!document.querySelector('[data-selection-key]')`);
      const first = (await a.items())[0]; assert.equal(first.quantity, 20); assert.equal(first.notes, 'Prueba de navegación A03–A05.4');
      await a.send('Page.reload', { ignoreCache: true }); await a.wait("!!document.querySelector('[data-selection-key]')"); assert.deepEqual((await a.items())[0], first);
      await a.click('li[data-selection-key] a[href*="#configuracion="]'); await a.wait(`!!document.getElementById('${shirt}-next')`);
      await a.click('#' + shirt + '-next'); assert.equal(await a.eval(`document.getElementById('${shirt}-quantity').value`), '20');
      await a.fill('#' + shirt + '-quantity', 25); await a.click('#' + shirt + '-next'); await a.click('#' + shirt + '-next'); await a.text('Guardar cambios');
      await a.wait(`location.pathname==='${base}/mi-consulta'`); assert.equal((await a.items())[0].quantity, 25);
      await a.text('Seguir explorando productos'); await a.wait(`location.pathname==='${base}/productos'`);
      await a.click('[data-category="grafica"]'); await selected('grafica'); await a.click('[data-product="lonas"]');
      const lona = 'guiada-lonas-ficha'; await a.wait(`!!document.getElementById('${lona}-next')`);
      await a.click('#' + lona + '-next'); await a.click('#' + lona + '-measure-known');
      await a.fill('#' + lona + '-width', 200); await a.fill('#' + lona + '-height', 100); await a.fill('#' + lona + '-quantity', 2);
      await a.click('#' + lona + '-next'); await a.fill('#' + lona + '-notes', 'Lona de prueba de navegación'); await a.click('#' + lona + '-next');
      await a.text('Agregar a mi consulta'); await a.wait(`JSON.parse(localStorage.getItem('${key}')).items.length===2`);
      await a.click('header a[href$="/mi-consulta"]'); await a.wait(`location.pathname==='${base}/mi-consulta'&&document.querySelectorAll('[data-selection-key]').length===2`);
      const items = await a.items();
      assert.equal(items.find(i => i.id === 'remeras-personalizadas').quantity, 25); assert.equal(items.find(i => i.id === 'lonas').quantity, 2);
      assert(await a.eval("document.querySelector('main').textContent.includes('200')&&document.querySelector('main').textContent.includes('100')"));
      report.consultation.push({ remeras: '20 → recarga → edición a 25', lonas: '200 × 100 cm, cantidad 2', storedProducts: items.length, configuration: items.map(i => i.configuration) });
    }
    assert.equal(a.errors.length, 0); assert.equal(report.consoleErrors.length, 0);
    console.log(JSON.stringify({ production, navigation: report.navigation.length, direct: report.direct.length, products: report.products.length, oldPages: report.oldPages.length, contexts: report.contexts.length, consultation: report.consultation.length, errors: a.errors.length }));
  } catch (error) {
    report.failure = String(error);
    report.screen = await a.eval("({url:location.href,category:document.querySelector('[data-active-category]')?.dataset.activeCategory,buttons:[...document.querySelectorAll('main button')].filter(e=>e.checkVisibility()).map(e=>({id:e.id,text:e.textContent,disabled:e.disabled})),text:document.querySelector('main')?.innerText})");
    throw error;
  } finally {
    report.exceptions = a.errors;
    await fs.writeFile(path.join(dir, production ? 'navegacion-produccion.json' : 'navegacion-desarrollo.json'), JSON.stringify(report, null, 2) + '\n');
    await a.close(); if (server) await new Promise(resolve => server.close(resolve));
  }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nawait (' + verify.toString() + ')();').toString('base64')); }
catch (error) { console.error(error.message.slice(0, 1600)); process.exitCode = 1; }
