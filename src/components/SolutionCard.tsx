import React from 'react';
import Link from 'next/link';
import Image, { type StaticImageData } from 'next/image';
import styles from './SolutionCard.module.css';
import { PROFILE_PHOTOS } from '@/data/solutionProfiles';

interface ExistingSolutionCardProps {
  title: string;
  items: string[];
  itemHrefs?: readonly [string, string, string];
  photo?: { src: StaticImageData; alt: string; position?: string; caption?: string };
  href: string;
  variant?: 'default' | 'clubes' | 'empresas' | 'comercios' | 'eventos' | 'obras';
}

interface SelectableSolutionCardProps {
  variant: 'selector';
  id: string;
  title: string;
  description: string;
  photo: { src: StaticImageData; alt: string; position?: string };
  selected: boolean;
  controls: string;
  onSelect: () => void;
}

type SolutionCardProps = ExistingSolutionCardProps | SelectableSolutionCardProps;

function SelectorArrow({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
}

export default function SolutionCard(props: SolutionCardProps) {
  if (props.variant === 'selector') {
    return <button type="button" id={`perfil-${props.id}`} data-solution-profile={props.id}
      className={styles.selectorCard} aria-pressed={props.selected} aria-controls={props.controls}
      aria-label={`Ver productos para ${props.title}`} onClick={props.onSelect}>
      <span className={styles.selectorMedia}>
        <Image src={props.photo.src} alt="" fill loading="eager" sizes="(max-width: 639px) 80px, (min-width: 1280px) 250px, (min-width: 1000px) 33vw, 50vw" style={{ objectPosition: props.photo.position }} />
        {props.selected && <span className={styles.selectionCheck} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 12 4 4 8-9" /></svg></span>}
      </span>
      <span className={styles.selectorCopy}>
        <span className={styles.selectorTitle} data-profile-title>{props.title}</span>
        <span className={styles.selectorDescription}>{props.description}</span>
        <span className={styles.selectorAction} data-profile-action>Ver productos <SelectorArrow /></span>
      </span>
      <SelectorArrow className={styles.compactArrow} />
    </button>;
  }

  const { title, items, itemHrefs, href, variant = 'default' } = props;
  if (variant !== 'default') {
    const photo = props.photo ?? PROFILE_PHOTOS[variant];
    return (
      <div className={`${styles.profileCard} ${styles[variant]}`}>
        <div className={styles.photograph}>
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 1536px) 280px, (min-width: 640px) 340px, 100vw"
            className={styles.photo}
            style={{ objectPosition: photo.position }}
          />
          {props.photo?.caption && <span className="absolute right-2 top-2 rounded bg-[#07134b] px-2 py-1 text-[11px] font-semibold text-white">{props.photo.caption}</span>}
        </div>
        <div className={styles.panel}>
          <svg className={styles.curve} viewBox="0 0 320 64" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 64C0 18 58 26 130 30C220 38 288 32 320 0V64Z" fill="white" />
            <path d="M0 64C0 18 58 26 130 30C220 38 288 32 320 0" fill="none" stroke="var(--outline)" strokeWidth="3" />
          </svg>
          <h3 className={styles.title}>{title}</h3>
          <ul className={styles.services}>
            {items.map((item, index) => (
              <li key={item}>
                {itemHrefs?.[index]
                  ? <Link href={itemHrefs[index]} className={styles.serviceLink}>{item}</Link>
                  : item}
              </li>
            ))}
          </ul>
          <Link href={href} className={styles.cta}>Ver solución <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    );
  }

  return (
    <Link href={href} className="block group">
      <div className="internal-surface border border-divider p-8 h-full bg-white hover:border-brand hover:shadow-sm transition-all duration-300">
        <h2 className="text-2xl font-extrabold uppercase tracking-tighter mb-6 group-hover:text-brand transition-colors">
          {title}
        </h2>
        
        <ul className="space-y-3 mb-8">
          {items.map((item, index) => (
            <li key={index} className="flex items-center text-sm text-gray-700">
              <span className="text-brand mr-3">✳</span>
              {item}
            </li>
          ))}
        </ul>

        <div className="inline-flex items-center text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-brand transition-colors">
          Ver Solución <span className="ml-2 font-normal">→</span>
        </div>
      </div>
    </Link>
  );
}
