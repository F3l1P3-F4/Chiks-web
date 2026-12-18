// Regresión específica: observa consola y DOM, sin modificar la aplicación.
// Requiere un Chromium aislado con CDP; no utiliza el perfil del usuario.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const site = process.env.HYDRATION_SITE_URL ?? 'http://localhost:3000';
const base = process.env.HYDRATION_BASE_PATH ?? '';
const cdp = process.env.HYDRATION_CDP_URL ?? 'http://127.0.0.1:9386';
const output = process.env.HYDRATION_OUTPUT_DIR ?? 'docs/a03-a05/a03-a05.2c';
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const labels = { indumentaria: ['Egresados', 'Deportiva', 'Empresarial', 'Bandas', 'Personalizada'], merchandising: ['General', 'Deportiva'], grafica: ['Impresión ecosolvente', 'Cartelería y servicios'] };
const report = { server: [], cases: [], links: [], console: [], exceptions: [], browserLog: [] };
let phase = 'inicio', sequence = 0, loads = 0;
const pending = new Map();
const target = await (await fetch(cdp + '/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
ws.addEventListener('message', event => {
  const message = JSON.parse(event.data);
  if (message.id) {
    const item = pending.get(message.id); if (!item) return;
    clearTimeout(item.timer); pending.delete(message.id);
    if (message.error) item.reject(new Error(JSON.stringify(message.error))); else item.resolve(message.result);
  } else if (message.method === 'Page.loadEventFired') loads++;
  else if (message.method === 'Runtime.consoleAPICalled') report.console.push({ phase, type: message.params.type, text: message.params.args.map(a => String(a.value ?? a.description ?? a.type)).join(' ') });
  else if (message.method === 'Runtime.exceptionThrown') report.exceptions.push({ phase, text: message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text });
  else if (message.method === 'Log.entryAdded') report.browserLog.push({ phase, ...message.params.entry });
});
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error('Timeout CDP: ' + method)); }, 25000);
    pending.set(id, { resolve, reject, timer }); ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
async function wait(check) {
  for (let attempt = 0; attempt < 200; attempt++) { if (await check()) return; await delay(100); }
  throw new Error('Timeout esperando carga/categoría');
}
async function documentLoad(url, reload = false) {
  const previous = loads;
  await send(reload ? 'Page.reload' : 'Page.navigate', reload ? { ignoreCache: true } : { url });
  await wait(() => loads > previous);
}
async function snapshot(category) {
  await wait(() => evaluate(`document.querySelector('[data-active-category]')?.dataset.activeCategory===${JSON.stringify(category)}`));
  await evaluate("Promise.all([...document.querySelectorAll('[data-product] img')].map(i=>i.decode().catch(()=>{}))).then(()=>true)");
  await delay(350);
  const state = await evaluate(`(()=>{const p=document.getElementById('opciones'),g=document.querySelector('[data-commercial-groups]'),m=document.getElementById('todos-los-productos').firstElementChild;const box=e=>{const r=e.getBoundingClientRect();return{top:r.top,bottom:r.bottom,height:r.height}};return{width:innerWidth,category:${JSON.stringify(category)},url:location.href,groups:[...g.querySelectorAll('[data-commercial-group]')].map(e=>({id:e.dataset.commercialGroup,tag:e.firstElementChild.tagName,title:e.querySelector('strong').textContent})),actions:g.querySelectorAll('a,button,[role=button],[tabindex]').length,products:[...p.querySelectorAll('[data-product]')].map(e=>({id:e.dataset.product,href:e.getAttribute('href'),loaded:!!e.querySelector('img')?.naturalWidth})),overflow:document.documentElement.scrollWidth>innerWidth,mosaics:box(m),panel:box(p)}})()`);
  assert.deepEqual(state.groups.map(g => g.title), labels[category]); assert(state.groups.every(g => g.tag === 'DIV')); assert.equal(state.actions, 0);
  assert.equal(state.products.length, category === 'indumentaria' ? 3 : category === 'merchandising' ? 11 : 9);
  assert(state.products.every(p => p.loaded)); assert(!state.overflow);
  if (state.width >= 1280) { assert(Math.abs(state.mosaics.top - state.panel.top) < 1); assert(Math.abs(state.mosaics.bottom - state.panel.bottom) < 1); }
  report.cases.push({ phase, ...state }); return state;
}
try {
  await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');
  for (const category of Object.keys(labels)) {
    const route = base + '/productos' + (category === 'indumentaria' ? '' : '?categoria=' + category);
    const response = await fetch(site + route); assert(response.ok); const html = await response.text();
    const groups = [...html.matchAll(/<li\b[^>]*data-commercial-group="([^"]+)"[^>]*>\s*<(div|a)\b/g)].map(m => ({ id: m[1], tag: m[2].toUpperCase() }));
    assert.equal(groups.length, 5); assert(groups.every(g => g.tag === 'DIV'));
    report.server.push({ route, initialCategory: 'indumentaria', groups });
  }
  for (const width of [1440, 390]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
    phase = `primera-carga-${width}`; await documentLoad(site + base + '/productos');
    const initial = await snapshot('indumentaria'); assert.deepEqual(initial.groups.map(g => ({ id: g.id, tag: g.tag })), report.server[0].groups);
    phase = `recarga-completa-${width}`; await documentLoad(null, true); await snapshot('indumentaria');
    for (const category of Object.keys(labels)) {
      phase = `seleccion-${category}-${width}`;
      const point = await evaluate(`(()=>{const e=document.querySelector('[data-category="${category}"]');e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
      await snapshot(category);
    }
    for (const category of ['merchandising', 'grafica']) {
      phase = `entrada-directa-${category}-${width}`; await documentLoad(site + base + '/productos?categoria=' + category); await snapshot(category);
      phase = `recarga-directa-${category}-${width}`; await documentLoad(null, true); await snapshot(category);
    }
  }
  const products = [...new Map(report.cases.flatMap(c => c.products).map(p => [p.id, p])).values()]; assert.equal(products.length, 23);
  phase = 'comprobacion-fichas';
  for (const product of products) { const response = await fetch(new URL(product.href, site)); assert(response.ok); report.links.push({ id: product.id, href: product.href, status: response.status }); }
  report.hydrationMessages = [...report.console, ...report.exceptions, ...report.browserLog].filter(e => /hydrat|server.rendered|didn.t match|React error #(?:418|425)/i.test(e.text ?? ''));
  assert.equal(report.hydrationMessages.length, 0, 'Se detectaron mensajes de hidratación'); assert.equal(report.exceptions.length, 0);
  assert.equal(report.console.filter(e => e.type === 'error').length, 0, 'Se detectaron errores de consola');
  report.passed = true;
} catch (error) { report.passed = false; report.failure = error.message; process.exitCode = 1; }
finally {
  await fs.mkdir(output, { recursive: true }); await fs.writeFile(output + '/pruebas.json', JSON.stringify(report, null, 2) + '\n');
  ws.close(); await fetch(cdp + '/json/close/' + target.id);
}
console.log(JSON.stringify({ passed: report.passed, cases: report.cases.length, links: report.links.length, hydration: report.hydrationMessages?.length, consoleErrors: report.console.filter(e => e.type === 'error').length, warnings: report.console.filter(e => e.type === 'warning').length, browserErrors: report.browserLog.filter(e => e.level === 'error').length, exceptions: report.exceptions.length, failure: report.failure }));
