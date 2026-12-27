'use client';

import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import styles from './ConsultationDesignAttachment.module.css';

const types = new Set(['image/jpeg', 'image/png', 'image/webp']);
const extensions = /\.(jpe?g|png|webp)$/i;
const maxBytes = 10 * 1024 * 1024;

export default function ConsultationDesignUpload({ file, preview, onChange }: { file: File | null; preview: string; onChange: (file: File | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  function select(event: ChangeEvent<HTMLInputElement>) {
    const next = event.currentTarget.files?.[0];
    if (!next) return;
    if (!types.has(next.type) || !extensions.test(next.name)) {
      event.currentTarget.value = '';
      setError('Elegí una imagen JPG, PNG o WebP. La selección anterior se conserva.');
      return;
    }
    if (!next.size || next.size > maxBytes) {
      event.currentTarget.value = '';
      setError('La imagen debe contener datos y pesar como máximo 10 MB. La selección anterior se conserva.');
      return;
    }
    setError('');
    onChange(next);
  }

  return <div className={styles.upload}>
    <label htmlFor="consulta-design-file" className={styles.label}>Imagen del diseño <span>(opcional)</span></label>
    <p id="consulta-design-file-help" className={styles.help}>Límites de carga provisorios: una imagen JPG, PNG o WebP, de hasta 10 MB. Sólo queda en esta página; no se sube ni se guarda en el navegador. Se pierde al recargar o salir.</p>
    <input ref={input} id="consulta-design-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={select}
      aria-invalid={!!error} aria-describedby={`consulta-design-file-help${error ? ' consulta-design-file-error' : ''}`} className={styles.fileInput} />
    {error && <p id="consulta-design-file-error" role="alert" className={styles.error}>{error}</p>}
    {file && <div className={styles.fileSelection}>
      {preview && <div id="consulta-design-preview" tabIndex={-1} aria-label="Vista previa del diseño local" className={styles.preview}>
        {/* La URL temporal se revoca al reemplazar la imagen o desmontar el componente. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={preview} src={preview} alt="Vista previa de tu diseño seleccionado" onError={() => {
          setError('No pudimos visualizar esta imagen. Elegí otro archivo JPG, PNG o WebP.');
          onChange(null);
        }} />
      </div>}
      <div className={styles.fileDetails}>
        <p className={styles.fileName}>{file.name}</p>
        <p className={styles.help}>{(file.size / 1024 / 1024).toFixed(2)} MB · Imagen local</p>
        <div className={styles.actions}>
          <button type="button" className={styles.textButton} onClick={() => { if (input.current) { input.current.value = ''; input.current.click(); } }}>Reemplazar imagen</button>
          <button type="button" className={styles.textButton} onClick={() => { if (input.current) input.current.value = ''; onChange(null); setError(''); }}>Quitar imagen</button>
        </div>
      </div>
    </div>}
  </div>;
}
