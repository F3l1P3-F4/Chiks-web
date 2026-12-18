import { pageMetadata } from '@/lib/seo';
import Breadcrumb from '@/components/Breadcrumb';
import CatalogMosaic from '@/components/CatalogMosaic';
import { getCatalogMosaic } from '@/data/catalogMosaic';

export const metadata = pageMetadata('/productos');

export default function ProductosPage() {
  return <CatalogMosaic {...getCatalogMosaic()}>
    <Breadcrumb currentPath="/productos" wrap items={[{ label: 'Productos' }]} />
  </CatalogMosaic>;
}
