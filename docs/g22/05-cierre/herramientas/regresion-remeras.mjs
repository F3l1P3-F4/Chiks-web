// Reutiliza V11 con su recorrido actual de envío, sin escribir en documentación anterior.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
let support=await fs.readFile('scripts/test-f04-integration.mjs','utf8');
const start=support.indexOf('if(production){const root='),end=support.indexOf('\nclass Page',start);
if(start<0||end<0)throw Error('Cambió el soporte de F04.');
support=(support.slice(0,start)+support.slice(end)).replaceAll('docs/f04-final','docs/g22/05-cierre/regresion-v11');
const file=path.resolve('docs/g22/05-cierre/herramientas/soporte-f04.mjs');await fs.writeFile(file,support);
let source=await fs.readFile('scripts/test-v11.mjs','utf8');
source=source.replace("new URL('./test-f04-integration.mjs', import.meta.url)",`new URL(${JSON.stringify(pathToFileURL(file).href)})`).replaceAll('li[data-selection-key','[data-selection-key');
source=source.split('\n').filter(line=>!line.includes('await page.shot(')).join('\n');
source=source.replace('V10.1: celular y escritorio, controles por teclado, dos capturas','V10.1: celular y escritorio, controles por teclado');
const begin=source.indexOf("    await test('Editar sin duplicar"),finish=source.indexOf('    assert.deepEqual(page.errors,[]);',begin);
if(begin<0||finish<0)throw Error('Cambió el límite de la prueba V11.');
source=source.slice(0,begin)+`    await test('Editar una configuración y cancelar otro borrador sin sobrescribir',async()=>{
      await page.click('#'+p+'-technique-vinilo');await page.fill('#'+p+'-notes','Texto editado de G22.2');await next();await page.text('Guardar cambios');await page.wait("!!document.getElementById('cliente-fullName')");
      const saved=(await page.items())[0];assert.equal((await page.items()).length,1);assert.equal(saved.configurationId,id);assert.equal(saved.quantity,20);assert.equal(saved.configuration.choices.technique.id,'vinilo');assert.equal(saved.configuration.choices.color.id,'azul-francia');assert.equal(saved.configuration.sizes.length,2);assert.equal(saved.configuration.placements.length,2);
      await edit(id);await page.fill('#'+p+'-request-model','Borrador que no debe guardarse');await page.text('Cancelar edición y volver a Mi consulta');await page.wait("!!document.getElementById('cliente-fullName')");assert.deepEqual((await page.items())[0],saved);
    });
`+source.slice(finish);
source=source.replace("console.error('V11:',error.message)","console.error('V11:',error.message.slice(0,1600))");
await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
