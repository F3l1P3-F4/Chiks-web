# G23.1 — Auditoría de archivos y limpieza potencial

## Resultado y alcance

Auditoría de **1.328 archivos de proyecto**: **710 versionados y 618 no versionados**. Además se midieron por metadatos **23.744 archivos ignorados**, sin inspeccionar su contenido ni buscar referencias dentro de dependencias/compilaciones. Total observado fuera de los internos de .git: **25.072 archivos**.

Se identificaron **19 grupos candidatos**, que abarcan **315 archivos de proyecto (209,18 MiB)** y **2.120 generados (680,56 MiB)**. “Candidato” es un conjunto revisable: **no significa archivo prescindible ni ahorro aprobado**. No se suman de nuevo los duplicados del anexo. Hay **12 archivos concretos de bajo riesgo** para retirar tras autorización, más tres conjuntos regenerables con condiciones operativas.

Rama: **desarrollo**. HEAD: **05b806f7404fb9a936256aaf100c51f05516ee54**. Lectura inicial: 2026-12-27T16:29:11.207Z. Tamaños lógicos de archivo, no espacio físico asignado/comprimido. Los directorios generados son volátiles con desarrollo activo.

**No se eliminó ni movió nada, no se modificó código ni configuración y no se ejecutaron compilaciones, instalaciones o pruebas.** Único archivo añadido al proyecto: este informe. No hubo commit, push o deploy.

## 1. Separación por estado de Git

| Estado | Archivos | Bytes | Espacio lógico | Observación |
|---|---:|---:|---:|---|
| Versionados | 710 | 241.781.768 | 230,58 MiB | Incluye 20 archivos con cambios locales; estar versionado no implica que el contenido actual esté respaldado |
| No versionados | 618 | 215.221.239 | 205,25 MiB | 599 en docs, 10 en src y 9 en scripts; no considerarlos temporales automáticamente |
| Ignorados | 23.744 | 1.160.023.246 | 1106,28 MiB | Mediciones de los cinco destinos concretos de la tabla siguiente |

| Destino ignorado | Archivos | Espacio | Clasificación / dependencia |
|---|---:|---:|---|
| `.next/` | 1.630 | 663,70 MiB | **Potencialmente eliminable**, únicamente con las condiciones de C01–C03. |
| `next-env.d.ts` | 1 | 0,00 MiB | **Conservar**: generado por Next pero incluido explícitamente por tsconfig; tsc puede necesitarlo antes de volver a ejecutar Next. |
| `node_modules/` | 21.623 | 425,73 MiB | **Conservar**: dependencias instaladas; npm ci puede reconstruirlas, pero borrarlas interrumpe desarrollo y obliga a reinstalar. No es una prioridad de higiene del repositorio. |
| `out/` | 489 | 16,74 MiB | **Potencialmente eliminable**, únicamente con las condiciones de C01–C03. |
| `tsconfig.tsbuildinfo` | 1 | 0,12 MiB | **Potencialmente eliminable**, únicamente con las condiciones de C01–C03. |

Se usaron git ls-files y git status para distinguir estados; .gitignore ya excluye node_modules, .next, out, next-env.d.ts y *.tsbuildinfo. No se recorrieron objetos de .git. No se inspeccionaron valores privados. El contenido de archivos ignorados no intervino en las búsquedas de referencias.

### Cambios funcionales que deben preservarse antes de limpiar

Los 20 archivos versionados modificados siguen intactos:

- `AGENTS.md`
- `package-lock.json`
- `scripts/test-a111.mjs`
- `scripts/test-consultation-request.mjs`
- `scripts/test-f04-integration.mjs`
- `scripts/test-guided-consultation.mjs`
- `scripts/test-r5-ux02.mjs`
- `scripts/test-r51.mjs`
- `scripts/test-v11.mjs`
- `scripts/test-v12.mjs`
- `scripts/test-v13.mjs`
- `src/app/mi-consulta/page.tsx`
- `src/components/ConsultationCustomerDetails.tsx`
- `src/components/ConsultationRequest.tsx`
- `src/components/ConsultationReview.tsx`
- `src/components/Header.tsx`
- `src/components/RemerasGuidedWorkspace.module.css`
- `src/components/SolutionCard.module.css`
- `src/lib/consultationMessage.ts`
- `src/lib/customerDetails.ts`

También deben preservarse los **19 archivos nuevos de src/scripts**, además de la documentación no versionada:

- `scripts/test-consultation-accordion-send.mjs`
- `scripts/test-consultation-accordion.mjs`
- `scripts/test-consultation-design-desktop.mjs`
- `scripts/test-consultation-design.mjs`
- `scripts/test-consultation-final-layout.mjs`
- `scripts/test-consultation-selector-send.mjs`
- `scripts/test-consultation-selector.mjs`
- `scripts/test-consultation-send.mjs`
- `scripts/test-consultation-visual.mjs`
- `src/app/mi-consulta/Consulta.module.css`
- `src/components/ConsultationDemonstrationRequest.tsx`
- `src/components/ConsultationDesignAttachment.module.css`
- `src/components/ConsultationDesignAttachment.tsx`
- `src/components/ConsultationDesignUpload.tsx`
- `src/components/ConsultationProductSelector.module.css`
- `src/components/ConsultationProductSelector.tsx`
- `src/components/ConsultationSelection.module.css`
- `src/components/ConsultationSelection.tsx`
- `src/lib/consultationImageClipboard.ts`

G21/G22, resultados A11 y otros materiales no versionados contienen evidencia vigente. No retirar sus originales sin una copia independiente verificada. No se realiza ese respaldo ni se seleccionan archivos de Git en esta auditoría.

## 2. Criterios de revisión de referencias

- Grafo de importaciones/exportaciones estáticas y dinámicas de **94 módulos de src**, alias @/, módulos CSS y recursos. Se reconocieron **22 archivos raíz de Next** por convención (page/layout/sitemap y equivalentes); no se clasificaron como huérfanos por carecer de importador.
- Revisión de generateStaticParams y de los mapas de catálogo/agrupaciones: la ruta [slug] produce fichas y agrupaciones; no se supone que cada URL necesite un archivo individual ni un enlace desde el Header.
- Búsquedas dirigidas en src, scripts, configuración, workflow y prototipos, incluyendo lecturas con readFile/new URL y referencias por ruta, no sólo import.
- Contraste de menciones documentales: un listado de hashes/estado o una frase histórica no es un consumidor ejecutable. Coincidir sólo en el basename tampoco demuestra que se use la misma copia de una foto.
- SHA-256 sobre los 1.328 archivos de proyecto para identificar duplicados exactos y comprobar preservación. No se inspeccionaron visualmente imágenes ni se leyeron completos todos los informes históricos.
- El workflow instala con npm ci, compila Next y publica out; el postbuild de package.json ejecuta scripts/fix-static-segment-paths.mjs. Las pruebas se pueden ejecutar manualmente aunque no figuren en los comandos npm.

La búsqueda es estática. No demuestra ausencia de enlaces externos, usos comerciales fuera del repositorio o automatizaciones privadas. Por eso las fotos y ramas con imports vivos quedan sujetas a revisión.

Los manifiestos históricos `estado-inicial.json` enumeran también archivos como los `.gitkeep`. Utilidades de documentación/verificación recorren esos manifiestos y pueden registrar una baja o fallar si intentan releer un archivo retirado. Son verificadores de un snapshot anterior, no consumidores de la web; no se afirma que todos esos comprobadores históricos sigan pasando después de una futura limpieza. Para reproducir una etapa anterior debe conservarse su archivo completo. No editar hashes históricos para ocultar bajas.

## 3. Candidatos clasificados

V = versionado, NV = no versionado, I = ignorado. Las cifras no incluyen este informe.

| ID | Ubicación | Archivos / espacio | Git | Clasificación | Función y evidencia de referencias | Riesgo / condición |
|---|---|---|---|---|---|---|
| C01 | `.next/` | 1630 / 663,70 MiB | I | **Potencialmente eliminable** | Caché, compilación y tipos generados de Next. `next dev/build` y tsconfig la utilizan. | Bajo sólo con procesos detenidos; recrear antes de usar tipos/build. Borrarla con desarrollo activo puede romper la sesión. |
| C02 | `out/` | 489 / 16,74 MiB | I | **Potencialmente eliminable** | Exportación estática. Es entrada del servidor de pruebas y del artefacto del workflow. | Bajo si se recompila antes de servir/publicar; no retirar mientras una preview o un despliegue la necesita. |
| C03 | `tsconfig.tsbuildinfo` | 1 / 0,12 MiB | I | **Potencialmente eliminable** | Caché incremental, habilitada por tsconfig. No es fuente. | Bajo; el siguiente TypeScript recompone la caché. |
| C04 | Cinco SVG en `public/` — detalle abajo | 5 / 0,00 MiB | V | **Potencialmente eliminable** | Recursos predeterminados de Next/Vercel, sin referencias internas encontradas. | Bajo para esta web; desaparecen esas cinco URLs públicas. |
| C05 | Cinco `public/images/*/.gitkeep` — detalle abajo | 5 / 0,00 MiB | V | **Potencialmente eliminable** | Marcadores de directorios que ya tienen otros archivos versionados. Sólo menciones de inventario. | Bajo; no cambia rutas ni imágenes y no libera bytes de contenido. |
| C06 | `src/components/LonasDevelopmentPreview.module.css` | 1 / 0,00 MiB | V | **Potencialmente eliminable** | CSS antiguo sin importador; LonasDevelopmentPreview ahora reexporta GuidedDevelopmentFrame. | Bajo; validar lint/build si se autoriza retirar código. Existe una mención histórica en F03.2, no un consumidor CSS. |
| C07 | `HeroParallaxComparison.tsx` y su `.module.css` en `src/components/` | 2 / 0,01 MiB | V | **Archivar** | Comparador 12A/12B A01.2 sin consumidor actual. El CSS sólo lo importa ese comparador. Estado A01.3 confirma su retiro de Inicio. | Medio documental: conservar ambos juntos, datos/fotos y una instrucción de reproducción; no tocar HeroWorkCarousel. |
| C08 | RemerasDevelopmentPreview, LonasDevelopmentPreview y guided/GuidedDevelopmentFrame, en `src/components/` | 3 / 0,00 MiB | V | **Requiere revisión manual** | Hay imports dinámicos en RemerasProductDetail. Las dos llamadas actuales son Remeras y Lonas; ambas quedan excluidas por la condición que abriría la demo. | Medio/alto: revisar la rama y sus contratos en otra tarea; no eliminar mientras existan imports. No retirar GuidedPreview ni guidedDemoCatalogs. |
| C09 | 17 alias/fotos de `public/images/` — inventario abajo | 17 / 4,18 MiB | V | **Requiere revisión manual** | No hay consumidor ejecutable localizado por ruta para estos archivos. Hay inventarios, originales y ocho grupos de duplicados de fotos. | Medio: URLs externas, originales autorizados o usos fuera del repositorio no se descartan mediante búsqueda. No borrar fotos por ausencia de import. |
| C10 | `docs/a02.8/originales/` y `docs/a02.8/revisiones/` | 21 / 40,24 MiB | V | **Archivar** | Másteres IA/revisiones de las guías WebP. preparar-imagenes.mjs y generacion.json permiten reproducir la conversión; tres fuentes adicionales están en a02.7/muestras. | Medio/alto: pérdida de fuentes si no existe copia íntegra. Empaquetar fuentes, registros y conversor; mantener las guías finales públicas. |
| C11 | `docs/f03.1/capturas/`, `f03.1b/capturas/`, `f03.2/capturas/`, `f03.3/capturas/` | 58 / 59,86 MiB | V | **Archivar** | Comparativas históricas de pilotos; no las consume la aplicación, sí sus informes. | Medio: romper enlaces/evidencia de aprobación. Conservar informes, estructura relativa, hashes y muestras representativas. |
| C12 | `docs/c03/capturas/` | 20 / 13,64 MiB | V | **Archivar** | Capturas anteriores de Inicio. El hero vigente usa src/data/trabajos y visualAssets, no estas capturas. | Medio documental: mantener el registro aprobado y enlaces; no confundir con fotografías del hero. |
| C13 | `docs/a11/pruebas-ab/`, `rediseño-visual/`, `acordeon-selecciones/` | 30 / 8,44 MiB | NV | **Archivar** | Evidencia de alternativas y layouts anteriores, reemplazados por envío directo y selector actual. | Alto si se retiran sin respaldo: aún no versionados. Conservar documentación de adjunto aprobado, maqueta final, selector y ajustes vigentes. |
| C14 | Siete pruebas documentales anteriores — lista abajo | 7 / 0,05 MiB | NV | **Requiere revisión manual** | No hay consumidores actuales localizados en G21/G22 para estos archivos; final-layout sí lee consultation-visual, y wrappers leen consultation-send/f04. | Medio: no retirar pruebas sin contrastar cobertura. Mantener dependencias y las regresiones actuales aunque no estén en package.json. |
| C15 | Iteraciones descartadas/preliminares de G22 — rutas abajo | 51 / 29,62 MiB | NV | **Archivar** | Mediciones descartadas y motivos, referenciados por los informes para explicar el método. | Alto sin respaldo: preservar motivos/resultados, versiones válidas y enlace de archivo; no mezclarlas con métricas finales. |
| C16 | `docs/g21/lighthouse/` | 42 / 30,05 MiB | NV | **Archivar** | Lighthouse original, comparaciones y una ejecución descartada; los informes y G22 utilizan esa referencia. | Alto sin respaldo. No declarar redundantes HTML/JSON sólo por referirse a la misma medición; conservar baseline reproducible. |
| C17 | `docs/a02/` y `docs/a02.2/` | 40 / 13,01 MiB | V | **Requiere revisión manual** | Prototipos previos con servidores, datos y recursos propios; aún pueden ejecutarse separados del catálogo integrado. | Medio/alto: A02.2 fue una referencia aprobada. Confirmar si se quiere conservar en el repo; archivar de forma completa si se autoriza. |
| C18 | `docs/f04-final/capturas/` | 12 / 9,03 MiB | NV | **Archivar** | Capturas de la integración anterior. La documentación textual F04 y sus pruebas vigentes deben permanecer. | Alto sin respaldo; informes enlazan capturas y algunas comparativas acreditan el comportamiento aprobado. |
| C19 | `docs/a01.2/capturas/12b-transicion-1440.png` | 1 / 1,03 MiB | NV | **Potencialmente eliminable** | SHA-256 idéntico a 12a-transicion-1440.png, que sí está versionado y es el enlace del README. ESTADO-A01.3 documenta expresamente una sola copia. | Bajo: el comprobador histórico puede regenerarla; no eliminar la copia 12A referenciada. |

### C08: por qué no eliminar las demos mediante una búsqueda simple

RemerasProductDetail.tsx conserva imports dinámicos de RemerasDevelopmentPreview y LonasDevelopmentPreview. Hoy la página dedicada invoca ese componente para Remeras y el router [slug] sólo lo invoca para Lonas; la condición del bloque exige que el producto no sea ninguno de esos dos. Eso señala una rama heredada, pero quitar archivos sin revisar sus imports dejaría referencias inválidas. Se propone una microtarea específica, no una eliminación inmediata.

**GuidedPreview.tsx y su CSS, useGuidedSteps y guidedDemoCatalogs.ts se conservan**: el primero alimenta formularios/resúmenes comerciales y el catálogo demo es cargado por test-guided-consultation.mjs para aislamiento/compatibilidad. Sus nombres no demuestran obsolescencia.

### C14: pruebas para revisar como conjunto

- `scripts/test-consultation-accordion-send.mjs`
- `scripts/test-consultation-accordion.mjs`
- `scripts/test-consultation-design-desktop.mjs`
- `scripts/test-consultation-design.mjs`
- `scripts/test-consultation-final-layout.mjs`
- `scripts/test-consultation-selector-send.mjs`
- `scripts/test-consultation-visual.mjs`

final-layout lee consultation-visual; los wrappers leen consultation-send y test-f04-integration mediante fs.readFile/new URL. **No retirar consultation-send, consultation-selector, test-f04-integration, test-guided-consultation, test-consultation-request, V11/V12 ni las pruebas de R5.1**: G21/G22 reutilizan su código como soporte o regresión. La falta de una importación convencional o de una entrada en package.json no las vuelve inútiles.

### C15: rutas exactas del material descartado

- `docs/g22/01-mi-consulta/iteracion-descartada`
- `docs/g22/02-remeras/iteracion-preliminar`
- `docs/g22/02-remeras/lighthouse/descartados`
- `docs/g22/03-inicio/lighthouse/descartados`

Los README explican y enlazan estas series descartadas. Conservar motivos y versiones válidas al archivar; no borrarlas simplemente por contener “descartado”.

## 4. Recursos gráficos y duplicados

### Recursos sin consumidor ejecutable localizado: C09

Todos son versionados. Hay menciones de inventario e historia; no se encontró consumo actual por estas rutas en src/scripts/configuración ni en HTML/JS/CSS ejecutable de los prototipos inspeccionados. Se mantiene **Requiere revisión manual** por posible valor de original o enlaces externos.

| Ruta | Bytes | Clasificación |
|---|---:|---|
| `public/images/hero/bolsas-personalizadas.webp` | 394.402 | Requiere revisión manual |
| `public/images/hero/gorras-indumentaria.webp` | 134.978 | Requiere revisión manual |
| `public/images/hero/indumentaria-corporativa.webp` | 125.308 | Requiere revisión manual |
| `public/images/hero/merchandising-deportivo.webp` | 328.314 | Requiere revisión manual |
| `public/images/productos/bolsas-textiles.webp` | 394.402 | Requiere revisión manual |
| `public/images/productos/botellas-personalizadas.webp` | 152.174 | Requiere revisión manual |
| `public/images/productos/carteleria-obra.webp` | 433.018 | Requiere revisión manual |
| `public/images/productos/vidriera-comercial.webp` | 293.582 | Requiere revisión manual |
| `public/images/soluciones/clubes-y-equipos.webp` | 263.442 | Requiere revisión manual |
| `public/images/soluciones/comercios.webp` | 293.582 | Requiere revisión manual |
| `public/images/soluciones/empresas.webp` | 134.978 | Requiere revisión manual |
| `public/images/soluciones/eventos.webp` | 99.608 | Requiere revisión manual |
| `public/images/soluciones/obras.webp` | 433.018 | Requiere revisión manual |
| `public/images/trabajos/trabajo-01-textil.webp` | 125.308 | Requiere revisión manual |
| `public/images/trabajos/trabajo-02-vidriera.webp` | 293.582 | Requiere revisión manual |
| `public/images/trabajos/trabajo-04-vehiculo.webp` | 155.270 | Requiere revisión manual |
| `public/images/trabajos/trabajo-05-merchandising.webp` | 328.314 | Requiere revisión manual |

No incluye las **23 guías WebP de public/images/catalogo/guias/**, que sí se importan en catalogGuideImages, ni la imagen de obra actual, importada en Inicio. Tampoco el logo PNG original: **docs/prototipos/index.html lo usa con una ruta relativa codificada**, por lo que debe conservarse aunque Header/Footer utilicen otra versión optimizada.

### Duplicados exactos no equivalen a archivos eliminables

Se encontraron **61 grupos SHA-256**, con **122 copias adicionales** y **20,51 MiB** de contenido repetido potencial. Ese total incluye capturas y JSON de evidencia; los archivos vacíos también forman un grupo, pero no liberan contenido. No es una estimación de espacio autorizado para borrar.

Ocho grupos de fotografías públicas repiten bytes:

- `public/images/productos/vidriera-comercial.webp` = `public/images/soluciones/comercios.webp` = `public/images/trabajos/trabajo-02-vidriera.webp`; 293.582 bytes por copia.
- `public/images/productos/carteleria-obra.webp` = `public/images/soluciones/obras.webp`; 433.018 bytes por copia.
- `public/images/hero/bolsas-personalizadas.webp` = `public/images/productos/bolsas-textiles.webp`; 394.402 bytes por copia.
- `public/images/hero/merchandising-deportivo.webp` = `public/images/trabajos/trabajo-05-merchandising.webp`; 328.314 bytes por copia.
- `public/images/hero/gorras-indumentaria.webp` = `public/images/productos/uniformes-corporativos.webp` = `public/images/soluciones/empresas.webp`; 134.978 bytes por copia.
- `public/images/hero/indumentaria-corporativa.webp` = `public/images/productos/indumentaria-corporativa.webp` = `public/images/trabajos/trabajo-01-textil.webp`; 125.308 bytes por copia.
- `public/images/productos/ploteo-vehicular.webp` = `public/images/trabajos/trabajo-04-vehiculo.webp`; 155.270 bytes por copia.
- `public/images/soluciones/eventos.webp` = `public/images/trabajos/trabajo-03-stand.webp`; 99.608 bytes por copia.

También hay capturas before/after idénticas en F03.3 y G22. Esa igualdad documenta la ausencia de cambios visuales; eliminar una sin ajustar el registro rompería enlaces y perdería la comparación nominal.

**Excepción concreta C19:** 12b-transicion-1440.png y 12a-transicion-1440.png comparten SHA-256 **ec6cecf13063bfa7f1fdbae62653daba260cab1fb0685078d4a73430050cb885**. docs/a01.2/README.md enlaza la copia 12A y docs/a01/ESTADO-A01.3.md declara que se conserva una sola. La copia 12B es no versionada y el script histórico puede volver a generarla. Es un candidato de bajo riesgo, sin retirar la captura referenciada.

## 5. Qué conservar expresamente

- Código actual de Inicio, catálogo, Soluciones, Trabajos, configuradores y Mi consulta, incluido el código nuevo pendiente. Las páginas de categorías antiguas no son componentes huérfanos: Next las publica por convención y sus rutas permanecen en uso/compatibilidad.
- F02 en docs/prototipos, el logo original y sus fotografías relativas; documentación comercial/editorial y docs/v14. Preservar docs/f04-final/INFORME.md, DIAGNOSTICO y docs/f04/ARQUITECTURA.md/INFORME.md aunque se evalúe archivar capturas.
- Evidencia válida de G22.1–G22.5 y auxiliares de regresión hasta cerrar la publicación. Hay **374 archivos / 119,76 MiB en docs/g22** y **105 / 35,93 MiB en docs/g21**; su peso no demuestra que estén obsoletos.
- CatalogProductPictogram: CatalogMosaic lo usa como fallback si falta o falla una imagen. No retirarlo porque normalmente se ven las guías IA.
- package-lock.json, configuración, workflow y scripts/fix-static-segment-paths.mjs; out es regenerable, el script que lo normaliza es una dependencia vigente del build.
- AGENTS.md y CLAUDE.md: este último contiene @AGENTS.md. No están sin función por no ser imports de React. README.md debe conservarse; su texto inicial de plantilla puede actualizarse en otra tarea.
- next-env.d.ts y node_modules durante el trabajo normal. Que sean ignorados/generados no los hace innecesarios para el entorno instalado.

**C02/E01 ya no están en este repositorio:** no existen docs/c02, docs/experimentos, HomeWorkCarousel.tsx/.module.css, scripts/test-guided-browser.mjs ni scripts/test-v10.mjs. Las menciones históricas no son archivos pendientes de eliminar. Se detectó ../LasChikas-archivo/O02 con docs, scripts, src y manifiesto SHA-256; no se movió nada allí ni se certificó nuevamente la integridad de ese archivo externo.

## 6. Propuesta ordenada por seguridad y beneficio

1. **Preservación primero:** respaldar selectivamente el trabajo actual y evidencias vigentes antes de retirar archivos no versionados. Esta auditoría no autoriza ni realiza ese respaldo.
2. **Higiene pequeña, riesgo bajo:** tras autorización, retirar sólo C04, C05, C06 y C19 — **12 archivos, 1.085.072 bytes (1,03 MiB)**. Los .gitkeep no aportan ahorro; la captura duplicada concentra casi todo el beneficio. Si se retira el CSS, comprobar después lint/TypeScript/build en esa futura tarea.
3. **Espacio local recuperable:** tras autorización y detener los procesos que los usan, C01–C03 son recreables: **2.120 archivos / 680,56 MiB**. Recompilar/recrear tipos antes de validar o publicar; no borrar .next con npm run dev activo ni out mientras lo sirve una preview. No es necesario reinstalar node_modules para esta limpieza.
4. **Archivar historia con manifiesto y copia verificada:** C10–C13, C15–C16 y C18. Mantener informes y enlaces resolubles, fuentes necesarias, motivos de descartes y capturas representativas. No retirar el original hasta verificar copia e inventario; priorizar los 59,86 MiB de capturas F03 y los 40,24 MiB de másteres IA.
5. **Revisión puntual, sin eliminación automática:** C08, C09, C14 y C17. Confirmar uso comercial/externo y cobertura de pruebas. C07 puede archivarse junto con su documentación si ya no se quiere un comparador React de referencia.
6. **Reducir contexto sin borrar:** buscar primero en src/scripts/configuración y abrir sólo el README pertinente; excluir de búsquedas habituales Lighthouse, capturas y series históricas. Los directorios generados ya están ignorados por Git. No hace falta retirar evidencia vigente para evitar leerla innecesariamente.

Los **209,18 MiB de archivos de proyecto** mezclan archivo, revisión y eliminación potencial; **no son espacio limpiable con seguridad hoy**. Las familias no se superponen, y los duplicados del anexo no vuelven a sumarse. Eliminar un archivo versionado en un futuro commit no quita sus blobs del historial de Git: no se propone reescribir historia. Limpiar docs o cachés tampoco acelera por sí solo las páginas; GitHub Pages publica out, no toda la documentación.

## 7. Lista concreta para una futura autorización de bajo riesgo

| Archivo | Bytes | Motivo / condición |
|---|---:|---|
| `public/file.svg` | 391 | SVG de plantilla sin referencia interna detectada; sólo se retira su URL pública. |
| `public/globe.svg` | 1.035 | SVG de plantilla sin referencia interna detectada; sólo se retira su URL pública. |
| `public/next.svg` | 1.375 | SVG de plantilla sin referencia interna detectada; sólo se retira su URL pública. |
| `public/vercel.svg` | 128 | SVG de plantilla sin referencia interna detectada; sólo se retira su URL pública. |
| `public/window.svg` | 385 | SVG de plantilla sin referencia interna detectada; sólo se retira su URL pública. |
| `public/images/hero/.gitkeep` | 0 | Carpeta con otros archivos versionados; sin consumidor funcional. |
| `public/images/logo/.gitkeep` | 0 | Carpeta con otros archivos versionados; sin consumidor funcional. |
| `public/images/productos/.gitkeep` | 0 | Carpeta con otros archivos versionados; sin consumidor funcional. |
| `public/images/soluciones/.gitkeep` | 0 | Carpeta con otros archivos versionados; sin consumidor funcional. |
| `public/images/trabajos/.gitkeep` | 0 | Carpeta con otros archivos versionados; sin consumidor funcional. |
| `src/components/LonasDevelopmentPreview.module.css` | 2.278 | Sin importador ni carga por convención; comprobar build al retirarlo. |
| `docs/a01.2/capturas/12b-transicion-1440.png` | 1.079.480 | Copia idéntica no referenciada por el informe; conservar 12A. |

Los tres destinos generados C01–C03 son un lote separado y condicionado; no se confunden con la lista de 12 archivos ni con fotografías originales. **Ninguna eliminación está ejecutada o autorizada por este informe.**

## 8. Comprobación de preservación

Antes de escribir el informe se calculó una huella SHA-256 de los 1.328 archivos de proyecto; al cierre se compara de nuevo para comprobar que ninguno cambió o desapareció, junto con rama/HEAD y archivos nuevos. No se intenta comparar cachés activas como si fueran contenido inmutable. No se ejecutaron builds, ESLint ni pruebas porque esta etapa no cambia código y es exclusivamente un inventario estático.

**Comprobación final ejecutada:** los 1.328 archivos de proyecto conservaron exactamente su SHA-256; cero archivos modificados o ausentes. Rama desarrollo y HEAD intactos. La única incorporación detectada es este Markdown. Los cambios locales anteriores se conservan. Sin commit, push ni deploy.
