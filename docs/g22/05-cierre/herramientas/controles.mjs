import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {Page} from './browser.mjs';
const p=await new Page().init(),report={views:[]};
try{
  for(const width of [320,390,768,1440]){
    await p.goto('/',width);
    const row=await p.eval(`(()=>{const targets=[...document.querySelectorAll('main ul li > a')];const dimensions=targets.map(a=>({text:a.textContent.trim(),w:a.getBoundingClientRect().width,h:a.getBoundingClientRect().height}));const all=[...document.querySelectorAll('main a,main button')].filter(e=>e.checkVisibility());const r=e=>e.getBoundingClientRect();return{dimensions,overlaps:targets.flatMap(a=>all.filter(b=>a!==b&&!a.contains(b)&&!b.contains(a)&&Math.min(r(a).right,r(b).right)>Math.max(r(a).left,r(b).left)&&Math.min(r(a).bottom,r(b).bottom)>Math.max(r(a).top,r(b).top)).map(b=>({a:a.textContent.trim(),b:b.textContent.trim()}))),gaps:[...document.querySelectorAll('main ul')].filter(ul=>ul.querySelector('li > a')).flatMap(ul=>{const a=[...ul.querySelectorAll('li > a')];return a.slice(1).map((e,i)=>r(e).top-r(a[i]).bottom)})}})()`);
    assert.equal(row.dimensions.length,15);assert(row.dimensions.every(r=>r.w>=24&&r.h>=24));assert.equal(row.overlaps.length,0);assert(row.gaps.every(g=>g>=4));report.views.push({width,...row});
  }
  await p.goto('/soluciones',390);assert.equal(await p.eval("document.querySelectorAll('[data-solution-profile]').length"),5);
  await p.click('#perfil-obras');await p.wait("document.querySelector('[data-solution-results]').dataset.solutionResults==='obras'");
  const works=await p.eval("[...document.querySelectorAll('[data-solution-product]')].map(e=>e.dataset.solutionProduct)");assert(!works.includes('microperforados'));assert.equal(works.length,4);
  report.solutions={profiles:5,works};assert.deepEqual(p.errors,[]);report.passed=true;
}finally{await fs.writeFile('docs/g22/05-cierre/controles.json',JSON.stringify(report,null,2));await p.close();}
console.log(JSON.stringify(report));
