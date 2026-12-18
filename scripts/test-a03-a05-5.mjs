// SEO y compatibilidad de los HTML actuales; no publica ni visita servicios comerciales.
// Reutiliza el servidor estático de F04 para --production (/Chiks-web).
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = source.slice(0, source.indexOf('class Page'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a03-a05/a03-a05.5')");

async function verifySeo() {
  const report = { production, pages: [], queries: [], links: [], resources: [], breadcrumbLinks: [], duplicates: {} };
  const cache = new Map();
  const decode = value => value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m => [m[1], decode(m[2])]));
  const tags = (html, name) => [...html.matchAll(new RegExp('<' + name + '\\b[^>]*>', 'g'))].map(m => attrs(m[0]));
  function parse(html) {
    const meta = tags(html, 'meta'), links = tags(html, 'link');
    const value = key => meta.find(m => m.name === key || m.property === key)?.content;
    return {
      title: decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''),
      description: value('description'), canonical: links.filter(l => l.rel === 'canonical').map(l => l.href),
      robots: value('robots') ?? '(sin restricción explícita)', ogUrl: value('og:url'), ogImage: value('og:image'),
      h1Count: [...html.matchAll(/<h1\b/g)].length,
      breadcrumbs: [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])).filter(d => d['@type'] === 'BreadcrumbList'),
    };
  }
  async function get(route) {
    if (!cache.has(route)) {
      const response = await fetch(origin + base + route);
      cache.set(route, { status: response.status, html: await response.text() });
    }
    return cache.get(route);
  }
  function localRoute(absolute, publishedRoot) {
    assert(absolute.startsWith(publishedRoot + '/'), 'URL fuera de SITE_URL: ' + absolute);
    return absolute.slice(publishedRoot.length);
  }
  try {
    const home = await get('/'); assert.equal(home.status, 200);
    const publishedRoot = parse(home.html).canonical[0].replace(/\/$/, ''); report.publishedRoot = publishedRoot;
    const sitemapResponse = await fetch(origin + base + '/sitemap.xml'); assert(sitemapResponse.ok);
    const sitemap = await sitemapResponse.text();
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => decode(m[1]));
    assert.equal(new Set(urls).size, urls.length); assert(!urls.some(u => /mi-consulta|\?/.test(u)));
    report.sitemap = { status: sitemapResponse.status, urls };
    const inventory = JSON.parse(await fs.readFile('docs/a03-a05/inventario.json', 'utf8'));
    for (const product of inventory.products) assert(urls.includes(publishedRoot + product.href), product.href);
    const internal = new Set(), resources = new Set();
    for (const url of [...urls, publishedRoot + '/mi-consulta']) {
      const route = localRoute(url, publishedRoot); const { status, html } = await get(route); assert.equal(status, 200, route);
      const data = parse(html);
      assert(data.title && data.description, 'Metadatos vacíos: ' + route);
      assert.deepEqual(data.canonical, [url], 'Canónica incorrecta: ' + route); assert.equal(data.ogUrl, url);
      if (route === '/mi-consulta') assert(data.robots.includes('noindex')); else assert(!data.robots.includes('noindex'));
      const catalogPage = route === '/productos' || inventory.products.some(p => p.href === route) || /^\/productos\/(indumentaria|merchandising|grafica)$/.test(route);
      if (catalogPage) assert.equal(data.h1Count, 1, route);
      for (const breadcrumb of data.breadcrumbs) {
        const items = breadcrumb.itemListElement;
        assert(items.length >= 2);
        for (const [index, item] of items.entries()) {
          assert.equal(item.position, index + 1); assert.equal(item['@type'], 'ListItem'); assert(item.name);
          const target = localRoute(item.item, publishedRoot); internal.add(target);
        }
      }
      const nav = html.match(/<nav\b[^>]*aria-label="Ruta de navegación"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
      if (nav) for (const link of nav.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
        const href = attrs(link[1]).href; const name = decode(link[2].replace(/<[^>]*>/g, '')).trim();
        const item = data.breadcrumbs.flatMap(b => b.itemListElement).find(i => i.name === name);
        assert(item, 'Falta BreadcrumbList para ' + name);
        const target = base && (href === base || href.startsWith(base + '/')) ? href.slice(base.length) || '/' : href;
        assert.equal(item.item, publishedRoot + target, 'Breadcrumb visible/JSON-LD distinto: ' + route + ' / ' + name);
        report.breadcrumbLinks.push({ route, label: name, href, item: item.item });
      }
      for (const link of tags(html, 'a')) {
        if (!link.href || /^(mailto:|tel:|https?:\/\/|javascript:)/.test(link.href)) continue;
        const target = new URL(link.href, origin + base + route);
        assert(!base || target.pathname === base || target.pathname.startsWith(base + '/'), 'Enlace sin basePath: ' + target.pathname);
        internal.add((target.pathname.slice(base.length) || '/') + target.search + target.hash);
      }
      for (const img of tags(html, 'img')) if (img.src?.startsWith('/')) resources.add(img.src);
      for (const link of tags(html, 'link')) if (['stylesheet', 'preload'].includes(link.rel) && link.href?.startsWith('/')) resources.add(link.href);
      for (const script of tags(html, 'script')) if (script.src?.startsWith('/')) resources.add(script.src);
      if (data.ogImage) resources.add(base + localRoute(data.ogImage, publishedRoot));
      report.pages.push({ route, status, ...data });
    }
    for (const category of ['indumentaria', 'merchandising', 'grafica']) {
      const old = '/productos/' + category; assert(urls.includes(publishedRoot + old));
      const { status, html } = await get('/productos?categoria=' + category); assert.equal(status, 200);
      const meta = parse(html); assert.deepEqual(meta.canonical, [publishedRoot + '/productos']); assert.equal(meta.ogUrl, publishedRoot + '/productos');
      assert.equal(meta.title, report.pages.find(p => p.route === '/productos').title);
      const initialCategory = html.match(/data-active-category="([^"]+)"/)?.[1]; assert.equal(initialCategory, 'indumentaria');
      report.queries.push({ category, status, canonical: meta.canonical[0], initialCategory, distinctSeoPage: false });
    }
    for (const href of internal) {
      const target = new URL(href, 'http://local.test');
      const route = target.pathname + target.search; const { status, html } = await get(route); assert.equal(status, 200, href);
      if (target.hash) {
        const id = decodeURIComponent(target.hash.slice(1));
        assert(html.includes('id="' + id + '"'), 'Ancla inexistente: ' + href);
      }
      report.links.push({ href, status });
    }
    for (const resource of resources) {
      assert(!base || resource.startsWith(base + '/'), 'Recurso sin basePath: ' + resource);
      const response = await fetch(origin + resource); assert(response.ok, 'Recurso faltante: ' + resource); await response.arrayBuffer();
      report.resources.push({ href: resource, status: response.status });
    }
    for (const field of ['title', 'description']) {
      const grouped = new Map();
      for (const page of report.pages) { const values = grouped.get(page[field]) ?? []; values.push(page.route); grouped.set(page[field], values); }
      report.duplicates[field] = [...grouped].filter(([, routes]) => routes.length > 1).map(([text, routes]) => ({ text, routes }));
    }
    const robots = await fetch(origin + base + '/robots.txt'); report.robots = { status: robots.status, present: robots.ok };
    if (robots.ok) report.robots.text = await robots.text();
    report.passed = true;
    console.log(JSON.stringify({ production, pages: report.pages.length, sitemap: urls.length, links: report.links.length, resources: report.resources.length, breadcrumbLinks: report.breadcrumbLinks.length, duplicates: report.duplicates, robots: report.robots }));
  } catch (error) { report.passed = false; report.failure = String(error); throw error; }
  finally {
    await fs.writeFile(path.join(dir, production ? 'seo-produccion.json' : 'seo-desarrollo.json'), JSON.stringify(report, null, 2) + '\n');
    if (server) await new Promise(resolve => server.close(resolve));
  }
}
try { await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nawait (' + verifySeo.toString() + ')();').toString('base64')); }
catch (error) { console.error(error.message.slice(0, 1600)); process.exitCode = 1; }
