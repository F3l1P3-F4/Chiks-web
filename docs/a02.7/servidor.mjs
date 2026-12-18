// Revisión local de documentación A02.7; sin rutas ni integración en Next.js.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const directory = path.dirname(fileURLToPath(import.meta.url));
const imageRoot = path.resolve(directory, '../../public/images');
const mime = { '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.md':'text/plain; charset=utf-8' };
const server = http.createServer(async (req, res) => {
  if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405).end(); return; }
  try {
    const route = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const publicImage = route.startsWith('/public/images/');
    const root = publicImage ? imageRoot : directory;
    const filename = path.resolve(root, '.' + (publicImage ? route.slice('/public/images'.length) : route === '/' ? '/index.html' : route));
    if (!filename.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    const bytes = await fs.readFile(filename);
    res.writeHead(200, {'Content-Type':mime[path.extname(filename)] ?? 'application/octet-stream','Cache-Control':'no-store'}).end(req.method === 'HEAD' ? undefined : bytes);
  } catch { if (!res.headersSent) res.writeHead(404).end('Recurso no disponible'); }
});
server.listen(3215, '127.0.0.1', () => console.log('Comparación A02.7: http://localhost:3215/ · Ctrl+C para detener.'));
process.on('SIGINT', () => server.close(() => process.exit(0)));
