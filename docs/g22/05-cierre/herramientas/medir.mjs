// Misma versión y ajustes de Lighthouse que G21/G22; sólo genera evidencia nueva.
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {Page,fixture} from './browser.mjs';
const root=process.env.G21_LIGHTHOUSE_ROOT;
if(!root)throw Error('Indicar G21_LIGHTHOUSE_ROOT: instalación existente, sin agregar dependencias.');
const {default:lighthouse}=await import(pathToFileURL(path.join(root,'core/index.js')).href);
const {default:desktop}=await import(pathToFileURL(path.join(root,'core/config/desktop-config.js')).href);
const dir='docs/g22/05-cierre',port=9403;
await fs.mkdir(dir+'/lighthouse',{recursive:true});
const extra=process.argv.includes('--inicio-extra');
const report=extra?JSON.parse(await fs.readFile(dir+'/mediciones.json','utf8')):{at:new Date().toISOString(),runs:[]};
const cases=extra?[['inicio','/',0,'mobile',2],['inicio','/',0,'mobile',3]]:[
 ...[1,2,3].flatMap(iteration=>[['consulta-vacia','/mi-consulta',0,'mobile',iteration],['remeras','/productos/indumentaria/remeras-personalizadas',0,'mobile',iteration]]),
 ['consulta-uno','/mi-consulta',1,'mobile',1],['consulta-varios','/mi-consulta',2,'mobile',1],['inicio','/',0,'mobile',1],
 ...[0,1,2].map(count=>['consulta-'+count,'/mi-consulta',count,'desktop',1]),['remeras','/productos/indumentaria/remeras-personalizadas',0,'desktop',1],
];
for(const [name,route,count,mode,iteration] of cases){
 const p=await new Page().init();try{await p.goto(route);await p.eval(count?`localStorage.setItem('las-chikas-design:consulta:v1',${JSON.stringify(JSON.stringify(fixture(count)))})`:"localStorage.removeItem('las-chikas-design:consulta:v1')");}finally{await p.close();}
 const settings=mode==='desktop'?{...desktop.settings,screenEmulation:{mobile:false,width:1440,height:900,deviceScaleFactor:1,disabled:false}}:{formFactor:'mobile',screenEmulation:{mobile:true,width:390,height:844,deviceScaleFactor:1.75,disabled:false}};
 const result=await lighthouse('http://127.0.0.1:3111/Chiks-web'+route,{port,output:['html','json'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']},{extends:'lighthouse:default',settings:{...settings,throttlingMethod:'simulate',disableStorageReset:count>0,maxWaitForLoad:30000}});
 const j=result.lhr,a=j.audits,stem=`${name}-${mode}-${iteration}`;
 await fs.writeFile(`${dir}/lighthouse/${stem}.json`,JSON.stringify(j));await fs.writeFile(`${dir}/lighthouse/${stem}.html`,result.report[0]);
 const row={name,route,count,mode,iteration,lcpMs:a['largest-contentful-paint'].numericValue,cls:a['cumulative-layout-shift'].numericValue,fcpMs:a['first-contentful-paint'].numericValue,tbtMs:a['total-blocking-time'].numericValue,scores:Object.fromEntries(Object.entries(j.categories).map(([key,c])=>[key,Math.round(c.score*100)])),targetSize:a['target-size']?.score,element:a['lcp-breakdown-insight']?.details?.items?.find(i=>i.type==='node'),settings:j.configSettings,chrome:j.environment.hostUserAgent,lighthouse:j.lighthouseVersion,warnings:j.runWarnings,error:j.runtimeError,report:`lighthouse/${stem}.html`};
 report.runs.push(row);await fs.writeFile(dir+'/mediciones.json',JSON.stringify(report,null,2));console.log(JSON.stringify({name,mode,iteration,lcpMs:row.lcpMs,cls:row.cls,targetSize:row.targetSize}));
 if(j.runtimeError)throw Error(JSON.stringify(j.runtimeError));
}
