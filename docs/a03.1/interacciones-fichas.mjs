import fs from 'node:fs/promises';
const source=await fs.readFile(new URL('../../scripts/test-f04-integration.mjs',import.meta.url),'utf8');
const prefix=source.slice(0,source.indexOf('const a=await new Page().init()')).replace("path.resolve('docs/f04-final')","path.resolve('docs/a03.1')");
async function verify(){
 const a=await new Page().init();const report={general:[],remeras:[]};
 try{
  for(const slug of ['camperas','conjuntos-deportivos','buzos-y-hoodies']){
   await a.goto('/productos/ficha/'+slug,390);
   await a.fill('#cantidad-'+slug,20);await a.fill('#observaciones-'+slug,'Observaciones de evaluación visual. Solicito asesoramiento.');
   const state=await a.eval(`(()=>{const f=document.getElementById('cantidad-${slug}').form;return{slug:${JSON.stringify(slug)},valid:f.checkValidity(),quantity:document.getElementById('cantidad-${slug}').value,notes:document.getElementById('observaciones-${slug}').value,actions:[...document.querySelectorAll('main button[type=submit]')].map(b=>({text:b.textContent.trim(),disabled:b.disabled,form:b.form?.id}))}})()`);
   assert(state.valid);assert.equal(state.quantity,'20');assert(state.actions.every(b=>!b.disabled));report.general.push(state);
  }
  await a.goto('/productos/indumentaria/remeras-personalizadas',390);
  const first=await a.eval("document.querySelector('#product-main-image img').src");await a.click('button[aria-label^="Ver foto 2"]');await a.wait("document.querySelector('button[aria-label^=\"Ver foto 2\"]').getAttribute('aria-pressed')==='true'");assert.notEqual(await a.eval("document.querySelector('#product-main-image img').src"),first);report.remeras.push('Galería cambia a la fotografía real seleccionada');
  const id='guiada-remeras-personalizadas-ficha';
  await a.click('#'+id+'-preference-model-recto');await a.key('ArrowRight',39);assert(await a.eval(`document.getElementById('${id}-preference-model-amplio').checked`));report.remeras.push('Selección por flechas en grupo de modelos');
  await a.click('#'+id+'-preference-material-algodon');await a.click('#'+id+'-next');await a.fill('#'+id+'-quantity',20);await a.click('#'+id+'-next');
  await a.click('#'+id+'-technique-dtf');await a.click('#'+id+'-placement-frente');await a.click('#'+id+'-color-azul-francia');await a.fill('#'+id+'-notes','Observaciones de evaluación visual.');
  await a.click('#'+id+'-next');
  const review=await a.eval("({text:document.querySelector('main').innerText,buttons:[...document.querySelectorAll('main button')].filter(b=>b.checkVisibility()).map(b=>b.textContent.trim()),persisted:localStorage.getItem('las-chikas-design:consulta:v1')})");
  assert(review.text.includes('20'));assert(review.text.includes('Observaciones de evaluación visual.'));assert(review.buttons.some(t=>t.includes('Agregar a mi consulta')));assert(!review.persisted||JSON.parse(review.persisted).items.length===0);report.review=review;report.remeras.push('Tres pasos y revisión con cantidad 20 y preferencias reflejadas, sin guardar');
  report.exceptions=a.errors;assert.equal(a.errors.length,0);await fs.writeFile(path.join(dir,'interacciones-fichas.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({general:report.general.length,remeras:report.remeras,exceptions:a.errors.length,persistence:'Sin productos guardados'}));
 }finally{await a.close();}
}
try{await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nawait ('+verify.toString()+')();').toString('base64'));}catch(error){console.error(error.message.slice(0,1600));process.exitCode=1;}
