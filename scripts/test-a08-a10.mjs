// Revisión dirigida de páginas institucionales. Un Chromium aislado; sin envíos.
// --page=nosotros|faq|contacto; --inspect registra referencia sin exigir cambios.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
const page = process.argv.find(arg => arg.startsWith('--page='))?.split('=')[1] ?? 'nosotros';
const folders = { nosotros: 'a08', faq: 'a09', contacto: 'a10' };
if (!(page in folders)) throw Error('Página no admitida');
const inspect = process.argv.includes('--inspect');
const folder = inspect ? path.join(os.tmpdir(), `laschikas-${folders[page]}-referencia`) : `docs/${folders[page]}`;
const support = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
let prefix = support.slice(0, support.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", `path.resolve(${JSON.stringify(folder)})`);
if (process.argv.includes('--public')) {
  for (const [before, after] of [
    ["const production=process.argv.includes('--production');", 'const production=false;'],
    ["const origin=production?'http://localhost:3111':process.env.F04_SITE_URL??'http://localhost:3000';", "const origin='https://f3l1p3-f4.github.io';"],
    ["const base=production?'/Chiks-web':'';", "const base='/Chiks-web';"],
  ]) {
    if (!prefix.includes(before)) throw Error('Revisar el soporte de pruebas F04 antes de la comprobación pública.');
    prefix = prefix.replace(before, after);
  }
}

async function verify(page, inspect) {
  const a = await new Page().init();
  const report = { page, inspect, production, site: origin + base, public: process.argv.includes('--public'), views: [], links: [], console: [], exceptions: [] };
  const links = new Set();
  a.ws.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(message.params.type))
      report.console.push({ type: message.params.type, text: message.params.args.map(x => x.value ?? x.description).join(' ') });
  });
  async function capture(width) {
    await a.eval("document.activeElement?.blur();scrollTo({top:0,behavior:'instant'});document.querySelectorAll('img').forEach(i=>i.loading='eager');Promise.all([...document.images].map(i=>i.decode())).then(()=>document.fonts.ready).then(()=>true)");
    const size = await a.eval('({width:innerWidth,height:document.documentElement.scrollHeight})');
    const picture = await a.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, ...size, scale: 1 } });
    const file = path.join(dir, 'capturas', `${page}-${width}.png`);
    await fs.writeFile(file, Buffer.from(picture.data, 'base64'));
    return file;
  }
  try {
    for (const width of [1440, 390, ...(inspect ? [] : [320, 768])]) {
      await a.goto('/' + page, width);
      const before = await a.eval("({title:document.querySelector('main h1')?.textContent,h1:document.querySelectorAll('main h1').length,overflow:document.documentElement.scrollWidth>innerWidth,links:[...document.querySelectorAll('main a')].map(e=>({text:e.textContent.trim(),href:e.getAttribute('href'),height:e.getBoundingClientRect().height})),images:[...document.querySelectorAll('main img')].map(i=>({alt:i.alt,loaded:i.complete&&i.naturalWidth>0}))})");
      before.links.filter(link => link.href?.startsWith(base + '/') && !link.href.startsWith('http')).forEach(link => links.add(link.href));
      if (!inspect) {
        assert.equal(before.h1, 1); assert(!before.overflow); assert(before.images.every(image => image.loaded && image.alt));
        assert(await a.eval("[...document.querySelectorAll('main [data-info-action]')].every(e=>e.getBoundingClientRect().height>=44)"));
        if (page === 'nosotros') {
          assert.equal(await a.eval("document.querySelectorAll('main article').length"), 3);
          assert.equal(await a.eval("document.querySelectorAll('main ol li').length"), 3);
          await a.eval("[...document.querySelectorAll('main nav a')].at(0).focus()"); await a.key('Tab', 9);
          assert(await a.eval("document.activeElement.matches('[data-info-action]')&&getComputedStyle(document.activeElement).outlineStyle!=='none'"));
          await a.key('Enter', 13); await a.wait(`location.pathname==='${base}/productos'&&location.search.includes('categoria=indumentaria')`);
          await a.goto('/nosotros', width);
        }
        if (page === 'faq') {
          assert.equal(await a.eval("document.querySelectorAll('main details').length"), 10);
          const anchors = await a.eval("[...document.querySelectorAll('nav[aria-label=\"Temas de preguntas frecuentes\"] a')].map(e=>e.getAttribute('href'))");
          assert.equal(anchors.length, 5);
          for (const anchor of anchors) assert(await a.eval(`!!document.querySelector(${JSON.stringify(anchor)})`));
          await a.eval("document.querySelector('main summary').focus()");
          for (let index = 0; index < 10; index++) {
            if (index) await a.key('Tab', 9);
            assert(await a.eval(`document.activeElement===document.querySelectorAll('main summary')[${index}]`));
            await a.key('Enter', 13);
            assert(await a.eval(`document.querySelectorAll('main details')[${index}].open&&getComputedStyle(document.activeElement).outlineStyle!=='none'`));
            await a.key(' ', 32);
            assert(!await a.eval(`document.querySelectorAll('main details')[${index}].open`));
          }
          await a.eval("document.querySelectorAll('main details').forEach(e=>e.open=true)");
          const content = await a.eval("document.querySelector('main').innerText");
          assert(!/cuando se configure|todavía está pendiente de confirmación|Cuando WhatsApp esté habilitado/.test(content));
          assert.equal((content.match(/Pendiente de confirmación/g) ?? []).length, 5);
        }
        if (page === 'contacto') {
          const contact = await a.eval("(()=>{const e=document.querySelector('[data-general-whatsapp]');return{href:e.href,target:e.target,rel:e.rel,text:e.textContent}})()");
          assert.equal(contact.href, 'https://wa.me/5491163372060'); assert.equal(contact.target, '_blank'); assert(contact.rel.includes('noopener'));
          assert(!await a.eval("!!document.querySelector('main form')"));
          assert(await a.eval(`!!document.querySelector('main a[href="${base}/mi-consulta"]')&&!!document.querySelector('main a[href="${base}/productos"]')`));
          await a.eval("window.__contactAttempt=null;document.addEventListener('click',e=>{const a=e.target.closest?.('a[data-general-whatsapp]');if(a){e.preventDefault();window.__contactAttempt=a.href}},{capture:true});[...document.querySelectorAll('main nav a')].at(0).focus()");
          await a.key('Tab', 9); assert(await a.eval("document.activeElement.matches('[data-general-whatsapp]')&&getComputedStyle(document.activeElement).outlineStyle!=='none'"));
          await a.key('Enter', 13); assert.equal(await a.eval('window.__contactAttempt'), contact.href);
        }
        before.contrast = await a.eval(String.raw`(()=>{
          const rgb=c=>c.match(/[\d.]+/g)?.map(Number);
          const luminance=c=>{const x=rgb(c).slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*x[0]+.7152*x[1]+.0722*x[2]};
          const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
          return [...document.querySelectorAll('main h1,main h2,main h3,main p,main a,main summary')].filter(e=>e.checkVisibility()&&e.textContent.trim()).map(e=>{const s=getComputedStyle(e);let backgrounds=[],node=e;while(node){const b=getComputedStyle(node);const colors=b.backgroundImage.match(/rgba?\([^)]+\)/g)||[];const opaque=colors.filter(c=>rgb(c).length<4||rgb(c)[3]===1);backgrounds.push(...opaque);if(colors.length&&opaque.length===colors.length)break;const color=rgb(b.backgroundColor);if(color&&(color.length<4||color[3]===1)){backgrounds.push(b.backgroundColor);break}node=node.parentElement}const value=Math.min(...backgrounds.map(b=>ratio(s.color,b)));const large=parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.66&&+s.fontWeight>=700);return{text:e.textContent.trim().slice(0,60),ratio:value,minimum:large?3:4.5}});
        })()`);
        assert(before.contrast.every(entry => Number.isFinite(entry.ratio) && entry.ratio >= entry.minimum));
        assert(!await a.eval('document.documentElement.scrollWidth>innerWidth'));
        if (page === 'faq') await a.eval("document.querySelectorAll('main details').forEach((e,i)=>e.open=i===1)");
      }
      if ([1440, 390].includes(width) && !process.argv.includes('--public')) before.capture = await capture(width);
      report.views.push({ width, ...before });
    }
    for (const href of links) { const r = await fetch(origin + href); assert.equal(r.status, 200, href); report.links.push({ href, status: r.status }); }
    report.exceptions = a.errors; assert.equal(a.errors.length, 0); assert.equal(report.console.length, 0);
    report.passed = true; console.log(JSON.stringify({ page, inspect, passed: true, views: report.views.length, links: report.links.length, images: report.views[0].images.length, captures: report.views.filter(v=>v.capture).map(v=>v.capture) }));
  } catch (error) { report.passed = false; report.failure = error.message; throw error; }
  finally { await fs.writeFile(path.join(dir, process.argv.includes('--public') ? 'pruebas-publicas.json' : production ? 'pruebas-produccion.json' : 'pruebas-desarrollo.json'), JSON.stringify(report, null, 2) + '\n'); await a.close(); if (server) await new Promise(resolve => server.close(resolve)); }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + `\nawait (${verify.toString()})(${JSON.stringify(page)},${inspect});`).toString('base64')); }
catch (error) { console.error(error.message.slice(0, 1800)); process.exitCode = 1; }
