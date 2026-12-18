import fs from 'node:fs/promises';
const source=await fs.readFile(new URL('../../scripts/test-f04-integration.mjs',import.meta.url),'utf8');
const prefix=source.slice(0,source.indexOf('const a=await new Page().init()')).replace("path.resolve('docs/f04-final')","path.resolve('docs/a03.1')");
async function audit(){
 const a=await new Page().init();
 const data=JSON.parse(await fs.readFile(path.join(dir,'datos.json'),'utf8'));
 const routes=['/productos/indumentaria',...data.groups.map(x=>x.href),...data.products.map(x=>x.href)];
 const report={views:[],routes:[],keyboard:[],remeras:[]};
 try{
  for(const width of [320,390,768,1024,1440])for(const route of routes){
   await a.goto(route,width);
   await a.eval("Promise.all([...document.querySelectorAll('main img')].map(i=>{i.loading='eager';return i.decode().catch(()=>{});})).then(()=>true)");
   const view=await a.eval(`(()=>{const m=document.querySelector('main'),rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y+scrollY,w:r.width,h:r.height}},visible=e=>e.checkVisibility()&&e.getBoundingClientRect().width>0;return{width:innerWidth,route:location.pathname,title:m.querySelector('h1')?.textContent,overflow:document.documentElement.scrollWidth>innerWidth,height:document.documentElement.scrollHeight,text:m.innerText,headings:[...m.querySelectorAll('h1,h2,h3')].map(e=>({text:e.textContent,tag:e.tagName,...rect(e)})),images:[...m.querySelectorAll('img')].map(e=>({src:e.currentSrc,alt:e.alt,loaded:!!e.naturalWidth,...rect(e)})),links:[...m.querySelectorAll('a')].map(e=>({text:e.textContent.trim(),href:e.getAttribute('href'),...rect(e)})),fields:[...m.querySelectorAll('input,textarea,select')].filter(visible).map(e=>({id:e.id,type:e.type,label:e.labels?.[0]?.textContent.trim(),...rect(e)})),buttons:[...m.querySelectorAll('button')].filter(visible).map(e=>({text:e.textContent.trim(),label:e.getAttribute('aria-label'),...rect(e)})),placeholders:[...m.querySelectorAll('[role=img]')].map(e=>({label:e.getAttribute('aria-label'),text:e.textContent,...rect(e)})),duplicateIds:[...m.querySelectorAll('[id]')].map(e=>e.id).filter((id,i,arr)=>arr.indexOf(id)!==i)}})()`);
   report.views.push(view);
   if((width===390||width===1440)&&(route==='/productos/indumentaria'||route===data.products[0].href)){
    const shot=await a.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    await fs.writeFile(path.join(dir,'capturas',`actual-${route==='/productos/indumentaria'?'indumentaria':'remeras'}-${width}.png`),Buffer.from(shot.data,'base64'));
   }
  }
  for(const route of routes){report.routes.push({route,status:(await fetch(origin+route)).status});}
  await a.goto('/productos',390);await a.click('[data-category=indumentaria]');
  report.catalogEntry=await a.eval("({products:[...document.querySelectorAll('[data-product]')].map(e=>({id:e.dataset.product,href:e.getAttribute('href')})),lines:[...document.querySelectorAll('details a')].map(e=>({text:e.textContent.trim(),href:e.getAttribute('href')}))})");
  await a.goto('/productos/indumentaria',390);
  const line=await a.eval("(()=>{const e=[...document.querySelectorAll('main a')].find(e=>e.getAttribute('href')==='/productos/ficha/deportiva');e.focus();return{focused:document.activeElement===e,outline:getComputedStyle(e).outlineStyle}})()");
  await a.key('Enter',13);await a.wait("location.pathname==='/productos/ficha/deportiva'");report.keyboard.push({test:'Acceso de línea por Enter',...line,arrived:true});
  await a.goto(data.products[0].href,390);
  report.remeras.push(await a.eval("({step:1,buttons:[...document.querySelectorAll('main button')].map(e=>({text:e.textContent.trim(),id:e.id})),inputs:[...document.querySelectorAll('main input')].map(e=>({id:e.id,type:e.type,name:e.name,value:e.value}))})"));
  for(let n=0;n<2;n++){
   const next=await a.eval("(()=>{const b=[...document.querySelectorAll('main button')].find(e=>e.id.endsWith('ficha-next'));if(b){b.click();return true;}return false})()");
   if(!next)break;
   await pause(100);
   report.remeras.push(await a.eval("({step:document.querySelector('[aria-current=step]')?.textContent,text:document.querySelector('main').innerText,inputs:[...document.querySelectorAll('main input,main textarea')].filter(e=>e.checkVisibility()).map(e=>({id:e.id,type:e.type,value:e.value,label:e.labels?.[0]?.textContent.trim()}))})"));
  }
  report.exceptions=a.errors;await fs.writeFile(path.join(dir,'auditoria.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({views:report.views.length,overflows:report.views.filter(v=>v.overflow).map(v=>({width:v.width,route:v.route})),broken:report.views.flatMap(v=>v.images.filter(i=>!i.loaded)).length,routes:report.routes,exceptions:a.errors.length}));
 }finally{await a.close();}
}
await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nawait ('+audit.toString()+')();').toString('base64'));
