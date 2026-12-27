'use client';

import { useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import Button from './Button';
import ConsultationCustomerDetails from './ConsultationCustomerDetails';
import ConsultationDesignAttachment from './ConsultationDesignAttachment';
import ConsultationDemonstrationRequest from './ConsultationDemonstrationRequest';
import { useConsultation } from './ConsultationProvider';
import { validateCustomerDetails } from '@/lib/customerDetails';
import { useConsultationCustomerDraft } from './ConsultationCustomerDraft';
import { buildConsultationMessage, validateConsultationProducts } from '@/lib/consultationMessage';
import { buildWhatsAppAction, whatsAppNumber } from '@/lib/whatsapp';

export default function ConsultationRequest({ hasProductDrafts, attachmentTarget = null }: { hasProductDrafts: boolean; attachmentTarget?: HTMLElement | null }) {
  const { demoCatalog } = useConsultation();
  return demoCatalog ? <ConsultationDemonstrationRequest hasProductDrafts={hasProductDrafts} /> : <DirectConsultationRequest hasProductDrafts={hasProductDrafts} attachmentTarget={attachmentTarget} />;
}

function DirectConsultationRequest({ hasProductDrafts, attachmentTarget }: { hasProductDrafts: boolean; attachmentTarget: HTMLElement | null }) {
  const { items, ready, conflicts, readCurrent, storageIssue } = useConsultation();
  const { customer, setCustomer } = useConsultationCustomerDraft();
  const [actionsTarget, setActionsTarget] = useState<HTMLDivElement | null>(null);
  const [authorizedMessage, setAuthorizedMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; message: string | null; error: boolean } | null>(null);
  const [copying, setCopying] = useState(false);
  const [copyFallback, setCopyFallback] = useState(false);
  const fallbackText = useRef<HTMLTextAreaElement>(null);
  const blockingReason = storageIssue ?? (conflicts.length ? 'Resolvé los conflictos de sincronización antes de continuar.' : hasProductDrafts ? 'Guardá los cambios pendientes de los productos antes de continuar.' : validateConsultationProducts(items));
  const validCustomer = Object.keys(validateCustomerDetails(customer)).length === 0;
  const currentMessage = ready && !blockingReason && validCustomer ? buildConsultationMessage(items, customer) : null;
  const authorized = currentMessage !== null && authorizedMessage === currentMessage;
  const action = whatsAppNumber && currentMessage ? buildWhatsAppAction(whatsAppNumber, currentMessage) : null;
  const visible = ready && items.length > 0;

  function checkedMessage(): string | null {
    const current = readCurrent();
    const reason = current.storageIssue ?? (current.conflicts.length ? 'Resolvé los conflictos de sincronización antes de continuar.' : hasProductDrafts ? 'Guardá los cambios pendientes de los productos antes de continuar.' : validateConsultationProducts(current.items));
    if (reason || Object.keys(validateCustomerDetails(customer)).length) {
      setNotice({ text: reason ?? 'Completá los campos obligatorios y corregí los datos marcados.', message: null, error: true });
      return null;
    }
    const latest = buildConsultationMessage(current.items, customer);
    if (latest !== currentMessage) {
      setNotice({ text: 'Los productos cambiaron en otra pestaña. Verificá los cambios y aceptá continuar con la consulta actualizada.', message: null, error: true });
      return null;
    }
    return latest;
  }

  function beforeOpen(event: MouseEvent<HTMLAnchorElement>) {
    if (checkedMessage() === null || !authorized || !whatsAppNumber) event.preventDefault();
  }

  function submitValidated() {
    if (checkedMessage() === null) return;
    if (!authorized) {
      setNotice({ text: 'Aceptá compartir los datos de tu consulta para abrir WhatsApp.', message: currentMessage, error: true });
      document.getElementById('consulta-whatsapp-consent')?.focus();
      return;
    }
    actionsTarget?.querySelector<HTMLAnchorElement>('a[data-consultation-open]')?.click();
  }

  async function copyMessage() {
    const message = checkedMessage();
    if (message === null) return;
    setCopying(true);
    try {
      if (!navigator.clipboard?.writeText) throw Error('Portapapeles no disponible.');
      await navigator.clipboard.writeText(message);
      setNotice({ text: 'Mensaje copiado. Pegalo en WhatsApp; si después necesitás pegar la imagen, volvé a copiarla.', message, error: false });
    } catch {
      setCopyFallback(true);
      setNotice({ text: 'No se pudo copiar. Seleccioná y copiá el mensaje completo de abajo.', message, error: true });
      requestAnimationFrame(() => { fallbackText.current?.focus(); fallbackText.current?.select(); });
    } finally { setCopying(false); }
  }

  const activeNotice = notice && (notice.message === null || notice.message === currentMessage) ? notice : null;
  return <div data-consultation-request>
    {visible && <ConsultationDesignAttachment message={currentMessage} authorized={authorized} action={action}
      checkMessage={checkedMessage} beforeOpen={beforeOpen} actionsTarget={actionsTarget} uploadTarget={attachmentTarget}
      privacy={<>
        <p id="whatsapp-privacy" className="text-sm">{action?.prefilled === false ? 'El chat se abre sin texto. Copiá el mensaje completo y pegalo allí.' : 'Al abrir WhatsApp, tus datos se comparten mediante un enlace externo.'}</p>
        <label className="flex items-start gap-3 text-sm">
          <input id="consulta-whatsapp-consent" type="checkbox" disabled={!currentMessage} checked={authorized}
            onChange={event => { setAuthorizedMessage(event.target.checked ? currentMessage : null); setNotice(null); }}
            aria-describedby="whatsapp-privacy" className="mt-1 h-5 w-5 shrink-0 accent-[#a90062]" />
          <span>Entiendo cómo se compartirán mis datos y quiero continuar a WhatsApp.</span>
        </label>
        {blockingReason && <p role="alert" className="text-sm font-semibold">{blockingReason}</p>}
        {!whatsAppNumber && <p role="status" className="text-sm">El canal de WhatsApp no está disponible. Podés copiar el mensaje.</p>}
        {activeNotice && <p role={activeNotice.error ? 'alert' : 'status'} className="text-sm font-semibold">{activeNotice.text}</p>}
      </>}
      additionalActions={<>
        <details data-send-alternatives open={copyFallback || action?.prefilled === false}>
          <summary>Otras opciones de envío</summary>
          <div className="flex flex-wrap items-center gap-3">
            <Button showArrow={false} disabled={!currentMessage || copying} onClick={copyMessage}>{copying ? 'Copiando…' : 'Copiar resumen completo'}</Button>
            {action && authorized ? <a href={action.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" onClick={beforeOpen}>Enviar consulta por WhatsApp</a>
              : <button type="submit">Enviar consulta por WhatsApp</button>}
          </div>
        </details>
        {(copyFallback || action?.prefilled === false) && currentMessage && <div>
          <label htmlFor="consulta-message-fallback">Mensaje completo para copiar</label>
          <textarea id="consulta-message-fallback" ref={fallbackText} readOnly value={currentMessage} rows={8} className="w-full min-w-0 rounded-lg border bg-white p-3 text-sm text-[#07134b]" />
        </div>}
      </>} />}
    <div data-consultation-details>
      <ConsultationCustomerDetails visible={visible} values={customer} onChange={setCustomer} onSend={submitValidated}
        heading="Completá tus datos" description="Usaremos esta información para identificar tu consulta"
        headerIcon={<span data-query-icon aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></svg></span>}>
        <div ref={setActionsTarget} data-send-slot />
      </ConsultationCustomerDetails>
      {visible && <p data-consultation-terms>Esta solicitud permite consultar un presupuesto; no confirma una compra.</p>}
    </div>
  </div>;
}
