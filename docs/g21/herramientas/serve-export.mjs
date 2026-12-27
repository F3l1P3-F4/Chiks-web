import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
const root = path.resolve('out'), base = '/Chiks-web';
const mime = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.txt':'text/plain; charset=utf-8','.json':'application/json','.xml':'application/xml','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.woff2':'font/woff2' };
http.createServer(async (req, res) => {
  try {
    let route = decodeURIComponent(new URL(req.url, 'http://127.0.0.1:3111').pathname);
    if (route !== base && !route.startsWith(base + '/')) { res.writeHead(404).end(); return; }
    route = route.slice(base.length) || '/';
    const target = path.resolve(root, '.' + route);
    if (target !== root && !target.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    let file;
    for (const candidate of [target, target + '.html', path.join(target, 'index.html')]) {
      try { if ((await fs.stat(candidate)).isFile()) { file = candidate; break; } } catch {}
    }
    if (!file) { res.writeHead(404).end(); return; }
    let bytes = await fs.readFile(file); const type = mime[path.extname(file)] ?? 'application/octet-stream';
    const headers = { 'Content-Type': type, 'Cache-Control':'no-cache' };
    if (/text|javascript|json|xml|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '')) { bytes = gzipSync(bytes); headers['Content-Encoding'] = 'gzip'; headers.Vary = 'Accept-Encoding'; }
    headers['Content-Length'] = bytes.length;
    res.writeHead(200, headers); res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch { res.writeHead(500).end(); }
}).listen(3111, '127.0.0.1', () => console.log('G21 exportación local: http://127.0.0.1:3111/Chiks-web/ (gzip para texto; sin caché)'));
