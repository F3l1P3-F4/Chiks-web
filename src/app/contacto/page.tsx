import { pageMetadata } from '@/lib/seo';
﻿import React from 'react';
import Breadcrumb from '@/components/Breadcrumb';
import Link from 'next/link';
import Button from '@/components/Button';
import { buildWhatsAppAction, COMMERCIAL_WHATSAPP_NUMBER, whatsAppNumber } from '@/lib/whatsapp';
import info from '../Institutional.module.css';
import styles from './Contact.module.css';

export const metadata = pageMetadata('/contacto');

export default function Page() {
  const generalChat = whatsAppNumber ? buildWhatsAppAction(whatsAppNumber, '').chatUrl : null;
  const phoneLabel = whatsAppNumber === COMMERCIAL_WHATSAPP_NUMBER ? '+54 9 11 6337-2060' : whatsAppNumber ? `+${whatsAppNumber}` : null;
  return (
    <div className="internal-page container mx-auto px-4 lg:px-8 py-12">
      <Breadcrumb currentPath="/contacto" wrap items={[{ label: 'Contacto' }]} />
      <div className={info.intro}>
        <h1 className={info.heading}>Contacto</h1>
        <p className={info.lead}>Hacé una consulta general por WhatsApp o prepará un presupuesto con los productos del catálogo.</p>
      </div>

      <div className={styles.layout}>
      <section aria-labelledby="canales-title" className={`internal-surface ${styles.general}`}>
        <h2 id="canales-title" className={info.sectionTitle}>Consultas generales</h2>
        <p className={info.copy}>Para hacer una pregunta o consultar por un proyecto que no encuentres en el catálogo, no necesitás seleccionar productos.</p>
        {generalChat ? <>
          <p className={styles.phone}>{phoneLabel}</p>
          <a href={generalChat} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" data-general-whatsapp data-info-action data-button-variant="solid"
            aria-label="Consultar por WhatsApp (se abre en otra pestaña)" aria-describedby="contacto-whatsapp-ayuda" className={styles.whatsappAction}>Consultar por WhatsApp</a>
          <p id="contacto-whatsapp-ayuda" className={`${styles.help} mt-4`}>Se abre WhatsApp en otra pestaña. El mensaje se envía cuando lo confirmás desde esa aplicación.</p>
        </> : <p role="status" className={`${styles.help} mt-4`}>El canal de WhatsApp no está disponible en este entorno.</p>}
      </section>

      <section aria-labelledby="consulta-title">
        <h2 id="consulta-title" className={info.sectionTitle}>Presupuestos de productos</h2>
        <p className={info.copy}>Podés reunir varios productos en una sola consulta:</p>
        <ol className={styles.steps}>
          <li>Abrí cada ficha, indicá la cantidad y las observaciones, y pulsá «Agregar a mi consulta».</li>
          <li>Entrá a Mi consulta para revisar tu selección y completar Tus datos.</li>
          <li>Pulsá «Revisar solicitud», controlá el resumen y aceptá continuar a WhatsApp.</li>
          <li>Revisá el mensaje en WhatsApp y confirmá Enviar. Si el resumen es extenso, copialo completo y pegalo en el chat.</li>
        </ol>
        <div className={info.actions}>
          <Button href="/productos">Elegir productos</Button>
          <Link href="/mi-consulta" data-info-action className={info.actionLink}>Ver mi consulta</Link>
        </div>
        <p className={`${styles.help} mt-4`}>Preparar el resumen o abrir WhatsApp no confirma el envío ni la recepción.</p>
      </section>
      </div>

      <section aria-labelledby="otros-datos-title" className={styles.pending}>
        <h2 id="otros-datos-title" className={info.sectionTitle}>Otros datos de contacto</h2>
        <dl className={styles.otherChannels}>
          {['Correo electrónico', 'Ubicación y horarios', 'Redes sociales'].map(channel => <div key={channel}>
            <dt>{channel}</dt><dd>Pendiente de confirmación.</dd>
          </div>)}
        </dl>
      </section>
      <nav aria-label="Más información" className={info.actions}>
        <Link href="/faq" data-info-action className={info.actionLink}>Leer preguntas frecuentes</Link>
      </nav>
    </div>
  );
}
