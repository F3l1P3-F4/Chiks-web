/* Solo prototipado: no escribe almacenamiento ni se conecta al circuito comercial. */
const root=document.getElementById('proposal');
const tabs=[...document.querySelectorAll('[data-variant]')];
let data,variant='a',selected='all';
const site=window.A031_SITE??'http://localhost:3000';
const base=window.A031_BASE??'';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const href=p=>site+base+p;
const link=(p,text,cls='')=>`<a class="${cls}" href="${esc(href(p))}">${text}</a>`;
const arrow='<span aria-hidden="true">→</span>';
function product(p){return `<a class="product" href="${esc(href(p.href))}" data-product="${esc(p.slug)}"><span class="product-photo"><img src="${esc(p.guide)}" alt="Imagen ilustrativa de ${esc(p.title)} generada con IA" width="384" height="384"></span><span class="product-copy"><h3>${esc(p.title)}</h3><span class="arrow" aria-hidden="true">›</span></span></a>`;}
function line(g,visual){
 const first=data.products.find(p=>p.href===g.products[0]);
 const photo=visual?first?.guide:g.photo;
 const count=g.products.length?`${g.products.length} ${g.products.length===1?'ficha vinculada':'fichas vinculadas'}`:'Consulta general';
 return `<article class="line" data-line="${g.slug}"><div class="line-media ${photo?'':'neutral'}">${photo?`<img src="${esc(photo)}" alt="${visual?'Imagen ilustrativa de una prenda vinculada a la línea':esc(g.title)}" ${visual?'width="384" height="384"':''}>`:`<span>${esc(g.title)}</span>`}</div><div class="line-body"><h3>${esc(g.title)}</h3><span class="count">${count}</span>${visual?'':`<p>${esc(g.description)}</p>`}${link(g.href,`Ver línea ${arrow}`)}</div></article>`;
}
function common(){return `<nav class="breadcrumb" aria-label="Ubicación">${link('/productos','Catálogo')}<span aria-hidden="true">/</span><span>Indumentaria</span></nav><header class="page-head"><div><h1>Indumentaria</h1><p>${esc(data.description)}</p></div>${link('/contacto','Consulta general','help-link')}</header>`;}
function advice(){return `<aside class="advice"><div><h2>¿Necesitás orientación para tu proyecto?</h2><p>Podés hacer una consulta general sin elegir un producto.</p></div>${link('/contacto','Consultar en Contacto','pill')}</aside>`;}
function render(){
 const products=data.products.filter(p=>p.categorySlug==='indumentaria');
 root.className='variant-'+variant;root.setAttribute('aria-labelledby','tab-'+variant);
 let html=common();
 if(variant==='a')html+=`<nav class="direct-links" aria-label="Accesos directos a productos"><strong>Ir a una ficha</strong>${products.map(p=>link(p.href,esc(p.title))).join('')}</nav><div class="section-title"><h2>Elegí tu línea</h2></div><div class="lines-grid">${data.groups.map(g=>line(g,false)).join('')}</div>${advice()}`;
 if(variant==='b')html+=`<div class="section-title"><h2>Encontrá tu línea</h2></div><div class="lines-grid">${data.groups.map(g=>line(g,true)).join('')}</div><p class="image-note">Imágenes ilustrativas de productos vinculados actualmente a cada línea. No representan su oferta completa.</p><div class="section-title"><h2>También podés ir directo al producto</h2></div><div class="product-grid">${products.map(product).join('')}</div>${advice()}`;
 if(variant==='c'){
  const group=data.groups.find(g=>g.slug===selected);
  const available=group?products.filter(p=>group.products.includes(p.href)):products;
  html+=`<section class="filter-block" aria-labelledby="filter-title"><h2 id="filter-title">Ver productos por línea</h2><div class="filters" role="group" aria-label="Filtrar por las líneas existentes">${[{slug:'all',title:'Todas'},...data.groups].map(g=>`<button type="button" data-filter="${g.slug}" aria-pressed="${selected===g.slug}">${esc(g.title)}</button>`).join('')}</div></section><div class="results-head"><h2>${group?esc(group.title):'Elegí tu producto'}</h2>${group?link(group.href,'Ver página de la línea'):''}</div><div class="product-grid" aria-label="Fichas de productos">${available.length?available.map(product).join(''):`<div class="empty"><h3>Consultá por esta línea</h3><p>No hay fichas vinculadas a Bandas en la configuración actual del sitio.</p>${link('/contacto','Consulta general','pill')}${link(group.href,'Ver página de Bandas')}</div>`}</div><p class="image-note">Imágenes ilustrativas. Los productos y sus características están sujetos a confirmación.</p><p class="image-note" role="status" aria-live="polite">${available.length} ${available.length===1?'ficha vinculada':'fichas vinculadas'}${group?' a '+esc(group.title):' a Indumentaria'}. Para preparar tu consulta, abrí una ficha.</p><nav class="lines-index" aria-label="Páginas de las líneas">${data.groups.map(g=>link(g.href,esc(g.title))).join('')}</nav>${advice()}`;
 }
 root.innerHTML=html;
 root.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.filter;render();root.querySelector(`[data-filter="${selected}"]`).focus();}));
}
function activate(value,focus=false){variant=value;selected='all';for(const t of tabs){const active=t.dataset.variant===value;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;if(active&&focus)t.focus();}history.replaceState(null,'','?variante='+value);render();}
tabs.forEach((t,index)=>{t.addEventListener('click',()=>activate(t.dataset.variant));t.addEventListener('keydown',e=>{let next=index;if(e.key==='ArrowRight')next=(index+1)%tabs.length;else if(e.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;e.preventDefault();activate(tabs[next].dataset.variant,true);});});
document.querySelectorAll('[data-site]').forEach(a=>a.href=href(a.dataset.site));
fetch('/datos.json').then(r=>{if(!r.ok)throw Error('Datos no disponibles');return r.json();}).then(value=>{data=value;const q=new URLSearchParams(location.search).get('variante');activate(['a','b','c'].includes(q)?q:'a');}).catch(()=>{root.innerHTML='<h1>No pudimos cargar la comparación</h1><p>Recargá la página con el servidor de documentación activo.</p>';});
