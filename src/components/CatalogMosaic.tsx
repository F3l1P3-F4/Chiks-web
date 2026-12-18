'use client';

import { Suspense, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { MosaicCategory, MosaicGroup, MosaicProduct } from '@/data/catalogMosaic';
import type { CatalogFamilySlug } from '@/data/catalogNavigation';
import CatalogProductPictogram from './CatalogProductPictogram';
import styles from './CatalogMosaic.module.css';

const categoryEvent = 'las-chikas:catalog-category';
function subscribeCategory(notify: () => void) {
  window.addEventListener('popstate', notify);
  window.addEventListener('hashchange', notify);
  window.addEventListener(categoryEvent, notify);
  return () => {
    window.removeEventListener('popstate', notify);
    window.removeEventListener('hashchange', notify);
    window.removeEventListener(categoryEvent, notify);
  };
}
function categoryFromUrl(): CatalogFamilySlug {
  const value = new URLSearchParams(window.location.search).get('categoria') ?? window.location.hash.slice(1);
  return value === 'merchandising' || value === 'grafica' ? value : 'indumentaria';
}
const initialCategory = () => 'indumentaria' as const;

// Link puede cambiar sólo la query sin emitir popstate. Reutiliza la notificación
// del mosaico; la frontera aislada conserva su HTML estático y su hidratación.
function CategoryNavigationObserver() {
  const searchParams = useSearchParams();
  useEffect(() => {
    window.dispatchEvent(new Event(categoryEvent));
  }, [searchParams]);
  return null;
}

function CategoryIcon({ category }: { category: CatalogFamilySlug }) {
  return <svg viewBox="0 0 42 44" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {category === 'indumentaria' ? <path d="m8 5 5-2c2 4 12 4 14 0l5 2 7 8-6 5-3-4v23H10V14l-3 4-6-5 7-8Z" />
      : category === 'merchandising' ? <><path d="M5 8h25v23c0 5-5 8-12 8S5 36 5 31V8Z" /><path d="M30 12h4c9 0 9 14 0 14h-4M4 40h28" /></>
        : <path d="m3 13 18-9 18 9-18 9-18-9ZM3 22l18 9 18-9M3 31l18 9 18-9" />}
  </svg>;
}
function Arrow() {
  return <svg viewBox="0 0 10 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m2 2 6 7-6 7" /></svg>;
}
function ProductThumbnail({ product }: { product: MosaicProduct }) {
  const [failed, setFailed] = useState(false);
  return product.photo && !failed
    ? <span className={`${styles.thumb} ${product.photo.illustrative ? styles['illustrative-thumb'] : ''}`} data-ai-guide={product.photo.illustrative || undefined}><Image src={product.photo.src} alt={product.photo.alt} fill sizes="88px" loading="eager" onError={() => setFailed(true)} /></span>
    : <span className={`${styles.thumb} ${styles['guide-thumb']}`} data-image-guide role="img" aria-label={`Imagen guía ilustrativa de ${product.title}`}>
      <CatalogProductPictogram product={product.id} />
    </span>;
}

export default function CatalogMosaic({ categories, groups, children }: {
  categories: MosaicCategory[];
  groups: MosaicGroup[];
  children: ReactNode;
}) {
  const selected = useSyncExternalStore(subscribeCategory, categoryFromUrl, initialCategory);
  const category = categories.find(item => item.slug === selected) ?? categories[0];
  const commercialGroups = category.slug === 'indumentaria' ? groups : category.groups;
  const groupsTitle = {
    indumentaria: '¿Para quién necesitás indumentaria?',
    merchandising: '¿Qué tipo de merchandising buscás?',
    grafica: '¿Qué tipo de solución gráfica necesitás?',
  }[category.slug];
  function select(slug: CatalogFamilySlug) {
    const url = new URL(window.location.href);
    url.searchParams.set('categoria', slug);
    url.hash = '';
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
    window.dispatchEvent(new Event(categoryEvent));
  }

  return <div className={`catalog-background ${styles.surface}`} data-catalog-mosaic>
    <Suspense fallback={null}><CategoryNavigationObserver /></Suspense>
    <a className={styles.skip} href="#opciones">Ir a las opciones de productos</a>
    <div className={styles.breadcrumb}>{children}</div>
    <div className={styles.catalogue}>
      <header className={styles.intro}><h1>Catálogo</h1><p>Indumentaria <span aria-hidden="true">·</span> Merchandising <span aria-hidden="true">·</span> Gráfica</p></header>
      <div id="todos-los-productos" className={styles.workspace}>
        <nav className={styles.mosaics} aria-label="Elegí una categoría del catálogo">
          {categories.map(item => <button id={item.slug} key={item.slug} className={styles.mosaic} type="button" data-category={item.slug}
            aria-pressed={category.slug === item.slug} aria-controls="opciones" onClick={() => select(item.slug)}>
            <span className={`${styles['mosaic-photo']} ${styles.primary}`}><Image src={item.photos[0].src} alt="" fill sizes="(min-width:1440px) 240px, (min-width:1280px) 18vw, (min-width:640px) 32vw, 120px" loading="eager" style={{ objectPosition: item.photos[0].position }} /></span>
            <span className={`${styles['mosaic-photo']} ${styles.secondary}`}><Image src={item.photos[1].src} alt="" fill sizes="(min-width:1440px) 240px, (min-width:1280px) 18vw, 32vw" loading="eager" style={{ objectPosition: item.photos[1].position }} /></span>
            <span className={styles['selected-badge']} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="m4 12 5 5L20 6" /></svg></span>
            <span className={styles['category-band']}><span className={styles['band-content']}><span className={styles['band-icon']}><CategoryIcon category={item.slug} /></span><span className={styles['category-name']}>{item.title}</span><span className={styles['category-arrow']}><Arrow /></span></span></span>
          </button>)}
        </nav>
        <section id="opciones" className={styles.panel} tabIndex={-1} aria-labelledby="category-title" data-active-category={category.slug}>
          <header className={styles['panel-heading']}><span className={styles['panel-icon']} aria-hidden="true"><CategoryIcon category={category.slug} /></span><div className={styles['heading-copy']}><h2 id="category-title">{category.title}</h2><p>{category.description}</p></div></header>
          <div className={styles['option-heading']}><h3>Elegí una opción</h3><span aria-hidden="true" /></div>
          <div className={styles.options}>
            {category.products.map(product => {
              const context = product.id === 'banderas' ? 'General' : product.id === 'banderas-deportivas' ? 'Para clubes' : '';
              return <Link key={product.id} className={styles.option} data-product={product.id} href={product.href}
                aria-label={`Ver ficha de ${product.title}${context ? ` · ${context}` : ''}`}>
                <ProductThumbnail product={product} /><span className={styles['option-copy']}><h4>{product.title}</h4>{context && <span className={styles.context}>{context}</span>}</span><span className={styles['option-arrow']}><Arrow /></span>
              </Link>;
            })}
          </div>
          <p className={styles['image-disclaimer']}>Imágenes ilustrativas. Los productos y sus características están sujetos a confirmación.</p>
          <section className={styles['commercial-groups']} aria-labelledby={`commercial-groups-${category.slug}`} data-commercial-groups>
            <h3 id={`commercial-groups-${category.slug}`}>{groupsTitle}</h3>
            <ul className={styles['group-list']}>
              {commercialGroups.map(group => <li key={group.id} data-commercial-group={group.id}>
                <div className={styles['group-info']}>
                  <strong>{group.title}</strong>
                  {category.slug === 'indumentaria'
                    ? !group.count && <span>Consulta general</span>
                    : <span>{group.count} productos</span>}
                </div>
              </li>)}
            </ul>
          </section>
          <footer className={styles['panel-footer']}><p>Para preparar un presupuesto, abrí una ficha y agregá el producto a Mi consulta.</p></footer>
        </section>
      </div>
      <p className={styles['sr-only']} role="status" aria-live="polite" aria-atomic="true">{category.title}: {category.products.length} productos{category.slug === 'indumentaria' ? ' y cinco líneas de Indumentaria' : ''}.</p>
    </div>
  </div>;
}
