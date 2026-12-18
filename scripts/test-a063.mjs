// A06.3: un Chromium aislado, datos de navegación sin consultas ni envíos.
// Reutiliza el servidor estático y CDP de F04. Ejecutar con --production.
import fs from 'node:fs/promises';
const support = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = support.slice(0, support.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a06/a06.3')");

async function verify() {
  const a = await new Page().init();
  const motionOnly = process.argv.includes('--motion-only');
  const report = { profiles: [], responsive: [], routes: [], keyboard: [], motion: {}, captures: [], console: [] };
  const inventory = JSON.parse(await fs.readFile('docs/a03-a05/inventario.json', 'utf8'));
  const valid = new Set(inventory.products.map(product => base + product.href));
  const seen = new Set();
  const ids = ['clubes-y-equipos', 'comercios', 'eventos', 'empresas', 'obras'];
  const carousel = '[data-solution-carousel]';
  const list = `${carousel} ul`;
  const previous = `${carousel} button[aria-label="Página anterior de productos"]`;
  const next = `${carousel} button[aria-label="Página siguiente de productos"]`;
  const dots = `${carousel} button[aria-label^="Ir a la página"]`;
  let phase = 'inicio';
  a.ws.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(message.params.type))
      report.console.push({ phase, type: message.params.type, text: message.params.args.map(x => x.value ?? x.description).join(' ') });
  });
  const activePage = async page => {
    await a.wait(`document.querySelector('${carousel}')?.dataset.currentPage==='${page}'`);
    await a.wait(`(()=>{const c=document.querySelector('${carousel}'),u=c.querySelector('ul'),i=(+c.dataset.currentPage-1)*(+c.dataset.perPage),target=Math.min(u.scrollWidth-u.clientWidth,u.children[i].offsetLeft-u.children[0].offsetLeft);return Math.abs(u.scrollLeft-target)<2})()`);
  };
  async function state() {
    return a.eval(`(()=>{const c=document.querySelector('${carousel}'),u=c.querySelector('ul'),r=u.getBoundingClientRect();return{width:innerWidth,perPage:+c.dataset.perPage,page:+c.dataset.currentPage,pages:+c.dataset.pages,dots:c.querySelectorAll('button[aria-label^="Ir a la página"]').length,activeDots:c.querySelectorAll('[aria-current=true]').length,previous:c.querySelector('button[aria-label="Página anterior de productos"]').disabled,next:c.querySelector('button[aria-label="Página siguiente de productos"]').disabled,scroll:u.scrollLeft,overflow:document.documentElement.scrollWidth>innerWidth,visible:[...u.querySelectorAll('a')].filter(e=>{const b=e.getBoundingClientRect();return b.left>=r.left-2&&b.right<=r.right+2}).length,products:[...u.querySelectorAll('a')].map(e=>({id:e.dataset.solutionProduct,href:e.getAttribute('href'),loaded:!!e.querySelector('img')?.naturalWidth,fit:getComputedStyle(e.querySelector('img')).objectFit})),targets:[...c.querySelectorAll('button')].map(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))}})()`);
  }
  async function choose(id) {
    await a.click(`[data-solution-profile="${id}"]`);
    await a.wait(`document.querySelector('[data-solution-results]')?.dataset.solutionResults==='${id}'`);
    await a.eval("document.querySelectorAll('[data-solution-product] img').forEach(i=>i.loading='eager');Promise.all([...document.querySelectorAll('[data-solution-product] img')].map(i=>i.decode())).then(()=>true)");
    await activePage(1);
  }
  async function capture(name, region = false) {
    await a.send('Page.bringToFront');
    const clip = await a.eval(region
      ? "(()=>{const r=document.querySelector('[data-solution-carousel]').getBoundingClientRect();return{x:r.x,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()"
      : "({x:0,y:0,width:innerWidth,height:document.documentElement.scrollHeight,scale:1})");
    const picture = await a.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !region, clip });
    const destination = path.join(dir, name + '.png');
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, Buffer.from(picture.data, 'base64'));
    return name + '.png';
  }
  try {
    if (!motionOnly) {
    for (const width of [1440, 390]) {
      await a.goto('/soluciones', width);
      for (const id of ids) {
        phase = `${id}-${width}`;
        await choose(id);
        const before = await state();
        assert.equal(before.perPage, width === 1440 ? 3 : 1);
        assert.equal(before.pages, Math.ceil(before.products.length / before.perPage));
        assert.equal(before.dots, before.pages); assert.equal(before.activeDots, 1);
        assert.equal(before.visible, before.perPage); assert(before.previous && !before.next && !before.overflow);
        assert(before.products.every(product => product.loaded && product.fit === 'contain' && valid.has(product.href)));
        assert.equal(new Set(before.products.map(product => product.id)).size, before.products.length);
        assert(before.targets.every(target => target.width >= 44 && target.height >= 44));
        if (id === 'obras') assert(!before.products.some(product => product.id === 'microperforados'));
        before.products.forEach(product => seen.add(product.href));
        await a.click(next); await activePage(2);
        await a.click(`${dots}:last-child`); await activePage(before.pages);
        const last = await state(); assert(last.next && !last.previous && !last.overflow);
        const lastCardVisible = await a.eval(`(()=>{const u=document.querySelector('${list}'),r=u.getBoundingClientRect(),b=u.lastElementChild.getBoundingClientRect();return b.right<=r.right+2&&b.left>=r.left-2})()`);
        assert(lastCardVisible, 'La última ficha no es visible');
        await a.click(previous); await activePage(before.pages - 1);
        await a.click(`${dots}:first-child`); await activePage(1);
        report.profiles.push({ id, width, count: before.products.length, perPage: before.perPage, pages: before.pages, arrows: true, dots: true, lastCardVisible, overflow: false });
      }
      await choose(ids[0]);
      report.captures.push(await capture(`capturas/a06.3-${width}`));
    }
    for (const width of [320, 768, 1024]) {
      phase = `responsive-${width}`; await a.goto('/soluciones', width); await choose(ids[0]);
      const current = await state();
      assert.equal(current.perPage, width < 640 ? 1 : width < 1000 ? 2 : 3);
      assert.equal(current.visible, current.perPage); assert(!current.overflow);
      assert.equal(current.dots, Math.ceil(current.products.length / current.perPage));
      report.responsive.push(current);
    }
    phase = 'teclado'; await a.goto('/soluciones', 390); await choose(ids[0]);
    await a.eval("document.querySelector('button[class*=changeProfile]').focus()");
    await a.key('Tab', 9);
    assert(await a.eval(`document.activeElement===document.querySelector('${list}')&&getComputedStyle(document.activeElement).outlineStyle!=='none'`));
    await a.key('ArrowRight', 39); await activePage(2);
    await a.key('End', 35); const length = (await state()).pages; await activePage(length);
    await a.key('Home', 36); await activePage(1);
    for (let index = 0; index < length; index++) {
      await a.key('Tab', 9);
      const focused = await a.eval(`(()=>{const e=document.activeElement,r=e.getBoundingClientRect(),v=document.querySelector('${list}').getBoundingClientRect();return{id:e.dataset.solutionProduct,outline:getComputedStyle(e).outlineStyle,visible:r.left>=v.left-2&&r.right<=v.right+2}})()`);
      assert(focused.id && focused.outline !== 'none' && focused.visible); report.keyboard.push(focused);
    }
    await a.key('Tab', 9); assert(await a.eval(`document.activeElement===document.querySelector('${previous}')`));
    await a.key('Tab', 9); assert(await a.eval(`document.activeElement===document.querySelector('${dots}')`));
    await a.key('Enter', 13); await activePage(1);
    phase = 'tactil';
    await a.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    await a.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 1000, deviceScaleFactor: 1, mobile: true });
    await a.eval(`document.querySelector('${list}').scrollIntoView({block:'center',behavior:'instant'})`);
    const point = await a.eval(`(()=>{const r=document.querySelector('${list}').getBoundingClientRect();return{x:r.right-25,y:r.y+r.height/2,end:r.left+25}})()`);
    await a.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: point.x, y: point.y, id: 1 }] });
    for (let step = 1; step <= 6; step++) {
      await a.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x + (point.end - point.x) * step / 6, y: point.y, id: 1 }] });
      await pause(35);
    }
    await a.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await a.wait(`+document.querySelector('${carousel}').dataset.currentPage>1`);
    report.touch = { passed: true, page: (await state()).page };
    await a.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    }
    for (const reduced of [false, true]) {
      phase = reduced ? 'movimiento-reducido' : 'movimiento-normal';
      await a.goto('/soluciones', 1440);
      await a.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
      await choose(ids[0]);
      const mode = reduced ? 'reducido' : 'normal', frames = [];
      frames.push({ file: await capture(`movimiento/${mode}/antes`, true), scroll: (await state()).scroll });
      const immediate = await a.eval(`(()=>{document.querySelector('${next}').click();return{media:matchMedia('(prefers-reduced-motion: reduce)').matches,scroll:document.querySelector('${list}').scrollLeft}})()`);
      for (const [index, wait] of [40, 100, 450].entries()) {
        await pause(wait);
        const beforeCapture = (await state()).scroll;
        frames.push({ beforeCapture, file: await capture(`movimiento/${mode}/paso-${index}`, true), scroll: (await state()).scroll });
      }
      report.motion[mode] = { frames, immediate, media: await a.eval("matchMedia('(prefers-reduced-motion: reduce)').matches") };
      await activePage(2);
      if (reduced) assert(Math.abs(frames[1].scroll - frames[3].scroll) < 2);
      else assert(frames[1].scroll > 0 && frames[1].scroll < frames[3].scroll, 'No se capturó el desplazamiento intermedio');
    }
    await a.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await choose('obras'); report.captures.push(await capture('capturas/a06.3-obras-1440'));
    const beforePause = (await state()).scroll; await pause(4200); assert.equal((await state()).scroll, beforePause);
    report.autoplay = false;
    if (!motionOnly) assert.equal(seen.size, 23);
    for (const href of seen) { const response = await fetch(origin + href); assert.equal(response.status, 200, href); report.routes.push({ href, status: response.status }); }
    assert.equal(a.errors.length, 0); assert.equal(report.console.length, 0);
    report.passed = true;
    console.log(JSON.stringify({ passed: true, profiles: report.profiles.length, responsive: report.responsive.length, routes: report.routes.length, keyboard: report.keyboard.length, touch: report.touch, reducedMotion: true, errors: 0 }));
  } catch (error) {
    report.passed = false; report.failure = { phase, message: error.message };
    report.screen = await a.eval("({url:location.href,text:document.querySelector('main')?.innerText,focus:document.activeElement?.outerHTML})");
    throw error;
  } finally {
    report.exceptions = a.errors;
    await fs.writeFile(path.join(dir, motionOnly ? 'movimiento.json' : 'pruebas.json'), JSON.stringify(report, null, 2) + '\n');
    await a.close(); if (server) await new Promise(resolve => server.close(resolve));
  }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nawait (' + verify.toString() + ')();').toString('base64')); }
catch (error) { console.error(error.message.slice(0, 2000)); process.exitCode = 1; }
