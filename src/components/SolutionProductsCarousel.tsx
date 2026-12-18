'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import type { SolutionDiscoveryProfile } from '@/data/solutionDiscovery';
import CatalogImage from './CatalogImage';
import styles from './SolutionsExplorer.module.css';

function subscribeLayout(notify: () => void) {
  const queries = [window.matchMedia('(min-width: 640px)'), window.matchMedia('(min-width: 1000px)')];
  queries.forEach(query => query.addEventListener('change', notify));
  return () => queries.forEach(query => query.removeEventListener('change', notify));
}
const visibleProducts = () => window.matchMedia('(min-width: 1000px)').matches ? 3 : window.matchMedia('(min-width: 640px)').matches ? 2 : 1;
const serverVisibleProducts = () => 1;

function Arrow({ previous = false }: { previous?: boolean }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={previous ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7'} /></svg>;
}

export default function SolutionProductsCarousel({ profile }: { profile: SolutionDiscoveryProfile }) {
  const viewport = useRef<HTMLUListElement>(null);
  const frame = useRef<number | null>(null);
  const perPage = useSyncExternalStore(subscribeLayout, visibleProducts, serverVisibleProducts);
  const [page, setPage] = useState(0);
  const pages = Math.ceil(profile.products.length / perPage);
  const current = Math.min(page, pages - 1);
  const id = `carrusel-${profile.slug}`;

  const pageOffsets = useCallback(() => {
    const list = viewport.current;
    if (!list) return [];
    const first = (list.children[0] as HTMLElement).offsetLeft;
    const maximum = list.scrollWidth - list.clientWidth;
    return Array.from({ length: pages }, (_, index) => Math.min(maximum,
      (list.children[index * perPage] as HTMLElement).offsetLeft - first));
  }, [pages, perPage]);

  const syncPage = useCallback(() => {
    const list = viewport.current;
    if (!list) return;
    const offsets = pageOffsets();
    const nearest = offsets.reduce((best, offset, index) =>
      Math.abs(offset - list.scrollLeft) < Math.abs(offsets[best] - list.scrollLeft) ? index : best, 0);
    setPage(nearest);
  }, [pageOffsets]);

  useEffect(() => {
    const list = viewport.current;
    if (!list) return;
    const resize = new ResizeObserver(syncPage);
    resize.observe(list);
    return () => {
      resize.disconnect();
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [syncPage]);

  function goToPage(index: number) {
    const target = Math.max(0, Math.min(pages - 1, index));
    viewport.current?.scrollTo({ left: pageOffsets()[target],
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  function queueSync() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(syncPage);
  }

  return <div role="region" aria-roledescription="carrusel" aria-label={`Productos relacionados para ${profile.title.toLowerCase()}`}
    data-solution-carousel data-per-page={perPage} data-current-page={current + 1} data-pages={pages}>
    <p id={`${id}-ayuda`} className={styles.srOnly}>Deslizá para explorar. Con el foco en la lista, usá las flechas izquierda y derecha para cambiar de página, Inicio para volver al comienzo y Fin para ir a la última página. Tab recorre las fichas y los controles.</p>
    <ul id={id} ref={viewport} className={styles.products} tabIndex={0} aria-label="Productos relacionados" aria-describedby={`${id}-ayuda`}
      onScroll={queueSync} onFocusCapture={queueSync} onKeyDown={event => {
        if (event.target !== event.currentTarget) return;
        const targets: Record<string, number> = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: pages - 1 };
        if (event.key in targets) { event.preventDefault(); goToPage(targets[event.key]); }
      }}>
      {profile.products.map(product => <li key={product.id}>
        <Link href={product.href} className={styles.productLink} data-solution-product={product.id}
          aria-label={`Ver ficha de ${product.title}${product.id === 'banderas-deportivas' ? ' · Para clubes' : ''}`}>
          <span className={styles.productImage}><CatalogImage photo={product.photo} sizes="76px" thumbnail /></span>
          <span className={styles.productCopy}><strong>{product.title}</strong><span>{product.category}</span></span>
          <Arrow />
        </Link>
      </li>)}
    </ul>
    <div className={styles.carouselControls} role="group" aria-label="Páginas de productos relacionados">
      <button type="button" className={styles.carouselArrow} aria-label="Página anterior de productos" aria-controls={id}
        disabled={current === 0} onClick={() => goToPage(current - 1)}><Arrow previous /></button>
      <div className={styles.carouselDots}>
        {Array.from({ length: pages }, (_, index) => <button key={index} type="button" className={styles.carouselDot}
          aria-label={`Ir a la página ${index + 1} de ${pages}`} aria-controls={id} aria-current={current === index ? 'true' : undefined}
          onClick={() => goToPage(index)} />)}
      </div>
      <button type="button" className={styles.carouselArrow} aria-label="Página siguiente de productos" aria-controls={id}
        disabled={current === pages - 1} onClick={() => goToPage(current + 1)}><Arrow /></button>
    </div>
    <p className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">Página {current + 1} de {pages}.</p>
  </div>;
}
