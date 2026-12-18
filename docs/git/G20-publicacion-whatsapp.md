# A11.1 + G20 — WhatsApp y publicación de la versión actual

## Publicación comprobada

- Fecha: 18 de diciembre de 2026, Argentina.
- Repositorio: https://github.com/F3l1P3-F4/Chiks-web.
- Rama de trabajo y respaldo: `desarrollo`.
- Commit publicado: **[`11fa52177390fd23fdc835b8d875b9de67f0cf69`](https://github.com/F3l1P3-F4/Chiks-web/commit/11fa52177390fd23fdc835b8d875b9de67f0cf69)**.
- Mensaje: `feat: publicar carrusel, galerias y WhatsApp comercial G20`.
- Rama de publicación: `master`, avanzada directamente desde `9975f07` a `11fa521` después de respaldar `desarrollo`; sin merge, force push ni reescritura.
- Workflow existente: `.github/workflows/nextjs.yml`, Node 24, exportación estática y entorno `github-pages` autorizado para `master`.
- GitHub Actions: **[50350586765](https://github.com/F3l1P3-F4/Chiks-web/actions/runs/50350586765)**, estado **completed**, conclusión **success**.
- URL pública: **https://f3l1p3-f4.github.io/Chiks-web/**.

La publicación se confirmó mediante Actions y pruebas posteriores en esa URL, no solamente por el resultado del push. Los informes A06.3, A07.2 y A11.1 describen el trabajo local de esas etapas; este registro documenta su respaldo y publicación posterior autorizada.

## Inspección y respaldo

Se confirmó el repositorio local `C:\Users\Felo\Desktop\LasChikas`, la rama `desarrollo`, el estado, el remoto y el historial. `git fetch origin` confirmó `origin/desarrollo` en `d2a4acc` y `origin/master` en `9975f07`, sin divergencias ni cambios remotos inesperados. Antes del push de publicación se verificó nuevamente que `master` no hubiera cambiado y que fuera ancestro de la revisión nueva.

Se seleccionaron 34 archivos de las etapas vigentes: carrusel de Soluciones A06.3, actualización de galerías A07.2 e integración de WhatsApp A11.1, más sus pruebas y documentación. Se revisaron el diff preparado y patrones de secretos; no se detectaron credenciales ni se incorporaron archivos de entorno, datos privados de clientes, dependencias instaladas o compilaciones.

Los datos de las pruebas son sintéticos. Se excluyeron `AGENTS.md`, logs, capturas antiguas y materiales históricos ajenos, conservándolos localmente. No se añadieron fotografías nuevas de trabajos ni se inventaron proyectos. La versión sigue siendo preliminar para revisión; no certifica autorizaciones comerciales pendientes de las fotografías existentes.

El informe y las evidencias posteriores al despliegue se respaldan en un commit documental adicional de `desarrollo`. Esa diferencia respecto de `master` es documentación, no código de la aplicación, y no requiere otro despliegue idéntico. La rama activa local permanece en `desarrollo`; no se cambia ni se fuerza la rama local `master`.

## WhatsApp

La implementación existente ya resolvía revisión, consentimiento, codificación del mensaje y conservación de selecciones. No fue necesario reconstruirla ni modificar configuradores.

- Destinatario: **`5491163372060`** — **+54 9 11 6337-2060**.
- Fuente predeterminada pública: `COMMERCIAL_WHATSAPP_NUMBER` en `src/lib/whatsapp.ts`.
- La variable opcional `NEXT_PUBLIC_WHATSAPP_NUMBER` continúa siendo compatible. La consulta remota de configuración no encontró un valor que la reemplace; el build se probó con esa variable vacía.
- Acción principal: **Enviar consulta por WhatsApp**, disponible después de revisar y aceptar el consentimiento.
- Mensaje: productos, cantidades, personalizaciones, talles, ubicación del diseño, observaciones individuales, datos del cliente y comentario general.
- Los productos no se borran al activar el enlace ni al copiar el resumen.
- La consulta vacía no habilita datos personales ni acciones de WhatsApp.
- Si el resumen supera el umbral de URL existente, se copia completo y se abre el chat sin texto para pegarlo manualmente. No se trunca el mensaje.

**Abrir el chat no envía el mensaje. El cliente debe confirmar Enviar desde WhatsApp.** No existe procesamiento automático de pedidos ni confirmación falsa de recepción.

### Alcance de la prueba de apertura

Las pruebas de navegador activaron el enlace con Enter y comprobaron el destino exacto y la igualdad del mensaje; la navegación externa se interceptó para no abrir una sesión de WhatsApp con datos de prueba. Un bloqueo de red adicional protege contra solicitudes accidentales desde ese recorrido.

Por separado, se solicitó la URL pública `wa.me` con texto sintético y sin seguir automáticamente la navegación: respondió **HTTP 302** hacia **`api.whatsapp.com`**, conservando el teléfono `5491163372060` y exactamente el texto solicitado. Esa petición de red no envía un mensaje de chat.

No se inició sesión, no se pulsó Enviar ni se verificó una recepción comercial real. Tampoco se certifica el comportamiento de la aplicación instalada en cada sistema operativo; la derivación a Web o aplicación depende de WhatsApp y del dispositivo.

## Pruebas previas a publicar

| Comprobación | Resultado |
| --- | --- |
| ESLint de `src` y `scripts` | Correcto. |
| TypeScript | Correcto, incluido el build. |
| Compilación con `/Chiks-web` | Correcta, 53 páginas estáticas. |
| Postbuild | Correcto, 49 nombres de segmentos normalizados. |
| `test-consultation-request.mjs` | Normalización, destinatario comercial, mensaje exacto, validaciones y alternativa extensa correctos. |
| `test-guided-consultation.mjs` | 15 pruebas correctas: persistencia, edición, eliminación, conflictos, privacidad, configuraciones y mensaje único. |
| `test-a111.mjs --production` | Un producto y varios productos, en 1440 y 390 px; destinatario, texto, consentimiento, copia y persistencia correctos. Consulta vacía y mensaje extenso comprobados. |
| Configuración de GitHub Pages | Workflow y entorno existentes conservados; `master` autorizado; número remoto compatible. |

La aplicación y los scripts pasan ESLint. Se conserva el error histórico del lint global en `docs/a02/preview.mjs` registrado en G19; no se presenta como solucionado ni se modificó ese prototipo ajeno.

Evidencia local de WhatsApp: [pruebas.json](../a11/a11.1/pruebas.json). Las pruebas específicas vigentes de [A06.3](../a06/a06.3.md) y [A07.2](../a07/a07.2.md) también forman parte del respaldo.

## Verificación posterior en GitHub Pages

Se utilizó un único Chromium de perfil temporal y datos sintéticos, sin tocar el almacenamiento ni la sesión de navegación del usuario.

| Área | Resultado público |
| --- | --- |
| Catálogo | Tres categorías, en 1440 y 390 px: seis comprobaciones. Agrupaciones informativas conservadas. |
| Fichas | Las 23 rutas respondieron HTTP 200. |
| Soluciones | Cinco perfiles en ambos anchos: diez comprobaciones. Flechas y puntos funcionales; distribución 3/1; Microperforados excluido de Obras. |
| Trabajos y galerías | Cinco destinos y regreso en ambos anchos: diez recorridos. Mensaje provisional exacto y botón de regreso presentes. |
| Recursos estáticos | 28 recursos distintos respondieron HTTP 200, conservando `/Chiks-web`. |
| Mi consulta con un producto | Comprobada en 1440 y 390 px: destinatario y mensaje correctos; productos conservados al activar la acción y recargar. |
| Mi consulta con varios productos | Dos productos con cantidades 20 y 30, personalización y observaciones completas, en ambos anchos. |
| Consulta vacía | Sin formulario personal ni acción de WhatsApp, en ambos anchos. |
| Mensaje extenso | Copia completa, chat sin texto al mismo destinatario y conservación de productos. |
| Privacidad y consentimiento | Datos personales fuera de localStorage/sessionStorage; un cambio posterior invalida la revisión autorizada. |
| Errores y desbordes | Sin errores de consola ni excepciones; sin desbordamiento horizontal en los recorridos. |

Evidencias públicas:

- [Catálogo, Soluciones, Trabajos, rutas y recursos](g20/pruebas-publicas.json).
- [Mi consulta y WhatsApp público](../a11/a11.1/pruebas-publicas-g20.json).

### Repetir las pruebas públicas

Con un único Chromium de pruebas aislado y CDP disponible:

```powershell
$env:F04_CDP_URL='http://127.0.0.1:9396'
node scripts/test-g20-public.mjs
node scripts/test-a111.mjs --public
```

La primera prueba navega sólo por la web publicada; la segunda utiliza exclusivamente datos sintéticos e intercepta los clics de WhatsApp. No ejecutan despliegues ni envíos.

## Pendientes y estado final

- La recepción de un mensaje comercial real queda sin probar, por la instrucción expresa de no realizar envíos reales.
- Las cinco galerías continúan provisionales, sin proyectos inventados, `noindex` y fuera del sitemap; requieren fotografías y autorizaciones comerciales.
- La autorización comercial de las fotografías existentes del portafolio sigue pendiente de confirmación, como documenta G19; no se añadieron nuevas fotografías de trabajos en esta publicación.
- Se conservan localmente los pendientes históricos y `AGENTS.md`, fuera de los commits de esta tarea.
- Hosting, dominio, `SITE_URL`, `basePath`, dependencias y diseños aprobados permanecen sin modificaciones de G20.

La revisión funcional `11fa521` está respaldada y publicada correctamente. Las evidencias y este registro se guardan en `desarrollo`; no se iniciaron otras etapas.

## Archivos del commit funcional

- `docs/a06/a06.3.md`
- `docs/a06/a06.3/capturas/a06.3-1440.png`
- `docs/a06/a06.3/capturas/a06.3-390.png`
- `docs/a06/a06.3/capturas/a06.3-obras-1440.png`
- `docs/a06/a06.3/movimiento.json`
- `docs/a06/a06.3/movimiento/normal/antes.png`
- `docs/a06/a06.3/movimiento/normal/paso-0.png`
- `docs/a06/a06.3/movimiento/normal/paso-1.png`
- `docs/a06/a06.3/movimiento/normal/paso-2.png`
- `docs/a06/a06.3/movimiento/reducido/antes.png`
- `docs/a06/a06.3/movimiento/reducido/paso-0.png`
- `docs/a06/a06.3/movimiento/reducido/paso-1.png`
- `docs/a06/a06.3/movimiento/reducido/paso-2.png`
- `docs/a06/a06.3/pruebas.json`
- `docs/a07/a07.2.md`
- `docs/a07/a07.2/capturas/galeria-provisional-1440.png`
- `docs/a07/a07.2/capturas/galeria-provisional-320.png`
- `docs/a07/a07.2/pruebas-produccion.json`
- `docs/a11/a11.1.md`
- `docs/a11/a11.1/pruebas.json`
- `scripts/test-a061.mjs`
- `scripts/test-a063.mjs`
- `scripts/test-a072.mjs`
- `scripts/test-a111.mjs`
- `scripts/test-consultation-request.mjs`
- `scripts/test-g20-public.mjs`
- `src/app/trabajos-realizados/Portfolio.module.css`
- `src/app/trabajos-realizados/[categoria]/page.tsx`
- `src/components/ConsultationRequest.tsx`
- `src/components/SolutionProductsCarousel.tsx`
- `src/components/SolutionsExplorer.module.css`
- `src/components/SolutionsExplorer.tsx`
- `src/data/solutionDiscovery.ts`
- `src/lib/whatsapp.ts`
