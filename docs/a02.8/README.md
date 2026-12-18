# A02.8 — Imágenes IA del catálogo

Implementado en rama **desarrollo**, base **945c0aa**, para revisión visual. Sin commit, push ni deploy.

## Abrir y resultado

Abrir [el catálogo local](http://localhost:3000/productos), con el servidor habitual iniciado mediante `npm run dev`. Las **23 tarjetas** utilizan imágenes fotográficas generadas con IA. Conservan sus nombres, enlaces, orden, categorías, flechas y los dos indicadores de Banderas. No se incorporaron descripciones.

Se agregó una sola aclaración después de la grilla activa: «Imágenes ilustrativas. Los productos y sus características están sujetos a confirmación.». No afirma disponibilidad, modelos ni materiales ofrecidos.

## Dirección artística y evaluación

Fotografía comercial realista, cuadrada, fondo continuo gris muy claro, luz difusa superior izquierda, sombras de contacto suaves, textiles azul grisáceo y objetos blancos/neutros. Sin textos, logos, marcas, personas ni atribución a trabajos de Las Chikas. Objetos completos con margen de seguridad y predominio aproximado del 75–85 % cuando la geometría lo permite. Banderas y banners conservan su silueta vertical; lona y vehículo conservan todo el ancho. Aplicaciones gráficas con contexto mínimo anónimo.

Se aplicaron las pautas documentadas de Impeccable para critique, layout, polish, adapt y audit: reconocimiento de siluetas, separación producto/fondo, consistencia de iluminación, lectura junto al título, teclado y responsive. El lanzador de Impeccable no estuvo disponible en esta sesión; no se simularon comandos ni puntuaciones automáticas. La evaluación visual se realizó sobre las imágenes y el catálogo renderizado; no sustituye una prueba con clientes.

- **Gorra, hoodie y lona:** se reutilizaron los tres másteres de A02.7 después de revisarlos. La lona mantiene los cuatro bordes completos.
- **Taza:** edición real mediante el generador para oscurecer moderadamente el fondo gris y definir asa/sombra; la taza continúa blanca. Su fondo es algo más oscuro que el resto por este ajuste de contraste.
- **Marquesina:** la primera generación parecía un toldo textil; se contrastó con `catalogEntries` (frentes comerciales metálicos) y se editó a cartelería rígida. La variante descartada se conserva en [revisiones](revisiones/marquesinas-v1.png).
- **Microperforado, vinilo y vidriera:** se diferencian mediante perforaciones sobre vidrio, lámina adhesiva con soporte y aplicación gráfica sobre cristal, respectivamente. Los detalles finos del microperforado pierden definición en 68 px; el formato general y el título siguen siendo el apoyo principal.
- **Backlite:** soporte traslúcido con iluminación solo como contexto, sin afirmar que se venda una caja de luz.
- El kit corporativo es ilustrativo: la composición de los artículos no constituye una oferta confirmada.

## Generación y archivos fuente

Herramienta utilizada: **image_gen nativa**, sin servicios externos configurados, API keys ni dependencias nuevas. Se crearon 19 productos faltantes y una nueva versión de Tazas; hubo una corrección adicional de Marquesinas. Tres imágenes seleccionadas se reutilizaron de A02.7. Total integrado: **23 imágenes IA reales**.

Los 20 PNG seleccionados nuevos están en [originales](originales/). Los tres PNG reutilizados permanecen en `docs/a02.7/muestras/`. Los másteres son de 1254 × 1254 px. [generacion.json](generacion.json) registra prompts y referencias locales; [imagenes.json](imagenes.json) registra rutas, pesos, dimensiones y SHA-256 de los archivos finales. No se eliminaron fotografías originales ni se modificaron las muestras A02.7.

Conversión solicitada realizada con Sharp **ya instalado**: WebP, 384 × 384 px, calidad 82, esfuerzo 6, sin recortar ni estirar. Solo cambia tamaño/formato; las correcciones de contenido se hicieron con image_gen. El script [preparar-imagenes.mjs](preparar-imagenes.mjs) reproduce la conversión desde las fuentes locales y el mapa tipado. Peso total: **139.620 bytes (136.35 KiB)**. Máximo individual: **24.694 bytes**. Las 23 suman 139.6 KB decimales; no se envían los PNG máster a las tarjetas.

| Producto exacto | Slug | Archivo | Resolución | Peso | Procedencia |
| --- | --- | --- | --- | ---: | --- |
| Remeras Personalizadas | `remeras-personalizadas` | [WebP](../../public/images/catalogo/guias/remeras-personalizadas.webp) | 384 × 384 | 4.89 KiB | Nueva generación |
| Camperas | `camperas` | [WebP](../../public/images/catalogo/guias/camperas.webp) | 384 × 384 | 6.54 KiB | Nueva generación |
| Conjuntos Deportivos | `conjuntos-deportivos` | [WebP](../../public/images/catalogo/guias/conjuntos-deportivos.webp) | 384 × 384 | 6.19 KiB | Nueva generación |
| Gorras | `gorras` | [WebP](../../public/images/catalogo/guias/gorras.webp) | 384 × 384 | 5.51 KiB | A02.7 reutilizada |
| Tazas | `tazas` | [WebP](../../public/images/catalogo/guias/tazas.webp) | 384 × 384 | 2.47 KiB | Nueva versión corregida |
| Buzos y Hoodies | `buzos-y-hoodies` | [WebP](../../public/images/catalogo/guias/buzos-y-hoodies.webp) | 384 × 384 | 5.59 KiB | A02.7 reutilizada |
| Llaveros | `llaveros` | [WebP](../../public/images/catalogo/guias/llaveros.webp) | 384 × 384 | 4.32 KiB | Nueva generación |
| Neceseres | `neceseres` | [WebP](../../public/images/catalogo/guias/neceseres.webp) | 384 × 384 | 5.88 KiB | Nueva generación |
| Banderas · General | `banderas` | [WebP](../../public/images/catalogo/guias/banderas.webp) | 384 × 384 | 2.94 KiB | Nueva generación |
| Regalos Empresariales | `regalos-empresariales` | [WebP](../../public/images/catalogo/guias/regalos-empresariales.webp) | 384 × 384 | 5.81 KiB | Nueva generación |
| Botineros | `botineros` | [WebP](../../public/images/catalogo/guias/botineros.webp) | 384 × 384 | 5.34 KiB | Nueva generación |
| Mochilas | `mochilas` | [WebP](../../public/images/catalogo/guias/mochilas.webp) | 384 × 384 | 6.36 KiB | Nueva generación |
| Toallones | `toallones` | [WebP](../../public/images/catalogo/guias/toallones.webp) | 384 × 384 | 15.16 KiB | Nueva generación |
| Banderas · Para clubes | `banderas-deportivas` | [WebP](../../public/images/catalogo/guias/banderas-deportivas.webp) | 384 × 384 | 3.25 KiB | Nueva generación |
| Lonas | `lonas` | [WebP](../../public/images/catalogo/guias/lonas.webp) | 384 × 384 | 2.72 KiB | A02.7 reutilizada |
| Banners | `banners` | [WebP](../../public/images/catalogo/guias/banners.webp) | 384 × 384 | 2.59 KiB | Nueva generación |
| Vinilos | `vinilos` | [WebP](../../public/images/catalogo/guias/vinilos.webp) | 384 × 384 | 3.50 KiB | Nueva generación |
| Microperforados | `microperforados` | [WebP](../../public/images/catalogo/guias/microperforados.webp) | 384 × 384 | 24.12 KiB | Nueva generación |
| Backlite | `backlite` | [WebP](../../public/images/catalogo/guias/backlite.webp) | 384 × 384 | 2.74 KiB | Nueva generación |
| Marquesinas | `marquesinas` | [WebP](../../public/images/catalogo/guias/marquesinas.webp) | 384 × 384 | 3.32 KiB | Nueva versión corregida |
| Vidrieras | `vidrieras` | [WebP](../../public/images/catalogo/guias/vidrieras.webp) | 384 × 384 | 4.24 KiB | Nueva generación |
| Ploteo Vehicular | `ploteo-vehicular` | [WebP](../../public/images/catalogo/guias/ploteo-vehicular.webp) | 384 × 384 | 10.13 KiB | Nueva generación |
| Stands y Cartelería | `stands-y-carteleria` | [WebP](../../public/images/catalogo/guias/stands-y-carteleria.webp) | 384 × 384 | 2.75 KiB | Nueva generación |

## Integración y archivos de código

- `src/data/catalogGuideImages.ts`: mapa completo tipado como `Record<CatalogProductSlug, CatalogPhoto>`, imports estáticos, alt descriptivos y `illustrative: true`.
- `src/data/catalogMosaic.ts`: asigna ese mapa exclusivamente a las miniaturas; no cambia las fotos canónicas de `catalogEntries`, `productImages` o `visualAssets` ni los covers del mosaico izquierdo.
- `src/components/CatalogMosaic.tsx`: clase específica para la guía IA y una aclaración común. Conserva Link, los controles de categorías y el pictograma anterior como respaldo ante fallo de carga.
- `src/components/CatalogMosaic.module.css`: fondo neutro de miniatura y `object-fit: contain`, sin zoom. Se retiraron los antiguos recortes particulares de Remeras y Tazas. Dimensiones de tarjetas y marcos intactas.
- `public/images/catalogo/guias/`: 23 WebP con slugs existentes.

Los imports estáticos y next/image conservan la compatibilidad con la exportación y basePath. Se cargan únicamente las miniaturas de la categoría renderizada; no hay servicios de transformación en ejecución. Los originales del mosaico izquierdo siguen mostrándose como antes.

## Capturas antes y después

| Categoría | Antes escritorio | Después escritorio | Antes celular | Después celular |
| --- | --- | --- | --- | --- |
| Indumentaria | [1440](capturas/antes-indumentaria-1440.png) | [1440](capturas/despues-indumentaria-1440.png) | [390](capturas/antes-indumentaria-390.png) | Comprobada a 320/390; sin captura adicional |
| Merchandising | [1440](capturas/antes-merchandising-1440.png) | [1440](capturas/despues-merchandising-1440.png) | [390](capturas/antes-merchandising-390.png) | [390](capturas/despues-merchandising-390.png) |
| Gráfica | [1440](capturas/antes-grafica-1440.png) | [1440](capturas/despues-grafica-1440.png) | [390](capturas/antes-grafica-390.png) | [390](capturas/despues-grafica-390.png) |

Las capturas son de la vista real, sin componer imágenes nuevas ni sustituir recursos durante la prueba.

## Verificaciones y límites

| Verificación ejecutada | Resultado |
| --- | --- |
| Tres categorías a 320, 390, 768, 1024 y 1440 px (15 vistas) | Correcto: 23 guías cargadas, sin errores de imagen, deformaciones, zoom ni desbordes |
| Nombres, IDs y href contra el estado anterior | Exactamente conservados |
| 23 enlaces a fichas | HTTP 200 |
| Cambio de categoría con teclado, foco visible y Enter en tarjeta | Correcto |
| Texto «Sin foto» | Ausente |
| TypeScript, `npx tsc --noEmit` | Correcto |
| ESLint de componentes/datos A02.8 y scripts de esta etapa | Correcto |
| ESLint general | Error preexistente en `docs/a02/preview.mjs:19`: `@next/next/no-assign-module-variable`. Archivo intacto; no se corrigió fuera de alcance |
| Build estático con `GITHUB_ACTIONS=true`, `GITHUB_REPOSITORY=F3l1P3-F4/Chiks-web` | Correcto: 48 páginas generadas y postbuild, 44 nombres de segmentos normalizados |
| Navegador sobre la exportación con /Chiks-web | Correcto: las tres categorías, 23 imágenes, 23 enlaces y teclado, sin excepciones JS |
| Hashes de 139 archivos iniciales en src y public/images | Solo cambiaron los tres archivos previstos; las fotos originales y el código de fichas, R4, Inicio, Header y Footer permanecen intactos |

El primer intento de build no pudo descargar Inter por la conexión restringida; se repitió con acceso a la tipografía existente y pasó. No se modificó la fuente ni la configuración. [pruebas.json](pruebas.json), [pruebas-produccion.json](pruebas-produccion.json) y [conservacion.json](conservacion.json) contienen la evidencia. [comprobar.mjs](comprobar.mjs) reutiliza el cliente CDP de la prueba existente F04 sin ejecutar su circuito comercial ni tocar sus datos. No se repitieron auditorías de fichas o presupuestos: el alcance se verificó también mediante conservación del código.

Los cambios locales previos, incluido AGENTS.md, se conservaron. No se modificaron SEO, rutas, slugs, categorías, Mi consulta, Remeras, Lonas, F04 ni las fotografías de fichas y trabajos.

## Pendiente y detención

No hay imágenes pendientes de generar o integrar en estas 23 tarjetas. Queda **tu revisión visual** de la serie y la validación comercial de modelos, materiales y representatividad; estas guías no confirman disponibilidad. El fallo previo de ESLint general queda documentado, sin corregir archivos ajenos. A02.8 se detiene aquí, sin iniciar A03 ni realizar commit, push o deploy.
