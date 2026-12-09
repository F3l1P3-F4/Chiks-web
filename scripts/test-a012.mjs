// Comparación A01.2: un único Chromium/CDP; no envíos ni cambios en consultas.
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('./test-f04-integration.mjs', import.meta.url), 'utf8');
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/a01.2')");
async function verify() {
 const a=await new Page().init();const report={widths:[],checks:[],performance:{},errors:[]};
 const capturesOnly=process.argv.includes('--captures-only');
 const videoOnly=process.argv.includes('--video-only');
 const state=()=>a.eval("[...document.querySelectorAll('dialog [data-variant]')].map(e=>({variant:e.dataset.variant,photo:Number(e.dataset.photo),moving:e.dataset.moving==='true'}))");
 async function check(name,run){const detail=await run();report.checks.push({name,result:'correcto',detail});console.log('OK: '+name);}
 async function open(width=1440){await a.goto('/',width);await a.eval("location.hash='comparar-parallax';true");await a.wait("!!document.querySelector('dialog[open]')&&!!document.querySelector('button[aria-label^=\"Ver fotografía 1\"]:not(:disabled)')");await a.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});}
 async function capture(selector,name){
  await a.eval(`document.documentElement.style.scrollbarGutter='stable';document.querySelector('dialog').style.scrollbarGutter='stable';document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center',behavior:'instant'});true`);
  // Viewport completo: el diálogo nativo no comparte el scroll del documento subyacente.
  const shot=await a.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(path.join(dir,'capturas',name+'.png'),Buffer.from(shot.data,'base64'));
 }
 async function freezeMidpoint(){await a.eval("for(const id of window.__a012Timers.get(700)??[])clearTimeout(id);document.querySelector('dialog').getAnimations({subtree:true}).forEach(animation=>{animation.pause();animation.currentTime=325});true");}
 await a.send('Page.addScriptToEvaluateOnNewDocument',{source:`
  window.__a012Timers=new Map();window.__a012Max=0;window.__a012Fire=[];
  const original=window.setTimeout, cancel=window.clearTimeout;
  window.setTimeout=function(callback,delay,...args){if(![4000,700].includes(delay))return original(callback,delay,...args);
   const began=performance.now();const id=original(()=>{window.__a012Timers.get(delay).delete(id);if(delay===4000)window.__a012Fire.push(performance.now()-began);callback(...args)},delay);
   if(!window.__a012Timers.has(delay))window.__a012Timers.set(delay,new Set());window.__a012Timers.get(delay).add(id);
   if(delay===4000)window.__a012Max=Math.max(window.__a012Max,window.__a012Timers.get(delay).size);return id;
  };window.clearTimeout=function(id){for(const ids of window.__a012Timers.values())ids.delete(id);return cancel(id)};
 `});
 try{
  if(process.argv.includes('--mobile-performance')){
   await open(390);await a.send('Emulation.setCPUThrottlingRate',{rate:4});
   await a.eval("window.__mobileTimes=[];window.__mobileLong=[];window.__mobileShifts=[];let last=performance.now();window.__mobileRun=true;function sample(t){window.__mobileTimes.push(t-last);last=t;if(window.__mobileRun)requestAnimationFrame(sample)}requestAnimationFrame(sample);new PerformanceObserver(list=>window.__mobileLong.push(...list.getEntries().map(e=>e.duration))).observe({type:'longtask',buffered:false});new PerformanceObserver(list=>window.__mobileShifts.push(...list.getEntries().filter(e=>!e.hadRecentInput).map(e=>e.value))).observe({type:'layout-shift',buffered:false});true");
   await pause(8700);
   const result=await a.eval("(()=>{window.__mobileRun=false;const samples=window.__mobileTimes.toSorted((a,b)=>a-b);return{width:innerWidth,cpuThrottle:4,seconds:8.7,rafP95:samples[Math.floor(samples.length*.95)],longTasks:window.__mobileLong,layoutShift:window.__mobileShifts.reduce((a,b)=>a+b,0),photo:Number(document.querySelector('[data-variant=\"12A\"]').dataset.photo)}})()");
   assert.equal(result.photo,3);assert.equal(result.layoutShift,0);await fs.writeFile(path.join(dir,'rendimiento-mobile.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));return;
  }
  if(production){
   await a.goto('/#comparar-parallax',390);await pause(500);
   assert(!await a.eval("!!document.querySelector('dialog')"));
   assert(await a.eval("!!document.getElementById('hero-fotografias')"));
   assert(!await a.eval("!!document.querySelector('div:has(> #hero-fotografias) a')"));
   const first=await a.eval("document.querySelector('#hero-fotografias img:not([aria-hidden])').alt");await pause(6300);
   assert.notEqual(await a.eval("document.querySelector('#hero-fotografias img:not([aria-hidden])').alt"),first);
   report.checks.push({name:'Producción: comparación ausente; A01.1 sin barra y autoavance original de seis segundos',result:'correcto'});
  }else{
   if(!capturesOnly&&!videoOnly)await check('Las cinco fotos, sincronización y ciclo real 5 → 1 cada cuatro segundos',async()=>{
    await open();
    await a.eval("window.__a012Photos=[Number(document.querySelector('[data-variant=\"12A\"]').dataset.photo)];window.__a012Shift=[];window.__a012Long=[];window.__a012Raf=[];new MutationObserver(()=>{const n=Number(document.querySelector('[data-variant=\"12A\"]').dataset.photo);if(window.__a012Photos.at(-1)!==n)window.__a012Photos.push(n)}).observe(document.querySelector('[data-variant=\"12A\"]'),{attributes:true,attributeFilter:['data-photo']});new PerformanceObserver(list=>window.__a012Shift.push(...list.getEntries().filter(e=>!e.hadRecentInput).map(e=>e.value))).observe({type:'layout-shift',buffered:false});new PerformanceObserver(list=>window.__a012Long.push(...list.getEntries().map(e=>e.duration))).observe({type:'longtask',buffered:false});let last=performance.now();function frame(t){window.__a012Raf.push(t-last);last=t;if(window.__a012Raf.length<1500)requestAnimationFrame(frame)}requestAnimationFrame(frame);true");
    for(let n=0;n<5;n++){await pause(4000);const s=await state();assert.equal(s[0].photo,s[1].photo);}
    await a.wait('window.__a012Photos.length>=6');assert.deepEqual(await a.eval('window.__a012Photos.slice(0,6)'),[1,2,3,4,5,1]);
    assert.equal(await a.eval('window.__a012Max'),1);
    const durations=await a.eval('window.__a012Fire');assert(durations.every(ms=>ms>=3900&&ms<4800));
    report.performance=await a.eval('({cycleIntervals:window.__a012Fire,layoutShift:window.__a012Shift.reduce((a,b)=>a+b,0),longTasks:window.__a012Long,rafP95:window.__a012Raf.toSorted((a,b)=>a-b)[Math.floor(window.__a012Raf.length*.95)]})');
    assert.equal(report.performance.layoutShift,0);return report.performance;
   });
   if(!videoOnly)await check('Cuatro anchos; mismo marco, encuadre y fotos; capturas de reposo y transición',async()=>{
    for(const width of[390,768,1024,1440]){
     await open(width);await a.text('Pausar comparación','dialog');
     const measure=await a.eval("(()=>{const d=document.querySelector('dialog');return{width:innerWidth,overflow:d.scrollWidth>d.clientWidth,frames:[...d.querySelectorAll('[data-variant]')].map(e=>{const r=e.getBoundingClientRect();return{variant:e.dataset.variant,width:r.width,height:r.height,radius:getComputedStyle(e).borderRadius}})}})()");
     assert(!measure.overflow);assert.equal(measure.frames[0].width,measure.frames[1].width);assert.equal(measure.frames[0].height,measure.frames[1].height);
     report.widths.push(measure);
     for(let photo=1;photo<=5;photo++){
      await a.click(`dialog button[aria-label^="Ver fotografía ${photo}:"]`);await pause(750);
      const sources=await a.eval("[...document.querySelectorAll('dialog [data-variant]')].map(e=>{const i=e.querySelector('img:not([aria-hidden])');return{src:i.currentSrc,position:getComputedStyle(i).objectPosition,fit:getComputedStyle(i).objectFit,loaded:i.complete&&i.naturalWidth>0}})");
      assert(sources.every(i=>i.loaded&&i.fit==='cover'));assert.deepEqual(sources[0],sources[1]);
      if(width===390||width===1440)await capture('[data-variant="12B"]',`foto-${photo}-${width}`);
     }
     if(width===390||width===1440){
      await a.click('dialog button[aria-label^="Ver fotografía 1:"]');await pause(750);
      await a.click('dialog button[aria-label^="Ver fotografía 2:"]');await pause(80);await freezeMidpoint();
      const styles=await a.eval("[...document.querySelectorAll('dialog [data-variant]')].map(e=>({variant:e.dataset.variant,animations:e.getAnimations({subtree:true}).map(a=>({name:a.animationName,duration:a.effect.getTiming().duration,composite:a.effect.getKeyframes().map(k=>({transform:k.transform,opacity:k.opacity}))}))}))");
      assert(styles.every(s=>s.animations.every(a=>a.duration===650)));
      await capture('section[aria-labelledby="title-12A"]',`12a-transicion-${width}`);await capture('section[aria-labelledby="title-12B"]',`12b-transicion-${width}`);
     }
    }
   });
   if(!capturesOnly){
   if(!videoOnly){
   await check('Pausa, teclado, foco, Escape y limpieza de temporizadores',async()=>{
    await open(390);await a.eval("document.querySelector('[data-variant=\"12A\"]').focus();true");
    const focused=await state();await pause(4300);assert.deepEqual(await state(),focused);
    await a.key('ArrowRight',39);await pause(750);assert.equal((await state())[0].photo,2);
    assert(await a.eval("getComputedStyle(document.activeElement).outlineStyle!=='none'"));
    await a.key(' ',32);await a.eval('document.activeElement.blur();true');await pause(4300);assert.equal((await state())[0].photo,2);
    await a.key('Escape',27);await a.wait("!document.querySelector('dialog')&&!!document.getElementById('hero-fotografias')");
    assert.equal(await a.eval('document.activeElement.id'),'hero-fotografias');assert.equal(await a.eval('window.__a012Timers.get(4000)?.size??0'),0);
   });
   await check('Movimiento reducido: sin autoavance ni animación; navegación manual disponible',async()=>{
    await a.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await open(390);await pause(4300);
    assert.equal((await state())[0].photo,1);await a.click('dialog button[aria-label^="Ver fotografía 3:"]');assert.equal((await state())[0].photo,3);
    assert(await a.eval("document.querySelector('dialog').getAnimations({subtree:true}).length===0"));assert.equal(await a.eval('window.__a012Timers.get(4000)?.size??0'),0);
    await a.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
   });
   await check('Pausa por hover y preferencia reducida cambiada durante la transición',async()=>{
    await open(1440);
    const p=await a.eval("(()=>{const r=document.querySelector('[data-variant=\"12A\"]').getBoundingClientRect();return{x:r.x+25,y:r.y+25}})()");await a.send('Input.dispatchMouseEvent',{type:'mouseMoved',...p});await pause(4300);
    assert.equal((await state())[0].photo,1);await a.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
    await a.click('dialog button[aria-label^="Ver fotografía 2:"]');await pause(100);
    await a.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await pause(100);
    assert(await a.eval("document.querySelector('dialog').getAnimations({subtree:true}).length===0"));assert((await state()).every(s=>!s.moving));
    await a.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
   });
   }
   if(process.argv.includes('--video')||videoOnly){
    await check('Video real de ambas variantes sincronizadas',async()=>{
     await a.send('Emulation.setCPUThrottlingRate',{rate:1});
     await open(1440);await a.text('Pausar comparación','dialog');await a.click('dialog button[aria-label^="Ver fotografía 1:"]');await pause(750);
     await a.eval(`window.__a012Canvas=document.createElement('canvas');window.__a012Canvas.width=1440;window.__a012Canvas.height=1000;window.__a012Chunks=[];true`);
     async function draw(){const shot=await a.send('Page.captureScreenshot',{format:'jpeg',quality:85,captureBeyondViewport:false});await a.eval(`(async()=>{const image=await createImageBitmap(await(await fetch('data:image/jpeg;base64,${shot.data}')).blob());window.__a012Canvas.getContext('2d').drawImage(image,0,0,1440,1000);image.close();return true})()`);}
     await draw();
     await a.eval(`window.__a012Recorder=new MediaRecorder(window.__a012Canvas.captureStream(20),{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:3000000});window.__a012Recorder.ondataavailable=e=>{if(e.data.size)window.__a012Chunks.push(e.data)};window.__a012Recorder.start();true`);
     await a.text('Reanudar comparación','dialog');await a.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
     let drawn=0;const began=Date.now();while(Date.now()-began<21500){await draw();drawn++;await pause(40);}
     const data=await a.eval("new Promise(resolve=>{window.__a012Recorder.onstop=async()=>{const blob=new Blob(window.__a012Chunks,{type:'video/webm'});const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(blob)};window.__a012Recorder.stop()})");
     await fs.writeFile(path.join(dir,'comparacion-12a-12b.webm'),Buffer.from(data,'base64'));return{drawnFrames:drawn,seconds:(Date.now()-began)/1000,source:'Capturas reales del viewport completo mediante CDP; sin alterar temporizadores'};
    });
   }
   }
  }
  assert.equal(a.errors.length,0);report.errors=a.errors;
  await fs.writeFile(path.join(dir,videoOnly?'video.json':capturesOnly?'capturas.json':production?'produccion.json':'pruebas.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
 }finally{await a.send('Emulation.setCPUThrottlingRate',{rate:1});await a.close();if(server)await new Promise(resolve=>server.close(resolve));}
}
try{await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nawait ('+verify.toString()+')();').toString('base64'));}
catch(e){console.error(e.message.slice(0,1600));process.exitCode=1;}
