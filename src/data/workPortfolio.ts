import { trabajos } from './trabajos';

// Portadas por categoría: no son registros de proyectos autorizados.
// La colección compartida del hero se conserva sin modificaciones.
export const workPortfolioCategories = [
  { slug: 'indumentaria-personalizada', title: 'Indumentaria personalizada', layout: 'textile', photo: trabajos[0], position: '75% 60%', referenceNote: '' },
  { slug: 'grafica-comercial', title: 'Gráfica comercial', layout: 'commercial', photo: trabajos[1], position: '50% 30%', referenceNote: '' },
  { slug: 'produccion-de-eventos', title: 'Producción de eventos', layout: 'events', photo: trabajos[2], position: '50% 55%', referenceNote: '' },
  { slug: 'merchandising-personalizado', title: 'Merchandising personalizado', layout: 'merchandising', photo: trabajos[4], position: '50% 30%', referenceNote: '' },
  { slug: 'grafica-para-obras', title: 'Gráfica para obras', layout: 'construction', photo: trabajos[3], position: '50% 50%', referenceNote: 'Imagen de referencia: ploteo vehicular' },
] as const;

export type WorkPortfolioCategory = typeof workPortfolioCategories[number];

export function workPortfolioHref(slug: WorkPortfolioCategory['slug']) {
  return `/trabajos-realizados/${slug}`;
}

export function findWorkPortfolioCategory(slug: string) {
  return workPortfolioCategories.find(category => category.slug === slug);
}
