import { pageMetadata } from '@/lib/seo';
﻿import React from 'react';
import Breadcrumb from '@/components/Breadcrumb';
import Link from 'next/link';
import { faqGroups } from '@/data/faqs';
import styles from './Faq.module.css';
import info from '../Institutional.module.css';

export const metadata = pageMetadata('/faq');

export default function Page() {
  return (
    <div className="internal-page container mx-auto px-4 lg:px-8 py-12">
      <Breadcrumb currentPath="/faq" wrap items={[{ label: 'Preguntas frecuentes' }]} />
      <div className={info.intro}>
        <h1 className={info.heading}>Preguntas frecuentes</h1>
        <p className={info.lead}>Información para preparar tu consulta y conocer qué condiciones necesitamos confirmar para cada trabajo.</p>
      </div>
      <nav aria-label="Temas de preguntas frecuentes" className={styles.topics}>
        {faqGroups.map(group => <a key={group.id} href={`#${group.id}`} data-info-action className={styles.topic}>{group.navLabel ?? group.title}</a>)}
      </nav>
      <div className="max-w-4xl space-y-10">
        {faqGroups.map((group) => (
          <section key={group.id} id={group.id} className={styles.group} aria-labelledby={`${group.id}-title`}>
            <h2 id={`${group.id}-title`} className="text-2xl mb-6">{group.title}</h2>
            <div className="internal-surface border border-divider">
              {group.items.map((item) => (
                <details key={item.question} className={styles.item}>
                  <summary className={styles.question}>
                    <span className={styles.questionText}>{item.question}</span>
                    <svg className={styles.chevron} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                  </summary>
                  <div className={styles.answer}>
                    {'pending' in item && item.pending && <p className="text-sm font-bold mb-3">Pendiente de confirmación</p>}
                    <p className="text-gray-600 leading-relaxed">{item.answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
      <nav aria-label="Más información" className={`${info.actions} mt-10`}>
        <Link href="/productos" data-info-action className={info.actionLink}>Explorar el catálogo</Link>
        <Link href="/contacto" data-info-action className={info.actionLink}>Ver opciones de contacto</Link>
      </nav>
    </div>
  );
}
