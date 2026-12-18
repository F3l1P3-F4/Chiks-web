// Comprobaciones de la documentación y de la comparación; no modifica el catálogo.
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('../../scripts/test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a02.7')");
async function verify() {
  const a = await new Page().init();
  const report = { preview: [], catalog: [], checks: [] };
  try {
    for (const width of [320, 390, 1440]) {
      await a.send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
      await a.send('Page.navigate', { url: 'http://localhost:3215/' });
      await a.wait("document.querySelectorAll('[data-sample]').length===4");
      await a.eval("Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(()=>true)");
      const view = await a.eval("(()=>{const box=e=>{const r=e.getBoundingClientRect();return{w:r.width,h:r.height}};return{width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,broken:[...document.images].filter(i=>!i.complete||!i.naturalWidth).length,pairs:[...document.querySelectorAll('[data-sample]')].map(e=>({slug:e.dataset.sample,current:box(e.querySelector('.current .thumb')),proposed:box(e.querySelector('.proposed .thumb')),sampleSize:[e.querySelector('.proposed img').naturalWidth,e.querySelector('.proposed img').naturalHeight],titleFits:[...e.querySelectorAll('h3')].every(t=>t.scrollWidth<=t.clientWidth)}))}})()");
      assert(!view.overflow); assert.equal(view.broken, 0);
      for (const pair of view.pairs) {
        assert.deepEqual(pair.current, pair.proposed); assert.deepEqual(pair.sampleSize, [1254, 1254]); assert(pair.titleFits);
        assert.deepEqual(pair.proposed, width === 320 ? { w: 68, h: 80 } : width === 390 ? { w: 80, h: 80 } : { w: 88, h: 88 });
      }
      report.preview.push(view);
      if (width === 390 || width === 1440) {
        await a.eval('scrollTo(0,0);true');
        const height = await a.eval('document.documentElement.scrollHeight');
        const shot = await a.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height, scale: 1 } });
        await fs.writeFile(path.join(dir, 'capturas', 'comparacion-' + width + '.png'), Buffer.from(shot.data, 'base64'));
      }
    }
    await a.eval("document.getElementById('size').focus();true"); await a.key('End', 35);
    await a.wait("document.querySelector('main').dataset.size==='68'");
    assert(await a.eval("getComputedStyle(document.activeElement).outlineStyle!=='none'"));
    await a.key('Tab', 9); assert(await a.eval("document.activeElement.classList.contains('card')"));
    await a.eval("document.querySelector('summary').focus();true"); await a.key(' ', 32); assert(await a.eval("document.querySelector('details').open"));
    await a.goto('/productos', 390);
    for (const category of ['indumentaria', 'merchandising', 'grafica']) {
      await a.click('[data-category="' + category + '"]');
      await a.wait("document.querySelector('[data-active-category]').dataset.activeCategory==='" + category + "'");
      report.catalog.push(await a.eval("({category:document.querySelector('[data-active-category]').dataset.activeCategory,ids:[...document.querySelectorAll('[data-product]')].map(e=>e.dataset.product),photos:document.querySelectorAll('[data-product] img').length,guides:document.querySelectorAll('[data-image-guide]').length})"));
    }
    assert.equal(new Set(report.catalog.flatMap(c => c.ids)).size, 23);
    assert.equal(report.catalog.reduce((n,c) => n + c.photos, 0), 7); assert.equal(report.catalog.reduce((n,c) => n + c.guides, 0), 16);
    assert.equal(a.errors.length, 0);
    report.checks = ['Cuatro propuestas cargadas', 'Comparación en marcos 88×88, 80×80 y 68×80', 'Sin desbordes a 320, 390 y 1440 px', 'Selector y detalles operables por teclado con foco visible', 'Catálogo conserva 23 tarjetas, 7 fotografías y 16 guías', 'Ninguna excepción JavaScript'];
    await fs.writeFile(path.join(dir, 'pruebas.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report));
  } finally { await a.close(); }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nawait (' + verify.toString() + ')();').toString('base64')); }
catch (error) { console.error(error.message.slice(0, 1500)); process.exitCode = 1; }
