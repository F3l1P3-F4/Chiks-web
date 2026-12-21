import { pageMetadata } from '@/lib/seo';
import { catalogCategoryHref } from '@/lib/catalogLinks';
﻿import React from 'react';
import Breadcrumb from '@/components/Breadcrumb';
import Link from 'next/link';
import Button from '@/components/Button';
import info from '../Institutional.module.css';

export const metadata = pageMetadata('/nosotros');

export default function Page() {
  return (
    <div className="internal-page container mx-auto px-4 lg:px-8 py-12">
      <Breadcrumb currentPath="/nosotros" wrap items={[{ label: 'Nosotros' }]} />
      <div className={info.intro}>
        <h1 className={info.heading}>Nosotros</h1>
        <p className={info.lead}>
          Las Chikas Design reúne soluciones de indumentaria, gráfica y merchandising para hacer visible la identidad de cada proyecto.
        </p>
      </div>

      <section aria-labelledby="servicios-title" className={info.section}>
        <h2 id="servicios-title" className={info.sectionTitle}>Qué hacemos</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Indumentaria', text: 'Prendas personalizadas para clubes, equipos, empresas y proyectos independientes.', href: catalogCategoryHref('indumentaria') },
            { title: 'Gráfica', text: 'Impresión, cartelería y ploteos para comercios, vehículos, eventos y obras.', href: catalogCategoryHref('grafica') },
            { title: 'Merchandising', text: 'Artículos y accesorios personalizados, como gorras, tazas y banderas.', href: catalogCategoryHref('merchandising') },
          ].map((service) => (
            <article key={service.href} className="internal-surface min-w-0 border border-divider p-6 flex flex-col">
              <h3 className="text-xl mb-4 break-words">{service.title}</h3>
              <p className="text-gray-600 leading-relaxed mb-3">{service.text}</p>
              <Link href={service.href} data-info-action className={`${info.actionLink} mt-auto`}>Ver {service.title}</Link>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="perfiles-title" className={info.section}>
        <h2 id="perfiles-title" className={info.sectionTitle}>Para cada proyecto</h2>
        <p className={info.copy}>
          Encontrá soluciones para clubes y equipos, empresas, comercios, eventos y obras. En el catálogo podés conocer los productos y servicios de cada línea y consultar las opciones para tu idea.
        </p>
        <Link href="/soluciones" data-info-action className={`${info.actionLink} mt-3`}>Ver soluciones por perfil</Link>
      </section>

      <section aria-labelledby="proceso-nosotros-title" className={`${info.section} border-t border-divider pt-8`}>
        <h2 id="proceso-nosotros-title" className={info.sectionTitle}>Cómo trabajamos</h2>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: '1. Consulta', text: 'Contanos tu idea.' },
            { title: '2. Diseño', text: 'Propuesta visual personalizada.' },
            { title: '3. Producción', text: 'Impresión con calidad profesional.' },
          ].map((step) => (
            <li key={step.title} className="border-t border-brand pt-4">
              <h3 className="text-xl mb-3">{step.title}</h3>
              <p className="text-gray-600 leading-relaxed">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
      <div className={info.actions}>
        <Button href="/productos" variant="solid">Ver catálogo</Button>
        <Button href="/faq">Preguntas frecuentes</Button>
      </div>
    </div>
  );
}
