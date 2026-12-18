import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import sharp from 'sharp';
const records=JSON.parse(await fs.readFile('docs/a02.8/imagenes.json','utf8'));
for(const r of records){const m=await sharp(r.source).metadata();r.sourceWidth=m.width;r.sourceHeight=m.height;r.sha256=crypto.createHash('sha256').update(await fs.readFile(r.file)).digest('hex');}
await fs.writeFile('docs/a02.8/imagenes.json',JSON.stringify(records,null,2)+'\n');
const total=records.reduce((s,r)=>s+r.bytes,0);
const baseline=JSON.parse(await fs.readFile('docs/a02.8/estado-inicial.json','utf8'));
const changed=[];
for(const [file,hash] of Object.entries(baseline.hashes)){if(crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex')!==hash)changed.push(file);}
const allowed=['src/components/CatalogMosaic.tsx','src/components/CatalogMosaic.module.css','src/data/catalogMosaic.ts'];
if(changed.some(file=>!allowed.includes(file)))throw Error('Cambios fuera de alcance: '+changed);
await fs.writeFile('docs/a02.8/conservacion.json',JSON.stringify({filesChecked:Object.keys(baseline.hashes).length,changed,originalPhotosPreserved:true},null,2)+'\n');
const rows=records.map(r=>`| ${r.title}${r.slug==='banderas'?' · General':r.slug==='banderas-deportivas'?' · Para clubes':''} | \`${r.slug}\` | [WebP](../../${r.file}) | ${r.width} × ${r.height} | ${(r.bytes/1024).toFixed(2)} KiB | ${r.reused?'A02.7 reutilizada':r.corrected?'Nueva versión corregida':'Nueva generación'} |`).join('\n');
const text=`# A02.8 — Imágenes IA del catálogo

Implementado en rama **desarrollo**, base **945c0aa**, para revisión visual. Sin commit, push ni deploy.

## Abrir y resultado

Abrir [el catálogo local](http://localhost:3000/productos), con el servidor habitual iniciado mediante \`npm run dev\`. Las **23 tarjetas** utilizan imágenes fotográficas generadas con IA. Conservan sus nombres, enlaces, orden, categorías, flechas y los dos indicadores de Banderas. No se incorporaron descripciones.

Se agregó una sola aclaración después de la grilla activa: «Imágenes ilustrativas. Los productos y sus características están sujetos a confirmación.». No afirma disponibilidad, modelos ni materiales ofrecidos.

## Dirección artística y evaluación

Fotografía comercial realista, cuadrada, fondo continuo gris muy claro, luz difusa superior izquierda, sombras de contacto suaves, textiles azul grisáceo y objetos blancos/neutros. Sin textos, logos, marcas, personas ni atribución a trabajos de Las Chikas. Objetos completos con margen de seguridad y predominio aproximado del 75–85 % cuando la geometría lo permite. Banderas y banners conservan su silueta vertical; lona y vehículo conservan todo el ancho. Aplicaciones gráficas con contexto mínimo anónimo.

Se aplicaron las pautas documentadas de Impeccable para critique, layout, polish, adapt y audit: reconocimiento de siluetas, separación producto/fondo, consistencia de iluminación, lectura junto al título, teclado y responsive. El lanzador de Impeccable no estuvo disponible en esta sesión; no se simularon comandos ni puntuaciones automáticas. La evaluación visual se realizó sobre las imágenes y el catálogo renderizado; no sustituye una prueba con clientes.

- **Gorra, hoodie y lona:** se reutilizaron los tres másteres de A02.7 después de revisarlos. La lona mantiene los cuatro bordes completos.
- **Taza:** edición real mediante el generador para oscurecer moderadamente el fondo gris y definir asa/sombra; la taza continúa blanca. Su fondo es algo más oscuro que el resto por este ajuste de contraste.
- **Marquesina:** la primera generación parecía un toldo textil; se contrastó con \`catalogEntries\` (frentes comerciales metálicos) y se editó a cartelería rígida. La variante descartada se conserva en [revisiones](revisiones/marquesinas-v1.png).
- **Microperforado, vinilo y vidriera:** se diferencian mediante perforaciones sobre vidrio, lámina adhesiva con soporte y aplicación gráfica sobre cristal, respectivamente. Los detalles finos del microperforado pierden definición en 68 px; el formato general y el título siguen siendo el apoyo principal.
- **Backlite:** soporte traslúcido con iluminación solo como contexto, sin afirmar que se venda una caja de luz.
- El kit corporativo es ilustrativo: la composición de los artículos no constituye una oferta confirmada.

## Generación y archivos fuente

Herramienta utilizada: **image_gen nativa**, sin servicios externos configurados, API keys ni dependencias nuevas. Se crearon 19 productos faltantes y una nueva versión de Tazas; hubo una corrección adicional de Marquesinas. Tres imágenes seleccionadas se reutilizaron de A02.7. Total integrado: **23 imágenes IA reales**.

Los 20 PNG seleccionados nuevos están en [originales](originales/). Los tres PNG reutilizados permanecen en \`docs/a02.7/muestras/\`. Los másteres son de 1254 × 1254 px. [generacion.json](generacion.json) registra prompts y referencias locales; [imagenes.json](imagenes.json) registra rutas, pesos, dimensiones y SHA-256 de los archivos finales. No se eliminaron fotografías originales ni se modificaron las muestras A02.7.

Conversión solicitada realizada con Sharp **ya instalado**: WebP, 384 × 384 px, calidad 82, esfuerzo 6, sin recortar ni estirar. Solo cambia tamaño/formato; las correcciones de contenido se hicieron con image_gen. El script [preparar-imagenes.mjs](preparar-imagenes.mjs) reproduce la conversión desde las fuentes locales y el mapa tipado. Peso total: **${total.toLocaleString('es-AR')} bytes (${(total/1024).toFixed(2)} KiB)**. Máximo individual: **${Math.max(...records.map(r=>r.bytes)).toLocaleString('es-AR')} bytes**. Las 23 suman ${(total/1000).toFixed(1)} KB decimales; no se envían los PNG máster a las tarjetas.

| Producto exacto | Slug | Archivo | Resolución | Peso | Procedencia |
| --- | --- | --- | --- | ---: | --- |
${rows}

## Integración y archivos de código

- \`src/data/catalogGuideImages.ts\`: mapa completo tipado como \`Record<CatalogProductSlug, CatalogPhoto>\`, imports estáticos, alt descriptivos y \`illustrative: true\`.
- \`src/data/catalogMosaic.ts\`: asigna ese mapa exclusivamente a las miniaturas; no cambia las fotos canónicas de \`catalogEntries\`, \`productImages\` o \`visualAssets\` ni los covers del mosaico izquierdo.
- \`src/components/CatalogMosaic.tsx\`: clase específica para la guía IA y una aclaración común. Conserva Link, los controles de categorías y el pictograma anterior como respaldo ante fallo de carga.
- \`src/components/CatalogMosaic.module.css\`: fondo neutro de miniatura y \`object-fit: contain\`, sin zoom. Se retiraron los antiguos recortes particulares de Remeras y Tazas. Dimensiones de tarjetas y marcos intactas.
- \`public/images/catalogo/guias/\`: 23 WebP con slugs existentes.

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
| TypeScript, \`npx tsc --noEmit\` | Correcto |
| ESLint de componentes/datos A02.8 y scripts de esta etapa | Correcto |
| ESLint general | Error preexistente en \`docs/a02/preview.mjs:19\`: \`@next/next/no-assign-module-variable\`. Archivo intacto; no se corrigió fuera de alcance |
| Build estático con \`GITHUB_ACTIONS=true\`, \`GITHUB_REPOSITORY=F3l1P3-F4/Chiks-web\` | Correcto: 48 páginas generadas y postbuild, 44 nombres de segmentos normalizados |
| Navegador sobre la exportación con /Chiks-web | Correcto: las tres categorías, 23 imágenes, 23 enlaces y teclado, sin excepciones JS |
| Hashes de ${Object.keys(baseline.hashes).length} archivos iniciales en src y public/images | Solo cambiaron los tres archivos previstos; las fotos originales y el código de fichas, R4, Inicio, Header y Footer permanecen intactos |

El primer intento de build no pudo descargar Inter por la conexión restringida; se repitió con acceso a la tipografía existente y pasó. No se modificó la fuente ni la configuración. [pruebas.json](pruebas.json), [pruebas-produccion.json](pruebas-produccion.json) y [conservacion.json](conservacion.json) contienen la evidencia. [comprobar.mjs](comprobar.mjs) reutiliza el cliente CDP de la prueba existente F04 sin ejecutar su circuito comercial ni tocar sus datos. No se repitieron auditorías de fichas o presupuestos: el alcance se verificó también mediante conservación del código.

Los cambios locales previos, incluido AGENTS.md, se conservaron. No se modificaron SEO, rutas, slugs, categorías, Mi consulta, Remeras, Lonas, F04 ni las fotografías de fichas y trabajos.

## Pendiente y detención

No hay imágenes pendientes de generar o integrar en estas 23 tarjetas. Queda **tu revisión visual** de la serie y la validación comercial de modelos, materiales y representatividad; estas guías no confirman disponibilidad. El fallo previo de ESLint general queda documentado, sin corregir archivos ajenos. A02.8 se detiene aquí, sin iniciar A03 ni realizar commit, push o deploy.
`;
await fs.writeFile('docs/a02.8/README.md',text,'utf8');
console.log(JSON.stringify({images:records.length,totalBytes:total,checked:Object.keys(baseline.hashes).length,changed}));
