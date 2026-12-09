'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import Image from 'next/image';
import { trabajos } from '@/data/trabajos';
import styles from './HeroWorkCarousel.module.css';

interface SlideState {
  current: number;
  previous: number | null;
  ready: boolean;
  animate: boolean;
  failed: boolean;
}

const viewportId = 'hero-fotografias';
function subscribeToMotion(callback: () => void) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', callback);
  document.addEventListener('visibilitychange', callback);
  return () => {
    media.removeEventListener('change', callback);
    document.removeEventListener('visibilitychange', callback);
  };
}
const canRotate = () => !document.hidden && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const serverCanRotate = () => false;
// Acerca el encuadre al estampado del bolsillo sin cambiar la galería interna.
const heroPosition = (photo: typeof trabajos[number]) => photo === trabajos[0] ? '75% 60%' : photo.position;

export default function HeroWorkCarousel() {
  const [slide, setSlide] = useState<SlideState>({ current: 0, previous: null, ready: true, animate: false, failed: false });
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const motionAllowed = useSyncExternalStore(subscribeToMotion, canRotate, serverCanRotate);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [manualRevision, setManualRevision] = useState(0);
  const rotating = motionAllowed && !paused && !hovered && !focused && !interacting;
  const currentIndex = slide.current;
  const current = trabajos[slide.current];
  const previous = slide.previous === null ? null : trabajos[slide.previous];

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function stopMotion() {
      if (!document.hidden && !media.matches) return;
      setSlide((state) => state.animate ? { ...state, animate: false, previous: state.ready ? null : state.previous } : state);
    }
    document.addEventListener('visibilitychange', stopMotion);
    media.addEventListener('change', stopMotion);
    return () => { document.removeEventListener('visibilitychange', stopMotion); media.removeEventListener('change', stopMotion); };
  }, []);

  const changeSlide = useCallback((index: number | ((current: number) => number)) => {
    const animate = !document.hidden && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setSlide((state) => {
      const next = typeof index === 'function' ? index(state.current) : index;
      return state.current === next ? state : {
        current: next,
        previous: state.ready && !state.failed ? state.current : state.previous,
        ready: false,
        animate,
        failed: false,
      };
    });
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => changeSlide((index) => (index + 1) % trabajos.length), 4000);
    return () => window.clearTimeout(timer);
  }, [rotating, currentIndex, manualRevision, changeSlide]);

  function select(index: number) {
    setManualRevision((revision) => revision + 1);
    changeSlide(index);
  }

  function move(direction: -1 | 1) {
    select((slide.current + direction + trabajos.length) % trabajos.length);
  }

  function reveal(index: number) {
    setSlide((state) => state.current !== index ? state : { ...state, ready: true, previous: state.animate ? state.previous : null });
  }

  function finish(index: number) {
    setSlide((state) => state.current !== index || !state.ready ? state : { ...state, animate: false, previous: null });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') select(0);
    else if (event.key === 'End') select(trabajos.length - 1);
    else move(event.key === 'ArrowLeft' ? -1 : 1);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    gesture.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
  }

  return <div className={styles.carousel}
    onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true); }}
    onPointerLeave={() => { setHovered(false); setInteracting(false); }}
    onPointerDown={() => setInteracting(true)} onPointerUp={() => setInteracting(false)} onPointerCancel={() => setInteracting(false)}
    onFocusCapture={() => setFocused(true)}
    onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}>
    <div id={viewportId} className={styles.viewport} tabIndex={0} role="group" aria-roledescription="carrusel" aria-label="Fotografías de trabajos realizados" aria-describedby={`${viewportId}-ayuda`} aria-busy={!slide.ready}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => { if (event.pointerType !== 'mouse' && event.isPrimary) gesture.current = { x: event.clientX, y: event.clientY }; }}
      onPointerUp={onPointerUp} onPointerCancel={() => { gesture.current = null; }}>
      {previous && <>
        {/* Respaldo completo de la foto anterior para no exponer el fondo al desplazar las capas. */}
        <Image key={`backdrop-${slide.previous}`} src={previous.src} alt="" aria-hidden="true" fill loading="eager" sizes="(min-width: 1440px) 650px, (min-width: 768px) 48vw, 100vw" draggable={false}
          className={styles.image} style={{ objectPosition: heroPosition(previous) }} />
        <div key={`previous-${slide.previous}`} className={`${styles.layer} ${slide.ready && slide.animate ? styles.exit : ''}`} aria-hidden="true">
          <div className={styles.field}><Image src={previous.src} alt="" aria-hidden="true" fill loading="eager" sizes="(min-width: 1440px) 650px, (min-width: 768px) 48vw, 100vw" draggable={false}
            className={styles.image} style={{ objectPosition: heroPosition(previous) }} /></div>
        </div>
      </>}
      {!slide.failed ? <div key={`current-${slide.current}`} className={`${styles.layer} ${slide.ready ? slide.animate ? styles.enter : '' : styles.waiting}`}
        onAnimationEnd={(event) => { if (event.target === event.currentTarget) finish(slide.current); }}>
        <div className={styles.field}><Image src={current.src} alt={current.alt} fill preload={slide.current === 0} loading={slide.current === 0 ? undefined : 'eager'}
          sizes="(min-width: 1440px) 650px, (min-width: 768px) 48vw, 100vw" draggable={false}
          className={styles.image} style={{ objectPosition: heroPosition(current) }}
          onLoad={() => reveal(slide.current)}
          onError={() => setSlide((state) => state.current !== slide.current ? state : { ...state, ready: true, failed: true, previous: null, animate: false })} /></div>
      </div>
        : <div className={styles.fallback} role="img" aria-label={current.alt}><span>Fotografía no disponible</span><small>Podés cambiar de fotografía con las flechas del teclado o deslizando en celular.</small></div>}
    </div>
    <p id={`${viewportId}-ayuda`} className="sr-only">Las fotografías avanzan cada cuatro segundos, excepto si preferís movimiento reducido. La rotación se pausa al interactuar. Podés detenerla con el botón de pausa. Usá las flechas izquierda y derecha, Inicio o Fin para cambiar de fotografía. En celular también podés deslizar horizontalmente.</p>
    <p className="sr-only" role="status" aria-live={rotating ? 'off' : 'polite'} aria-atomic="true">
      {slide.ready ? 'Fotografía' : 'Cargando fotografía'} {slide.current + 1} de {trabajos.length}. {current.alt}{slide.failed ? '. Fotografía no disponible.' : ''}
    </p>
    <button type="button" className={styles.accessiblePause} aria-pressed={paused} aria-controls={viewportId} onClick={() => setPaused((value) => !value)}>
      {paused ? 'Reanudar rotación automática' : 'Pausar rotación automática'}
    </button>
  </div>;
}
