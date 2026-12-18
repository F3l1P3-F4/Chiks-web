// Validación dirigida del catálogo. No guarda consultas ni abre WhatsApp.
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a03-a05/a03-a05.2')");
async function verify() {
  const a = await new Page().init();
  const inventory = JSON.parse(await fs.readFile('docs/a03-a05/inventario.json', 'utf8'));
  const report = { views: [], links: [], keyboard: [], configurations: [] };
  const labels = {
    indumentaria: ['Egresados', 'Deportiva', 'Empresarial', 'Bandas', 'Personalizada'],
    merchandising: ['General', 'Deportiva'],
    grafica: ['Impresión ecosolvente', 'Cartelería y servicios'],
  };
  try {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await a.goto('/productos', width);
      for (const category of ['indumentaria', 'merchandising', 'grafica']) {
        await a.click(`[data-category="${category}"]`);
        await a.wait(`document.querySelector('[data-active-category]').dataset.activeCategory==='${category}'`);
        await a.eval("Promise.all([...document.querySelectorAll('[data-product] img')].map(i=>i.decode().catch(()=>{}))).then(()=>true)");
        const view = await a.eval(`(()=>{const section=document.querySelector('[data-commercial-groups]');const y=e=>e.getBoundingClientRect().top+scrollY;return{width:innerWidth,category:${JSON.stringify(category)},overflow:document.documentElement.scrollWidth>innerWidth,title:section.querySelector('h3').textContent,groupY:y(section),lastProductBottom:Math.max(...[...document.querySelectorAll('[data-product]')].map(e=>e.getBoundingClientRect().bottom+scrollY)),groups:[...section.querySelectorAll('[data-commercial-group]')].map(e=>({id:e.dataset.commercialGroup,title:e.querySelector('a>span,strong').childNodes[0].textContent,href:e.querySelector('a')?.getAttribute('href'),count:e.querySelector('.unused')?.textContent??e.querySelector('div>span')?.textContent,interactive:e.querySelectorAll('a,button,[tabindex]').length})),products:[...document.querySelectorAll('[data-product]')].map(e=>({id:e.dataset.product,title:e.querySelector('h4').textContent,href:e.getAttribute('href'),loaded:!!e.querySelector('img')?.naturalWidth,fit:getComputedStyle(e.querySelector('img')).objectFit}))}})()`);
        assert(!view.overflow); assert(view.groupY > view.lastProductBottom);
        assert.deepEqual(view.groups.map(g => g.title), labels[category]);
        const expected = inventory.products.filter(p => p.category === category);
        assert.equal(view.products.length, expected.length);
        for (const p of view.products) {
          const old = expected.find(x => x.slug === p.id); assert(old);
          assert.equal(p.title, old.title); assert.equal(p.href, base + old.href); assert(p.loaded); assert.equal(p.fit, 'contain');
        }
        if (category === 'indumentaria') assert.equal(view.groups.filter(g => g.href).length, 5);
        else { assert(view.groups.every(g => g.interactive === 0)); assert.deepEqual(view.groups.map(g => g.count), category === 'merchandising' ? ['7 productos', '4 productos'] : ['5 productos', '4 productos']); }
        report.views.push(view);
        if (width === 390 || width === 1440) {
          const clip = await a.eval("(()=>{const r=document.getElementById('opciones').getBoundingClientRect();return{x:r.x,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()");
          const shot = await a.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip });
          await fs.writeFile(path.join(dir, 'capturas', `${category}-${width}.png`), Buffer.from(shot.data, 'base64'));
        }
      }
    }
    await a.goto('/productos', 390);
    await a.eval("[...document.querySelectorAll('[data-product]')].at(-1).focus();true");
    await a.key('Tab', 9);
    assert(await a.eval("document.activeElement.closest('[data-commercial-group]')?.dataset.commercialGroup==='egresados'&&getComputedStyle(document.activeElement).outlineStyle!=='none'"));
    await a.key('Enter', 13); await a.wait(`location.pathname==='${base}/productos/ficha/egresados'`);
    report.keyboard.push('Tab y foco visible en líneas; Enter abre Egresados');
    for (const p of inventory.products) { const r = await fetch(origin + base + p.href); assert(r.ok); report.links.push({ id: p.slug, status: r.status }); }
    for (const route of ['/productos/indumentaria/remeras-personalizadas', '/productos/ficha/lonas']) {
      await a.goto(route, 390); await a.wait("!!document.querySelector('[id$=\"ficha-next\"]')");
      report.configurations.push({ route, guided: true });
    }
    assert.equal(a.errors.length, 0);
    await fs.writeFile(path.join(dir, 'pruebas.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify({ views: report.views.length, links: report.links.length, keyboard: report.keyboard, configurations: report.configurations, errors: a.errors.length }));
  } finally { await a.close(); }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nawait (' + verify.toString() + ')();').toString('base64')); }
catch (error) { console.error(error.message.slice(0, 1600)); process.exitCode = 1; }
