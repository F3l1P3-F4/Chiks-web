'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { MouseEvent } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Button from './Button';
import ConsultationDesignUpload from './ConsultationDesignUpload';
import { copyConsultationImage } from '@/lib/consultationImageClipboard';
import styles from './ConsultationDesignAttachment.module.css';

interface Props {
  message: string | null;
  authorized: boolean;
  action: { url: string; prefilled: boolean } | null;
  checkMessage: () => string | null;
  beforeOpen: (event: MouseEvent<HTMLAnchorElement>) => void;
  actionsTarget: HTMLElement | null;
  uploadTarget: HTMLElement | null;
  privacy?: ReactNode;
  additionalActions?: ReactNode;
}

function canShareFile(file: File) {
  try {
    return typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
  } catch { return false; }
}

const subscribeDevice = () => () => {};
function mobileShareDevice() {
  // Windows conserva la experiencia Web incluso con pantalla táctil o ventana angosta.
  if (/Windows/i.test(navigator.userAgent)) return false;
  const mobile = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData?.mobile;
  return mobile === true || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}

function whatsAppWebUrl(action: Props['action']) {
  if (!action) return null;
  const original = new URL(action.url);
  const web = new URL('https://web.whatsapp.com/send');
  web.searchParams.set('phone', original.pathname.slice(1));
  if (action.prefilled) web.searchParams.set('text', original.searchParams.get('text') ?? '');
  return web.href;
}

export default function ConsultationDesignAttachment({ message, authorized, action, checkMessage, beforeOpen, actionsTarget, uploadTarget, privacy, additionalActions }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const previewUrl = useRef('');
  const [compatible, setCompatible] = useState(false);
  const [sharing, setSharing] = useState(false);
  const sharingNow = useRef(false);
  const [notice, setNotice] = useState('');
  const [failure, setFailure] = useState(false);
  const mobile = useSyncExternalStore(subscribeDevice, mobileShareDevice, () => false);
  const [copying, setCopying] = useState(false);
  const copyingNow = useRef(false);
  const imageRevision = useRef(0);
  const webUrl = whatsAppWebUrl(action);
  const shareReady = !!file && !!message && authorized && compatible && !sharing;

  useEffect(() => () => { if (previewUrl.current) URL.revokeObjectURL(previewUrl.current); }, []);

  function changeFile(next: File | null) {
    imageRevision.current++;
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = next ? URL.createObjectURL(next) : '';
    setPreview(previewUrl.current);
    setFile(next);
    setCompatible(!!next && canShareFile(next));
    setNotice('');
    setFailure(false);
  }

  async function copyImage() {
    if (!file || copyingNow.current) return;
    const revision = imageRevision.current;
    copyingNow.current = true;
    setCopying(true);
    setNotice('');
    setFailure(false);
    try {
      await copyConsultationImage(file);
      if (revision === imageRevision.current) setNotice('Imagen copiada al portapapeles. Pegala en WhatsApp Web con Ctrl + V y verificá el mensaje antes de enviarlo.');
    } catch {
      if (revision === imageRevision.current) {
        setFailure(true);
        setNotice('No se pudo copiar la imagen. Podés descargarla o adjuntar el archivo original manualmente en WhatsApp Web.');
      }
    } finally { copyingNow.current = false; setCopying(false); }
  }

  async function share() {
    if (!mobileShareDevice() || !file || !message || !authorized || sharingNow.current) return;
    const latest = checkMessage();
    if (latest === null || latest !== message) return;
    if (!canShareFile(file)) {
      setCompatible(false);
      setFailure(true);
      setNotice('Este navegador no permite compartir el archivo. Podés abrir WhatsApp y adjuntarlo manualmente.');
      return;
    }
    sharingNow.current = true;
    setSharing(true);
    setNotice('');
    setFailure(false);
    try {
      // Se invoca directamente desde el clic, conservando la activación del usuario.
      await navigator.share({ files: [file], text: latest });
      setNotice('Se abrió el menú para compartir. Verificá en la aplicación elegida si el texto y la imagen quedaron incluidos y confirmá allí el envío.');
    } catch (error) {
      const cancelled = error instanceof Error && error.name === 'AbortError';
      setFailure(!cancelled);
      setNotice(cancelled ? 'Compartir cancelado. La imagen y tu consulta siguen disponibles.' : 'No se pudo compartir la imagen. Tu consulta se conserva; podés adjuntarla manualmente en WhatsApp.');
    } finally { sharingNow.current = false; setSharing(false); }
  }

  return <>
    {uploadTarget && createPortal(<section aria-labelledby="design-attachment-title" className={`internal-surface border border-divider p-6 mb-8 ${styles.attachment}`} data-design-attachment>
    <h3 id="design-attachment-title" className="text-xl mb-3">Diseño adjunto</h3>
    <p className={styles.help}>Elegí una imagen para compartir junto a tu consulta.</p>
    <ConsultationDesignUpload file={file} preview={preview} onChange={changeFile} />
    </section>, uploadTarget)}
    {actionsTarget && createPortal(<div className={styles.panel} data-consultation-send>
      <h3 className={styles.panelTitle}>Enviá tu consulta</h3>
      <p className={styles.help}>{mobile ? 'Compartí la imagen y la consulta, o abrí WhatsApp para adjuntarla manualmente.' : 'Si adjuntaste una imagen, copiala y pegala en WhatsApp Web. Después revisá y enviá tu consulta.'}</p>
      {privacy}
      {!file && <p id="design-copy-empty" className={styles.help}>{mobile ? 'Podés abrir el chat para enviar tu consulta sin imagen.' : 'Adjuntá una imagen en «Diseño adjunto» para habilitar «Copiar imagen». Podés abrir WhatsApp sin ella.'}</p>}
        {!mobile ? <>
          <div className={styles.actions}>
            <Button variant="solid" showArrow={false} disabled={!file || copying} onClick={copyImage} aria-describedby={!file ? 'design-copy-empty' : undefined} className={styles.primary}>
              {copying ? 'Copiando imagen…' : 'Copiar imagen'}
            </Button>
            {message && authorized && webUrl ? <a data-consultation-open data-button-variant="solid" href={webUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" onClick={beforeOpen} className={styles.manualLink}>Abrir WhatsApp Web</a>
              : <button type="submit" data-button-variant="solid" className={styles.manualLink}>Abrir WhatsApp Web</button>}
            {failure && file && preview && <a href={preview} download={file.name} className={styles.textButton}>Descargar imagen</a>}
          </div>
          {action && !action.prefilled && <p className={styles.help}>El mensaje es extenso: copiá y pegá primero el texto completo. Después volvé a copiar la imagen y pegala en el chat.</p>}
        </> : <>
        <p id="design-share-help" className={styles.help}>Elegí WhatsApp y el contacto +54 9 11 6337-2060. Verificá que incluya tanto la imagen como el texto.</p>
        {file && !compatible && <p className={styles.help}>Este navegador no ofrece compatibilidad con archivos mediante Web Share. Usá la alternativa manual.</p>}
        <div className={styles.actions}>
          <Button variant="solid" showArrow={false} disabled={!shareReady} onClick={share} aria-describedby="design-share-help" className={styles.primary}>
            {sharing ? 'Abriendo menú…' : 'Compartir imagen y consulta'}
          </Button>
          {message && authorized && action ? <a data-consultation-open href={action.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" onClick={beforeOpen} className={styles.manualLink}>Abrir WhatsApp y adjuntar manualmente</a>
            : <button type="submit" className={styles.manualLink}>Abrir WhatsApp y adjuntar manualmente</button>}
        </div>
        </>}
      {notice && <p role={failure ? 'alert' : 'status'} className={failure ? styles.error : styles.notice}>{notice}</p>}
      <p className={styles.help}>La imagen no se adjunta automáticamente. Confirmá el envío desde WhatsApp.</p>
      {additionalActions}
    </div>, actionsTarget)}
  </>;
}
