import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
const docs=path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1')));
const publicRoot=path.resolve(docs,'../../public');
const site=process.env.A031_SITE_URL??'http://localhost:3000';
const base=process.env.A031_BASE_PATH??'';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png'};
http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/contexto.js'){res.writeHead(200,{'Content-Type':types['.js']}).end(`window.A031_SITE=${JSON.stringify(site)};window.A031_BASE=${JSON.stringify(base)};`);return;}
 const images=url.pathname.startsWith('/images/');const root=images?publicRoot:docs;
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 const content=await fs.readFile(file);
 res.writeHead(200,{'Content-Type':types[path.extname(file)]??'application/octet-stream','Cache-Control':'no-store'}).end(content);
 }catch{res.writeHead(404).end('Archivo no disponible');}
}).listen(3216,'127.0.0.1',()=>console.log('A03.1: http://localhost:3216/'));
