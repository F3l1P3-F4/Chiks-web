import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { workPortfolioCategories, workPortfolioHref, type WorkPortfolioCategory } from '@/data/workPortfolio';
import styles from './WorkMosaic.module.css';

function CategoryIcon({ kind }: { kind: WorkPortfolioCategory['layout'] }) {
  return <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === 'textile' && <path d="m11 4-4 2-5 7 5 4 3-4v15h12V13l3 4 5-4-5-7-4-2c-1 4-9 4-10 0Z" />}
    {kind === 'commercial' && <><path d="m3 10 13-7 13 7-13 7-13-7Zm0 7 13 7 13-7M3 24l13 7 13-7" /></>}
    {kind === 'events' && <><rect x="4" y="7" width="24" height="22" rx="3" /><path d="M10 3v8M22 3v8M4 15h24M10 20h2m7 0h2m-11 5h2m7 0h2" /></>}
    {kind === 'merchandising' && <><path d="M5 16h22v13H5zM3 11h26v5H3zM16 11v18" /><path d="M16 11c-10 0-10-9-5-8 4 0 5 8 5 8Zm0 0c10 0 10-9 5-8-4 0-5 8-5 8Z" /></>}
    {kind === 'construction' && <><path d="M4 23V19a12 12 0 0 1 8-11m8 0a12 12 0 0 1 8 11v4M12 17V5h8v12M2 23h28v6H2z" /></>}
  </svg>;
}

export default function WorkMosaic({ intro }: { intro?: ReactNode }) {
  return <section className={styles.scene} aria-label="Categorías de trabajos realizados">
    {intro && <div className={styles.intro}>{intro}</div>}
    <ul className={styles.mosaic} data-work-mosaic>
      {workPortfolioCategories.map(category => <li key={category.slug} className={`${styles.tile} ${styles[category.layout]}`} data-work-tile={category.slug}>
        <Link href={workPortfolioHref(category.slug)} className={styles.card} data-work-link={category.slug}
          aria-label={`Ver galería de ${category.title}`} aria-describedby={category.referenceNote ? `referencia-${category.slug}` : undefined}>
          <span className={styles.frame} data-work-frame>
            <span className={styles.media} data-work-media>
              <Image src={category.photo.src} alt={category.photo.alt} fill loading="eager"
                sizes="(min-width: 1100px) 40vw, (min-width: 600px) 65vw, 100vw" style={{ objectPosition: category.position }} />
            </span>
          </span>
          <span className={styles.label} data-work-label><span className={styles.labelContent}><CategoryIcon kind={category.layout} /><span>{category.title}</span></span></span>
          {category.referenceNote && <span className={styles.reference} id={`referencia-${category.slug}`}>{category.referenceNote}</span>}
        </Link>
      </li>)}
    </ul>
  </section>;
}
