// A11.1: sólo datos sintéticos. Intercepta clics externos; no abre ni envía WhatsApp.
// Reutiliza el servidor exportado y Chromium aislado de F04. --production: /Chiks-web.
import fs from 'node:fs/promises';
const support = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
let prefix = support.slice(0, support.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a11/a11.1')");
if (process.argv.includes('--public')) {
  const substitutions = [
    ["const production=process.argv.includes('--production');", 'const production=false;'],
    ["const origin=production?'http://localhost:3111':process.env.F04_SITE_URL??'http://localhost:3000';", "const origin='https://f3l1p3-f4.github.io';"],
    ["const base=production?'/Chiks-web':'';", "const base='/Chiks-web';"],
  ];
  for (const [before, after] of substitutions) {
    if (!prefix.includes(before)) throw new Error('Cambió el soporte de pruebas: revisar el modo público.');
    prefix = prefix.replace(before, after);
  }
}

async function verify() {
  const a = await new Page().init();
  const key = 'las-chikas-design:consulta:v1';
  const number = '5491163372060';
  const report = { views: [], empty: [], longMessage: null, networkAttempts: [], errors: [] };
  const shirt = { id: 'remeras-personalizadas', name: 'Remeras Personalizadas', path: '/productos/indumentaria/remeras-personalizadas',
    quantity: 20, notes: 'Diseño de prueba\nConservar espacios  y acentos.', configurationId: 'cfg-a111-prueba-0001',
    configuration: { version: 1, kind: 'remeras', source: 'confirmed', choices: { technique: { id: 'dtf', label: 'DTF' } },
      sizes: [{ id: 'solicitado-m', label: 'M', quantity: 20, requested: true }],
      placements: [{ id: 'frente', label: 'Frente' }, { id: 'espalda', label: 'Espalda' }], advice: [] } };
  const mug = { id: 'tazas', name: 'Tazas', path: '/productos/ficha/tazas', quantity: 30, notes: 'Dos diseños de prueba' };
  const consent = '#resumen-solicitud-title';
  a.ws.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Fetch.requestPaused') {
      report.networkAttempts.push({ host: new URL(message.params.request.url).hostname, blocked: true });
      void a.send('Fetch.failRequest', { requestId: message.params.requestId, errorReason: 'Aborted' });
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') report.errors.push('Error de consola');
  });
  await a.send('Fetch.enable', { patterns: [{ urlPattern: '*://wa.me/*', requestStage: 'Request' }, { urlPattern: '*://*.whatsapp.com/*', requestStage: 'Request' }] });
  async function seed(items, width) {
    await a.goto('/mi-consulta', width);
    await a.eval(`localStorage.setItem('${key}',${JSON.stringify(JSON.stringify({ version: 1, items }))})`);
    await a.goto('/mi-consulta', width);
    await a.wait(`document.querySelectorAll('[data-selection-key]').length===${items.length}&&!!document.getElementById('cliente-fullName')`);
    // Captura el destino antes de cualquier navegación externa y cancela la acción.
    await a.eval(`window.__externalClicks=[];document.addEventListener('click',event=>{const link=event.target.closest?.('a');if(link&&new URL(link.href).hostname==='wa.me'){event.preventDefault();window.__externalClicks.push(link.href)}},{capture:true});`);
    await a.fill('#cliente-fullName', 'Cliente A11 de prueba');
    await a.fill('#cliente-phone', '+1 202 555 0199');
    await a.fill('#cliente-email', 'prueba@example.test');
    await a.fill('#cliente-comment', 'Comentario general de prueba');
  }
  async function review(multiple = true) {
    await a.text('Revisar solicitud');
    await a.wait("!!document.getElementById('resumen-solicitud-texto')");
    const message = await a.eval("document.getElementById('resumen-solicitud-texto').value");
    const expected = ['Remeras Personalizadas', 'Cantidad total: 20', 'Técnica de personalización: DTF', 'M: 20',
      'Ubicación del diseño: Frente y Espalda', 'Comentario general de prueba'];
    if (multiple) expected.push('Tazas', 'Cantidad: 30', 'Dos diseños de prueba');
    else assert(!message.includes('Tazas'));
    for (const part of expected) assert(message.includes(part), part);
    assert(await a.eval("[...document.querySelectorAll('button')].some(b=>b.textContent==='Enviar consulta por WhatsApp'&&b.disabled)"));
    assert(!await a.eval("!!document.querySelector('main a[href^=\"https://wa.me/\"]')"));
    return message;
  }
  async function authorize() {
    await a.click('section[aria-labelledby="resumen-solicitud-title"] input[type="checkbox"]');
    await a.wait("!!document.querySelector('main a[href^=\"https://wa.me/\"]')");
  }
  try {
    for (const width of [1440, 390]) {
      for (const selection of [[shirt], [shirt, mug]]) {
      await seed(selection, width);
      const before = await a.items();
      const message = await review(selection.length > 1);
      assert(message.includes(shirt.notes));
      await authorize();
      const link = await a.eval("(()=>{const e=[...document.querySelectorAll('main a')].find(e=>e.textContent==='Enviar consulta por WhatsApp');const r=e.getBoundingClientRect();return{href:e.href,target:e.target,rel:e.rel,described:e.getAttribute('aria-describedby'),width:r.width,height:r.height}})()");
      const url = new URL(link.href);
      assert.equal(url.hostname, 'wa.me'); assert.equal(url.pathname, '/' + number);
      assert.equal(url.searchParams.get('text'), message);
      assert.equal(link.target, '_blank'); assert(link.rel.includes('noopener')); assert.equal(link.described, 'whatsapp-confirmation');
      assert(link.width >= 44 && link.height >= 44);
      await a.eval(`document.querySelector('${consent}').parentElement.querySelector('a[href^="https://wa.me/"]').focus()`);
      await a.key('Enter', 13);
      assert.deepEqual(await a.eval('window.__externalClicks'), [link.href]);
      assert.deepEqual(await a.items(), before);
      assert(await a.eval("document.getElementById('whatsapp-confirmation').textContent.includes('presioná Enviar')&&document.getElementById('whatsapp-confirmation').textContent.includes('Los productos seguirán en Mi consulta')"));
      await a.text('Copiar resumen completo'); assert.equal(await a.eval('window.__copied'), message);
      assert(!await a.eval('document.documentElement.scrollWidth>innerWidth'));
      const keys = await a.eval("JSON.stringify({...localStorage,...sessionStorage})");
      assert(!keys.includes('Cliente A11') && !keys.includes('prueba@example.test'));
      await a.fill('#cliente-comment', 'Cambio posterior a la revisión');
      assert(!await a.eval("!!document.querySelector('main a[href^=\"https://wa.me/\"]')"));
      await a.goto('/mi-consulta', width); await a.wait("!!document.getElementById('cliente-fullName')");
      assert.deepEqual(await a.items(), before); assert.equal(await a.eval("document.getElementById('cliente-fullName').value"), '');
      report.views.push({ width, recipient: number, products: before.length, messageExact: true, preventedExternalNavigation: true, preservedAfterReload: true, privacy: true, consentInvalidatedOnChange: true, overflow: false });
      }
      await a.eval(`localStorage.removeItem('${key}')`); await a.goto('/mi-consulta', width);
      await a.wait("document.querySelector('main').textContent.includes('Tu consulta está vacía')");
      assert(!await a.eval("document.getElementById('cliente-fullName')?.checkVisibility()||!!document.querySelector('main a[href^=\"https://wa.me/\"]')"));
      report.empty.push({ width, noCustomerForm: true, noWhatsAppAction: true });
    }
    const longShirt = { ...shirt, notes: 'Observación extensa\n' + 'á'.repeat(1950) };
    await seed([longShirt, mug], 390);
    const message = await review(); assert(message.includes(longShirt.notes));
    await authorize(); await a.text('Copiar resumen completo'); assert.equal(await a.eval('window.__copied'), message);
    const chat = await a.eval("[...document.querySelectorAll('main a')].find(e=>e.textContent==='Abrir chat de WhatsApp sin texto').href");
    assert.equal(chat, 'https://wa.me/' + number);
    const before = await a.items(); await a.text('Abrir chat de WhatsApp sin texto');
    assert.deepEqual(await a.eval('window.__externalClicks'), [chat]); assert.deepEqual(await a.items(), before);
    report.longMessage = { completeCopy: true, textNotTruncated: true, emptyChatUrl: true, recipient: number, productsRetained: true };
    assert.equal(report.networkAttempts.length, 0); assert.equal(report.errors.length, 0); assert.equal(a.errors.length, 0);
    report.passed = true;
    console.log(JSON.stringify({ passed: true, views: report.views, empty: report.empty, longMessage: report.longMessage, requestsToWhatsApp: 0, exceptions: 0 }));
  } catch (error) { report.passed = false; report.failure = error.message; throw error; }
  finally { await fs.writeFile(path.join(dir, process.argv.includes('--public') ? 'pruebas-publicas-g20.json' : 'pruebas.json'), JSON.stringify(report, null, 2) + '\n'); await a.close(); if (server) await new Promise(resolve => server.close(resolve)); }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nawait (' + verify.toString() + ')();').toString('base64')); }
catch (error) { console.error(error.message.slice(0, 1600)); process.exitCode = 1; }
