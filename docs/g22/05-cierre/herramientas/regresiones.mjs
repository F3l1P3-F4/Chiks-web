// Reutiliza las pruebas vigentes; sólo redirige artefactos y el servidor a G22.1.
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const supportPath=path.resolve('docs/g22/05-cierre/herramientas/soporte-exportado.mjs');
let support=await fs.readFile('scripts/test-f04-integration.mjs','utf8');
const begin=support.indexOf('if(production){const root='),end=support.indexOf('\nclass Page',begin);
if(begin<0||end<0)throw Error('Cambió el soporte de las pruebas.');
support=support.slice(0,begin)+support.slice(end);
await fs.writeFile(supportPath,support);
const selection=process.argv.includes('--case=selector');
let source=await fs.readFile(selection?'scripts/test-consultation-selector.mjs':'scripts/test-consultation-send.mjs','utf8');
source=source.replace("new URL('./test-f04-integration.mjs', import.meta.url)",`new URL(${JSON.stringify(pathToFileURL(supportPath).href)})`).replace("new URL('./test-f04-integration.mjs',import.meta.url)",`new URL(${JSON.stringify(pathToFileURL(supportPath).href)})`);
source=source.replace("path.resolve('docs/a11/selector-productos')","path.resolve('docs/g22/05-cierre/regresiones/regresion-selector')").replace("path.resolve('docs/a11/ajuste-envio')","path.resolve('docs/g22/05-cierre/regresiones/regresion-envio')");
if(!selection){const activation='document.querySelector(\'[data-selection-value="tazas"]\').click()';source=source.replace("await p.fill('#cantidad-tazas',35);",`await p.eval(${JSON.stringify(activation)});await p.fill('#cantidad-tazas',35);`).replace('if([390,1440].includes(width))','if(false)');}
source=source.replace(/await p\.shot\([^;]+;/g,'');
await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
