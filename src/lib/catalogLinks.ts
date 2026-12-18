import type { CatalogFamilySlug } from '@/data/catalogNavigation';

const categoryPaths = new Map<string, CatalogFamilySlug>([
  ['/productos/indumentaria', 'indumentaria'],
  ['/productos/merchandising', 'merchandising'],
  ['/productos/grafica', 'grafica'],
]);

export function catalogCategoryHref(category: CatalogFamilySlug): string {
  return `/productos?categoria=${category}`;
}

// Solo accesos generales: no cambia fichas, anclas, queries ni rutas hijas.
export function resolveCatalogCategoryHref(href: string): string {
  const category = categoryPaths.get(href);
  return category ? catalogCategoryHref(category) : href;
}
