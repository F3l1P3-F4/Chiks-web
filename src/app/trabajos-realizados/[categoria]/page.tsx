import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Breadcrumb from '@/components/Breadcrumb';
import Button from '@/components/Button';
import Link from 'next/link';
import { findWorkPortfolioCategory, workPortfolioCategories, workPortfolioHref } from '@/data/workPortfolio';
import { absoluteUrl } from '@/lib/siteUrl';
import styles from '../Portfolio.module.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return workPortfolioCategories.map(({ slug }) => ({ categoria: slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ categoria: string }> }): Promise<Metadata> {
  const { categoria } = await params;
  const category = findWorkPortfolioCategory(categoria);
  if (!category) notFound();
  const title = `${category.title} | Trabajos realizados | Las Chikas Design`;
  const description = `Galería en preparación de ${category.title.toLowerCase()}. Las fotografías se incorporarán después de su validación.`;
  const url = absoluteUrl(workPortfolioHref(category.slug));
  return { title, description, alternates: { canonical: url }, robots: { index: false, follow: true }, openGraph: { type: 'website', title, description, url, siteName: 'Las Chikas Design' } };
}

export default async function WorkCategoryPage({ params }: { params: Promise<{ categoria: string }> }) {
  const { categoria } = await params;
  const category = findWorkPortfolioCategory(categoria);
  if (!category) notFound();
  return <div className={`internal-page ${styles.page}`}><div className={styles.content}>
    <Breadcrumb currentPath={workPortfolioHref(category.slug)} wrap items={[{ label: 'Trabajos realizados', href: '/trabajos-realizados' }, { label: category.title }]} />
    <h1>{category.title}</h1>
    <section className={`internal-surface ${styles.empty}`} aria-labelledby="galeria-estado">
      <h2 id="galeria-estado">Galería en preparación</h2>
      <p>Esta categoría todavía no tiene fotografías publicadas. La selección de trabajos se incorporará después de su validación.</p>
    </section>
    <div className={styles.galleryActions}>
      <Link href="/trabajos-realizados" className={styles.back}>Volver a Trabajos realizados</Link>
      <Button href="/contacto" variant="solid">Consultar en Contacto</Button>
    </div>
  </div></div>;
}
