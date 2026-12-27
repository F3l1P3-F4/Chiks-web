// A11.8: escenarios 0/1/2/5/10, navegador aislado y datos sintéticos.
import fs from 'node:fs/promises';
const support = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = support.slice(0, support.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a11/selector-productos')");

async function verify() {
  const key = 'las-chikas-design:consulta:v1';
  const shirt = number => ({
    id: 'remeras-personalizadas', name: 'Remeras Personalizadas', path: '/productos/indumentaria/remeras-personalizadas',
    configurationId: `cfg-a118-remeras-${String(number).padStart(3, '0')}`, quantity: number + 19, notes: `Selección de prueba ${number}`,
    configuration: { version: 1, kind: 'remeras', source: 'confirmed', choices: { technique: { id: number % 2 ? 'dtf' : 'vinilo', label: number % 2 ? 'DTF' : 'Estampa vinilo' } }, sizes: [{ id: 'solicitado-m', label: 'M', quantity: number + 19, requested: true }], placements: [{ id: 'frente', label: 'Frente' }], advice: [] },
  });
  const lona = { id: 'lonas', name: 'Lonas', path: '/productos/ficha/lonas', configurationId: 'cfg-a118-lonas-001', quantity: 3, notes: 'Lona de prueba', configuration: { version: 1, kind: 'lonas', source: 'confirmed', choices: { material: { id: 'frontlit', label: 'Frontlit' } }, sizes: [], measurements: { width: 200, height: 100, unit: 'cm' }, advice: [] } };
  const mug = { id: 'tazas', name: 'Tazas', path: '/productos/ficha/tazas', quantity: 30, notes: 'Observaciones de prueba' };
  const all = [shirt(1), shirt(2), lona, mug, ...Array.from({ length: 6 }, (_, i) => shirt(i + 3))];
  const report = { production, views: [], console: [], exceptions: [], externalRequests: [] };
  try {
    for (const width of [320, 390, 768, 1440]) {
      const p = await new Page().init();
      p.ws.addEventListener('message', event => {
        const m = JSON.parse(event.data);
        if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) report.console.push(m.params.args.map(a => a.value ?? a.description).join(' '));
        if (m.method === 'Fetch.requestPaused') { report.externalRequests.push(m.params.request.url); void p.send('Fetch.failRequest', { requestId: m.params.requestId, errorReason: 'Aborted' }); }
      });
      try {
        await p.send('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36' });
        await p.send('Fetch.enable', { patterns: [{ urlPattern: '*://wa.me/*' }, { urlPattern: '*://*.whatsapp.com/*' }] });
        const cases = [];
        for (const count of [0, 1, 2, 5, 10]) {
          const items = all.slice(0, count);
          await p.goto('/mi-consulta', width);
          await p.eval(`localStorage.setItem('${key}',${JSON.stringify(JSON.stringify({ version: 1, items }))})`);
          await p.goto('/mi-consulta', width);
          if (!count) {
            await p.wait("!!document.querySelector('[data-consultation-empty]')");
            assert(!await p.eval("!!document.querySelector('[data-product-selector], [data-selection-viewport], #cliente-fullName')"));
            cases.push({ count, empty: true }); continue;
          }
          await p.wait(`document.querySelectorAll('[data-selection-key]').length===${count}`);
          const firstKey = items[0].configurationId ?? items[0].id;
          async function activate(id) {
            if (count === 1) return;
            if (width < 640) await p.fill('#consulta-producto-select', id);
            else await p.click(`[data-selection-value="${id}"]`);
            await p.wait(`document.querySelector('[data-selection-key]:not([hidden])')?.dataset.selectionKey===${JSON.stringify(id)}`);
          }
          function metricsExpression() { return "(()=>{const v=document.querySelector('[data-selection-viewport]'),a=document.querySelector('[data-design-attachment]'),s=document.querySelector('[data-product-selector]'),r=v.getBoundingClientRect(),ar=a.getBoundingClientRect();return{height:r.height,top:r.top+scrollY,attachmentTop:ar.top+scrollY,selectorTop:s?s.getBoundingClientRect().top+scrollY:null,visible:[...document.querySelectorAll('[data-selection-key]')].filter(e=>e.checkVisibility()).map(e=>e.dataset.selectionKey),scrollTop:v.scrollTop,overflow:document.documentElement.scrollWidth>innerWidth}})()"; }
          const initial = await p.eval(metricsExpression());
          assert.equal(initial.height, 420); assert.deepEqual(initial.visible, [firstKey]); assert(!initial.overflow);
          assert.equal(await p.eval("!!document.querySelector('[data-product-selector]')"), count > 1);
          if (count > 1) {
            assert.deepEqual(await p.eval("[...document.querySelectorAll('#consulta-producto-select option')].map(o=>o.value)"), items.map(i => i.configurationId ?? i.id));
            const options = await p.eval("[...document.querySelectorAll('#consulta-producto-select option')].map(o=>o.textContent)");
            for (const [index, item] of items.entries()) { assert(options[index].includes(item.name)); assert(options[index].includes(`Cantidad: ${item.quantity}`)); }
            assert(options[0].includes('Configuración 1') && options[1].includes('Configuración 2'));
            assert.equal(await p.eval("document.getElementById('consulta-producto-select').checkVisibility()"), width < 640);
            assert(await p.eval("[...document.querySelectorAll('[data-product-tab]')].every(t=>document.getElementById(t.getAttribute('aria-controls'))?.getAttribute('aria-labelledby')===t.id)&&document.querySelectorAll('[data-product-tab][tabindex=\"0\"]').length===1"));
            for (const item of items) {
              await p.eval("document.querySelector('[data-selection-viewport]').scrollTop=100");
              const id = item.configurationId ?? item.id; await activate(id);
              const current = await p.eval(metricsExpression());
              assert.equal(current.height, initial.height); assert.equal(current.attachmentTop, initial.attachmentTop); assert.deepEqual(current.visible, [id]); assert(!current.overflow);
              // La primera activación puede elegir el ya activo; al cambiar se vuelve al inicio.
              if (id !== firstKey) assert.equal(current.scrollTop, 0);
            }
          }
          if (count === 10) {
            if (width >= 640) {
              await p.eval("document.querySelector('[data-product-tab]').focus()");
              for (const [keyName, code, expected] of [['ArrowRight', 39, items[1].configurationId], ['End', 35, items.at(-1).configurationId], ['Home', 36, firstKey]]) {
                await p.key(keyName, code); assert.equal(await p.eval("document.activeElement.dataset.selectionValue"), expected);
                assert.equal(await p.eval("document.querySelector('[data-product-tab][aria-selected=true]').dataset.selectionValue"), expected);
              }
              assert(await p.eval("getComputedStyle(document.activeElement).outlineStyle!=='none'"));
            }
            await p.fill('#cliente-fullName', 'Persona de prueba A11.8'); await p.fill('#cliente-comment', 'Comentario temporal');
            await p.eval(`(async()=>{const c=document.createElement('canvas');c.width=100;c.height=70;c.getContext('2d').fillRect(0,0,100,70);const b=await new Promise(r=>c.toBlob(r));const dt=new DataTransfer();dt.items.add(new File([b],'prueba.png',{type:'image/png'}));const i=document.getElementById('consulta-design-file');i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}))})()`);
            await p.wait("!!document.querySelector('#consulta-design-preview img')?.naturalWidth");
            const image = await p.eval("document.querySelector('#consulta-design-preview img').src");
            await activate('tazas'); await p.fill('#cantidad-tazas', 40); await p.fill('#observaciones-tazas', 'Texto con saltos\n' + 'x'.repeat(1980));
            const notes = await p.eval("document.getElementById('observaciones-tazas').value");
            await activate(lona.configurationId); await activate('tazas');
            assert.equal(await p.eval("document.getElementById('observaciones-tazas').value"), notes);
            assert.equal(await p.eval("document.getElementById('cantidad-tazas').value"), '40');
            assert.equal(await p.eval("document.getElementById('cliente-fullName').value"), 'Persona de prueba A11.8');
            assert.equal(await p.eval("document.querySelector('#consulta-design-preview img').src"), image);
            assert(await p.eval("(()=>{const v=document.querySelector('[data-selection-viewport]');return v.scrollHeight>v.clientHeight})()"));
            const beforeScroll = await p.eval(metricsExpression());
            await p.eval("document.querySelector('[data-selection-viewport]').scrollTop=100000");
            const afterScroll = await p.eval(metricsExpression());
            assert.equal(afterScroll.selectorTop, beforeScroll.selectorTop); assert.equal(afterScroll.attachmentTop, beforeScroll.attachmentTop);
            await p.text('Actualizar mi consulta'); await p.wait(`JSON.parse(localStorage.getItem('${key}')).items.find(i=>i.id==='tazas').quantity===40`);
            assert.equal((await p.items()).find(i => i.id === 'tazas').notes, notes);
            // Tab permite salir del área desplazable hacia Diseño adjunto.
            await p.eval("document.querySelector('[data-selection-viewport]').focus()");
            let escaped = false;
            for (let step = 0; step < 18; step++) { await p.key('Tab', 9); if (await p.eval("!document.querySelector('[data-selection-viewport]').contains(document.activeElement)")) { escaped = true; break; } }
            assert(escaped);
            await p.click('#consulta-whatsapp-consent');
            const message = await p.eval("document.getElementById('consulta-message-fallback')?.value||new URL(document.querySelector('a[data-consultation-open]').href).searchParams.get('text')");
            for (const value of ['DTF', 'Estampa vinilo', 'Frontlit', '200 × 100 cm', 'Cantidad: 40', notes, 'Persona de prueba A11.8']) assert(message.includes(value));
            await activate(firstKey);
            if ([390, 1440].includes(width)) await p.shot(`selector-${width}`);
            await p.goto('/mi-consulta', width); await p.wait("document.querySelectorAll('[data-selection-key]').length===10");
            assert.equal((await p.items()).find(i => i.id === 'tazas').quantity, 40);
          }
          // Eliminar el activo elige automáticamente otra clave real.
          const last = items.at(-1), lastKey = last.configurationId ?? last.id;
          await activate(lastKey); await p.click(`[data-selection-key="${lastKey}"] [data-remove-product]`);
          await p.wait(`document.querySelectorAll('[data-selection-key]').length===${count - 1}`);
          if (count === 1) assert(await p.eval("!!document.querySelector('[data-consultation-empty]')"));
          else {
            assert.equal(await p.eval("document.querySelector('[data-selection-key]:not([hidden])').dataset.selectionKey"), firstKey);
            assert.equal((await p.eval(metricsExpression())).height, 420);
            assert(await p.eval("document.activeElement.checkVisibility()"));
          }
          cases.push({ count, panelHeight: 420, stableWhileSwitching: true, singleVisible: true, automaticFallback: true, overflow: false });
        }
        report.views.push({ width, cases, draftAndFilePreserved: true, keyboardExit: true }); report.exceptions.push(...p.errors);
      } finally { await p.close(); }
    }
    assert.equal(report.console.length, 0); assert.equal(report.exceptions.length, 0); assert.equal(report.externalRequests.length, 0); report.passed = true;
    console.log(JSON.stringify(report));
  } catch (error) { report.passed = false; report.failure = error.message; throw error; }
  finally { await fs.writeFile(path.join(dir, production ? 'pruebas-produccion.json' : 'pruebas-desarrollo.json'), JSON.stringify(report, null, 2) + '\n'); if (server) await new Promise(r => server.close(r)); }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nawait (' + verify.toString() + ')();').toString('base64')); }
catch (error) { console.error(error.message.slice(0, 1800)); process.exitCode = 1; }
