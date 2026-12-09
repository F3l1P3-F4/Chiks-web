'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { trabajos } from '@/data/trabajos';
import styles from './HeroParallaxComparison.module.css';

const comparisonHash = '#comparar-parallax';
const subscribeHash = (listener: () => void) => {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
};
const comparisonEnabled = () => location.hash === comparisonHash;
const serverFalse = () => false;
const subscribeMotion = (listener: () => void) => {
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', listener);
  document.addEventListener('visibilitychange', listener);
  return () => { media.removeEventListener('change', listener); document.removeEventListener('visibilitychange', listener); };
};
const motionAllowed = () => !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches;
// Mismo encuadre de A01.1 para las dos variantes, sin cambios en los datos públicos.
const position = (index: number) => index === 0 ? '75% 60%' : trabajos[index].position;

interface Cycle { current: number; previous: number; serial: number; moving: boolean }

function ComparisonDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [cycle, setCycle] = useState<Cycle>({ current: 0, previous: 0, serial: 0, moving: false });
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const canMove = useSyncExternalStore(subscribeMotion, motionAllowed, serverFalse);
  const playing = loaded && canMove && !paused && !hovered && !focused;

  const close = useCallback(() => {
    history.replaceState(null, '', location.pathname + location.search);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    requestAnimationFrame(() => document.getElementById('hero-fotografias')?.focus());
  }, []);

  useEffect(() => {
    const element = dialog.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element?.showModal();
    return () => { element?.close(); document.body.style.overflow = overflow; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    // Se decodifican una sola vez las cinco fuentes compartidas antes de reproducir.
    Promise.all(trabajos.map(async (photo) => {
      const image = new window.Image(); image.src = photo.src.src; await image.decode();
    })).then(() => { if (!cancelled) setLoaded(true); })
      .catch(() => { if (!cancelled) setLoadError(true); });
    return () => { cancelled = true; };
  }, []);

  const select = useCallback((index: number, animate: boolean) => {
    setCycle((state) => ({ current: index, previous: state.current, serial: state.serial + 1, moving: animate && state.current !== index }));
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setCycle((state) => ({ current: (state.current + 1) % trabajos.length, previous: state.current, serial: state.serial + 1, moving: true }));
    }, 4000);
    return () => clearTimeout(timer);
  }, [playing, cycle.serial]);

  useEffect(() => {
    if (!cycle.moving) return;
    // Respaldo si la pestaña se oculta o se cambia la preferencia a mitad del fundido.
    const timer = window.setTimeout(() => setCycle((state) => state.moving ? { ...state, moving: false } : state), canMove ? 700 : 0);
    return () => clearTimeout(timer);
  }, [cycle.moving, cycle.serial, canMove]);

  function photo(index: number, hidden = false) {
    return <Image src={trabajos[index].src} alt={hidden ? '' : trabajos[index].alt} aria-hidden={hidden || undefined} fill
      sizes="(min-width: 768px) 48vw, 100vw" loading="eager" draggable={false} className={styles.image} style={{ objectPosition: position(index) }} />;
  }

  return <dialog ref={dialog} className={`${styles.dialog} bg-portada`} aria-labelledby="parallax-title"
    onCancel={(event) => { event.preventDefault(); close(); }}>
    <div className={styles.content}>
      <header className={styles.heading}>
        <div><h1 id="parallax-title">Dos formas de mostrar tus trabajos</h1><p>Comparación A01.2 · Solo desarrollo · Ninguna variante está aplicada al Inicio.</p></div>
        <button type="button" onClick={close}>Volver al Inicio</button>
      </header>
      <div className={styles.toolbar} aria-label="Reproducción de la comparación">
        <button type="button" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>{paused ? 'Reanudar comparación' : 'Pausar comparación'}</button>
        <div className={styles.photoChoices} role="group" aria-label="Elegir fotografía para ambas variantes">
          {trabajos.map((item, index) => <button type="button" key={item.alt} aria-label={`Ver fotografía ${index + 1}: ${item.alt}`} aria-pressed={cycle.current === index}
            disabled={!loaded} onClick={() => select(index, canMove)}>{index + 1}</button>)}
        </div>
        <p role="status" aria-live="polite">{loadError ? 'No se pudieron cargar todas las fotos. Recargá para reintentar.' : !loaded ? 'Preparando las cinco fotografías…' : !canMove ? 'Automático desactivado: movimiento reducido o pestaña oculta.' : paused ? 'Reproducción pausada.' : hovered || focused ? 'Pausa durante la interacción.' : 'Mismas fotos · Cada 4 s · Transición de 650 ms'}</p>
      </div>
      <div className={styles.grid}>
        {(['12A', '12B'] as const).map((variant) => <section key={variant} className={styles.variant} aria-labelledby={`title-${variant}`}>
          <div className={styles.variantHeading}><h2 id={`title-${variant}`}>{variant} <span>{variant === '12A' ? 'Parallax lateral' : 'Parallax suave con fundido'}</span></h2>
            <p>{variant === '12A' ? 'El marco avanza; la fotografía acompaña a otra velocidad.' : 'Un recorrido corto que deja al producto en primer plano.'}</p></div>
          <div className={`${styles.viewport} ${variant === '12A' ? styles.lateral : styles.soft}`} data-variant={variant}
            data-photo={cycle.current + 1} data-moving={cycle.moving && canMove} tabIndex={0} role="group" aria-roledescription="carrusel"
            aria-label={`${variant}: ${trabajos[cycle.current].alt}`} aria-describedby="parallax-help"
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(variant); }} onPointerLeave={() => setHovered(null)}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            onKeyDown={(event) => {
              if (event.altKey || event.ctrlKey || event.metaKey) return;
              if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
                event.preventDefault();
                select(event.key === 'Home' ? 0 : event.key === 'End' ? trabajos.length - 1 : (cycle.current + (event.key === 'ArrowLeft' ? -1 : 1) + trabajos.length) % trabajos.length, canMove);
              } else if (event.key === ' ') { event.preventDefault(); setPaused((value) => !value); }
            }}>
            {cycle.moving && canMove && <>
              <div className={styles.backdrop} aria-hidden="true">{photo(cycle.previous, true)}</div>
              <div key={`out-${cycle.serial}`} className={`${styles.layer} ${styles.outgoing}`} aria-hidden="true"><div className={styles.field}>{photo(cycle.previous, true)}</div></div>
            </>}
            <div key={`in-${cycle.serial}`} className={`${styles.layer} ${cycle.moving && canMove ? styles.incoming : ''}`}><div className={styles.field}>{photo(cycle.current)}</div></div>
          </div>
          <p className={styles.caption}>{trabajos[cycle.current].alt}</p>
        </section>)}
      </div>
      <p id="parallax-help" className={styles.help}>Las dos variantes están sincronizadas. Al apoyar el puntero o enfocar una foto se pausan ambas. Usá las flechas, Inicio o Fin para comparar una foto; Espacio pausa o reanuda. Escape vuelve al Inicio.</p>
    </div>
  </dialog>;
}

export default function HeroParallaxComparison({ children }: { children: ReactNode }) {
  const enabled = useSyncExternalStore(subscribeHash, comparisonEnabled, serverFalse);
  return enabled ? createPortal(<ComparisonDialog />, document.body) : children;
}
