// Sólo archivos locales en memoria; no sube datos ni modifica el mensaje comercial.
async function pngForClipboard(file: File): Promise<Blob> {
  if (file.type === 'image/png') return file;
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    if (!context) throw Error('No se pudo preparar la imagen.');
    context.drawImage(image, 0, 0);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(Error('No se pudo convertir la imagen a PNG.'));
    }, 'image/png'));
  } finally { image.close(); }
}

export function copyConsultationImage(file: File): Promise<void> {
  if (!window.isSecureContext || typeof navigator.clipboard?.write !== 'function' || typeof ClipboardItem !== 'function'
    || (typeof ClipboardItem.supports === 'function' && !ClipboardItem.supports('image/png'))) {
    return Promise.reject(Error('El navegador no permite copiar imágenes.'));
  }
  const png = pngForClipboard(file);
  // Evita un rechazo sin manejar si el navegador rechaza antes de leer el Blob.
  void png.catch(() => {});
  // Entregar la promesa al ClipboardItem conserva la activación del clic mientras se convierte JPG/WebP.
  return navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
}
