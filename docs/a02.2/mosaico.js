/* Estado exclusivo del prototipo. No lee ni escribe almacenamiento comercial. */
const catalogue=window.MOSAIC_CATALOG;
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function internalUrl(route){return new URL(catalogue.basePath+route,catalogue.siteOrigin).href;}
const iconPaths={
 indumentaria:'<path d="m8 5 5-2c2 4 12 4 14 0l5 2 7 8-6 5-3-4v23H10V14l-3 4-6-5 7-8Z"/>',
 merchandising:'<path d="M5 8h25v23c0 5-5 8-12 8S5 36 5 31V8Z"/><path d="M30 12h4c9 0 9 14 0 14h-4M4 40h28"/>',
 grafica:'<path d="m3 13 18-9 18 9-18 9-18-9ZM3 22l18 9 18-9M3 31l18 9 18-9"/>',
};
const icon=category=>`<svg viewBox="0 0 42 44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[category]}</svg>`;
const arrow='<svg viewBox="0 0 10 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 2 6 7-6 7"/></svg>';
// Pictogramas neutros: identifican el tipo de producto, sin simular una fotografía
// ni afirmar modelos, materiales o terminaciones disponibles.
const productShapes={
 'remeras-personalizadas':'<path d="m20 13 9-4c2 6 8 6 10 0l9 4 9 12-9 7-5-6v28H25V26l-5 6-9-7 9-12Z"/>',
 camperas:'<path d="m21 14 9-5 4 7 4-7 9 5 9 32-10 3-5-22v29H27V27l-5 22-10-3 9-32Z"/><path d="M34 17v38M27 39h-5m19 0h5M28 9l6 8 6-8"/>',
 'conjuntos-deportivos':'<path d="m13 12 8-3c1 5 7 5 8 0l8 3 6 9-7 5-4-5v19H18V21l-4 5-7-5 6-9Z"/><path d="M39 35h15l4 21H47l-1-10-2 10H33l6-21Z"/>',
 gorras:'<path d="M13 37v-5c0-22 33-22 33 0v5H13Z"/><path d="M13 37c14 0 26 1 34 5 5 3 7 8 3 9-13 1-28-3-37-9v-5ZM30 14v21"/>',
 tazas:'<path d="M13 17h30v28c0 11-30 11-30 0V17Z"/><path d="M43 22h5c12 0 12 19 0 19h-5M10 55h39"/>',
 'buzos-y-hoodies':'<path d="M25 18c0-18 18-18 18 0l8 5 7 24-10 3-6-18v24H26V32l-6 18-10-3 7-24 8-5Z"/><path d="m25 18 9 8 9-8M29 41h10l3 8H26l3-8ZM31 25v9m6-9v9"/>',
 llaveros:'<circle cx="26" cy="18" r="10"/><path d="m30 26 5 7"/><rect x="24" y="32" width="26" height="25" rx="5"/><circle cx="37" cy="38" r="2"/>',
 neceseres:'<path d="M15 23h38l4 29H11l4-29Z"/><path d="M16 29h36M45 28v7M17 22l5-7h24l5 7"/>',
 banderas:'<path d="M14 9v49M15 12c12-9 24 9 39 0v27c-15 9-27-9-39 0M9 58h13"/>',
 'regalos-empresariales':'<rect x="13" y="29" width="42" height="27" rx="2"/><path d="M10 22h48v10H10ZM34 22v34M34 22C12 22 15 4 25 10l9 12Zm0 0c22 0 19-18 9-12L34 22Z"/>',
 botineros:'<rect x="12" y="23" width="44" height="29" rx="7"/><path d="M25 23v-6c0-8 18-8 18 0v6M20 28v20m28-20v20M23 30h22M45 29v6"/>',
 mochilas:'<path d="M16 28c0-23 36-23 36 0v25H16V28Z"/><rect x="22" y="35" width="24" height="16" rx="4"/><path d="M27 14v-4h14v4M16 30l-5 4v15h5m36-19 5 4v15h-5"/>',
 toallones:'<path d="M20 10h28v46H20V10Z"/><path d="M20 17h28M20 48h28M24 56v4m6-4v4m8-4v4m6-4v4"/>',
 'banderas-deportivas':'<path d="M14 9v49M15 12c12-9 24 9 39 0v27c-15 9-27-9-39 0M9 58h13"/>',
 lonas:'<rect x="8" y="15" width="52" height="37" rx="2"/><circle cx="13" cy="20" r="1"/><circle cx="55" cy="20" r="1"/><circle cx="13" cy="47" r="1"/><circle cx="55" cy="47" r="1"/><path d="M20 29h28m-28 8h20"/>',
 banners:'<path d="M22 10h24v43H22V10ZM18 55h32M26 58l-3 3m19-3 3 3M27 21h14m-14 9h14m-14 9h9"/>',
 vinilos:'<path d="M12 12h44v29L40 57H12V12Z"/><path d="M40 57V41h16M20 23h28M20 31h20"/>',
 microperforados:'<rect x="11" y="11" width="46" height="46" rx="2"/><path d="M34 11v46M11 34h46"/><g fill="currentColor" stroke="none"><circle cx="19" cy="20" r="1.4"/><circle cx="26" cy="20" r="1.4"/><circle cx="19" cy="27" r="1.4"/><circle cx="26" cy="27" r="1.4"/><circle cx="42" cy="42" r="1.4"/><circle cx="49" cy="42" r="1.4"/><circle cx="42" cy="49" r="1.4"/><circle cx="49" cy="49" r="1.4"/></g>',
 backlite:'<rect x="11" y="19" width="46" height="30" rx="3"/><path d="M17 25h34v18H17ZM34 7v5M34 56v5M4 34h3m54 0h3"/>',
 marquesinas:'<path d="M9 26h50v16H9V26ZM14 42v15m40-15v15M16 31h36m-36 6h22M9 26l7-10h36l7 10"/>',
 vidrieras:'<rect x="9" y="12" width="50" height="45" rx="2"/><path d="M9 22h50M34 22v35M16 32h11m-11 7h11m15 9h9"/>',
 'ploteo-vehicular':'<path d="M8 24h31l12 11h8v15H8V24ZM39 25v11h12M14 31h18"/><circle cx="20" cy="51" r="6"/><circle cx="48" cy="51" r="6"/>',
 'stands-y-carteleria':'<path d="M12 17h44v39H12V17ZM17 17V9h34v8M27 56V35h14v21M19 25h30"/>',
};
function placeholder(product){return `<svg class="product-placeholder" viewBox="0 0 68 68" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${productShapes[product.id]??productShapes.lonas}</svg><small>Sin foto</small>`;}
const selectors=document.getElementById('categories');
selectors.innerHTML=catalogue.categories.map(category=>`<button class="mosaic" type="button" data-category="${category.slug}" aria-pressed="false" aria-controls="opciones"><img class="mosaic-photo primary" src="${escapeText(category.photos[0].src)}" alt="" style="object-position:${category.photos[0].position}"><img class="mosaic-photo secondary" src="${escapeText(category.photos[1].src)}" alt="" style="object-position:${category.photos[1].position}"><span class="selected-badge" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><path d="m4 12 5 5L20 6"/></svg></span><span class="category-band"><span class="band-content"><span class="band-icon">${icon(category.slug)}</span><span class="category-name">${category.title}</span><span class="category-arrow">${arrow}</span></span></span></button>`).join('');

function renderCategory(slug,updateHistory=false){
 const category=catalogue.categories.find(item=>item.slug===slug)??catalogue.categories[0];
 if(updateHistory){const url=new URL(location.href);url.searchParams.set('categoria',category.slug);if(url.href!==location.href)history.pushState(null,'',url);}
 document.querySelectorAll('.mosaic').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.category===category.slug)));
 document.getElementById('panel-icon').innerHTML=icon(category.slug);
 document.getElementById('category-title').textContent=category.title;
 document.getElementById('category-description').textContent=category.description;
 const options=document.getElementById('product-options');
 options.innerHTML=category.products.map(product=>{
  const context=product.id==='banderas'?'Artículos generales':product.id==='banderas-deportivas'?'Artículos para clubes':'';
  const thumb=product.photo?`<img src="${escapeText(product.photo.src.src)}" alt="${escapeText(product.photo.alt)}">`:placeholder(product);
  return `<a class="option" data-product="${product.id}" href="${escapeText(internalUrl(product.href))}" aria-label="Ver ficha de ${escapeText(product.title)}${context?' · '+context:''}"><span class="thumb" ${product.photo?'':'role="img" aria-label="Sin fotografía de '+escapeText(product.title)+'"'}>${thumb}</span><span class="option-copy"><h4>${escapeText(product.title)}</h4>${context?`<span class="context">${product.id==='banderas'?'General':'Para clubes'}</span>`:''}</span><span class="option-arrow">${arrow}</span></a>`;
 }).join('');
 options.querySelectorAll('.thumb img').forEach(img=>img.addEventListener('error',()=>{const product=category.products.find(p=>p.id===img.closest('.option').dataset.product);const thumb=img.parentElement;thumb.setAttribute('role','img');thumb.setAttribute('aria-label','Sin fotografía de '+product.title);thumb.innerHTML=placeholder(product);},{once:true}));
 const lines=document.getElementById('clothing-lines');lines.hidden=category.slug!=='indumentaria';
 lines.innerHTML=category.slug==='indumentaria'?`<details><summary>Explorá las cinco líneas de Indumentaria</summary><nav class="line-list" aria-label="Líneas de Indumentaria">${catalogue.groups.map(group=>`<a href="${escapeText(internalUrl(group.href))}">${escapeText(group.title)}${group.products.length?'':'<small>Consulta general</small>'}</a>`).join('')}</nav></details>`:'';
 document.getElementById('category-cta').innerHTML=`Ver categoría completa ${arrow}`;
 document.getElementById('category-cta').href=internalUrl('/productos/'+category.slug);
 document.getElementById('category-status').textContent=`${category.title}: ${category.products.length} productos${category.slug==='indumentaria'?' y cinco líneas de Indumentaria':''}.`;
 document.querySelector('.panel').dataset.category=category.slug;
}
selectors.addEventListener('click',event=>{const button=event.target.closest('button[data-category]');if(button)renderCategory(button.dataset.category,true);});
window.addEventListener('popstate',()=>renderCategory(new URLSearchParams(location.search).get('categoria')));
document.getElementById('brand-logo').src=catalogue.logo;
document.getElementById('current-catalog').href=internalUrl('/productos');
renderCategory(new URLSearchParams(location.search).get('categoria'));
