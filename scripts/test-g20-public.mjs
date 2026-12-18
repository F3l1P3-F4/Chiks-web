// G20: navegación pública en Chromium aislado; sin datos personales ni envíos.
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
let prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/git/g20')");
for (const [before, after] of [
  ["const production=process.argv.includes('--production');", 'const production=false;'],
  ["const origin=production?'http://localhost:3111':process.env.F04_SITE_URL??'http://localhost:3000';", "const origin='https://f3l1p3-f4.github.io';"],
  ["const base=production?'/Chiks-web':'';", "const base='/Chiks-web';"],
]) { if (!prefix.includes(before)) throw Error('Revisar el soporte de pruebas F04.'); prefix = prefix.replace(before, after); }

async function verify() {
  const a = await new Page().init();
  const report = { catalog: [], solutions: [], galleries: [], products: [], resources: [], errors: [] };
  const profiles = ['clubes-y-equipos', 'comercios', 'eventos', 'empresas', 'obras'];
  const galleries = ['indumentaria-personalizada', 'grafica-comercial', 'produccion-de-eventos', 'merchandising-personalizado', 'grafica-para-obras'];
  const products = new Set(), resources = new Set();
  a.ws.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') report.errors.push('Error de consola');
  });
  async function resourcesAndLayout() {
    assert(!await a.eval('document.documentElement.scrollWidth>innerWidth'));
    const urls = await a.eval("[...document.querySelectorAll('img[src],script[src],link[rel=stylesheet]')].map(e=>e.getAttribute('src')??e.getAttribute('href')).filter(u=>u?.startsWith('/Chiks-web/_next/'))");
    urls.forEach(url => resources.add(url));
  }
  try {
    for (const width of [1440, 390]) {
      await a.goto('/productos', width);
      for (const id of ['indumentaria', 'merchandising', 'grafica']) {
        await a.click(`[data-category="${id}"]`);
        await a.wait(`document.querySelector('[data-active-category]')?.dataset.activeCategory==='${id}'`);
        const links = await a.eval("[...document.querySelectorAll('[data-product]')].map(e=>e.getAttribute('href'))");
        links.forEach(href => products.add(href));
        assert.equal(links.length, id === 'indumentaria' ? 3 : id === 'merchandising' ? 11 : 9);
        assert.equal(await a.eval("document.querySelectorAll('[data-commercial-groups] a,[data-commercial-groups] button').length"), 0);
        await resourcesAndLayout(); report.catalog.push({ width, id, count: links.length });
      }
      await a.goto('/soluciones', width);
      for (const id of profiles) {
        await a.click(`[data-solution-profile="${id}"]`);
        await a.wait(`document.querySelector('[data-solution-results]')?.dataset.solutionResults==='${id}'`);
        const state = await a.eval("(()=>{const c=document.querySelector('[data-solution-carousel]');return{perPage:+c.dataset.perPage,pages:+c.dataset.pages,products:[...c.querySelectorAll('[data-solution-product]')].map(e=>e.dataset.solutionProduct),dots:c.querySelectorAll('button[aria-label^=\"Ir a la página\"]').length}})()");
        assert.equal(state.perPage, width === 1440 ? 3 : 1); assert.equal(state.dots, Math.ceil(state.products.length / state.perPage));
        if (id === 'obras') assert(!state.products.includes('microperforados'));
        await a.click('[data-solution-carousel] button[aria-label="Página siguiente de productos"]');
        await a.wait("document.querySelector('[data-solution-carousel]').dataset.currentPage==='2'");
        await a.click('[data-solution-carousel] button[aria-label^="Ir a la página"]:last-child');
        await a.wait(`document.querySelector('[data-solution-carousel]').dataset.currentPage==='${state.pages}'`);
        assert(await a.eval("document.querySelector('[data-solution-carousel] button[aria-label=\"Página siguiente de productos\"]').disabled"));
        await resourcesAndLayout(); report.solutions.push({ width, id, ...state, arrows: true, dotsWorking: true });
      }
      await a.goto('/trabajos-realizados', width);
      assert.equal(await a.eval("document.querySelectorAll('[data-work-link]').length"), 5);
      for (const id of galleries) {
        await a.click(`[data-work-link="${id}"]`);
        await a.wait(`location.pathname==='${base}/trabajos-realizados/${id}'&&document.getElementById('galeria-estado')?.textContent==='Estamos trabajando en su visualización.'`);
        await resourcesAndLayout();
        await a.click('main a[data-button-variant=outline]');
        await a.wait(`location.pathname==='${base}/trabajos-realizados'`);
        report.galleries.push({ width, id, opened: true, returned: true });
      }
    }
    assert.equal(products.size, 23);
    for (const href of products) { const r = await fetch(origin + href); assert.equal(r.status, 200, href); report.products.push({ href, status: r.status }); }
    for (const resource of resources) { const r = await fetch(origin + resource); assert.equal(r.status, 200, resource); report.resources.push({ path: resource, status: r.status }); }
    assert.equal(report.errors.length, 0); assert.equal(a.errors.length, 0);
    report.passed = true;
    console.log(JSON.stringify({ passed: true, catalog: report.catalog.length, solutionProfiles: report.solutions.length, galleries: report.galleries.length, products: report.products.length, resources: report.resources.length, errors: 0 }));
  } catch (error) { report.passed = false; report.failure = error.message; throw error; }
  finally { await fs.writeFile(path.join(dir, 'pruebas-publicas.json'), JSON.stringify(report, null, 2) + '\n'); await a.close(); }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nawait (' + verify.toString() + ')();').toString('base64')); }
catch (error) { console.error(error.message.slice(0, 1600)); process.exitCode = 1; }
