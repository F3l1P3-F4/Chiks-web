import { catalogEntries, catalogEntryHref, type CatalogProductSlug } from './catalogEntries';
import { catalogGuideImages } from './catalogGuideImages';
import { solutionProfiles } from './solutionProfiles';

// Presentación de /soluciones. No cambia las páginas históricas ni sus servicios.
const discoveryProfiles = [
  {
    slug: 'clubes-y-equipos', title: 'Clubes y Equipos',
    description: 'Indumentaria deportiva, conjuntos personalizados, botineros y banderas.',
    products: ['conjuntos-deportivos', 'remeras-personalizadas', 'botineros', 'banderas-deportivas', 'mochilas', 'toallones', 'gorras', 'camperas', 'banderas'],
  },
  {
    slug: 'comercios', title: 'Comercio',
    description: 'Vinilos, marquesinas, ploteos de vidrieras y cartelería.',
    products: ['vinilos', 'marquesinas', 'vidrieras', 'ploteo-vehicular', 'microperforados', 'backlite'],
  },
  {
    slug: 'eventos', title: 'Eventos',
    description: 'Banners, stands, merchandising y productos personalizados.',
    products: ['banners', 'stands-y-carteleria', 'tazas', 'gorras', 'remeras-personalizadas', 'buzos-y-hoodies', 'llaveros', 'lonas'],
  },
  {
    slug: 'empresas', title: 'Empresas',
    description: 'Indumentaria, regalos empresariales y accesorios promocionales.',
    products: ['remeras-personalizadas', 'regalos-empresariales', 'buzos-y-hoodies', 'tazas', 'camperas', 'llaveros', 'neceseres', 'ploteo-vehicular', 'vinilos'],
  },
  {
    slug: 'obras', title: 'Obras',
    description: 'Lonas, cartelería y materiales gráficos para obras e instalaciones.',
    // Microperforados describe vinilo para vidrio, no malla de obra. Asociación pendiente.
    products: ['lonas', 'banners', 'stands-y-carteleria', 'vinilos'],
  },
] as const satisfies readonly {
  slug: keyof typeof solutionProfiles;
  title: string;
  description: string;
  products: readonly CatalogProductSlug[];
}[];

export function getSolutionDiscovery() {
  return discoveryProfiles.map(profile => ({
    ...profile,
    photo: solutionProfiles[profile.slug].photo,
    products: profile.products.map(id => ({
      id,
      title: catalogEntries[id].title,
      category: id === 'banderas-deportivas' ? 'Para clubes' : catalogEntries[id].category,
      href: catalogEntryHref(id),
      photo: catalogGuideImages[id],
    })),
  }));
}

export type SolutionDiscoveryProfile = ReturnType<typeof getSolutionDiscovery>[number];
