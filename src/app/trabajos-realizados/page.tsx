import { pageMetadata } from '@/lib/seo';
﻿import React from 'react';
import Breadcrumb from '@/components/Breadcrumb';
import WorkGallery from '@/components/WorkGallery';
import Button from '@/components/Button';
import styles from './Portfolio.module.css';

export const metadata = pageMetadata('/trabajos-realizados');

export default function Page() {
  return (
    <div className={`internal-page ${styles.page}`}>
      <div className={styles.content}>
        <Breadcrumb currentPath="/trabajos-realizados" wrap items={[{ label: 'Trabajos realizados' }]} />
        <WorkGallery variant="mosaic" showTitle={false} intro={<header className={styles.intro}>
          <h1 className={styles.heading}><span>Trabajos</span> <span>realizados</span></h1>
          <p>Una selección de trabajos de indumentaria, gráfica y merchandising.</p>
        </header>} />
        <div className={styles.consultation}><p>¿Querés un trabajo similar?</p><Button href="/contacto" variant="solid">Consultar en Contacto</Button></div>
      </div>
    </div>
  );
}
