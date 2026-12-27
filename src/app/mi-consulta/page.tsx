import type { Metadata } from 'next';
import Breadcrumb from '@/components/Breadcrumb';
import ConsultationReview from '@/components/ConsultationReview';
import { catalogEntries, catalogProductSlugs } from '@/data/catalogEntries';
import type { ProductInfo } from '@/components/ProductDetail';
import { absoluteUrl } from '@/lib/siteUrl';
import styles from './Consulta.module.css';

export const metadata: Metadata = {
  title: 'Mi consulta | Las Chikas Design',
  description: 'Revisá los productos seleccionados para tu consulta.',
  robots: { index: false, follow: true },
  alternates: { canonical: absoluteUrl('/mi-consulta') },
  openGraph: {
    title: 'Mi consulta | Las Chikas Design',
    description: 'Revisá los productos seleccionados para tu consulta.',
    url: absoluteUrl('/mi-consulta'),
  },
};

export default function ConsultationPage() {
  const photos = Object.fromEntries(catalogProductSlugs.map((id) => [id, (catalogEntries[id] as ProductInfo).photo]));

  return (
    <div className={`internal-page bg-portada relative isolate ${styles.page}`}>
      <div aria-hidden="true" className="bg-portada-curvas pointer-events-none absolute inset-x-0 top-0 -z-10" />
      <div className={styles.content}>
      <Breadcrumb currentPath="/mi-consulta" wrap items={[{ label: 'Mi consulta' }]} />
      <header className={styles.intro}>
        <h1>Tu proyecto empieza acá.</h1>
        <p>Completá tus datos y prepará tu consulta para enviarla por WhatsApp.</p>
      </header>
      <ConsultationReview photos={photos} />
      </div>
    </div>
  );
}
