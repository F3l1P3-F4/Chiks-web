// Verificación visual y de navegación; no escribe consultas ni abre WhatsApp.
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a03-a05/a03-a05.2b')");
async function verify() {
  const a = await new Page().init();
  const inventory = JSON.parse(await fs.readFile('docs/a03-a05/inventario.json', 'utf8'));
  const report = { production, views: [], links: [], oldPages: [], keyboard: [] };
  const labels = { indumentaria: ['Egresados', 'Deportiva', 'Empresarial', 'Bandas', 'Personalizada'], merchandising: ['General', 'Deportiva'], grafica: ['Impresión ecosolvente', 'Cartelería y servicios'] };
  try {
    for (const width of (production ? [1280] : [320, 390, 768, 1024, 1280, 1440])) {
      await a.goto('/productos', width);
      for (const category of ['indumentaria', 'merchandising', 'grafica']) {
        await a.click(`[data-category="${category}"]`);
        await a.wait(`document.querySelector('[data-active-category]').dataset.activeCategory==='${category}'`);
        await a.eval("Promise.all([...document.querySelectorAll('#todos-los-productos img')].map(i=>i.decode().catch(()=>{}))).then(()=>true)");
        const view = await a.eval(`(()=>{const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y+scrollY,bottom:r.bottom+scrollY,width:r.width,height:r.height}};const w=document.getElementById('todos-los-productos'),p=document.getElementById('opciones'),g=document.querySelector('[data-commercial-groups]');return{width:innerWidth,category:${JSON.stringify(category)},mosaics:box(w.firstElementChild),panel:box(p),tiles:[...w.querySelectorAll('[data-category]')].map(box),overflow:document.documentElement.scrollWidth>innerWidth,groups:[...g.querySelectorAll('[data-commercial-group] strong')].map(e=>e.textContent),groupActions:g.querySelectorAll('a,button,svg,[tabindex],[role=button]').length,groupCursors:[...g.querySelectorAll('li div')].map(e=>getComputedStyle(e).cursor),removedCTA:!p.innerText.includes('Ver categoría completa'),products:[...p.querySelectorAll('[data-product]')].map(e=>({id:e.dataset.product,title:e.querySelector('h4').textContent,href:e.getAttribute('href')})),images:[...w.querySelectorAll('img')].map(e=>({loaded:!!e.naturalWidth,fit:getComputedStyle(e).objectFit}))}})()`);
        assert(!view.overflow); assert(view.removedCTA); assert.equal(view.groupActions, 0); assert(view.groupCursors.every(c=>c!=='pointer')); assert.deepEqual(view.groups, labels[category]);
        assert(view.images.every(i=>i.loaded && ['cover','contain'].includes(i.fit)));
        const expected = inventory.products.filter(p=>p.category===category);
        assert.equal(view.products.length, expected.length);
        for(const p of view.products){const old=expected.find(x=>x.slug===p.id);assert(old);assert.equal(p.title,old.title);assert.equal(p.href,base+old.href);}
        if(width>=1280){assert(Math.abs(view.mosaics.y-view.panel.y)<1);assert(Math.abs(view.mosaics.bottom-view.panel.bottom)<1);for(const tile of view.tiles){assert(Math.abs(tile.y-view.panel.y)<1);assert(Math.abs(tile.bottom-view.panel.bottom)<1);}}
        else assert(view.panel.y>=view.mosaics.bottom);
        report.views.push(view);
        if(!production&&(width===390||width===1440)){
          const clip=await a.eval("(()=>{const r=document.getElementById('todos-los-productos').getBoundingClientRect();return{x:r.x,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()");
          const shot=await a.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip});
          await fs.writeFile(path.join(dir,'capturas',`${category}-${width}.png`),Buffer.from(shot.data,'base64'));
        }
      }
    }
    await a.goto('/productos',390);await a.eval("document.querySelector('[data-category=grafica]').focus();true");await a.key('Tab',9);
    assert(await a.eval("document.activeElement.matches('[data-product]')&&getComputedStyle(document.activeElement).outlineStyle!=='none'"));
    await a.key('Enter',13);await a.wait(`location.pathname==='${base}/productos/indumentaria/remeras-personalizadas'`);
    report.keyboard.push('Tab llega a una tarjeta funcional con foco visible; Enter abre Remeras');
    for(const p of inventory.products){const r=await fetch(origin+base+p.href);assert(r.ok);report.links.push({id:p.slug,status:r.status});}
    for(const category of Object.keys(labels)){const r=await fetch(origin+base+'/productos/'+category);assert(r.ok);report.oldPages.push({category,status:r.status});}
    assert.equal(a.errors.length,0);
    await fs.writeFile(path.join(dir,production?'pruebas-produccion.json':'pruebas.json'),JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify({production,views:report.views.length,aligned:report.views.filter(v=>v.width>=1280).map(v=>({width:v.width,category:v.category,height:v.panel.height})),links:report.links.length,oldPages:report.oldPages.length,errors:a.errors.length}));
  } finally {await a.close();if(server)await new Promise(r=>server.close(r));}
}
try {await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nawait ('+verify.toString()+')();').toString('base64'));}
catch(error){console.error(error.message.slice(0,1600));process.exitCode=1;}
