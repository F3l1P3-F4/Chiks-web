import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('../../scripts/test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()')).replace("path.resolve('docs/f04-final')", "path.resolve('docs/a02.8')");
async function verify() {
  const a = await new Page().init();
  const before = process.argv.includes('--before');
  const report = { before, production, views: [], links: [] };
  try {
    for (const width of (before ? [390, 1440] : production ? [390] : [320, 390, 768, 1024, 1440])) {
      await a.goto('/productos', width);
      for (const category of ['indumentaria', 'merchandising', 'grafica']) {
        await a.click('[data-category="' + category + '"]');
        await a.wait("document.querySelector('[data-active-category]').dataset.activeCategory==='" + category + "'");
        await a.eval("Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(()=>true)");
        const view = await a.eval("(()=>({width:innerWidth,category:document.querySelector('[data-active-category]').dataset.activeCategory,overflow:document.documentElement.scrollWidth>innerWidth,missingText:document.querySelector('[data-catalog-mosaic]').innerText.includes('Sin foto'),products:[...document.querySelectorAll('[data-product]')].map(e=>{const i=e.querySelector('img');return{id:e.dataset.product,title:e.querySelector('h4').textContent,href:e.getAttribute('href'),src:i?.currentSrc,loaded:!!i?.naturalWidth,alt:i?.alt,fit:i?getComputedStyle(i).objectFit:null,transform:i?getComputedStyle(i).transform:null,ratio:i?.naturalWidth/i?.naturalHeight}})}))() ");
        assert(!view.overflow); assert(!view.missingText);
        if (!before) for (const p of view.products) {assert(p.loaded);assert(p.alt.includes('ilustrativa'));assert.equal(p.fit,'contain');assert.equal(p.transform,'none');assert.equal(p.ratio,1);}
        report.views.push(view);
        if (!production && (width === 390 || width === 1440) && (before || category !== 'indumentaria' || width === 1440)) {
          await a.eval("document.querySelector('#opciones').scrollIntoView({block:'start'});true");
          const shot = await a.send('Page.captureScreenshot', {format:'png',captureBeyondViewport:false});
          await fs.writeFile(path.join(dir,'capturas',`${before?'antes':'despues'}-${category}-${width}.png`),Buffer.from(shot.data,'base64'));
        }
      }
    }
    const products = report.views.filter(v=>v.width===(before||production?390:320)).flatMap(v=>v.products);
    assert.equal(new Set(products.map(p=>p.id)).size,23);
    if (!before) {
      const prior=JSON.parse(await fs.readFile(path.join(dir,'antes.json'),'utf8')).views.filter(v=>v.width===390).flatMap(v=>v.products);
      assert.deepEqual(products.map(({id,title,href})=>({id,title,href:base?href.slice(base.length):href})),prior.map(({id,title,href})=>({id,title,href})));
      for (const p of products) {const response=await fetch(origin+p.href);report.links.push({id:p.id,status:response.status});assert(response.ok);}
      await a.goto('/productos',390);
      await a.eval("document.querySelector('[data-category=merchandising]').focus();true");
      await a.key(' ',32);await a.wait("document.querySelector('[data-active-category]').dataset.activeCategory==='merchandising'");
      await a.eval("document.querySelector('[data-product]').focus();true");
      assert(await a.eval("document.activeElement.matches('[data-product]') && getComputedStyle(document.activeElement).outlineStyle!=='none'"));
      await a.key('Enter',13);await a.wait("!document.querySelector('[data-catalog-mosaic]') && !!document.querySelector('main h1')");
      report.keyboard=true;
    }
    assert.equal(a.errors.length,0);
    await fs.writeFile(path.join(dir,before?'antes.json':production?'pruebas-produccion.json':'pruebas.json'),JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify({before,views:report.views.length,products:products.length,links:report.links.length,keyboard:report.keyboard,errors:a.errors.length}));
  } finally {await a.close();if(server)await new Promise(r=>server.close(r));}
}
try {await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nawait ('+verify.toString()+')();').toString('base64'));}
catch(error){console.error(error.message.slice(0,1800));process.exitCode=1;}
