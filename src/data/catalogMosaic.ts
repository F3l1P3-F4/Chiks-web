import { catalogEntries, catalogEntryHref, catalogProductSlugs, type CatalogProductSlug } from './catalogEntries';
import { catalogFamilies, catalogFamilyDescriptions, type CatalogFamilySlug } from './catalogNavigation';
import { indumentariaGroups, indumentariaGroupHref, type IndumentariaGroupSlug } from './indumentariaGroups';
import type { CatalogPhoto } from './productImages';
import { visualAssets } from './visualAssets';
import { catalogGuideImages } from './catalogGuideImages';

export interface MosaicProduct {
  id: CatalogProductSlug;
  title: string;
  href: string;
  photo?: CatalogPhoto;
}

export interface MosaicCategory {
  slug: CatalogFamilySlug;
  title: string;
  description: string;
  photos: [CatalogPhoto & { position: string }, CatalogPhoto & { position: string }];
  products: MosaicProduct[];
  groups: MosaicGroup[];
}

export interface MosaicGroup {
  id: string;
  title: string;
  href?: string;
  count: number;
  products: CatalogProductSlug[];
}

// Aplicaciones actuales de los artículos deportivos; no cambia su categoría.
const sportsMerchandising: CatalogProductSlug[] = ['botineros', 'mochilas', 'toallones', 'banderas-deportivas'];

function commercialGroups(family: CatalogFamilySlug): MosaicGroup[] {
  if (family === 'indumentaria') return [];
  const definitions = family === 'merchandising'
    ? [{ id: 'general', title: 'General' }, { id: 'deportiva', title: 'Deportiva' }]
    : [{ id: 'impresion-ecosolvente', title: 'Impresión ecosolvente' }, { id: 'carteleria-servicios', title: 'Cartelería y servicios' }];
  return definitions.map(group => {
    const products = catalogProductSlugs.filter(id => catalogEntries[id].categorySlug === family && (
      family === 'merchandising'
        ? sportsMerchandising.includes(id) === (group.id === 'deportiva')
        : catalogEntries[id].category === group.title
    ));
    return { ...group, products, count: products.length };
  });
}

// Orden visual aprobado en A02.3. La pertenencia comercial se obtiene de cada ficha.
const displayOrder: CatalogProductSlug[] = [
  'remeras-personalizadas', 'camperas', 'conjuntos-deportivos',
  'gorras', 'tazas', 'buzos-y-hoodies', 'llaveros', 'neceseres', 'banderas',
  'regalos-empresariales', 'botineros', 'mochilas', 'toallones', 'banderas-deportivas',
  'lonas', 'banners', 'vinilos', 'microperforados', 'backlite', 'marquesinas',
  'vidrieras', 'ploteo-vehicular', 'stands-y-carteleria',
];

const covers: Record<CatalogFamilySlug, MosaicCategory['photos']> = {
  indumentaria: [
    { src: visualAssets.corporativa, alt: 'Detalle de una remera con estampados corporativos', position: '80% 50%' },
    { src: visualAssets.deportiva, alt: 'Remera personalizada para un club', position: '55% 38%' },
  ],
  merchandising: [
    { src: visualAssets.merchandising, alt: 'Taza y cintas personalizadas', position: '54% 28%' },
    { src: visualAssets.gorras, alt: 'Gorras personalizadas', position: '50% 52%' },
  ],
  grafica: [
    { src: visualAssets.stand, alt: 'Paneles gráficos de un stand', position: '80% 56%' },
    { src: visualAssets.vidriera, alt: 'Gráfica aplicada a una vidriera', position: '34% 25%' },
  ],
};

export function getCatalogMosaic(): { categories: MosaicCategory[]; groups: MosaicGroup[] } {
  return {
    categories: catalogFamilies.map(family => ({
      ...family,
      description: catalogFamilyDescriptions[family.slug],
      photos: covers[family.slug],
      groups: commercialGroups(family.slug),
      products: catalogProductSlugs
        .filter(id => catalogEntries[id].categorySlug === family.slug)
        .sort((a, b) => displayOrder.indexOf(a) - displayOrder.indexOf(b))
        .map(id => {
          const entry = catalogEntries[id];
          return { id, title: entry.title, href: catalogEntryHref(id), photo: catalogGuideImages[id] };
        }),
    })),
    groups: (Object.keys(indumentariaGroups) as IndumentariaGroupSlug[]).map(id => ({
      id, title: indumentariaGroups[id].title, href: indumentariaGroupHref(id),
      count: indumentariaGroups[id].products.length,
      products: catalogProductSlugs.filter(slug => indumentariaGroups[id].products.some(product => product.href === catalogEntryHref(slug))),
    })),
  };
}
