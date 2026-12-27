import fs from 'node:fs/promises';
import { Page, pause } from './browser.mjs';
const p=await new Page().init(),report={touch:[],hero:{},works:{},errors:[]};
try{
 await p.goto('/soluciones',390);await p.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await p.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 async function target(){return p.eval("(()=>{const l=document.querySelector('[data-solution-carousel] ul');l.scrollLeft=0;l.scrollIntoView({block:'center',behavior:'instant'});const r=l.getBoundingClientRect();return{x:r.x+r.width*.8,y:r.y+r.height/2,w:r.width}})()");}
 for(const distance of [-250,250]){const t=await target();await pause(200);await p.send('Input.synthesizeScrollGesture',{x:t.x,y:t.y,xDistance:distance,yDistance:0,speed:400,gestureSourceType:'touch'});await pause(700);report.touch.push({method:'synthesizeScrollGesture',distance,scrollLeft:await p.eval("document.querySelector('[data-solution-carousel] ul').scrollLeft")});}
 const t=await target();await pause(200);await p.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:t.x,y:t.y,id:0,radiusX:1,radiusY:1,force:1}]});for(let i=1;i<=12;i++){await p.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:t.x-i*20,y:t.y,id:0,radiusX:1,radiusY:1,force:1}]});await pause(20)}await p.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause(800);report.touch.push({method:'dispatchTouchEvent finger right-to-left',scrollLeft:await p.eval("document.querySelector('[data-solution-carousel] ul').scrollLeft")});
 await p.send('Emulation.setTouchEmulationEnabled',{enabled:false});
 await p.goto('/',1440);await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
 const current=()=>p.eval("document.querySelector('#hero-fotografias img:not([aria-hidden=true])')?.alt");
 const initial=await current();await pause(4400);const next=await current();report.hero.automatic={initial,next,changed:initial!==next};
 await p.eval("document.getElementById('hero-fotografias').focus()");const focused=await current();await pause(4300);report.hero.focusPause={initial:focused,after:await current()};await p.key('ArrowRight',39);await pause(750);report.hero.manual={after:await current(),changed:(await current())!==focused};
 await p.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await p.eval('document.activeElement.blur()');const reduced=await current();await pause(4300);report.hero.reducedMotion={initial:reduced,after:await current()};
 await p.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 await p.goto('/trabajos-realizados',1440);const coords=await p.eval("(()=>{const a=[...document.querySelectorAll('main a')].find(e=>new URL(e.href).pathname.startsWith('/Chiks-web/trabajos-realizados/'));const r=a.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
 await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',...coords});await pause(400);
 report.works=await p.eval("({links:[...document.querySelectorAll('main a')].filter(e=>new URL(e.href).pathname.startsWith('/Chiks-web/trabajos-realizados/')).map(a=>({text:a.textContent.trim(),filters:[...a.querySelectorAll('*')].map(e=>getComputedStyle(e).filter).filter(v=>v!=='none')})),titleFilter:getComputedStyle(document.querySelector('main h1')).filter})");
 report.errors=p.errors;
}catch(e){report.failure=e.message;throw e}finally{await p.close();await fs.writeFile('docs/g22/05-cierre/interacciones.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));}
