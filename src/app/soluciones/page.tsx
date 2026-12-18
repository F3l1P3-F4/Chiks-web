import { pageMetadata } from '@/lib/seo';
import React from 'react';
import Breadcrumb from '@/components/Breadcrumb';
import SolutionsExplorer from '@/components/SolutionsExplorer';
import { getSolutionDiscovery } from '@/data/solutionDiscovery';
import styles from './Soluciones.module.css';

export const metadata = pageMetadata('/soluciones');

export default function SolucionesPage() {
  return (
    <div className={`internal-page ${styles.page}`}>
      <div className={styles.content}>
        <Breadcrumb currentPath="/soluciones" items={[{ label: 'Soluciones' }]} />
        <header className={styles.intro}>
          <p className={styles.label}>SOLUCIONES</p>
          <h1 className={styles.heading}>¿Qué querés hacer?</h1>
          <p data-solutions-intro>Encontrá productos y servicios para darle forma a tu idea.</p>
        </header>
        <SolutionsExplorer profiles={getSolutionDiscovery()} />
      </div>
    </div>
  );
}
