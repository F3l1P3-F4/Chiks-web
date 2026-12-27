'use client';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { visualAssets } from '@/data/visualAssets';
import styles from './Header.module.css';
import ConsultationIndicator from './ConsultationIndicator';

export default function Header() {
  const pathname = usePathname();
  const navClass = (href: string) => `${styles.navLink} ${pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)) ? styles.active : ''}`;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  // Escape cierra el menú móvil y devuelve el foco a su botón.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.getElementById('menu-movil')?.contains(document.activeElement)) {
          mobileMenuButtonRef.current?.focus();
        }
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <header className={`${styles.header} w-full relative z-50`}>
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6">
        <div className={styles.bar}>
          
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className={styles.logo} aria-label="Las Chikas Design — Inicio">
              <Image src={visualAssets.logo} alt="Las Chikas Design" priority sizes="132px" className={styles.logoImage} />
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav aria-label="Principal" className="hidden xl:flex items-center gap-6 2xl:gap-9 text-base font-bold">
            <Link href="/" className={navClass('/')} aria-current={pathname === '/' ? 'page' : undefined}>Inicio</Link>
            <Link href="/productos" className={navClass('/productos')} aria-current={pathname === '/productos' ? 'page' : undefined}>Catálogo</Link>
            <Link href="/soluciones" className={navClass('/soluciones')}>Soluciones</Link>
            <Link href="/trabajos-realizados" className={navClass('/trabajos-realizados')}>Trabajos</Link>
            <Link href="/nosotros" className={navClass('/nosotros')}>Nosotros</Link>
            <Link href="/faq" className={navClass('/faq')}>Preguntas Frecuentes</Link>
          </nav>

          {/* CTA & Mobile Toggle */}
          <div className={styles.actions}>
            <div className={`${styles.contactGroup} hidden sm:flex`}>
              <Link href="/contacto" className={styles.contact}>
                <svg width="22" height="18" viewBox="0 0 22 18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                  <rect x="1" y="1" width="20" height="16" rx="1" />
                  <path d="m2 2 9 7 9-7M2 16l6-6m12 6-6-6" />
                </svg>
                Contacto
              </Link>
            </div>
            <ConsultationIndicator onNavigate={closeMenu} />
            <button 
              ref={mobileMenuButtonRef}
              type="button"
              className="xl:hidden p-3 text-sm font-bold flex items-center gap-2 rounded-lg border border-[#07134b]/20 hover:text-[#df007c]"
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
              aria-controls="menu-movil"
              aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {isMenuOpen ? 'Cerrar' : 'Menú'}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div id="menu-movil" className="xl:hidden absolute top-full left-0 w-full bg-white border-b border-divider shadow-lg max-h-[calc(100dvh-8rem)] overflow-y-auto">
          <nav aria-label="Principal móvil" className="flex flex-col px-6 py-6 gap-4 text-base font-bold">
            <Link href="/" onClick={closeMenu} className={navClass('/')}>Inicio</Link>
            <Link href="/productos" onClick={closeMenu} className={navClass('/productos')} aria-current={pathname === '/productos' ? 'page' : undefined}>Catálogo</Link>
            <Link href="/soluciones" onClick={closeMenu} className={navClass('/soluciones')}>Soluciones</Link>
            <Link href="/trabajos-realizados" onClick={closeMenu} className={navClass('/trabajos-realizados')}>Trabajos</Link>
            <Link href="/nosotros" onClick={closeMenu} className={navClass('/nosotros')}>Nosotros</Link>
            <Link href="/faq" onClick={closeMenu} className={navClass('/faq')}>Preguntas Frecuentes</Link>
            <Link href="/contacto" onClick={closeMenu} className={`${styles.contact} self-start`}>Contacto</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
