// Validación dirigida a las miniaturas del catálogo; un solo navegador aislado.
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a02.6')");

async function verify() {
  const before = process.argv.includes('--before');
  const baseline = before ? null : JSON.parse(await fs.readFile(path.join(dir, 'antes.json'), 'utf8'));
  const a = await new Page().init();
  const report = { views: [], routes: [], checks: [] };
  try {
    for (const width of [320, 390, 1440]) {
      await a.goto('/productos', width);
      await a.wait("!!document.querySelector('[data-catalog-mosaic]')");
      for (const category of ['indumentaria', 'merchandising', 'grafica']) {
        await a.click(`[data-category="${category}"]`);
        await a.wait(`document.querySelector('[data-active-category]').dataset.activeCategory==='${category}'`);
        await a.eval("Promise.all([...document.querySelectorAll('[data-product] img')].map(i=>i.decode().catch(()=>{}))).then(()=>document.fonts.ready).then(()=>true)");
        await a.eval('scrollTo(0,0);true');
        const view = await a.eval(`(()=>{
          const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y+scrollY,w:r.width,h:r.height}};
          const root=document.querySelector('[data-catalog-mosaic]');
          return{width:innerWidth,category:document.querySelector('[data-active-category]').dataset.activeCategory,
            mosaic:[...root.querySelectorAll('button[data-category]')].map(e=>({category:e.dataset.category,box:box(e),images:[...e.querySelectorAll('img')].map(i=>({src:i.src,position:getComputedStyle(i).objectPosition}))})),
            cards:[...root.querySelectorAll('[data-product]')].map(e=>({id:e.dataset.product,title:e.querySelector('h4').textContent,href:e.getAttribute('href'),box:box(e),photo:e.querySelector('img')?.src,photoFit:e.querySelector('img')?getComputedStyle(e.querySelector('img')).objectFit:null,photoPosition:e.querySelector('img')?getComputedStyle(e.querySelector('img')).objectPosition:null,photoTransform:e.querySelector('img')?getComputedStyle(e.querySelector('img')).transform:null,guide:!!e.querySelector('[data-image-guide]'),guideName:e.querySelector('[data-image-guide]')?.getAttribute('aria-label'),guideText:e.querySelector('[data-image-guide]')?.textContent,titleFits:e.querySelector('h4').scrollWidth<=e.querySelector('h4').clientWidth})),
            missingLabel:root.innerText.includes('Sin foto'),broken:[...root.querySelectorAll('img')].filter(i=>!i.complete||!i.naturalWidth).length,overflow:document.documentElement.scrollWidth>innerWidth};})()`);
        if (!before) {
          const old = baseline.views.find(v => v.width === width && v.category === category);
          assert.deepEqual(view.mosaic, old.mosaic);
          assert(!view.missingLabel); assert(!view.overflow); assert.equal(view.broken, 0);
          for (let i = 0; i < view.cards.length; i++) {
            const card = view.cards[i], prior = old.cards[i];
            for (const field of ['id', 'title', 'href', 'photo', 'photoFit', 'photoPosition', 'photoTransform']) assert.deepEqual(card[field], prior[field]);
            assert.deepEqual(card.box, prior.box); assert(card.titleFits);
            if (!card.photo) { assert(card.guide); assert(card.guideName.startsWith('Imagen guía ilustrativa de ')); assert.equal(card.guideText, ''); }
          }
        }
        report.views.push(view);
        if (!before && (width === 1440 || width === 390 && category === 'merchandising')) {
          await a.eval('document.activeElement?.blur();true');
          const screenshot = await a.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
          await fs.writeFile(path.join(dir, 'capturas', category + '-' + width + '.png'), Buffer.from(screenshot.data, 'base64'));
        }
      }
    }
    if (!before) {
      const cards = report.views.filter(v => v.width === 1440).flatMap(v => v.cards);
      assert.equal(new Set(cards.map(c => c.id)).size, 23); assert.equal(cards.filter(c => c.photo).length, 7); assert.equal(cards.filter(c => c.guide).length, 16);
      for (const card of cards) { const r = await fetch(origin + card.href); assert.equal(r.status, 200); report.routes.push({ href: card.href, status: r.status }); }
      await a.goto('/productos', 390); await a.wait("!!document.querySelector('[data-product]')");
      await a.eval("document.querySelector('[data-category=grafica]').focus();true"); await a.key('Tab', 9);
      assert.equal(await a.eval('document.activeElement.dataset.product'), 'remeras-personalizadas');
      assert(await a.eval("getComputedStyle(document.activeElement).outlineStyle!=='none'"));
      await a.key('Enter', 13); await a.wait("location.pathname==='/productos/indumentaria/remeras-personalizadas'");
      await a.goto('/productos', 390); await a.wait("!!document.querySelector('[data-product]')");
      await a.eval("document.querySelector('[data-product=remeras-personalizadas] img').src='/imagen-inexistente-a026.webp';true");
      await a.wait("!!document.querySelector('[data-product=remeras-personalizadas] [data-image-guide]')");
      assert(!await a.eval("document.querySelector('[data-catalog-mosaic]').innerText.includes('Sin foto')"));
      report.checks = ['23 tarjetas: siete fotos reales y dieciséis guías', 'Nueve vistas sin Sin foto, textos extra ni desbordes', 'Mosaico, dimensiones, destinos y fotografías sin cambios', '23 fichas HTTP 200', 'Tab, foco visible y Enter', 'Error de fotografía muestra guía sin texto de ausencia'];
      assert.equal(a.errors.length, 0);
    }
    await fs.writeFile(path.join(dir, before ? 'antes.json' : 'pruebas.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify({ before, views: report.views.length, routes: report.routes.length, checks: report.checks }));
  } finally { await a.close(); }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nawait (' + verify.toString() + ')();').toString('base64')); }
catch (error) { console.error(error.message.slice(0, 1500)); process.exitCode = 1; }
