# A11 — Mi consulta sin teléfono del cliente

Se retiró «Celular o WhatsApp» del formulario, del modelo temporal de datos, de sus validaciones y del mensaje preparado. El nombre continúa siendo obligatorio; correo electrónico y comentario general siguen siendo opcionales.

La grilla existente acomoda nombre y correo en dos columnas desde tablet y el comentario a todo el ancho; en celular los tres campos se apilan. No se cambió la persistencia de productos ni la integración comercial de WhatsApp.

## Archivos de aplicación

- `src/components/ConsultationCustomerDetails.tsx`
- `src/lib/customerDetails.ts`
- `src/lib/consultationMessage.ts`

Se actualizaron las pruebas que rellenaban el campo eliminado: A11.1, mensaje de consulta, consultas guiadas, F04, R5.1, R5-UX02, V11, V12 y V13. Las pruebas históricas completas no se ejecutaron nuevamente; se reutilizaron sus apoyos y se comprobaron los recorridos afectados.

## Verificaciones ejecutadas

- `npx eslint src scripts`: correcto.
- `npx tsc --noEmit`: correcto.
- `node scripts/test-consultation-request.mjs`: correcto; mensaje sin teléfono, nombre obligatorio, correo opcional y validación de formato y longitudes. Un dato telefónico residual en un borrador anterior se ignora.
- `node scripts/test-guided-consultation.mjs`: 15 pruebas correctas de guardado, edición, eliminación, compatibilidad, sincronización, conflictos, almacenamiento bloqueado y mensajes con configuraciones de Remeras/Lonas.
- `node scripts/test-a111.mjs --output=docs/a11/simplificacion`: correcto en navegador aislado local, a 320, 390, 768 y 1440 px; consulta con uno y dos productos, consulta vacía, nombre inválido, correo inválido u omitido, conservación de datos ante errores, copia exacta, consentimiento, persistencia al recargar y mensaje extenso. Sin campo telefónico ni desbordamiento horizontal.
- El enlace conservó el destinatario `5491163372060` y el mensaje completo. Se interceptó su activación por teclado: no hubo solicitudes a WhatsApp ni mensajes reales.
- No se ejecutó una nueva compilación completa: el cambio se limita a datos temporales, validación y composición del mensaje; TypeScript y los recorridos afectados pasaron en desarrollo.

Evidencia del navegador: [pruebas.json](./pruebas.json).

Sin commit, push ni deploy. Los cambios locales ajenos se conservaron.
