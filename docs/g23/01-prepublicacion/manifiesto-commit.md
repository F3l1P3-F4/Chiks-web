# G23.1 — Selección real para el próximo commit

## Listado definitivo de selección

**Selección definitiva: incluir 71 archivos**: 19 de producción, el lock, seis pruebas/soportes de scripts, herramientas actuales y documentación/evidencia ligera. La selección conserva el comportamiento actual de A11 y las correcciones G22 sin agregar todos los laboratorios históricos.

La revisión parte de **639 archivos pendientes: 20 modificados y 619 no versionados**. Este manifiesto añade uno no versionado y se propone incluirlo: **640 rutas clasificadas** en total. No se vuelve a proponer agregar archivos ya versionados y sin cambios. Rama **desarrollo**, HEAD **05b806f7404fb9a936256aaf100c51f05516ee54**; índice vacío al iniciar la revisión.

| Decisión | Cantidad | Modificados | Nuevos, incluido este informe | Bytes actuales |
|---|---:|---:|---:|---:|
| Incluir en el próximo commit | **71** | 14 | 57 | 766.516 + este manifiesto |
| Conservar localmente sin incluir | **65** | 6 | 59 | 426.687 |
| Excluir por ser temporal o generado | **504** | 0 | 504 | 214.459.794 |
| Requiere decisión manual | **0** | 0 | 0 | 0 |

Los archivos propuestos existentes suman **0,73 MiB**, más este manifiesto. Ninguno de ellos supera 1 MiB; no se seleccionaron imágenes, videos ni HTML/JSON completos de Lighthouse. Las 640 rutas exactas y sus motivos están inventariadas abajo. No se usa una regla ambigua como “agregar toda docs” o “todos los tests”.

**Excluir de este commit no significa borrar, archivar físicamente o agregar a .gitignore.** Los archivos ya presentes en HEAD permanecen en el repositorio aunque aquí se decida no incorporar un cambio local. No se retiró ni modificó ningún archivo existente.

## 1. Qué ejecutan realmente npm y GitHub Pages

Se leyeron package.json, .gitignore, .github/workflows/nextjs.yml, git status/diff/ls-files y la auditoría anterior. Se revisaron los 109 archivos de script existentes en scripts y documentación, incluidas lecturas dinámicas con fs.readFile/new URL. No hay directorios de código fuente tests, __tests__, e2e o specs adicionales en el inventario; los resultados de pruebas están bajo docs.

| Entrada | Ejecución real | Consecuencia para la selección |
|---|---|---|
| npm run dev | next dev | No llama a los tests del proyecto |
| npm run build | next build y luego npm ejecuta postbuild | scripts/fix-static-segment-paths.mjs es dependencia vigente de la exportación local; ya está versionado y no cambió |
| postbuild | node scripts/fix-static-segment-paths.mjs | Normaliza segmentos exportados en Windows; no eliminar el script |
| npm run lint | eslint | No ejecuta la suite de scripts; puede recorrer herramientas documentales con errores heredados |
| npm start | next start | No es el servidor usado por los ensayos de out; los adaptadores conservan el servidor estático específico |
| CI: instalación | npm ci, Node 24 | Usa package-lock.json; es necesario incluir el lock corregido |
| CI: compilación | npx --no-install next build | **No invoca npm run build ni su postbuild**. Linux no requiere el arreglo de nombres de segmentos Windows según el diseño actual. No se cambió esta configuración |
| CI: pruebas/lint | No hay pasos explícitos de tests de scripts ni ESLint | No afirmar que publicar dispara o valida todas las pruebas. Esta tarea no propone cambios al workflow |
| CI: publicación | Carga out y despliega GitHub Pages | out es un resultado generado, no un archivo fuente a stagear |

El push que activa automáticamente ese workflow apunta a **master**, no a desarrollo. workflow_dispatch también permite ejecutar el despliegue manual: **no es una preview independiente**. No se consultó ni ejecutó Actions ni se realizó push. No se cambió basePath, hosting, rama o dominio.

## 2. Alcance funcional y dependencias imprescindibles

Los 19 archivos de src propuestos forman un conjunto: composición/CSS de Mi consulta, carga y copia de diseño, selector/detalle, formulario sin teléfono, envío directo y conservación de la demostración aislada; además Header, áreas táctiles y reserva de carga de Remeras. **Los diez archivos nuevos de src están incluidos.** No queda una importación de producción apuntando a otro archivo nuevo fuera de la selección; el resto de sus dependencias ya está en HEAD.

package-lock.json conserva la actualización de cross-spawn 7.1.1, semver 6.3.2/7.8.6 y minimatch 11.0.10: cuatro entradas de resolución/integridad. No se modifica ni se vuelve a agregar package.json, Next/React/Tailwind, workflow, fotografías, configuradores o datos de producto sin cambios.

No se propone retirar el comparador histórico del hero, las fotos antiguas, .gitkeep ni el CSS señalado por la auditoría de limpieza: **esta tarea es selección de cambios, no limpieza**. Esos archivos versionados permanecen en HEAD.

## 3. Scripts y pruebas: cuáles conservamos y por qué

### Resumen de los 109 scripts examinados

| Clasificación | Cantidad |
|---|---:|
| Prueba experimental o histórica | 41 |
| Herramienta de desarrollo útil | 42 |
| Necesario para compilación o despliegue | 1 |
| Prueba de regresión vigente | 20 |
| Posiblemente obsoleto, pendiente de revisión | 5 |

“Regresión vigente” identifica el comportamiento que comprueba; **no promete que cualquier runner histórico se pueda ejecutar directamente contra la UI actual**. La columna de observaciones distingue los adaptadores válidos y los runners que todavía esperan revisión intermedia o selectores anteriores. La cadena “Revisar solicitud” también aparece en comprobaciones de ausencia o en sustituciones de código; no se clasificó un script únicamente por encontrar esas palabras.

**Se seleccionan seis scripts de raíz:**

- `scripts/test-consultation-request.mjs`: Prueba pura actual, ejecutada con éxito en G22.5; no necesita CDP.
- `scripts/test-f04-integration.mjs`: Fuente compartida de Page/fixtures/servidor para múltiples pruebas. El cuerpo completo incluye flujo antiguo; no usar como gate integral.
- `scripts/test-guided-consultation.mjs`: Prueba pura actual, ejecutada con éxito en G22.5; no necesita CDP.
- `scripts/test-v11.mjs`: Vigente mediante regresion-remeras de G22.5; ejecución directa aún espera revisión retirada.
- `scripts/test-consultation-selector.mjs`: Selector actual 0/1/2/5/10, archivo y teclado; soporte F04 leído como texto.
- `scripts/test-consultation-send.mjs`: Usar con el adaptador G22.5: activa la selección Tazas antes de editarla.

Las dos pruebas puras de consulta/mensaje fueron ejecutadas satisfactoriamente en G22.5. Las pruebas de selector/envío se conservan con docs/g22/05-cierre/herramientas/regresiones.mjs, que adapta el envío al producto activo y evita duplicar servidor/capturas. La prueba V11 se conserva con regresion-remeras.mjs. Para Lonas, recorrido-lonas.mjs reutiliza únicamente el tramo correspondiente de F04 y adapta medidas, categoría y edición. **No se afirma que el cuerpo completo original de F04/V11 pase sin adaptador.**

Los archivos soporte-exportado.mjs y soporte-f04.mjs generados no se necesitan en el commit: sus adaptadores los escriben antes de importarlos. No deben confundirse con scripts/test-f04-integration.mjs, que sí es la fuente necesaria de Page, fixtures y funciones que esos adaptadores extraen como texto.

### Todos los archivos dentro de scripts/

V = versionado sin cambios; M = modificado; NV = nuevo. Los invocadores se refieren a referencias internas comprobadas, no a suposiciones sobre CI.

| Ruta | Git | Clasificación | Próximo commit | Invocadores / consumidores internos | Motivo o límite |
|---|---|---|---|---|---|
| `scripts/fix-static-segment-paths.mjs` | V | Necesario para compilación o despliegue | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | package.json postbuild; normaliza exportación Windows. CI ejecuta Next directamente en Linux, sin este hook npm. |
| `scripts/test-a01.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-a012.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-a024.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-a026.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-a03-a05-2.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-a03-a05-2b.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-a03-a05-4.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-a03-a05-5.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-a061.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | `docs/a07/auditoria.mjs`<br>`scripts/test-a072.mjs` | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-a063.mjs` | V | Prueba de regresión vigente | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Regresión de la funcionalidad nombrada; ya versionada. No revalidada completa en esta selección. |
| `scripts/test-a072.mjs` | V | Prueba de regresión vigente | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Regresión de la funcionalidad nombrada; ya versionada. No revalidada completa en esta selección. |
| `scripts/test-a08-a10.mjs` | V | Prueba de regresión vigente | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Regresión de la funcionalidad nombrada; ya versionada. No revalidada completa en esta selección. |
| `scripts/test-a111.mjs` | M | Prueba experimental o histórica | Conservar localmente sin incluir (M2) | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-catalog-hydration.mjs` | V | Prueba de regresión vigente | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Regresión de la funcionalidad nombrada; ya versionada. No revalidada completa en esta selección. |
| `scripts/test-consultation-request.mjs` | M | Prueba de regresión vigente | Incluir en el próximo commit (I3) | Entrada manual / sin invocador de script detectado | Prueba pura actual, ejecutada con éxito en G22.5; no necesita CDP. |
| `scripts/test-f04-integration.mjs` | M | Herramienta de desarrollo útil | Incluir en el próximo commit (I3) | `docs/a02.2/comprobar.mjs`<br>`docs/a02.3/comprobar.mjs`<br>`docs/a02.7/comprobar.mjs`<br>`docs/a02.8/comprobar.mjs`<br>`docs/a02/comprobar.mjs`<br>`docs/a03.1/auditar.mjs`<br>`docs/a03.1/comprobar-prototipos.mjs`<br>`docs/a03.1/interacciones-fichas.mjs`<br>`docs/a07/auditoria.mjs`<br>`scripts/test-a01.mjs`<br>`scripts/test-a012.mjs`<br>`scripts/test-a024.mjs`<br>`scripts/test-a026.mjs`<br>`scripts/test-a03-a05-2.mjs`<br>`scripts/test-a03-a05-2b.mjs`<br>`scripts/test-a03-a05-4.mjs`<br>`scripts/test-a03-a05-5.mjs`<br>`scripts/test-a061.mjs`<br>`scripts/test-a063.mjs`<br>`scripts/test-a072.mjs`<br>`scripts/test-a08-a10.mjs`<br>`scripts/test-a111.mjs`<br>`scripts/test-g20-public.mjs`<br>`scripts/test-r5-ux02.mjs`<br>`scripts/test-r51.mjs`<br>`scripts/test-v11.mjs`<br>`scripts/test-v12.mjs`<br>`scripts/test-v13.mjs`<br>`docs/g21/herramientas/browser.mjs`<br>`docs/g21/herramientas/recorrido-real.mjs`<br>`docs/g21/herramientas/regresiones.mjs`<br>`docs/g22/01-mi-consulta/herramientas/browser.mjs`<br>`docs/g22/01-mi-consulta/herramientas/regresiones.mjs`<br>`docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/regresiones.mjs`<br>`docs/g22/02-remeras/herramientas/browser.mjs`<br>`docs/g22/02-remeras/herramientas/regresion-remeras.mjs`<br>`docs/g22/03-inicio/herramientas/browser.mjs`<br>`docs/g22/04-dependencias/herramientas/browser.mjs`<br>`docs/g22/05-cierre/herramientas/browser.mjs`<br>`docs/g22/05-cierre/herramientas/recorrido-lonas.mjs`<br>`docs/g22/05-cierre/herramientas/regresion-remeras.mjs`<br>`docs/g22/05-cierre/herramientas/regresiones.mjs`<br>`scripts/test-consultation-accordion-send.mjs`<br>`scripts/test-consultation-accordion.mjs`<br>`scripts/test-consultation-design-desktop.mjs`<br>`scripts/test-consultation-design.mjs`<br>`scripts/test-consultation-final-layout.mjs`<br>`scripts/test-consultation-selector-send.mjs`<br>`scripts/test-consultation-selector.mjs`<br>`scripts/test-consultation-send.mjs`<br>`scripts/test-consultation-visual.mjs` | Fuente compartida de Page/fixtures/servidor para múltiples pruebas. El cuerpo completo incluye flujo antiguo; no usar como gate integral. |
| `scripts/test-g20-public.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-guided-consultation.mjs` | M | Prueba de regresión vigente | Incluir en el próximo commit (I3) | Entrada manual / sin invocador de script detectado | Prueba pura actual, ejecutada con éxito en G22.5; no necesita CDP. |
| `scripts/test-r5-ux02.mjs` | M | Prueba experimental o histórica | Conservar localmente sin incluir (M2) | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-r51.mjs` | M | Prueba de regresión vigente | Conservar localmente sin incluir (M2) | Entrada manual / sin invocador de script detectado | Objetivo comercial vigente; runner directo conserva Revisar solicitud/selectores antiguos. Runner directo pendiente de adaptación; conservar este diff local en el cierre de los ocho casos. |
| `scripts/test-v11.mjs` | M | Prueba de regresión vigente | Incluir en el próximo commit (I3) | `docs/g22/02-remeras/herramientas/regresion-remeras.mjs`<br>`docs/g22/05-cierre/herramientas/regresion-remeras.mjs` | Vigente mediante regresion-remeras de G22.5; ejecución directa aún espera revisión retirada. |
| `scripts/test-v12.mjs` | M | Prueba de regresión vigente | Conservar localmente sin incluir (M2) | Entrada manual / sin invocador de script detectado | Objetivo comercial vigente; runner directo conserva Revisar solicitud/selectores antiguos. Runner directo pendiente de adaptación; conservar este diff local en el cierre de los ocho casos. |
| `scripts/test-v13.mjs` | M | Prueba de regresión vigente | Conservar localmente sin incluir (M2) | Entrada manual / sin invocador de script detectado | Objetivo comercial vigente; runner directo conserva Revisar solicitud/selectores antiguos. Runner directo pendiente de adaptación; conservar este diff local en el cierre de los ocho casos. |
| `scripts/test-consultation-accordion-send.mjs` | NV | Prueba experimental o histórica | Conservar localmente sin incluir (L2) | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-consultation-accordion.mjs` | NV | Prueba experimental o histórica | Conservar localmente sin incluir (L2) | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-consultation-design-desktop.mjs` | NV | Prueba experimental o histórica | Conservar localmente sin incluir (L2) | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-consultation-design.mjs` | NV | Prueba experimental o histórica | Conservar localmente sin incluir (L2) | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-consultation-final-layout.mjs` | NV | Prueba experimental o histórica | Conservar localmente sin incluir (L2) | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-consultation-selector-send.mjs` | NV | Prueba experimental o histórica | Conservar localmente sin incluir (L2) | Entrada manual / sin invocador de script detectado | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |
| `scripts/test-consultation-selector.mjs` | NV | Prueba de regresión vigente | Incluir en el próximo commit (I3) | Entrada manual / sin invocador de script detectado | Selector actual 0/1/2/5/10, archivo y teclado; soporte F04 leído como texto. |
| `scripts/test-consultation-send.mjs` | NV | Prueba de regresión vigente | Incluir en el próximo commit (I3) | `scripts/test-consultation-accordion-send.mjs`<br>`scripts/test-consultation-final-layout.mjs`<br>`scripts/test-consultation-selector-send.mjs` | Usar con el adaptador G22.5: activa la selección Tazas antes de editarla. |
| `scripts/test-consultation-visual.mjs` | NV | Prueba experimental o histórica | Conservar localmente sin incluir (L2) | `scripts/test-consultation-final-layout.mjs` | Respalda la etapa indicada por su nombre; no es requisito de CI. Revisar selectores/flujo antes de reutilizarla. |

### Scripts dentro de documentación y laboratorios

La clasificación cubre también JavaScript de prototipos y auxiliares de datos, no sólo ejecutables CLI. Estar en docs no convierte un programa automáticamente en prescindible.

| Ruta | Git | Clasificación | Próximo commit | Invocadores / consumidores internos | Motivo o límite |
|---|---|---|---|---|---|
| `docs/a02.2/comprobar.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02.2/datos.js` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | `docs/a02.2/index.html`<br>`docs/a02.7/index.html`<br>`docs/a02/index.html` | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02.2/mosaico.js` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | `docs/a02.2/index.html` | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02.2/servidor.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02.3/comprobar.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02.7/comparacion-datos.js` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | `docs/a02.7/index.html` | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02.7/comparacion.js` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | `docs/a02.7/index.html` | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02.7/comprobar.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02.7/servidor.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02.8/comprobar.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02.8/documentar.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02.8/preparar-imagenes.mjs` | V | Herramienta de desarrollo útil | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Convierte másteres de guías IA; ya versionado, conservar fuentes y registros. |
| `docs/a02/comprobar.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02/datos.js` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | `docs/a02.2/index.html`<br>`docs/a02.7/index.html`<br>`docs/a02/index.html` | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02/preview.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a02/prototipos.js` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | `docs/a02/index.html`<br>`docs/a03.1/index.html` | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a03.1/auditar.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a03.1/comprobar-prototipos.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a03.1/extraer-datos.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a03.1/interacciones-fichas.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a03.1/prototipos.js` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | `docs/a02/index.html`<br>`docs/a03.1/index.html` | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a03.1/servidor.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/a07/auditoria.mjs` | V | Prueba experimental o histórica | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Código de prototipo, comprobación o documentación de una etapa anterior; ya versionado, sin cambio pendiente. |
| `docs/prototipos/prototipo.js` | V | Herramienta de desarrollo útil | Ya versionado sin cambios; no agregar | `docs/prototipos/index.html` | Prototipo F02 conservado; ya versionado, fuera de la navegación pública. |
| `docs/prototipos/servir.mjs` | V | Herramienta de desarrollo útil | Ya versionado sin cambios; no agregar | Entrada manual / sin invocador de script detectado | Prototipo F02 conservado; ya versionado, fuera de la navegación pública. |
| `docs/g21/herramientas/browser-audit.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g21/herramientas/browser.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | `docs/g21/herramientas/browser-audit.mjs`<br>`docs/g21/herramientas/interacciones.mjs`<br>`docs/g21/herramientas/inventario.mjs`<br>`docs/g21/herramientas/lighthouse.mjs` | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g21/herramientas/datos.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | `docs/g21/herramientas/browser-audit.mjs` | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g21/herramientas/interacciones.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g21/herramientas/inventario.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g21/herramientas/lighthouse.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g21/herramientas/recorrido-real.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g21/herramientas/regresiones.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g21/herramientas/serve-export.mjs` | NV | Herramienta de desarrollo útil | Incluir en el próximo commit (I4) | `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/servidores.mjs` | Servidor loopback de out con gzip y /Chiks-web; lo requieren las regresiones conservadas de G22. |
| `docs/g21/herramientas/soporte-exportado.mjs` | NV | Herramienta de desarrollo útil | Excluir por ser temporal o generado (E2) | Entrada manual / sin invocador de script detectado | Copia generada del soporte F04; el adaptador la escribe antes de importar. No es necesario versionar la copia. |
| `docs/g21/herramientas/verificar-entrega.mjs` | NV | Posiblemente obsoleto, pendiente de revisión | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Verifica un snapshot local bajo os.tmpdir; no es reproducible en otro clon sin reconstruir ese baseline. |
| `docs/g22/01-mi-consulta/herramientas/browser.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | `docs/g22/01-mi-consulta/herramientas/layout.mjs`<br>`docs/g22/01-mi-consulta/herramientas/lighthouse.mjs`<br>`docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/control-pintura.mjs`<br>`docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/medir.mjs` | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/01-mi-consulta/herramientas/layout.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/01-mi-consulta/herramientas/lighthouse.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/01-mi-consulta/herramientas/regresiones.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/01-mi-consulta/herramientas/soporte-exportado.mjs` | NV | Herramienta de desarrollo útil | Excluir por ser temporal o generado (E2) | Entrada manual / sin invocador de script detectado | Copia generada del soporte F04; el adaptador la escribe antes de importar. No es necesario versionar la copia. |
| `docs/g22/01-mi-consulta/herramientas/verificar-entrega.mjs` | NV | Posiblemente obsoleto, pendiente de revisión | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Verifica un snapshot local bajo os.tmpdir; no es reproducible en otro clon sin reconstruir ese baseline. |
| `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/control-pintura.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/medir.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/regresiones.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/servidores.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/soporte-exportado.mjs` | NV | Herramienta de desarrollo útil | Excluir por ser temporal o generado (E2) | Entrada manual / sin invocador de script detectado | Copia generada del soporte F04; el adaptador la escribe antes de importar. No es necesario versionar la copia. |
| `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/verificar.mjs` | NV | Posiblemente obsoleto, pendiente de revisión | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Verifica un snapshot local bajo os.tmpdir; no es reproducible en otro clon sin reconstruir ese baseline. |
| `docs/g22/02-remeras/herramientas/aislamiento.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/02-remeras/herramientas/browser.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | `docs/g22/02-remeras/herramientas/aislamiento.mjs`<br>`docs/g22/02-remeras/herramientas/layout.mjs`<br>`docs/g22/02-remeras/herramientas/lighthouse.mjs` | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/02-remeras/herramientas/layout.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/02-remeras/herramientas/lighthouse.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/02-remeras/herramientas/regresion-remeras.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/02-remeras/herramientas/soporte-f04.mjs` | NV | Herramienta de desarrollo útil | Excluir por ser temporal o generado (E2) | Entrada manual / sin invocador de script detectado | Copia generada del soporte F04; el adaptador la escribe antes de importar. No es necesario versionar la copia. |
| `docs/g22/02-remeras/herramientas/verificar.mjs` | NV | Posiblemente obsoleto, pendiente de revisión | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Verifica un snapshot local bajo os.tmpdir; no es reproducible en otro clon sin reconstruir ese baseline. |
| `docs/g22/03-inicio/herramientas/browser.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | `docs/g22/03-inicio/herramientas/capturar.mjs`<br>`docs/g22/03-inicio/herramientas/controles.mjs`<br>`docs/g22/03-inicio/herramientas/lighthouse.mjs`<br>`docs/g22/03-inicio/herramientas/navegacion.mjs` | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/03-inicio/herramientas/capturar.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/03-inicio/herramientas/controles.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/03-inicio/herramientas/lighthouse.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/03-inicio/herramientas/navegacion.mjs` | NV | Herramienta de desarrollo útil | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Auxiliar de una auditoría anterior; se conserva localmente porque G22.5 ya aporta la variante actual necesaria. Algunos requieren Lighthouse o snapshots locales. |
| `docs/g22/03-inicio/herramientas/verificar.mjs` | NV | Posiblemente obsoleto, pendiente de revisión | Conservar localmente sin incluir (L3) | Entrada manual / sin invocador de script detectado | Verifica un snapshot local bajo os.tmpdir; no es reproducible en otro clon sin reconstruir ese baseline. |
| `docs/g22/04-dependencias/herramientas/browser.mjs` | NV | Herramienta de desarrollo útil | Incluir en el próximo commit (I5) | `docs/g22/04-dependencias/herramientas/smoke.mjs` | Verificación dirigida de la actualización de seguridad; usa soporte F04 y servidor exportado. |
| `docs/g22/04-dependencias/herramientas/smoke.mjs` | NV | Prueba de regresión vigente | Incluir en el próximo commit (I5) | Entrada manual / sin invocador de script detectado | Verificación dirigida de la actualización de seguridad; usa soporte F04 y servidor exportado. |
| `docs/g22/05-cierre/herramientas/browser-audit.mjs` | NV | Prueba de regresión vigente | Incluir en el próximo commit (I4) | Entrada manual / sin invocador de script detectado | Adaptador/comprobación usada en G22.5; requiere servidor exportado y Chrome aislado. |
| `docs/g22/05-cierre/herramientas/browser.mjs` | NV | Herramienta de desarrollo útil | Incluir en el próximo commit (I4) | `docs/g22/05-cierre/herramientas/browser-audit.mjs`<br>`docs/g22/05-cierre/herramientas/controles.mjs`<br>`docs/g22/05-cierre/herramientas/interacciones.mjs`<br>`docs/g22/05-cierre/herramientas/inventario.mjs`<br>`docs/g22/05-cierre/herramientas/medir.mjs`<br>`docs/g22/05-cierre/herramientas/navegacion.mjs` | Adapta el soporte F04 a la exportación; no usa perfiles personales. |
| `docs/g22/05-cierre/herramientas/controles.mjs` | NV | Prueba de regresión vigente | Incluir en el próximo commit (I4) | Entrada manual / sin invocador de script detectado | Adaptador/comprobación usada en G22.5; requiere servidor exportado y Chrome aislado. |
| `docs/g22/05-cierre/herramientas/datos.mjs` | NV | Herramienta de desarrollo útil | Incluir en el próximo commit (I4) | `docs/g22/05-cierre/herramientas/browser-audit.mjs` | Carga/transpila datos reales del catálogo; genera datos-comerciales. |
| `docs/g22/05-cierre/herramientas/interacciones.mjs` | NV | Prueba de regresión vigente | Incluir en el próximo commit (I4) | Entrada manual / sin invocador de script detectado | Adaptador/comprobación usada en G22.5; requiere servidor exportado y Chrome aislado. |
| `docs/g22/05-cierre/herramientas/inventario.mjs` | NV | Herramienta de desarrollo útil | Incluir en el próximo commit (I4) | Entrada manual / sin invocador de script detectado | Inspecciona out y crea inventario-paginas; crear evidencias antes de usarla. |
| `docs/g22/05-cierre/herramientas/medir.mjs` | NV | Herramienta de desarrollo útil | Incluir en el próximo commit (I4) | Entrada manual / sin invocador de script detectado | Lighthouse opcional externo, secuencial y CDP; no es dependencia de compilación. |
| `docs/g22/05-cierre/herramientas/navegacion.mjs` | NV | Prueba de regresión vigente | Incluir en el próximo commit (I4) | Entrada manual / sin invocador de script detectado | Adaptador/comprobación usada en G22.5; requiere servidor exportado y Chrome aislado. |
| `docs/g22/05-cierre/herramientas/recorrido-lonas.mjs` | NV | Prueba de regresión vigente | Incluir en el próximo commit (I4) | Entrada manual / sin invocador de script detectado | Adaptador/comprobación usada en G22.5; requiere servidor exportado y Chrome aislado. |
| `docs/g22/05-cierre/herramientas/regresion-remeras.mjs` | NV | Prueba de regresión vigente | Incluir en el próximo commit (I4) | Entrada manual / sin invocador de script detectado | Adaptador/comprobación usada en G22.5; requiere servidor exportado y Chrome aislado. |
| `docs/g22/05-cierre/herramientas/regresiones.mjs` | NV | Prueba de regresión vigente | Incluir en el próximo commit (I4) | Entrada manual / sin invocador de script detectado | Adaptador/comprobación usada en G22.5; requiere servidor exportado y Chrome aislado. |
| `docs/g22/05-cierre/herramientas/soporte-exportado.mjs` | NV | Herramienta de desarrollo útil | Excluir por ser temporal o generado (E2) | Entrada manual / sin invocador de script detectado | Copia generada del soporte F04; el adaptador la escribe antes de importar. No es necesario versionar la copia. |
| `docs/g22/05-cierre/herramientas/soporte-f04.mjs` | NV | Herramienta de desarrollo útil | Excluir por ser temporal o generado (E2) | Entrada manual / sin invocador de script detectado | Copia generada del soporte F04; el adaptador la escribe antes de importar. No es necesario versionar la copia. |

### Cómo repetir las pruebas conservadas tras clonar

Propuesta informativa, **no ejecutada durante esta revisión**:

- Pruebas puras: node scripts/test-guided-consultation.mjs y node scripts/test-consultation-request.mjs.
- Compilar con GITHUB_ACTIONS=true y GITHUB_REPOSITORY=F3l1P3-F4/Chiks-web para probar el prefijo /Chiks-web. npm run build ejecutará el postbuild local.
- Servir out con node docs/g21/herramientas/serve-export.mjs en 127.0.0.1:3111. Usar un Chrome de pruebas separado, nunca el perfil personal. Configurar F04_SITE_URL=http://127.0.0.1:3111 y F04_CDP_URL con su puerto CDP.
- Regresiones actuales: node docs/g22/05-cierre/herramientas/regresiones.mjs --production --case=selector; luego el mismo sin --case para datos/imagen/envío. Ejecutarlas secuencialmente.
- Remeras: node docs/g22/05-cierre/herramientas/regresion-remeras.mjs --production. Lonas: node docs/g22/05-cierre/herramientas/recorrido-lonas.mjs --production --solo-lonas.
- El inventario/barrido necesita crear primero docs/g22/05-cierre/evidencias y ejecutar herramientas/inventario.mjs antes de browser-audit.mjs; datos.mjs se carga como dependencia del barrido. Las carpetas vacías no se conservan por sí solas en Git.
- Lighthouse es opcional y externo a las dependencias: herramientas/medir.mjs requiere G21_LIGHTHOUSE_ROOT y CDP 9403. No agregar Lighthouse a package.json para guardar este estado. Los informes completos se regeneran como salidas; no son necesarios para compilar la web.

No se ejecutaron estas pruebas otra vez ni se afirma una validación nueva de todos los runners en esta tarea. Las comprobaciones funcionales anteriores corresponden a G22.5 y sus archivos permanecen sin cambios.

## 4. Documentación y resultados: selección deliberada

- **Incluir** el informe de seguridad G22.4 con todos sus enlaces locales necesarios (plan mínimo, auditorías, árbol, registros y herramientas), y la documentación pequeña de retirada del teléfono con su prueba enlazada. No se quitan logs vacíos que esos README utilizan como evidencia.
- **Incluir** seis resúmenes G22.5: metricas-resumen.json, regresiones-resumen.json, seo.json, verificacion-final.json, eslint-resumen.json y mediciones.json. Incluyen cifras/configuración y pruebas sintéticas, sin imágenes ni videos. Las rutas report de cada medición identifican salidas locales regenerables de Lighthouse; **los HTML/JSON por ejecución no se incluyen en esta propuesta**.
- **Incluir** auditoria-archivos.md y este manifiesto. Este documento contextualiza la selección y su evidencia ligera.
- **Conservar localmente** paquetes históricos completos de A11/F03/F04, G21 y G22.1–3, sin partirlos por borrado. No se agregan capturas masivas, perfiles, logs redundantes o copias de soporte.
- **Cierre de G22.5:** conservar el README integral y anexos localmente en este respaldo. No se stagea ese README suelto prometiendo anexos excluidos; compartir el paquete completo sería otra tarea opcional.

**Enlaces de los README propuestos:** se comprobó que todos sus destinos locales existen y que están seleccionados o ya versionados. No se incorpora un README con nuevos enlaces Markdown rotos.

El informe previo docs/f04/INFORME.md queda pendiente por estas referencias locales ausentes (no se modificaron ni se recrearon):

- `docs/f04/exportacion.json`
- `docs/f04/pruebas-modelo.json`
- `docs/f04/pruebas-navegador.json`
- `docs/f04/pruebas-produccion.json`
- `docs/f04/capturas/produccion-remeras-personalizadas-1440.png`
- `docs/f04/capturas/produccion-remeras-personalizadas-390.png`
- `docs/f04/capturas/produccion-lonas-390.png`
- `docs/f04/capturas/produccion-mi-consulta-revision-390.png`
- `docs/f04/capturas/demo-remeras-revision-390.png`
- `docs/f04/capturas/demo-lonas-revision-1440.png`
- `docs/f04/proteccion-proyecto.json`

## 5. Cierre de los ocho casos revisados

**Decisión definitiva recomendada: conservar los ocho cambios localmente, sin incluirlos en este commit.** Se mantienen las 71 rutas originales. No hay una decisión técnica pendiente que necesite tu aprobación para cerrar la selección; compartir pautas internas o subir paquetes históricos completos sería una ampliación opcional en otra tarea.

| Ruta exacta | Función y motivo por el que quedó pendiente | Referencias activas comprobadas | Decisión y justificación | ¿Necesita intervención ahora? |
|---|---|---|---|---|
| `AGENTS.md` | Instrucciones para agentes. El cambio añade nueve líneas de pautas locales O02; se dudaba si compartirlas como política del equipo | `CLAUDE.md:1` contiene @AGENTS.md. Comprobadores históricos A02.2/A02.3 y extraer-datos A03.1 registran su presencia/hash. No hay dependencia de aplicación, npm o Pages de las nueve líneas nuevas; el archivo anterior ya está en HEAD | **Conservar localmente sin incluir el diff.** No se borra AGENTS ni se retira el bloque Next. No es necesario mezclar las pautas locales con el respaldo funcional | **No.** Sólo haría falta otra decisión si se quisiera compartir también esa política |
| `scripts/test-a111.mjs` | Prueba A11.1 de WhatsApp y retirada del teléfono. Cambios de fixture, validaciones y salida parametrizable; aún pulsa Revisar solicitud (líneas 54, 76 y 80) | Lee test-f04-integration. Mencionado por documentación A11/G20, incluida simplificacion/README seleccionada como registro histórico. Sin invocador ejecutable en app, CI o suite seleccionada | **Conservar localmente sin incluir el diff.** El runner directo no representa el envío actual. El envío vigente se prueba con test-consultation-send y su adaptador G22.5; no se afirma que este runner antiguo pase hoy | **No.** Adaptarlo sería una tarea posterior de código |
| `scripts/test-r5-ux02.mjs` | Regresión de la presentación anterior de consulta/preferencias. Quedó pendiente porque conserva revisión intermedia y selectores previos | Lee soporte F04; citado por docs/r5-ux02/README. No lo llama el build, CI ni los adaptadores conservados | **Conservar localmente sin incluir el diff.** El selector/envío actual tiene sus pruebas seleccionadas. El código de negocio R5-UX02 no se modifica ni se pierde | **No** |
| `scripts/test-r51.mjs` | Regresión funcional de distribución de talles y medidas/asesoramiento. Sus casos siguen siendo útiles, pero el runner espera Revisar solicitud (línea 105) y DOM anterior | Lee soporte F04; citado por docs/r5.1, r5-ux02 y v13. No se encontró llamada ejecutable desde la selección ni CI | **Conservar localmente sin incluir el diff.** Mantener para adaptar sus escenarios en otra tarea; no presentarlo como gate integral del flujo nuevo ni eliminar la prueba | **No** |
| `scripts/test-v12.mjs` | Regresión de Lonas con varias configuraciones. La modificación sólo evita rellenar el teléfono, pero sigue esperando la revisión retirada (línea 47) | Lee soporte F04; citado por docs/v12 y r5-ux02. El recorrido actual conservado de Lonas usa recorrido-lonas.mjs y soporte F04, no este archivo | **Conservar localmente sin incluir el diff.** La selección mantiene la prueba actual de medidas/guardado/edición y las pruebas del modelo/mensaje. Conservar este runner para mantenimiento posterior | **No** |
| `scripts/test-v13.mjs` | Regresión de las 21 fichas generales; además de quitar teléfono, conserva una revisión intermedia (línea 73) y expectativa de múltiples li de selección | Lee catálogo/soporte F04. Citado por docs/v13; no lo invocan app, CI ni las pruebas seleccionadas | **Conservar localmente sin incluir el diff.** No es dependencia de las fichas ni de la compilación. Sus casos siguen disponibles como archivo versionado, sin afirmar equivalencia completa con las pruebas actuales | **No** |
| `docs/f04/INFORME.md` | Informe histórico, explícitamente reemplazado por f04-final. Incluye referencias locales ausentes y datos de una fase anterior; no debe presentarse como cierre actual | Sin importador/lector ejecutable en app, scripts o CI. docs/f04-final/INFORME.md lo enlaza como antecedente; ese enlace histórico ya estaba en HEAD antes de esta selección | **Conservar localmente sin incluir.** No incorporar ahora un informe incompleto ni modificarlo fuera de alcance. El enlace histórico previo seguirá pendiente de resolver en una tarea documental, sin efecto en la web | **No** |
| `docs/g22/05-cierre/README.md` | Informe completo de cierre G22.5 con referencias a anexos brutos y su serie de Lighthouse. Se dudaba cómo publicar el paquete completo sin agrandar este respaldo | No se encontró lector ejecutable ni llamada desde app, pruebas o despliegue. Los adaptadores no necesitan el README. Resúmenes y herramientas actuales sí están en las 71 rutas | **Conservar localmente sin incluir.** Mantener completo el informe original; no stagearlo suelto anunciando anexos locales excluidos. El commit conserva la evidencia ligera y las herramientas reproducibles | **No.** Publicar además el paquete integral sería opcional |

“Conservar localmente” cierra estos casos para **este commit**, no descarta su contenido ni autoriza una limpieza. Los seis archivos modificados ya versionados permanecen en el repositorio con su contenido de HEAD; sus cambios locales no se borran. Los dos informes nuevos permanecen intactos en disco. Los códigos M1–M4 se mantienen abajo sólo como trazabilidad del motivo original, ya resuelto.

## 6. Revisión de credenciales, privacidad y peso

- Se buscaron indicadores fuertes de claves privadas, tokens GitHub, claves de proveedores y credenciales en URL en **536 archivos de texto pendientes**, sin imprimir posibles valores sensibles. **Cero coincidencias** de esos patrones; cero nombres pendientes .env/credenciales/llaves.
- La revisión de correos en la selección detectó el ejemplo de interfaz nombre@dominio.com, en ayuda/validación; no es un dato de cliente ni un canal comercial confirmado. Las pruebas utilizan identidades sintéticas y dominios example.test. El número comercial 5491163372060 es un dato público autorizado, no una credencial.
- No se proponen fotos de usuarios, perfiles de navegador, imágenes adjuntas reales, archivos .env, cachés, compilaciones ni volcados completos de navegador/Lighthouse. Los datos de prueba no implican un envío real por WhatsApp.
- No se encontró información de clientes reales en el contenido propuesto revisado. Esto es una revisión local basada en patrones y contexto, **no una garantía universal contra secretos desconocidos o datos dentro de archivos excluidos**.
- Ningún archivo propuesto existente supera 1 MiB. El conjunto grande de salidas generadas queda fuera (ver tabla inicial); permanecerá intacto en disco.
- .gitignore ya excluye `node_modules/`, `.next/`, `out/`, `next-env.d.ts`, `tsconfig.tsbuildinfo` y .env*. No se usará git add -f. Estos destinos ignorados no forman parte de las 640 rutas pendientes enumeradas y no se volvieron a recorrer en esta tarea.

## 7. Manifiesto exhaustivo: rutas exactas y motivo por archivo

### Leyenda de motivos

| Código | Motivo de la decisión |
|---|---|
| I1 | Código funcional vigente: Mi consulta, adjunto A, selector, datos sin teléfono, envío directo y correcciones G22 de carga/Header/áreas táctiles. Se necesita el conjunto completo, incluidos CSS y auxiliares nuevos. |
| I2 | Lock de G22.4: cuatro entradas transitivas corregidas. package.json no cambió; no hay nueva dependencia directa ni migración de Next/React/Tailwind. |
| I3 | Pruebas y soporte usados por la regresión actual. Los runners que requieren adaptador se indican en el apartado de scripts; no se promete que el cuerpo histórico completo pase sin adaptación. |
| I4 | Auxiliares actuales de G22.5 y servidor exportado de G21: permiten repetir regresiones sin incorporar todos los informes históricos. |
| I5 | Informe pequeño de seguridad G22.4 o retirada del teléfono A11 y archivos locales enlazados por esos README. Cierre documental completo sin capturas pesadas. |
| I6 | Resúmenes ligeros de G22.5: métricas, regresiones, SEO, verificación y lint. Datos sintéticos o técnicos; conservan evidencia de cierre sin los 15 HTML/JSON completos de Lighthouse. |
| I7 | Auditoría de archivos y este manifiesto; documentan alcance, exclusiones y decisiones para el próximo respaldo. |
| L1 | Informe histórico/complementario o documentación previa; conservar localmente, sin incorporarlo al respaldo funcional mínimo. No se considera basura ni se elimina. |
| L2 | Prueba experimental/de una presentación anterior o wrapper redundante para la selección actual; conservar localmente. No es entrada de CI ni dependencia de los adaptadores conservados. |
| L3 | Auxiliar de una auditoría previa; la selección incorpora las herramientas actuales necesarias. Mantener local por trazabilidad, sin duplicar todo el laboratorio. |
| E1 | Salida generada de navegador/Lighthouse, captura, multimedia o serie preliminar/descartada. Fuera de este commit por peso/alcance; conservarla localmente como evidencia. |
| E2 | Copia de soporte generada por un adaptador antes de importar. No es una fuente indispensable en un clon; no se borra la copia actual. |
| E3 | Registro o resultado generado: build/lint, estado Git, inventario/medición JSON/CSV, patch o salida HTML. No requerido por la aplicación ni por los README seleccionados; conservar localmente, sin stage. |
| M1 | Cierre: conservar localmente el diff de AGENTS. Política de agentes, con archivo ya en HEAD; no es requisito de compilación/publicación. |
| M2 | Cierre: conservar localmente el diff del runner anterior. Función de prueba útil, pero ejecución directa desactualizada y no requerida por la selección; adaptar en otra tarea. |
| M3 | Cierre: conservar localmente el informe F04 histórico con referencias ausentes; no publicar como informe completo actual. |
| M4 | Cierre: conservar localmente el README integral G22.5. Se seleccionan sus herramientas/resúmenes ligeros, no el paquete completo de anexos. |

Los tamaños son bytes del archivo actual; el propio manifiesto figura como nuevo. Se incluyen **todas** las rutas modificadas/no versionadas, una sola vez cada una, además de este documento.

### Incluir en el próximo commit — 71 archivos

| Ruta exacta | Git | Bytes | Motivo |
|---|---|---:|---|
| `docs/a11/simplificacion/pruebas.json` | NV | 2.932 | I5 |
| `docs/a11/simplificacion/README.md` | NV | 2.363 | I5 |
| `docs/g21/herramientas/serve-export.mjs` | NV | 1.934 | I4 |
| `docs/g22/04-dependencias/arbol-antes.json` | NV | 7.184 | I5 |
| `docs/g22/04-dependencias/arbol-despues.json` | NV | 152.153 | I5 |
| `docs/g22/04-dependencias/audit-antes.json` | NV | 4.696 | I5 |
| `docs/g22/04-dependencias/audit-despues.json` | NV | 386 | I5 |
| `docs/g22/04-dependencias/audit-produccion-antes.json` | NV | 386 | I5 |
| `docs/g22/04-dependencias/audit-produccion-despues.json` | NV | 386 | I5 |
| `docs/g22/04-dependencias/compilacion.txt` | NV | 1.815 | I5 |
| `docs/g22/04-dependencias/eslint.txt` | NV | 0 | I5 |
| `docs/g22/04-dependencias/herramientas/browser.mjs` | NV | 1.108 | I5 |
| `docs/g22/04-dependencias/herramientas/smoke.mjs` | NV | 6.805 | I5 |
| `docs/g22/04-dependencias/navegador.json` | NV | 4.615 | I5 |
| `docs/g22/04-dependencias/npm-ci.txt` | NV | 167 | I5 |
| `docs/g22/04-dependencias/plan-lock.json` | NV | 1.478 | I5 |
| `docs/g22/04-dependencias/plan-minimo.json` | NV | 901 | I5 |
| `docs/g22/04-dependencias/preservacion.json` | NV | 659 | I5 |
| `docs/g22/04-dependencias/README.md` | NV | 10.132 | I5 |
| `docs/g22/04-dependencias/registro-cross-spawn.json` | NV | 740 | I5 |
| `docs/g22/04-dependencias/registro-minimatch.json` | NV | 954 | I5 |
| `docs/g22/04-dependencias/registro-semver-6.json` | NV | 984 | I5 |
| `docs/g22/04-dependencias/registro-semver-7.json` | NV | 1.028 | I5 |
| `docs/g22/04-dependencias/regresion-f04.txt` | NV | 1.948 | I5 |
| `docs/g22/04-dependencias/regresion-mensaje.txt` | NV | 136 | I5 |
| `docs/g22/04-dependencias/typescript.txt` | NV | 0 | I5 |
| `docs/g22/05-cierre/eslint-resumen.json` | NV | 2.746 | I6 |
| `docs/g22/05-cierre/herramientas/browser-audit.mjs` | NV | 8.667 | I4 |
| `docs/g22/05-cierre/herramientas/browser.mjs` | NV | 1.130 | I4 |
| `docs/g22/05-cierre/herramientas/controles.mjs` | NV | 1.983 | I4 |
| `docs/g22/05-cierre/herramientas/datos.mjs` | NV | 1.889 | I4 |
| `docs/g22/05-cierre/herramientas/interacciones.mjs` | NV | 3.674 | I4 |
| `docs/g22/05-cierre/herramientas/inventario.mjs` | NV | 5.133 | I4 |
| `docs/g22/05-cierre/herramientas/medir.mjs` | NV | 3.372 | I4 |
| `docs/g22/05-cierre/herramientas/navegacion.mjs` | NV | 8.729 | I4 |
| `docs/g22/05-cierre/herramientas/recorrido-lonas.mjs` | NV | 2.356 | I4 |
| `docs/g22/05-cierre/herramientas/regresion-remeras.mjs` | NV | 2.595 | I4 |
| `docs/g22/05-cierre/herramientas/regresiones.mjs` | NV | 1.759 | I4 |
| `docs/g22/05-cierre/mediciones.json` | NV | 47.428 | I6 |
| `docs/g22/05-cierre/metricas-resumen.json` | NV | 3.666 | I6 |
| `docs/g22/05-cierre/regresiones-resumen.json` | NV | 18.786 | I6 |
| `docs/g22/05-cierre/seo.json` | NV | 7.897 | I6 |
| `docs/g22/05-cierre/verificacion-final.json` | NV | 726 | I6 |
| `docs/g23/01-prepublicacion/auditoria-archivos.md` | NV | 26.800 | I7 |
| `docs/g23/01-prepublicacion/manifiesto-commit.md` | NV-nuevo | nuevo | I7 |
| `package-lock.json` | M | 237.608 | I2 |
| `scripts/test-consultation-request.mjs` | M | 5.653 | I3 |
| `scripts/test-consultation-selector.mjs` | NV | 12.411 | I3 |
| `scripts/test-consultation-send.mjs` | NV | 11.176 | I3 |
| `scripts/test-f04-integration.mjs` | M | 29.439 | I3 |
| `scripts/test-guided-consultation.mjs` | M | 17.924 | I3 |
| `scripts/test-v11.mjs` | M | 9.063 | I3 |
| `src/app/mi-consulta/Consulta.module.css` | NV | 14.943 | I1 |
| `src/app/mi-consulta/page.tsx` | M | 1.577 | I1 |
| `src/components/ConsultationCustomerDetails.tsx` | M | 4.800 | I1 |
| `src/components/ConsultationDemonstrationRequest.tsx` | NV | 9.345 | I1 |
| `src/components/ConsultationDesignAttachment.module.css` | NV | 2.092 | I1 |
| `src/components/ConsultationDesignAttachment.tsx` | NV | 8.728 | I1 |
| `src/components/ConsultationDesignUpload.tsx` | NV | 3.187 | I1 |
| `src/components/ConsultationProductSelector.module.css` | NV | 1.644 | I1 |
| `src/components/ConsultationProductSelector.tsx` | NV | 2.826 | I1 |
| `src/components/ConsultationRequest.tsx` | M | 8.199 | I1 |
| `src/components/ConsultationReview.tsx` | M | 11.152 | I1 |
| `src/components/ConsultationSelection.module.css` | NV | 1.511 | I1 |
| `src/components/ConsultationSelection.tsx` | NV | 1.590 | I1 |
| `src/components/Header.tsx` | M | 5.073 | I1 |
| `src/components/RemerasGuidedWorkspace.module.css` | M | 474 | I1 |
| `src/components/SolutionCard.module.css` | M | 5.491 | I1 |
| `src/lib/consultationImageClipboard.ts` | NV | 1.448 | I1 |
| `src/lib/consultationMessage.ts` | M | 2.751 | I1 |
| `src/lib/customerDetails.ts` | M | 1.185 | I1 |

### Conservar localmente sin incluir — 65 archivos

| Ruta exacta | Git | Bytes | Motivo |
|---|---|---:|---|
| `AGENTS.md` | M | 1.273 | M1 |
| `docs/a11/acordeon-selecciones/README.md` | NV | 6.253 | L1 |
| `docs/a11/ajuste-envio/README.md` | NV | 6.497 | L1 |
| `docs/a11/consolidacion-opcion-a/README.md` | NV | 7.135 | L1 |
| `docs/a11/maqueta-final/README.md` | NV | 9.815 | L1 |
| `docs/a11/pruebas-ab/README.md` | NV | 13.809 | L1 |
| `docs/a11/rediseño-visual/README.md` | NV | 9.167 | L1 |
| `docs/a11/selector-productos/README.md` | NV | 8.286 | L1 |
| `docs/f04/ARQUITECTURA.md` | NV | 2.457 | L1 |
| `docs/f04/INFORME.md` | NV | 18.944 | M3 |
| `docs/g21/accesibilidad.md` | NV | 5.889 | L1 |
| `docs/g21/funcionalidad.md` | NV | 8.274 | L1 |
| `docs/g21/herramientas/browser-audit.mjs` | NV | 10.032 | L3 |
| `docs/g21/herramientas/browser.mjs` | NV | 881 | L3 |
| `docs/g21/herramientas/datos.mjs` | NV | 1.879 | L3 |
| `docs/g21/herramientas/interacciones.mjs` | NV | 3.711 | L3 |
| `docs/g21/herramientas/inventario.mjs` | NV | 5.123 | L3 |
| `docs/g21/herramientas/lighthouse.mjs` | NV | 4.359 | L3 |
| `docs/g21/herramientas/recorrido-real.mjs` | NV | 2.304 | L3 |
| `docs/g21/herramientas/regresiones.mjs` | NV | 1.673 | L3 |
| `docs/g21/herramientas/verificar-entrega.mjs` | NV | 2.643 | L3 |
| `docs/g21/plan-correcciones.md` | NV | 10.516 | L1 |
| `docs/g21/README.md` | NV | 8.061 | L1 |
| `docs/g21/rendimiento.md` | NV | 8.765 | L1 |
| `docs/g21/seguridad.md` | NV | 6.526 | L1 |
| `docs/g21/seo.md` | NV | 11.559 | L1 |
| `docs/g22/01-mi-consulta/herramientas/browser.mjs` | NV | 1.107 | L3 |
| `docs/g22/01-mi-consulta/herramientas/layout.mjs` | NV | 5.291 | L3 |
| `docs/g22/01-mi-consulta/herramientas/lighthouse.mjs` | NV | 2.950 | L3 |
| `docs/g22/01-mi-consulta/herramientas/regresiones.mjs` | NV | 1.722 | L3 |
| `docs/g22/01-mi-consulta/herramientas/verificar-entrega.mjs` | NV | 2.944 | L3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento.md` | NV | 11.753 | L1 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/control-pintura.mjs` | NV | 2.128 | L3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/medir.mjs` | NV | 3.752 | L3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/regresiones.mjs` | NV | 1.770 | L3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/servidores.mjs` | NV | 728 | L3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/verificar.mjs` | NV | 2.254 | L3 |
| `docs/g22/01-mi-consulta/README.md` | NV | 13.300 | L1 |
| `docs/g22/02-remeras/herramientas/aislamiento.mjs` | NV | 2.393 | L3 |
| `docs/g22/02-remeras/herramientas/browser.mjs` | NV | 1.103 | L3 |
| `docs/g22/02-remeras/herramientas/layout.mjs` | NV | 5.257 | L3 |
| `docs/g22/02-remeras/herramientas/lighthouse.mjs` | NV | 3.129 | L3 |
| `docs/g22/02-remeras/herramientas/regresion-remeras.mjs` | NV | 2.597 | L3 |
| `docs/g22/02-remeras/herramientas/verificar.mjs` | NV | 3.570 | L3 |
| `docs/g22/02-remeras/README.md` | NV | 13.010 | L1 |
| `docs/g22/03-inicio/herramientas/browser.mjs` | NV | 1.102 | L3 |
| `docs/g22/03-inicio/herramientas/capturar.mjs` | NV | 2.721 | L3 |
| `docs/g22/03-inicio/herramientas/controles.mjs` | NV | 1.751 | L3 |
| `docs/g22/03-inicio/herramientas/lighthouse.mjs` | NV | 3.027 | L3 |
| `docs/g22/03-inicio/herramientas/navegacion.mjs` | NV | 8.729 | L3 |
| `docs/g22/03-inicio/herramientas/verificar.mjs` | NV | 3.486 | L3 |
| `docs/g22/03-inicio/README.md` | NV | 9.548 | L1 |
| `docs/g22/05-cierre/README.md` | NV | 22.838 | M4 |
| `scripts/test-a111.mjs` | M | 10.637 | M2 |
| `scripts/test-consultation-accordion-send.mjs` | NV | 1.370 | L2 |
| `scripts/test-consultation-accordion.mjs` | NV | 11.679 | L2 |
| `scripts/test-consultation-design-desktop.mjs` | NV | 11.053 | L2 |
| `scripts/test-consultation-design.mjs` | NV | 13.124 | L2 |
| `scripts/test-consultation-final-layout.mjs` | NV | 5.772 | L2 |
| `scripts/test-consultation-selector-send.mjs` | NV | 1.445 | L2 |
| `scripts/test-consultation-visual.mjs` | NV | 9.157 | L2 |
| `scripts/test-r5-ux02.mjs` | M | 18.242 | M2 |
| `scripts/test-r51.mjs` | M | 12.721 | M2 |
| `scripts/test-v12.mjs` | M | 10.379 | M2 |
| `scripts/test-v13.mjs` | M | 11.317 | M2 |

### Excluir por ser temporal o generado — 504 archivos

| Ruta exacta | Git | Bytes | Motivo |
|---|---|---:|---|
| `docs/a01.2/capturas/12b-transicion-1440.png` | NV | 1.079.480 | E1 |
| `docs/a03-a05/a03-a05.4/compilacion.txt` | NV | 1.588 | E3 |
| `docs/a03-a05/a03-a05.5/compilacion.txt` | NV | 1.589 | E3 |
| `docs/a03-a05/a03-a05.5/git-final.txt` | NV | 1.357 | E3 |
| `docs/a03-a05/a03-a05.5/git-inicial.txt` | NV | 1.326 | E3 |
| `docs/a06/a06.1-compilacion.txt` | NV | 1.587 | E3 |
| `docs/a06/git-final.txt` | NV | 1.676 | E3 |
| `docs/a06/git-inicial.txt` | NV | 1.371 | E3 |
| `docs/a07/a07.2/compilacion.txt` | NV | 1.817 | E3 |
| `docs/a07/a07.2/git-final.txt` | NV | 1.995 | E3 |
| `docs/a07/git-final.txt` | NV | 1.690 | E3 |
| `docs/a07/git-inicial.txt` | NV | 1.690 | E3 |
| `docs/a11/acordeon-selecciones/capturas/acordeon-1440.png` | NV | 593.184 | E1 |
| `docs/a11/acordeon-selecciones/capturas/acordeon-390.png` | NV | 397.671 | E1 |
| `docs/a11/acordeon-selecciones/envio/pruebas-produccion.json` | NV | 1.062 | E3 |
| `docs/a11/acordeon-selecciones/preservacion.json` | NV | 52 | E3 |
| `docs/a11/acordeon-selecciones/pruebas-desarrollo.json` | NV | 1.285 | E3 |
| `docs/a11/acordeon-selecciones/pruebas-produccion.json` | NV | 1.284 | E3 |
| `docs/a11/ajuste-envio/capturas/envio-1440.png` | NV | 691.245 | E1 |
| `docs/a11/ajuste-envio/capturas/envio-390.png` | NV | 497.107 | E1 |
| `docs/a11/ajuste-envio/pruebas-desarrollo.json` | NV | 1.150 | E3 |
| `docs/a11/ajuste-envio/pruebas-produccion.json` | NV | 1.149 | E3 |
| `docs/a11/consolidacion-opcion-a/capturas/imagen-1440.png` | NV | 1.115.190 | E1 |
| `docs/a11/consolidacion-opcion-a/capturas/imagen-390.png` | NV | 548.629 | E1 |
| `docs/a11/consolidacion-opcion-a/desktop/capturas/prueba-a-windows-1440.png` | NV | 1.116.279 | E1 |
| `docs/a11/consolidacion-opcion-a/desktop/pruebas.json` | NV | 898 | E3 |
| `docs/a11/consolidacion-opcion-a/pruebas-desarrollo.json` | NV | 1.291 | E3 |
| `docs/a11/consolidacion-opcion-a/pruebas-produccion.json` | NV | 1.290 | E3 |
| `docs/a11/maqueta-final/capturas/envio-1440.png` | NV | 617.533 | E1 |
| `docs/a11/maqueta-final/capturas/envio-390.png` | NV | 426.240 | E1 |
| `docs/a11/maqueta-final/preservacion.json` | NV | 310 | E3 |
| `docs/a11/maqueta-final/pruebas-desarrollo.json` | NV | 33.125 | E3 |
| `docs/a11/maqueta-final/pruebas-produccion.json` | NV | 33.126 | E3 |
| `docs/a11/maqueta-final/referencia.png` | NV | 1.532.098 | E1 |
| `docs/a11/pruebas-ab/capturas/prueba-a-1440.png` | NV | 1.032.166 | E1 |
| `docs/a11/pruebas-ab/capturas/prueba-a-390.png` | NV | 513.416 | E1 |
| `docs/a11/pruebas-ab/capturas/prueba-b-1440.png` | NV | 1.077.161 | E1 |
| `docs/a11/pruebas-ab/capturas/prueba-b-390.png` | NV | 513.202 | E1 |
| `docs/a11/pruebas-ab/desktop/capturas/prueba-a-windows-1440.png` | NV | 1.145.273 | E1 |
| `docs/a11/pruebas-ab/desktop/exportacion/pruebas-produccion.json` | NV | 275 | E3 |
| `docs/a11/pruebas-ab/desktop/mobile-regresion/pruebas-desarrollo.json` | NV | 1.098 | E3 |
| `docs/a11/pruebas-ab/desktop/pruebas.json` | NV | 879 | E3 |
| `docs/a11/pruebas-ab/pruebas-desarrollo.json` | NV | 1.478 | E3 |
| `docs/a11/pruebas-ab/pruebas-produccion.json` | NV | 275 | E3 |
| `docs/a11/pruebas-ab/regresion/pruebas.json` | NV | 2.932 | E3 |
| `docs/a11/rediseño-visual/antes/capturas/consulta-1440.png` | NV | 1.106.771 | E1 |
| `docs/a11/rediseño-visual/antes/capturas/consulta-390.png` | NV | 557.236 | E1 |
| `docs/a11/rediseño-visual/antes/visual-desarrollo.json` | NV | 1.335 | E3 |
| `docs/a11/rediseño-visual/despues/capturas/consulta-1440.png` | NV | 906.954 | E1 |
| `docs/a11/rediseño-visual/despues/capturas/consulta-390.png` | NV | 610.738 | E1 |
| `docs/a11/rediseño-visual/despues/capturas/consulta-vacia-390.png` | NV | 263.497 | E1 |
| `docs/a11/rediseño-visual/despues/visual-desarrollo.json` | NV | 43.695 | E3 |
| `docs/a11/rediseño-visual/despues/visual-produccion.json` | NV | 43.711 | E3 |
| `docs/a11/rediseño-visual/regresion/desktop/pruebas.json` | NV | 854 | E3 |
| `docs/a11/rediseño-visual/regresion/mobile/pruebas-desarrollo.json` | NV | 1.080 | E3 |
| `docs/a11/selector-productos/capturas/selector-1440.png` | NV | 579.075 | E1 |
| `docs/a11/selector-productos/capturas/selector-390.png` | NV | 409.629 | E1 |
| `docs/a11/selector-productos/envio/pruebas-produccion.json` | NV | 1.062 | E3 |
| `docs/a11/selector-productos/preservacion.json` | NV | 83 | E3 |
| `docs/a11/selector-productos/pruebas-desarrollo.json` | NV | 4.261 | E3 |
| `docs/a11/selector-productos/pruebas-produccion.json` | NV | 4.260 | E3 |
| `docs/f04-final/capturas/desarrollo-conflicto-390.png` | NV | 708.674 | E1 |
| `docs/f04-final/capturas/desarrollo-lonas-1440.png` | NV | 1.132.402 | E1 |
| `docs/f04-final/capturas/desarrollo-lonas-390.png` | NV | 490.975 | E1 |
| `docs/f04-final/capturas/desarrollo-mensaje-390.png` | NV | 775.690 | E1 |
| `docs/f04-final/capturas/desarrollo-remeras-1440.png` | NV | 1.087.091 | E1 |
| `docs/f04-final/capturas/desarrollo-remeras-390.png` | NV | 598.726 | E1 |
| `docs/f04-final/capturas/produccion-conflicto-390.png` | NV | 724.218 | E1 |
| `docs/f04-final/capturas/produccion-lonas-1440.png` | NV | 1.061.747 | E1 |
| `docs/f04-final/capturas/produccion-lonas-390.png` | NV | 424.738 | E1 |
| `docs/f04-final/capturas/produccion-mensaje-390.png` | NV | 786.358 | E1 |
| `docs/f04-final/capturas/produccion-remeras-1440.png` | NV | 1.079.304 | E1 |
| `docs/f04-final/capturas/produccion-remeras-390.png` | NV | 601.547 | E1 |
| `docs/f04-final/compilacion.txt` | NV | 1.587 | E3 |
| `docs/g21/evidencias/analisis-inventario.json` | NV | 1.215 | E3 |
| `docs/g21/evidencias/arbol-dependencias.txt` | NV | 1.933 | E3 |
| `docs/g21/evidencias/cabeceras-publicas.json` | NV | 189 | E3 |
| `docs/g21/evidencias/capturas/catalogo-390.png` | NV | 375.101 | E1 |
| `docs/g21/evidencias/capturas/inicio-1440.png` | NV | 1.459.026 | E1 |
| `docs/g21/evidencias/capturas/lh-mi-consulta-con-productos-desktop.jpg` | NV | 26.153 | E1 |
| `docs/g21/evidencias/capturas/lh-mi-consulta-con-productos-mobile.jpg` | NV | 22.495 | E1 |
| `docs/g21/evidencias/capturas/lh-mi-consulta-vacia-desktop.jpg` | NV | 24.582 | E1 |
| `docs/g21/evidencias/capturas/lh-mi-consulta-vacia-mobile.jpg` | NV | 23.722 | E1 |
| `docs/g21/evidencias/capturas/trabajos-1440.png` | NV | 1.326.062 | E1 |
| `docs/g21/evidencias/capturas/trabajos-hover-1440.png` | NV | 1.089.331 | E1 |
| `docs/g21/evidencias/compilacion.txt` | NV | 1.816 | E3 |
| `docs/g21/evidencias/datos-comerciales.json` | NV | 16.965 | E3 |
| `docs/g21/evidencias/entrega.json` | NV | 143 | E3 |
| `docs/g21/evidencias/eslint-produccion.txt` | NV | 0 | E3 |
| `docs/g21/evidencias/eslint.txt` | NV | 294 | E3 |
| `docs/g21/evidencias/imagenes.json` | NV | 6.475 | E3 |
| `docs/g21/evidencias/interacciones-log.txt` | NV | 1.134 | E3 |
| `docs/g21/evidencias/interacciones.json` | NV | 1.636 | E3 |
| `docs/g21/evidencias/inventario-paginas.json` | NV | 478.591 | E3 |
| `docs/g21/evidencias/metricas.json` | NV | 5.120 | E3 |
| `docs/g21/evidencias/navegador-log.txt` | NV | 5.425 | E3 |
| `docs/g21/evidencias/navegador.json` | NV | 34.452 | E3 |
| `docs/g21/evidencias/npm-audit-error.txt` | NV | 0 | E3 |
| `docs/g21/evidencias/npm-audit-produccion-error.txt` | NV | 0 | E3 |
| `docs/g21/evidencias/npm-audit-produccion.json` | NV | 386 | E3 |
| `docs/g21/evidencias/npm-audit.json` | NV | 4.696 | E3 |
| `docs/g21/evidencias/preservacion.json` | NV | 373 | E3 |
| `docs/g21/evidencias/recorrido-lonas-log.txt` | NV | 0 | E3 |
| `docs/g21/evidencias/recorrido-real-final.json` | NV | 862 | E3 |
| `docs/g21/evidencias/recorrido-real-inicial.json` | NV | 1.227 | E3 |
| `docs/g21/evidencias/recorrido-real-log.txt` | NV | 105.404 | E3 |
| `docs/g21/evidencias/recorrido-real/navegador-produccion.json` | NV | 122 | E3 |
| `docs/g21/evidencias/regresion-envio-log.txt` | NV | 707 | E3 |
| `docs/g21/evidencias/regresion-envio/pruebas-produccion.json` | NV | 1.062 | E3 |
| `docs/g21/evidencias/regresion-f04.txt` | NV | 1.948 | E3 |
| `docs/g21/evidencias/regresion-mensaje.txt` | NV | 136 | E3 |
| `docs/g21/evidencias/regresion-selector-log.txt` | NV | 2.429 | E3 |
| `docs/g21/evidencias/regresion-selector/capturas/selector-1440.png` | NV | 579.047 | E1 |
| `docs/g21/evidencias/regresion-selector/capturas/selector-390.png` | NV | 409.629 | E1 |
| `docs/g21/evidencias/regresion-selector/pruebas-produccion.json` | NV | 4.260 | E3 |
| `docs/g21/evidencias/secretos.json` | NV | 172 | E3 |
| `docs/g21/evidencias/typescript.txt` | NV | 0 | E3 |
| `docs/g21/evidencias/version-publica.json` | NV | 2.466 | E3 |
| `docs/g21/herramientas/soporte-exportado.mjs` | NV | 28.467 | E2 |
| `docs/g21/lighthouse/catalogo-desktop.html` | NV | 957.836 | E1 |
| `docs/g21/lighthouse/catalogo-desktop.json` | NV | 764.449 | E1 |
| `docs/g21/lighthouse/catalogo-mobile.html` | NV | 788.861 | E1 |
| `docs/g21/lighthouse/catalogo-mobile.json` | NV | 595.494 | E1 |
| `docs/g21/lighthouse/contacto-desktop.html` | NV | 836.966 | E1 |
| `docs/g21/lighthouse/contacto-desktop.json` | NV | 643.629 | E1 |
| `docs/g21/lighthouse/contacto-mobile.html` | NV | 736.819 | E1 |
| `docs/g21/lighthouse/contacto-mobile.json` | NV | 543.482 | E1 |
| `docs/g21/lighthouse/descartados/mi-consulta-vacia-desktop-con-2-productos.json` | NV | 666.309 | E1 |
| `docs/g21/lighthouse/faq-desktop.html` | NV | 783.514 | E1 |
| `docs/g21/lighthouse/faq-desktop.json` | NV | 590.177 | E1 |
| `docs/g21/lighthouse/faq-mobile.html` | NV | 795.266 | E1 |
| `docs/g21/lighthouse/faq-mobile.json` | NV | 601.929 | E1 |
| `docs/g21/lighthouse/inicio-desktop.html` | NV | 1.032.557 | E1 |
| `docs/g21/lighthouse/inicio-desktop.json` | NV | 839.005 | E1 |
| `docs/g21/lighthouse/inicio-mobile.html` | NV | 928.499 | E1 |
| `docs/g21/lighthouse/inicio-mobile.json` | NV | 734.937 | E1 |
| `docs/g21/lighthouse/mi-consulta-con-productos-desktop.html` | NV | 859.568 | E1 |
| `docs/g21/lighthouse/mi-consulta-con-productos-desktop.json` | NV | 666.206 | E1 |
| `docs/g21/lighthouse/mi-consulta-con-productos-mobile.html` | NV | 795.918 | E1 |
| `docs/g21/lighthouse/mi-consulta-con-productos-mobile.json` | NV | 602.556 | E1 |
| `docs/g21/lighthouse/mi-consulta-vacia-desktop.html` | NV | 779.068 | E1 |
| `docs/g21/lighthouse/mi-consulta-vacia-desktop.json` | NV | 585.726 | E1 |
| `docs/g21/lighthouse/mi-consulta-vacia-mobile.html` | NV | 751.163 | E1 |
| `docs/g21/lighthouse/mi-consulta-vacia-mobile.json` | NV | 557.821 | E1 |
| `docs/g21/lighthouse/nosotros-desktop.html` | NV | 786.825 | E1 |
| `docs/g21/lighthouse/nosotros-desktop.json` | NV | 593.488 | E1 |
| `docs/g21/lighthouse/nosotros-mobile.html` | NV | 752.709 | E1 |
| `docs/g21/lighthouse/nosotros-mobile.json` | NV | 559.372 | E1 |
| `docs/g21/lighthouse/remeras-desktop.html` | NV | 920.401 | E1 |
| `docs/g21/lighthouse/remeras-desktop.json` | NV | 727.024 | E1 |
| `docs/g21/lighthouse/remeras-mobile.html` | NV | 870.166 | E1 |
| `docs/g21/lighthouse/remeras-mobile.json` | NV | 676.789 | E1 |
| `docs/g21/lighthouse/resumen.json` | NV | 496.342 | E1 |
| `docs/g21/lighthouse/soluciones-desktop.html` | NV | 973.564 | E1 |
| `docs/g21/lighthouse/soluciones-desktop.json` | NV | 780.127 | E1 |
| `docs/g21/lighthouse/soluciones-mobile.html` | NV | 845.951 | E1 |
| `docs/g21/lighthouse/soluciones-mobile.json` | NV | 652.524 | E1 |
| `docs/g21/lighthouse/trabajos-desktop.html` | NV | 1.044.116 | E1 |
| `docs/g21/lighthouse/trabajos-desktop.json` | NV | 850.734 | E1 |
| `docs/g21/lighthouse/trabajos-mobile.html` | NV | 870.171 | E1 |
| `docs/g21/lighthouse/trabajos-mobile.json` | NV | 676.789 | E1 |
| `docs/g21/urls.csv` | NV | 24.205 | E3 |
| `docs/g22/01-mi-consulta/cambios.patch` | NV | 6.339 | E3 |
| `docs/g22/01-mi-consulta/capturas/antes-1440-2-estable.png` | NV | 577.665 | E1 |
| `docs/g22/01-mi-consulta/capturas/antes-1440-2-inicial.png` | NV | 491.101 | E1 |
| `docs/g22/01-mi-consulta/capturas/antes-390-2-estable.png` | NV | 384.384 | E1 |
| `docs/g22/01-mi-consulta/capturas/antes-390-2-inicial.png` | NV | 226.315 | E1 |
| `docs/g22/01-mi-consulta/capturas/antes-desktop-vacia.jpg` | NV | 24.558 | E1 |
| `docs/g22/01-mi-consulta/capturas/antes-mobile-vacia.jpg` | NV | 22.983 | E1 |
| `docs/g22/01-mi-consulta/capturas/despues-1440-2-estable.png` | NV | 577.665 | E1 |
| `docs/g22/01-mi-consulta/capturas/despues-1440-2-inicial.png` | NV | 499.189 | E1 |
| `docs/g22/01-mi-consulta/capturas/despues-320-1-estable.png` | NV | 360.690 | E1 |
| `docs/g22/01-mi-consulta/capturas/despues-390-2-estable.png` | NV | 384.384 | E1 |
| `docs/g22/01-mi-consulta/capturas/despues-390-2-inicial.png` | NV | 242.290 | E1 |
| `docs/g22/01-mi-consulta/capturas/despues-768-1-estable.png` | NV | 468.269 | E1 |
| `docs/g22/01-mi-consulta/capturas/despues-desktop-vacia.jpg` | NV | 19.779 | E1 |
| `docs/g22/01-mi-consulta/capturas/despues-mobile-vacia.jpg` | NV | 21.064 | E1 |
| `docs/g22/01-mi-consulta/comparacion.json` | NV | 1.819 | E3 |
| `docs/g22/01-mi-consulta/compilacion-antes.txt` | NV | 1.817 | E3 |
| `docs/g22/01-mi-consulta/compilacion-despues.txt` | NV | 1.815 | E3 |
| `docs/g22/01-mi-consulta/eslint.txt` | NV | 0 | E3 |
| `docs/g22/01-mi-consulta/herramientas/soporte-exportado.mjs` | NV | 28.467 | E2 |
| `docs/g22/01-mi-consulta/iteracion-descartada/layout.json` | NV | 27.736 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/desktop-0-productos.html` | NV | 768.378 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/desktop-0-productos.json` | NV | 575.036 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/desktop-1-productos.html` | NV | 846.251 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/desktop-1-productos.json` | NV | 652.899 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/desktop-2-productos.html` | NV | 847.822 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/desktop-2-productos.json` | NV | 654.470 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/mobile-0-productos.html` | NV | 743.215 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/mobile-0-productos.json` | NV | 549.873 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/mobile-1-productos.html` | NV | 772.498 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/mobile-1-productos.json` | NV | 579.146 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/mobile-2-productos.html` | NV | 775.879 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/mobile-2-productos.json` | NV | 582.527 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/lighthouse/resumen.json` | NV | 13.907 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/layout.json` | NV | 21.987 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/desktop-0-productos.html` | NV | 701.424 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/desktop-0-productos.json` | NV | 508.082 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/desktop-1-productos.html` | NV | 830.240 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/desktop-1-productos.json` | NV | 636.888 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/desktop-2-productos.html` | NV | 831.962 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/desktop-2-productos.json` | NV | 638.610 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/mobile-0-productos.html` | NV | 698.899 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/mobile-0-productos.json` | NV | 505.557 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/mobile-1-productos.html` | NV | 764.681 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/mobile-1-productos.json` | NV | 571.329 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/mobile-2-productos.html` | NV | 768.100 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/mobile-2-productos.json` | NV | 574.748 | E1 |
| `docs/g22/01-mi-consulta/iteracion-descartada/segunda/lighthouse/resumen.json` | NV | 13.939 | E1 |
| `docs/g22/01-mi-consulta/layout-antes.json` | NV | 240.417 | E3 |
| `docs/g22/01-mi-consulta/layout-despues.json` | NV | 19.742 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/compilacion-actual.txt` | NV | 1.817 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/compilacion-previa.txt` | NV | 73.190 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/control-pintura.json` | NV | 684 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/entorno-temporal.json` | NV | 166 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/eslint.txt` | NV | 0 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/herramientas/soporte-exportado.mjs` | NV | 28.467 | E2 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/lighthouse/actual-1-1-productos.html` | NV | 756.407 | E1 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/lighthouse/actual-1-1-productos.json` | NV | 563.055 | E1 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/lighthouse/actual-1-2-productos.html` | NV | 767.877 | E1 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/lighthouse/actual-1-2-productos.json` | NV | 574.525 | E1 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/lighthouse/actual-1.html` | NV | 697.593 | E1 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/lighthouse/actual-1.json` | NV | 504.251 | E1 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/lighthouse/actual-2.html` | NV | 697.761 | E1 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/lighthouse/actual-2.json` | NV | 504.419 | E1 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/lighthouse/actual-3.html` | NV | 697.852 | E1 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/lighthouse/actual-3.json` | NV | 504.510 | E1 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/mediciones-1-productos.json` | NV | 4.832 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/mediciones-2-productos.json` | NV | 4.800 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/mediciones.json` | NV | 14.668 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/preservacion.json` | NV | 218 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/regresion-envio-log.txt` | NV | 707 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/regresion-f04.txt` | NV | 1.948 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/regresion-mensaje.txt` | NV | 136 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/regresiones/regresion-envio/pruebas-produccion.json` | NV | 1.062 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/resultados-unitarios.json` | NV | 35 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/typescript.txt` | NV | 0 | E3 |
| `docs/g22/01-mi-consulta/lcp-seguimiento/verificacion.json` | NV | 103 | E3 |
| `docs/g22/01-mi-consulta/lighthouse/antes/desktop-0-productos.html` | NV | 777.027 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/antes/desktop-0-productos.json` | NV | 583.685 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/antes/desktop-1-productos.html` | NV | 855.912 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/antes/desktop-1-productos.json` | NV | 662.550 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/antes/desktop-2-productos.html` | NV | 855.299 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/antes/desktop-2-productos.json` | NV | 661.927 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/antes/mobile-0-productos.html` | NV | 742.417 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/antes/mobile-0-productos.json` | NV | 549.075 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/antes/mobile-1-productos.html` | NV | 780.380 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/antes/mobile-1-productos.json` | NV | 587.018 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/antes/mobile-2-productos.html` | NV | 787.566 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/antes/mobile-2-productos.json` | NV | 594.204 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/antes/resumen.json` | NV | 13.973 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/desktop-0-productos.html` | NV | 701.523 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/desktop-0-productos.json` | NV | 508.181 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/desktop-1-productos.html` | NV | 831.391 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/desktop-1-productos.json` | NV | 638.039 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/desktop-2-productos.html` | NV | 832.456 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/desktop-2-productos.json` | NV | 639.104 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/mobile-0-productos.html` | NV | 698.046 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/mobile-0-productos.json` | NV | 504.704 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/mobile-1-productos.html` | NV | 757.071 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/mobile-1-productos.json` | NV | 563.719 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/mobile-2-productos.html` | NV | 768.720 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/mobile-2-productos.json` | NV | 575.368 | E1 |
| `docs/g22/01-mi-consulta/lighthouse/despues/resumen.json` | NV | 13.881 | E1 |
| `docs/g22/01-mi-consulta/preservacion.json` | NV | 340 | E3 |
| `docs/g22/01-mi-consulta/regresion-envio-log.txt` | NV | 707 | E3 |
| `docs/g22/01-mi-consulta/regresion-f04.txt` | NV | 1.948 | E3 |
| `docs/g22/01-mi-consulta/regresion-mensaje.txt` | NV | 136 | E3 |
| `docs/g22/01-mi-consulta/regresion-selector-log.txt` | NV | 2.429 | E3 |
| `docs/g22/01-mi-consulta/regresiones/regresion-envio/pruebas-produccion.json` | NV | 1.062 | E3 |
| `docs/g22/01-mi-consulta/regresiones/regresion-selector/capturas/selector-1440.png` | NV | 600.438 | E1 |
| `docs/g22/01-mi-consulta/regresiones/regresion-selector/capturas/selector-390.png` | NV | 432.228 | E1 |
| `docs/g22/01-mi-consulta/regresiones/regresion-selector/pruebas-produccion.json` | NV | 4.260 | E3 |
| `docs/g22/01-mi-consulta/resultados-navegador.json` | NV | 38 | E3 |
| `docs/g22/01-mi-consulta/resultados-unitarios.json` | NV | 35 | E3 |
| `docs/g22/01-mi-consulta/typescript.txt` | NV | 0 | E3 |
| `docs/g22/01-mi-consulta/verificacion-final.txt` | NV | 2.502 | E3 |
| `docs/g22/02-remeras/aislamiento.json` | NV | 153 | E3 |
| `docs/g22/02-remeras/cambios.patch` | NV | 756 | E3 |
| `docs/g22/02-remeras/capturas/antes-1440-estable.png` | NV | 1.366.215 | E1 |
| `docs/g22/02-remeras/capturas/antes-1440-inicial.png` | NV | 1.138.757 | E1 |
| `docs/g22/02-remeras/capturas/antes-390-estable.png` | NV | 643.221 | E1 |
| `docs/g22/02-remeras/capturas/antes-390-inicial.png` | NV | 515.854 | E1 |
| `docs/g22/02-remeras/capturas/despues-1440-estable.png` | NV | 1.366.215 | E1 |
| `docs/g22/02-remeras/capturas/despues-1440-inicial.png` | NV | 1.353.375 | E1 |
| `docs/g22/02-remeras/capturas/despues-390-estable.png` | NV | 643.195 | E1 |
| `docs/g22/02-remeras/capturas/despues-390-inicial.png` | NV | 609.759 | E1 |
| `docs/g22/02-remeras/comparacion.json` | NV | 2.043 | E3 |
| `docs/g22/02-remeras/compilacion-antes.txt` | NV | 1.817 | E3 |
| `docs/g22/02-remeras/compilacion-despues.txt` | NV | 1.817 | E3 |
| `docs/g22/02-remeras/eslint.txt` | NV | 0 | E3 |
| `docs/g22/02-remeras/herramientas/soporte-f04.mjs` | NV | 28.486 | E2 |
| `docs/g22/02-remeras/iteracion-preliminar/layout.json` | NV | 23.696 | E1 |
| `docs/g22/02-remeras/iteracion-preliminar/lighthouse/desktop-1.html` | NV | 915.209 | E1 |
| `docs/g22/02-remeras/iteracion-preliminar/lighthouse/desktop-1.json` | NV | 721.842 | E1 |
| `docs/g22/02-remeras/iteracion-preliminar/lighthouse/mobile-1.html` | NV | 858.984 | E1 |
| `docs/g22/02-remeras/iteracion-preliminar/lighthouse/mobile-1.json` | NV | 665.617 | E1 |
| `docs/g22/02-remeras/iteracion-preliminar/lighthouse/mobile-2.html` | NV | 853.932 | E1 |
| `docs/g22/02-remeras/iteracion-preliminar/lighthouse/mobile-2.json` | NV | 660.565 | E1 |
| `docs/g22/02-remeras/iteracion-preliminar/lighthouse/mobile-3.html` | NV | 859.523 | E1 |
| `docs/g22/02-remeras/iteracion-preliminar/lighthouse/mobile-3.json` | NV | 666.156 | E1 |
| `docs/g22/02-remeras/iteracion-preliminar/lighthouse/resumen.json` | NV | 12.881 | E1 |
| `docs/g22/02-remeras/layout-antes-log.txt` | NV | 1.233 | E3 |
| `docs/g22/02-remeras/layout-antes.json` | NV | 31.666 | E3 |
| `docs/g22/02-remeras/layout-despues-log.txt` | NV | 1.176 | E3 |
| `docs/g22/02-remeras/layout-despues.json` | NV | 23.790 | E3 |
| `docs/g22/02-remeras/lighthouse/antes/desktop-1.html` | NV | 919.814 | E1 |
| `docs/g22/02-remeras/lighthouse/antes/desktop-1.json` | NV | 726.437 | E1 |
| `docs/g22/02-remeras/lighthouse/antes/mobile-1.html` | NV | 858.170 | E1 |
| `docs/g22/02-remeras/lighthouse/antes/mobile-1.json` | NV | 664.793 | E1 |
| `docs/g22/02-remeras/lighthouse/antes/mobile-2.html` | NV | 860.179 | E1 |
| `docs/g22/02-remeras/lighthouse/antes/mobile-2.json` | NV | 666.802 | E1 |
| `docs/g22/02-remeras/lighthouse/antes/mobile-3.html` | NV | 861.114 | E1 |
| `docs/g22/02-remeras/lighthouse/antes/mobile-3.json` | NV | 667.737 | E1 |
| `docs/g22/02-remeras/lighthouse/antes/resumen.json` | NV | 19.473 | E1 |
| `docs/g22/02-remeras/lighthouse/descartados/mobile-1-con-typescript.html` | NV | 844.309 | E1 |
| `docs/g22/02-remeras/lighthouse/descartados/mobile-1-con-typescript.json` | NV | 650.942 | E1 |
| `docs/g22/02-remeras/lighthouse/descartados/motivo.json` | NV | 3.204 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/desktop-1.html` | NV | 915.129 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/desktop-1.json` | NV | 721.762 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/desktop-2.html` | NV | 915.254 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/desktop-2.json` | NV | 721.887 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/desktop-3.html` | NV | 915.806 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/desktop-3.json` | NV | 722.439 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/mobile-1.html` | NV | 859.152 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/mobile-1.json` | NV | 665.785 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/mobile-2.html` | NV | 851.933 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/mobile-2.json` | NV | 658.566 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/mobile-3.html` | NV | 858.878 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/mobile-3.json` | NV | 665.511 | E1 |
| `docs/g22/02-remeras/lighthouse/despues/resumen.json` | NV | 19.205 | E1 |
| `docs/g22/02-remeras/preservacion.json` | NV | 303 | E3 |
| `docs/g22/02-remeras/regresion-f04.txt` | NV | 1.948 | E3 |
| `docs/g22/02-remeras/regresion-mensaje.txt` | NV | 136 | E3 |
| `docs/g22/02-remeras/regresion-v11-log.txt` | NV | 438 | E3 |
| `docs/g22/02-remeras/regresion-v11/resultados.json` | NV | 633 | E3 |
| `docs/g22/02-remeras/resultados-unitarios.json` | NV | 35 | E3 |
| `docs/g22/02-remeras/typescript.txt` | NV | 0 | E3 |
| `docs/g22/02-remeras/verificacion-final.txt` | NV | 2.530 | E3 |
| `docs/g22/03-inicio/cambios.patch` | NV | 7.918 | E3 |
| `docs/g22/03-inicio/capturas/antes-1440-inicio.png` | NV | 1.456.676 | E1 |
| `docs/g22/03-inicio/capturas/antes-390-inicio.png` | NV | 900.147 | E1 |
| `docs/g22/03-inicio/capturas/antes-390-menu.png` | NV | 693.478 | E1 |
| `docs/g22/03-inicio/capturas/despues-1440-inicio.png` | NV | 1.457.167 | E1 |
| `docs/g22/03-inicio/capturas/despues-390-inicio.png` | NV | 900.170 | E1 |
| `docs/g22/03-inicio/capturas/despues-390-menu.png` | NV | 759.299 | E1 |
| `docs/g22/03-inicio/comparacion.json` | NV | 1.668 | E3 |
| `docs/g22/03-inicio/compilacion.txt` | NV | 1.817 | E3 |
| `docs/g22/03-inicio/controles.json` | NV | 929 | E3 |
| `docs/g22/03-inicio/eslint.txt` | NV | 0 | E3 |
| `docs/g22/03-inicio/lighthouse/antes/desktop-1.html` | NV | 981.285 | E1 |
| `docs/g22/03-inicio/lighthouse/antes/desktop-1.json` | NV | 787.723 | E1 |
| `docs/g22/03-inicio/lighthouse/antes/mobile-1.html` | NV | 924.207 | E1 |
| `docs/g22/03-inicio/lighthouse/antes/mobile-1.json` | NV | 730.655 | E1 |
| `docs/g22/03-inicio/lighthouse/antes/mobile-2.html` | NV | 932.916 | E1 |
| `docs/g22/03-inicio/lighthouse/antes/mobile-2.json` | NV | 739.364 | E1 |
| `docs/g22/03-inicio/lighthouse/antes/mobile-3.html` | NV | 926.014 | E1 |
| `docs/g22/03-inicio/lighthouse/antes/mobile-3.json` | NV | 732.462 | E1 |
| `docs/g22/03-inicio/lighthouse/antes/resumen.json` | NV | 14.806 | E1 |
| `docs/g22/03-inicio/lighthouse/descartados/antes-con-dev/desktop-1.html` | NV | 1.023.528 | E1 |
| `docs/g22/03-inicio/lighthouse/descartados/antes-con-dev/desktop-1.json` | NV | 829.976 | E1 |
| `docs/g22/03-inicio/lighthouse/descartados/antes-con-dev/mobile-1.html` | NV | 923.787 | E1 |
| `docs/g22/03-inicio/lighthouse/descartados/antes-con-dev/mobile-1.json` | NV | 730.235 | E1 |
| `docs/g22/03-inicio/lighthouse/descartados/antes-con-dev/mobile-2.html` | NV | 932.969 | E1 |
| `docs/g22/03-inicio/lighthouse/descartados/antes-con-dev/mobile-2.json` | NV | 739.417 | E1 |
| `docs/g22/03-inicio/lighthouse/descartados/antes-con-dev/mobile-3.html` | NV | 933.163 | E1 |
| `docs/g22/03-inicio/lighthouse/descartados/antes-con-dev/mobile-3.json` | NV | 739.611 | E1 |
| `docs/g22/03-inicio/lighthouse/descartados/antes-con-dev/resumen.json` | NV | 12.862 | E1 |
| `docs/g22/03-inicio/lighthouse/descartados/motivo.json` | NV | 223 | E1 |
| `docs/g22/03-inicio/lighthouse/despues/desktop-1.html` | NV | 976.524 | E1 |
| `docs/g22/03-inicio/lighthouse/despues/desktop-1.json` | NV | 783.132 | E1 |
| `docs/g22/03-inicio/lighthouse/despues/mobile-1.html` | NV | 919.608 | E1 |
| `docs/g22/03-inicio/lighthouse/despues/mobile-1.json` | NV | 726.216 | E1 |
| `docs/g22/03-inicio/lighthouse/despues/mobile-2.html` | NV | 906.538 | E1 |
| `docs/g22/03-inicio/lighthouse/despues/mobile-2.json` | NV | 713.146 | E1 |
| `docs/g22/03-inicio/lighthouse/despues/mobile-3.html` | NV | 905.643 | E1 |
| `docs/g22/03-inicio/lighthouse/despues/mobile-3.json` | NV | 712.251 | E1 |
| `docs/g22/03-inicio/lighthouse/despues/resumen.json` | NV | 12.654 | E1 |
| `docs/g22/03-inicio/navegacion.json` | NV | 7.174 | E3 |
| `docs/g22/03-inicio/preservacion.json` | NV | 326 | E3 |
| `docs/g22/03-inicio/regresion-f04.txt` | NV | 1.948 | E3 |
| `docs/g22/03-inicio/regresion-mensaje.txt` | NV | 136 | E3 |
| `docs/g22/03-inicio/resultados-unitarios.json` | NV | 35 | E3 |
| `docs/g22/03-inicio/typescript.txt` | NV | 0 | E3 |
| `docs/g22/03-inicio/verificacion-final.txt` | NV | 2.155 | E3 |
| `docs/g22/03-inicio/visual-antes.json` | NV | 29.002 | E3 |
| `docs/g22/03-inicio/visual-despues.json` | NV | 28.824 | E3 |
| `docs/g22/04-dependencias/arbol-antes-error.txt` | NV | 0 | E3 |
| `docs/g22/04-dependencias/arbol-despues-error.txt` | NV | 0 | E3 |
| `docs/g22/04-dependencias/audit-antes-error.txt` | NV | 0 | E3 |
| `docs/g22/04-dependencias/audit-despues-error.txt` | NV | 0 | E3 |
| `docs/g22/04-dependencias/audit-produccion-antes-error.txt` | NV | 0 | E3 |
| `docs/g22/04-dependencias/audit-produccion-despues-error.txt` | NV | 0 | E3 |
| `docs/g22/04-dependencias/cambios-lock.json` | NV | 814 | E3 |
| `docs/g22/04-dependencias/resolucion-minima.txt` | NV | 20 | E3 |
| `docs/g22/04-dependencias/resolucion-previa.txt` | NV | 20 | E3 |
| `docs/g22/04-dependencias/resolucion-sin-overrides.txt` | NV | 20 | E3 |
| `docs/g22/04-dependencias/resultados-unitarios.json` | NV | 35 | E3 |
| `docs/g22/05-cierre/audit-codigos.json` | NV | 43 | E3 |
| `docs/g22/05-cierre/audit-produccion.json` | NV | 386 | E3 |
| `docs/g22/05-cierre/audit.json` | NV | 386 | E3 |
| `docs/g22/05-cierre/compilacion.txt` | NV | 1.817 | E3 |
| `docs/g22/05-cierre/controles-log.txt` | NV | 3.623 | E3 |
| `docs/g22/05-cierre/controles.json` | NV | 7.509 | E3 |
| `docs/g22/05-cierre/eslint-aplicacion.txt` | NV | 0 | E3 |
| `docs/g22/05-cierre/eslint-codigos.json` | NV | 43 | E3 |
| `docs/g22/05-cierre/eslint-completo-final.json` | NV | 235.281 | E3 |
| `docs/g22/05-cierre/eslint-completo.json` | NV | 173.664 | E3 |
| `docs/g22/05-cierre/evidencias/datos-comerciales.json` | NV | 16.965 | E3 |
| `docs/g22/05-cierre/evidencias/inventario-paginas.json` | NV | 478.614 | E3 |
| `docs/g22/05-cierre/evidencias/navegador.json` | NV | 41.240 | E3 |
| `docs/g22/05-cierre/herramientas/soporte-exportado.mjs` | NV | 28.467 | E2 |
| `docs/g22/05-cierre/herramientas/soporte-f04.mjs` | NV | 28.485 | E2 |
| `docs/g22/05-cierre/interacciones-log.txt` | NV | 1.134 | E3 |
| `docs/g22/05-cierre/interacciones.json` | NV | 1.636 | E3 |
| `docs/g22/05-cierre/lighthouse-inicio-seguimiento-log.txt` | NV | 188 | E3 |
| `docs/g22/05-cierre/lighthouse-log.txt` | NV | 1.252 | E3 |
| `docs/g22/05-cierre/lighthouse/consulta-0-desktop-1.html` | NV | 699.529 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-0-desktop-1.json` | NV | 506.187 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-1-desktop-1.html` | NV | 829.592 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-1-desktop-1.json` | NV | 636.240 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-2-desktop-1.html` | NV | 832.448 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-2-desktop-1.json` | NV | 639.096 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-uno-mobile-1.html` | NV | 764.818 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-uno-mobile-1.json` | NV | 571.466 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-vacia-mobile-1.html` | NV | 690.936 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-vacia-mobile-1.json` | NV | 497.594 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-vacia-mobile-2.html` | NV | 691.610 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-vacia-mobile-2.json` | NV | 498.268 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-vacia-mobile-3.html` | NV | 697.807 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-vacia-mobile-3.json` | NV | 504.465 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-varios-mobile-1.html` | NV | 767.990 | E1 |
| `docs/g22/05-cierre/lighthouse/consulta-varios-mobile-1.json` | NV | 574.638 | E1 |
| `docs/g22/05-cierre/lighthouse/inicio-mobile-1.html` | NV | 913.707 | E1 |
| `docs/g22/05-cierre/lighthouse/inicio-mobile-1.json` | NV | 720.315 | E1 |
| `docs/g22/05-cierre/lighthouse/inicio-mobile-2.html` | NV | 905.481 | E1 |
| `docs/g22/05-cierre/lighthouse/inicio-mobile-2.json` | NV | 712.089 | E1 |
| `docs/g22/05-cierre/lighthouse/inicio-mobile-3.html` | NV | 878.558 | E1 |
| `docs/g22/05-cierre/lighthouse/inicio-mobile-3.json` | NV | 685.166 | E1 |
| `docs/g22/05-cierre/lighthouse/remeras-desktop-1.html` | NV | 905.148 | E1 |
| `docs/g22/05-cierre/lighthouse/remeras-desktop-1.json` | NV | 711.781 | E1 |
| `docs/g22/05-cierre/lighthouse/remeras-mobile-1.html` | NV | 846.776 | E1 |
| `docs/g22/05-cierre/lighthouse/remeras-mobile-1.json` | NV | 653.409 | E1 |
| `docs/g22/05-cierre/lighthouse/remeras-mobile-2.html` | NV | 846.718 | E1 |
| `docs/g22/05-cierre/lighthouse/remeras-mobile-2.json` | NV | 653.351 | E1 |
| `docs/g22/05-cierre/lighthouse/remeras-mobile-3.html` | NV | 844.368 | E1 |
| `docs/g22/05-cierre/lighthouse/remeras-mobile-3.json` | NV | 651.001 | E1 |
| `docs/g22/05-cierre/navegacion-log.txt` | NV | 81 | E3 |
| `docs/g22/05-cierre/navegacion.json` | NV | 7.174 | E3 |
| `docs/g22/05-cierre/navegador-adaptador-inicial.txt` | NV | 901 | E3 |
| `docs/g22/05-cierre/navegador-codigos-iniciales.json` | NV | 63 | E3 |
| `docs/g22/05-cierre/navegador-codigos.json` | NV | 114 | E3 |
| `docs/g22/05-cierre/navegador-log.txt` | NV | 6.454 | E3 |
| `docs/g22/05-cierre/pendientes-comerciales-imagenes.json` | NV | 6.080 | E3 |
| `docs/g22/05-cierre/preservacion.json` | NV | 358 | E3 |
| `docs/g22/05-cierre/recorrido-lonas-log.txt` | NV | 0 | E3 |
| `docs/g22/05-cierre/recorrido-lonas/navegador-produccion.json` | NV | 122 | E3 |
| `docs/g22/05-cierre/regresion-envio-log.txt` | NV | 707 | E3 |
| `docs/g22/05-cierre/regresion-f04.txt` | NV | 1.948 | E3 |
| `docs/g22/05-cierre/regresion-mensaje.txt` | NV | 136 | E3 |
| `docs/g22/05-cierre/regresion-remeras-log.txt` | NV | 438 | E3 |
| `docs/g22/05-cierre/regresion-selector-log.txt` | NV | 2.429 | E3 |
| `docs/g22/05-cierre/regresion-v11/resultados.json` | NV | 633 | E3 |
| `docs/g22/05-cierre/regresiones-codigos.json` | NV | 70 | E3 |
| `docs/g22/05-cierre/regresiones/regresion-envio/pruebas-produccion.json` | NV | 1.062 | E3 |
| `docs/g22/05-cierre/regresiones/regresion-selector/pruebas-produccion.json` | NV | 4.260 | E3 |
| `docs/g22/05-cierre/resultados-unitarios.json` | NV | 35 | E3 |
| `docs/g22/05-cierre/typescript.txt` | NV | 0 | E3 |
| `docs/r5-ux02/capturas/antes-consulta-1440.png` | NV | 678.219 | E1 |
| `docs/r5-ux02/capturas/antes-consulta-390.png` | NV | 377.226 | E1 |
| `docs/r5-ux02/capturas/antes-lonas-1440.png` | NV | 1.001.080 | E1 |
| `docs/r5-ux02/capturas/antes-lonas-390.png` | NV | 400.583 | E1 |
| `docs/r5-ux02/capturas/antes-remeras-1440.png` | NV | 1.072.578 | E1 |
| `docs/r5-ux02/capturas/antes-remeras-390.png` | NV | 578.535 | E1 |
| `docs/r5-ux02/capturas/consulta-abierta-1440.png` | NV | 1.157.994 | E1 |
| `docs/r5-ux02/capturas/consulta-abierta-390.png` | NV | 538.023 | E1 |
| `docs/r5-ux02/capturas/consulta-contraida-1440.png` | NV | 452.534 | E1 |
| `docs/r5-ux02/capturas/consulta-contraida-390.png` | NV | 184.745 | E1 |
| `docs/r5-ux02/capturas/lonas-1440.png` | NV | 952.073 | E1 |
| `docs/r5-ux02/capturas/lonas-390.png` | NV | 450.703 | E1 |
| `docs/r5-ux02/capturas/lonas-terminacion-1440.png` | NV | 1.030.138 | E1 |
| `docs/r5-ux02/capturas/remeras-1440.png` | NV | 1.312.046 | E1 |
| `docs/r5-ux02/capturas/remeras-390.png` | NV | 680.633 | E1 |
| `docs/r5-ux02/capturas/remeras-talles-1440.png` | NV | 1.313.321 | E1 |
| `docs/r5-ux02/limite-talles.json` | NV | 37 | E3 |
| `docs/r5-ux02/regresion-r51/resultados.json` | NV | 2.968 | E3 |
| `docs/r5-ux02/resultados.json` | NV | 3.353 | E3 |
| `docs/r5.1/resultados.json` | NV | 2.970 | E3 |
| `docs/v11/capturas/remeras-1440.png` | NV | 1.396.889 | E1 |
| `docs/v11/capturas/remeras-390.png` | NV | 776.004 | E1 |
| `docs/v13/antes.json` | NV | 317 | E3 |
| `docs/v13/capturas/antes-tazas-1440.png` | NV | 1.458.076 | E1 |
| `docs/v13/capturas/antes-tazas-390.png` | NV | 613.996 | E1 |
| `docs/v13/capturas/antes-vidrieras-1440.png` | NV | 1.609.608 | E1 |
| `docs/v13/capturas/antes-vidrieras-390.png` | NV | 721.679 | E1 |
| `docs/v13/capturas/camperas-1440.png` | NV | 1.244.932 | E1 |
| `docs/v13/capturas/camperas-390.png` | NV | 546.383 | E1 |
| `docs/v13/capturas/tazas-1440.png` | NV | 1.411.976 | E1 |
| `docs/v13/capturas/tazas-390.png` | NV | 567.752 | E1 |
| `docs/v13/capturas/vidrieras-1440.png` | NV | 1.525.356 | E1 |
| `docs/v13/capturas/vidrieras-390.png` | NV | 644.694 | E1 |
| `docs/v13/regresion-r51/resultados.json` | NV | 2.968 | E3 |
| `docs/v13/resultados.json` | NV | 40.726 | E3 |

### Requiere decisión manual — 0 archivos

Los ocho casos fueron cerrados como **conservar localmente sin incluir** y figuran en la tabla anterior. No quedan decisiones de selección que requieran intervención del usuario.

## 8. Propuesta de staging selectivo — NO ejecutada

El bloque siguiente es sólo una propuesta para una futura instrucción explícita. **No se ejecutó git add ni se preparó el índice.** Primero debe revisarse cualquier cambio posterior a este cierre. Los ocho casos quedan fuera por conservación local; no hay ampliaciones pendientes en esta selección. Si ya hay otros archivos staged, detenerse y revisarlos, sin deshacerlos automáticamente.

```powershell
# PROPUESTA PARA OTRA TAREA; no ejecutada en esta auditoría.
$archivosPropuestos = @(
    'docs/a11/simplificacion/pruebas.json',
    'docs/a11/simplificacion/README.md',
    'docs/g21/herramientas/serve-export.mjs',
    'docs/g22/04-dependencias/arbol-antes.json',
    'docs/g22/04-dependencias/arbol-despues.json',
    'docs/g22/04-dependencias/audit-antes.json',
    'docs/g22/04-dependencias/audit-despues.json',
    'docs/g22/04-dependencias/audit-produccion-antes.json',
    'docs/g22/04-dependencias/audit-produccion-despues.json',
    'docs/g22/04-dependencias/compilacion.txt',
    'docs/g22/04-dependencias/eslint.txt',
    'docs/g22/04-dependencias/herramientas/browser.mjs',
    'docs/g22/04-dependencias/herramientas/smoke.mjs',
    'docs/g22/04-dependencias/navegador.json',
    'docs/g22/04-dependencias/npm-ci.txt',
    'docs/g22/04-dependencias/plan-lock.json',
    'docs/g22/04-dependencias/plan-minimo.json',
    'docs/g22/04-dependencias/preservacion.json',
    'docs/g22/04-dependencias/README.md',
    'docs/g22/04-dependencias/registro-cross-spawn.json',
    'docs/g22/04-dependencias/registro-minimatch.json',
    'docs/g22/04-dependencias/registro-semver-6.json',
    'docs/g22/04-dependencias/registro-semver-7.json',
    'docs/g22/04-dependencias/regresion-f04.txt',
    'docs/g22/04-dependencias/regresion-mensaje.txt',
    'docs/g22/04-dependencias/typescript.txt',
    'docs/g22/05-cierre/eslint-resumen.json',
    'docs/g22/05-cierre/herramientas/browser-audit.mjs',
    'docs/g22/05-cierre/herramientas/browser.mjs',
    'docs/g22/05-cierre/herramientas/controles.mjs',
    'docs/g22/05-cierre/herramientas/datos.mjs',
    'docs/g22/05-cierre/herramientas/interacciones.mjs',
    'docs/g22/05-cierre/herramientas/inventario.mjs',
    'docs/g22/05-cierre/herramientas/medir.mjs',
    'docs/g22/05-cierre/herramientas/navegacion.mjs',
    'docs/g22/05-cierre/herramientas/recorrido-lonas.mjs',
    'docs/g22/05-cierre/herramientas/regresion-remeras.mjs',
    'docs/g22/05-cierre/herramientas/regresiones.mjs',
    'docs/g22/05-cierre/mediciones.json',
    'docs/g22/05-cierre/metricas-resumen.json',
    'docs/g22/05-cierre/regresiones-resumen.json',
    'docs/g22/05-cierre/seo.json',
    'docs/g22/05-cierre/verificacion-final.json',
    'docs/g23/01-prepublicacion/auditoria-archivos.md',
    'docs/g23/01-prepublicacion/manifiesto-commit.md',
    'package-lock.json',
    'scripts/test-consultation-request.mjs',
    'scripts/test-consultation-selector.mjs',
    'scripts/test-consultation-send.mjs',
    'scripts/test-f04-integration.mjs',
    'scripts/test-guided-consultation.mjs',
    'scripts/test-v11.mjs',
    'src/app/mi-consulta/Consulta.module.css',
    'src/app/mi-consulta/page.tsx',
    'src/components/ConsultationCustomerDetails.tsx',
    'src/components/ConsultationDemonstrationRequest.tsx',
    'src/components/ConsultationDesignAttachment.module.css',
    'src/components/ConsultationDesignAttachment.tsx',
    'src/components/ConsultationDesignUpload.tsx',
    'src/components/ConsultationProductSelector.module.css',
    'src/components/ConsultationProductSelector.tsx',
    'src/components/ConsultationRequest.tsx',
    'src/components/ConsultationReview.tsx',
    'src/components/ConsultationSelection.module.css',
    'src/components/ConsultationSelection.tsx',
    'src/components/Header.tsx',
    'src/components/RemerasGuidedWorkspace.module.css',
    'src/components/SolutionCard.module.css',
    'src/lib/consultationImageClipboard.ts',
    'src/lib/consultationMessage.ts',
    'src/lib/customerDetails.ts'
)

# Sólo rutas literales; sin agregar carpetas completas ni usar -f.
git --literal-pathspecs add -- $archivosPropuestos
git diff --cached --name-only
git diff --cached --stat
git diff --cached --check
git diff --cached
```

La lista contiene exactamente 71 rutas, incluidos este manifiesto y la auditoría de archivos. Comparar los nombres staged con esa lista antes de cualquier commit. No incluye comandos de commit, push o deploy, ni autoriza su ejecución.

## 9. Verificación específica de las 71 rutas y publicación

### Copia aislada del conjunto exacto

Se exportó HEAD a una carpeta temporal sin .git y se superpusieron **sólo las 71 rutas del bloque de staging**. No se copiaron los otros cambios locales, perfiles, node_modules, .next ni out del proyecto. Esto comprueba el conjunto que resultaría del commit propuesto, no un build del árbol de trabajo completo con dependencias ocultas.

- npm ci --no-audit --no-fund en esa copia: **salida 0**, sin cambiar el lock ni instalar paquetes nuevos en el proyecto original.
- npm run build con GITHUB_ACTIONS=true y GITHUB_REPOSITORY=F3l1P3-F4/Chiks-web: **salida 0**; compilación/exportación estáticas correctas.
- postbuild: **correcto**, 49 nombres de segmentos normalizados.
- node scripts/test-guided-consultation.mjs y node scripts/test-consultation-request.mjs: **salida 0** ambas, ejecutadas en la copia seleccionada.
- Los 19 archivos de src y el lock copiados coinciden byte por byte con el contenido propuesto. Los otros archivos de configuración se obtuvieron de HEAD; su contenido coincide, con la conversión habitual LF/CRLF de Windows, sin un cambio de configuración.
- Se generaron **489 archivos en out**. Inicio, Catálogo, Remeras, Lonas y Mi consulta tienen su HTML y sus recursos locales referenciados disponibles bajo /Chiks-web.

**Confirmación técnica:** las 71 rutas, sobre el HEAD indicado, son suficientes para compilar y producir el artefacto estático compatible con la configuración versionada de GitHub Pages. Los ocho casos locales no son requisitos ocultos de ese build. No se repitió la auditoría general ni toda la matriz de navegador.

### Pruebas disponibles en el repositorio, no copiadas al sitio

Los **20 scripts/auxiliares de prueba seleccionados** están presentes en la copia. Los scripts de raíz y el postbuild ya versionados también están disponibles por HEAD. No hace falta stagear de nuevo un archivo sin cambios para que exista en el próximo commit.

Se inspeccionó el artefacto: **cero directorios docs, scripts, .github o node_modules en out**, y cero archivos fuente .mjs/.cjs/.md/.ts/.tsx/.ps1. Los chunks JavaScript tampoco contienen las marcas de soporte F04_CDP_URL, window.__copyFails, window.__copied o la cadena de prueba G22.4 comprobadas. Los programas de pruebas no se copiaron como archivos ni se incluyeron mediante esas marcas en el JavaScript público. Que un script quede en GitHub no significa que quede publicado por Pages: el workflow carga sólo out.

Los runners históricos de los cinco casos siguen existiendo en HEAD, pero **no se certifican como una suite actual verde**. Los adaptadores y pruebas actuales conservados son los que se deben usar para este estado. CI todavía no ejecuta esa suite explícitamente; no se cambió el workflow para añadirla.

### Workflow y configuración contemplados

| Archivo ya versionado | Verificación / papel |
|---|---|
| .github/workflows/nextjs.yml | Presente desde HEAD en la copia; Node 24, npm ci, npx next build, artefacto out y Actions de Pages. Push automático sólo a master; workflow_dispatch permite despliegue manual. No es una preview |
| next.config.ts | output export, images.unoptimized y basePath calculado desde GITHUB_REPOSITORY; build comprobado con /Chiks-web |
| package.json | Build/postbuild y versiones existentes; sin cambios pendientes que falten stagear |
| scripts/fix-static-segment-paths.mjs | Presente en HEAD y ejecutado por npm run build local. CI Linux invoca Next directamente y no dispara ese hook npm |
| .gitignore | Excluye dependencias, cachés, out y archivos de entorno; no se propone usar -f |

No se añadieron estos archivos al bloque de 71 porque **ya están en HEAD y no tienen cambios**; omitirlos del staging no los elimina del repositorio. La variable pública NEXT_PUBLIC_WHATSAPP_NUMBER sigue contemplada por el workflow y el código conserva el número comercial 5491163372060 como respaldo para una variable vacía. No se cambió WhatsApp ni la configuración comercial.

**Límite:** se verificaron archivos/configuración y exportación local en Windows, no una ejecución nueva de Actions en Linux ni los ajustes administrativos/permisos efectivos de Pages en GitHub. No hubo commit, push ni deploy. Confirmar una publicación real requiere su tarea autorizada y la comprobación pública posterior; esta verificación no simula ese resultado.

### Evidencia y riesgos restantes

El único cambio posterior al build aislado es el texto de este Markdown, fuera de la aplicación y de out; el código y el lock verificados no cambiaron. No se repitió el build por esa actualización documental.

Los registros de instalación, compilación, dos pruebas puras y verificacion-seleccion.json permanecen en la carpeta temporal laschikas-cierre8-RMEsEM bajo TEMP. No se agregan como nuevos archivos al repositorio. El único archivo del proyecto actualizado en esta ejecución es este manifiesto; no se editaron los ocho originales.

Persisten únicamente límites conocidos de este cierre: mantenimiento de runners históricos, enlaces de documentación histórica previa, elección opcional de compartir más pautas/anexos y validación real de Actions/Pages cuando se autorice publicar. **Ninguno requiere una intervención del usuario para mantener la selección definitiva de 71 archivos.**

## 10. Preservación del cierre

**Comprobación final ejecutada:** se compararon los 1.330 archivos preexistentes: sólo cambió este manifiesto; ninguno desapareció y no se incorporaron archivos nuevos al proyecto. Rama y HEAD intactos, índice idéntico y vacío. Se verificaron las 640 rutas clasificadas sin duplicados, las 71 rutas literales de staging sin cambios y los ocho casos reclasificados como conservar localmente. No se ejecutó git add, commit, push ni deploy.
