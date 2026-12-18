'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { SolutionDiscoveryProfile } from '@/data/solutionDiscovery';
import SolutionCard from './SolutionCard';
import CatalogImage from './CatalogImage';
import Button from './Button';
import styles from './SolutionsExplorer.module.css';

export default function SolutionsExplorer({ profiles }: { profiles: SolutionDiscoveryProfile[] }) {
  const [selected, setSelected] = useState(profiles[0].slug);
  const profile = profiles.find(item => item.slug === selected) ?? profiles[0];
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusAfterSelection = useRef(false);

  function showResults() {
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  useEffect(() => {
    if (focusAfterSelection.current) {
      focusAfterSelection.current = false;
      showResults();
    }
  }, [selected]);

  function select(slug: SolutionDiscoveryProfile['slug']) {
    if (slug === selected) showResults();
    else { focusAfterSelection.current = true; setSelected(slug); }
  }

  function changeProfile() {
    const button = document.getElementById(`perfil-${selected}`);
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  return <>
    <div className={styles.profiles} role="group" aria-label="Elegí tu actividad">
      {profiles.map(item => <SolutionCard key={item.slug} variant="selector" id={item.slug}
        title={item.title} description={item.description} photo={item.photo}
        selected={selected === item.slug} controls="productos-por-perfil" onSelect={() => select(item.slug)} />)}
    </div>
    <section id="productos-por-perfil" className={`${styles.results} internal-surface`}
      data-solution-results={selected} aria-labelledby="productos-perfil-title">
      <div className={styles.resultsHeader}>
        <div>
          <h2 id="productos-perfil-title" ref={headingRef} tabIndex={-1} className={styles.resultsHeading}>Productos para {profile.title.toLowerCase()}</h2>
          <p>{profile.products.length} productos relacionados. Abrí una ficha para preparar tu consulta.</p>
        </div>
        <button type="button" className={styles.changeProfile} onClick={changeProfile}>Cambiar perfil</button>
      </div>
      <ul className={styles.products}>
        {profile.products.map(product => <li key={product.id}>
          <Link href={product.href} className={styles.productLink} data-solution-product={product.id}
            aria-label={`Ver ficha de ${product.title}${product.id === 'banderas-deportivas' ? ' · Para clubes' : ''}`}>
            <span className={styles.productImage}><CatalogImage photo={product.photo} sizes="76px" thumbnail /></span>
            <span className={styles.productCopy}><strong>{product.title}</strong><span>{product.category}</span></span>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
          </Link>
        </li>)}
      </ul>
      <div className={styles.resultsFooter}>
        <p>Imágenes ilustrativas. Los productos y sus características están sujetos a confirmación.</p>
        <Button href="/productos" className={styles.catalogLink}>Ver catálogo completo</Button>
      </div>
    </section>
  </>;
}
