// Vista documental. No importa componentes de la aplicación ni escribe almacenamiento.
const escapeHtml = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const arrow = '<svg class="arrow" viewBox="0 0 10 18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m2 2 6 7-6 7"/></svg>';
document.getElementById('comparacion').innerHTML = window.A027_SAMPLES.map(sample => {
  const current = sample.currentType === 'Fotografía real'
    ? `<img src="../../${escapeHtml(sample.currentResource)}" alt="Fotografía actual de ${escapeHtml(sample.title)}">`
    : sample.currentSvg;
  return `<section class="comparison" data-sample="${sample.slug}" aria-labelledby="title-${sample.slug}">
    <h2 id="title-${sample.slug}">${escapeHtml(sample.title)}</h2>
    <div class="pair">
      <figure><figcaption>Actual · ${sample.currentType === 'Fotografía real' ? 'fotografía real del proyecto' : 'guía vectorial de A02.6'}</figcaption><a class="card current" data-product="${sample.slug}" href="http://localhost:3000${sample.href}" aria-label="Abrir ficha actual de ${escapeHtml(sample.title)}"><span class="thumb" role="img" aria-label="Referencia actual de ${escapeHtml(sample.title)}">${current}</span><h3>${escapeHtml(sample.title)}</h3>${arrow}</a></figure>
      <figure><figcaption>Propuesta · ilustración generada con IA</figcaption><a class="card proposed" href="http://localhost:3000${sample.href}" aria-label="Abrir ficha actual de ${escapeHtml(sample.title)}, sin aplicar esta propuesta"><span class="thumb"><img src="${sample.sample}" alt="Imagen ilustrativa generada con IA de ${escapeHtml(sample.title)}"></span><h3>${escapeHtml(sample.title)}</h3>${arrow}</a></figure>
    </div>
    <p class="sizes">Ambos marcos mantienen el mismo tamaño para comparar reconocimiento y encuadre.</p>
    <details><summary>Ver la propuesta completa</summary><figure class="full"><img src="${sample.sample}" alt="Propuesta completa, ilustrativa y generada con IA, de ${escapeHtml(sample.title)}"><figcaption>Pendiente de aprobación · <a href="${sample.sample}">Abrir PNG original (${sample.sampleMetadata.width} × ${sample.sampleMetadata.height})</a></figcaption></figure></details>
  </section>`;
}).join('');
const selector = document.getElementById('size');
function updateSize() {
  document.querySelector('main').dataset.size = selector.value;
  const frame = document.querySelector('.proposed .thumb').getBoundingClientRect();
  document.getElementById('frame-size').textContent = `Marco visible: ${Math.round(frame.width)} × ${Math.round(frame.height)} px`;
}
selector.addEventListener('change', updateSize);
window.addEventListener('resize', updateSize);
updateSize();
