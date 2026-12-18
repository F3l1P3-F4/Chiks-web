# G19 — Respaldo y publicación preliminar

**Fecha de verificación:** 18 de diciembre de 2026 (Argentina).

**Repositorio local:** `C:\Users\Felo\Desktop\LasChikas`.

**Remoto:** https://github.com/F3l1P3-F4/Chiks-web.git.

**Rama de trabajo:** `desarrollo`.

## Resultado y alcance

La versión funcional actual ya quedó respaldada y publicada durante la ejecución inmediatamente anterior a este pedido. G19 verificó ese resultado y completa el registro; no modifica código ni vuelve a desplegar una aplicación idéntica.

- Commit funcional: [`9975f0789a5ed1f28b508086e949f1492bb1654a`](https://github.com/F3l1P3-F4/Chiks-web/commit/9975f0789a5ed1f28b508086e949f1492bb1654a).
- Mensaje: `feat: respaldar catalogo, soluciones y trabajos actualizados`.
- Respaldo: `origin/desarrollo`.
- Rama de publicación: `origin/master`, avanzada al mismo commit sin merge, force push ni reescritura.
- Workflow: `.github/workflows/nextjs.yml`, activado por push a `master`.
- GitHub Actions: [ejecución 50323802949](https://github.com/F3l1P3-F4/Chiks-web/actions/runs/50323802949), **completed / success**, correspondiente exactamente al commit funcional. Actualización remota del resultado: `2026-12-18T15:13:57Z`.
- URL pública: **https://f3l1p3-f4.github.io/Chiks-web/**.

Es una versión preliminar para revisión de Aldana y Karina, no una aprobación comercial definitiva. Incluye Inicio, Catálogo, 23 productos, navegación, Soluciones, Trabajos en su estado actual, Nosotros, FAQ, Contacto, Mi consulta y configuradores existentes.

## Verificación de Git

Se confirmó ubicación, rama, historial, estado, remoto y workflow; se ejecutó `git fetch origin`. Al comenzar G19, `HEAD`, `origin/desarrollo` y `origin/master` coincidían en `9975f07`, sin commits remotos funcionales pendientes de integrar ni conflictos.

La rama local `master` permanece en `ec0626c`, 19 commits detrás de `origin/master`; no se cambió de rama ni se alteró esa referencia local. Esto no afecta la publicación, que usa la rama remota.

El único cambio documental nuevo de G19 es este informe, respaldado en `desarrollo` mediante el commit con mensaje `G19: respaldo de avance web y preparación de vista preliminar`. No necesita otro despliegue: no hay diferencias de aplicación entre la versión respaldada y la publicada. Su hash documental se informa al terminar la tarea; no se intenta insertar el hash de un commit dentro de sí mismo.

## Archivos respaldados y privacidad

El commit funcional incorporó 272 archivos: 30 de código de aplicación, 24 recursos visuales locales, nueve scripts y 209 archivos de documentación, prototipos y evidencia de estas etapas. Incluye los recursos necesarios del catálogo y el portafolio; no depende de archivos personales externos para servir la web.

Antes del respaldo se revisaron los cambios y una selección explícita de archivos. La búsqueda de patrones de credenciales y nombres sensibles no detectó secretos en esa selección; no se incorporaron `.env`, claves privadas, bases de datos, dependencias instaladas ni compilaciones. Las pruebas de consultas utilizan datos sintéticos. Esto no equivale a una certificación exhaustiva de todos los archivos históricos del repositorio.

G19 agrega exclusivamente este Markdown, sin datos personales. Se conservan localmente y fuera del respaldo nuevo `AGENTS.md`, logs, capturas antiguas y otros materiales históricos ajenos. No se eliminó ni descartó ningún pendiente.

## Verificaciones técnicas de la revisión publicada

Se reutilizaron las pruebas ejecutadas inmediatamente antes de G19 sobre el mismo código: la comparación de `src`, `public`, `scripts`, dependencias, `next.config.ts` y workflow no encontró modificaciones posteriores. No se repitió un build sin cambios.

| Comprobación | Resultado |
| --- | --- |
| `npx tsc --noEmit` | Correcto. También pasó TypeScript durante el build. |
| `npx eslint src scripts` | Correcto. |
| `npm run lint` completo | Error previo en `docs/a02/preview.mjs:19`, regla `@next/next/no-assign-module-variable`. Es un prototipo histórico fuera de la exportación; no se corrigió como parte de este respaldo. |
| Build con `GITHUB_ACTIONS=true` y `GITHUB_REPOSITORY=F3l1P3-F4/Chiks-web` | Correcto: 53 páginas estáticas, prefijo `/Chiks-web`. |
| Postbuild local | Correcto: 49 nombres de segmentos normalizados. |
| Build y despliegue en GitHub Actions | Ambos correctos para `9975f07`. |
| Navegación exportada | 23 productos, tres categorías directas y ocho páginas antiguas comprobadas; sin errores del navegador. |
| Soluciones exportada | Diez selecciones y 20 destinos correctos. |
| Mosaico de Trabajos exportado | Cinco galerías, hover, teclado y accesos táctiles correctos. |
| Consultas y mensaje | 15 pruebas de persistencia, configuraciones, conflictos y mensaje único correctas; pruebas de WhatsApp sin envíos externos. |
| SEO exportado | 44 páginas, 43 entradas de sitemap, 57 enlaces y 41 recursos comprobados; sin títulos o descripciones duplicados. |
| Hidratación en la URL pública, 390 y 1440 px | 18 casos y 23 enlaces correctos; cero discrepancias, errores de consola, advertencias o excepciones. |

La primera compilación local sin acceso de red no pudo descargar Inter. La repetición con acceso a Google Fonts pasó; no se alteraron la tipografía ni las dependencias para resolver una limitación del entorno.

## Validación pública adicional de G19

Se solicitaron nuevamente las páginas y sus recursos después de confirmar el resultado de Actions:

| Sección | Ruta | HTTP |
| --- | --- | --- |
| Inicio | `/Chiks-web/` | 200 |
| Catálogo | `/Chiks-web/productos` | 200 |
| Soluciones | `/Chiks-web/soluciones` | 200 |
| Trabajos realizados | `/Chiks-web/trabajos-realizados` | 200 |
| Nosotros | `/Chiks-web/nosotros` | 200 |
| Preguntas frecuentes | `/Chiks-web/faq` | 200 |
| Contacto | `/Chiks-web/contacto` | 200 |
| Mi consulta | `/Chiks-web/mi-consulta` | 200 |

Los **35 recursos estáticos distintos** referenciados por esas páginas respondieron HTTP 200 y conservaron `/Chiks-web/_next/`. No se encontraron 404 en ese conjunto. La comprobación inmediatamente anterior también validó las 23 fichas, cinco galerías y 17 imágenes públicas. No se afirma haber rastreado todos los enlaces externos.

Se conservan `output: 'export'`, el `basePath` existente y `SITE_URL`. No se modificaron hosting, dominio, workflow ni reglas del entorno `github-pages`.

## Fotografías y pendientes comerciales

La foto de construcción de Inicio tiene procedencia y licencia documentadas en [obra-inicio.md](../recursos/obra-inicio.md) y se muestra como referencia. Las imágenes IA del catálogo se identifican como ilustrativas.

La auditoría [A07.1](../a07/a07.1.md) dejó pendiente confirmar autoría, rol de Las Chikas y autorización comercial de las cinco fotografías del portafolio:

- `public/images/productos/indumentaria-corporativa.webp`.
- `public/images/optimizadas/vidriera.webp`.
- `public/images/trabajos/trabajo-03-stand.webp`.
- `public/images/productos/ploteo-vehicular.webp`.
- `public/images/optimizadas/merchandising.webp`.

No hay constancia en los archivos revisados de una prohibición concreta de uso, pero tampoco se certifica autorización por el hecho de que sean archivos locales o ya estén publicados. G19 no ejecuta un nuevo despliegue ni elimina o reemplaza esas fotografías. Su autorización debe confirmarse con Aldana y Karina antes de considerar aprobada la publicación comercial o de realizar una nueva publicación que dependa de esa aprobación.

Otros pendientes:

- Número comercial de WhatsApp y prueba de recepción real. No se simuló recepción ni se enviaron consultas.
- Fotografías autorizadas para las cinco galerías específicas, actualmente en preparación, `noindex` y fuera del sitemap.
- Validación comercial de preferencias y características; no se presentan como disponibilidad confirmada.
- Dominio definitivo y decisiones SEO asociadas.
- Error ESLint del prototipo histórico mencionado arriba.

## Estado final previsto para el respaldo documental

Rama activa `desarrollo`; informe G19 guardado en `origin/desarrollo`; aplicación pública en `master` conservada en `9975f07`. La diferencia nueva respecto de la rama publicada es únicamente este documento. Los cambios locales ajenos permanecen intactos; no se utilizó reset, clean, force push, squash ni reescritura del historial.

## Inventario del commit funcional

La lista siguiente corresponde a los archivos incorporados o modificados por `9975f07`, no a archivos nuevos de G19.

<details>
<summary>Listado completo: 272 archivos</summary>

- `docs/a02.2/servidor.mjs`
- `docs/a02.4/README.md`
- `docs/a02.4/capturas/integrado-grafica-1440.png`
- `docs/a02.4/capturas/integrado-indumentaria-1440.png`
- `docs/a02.4/capturas/integrado-indumentaria-390.png`
- `docs/a02.4/capturas/integrado-merchandising-1440.png`
- `docs/a02.4/capturas/produccion-grafica-1440.png`
- `docs/a02.4/capturas/produccion-indumentaria-1440.png`
- `docs/a02.4/capturas/produccion-indumentaria-390.png`
- `docs/a02.4/capturas/produccion-merchandising-1440.png`
- `docs/a02.4/capturas/prototipo-grafica-1440.png`
- `docs/a02.4/capturas/prototipo-indumentaria-1440.png`
- `docs/a02.4/capturas/prototipo-indumentaria-390.png`
- `docs/a02.4/capturas/prototipo-merchandising-1440.png`
- `docs/a02.4/desarrollo.json`
- `docs/a02.4/navegacion-produccion.json`
- `docs/a02.4/produccion.json`
- `docs/a02.4/visual-desarrollo.json`
- `docs/a02.4/visual-produccion.json`
- `docs/a02.6/README.md`
- `docs/a02.6/antes.json`
- `docs/a02.6/capturas/grafica-1440.png`
- `docs/a02.6/capturas/indumentaria-1440.png`
- `docs/a02.6/capturas/merchandising-1440.png`
- `docs/a02.6/capturas/merchandising-390.png`
- `docs/a02.6/pruebas.json`
- `docs/a02.7/README.md`
- `docs/a02.7/capturas/comparacion-1440.png`
- `docs/a02.7/capturas/comparacion-390.png`
- `docs/a02.7/comparacion-datos.js`
- `docs/a02.7/comparacion.css`
- `docs/a02.7/comparacion.js`
- `docs/a02.7/comprobar.mjs`
- `docs/a02.7/generacion.json`
- `docs/a02.7/index.html`
- `docs/a02.7/muestras/buzos-y-hoodies-ia-v1.png`
- `docs/a02.7/muestras/gorras-ia-v1.png`
- `docs/a02.7/muestras/lonas-ia-v1.png`
- `docs/a02.7/muestras/tazas-ia-v1.png`
- `docs/a02.7/plan-imagenes.json`
- `docs/a02.7/prompts-muestras.json`
- `docs/a02.7/pruebas.json`
- `docs/a02.7/servidor.mjs`
- `docs/a02.8/README.md`
- `docs/a02.8/antes.json`
- `docs/a02.8/capturas/antes-grafica-1440.png`
- `docs/a02.8/capturas/antes-grafica-390.png`
- `docs/a02.8/capturas/antes-indumentaria-1440.png`
- `docs/a02.8/capturas/antes-indumentaria-390.png`
- `docs/a02.8/capturas/antes-merchandising-1440.png`
- `docs/a02.8/capturas/antes-merchandising-390.png`
- `docs/a02.8/capturas/despues-grafica-1440.png`
- `docs/a02.8/capturas/despues-grafica-390.png`
- `docs/a02.8/capturas/despues-indumentaria-1440.png`
- `docs/a02.8/capturas/despues-merchandising-1440.png`
- `docs/a02.8/capturas/despues-merchandising-390.png`
- `docs/a02.8/comprobar.mjs`
- `docs/a02.8/conservacion.json`
- `docs/a02.8/documentar.mjs`
- `docs/a02.8/estado-inicial.json`
- `docs/a02.8/generacion.json`
- `docs/a02.8/imagenes.json`
- `docs/a02.8/originales/backlite.png`
- `docs/a02.8/originales/banderas-deportivas.png`
- `docs/a02.8/originales/banderas.png`
- `docs/a02.8/originales/banners.png`
- `docs/a02.8/originales/botineros.png`
- `docs/a02.8/originales/camperas.png`
- `docs/a02.8/originales/conjuntos-deportivos.png`
- `docs/a02.8/originales/llaveros.png`
- `docs/a02.8/originales/marquesinas.png`
- `docs/a02.8/originales/microperforados.png`
- `docs/a02.8/originales/mochilas.png`
- `docs/a02.8/originales/neceseres.png`
- `docs/a02.8/originales/ploteo-vehicular.png`
- `docs/a02.8/originales/regalos-empresariales.png`
- `docs/a02.8/originales/remeras-personalizadas.png`
- `docs/a02.8/originales/stands-y-carteleria.png`
- `docs/a02.8/originales/tazas.png`
- `docs/a02.8/originales/toallones.png`
- `docs/a02.8/originales/vidrieras.png`
- `docs/a02.8/originales/vinilos.png`
- `docs/a02.8/preparar-imagenes.mjs`
- `docs/a02.8/pruebas-produccion.json`
- `docs/a02.8/pruebas.json`
- `docs/a02.8/revisiones/marquesinas-v1.png`
- `docs/a03-a05/README.md`
- `docs/a03-a05/a03-a05.2.md`
- `docs/a03-a05/a03-a05.2/capturas/grafica-1440.png`
- `docs/a03-a05/a03-a05.2/capturas/grafica-390.png`
- `docs/a03-a05/a03-a05.2/capturas/indumentaria-1440.png`
- `docs/a03-a05/a03-a05.2/capturas/indumentaria-390.png`
- `docs/a03-a05/a03-a05.2/capturas/merchandising-1440.png`
- `docs/a03-a05/a03-a05.2/capturas/merchandising-390.png`
- `docs/a03-a05/a03-a05.2/conservacion.json`
- `docs/a03-a05/a03-a05.2/estado-inicial.json`
- `docs/a03-a05/a03-a05.2/modelo.json`
- `docs/a03-a05/a03-a05.2/pruebas.json`
- `docs/a03-a05/a03-a05.2b.md`
- `docs/a03-a05/a03-a05.2b/capturas/grafica-1440.png`
- `docs/a03-a05/a03-a05.2b/capturas/grafica-390.png`
- `docs/a03-a05/a03-a05.2b/capturas/indumentaria-1440.png`
- `docs/a03-a05/a03-a05.2b/capturas/indumentaria-390.png`
- `docs/a03-a05/a03-a05.2b/capturas/merchandising-1440.png`
- `docs/a03-a05/a03-a05.2b/capturas/merchandising-390.png`
- `docs/a03-a05/a03-a05.2b/conservacion.json`
- `docs/a03-a05/a03-a05.2b/estado-inicial.json`
- `docs/a03-a05/a03-a05.2b/pruebas-produccion.json`
- `docs/a03-a05/a03-a05.2b/pruebas.json`
- `docs/a03-a05/a03-a05.2c.md`
- `docs/a03-a05/a03-a05.2c/conservacion.json`
- `docs/a03-a05/a03-a05.2c/estado-inicial.json`
- `docs/a03-a05/a03-a05.2c/pruebas.json`
- `docs/a03-a05/a03-a05.4.md`
- `docs/a03-a05/a03-a05.4/conservacion.json`
- `docs/a03-a05/a03-a05.4/estado-inicial.json`
- `docs/a03-a05/a03-a05.4/hidratacion/pruebas.json`
- `docs/a03-a05/a03-a05.4/navegacion-antes.json`
- `docs/a03-a05/a03-a05.4/navegacion-desarrollo.json`
- `docs/a03-a05/a03-a05.4/navegacion-produccion.json`
- `docs/a03-a05/a03-a05.5.md`
- `docs/a03-a05/a03-a05.5/breadcrumb-antes.json`
- `docs/a03-a05/a03-a05.5/conservacion.json`
- `docs/a03-a05/a03-a05.5/estado-inicial.json`
- `docs/a03-a05/a03-a05.5/hidratacion/pruebas.json`
- `docs/a03-a05/a03-a05.5/navegacion-desarrollo.json`
- `docs/a03-a05/a03-a05.5/navegacion-produccion.json`
- `docs/a03-a05/a03-a05.5/prueba-carga-inicial.json`
- `docs/a03-a05/a03-a05.5/seo-desarrollo.json`
- `docs/a03-a05/a03-a05.5/seo-produccion.json`
- `docs/a03-a05/a03-a05.5/site-url.json`
- `docs/a03-a05/conservacion.json`
- `docs/a03-a05/estado-inicial.json`
- `docs/a03-a05/inventario-productos.md`
- `docs/a03-a05/inventario.json`
- `docs/a03-a05/referencias.json`
- `docs/a03-a05/rutas-y-referencias.md`
- `docs/a03-a05/seo-actual.json`
- `docs/a03-a05/verificaciones.json`
- `docs/a03.1/README.md`
- `docs/a03.1/auditar.mjs`
- `docs/a03.1/auditoria.json`
- `docs/a03.1/capturas/actual-indumentaria-1440.png`
- `docs/a03.1/capturas/actual-indumentaria-390.png`
- `docs/a03.1/capturas/actual-remeras-1440.png`
- `docs/a03.1/capturas/actual-remeras-390.png`
- `docs/a03.1/capturas/propuesta-a-1440.png`
- `docs/a03.1/capturas/propuesta-a-390.png`
- `docs/a03.1/capturas/propuesta-b-1440.png`
- `docs/a03.1/capturas/propuesta-b-390.png`
- `docs/a03.1/capturas/propuesta-c-1440.png`
- `docs/a03.1/capturas/propuesta-c-390.png`
- `docs/a03.1/comprobar-prototipos.mjs`
- `docs/a03.1/conservacion.json`
- `docs/a03.1/datos.json`
- `docs/a03.1/estado-inicial.json`
- `docs/a03.1/extraer-datos.mjs`
- `docs/a03.1/index.html`
- `docs/a03.1/interacciones-fichas.json`
- `docs/a03.1/interacciones-fichas.mjs`
- `docs/a03.1/prototipos.css`
- `docs/a03.1/prototipos.js`
- `docs/a03.1/pruebas-prototipos.json`
- `docs/a03.1/servidor.mjs`
- `docs/a06/a06.1-accesibilidad.json`
- `docs/a06/a06.1-antes.json`
- `docs/a06/a06.1-captura-320.json`
- `docs/a06/a06.1-capturas.json`
- `docs/a06/a06.1-conservacion.json`
- `docs/a06/a06.1-produccion.json`
- `docs/a06/a06.1-pruebas.json`
- `docs/a06/a06.1.md`
- `docs/a06/capturas/a06.1-1024.png`
- `docs/a06/capturas/a06.1-1440.png`
- `docs/a06/capturas/a06.1-320.png`
- `docs/a06/capturas/a06.1-390.png`
- `docs/a06/capturas/a06.1-768.png`
- `docs/a06/capturas/a06.1-antes-1440.png`
- `docs/a06/capturas/a06.1-antes-390.png`
- `docs/a06/capturas/a06.1-obras-1440.png`
- `docs/a06/capturas/a06.1-obras-390.png`
- `docs/a06/estado-inicial.json`
- `docs/a07/a07.1-conservacion.json`
- `docs/a07/a07.1-imagenes.json`
- `docs/a07/a07.1-pruebas.json`
- `docs/a07/a07.1.md`
- `docs/a07/a07.2.md`
- `docs/a07/a07.2/capturas.json`
- `docs/a07/a07.2/capturas/a07.2-1024.png`
- `docs/a07/a07.2/capturas/a07.2-1440.png`
- `docs/a07/a07.2/capturas/a07.2-320.png`
- `docs/a07/a07.2/capturas/a07.2-390.png`
- `docs/a07/a07.2/capturas/a07.2-768.png`
- `docs/a07/a07.2/capturas/a07.2-hover-1440.png`
- `docs/a07/a07.2/capturas/vista-inicial-1440.png`
- `docs/a07/a07.2/capturas/vista-inicial-390.png`
- `docs/a07/a07.2/conservacion.json`
- `docs/a07/a07.2/estado-inicial.json`
- `docs/a07/a07.2/pruebas-desarrollo.json`
- `docs/a07/a07.2/pruebas-produccion.json`
- `docs/a07/auditoria.mjs`
- `docs/a07/capturas/a07.1-1440.png`
- `docs/a07/capturas/a07.1-390.png`
- `docs/a07/estado-inicial.json`
- `docs/a07/inventario-visual.png`
- `docs/a07/referencias/a07-hover-enfoque.png`
- `docs/a07/referencias/a07-mosaico-asimetrico.png`
- `docs/publicaciones/catalogo-soluciones-trabajos.md`
- `docs/recursos/obra-inicio.md`
- `public/images/catalogo/guias/backlite.webp`
- `public/images/catalogo/guias/banderas-deportivas.webp`
- `public/images/catalogo/guias/banderas.webp`
- `public/images/catalogo/guias/banners.webp`
- `public/images/catalogo/guias/botineros.webp`
- `public/images/catalogo/guias/buzos-y-hoodies.webp`
- `public/images/catalogo/guias/camperas.webp`
- `public/images/catalogo/guias/conjuntos-deportivos.webp`
- `public/images/catalogo/guias/gorras.webp`
- `public/images/catalogo/guias/llaveros.webp`
- `public/images/catalogo/guias/lonas.webp`
- `public/images/catalogo/guias/marquesinas.webp`
- `public/images/catalogo/guias/microperforados.webp`
- `public/images/catalogo/guias/mochilas.webp`
- `public/images/catalogo/guias/neceseres.webp`
- `public/images/catalogo/guias/ploteo-vehicular.webp`
- `public/images/catalogo/guias/regalos-empresariales.webp`
- `public/images/catalogo/guias/remeras-personalizadas.webp`
- `public/images/catalogo/guias/stands-y-carteleria.webp`
- `public/images/catalogo/guias/tazas.webp`
- `public/images/catalogo/guias/toallones.webp`
- `public/images/catalogo/guias/vidrieras.webp`
- `public/images/catalogo/guias/vinilos.webp`
- `public/images/soluciones/obra-en-construccion-referencia.webp`
- `scripts/test-a024.mjs`
- `scripts/test-a026.mjs`
- `scripts/test-a03-a05-2.mjs`
- `scripts/test-a03-a05-2b.mjs`
- `scripts/test-a03-a05-4.mjs`
- `scripts/test-a03-a05-5.mjs`
- `scripts/test-a061.mjs`
- `scripts/test-a072.mjs`
- `scripts/test-catalog-hydration.mjs`
- `src/app/nosotros/page.tsx`
- `src/app/page.tsx`
- `src/app/productos/grafica/page.tsx`
- `src/app/productos/indumentaria/page.tsx`
- `src/app/productos/merchandising/page.tsx`
- `src/app/productos/page.tsx`
- `src/app/soluciones/Soluciones.module.css`
- `src/app/soluciones/page.tsx`
- `src/app/trabajos-realizados/Portfolio.module.css`
- `src/app/trabajos-realizados/[categoria]/page.tsx`
- `src/app/trabajos-realizados/page.tsx`
- `src/components/Breadcrumb.tsx`
- `src/components/CatalogMosaic.module.css`
- `src/components/CatalogMosaic.tsx`
- `src/components/CatalogProductPictogram.tsx`
- `src/components/Header.tsx`
- `src/components/SolutionCard.module.css`
- `src/components/SolutionCard.tsx`
- `src/components/SolutionsExplorer.module.css`
- `src/components/SolutionsExplorer.tsx`
- `src/components/WorkGallery.tsx`
- `src/components/WorkMosaic.module.css`
- `src/components/WorkMosaic.tsx`
- `src/data/catalogGuideImages.ts`
- `src/data/catalogMosaic.ts`
- `src/data/catalogNavigation.ts`
- `src/data/solutionDiscovery.ts`
- `src/data/solutionProfiles.ts`
- `src/data/workPortfolio.ts`
- `src/lib/catalogLinks.ts`

</details>
