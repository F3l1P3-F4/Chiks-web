# A03–A05.1 — Impacto de retirar páginas intermedias

**Fecha:** 14/12/2026 · **Rama:** desarrollo · **HEAD:** 945c0aa. Auditoría del código y las páginas actuales, sin cambios de producción. Se aplicaron manualmente criterios documentados de Impeccable; no se ejecutaron comandos de diseño no disponibles.

## Resumen ejecutivo y decisión recomendada

**Se puede retirar a las tres páginas del recorrido principal sin perder acceso a ninguno de los 23 productos. No conviene borrar todavía sus URLs ni sus directorios.**

El mosaico A02 actual cubre los **3 productos de Indumentaria, 11 de Merchandising y 9 de Gráfica**, con sus 23 imágenes IA y destinos válidos. Permite seguir Inicio → Catálogo → Ficha → Preparar consulta → Mi consulta, sin pasar por una página de categoría. Veintiuna fichas conservan el formulario general; Remeras y Lonas tienen configurador. «Configuración» no significa que los 23 productos posean ya opciones visuales específicas.

La simplificación tiene tres condiciones:

1. **Conservar las cinco páginas de líneas de Indumentaria.** El desplegable del catálogo ya permite llegar a todas, sin depender de `/productos/indumentaria`.
2. **Resolver las agrupaciones y sus enlaces con anclas**: Impresión ecosolvente, Cartelería y servicios, Artículos generales y Artículos para clubes. Enviar todos esos enlaces a una categoría amplia conserva productos, pero pierde precisión.
3. **Mantener compatibilidad de rutas y SEO.** GitHub Pages recibe una exportación estática; una regla de redirección de Next que requiera servidor no es una solución ejecutable en ese despliegue. No confundir una navegación cliente o una página puente con una respuesta HTTP 301.

Recomendación por página:

| Página | Retirar del acceso principal | Borrar ahora | Condición |
|---|---|---|---|
| Indumentaria | Viable | No | Mantener líneas, datos, URLs antiguas y la ficha hija real de Remeras |
| Gráfica | Viable | No | Conservar contexto de las dos agrupaciones y resolver sus anclas |
| Merchandising | Viable | No | Preservar la distinción general/clubes y las referencias contextuales |

No se propone un diseño nuevo para el catálogo. Se recomienda cambiar posteriormente los accesos a la superficie A02 aprobada y conservar temporalmente las páginas existentes como destinos de compatibilidad/contexto. Una retirada visual del recorrido no obliga a eliminar las URLs.

## Estado inicial y alcance real

El repositorio tiene cambios locales previos de A02.4, A02.6, A02.7, A02.8 y A03.1, además de otros archivos pendientes. `AGENTS.md` ya estaba modificado. Se preservó ese estado; no se incluyó, descartó ni respaldó mediante Git. El detalle está en [estado-inicial.json](estado-inicial.json).

Se consultaron los ocho módulos solicitados, las tres páginas actuales, Header/Footer, Inicio, Nosotros, componentes de fichas y líneas, Soluciones, breadcrumbs, datos de imágenes, SEO, sitemap, configuración y workflow. La búsqueda se limitó al código vigente y los recursos pertinentes; no se usaron informes históricos como sustituto del estado actual.

Las tres páginas siguen existiendo y devolviendo HTTP 200. El workflow `.github/workflows/nextjs.yml` publica desde master o activación manual; no se ejecutó. `next.config.ts` conserva `output: 'export'`, imágenes sin optimización en servidor y basePath derivado de GitHub Actions.

## Inventario de los 23 productos

La **[matriz completa de 23 filas](inventario-productos.md)** registra nombre exacto, slug, categoría comercial, ruta, presencia en el mosaico y la página intermedia, otras entradas actuales y acceso después del retiro. **[inventario.json](inventario.json)** añade los enlaces entrantes identificados en los datos y en respuestas HTML, con su ruta de origen y etiqueta.

| Categoría real | Productos | En A02 | En la intermedia | Accesibles solo por la intermedia |
|---|---:|---:|---:|---:|
| Indumentaria | 3 | 3 | 3 | 0 |
| Merchandising | 11 | 11 | 11 | 0 |
| Gráfica | 9 | 9 | 9 | 0 |
| **Total** | **23** | **23** | **23** | **0** |

La comprobación no depende del SSR inicial del catálogo: se abrieron realmente las tres categorías por query y se verificaron sus 3/11/9 tarjetas con las imágenes cargadas. No se crearon ni reasignaron productos. Buzos y Hoodies sigue en Merchandising; Banderas General y Para clubes son dos registros distintos, con el mismo título comercial.

## Indumentaria: líneas, contenido y pérdidas

Las cinco líneas son agrupaciones, aunque su ruta comience con `/productos/ficha/`. Se generan mediante `IndumentariaGroup`, no son cinco fichas de prendas independientes.

| Línea | Ruta actual | Descripción literal actual | Productos asociados (rutas) | Referencias contextuales |
|---|---|---|---|---|
| Egresados | /productos/ficha/egresados | Buzos, camperas, remeras y chombas para egresados de todos los niveles. Diseños exclusivos con bordado y serigrafía. | /productos/indumentaria/remeras-personalizadas | A02: desplegable; intermedia: Ver línea; sin otra entrada específica encontrada |
| Deportiva | /productos/ficha/deportiva | Camisetas, shorts y conjuntos técnicos para clubes y equipos. Confección en Dry Fit y telas de alto rendimiento con sublimación full color. | /productos/ficha/conjuntos-deportivos | A02: desplegable; intermedia: Ver línea; Inicio + servicio Clubes + breadcrumb de Conjuntos |
| Empresarial | /productos/ficha/empresarial | Uniformes de trabajo, chombas, remeras de staff y ropa de abrigo corporativa con identificación duradera de marca. | /productos/indumentaria/remeras-personalizadas | A02: desplegable; intermedia: Ver línea; Inicio + servicios Empresas/Comercios |
| Bandas | /productos/ficha/bandas | Remeras, buzos y merchandising textil para bandas, músicos y eventos culturales. Estampados de alta resolución y fidelidad de color. | Ninguna ficha; consulta general | A02: desplegable; intermedia: Ver línea; sin otra entrada específica encontrada |
| Personalizada | /productos/ficha/personalizada | Prendas personalizadas a medida para marcas independientes, promociones o diseños propios con variedad de técnicas de estampado. | /productos/indumentaria/remeras-personalizadas<br>/productos/ficha/camperas | A02: desplegable; intermedia: Ver línea; breadcrumbs de Remeras y Camperas |

En todas las líneas con productos, cada prenda tiene un enlace «Ver ficha». Las cinco páginas conservan el botón **«Consultar por esta línea» → `/contacto`** y breadcrumbs hacia Productos e Indumentaria. Bandas no tiene fichas asociadas: su información y acceso de consulta general siguen teniendo una función; no corresponde inventar una colección para llenarla.

### «Explorá las cinco líneas de Indumentaria»

**Funciona actualmente.** En 390 y 1440 px se abrió por teclado con Espacio, mostró cinco enlaces y mantuvo foco visible. Bandas incluye la aclaración «Consulta general». Los destinos reales son los de la tabla anterior.

Por tanto, al sacar la intermedia del menú **ninguna de las cinco líneas tiene por qué perder acceso**. No es necesario copiar las cinco descripciones completas dentro del mosaico: ya están en sus páginas. El desplegable conserva acceso y nombres, pero no muestra esas descripciones en el propio catálogo. Si también se eliminasen las páginas de líneas, el control quedaría roto y se perderían sus textos/contexto; esa segunda eliminación no forma parte de esta propuesta.

La intermedia aporta la visión simultánea de cinco tarjetas y sus descripciones; ese formato de comparación desaparece del recorrido principal. Las descripciones no desaparecen de la web si se mantienen las páginas de líneas. Debe decidirse si esa visión conjunta resulta necesaria o si el desplegable es suficiente.

### Información exclusiva de la intermedia

- `CATÁLOGO TEXTIL` y `CONFECCIÓN Y ESTAMPADO PROPIO`: rótulos de contexto/presentación. La afirmación de confección y estampado ya está en la introducción compartida que A02 muestra; no es una oferta nueva que deba duplicarse.
- Asesoramiento: «¿Buscás indumentaria para tu grupo o empresa?» y «Te asesoramos sobre telas, moldería, tablas de talles y técnicas de estampado ideales para tu volumen y presupuesto.». Es orientación local que no aparece literalmente en el panel A02. **REVISAR/trasladar su significado útil después de validarlo**, sin prometer materiales o técnicas aún sin confirmar.
- Índice «Productos disponibles», instrucciones para Mi consulta y tarjetas «Ver línea»: accesos ya cubiertos por productos y desplegable de A02. **ELIMINAR su duplicación visual**, no los productos o las líneas.

**Protección crítica:** `/productos/indumentaria/remeras-personalizadas` es una ficha real y canónica, además de una ruta usada por F04. Nunca borrar todo el directorio `src/app/productos/indumentaria/`, ni redirigir indiscriminadamente cualquier URL con ese prefijo. La página raíz y su hija deben tratarse por separado.

## Gráfica: agrupaciones y contenido

| Bloque actual | Ancla | Productos o contenido | Impacto y acción |
|---|---|---|---|
| IMPRESIÓN ECOSOLVENTE · SUSTRATOS Y SOPORTES DE GRAN FORMATO | `#impresion-ecosolvente` | Lonas, Banners, Vinilos, Microperforados, Backlite | **CONSERVAR/TRASLADAR** la agrupación útil y resolver enlaces específicos. Los cinco productos ya están en A02 |
| TECNOLOGÍA DE IMPRESIÓN · PRODUCCIÓN DIRECTA | `#proceso-productivo` | «Plotter ecosolvente». «Impresión gráfica de gran formato para lonas, vinilos y otros soportes del catálogo.» | El panel A02 ya menciona plotter ecosolvente. **ELIMINAR** el bloque repetido si no contiene más información validada; no borrar la denominación de la técnica |
| CARTELERÍA Y SERVICIOS · INSTALACIONES COMERCIALES Y VEHICULARES | `#carteleria-servicios` | Marquesinas, Vidrieras, Ploteo Vehicular, Stands y Cartelería | **CONSERVAR/TRASLADAR** contexto y destino de ancla. Las cuatro fichas ya están en A02 |
| Consulta general | `/contacto` | «¿Tenés un proyecto de cartelería o impresión en gran formato?»; «Realizamos presupuestos según medidas, materiales y tipo de colocación requerida. Consultanos por asesoramiento directo.» | **REVISAR/TRASLADAR** orientación pertinente; el acceso a Contacto sigue en Header/Footer, pero se perdería esta explicación local |

Las nueve tarjetas reciben nombre, descripción, categoría y foto de `catalogEntries`, sin una ficha comercial adicional exclusiva de la intermedia. Esos textos y rutas no se pierden al retirarla. Los productos de los dos grupos ya llevan clases comerciales «Impresión ecosolvente» o «Cartelería y servicios» en los datos.

El encabezado `GRÁFICA Y GRAN FORMATO` / `PRODUCCIÓN DIRECTA EN TALLER` añade presentación y una afirmación comercial a validar. La introducción proviene de `catalogFamilyDescriptions.grafica` y ya está en el panel nuevo: **conservar el dato compartido**, no copiar el bloque completo.

No se encontraron enlaces entrantes al ancla `#proceso-productivo` en el código vigente. Sí existen entradas a las otras dos desde Inicio y los breadcrumbs de las nueve fichas.

## Merchandising: agrupaciones y valor

| Agrupación actual | Ancla | Productos exactos | Valor y acción |
|---|---|---|---|
| ARTÍCULOS GENERALES · PROMOCIONALES, EMPRESAS Y EVENTOS | `#articulos-generales` | Gorras, Tazas, Buzos y Hoodies, Llaveros, Neceseres, Banderas General, Regalos Empresariales | **CONSERVAR/TRASLADAR** como contexto de uso si se retira el destino actual. No crear una nueva categoría comercial |
| ARTÍCULOS PARA CLUBES · LÍNEA DEPORTIVA E INSTITUCIONAL | `#articulos-clubes` | Botineros, Mochilas, Toallones, Banderas Para clubes | **CONSERVAR/TRASLADAR**: útil para el enlace «Merchandising para hinchas» y las cuatro fichas deportivas |

La pertenencia a estos grupos figura en las listas de la página y en el cálculo de subcategoría de `/productos/ficha/[slug]`. No hay un único mapa compartido de «generales/clubes» en el mosaico: A02 muestra los once productos juntos y distingue explícitamente solo las dos Banderas. No debe asumirse que `?categoria=merchandising` conserva una selección de clubes.

Las agrupaciones aportan orientación por uso y desambiguan productos con nombres parecidos. Para un visitante que identifica una taza o una gorra, la tarjeta directa es suficiente. Para un visitante de Clubes, la colección agrupada aporta valor. Se puede conservar ese contexto sin obligar a todos a pasar por una página intermedia, pero primero debe resolverse dónde queda disponible y cómo se vincula.

Información local exclusiva: «¿Buscás merchandising para tu marca o club?» y «Producimos accesorios y artículos personalizados en volumen con entregas coordinadas y asesoramiento directo.». **REVISAR** la afirmación de volumen y entregas antes de trasladarla; no convertirla en una condición confirmada por esta auditoría. El encabezado «MERCHANDISING INTEGRAL / ARTÍCULOS Y ACCESORIOS PERSONALIZADOS» y la introducción compartida no justifican por sí solos una pantalla adicional. Las descripciones de las once tarjetas vienen de las fichas y se conservan allí.

## Rutas y referencias afectadas

La **[tabla completa por archivo, línea, destino propuesto y riesgo](rutas-y-referencias.md)** incluye las 32 referencias literales encontradas y los consumidores calculados. [referencias.json](referencias.json) conserva también las 66 ocurrencias de enlaces afectadas detectadas en las 40 respuestas HTML revisadas. Esas 66 ocurrencias no son un censo de todos los estados del Header o mosaico: las referencias condicionales/dinámicas se completaron mediante inspección de código y navegador.

| Superficie | Dependencia actual | Propuesta posterior | Riesgo |
|---|---|---|---|
| Header, escritorio y móvil | Tres enlaces de `PRODUCT_LINKS` a categorías | Queries de categoría ya verificadas, conservando cierre y foco | Bajo; revisar estados activos, no cambiar el aspecto |
| Footer | Enlace a `/productos`, no a las tres intermedias | Conservar | Ninguno directo |
| Inicio, cinco tarjetas de Soluciones | Enlaces generales y con anclas en `itemHrefs` | Conservar fichas/líneas específicas; revisar solo destinos a intermedias | Medio: se puede perder el contexto de los servicios |
| Soluciones de detalle | Cinco `catalogHref` y un enlace específico a clubes; `SolutionDetail` los consume | Queries amplias para los accesos generales; resolver grupo de clubes antes de cambiarlo | Medio |
| Nosotros | Tres accesos a categorías | Queries correspondientes | Bajo |
| Catálogo A02 | «Ver categoría completa» en cada panel | **ELIMINAR/REVISAR** ese paso redundante: A02 ya muestra todos los productos de la categoría | Bajo; no retirar las tarjetas |
| Cinco páginas de líneas | Breadcrumb hacia Indumentaria | Catálogo con `?categoria=indumentaria` | Bajo; mantener la línea actual |
| Las 23 fichas | Breadcrumb de categoría en `ProductDetail` o `RemerasProductDetail` | Query de categoría correspondiente | Medio; afecta también al JSON-LD |
| Nueve fichas gráficas y once de merchandising | Breadcrumb adicional a las cuatro anclas de agrupación | Resolver agrupación equivalente, o mantener las landings actuales | Medio; 20 fichas implicadas |
| SEO/sitemap | Tres entradas estáticas en `seoPages`; canonical y OG propios | Conservar mientras existan; revisar al consolidar | Alto si se retiran sin plan |
| Datos estructurados | `Breadcrumb.tsx` convierte cada href en URL absoluta | Sincronizar cambio visible y `BreadcrumbList` | Medio |
| Mi consulta y F04 | Rutas de fichas, `/productos`, `/mi-consulta` | Conservar | No dependen directamente de las tres páginas |

Los siete destinos de navegación potencialmente rotos si se borran las páginas sin compatibilidad son las tres raíces y cuatro variantes con ancla: `/productos/indumentaria`, `/productos/grafica`, `/productos/merchandising`, `/productos/grafica#impresion-ecosolvente`, `/productos/grafica#carteleria-servicios`, `/productos/merchandising#articulos-generales` y `/productos/merchandising#articulos-clubes`. Las anclas comparten la ruta HTTP de su página; no son siete páginas independientes.

## Queries y redirecciones: qué está comprobado

| Ruta antigua | Destino de categoría propuesto | Comprobado | Equivalencia |
|---|---|---|---|
| `/productos/indumentaria` | `/productos?categoria=indumentaria` | Sí, 390 y 1440 px | Productos y acceso a cinco líneas; no la vista simultánea de tarjetas/descripciones |
| `/productos/grafica` | `/productos?categoria=grafica` | Sí, 390 y 1440 px | Nueve fichas; no los destinos de agrupación |
| `/productos/merchandising` | `/productos?categoria=merchandising` | Sí, 390 y 1440 px | Once fichas; no un subconjunto de clubes o generales |

`CatalogMosaic` lee `categoria` con `URLSearchParams`, admite las tres categorías y actualiza al navegar con Atrás. También admite las anclas simples de categoría como respaldo; el query tiene prioridad. Un valor inválido cae en Indumentaria. La selección de una categoría conserva los demás parámetros y limpia el hash.

**No funciona como traslado de agrupación:** agregar `#articulos-clubes` o `#impresion-ecosolvente` a una URL del catálogo no crea un grupo ni desplaza a un elemento equivalente; esos IDs no existen en el mosaico. Se comprobó la ausencia del ID de clubes y se inspeccionaron los demás. No se proponen URLs con filtros de grupo inexistentes como si fueran funcionales.

### Compatibilidad técnica y SEO

- La guía **instalada** de Next.js y la [documentación oficial de exportación estática](https://nextjs.org/docs/app/guides/static-exports#unsupported-features) señalan las redirecciones y rewrites que requieren servidor como no compatibles con este modo. No recomendar `redirects()` de configuración, Proxy o Route Handler como si GitHub Pages los ejecutara.
- **Opción inmediata más segura:** modificar únicamente el recorrido habitual en una etapa futura y mantener las tres páginas HTTP 200 como landings secundarias. No requiere fingir una redirección ni perder destinos externos.
- **Si después se decide consolidar:** conservar una página estática de compatibilidad con enlace explícito y navegación cliente, o utilizar redirección permanente real cuando el hosting la permita. La primera no es una respuesta HTTP 301 y debe evaluarse como tal; no se implementó ninguna opción.
- Preservar `/Chiks-web` al formar cualquier destino. Los Next Link actuales lo incorporan; una solución futura no debe introducir rutas raíz hardcodeadas que salgan del subdirectorio.
- Los fragmentos `#...` no llegan al servidor HTTP. La compatibilidad de agrupaciones necesita una decisión y, si corresponde, manejo cliente del fragmento o destinos equivalentes previamente disponibles. Una redirección genérica no resuelve su significado.
- Las tres landings tienen títulos y descripciones SEO específicos, canonical propia, Open Graph y presencia en sitemap. Eliminarlas retira esas superficies de entrada, aunque los 23 productos sigan funcionando.
- Se verificó que los tres query de A02 tienen **canonical `/productos`** y HTML inicial con Indumentaria. El cliente selecciona correctamente Gráfica/Merchandising después. Son estados de una misma página, **no tres sustitutos SEO equivalentes** de las landings estáticas. No afirmar que un buscador verá necesariamente una categoría incorrecta: la limitación comprobada es el HTML inicial y la metadata compartida, no una prueba de indexación real.
- Si se consolidan URLs, actualizar los enlaces internos, breadcrumbs visibles, JSON-LD, metadata y sitemap en conjunto; no aplicar noindex masivo a fichas o líneas. Las queries de categoría no necesitan añadirse al sitemap como páginas nuevas mientras mantengan la canónica actual.
- La [guía de migración de URLs de Google](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes) recomienda mapear destinos y coordinar redirecciones y enlaces. No se consultaron Search Console, tráfico o backlinks externos del negocio: el impacto real sobre posiciones o visitas no puede cuantificarse aquí.

## Matriz de impacto

| Elemento | Ubicación actual | Qué sucede al retirar la página | Riesgo | Recomendación |
|---|---|---|---|---|
| 23 fichas y sus rutas | A02 + `catalogEntries` + páginas de fichas | Siguen accesibles por A02 | Bajo si no se borran datos/rutas | **CONSERVAR** |
| Ficha y URL de Remeras | Hija de `/productos/indumentaria/` | Se rompe si se elimina el directorio completo | Alto y confirmado por la estructura | **CONSERVAR** archivo y URL hija |
| Cinco líneas y descripciones | `indumentariaGroups` + páginas propias + desplegable A02 | Siguen accesibles si se mantienen páginas y datos | Bajo; alto si también se retiran líneas | **CONSERVAR** |
| Tarjetas comparativas de líneas | Página de Indumentaria | Dejan de verse juntas en el recorrido principal | Medio, decisión editorial | **REVISAR** si el desplegable basta |
| Agrupación ecosolvente/cartelería | Página Gráfica y categorías de fichas | Pierde su vista conjunta y destinos anclados | Medio | **TRASLADAR** contexto y resolver enlaces |
| General/clubes | Página Merchandising y cálculo de subcategoría | Pierde colección contextual; las fichas siguen | Medio | **TRASLADAR** agrupación útil, sin recategorizar productos |
| Bloque Plotter ecosolvente | Página Gráfica | Se pierde un bloque que repite el panel A02 | Bajo si se conserva la técnica en descripción/datos | **ELIMINAR** duplicación visual |
| Introducciones de categoría | `catalogFamilyDescriptions`, A02 y landings | A02 conserva las tres | Bajo | **CONSERVAR** datos; **ELIMINAR** repetición en recorrido |
| Consejos locales de consulta | Cierre de las tres páginas | Se pierde orientación, no Contacto | Medio comercial | **REVISAR/TRASLADAR** lo validado |
| Instrucción repetida de Mi consulta | Tres landings y panel A02 | A02 conserva la instrucción | Bajo | **ELIMINAR** duplicación |
| «Ver categoría completa» | Footer dinámico del panel A02 | Sigue llevando a la pantalla que se quiere evitar | Bajo | **ELIMINAR/REVISAR** CTA redundante, sin inventar acción |
| URLs raíz antiguas | Tres rutas públicas | 404 si se borran sin compatibilidad | Alto | **REDIRIGIR** solo con mecanismo aprobado; mantener landings mientras tanto |
| Enlaces a cuatro anclas | Inicio, fichas y Soluciones | Pierden destino/contexto | Medio | **REVISAR/TRASLADAR** antes de retirar origen |
| BreadcrumbList y SEO | Breadcrumb, seoPages, sitemap | Referencias a URLs obsoletas si no se actualizan | Alto | **REVISAR** migración coordinada |
| `CatalogIntro` | Solo importado por las tres landings | Podría quedar sin consumidor | Bajo, requiere comprobar al implementar | **REVISAR**; candidato a eliminar después, no ahora |
| ProductCard, SectionDivider, Breadcrumb, Button | Muchas páginas y fichas | Siguen teniendo consumidores | Alto si se borran como «sobrantes» | **CONSERVAR** |
| Mapas y componentes de imágenes | A02, fichas, fallback y otras secciones | No dependen de estas rutas | Alto si se eliminan indiscriminadamente | **CONSERVAR** originales, IA y respaldo |
| `catalogHighlights` | Exportación sin consumidores encontrados | Ya parece sin uso antes del retiro | Bajo; ajeno a la simplificación | **REVISAR** en limpieza separada |
| Configuradores, Mi consulta y F04 | Fichas, layout, store, revisión | No dependen de renderizar landings | Bajo solo si rutas e IDs siguen iguales | **CONSERVAR** |

Las clasificaciones son recomendaciones de análisis, no órdenes ejecutadas. No se eliminó ningún elemento.

## Informe de pérdidas: siete respuestas

1. **¿Cuántos productos dejarían de ser accesibles?** **0 de 23**, al retirar solo las tres páginas del recorrido y conservar A02, fichas y datos. Si se borra por error toda la carpeta de Indumentaria, Remeras sí se rompe: es un escenario distinto y evitable.
2. **¿Qué líneas perderían visibilidad?** Ninguna pierde acceso porque A02 ya muestra las cinco dentro del desplegable. Todas pierden la comparación simultánea de sus tarjetas en esa página, si se deja de visitar. Sus páginas y descripciones se conservan.
3. **¿Qué información exclusiva desaparecería?** La composición conjunta de líneas; las colecciones de dos grupos de Gráfica y dos de Merchandising; las tres orientaciones locales de consulta. Las introducciones compartidas y las descripciones de productos no desaparecen de datos/fichas. El párrafo del plotter es redundante con la información del panel.
4. **¿Qué enlaces quedarían rotos sin redirecciones?** Tres raíces y cuatro destinos con ancla, utilizados por Header, Inicio, Nosotros, A02, cinco líneas, fichas y Soluciones; además de los enlaces de SEO/datos estructurados. Ver el inventario por archivo. Si solo se retiran del menú y las rutas siguen vivas, no hay 404 por esa decisión.
5. **¿Qué componentes quedarían sin uso?** `CatalogIntro` es el candidato confirmado por sus consumidores actuales si desaparece la presentación de las tres landings. No lo serían ProductCard, Breadcrumb, SectionDivider, Button ni los mapas de catálogo. `catalogHighlights` ya no tiene consumidores encontrados y no debe atribuirse como efecto de esta migración.
6. **¿Qué funcionalidades se afectarían?** Clasificación/retorno por breadcrumbs y accesos contextualizados si no se actualizan. No hay dependencia directa del guardado, edición, persistencia, revisión o mensaje WhatsApp respecto de las tres páginas. Afirmarlo deriva de sus rutas/consumidores; no se simuló su eliminación ni se repitió una batería F04.
7. **¿Qué trasladar antes de eliminar las páginas?** Agrupaciones y sus destinos útiles, asesoramiento validado y decisión sobre la comparación de líneas. Primero resolver compatibilidad y SEO; después considerar quitar la presentación. No copiar tarjetas, fotos ni descripciones de fichas que A02 ya conserva.

## Revisión UX con Impeccable y secuencia mínima

**Critique:** el camino directo a una prenda reduce una pantalla opcional; mantener líneas/uso evita que el cliente deba traducir su necesidad a un nombre de producto. No confundir reducir clics con retirar contexto útil.

**Layout:** el mosaico aprobado ya contiene todos los productos. No necesita otra grilla duplicada ni un rediseño. Los cambios futuros de accesos deben mantener su jerarquía y la distinción de Banderas.

**Adapt:** queries, cambio de categoría, desplegable y cierre del menú móvil funcionan en las pruebas. Una nueva compatibilidad debe conservar foco, manejo de Atrás y basePath, sin encadenar pantallas puente innecesarias.

**Audit:** inventario de rutas, enlaces literales y calculados, imágenes, breadcrumbs, SEO y dependencias. No se ejecutó un detector Impeccable ni se atribuyen puntuaciones automáticas. Se aplicaron sus guías documentadas con evidencia del repositorio y navegador.

Orden recomendado para una implementación posterior, **sin realizarla aquí**:

1. Aprobar la separación entre «sacar del recorrido» y «retirar URL», y decidir qué agrupaciones/contexto deben conservarse.
2. Mantener las cinco líneas y la ruta hija de Remeras. No cambiar IDs, slugs, categorías, esquemas F04 o fotos.
3. Validar los consejos comerciales locales y definir el destino equivalente de los cuatro grupos anclados.
4. Actualizar solo accesos generales de Header, Nosotros, Soluciones, breadcrumbs y CTA redundante para apuntar a la categoría A02 correcta. Conservar enlaces directos a fichas/líneas que ya funcionan. Mantener las landings por compatibilidad en esta primera simplificación.
5. Probar los 23 destinos, menús, query/recarga/Atrás y consultas antiguas. No asumir equivalencia de anclas que no existen.
6. Si se aprueba retirar también las URLs, elegir un mecanismo compatible con el hosting, coordinar canonical/OG/sitemap/JSON-LD y verificar código HTTP/basePath. No borrar antes de tener esa estrategia concreta.
7. Solo entonces evaluar retirar la presentación antigua y consumidores realmente huérfanos. Hacer una verificación comercial y técnica final antes de publicar; el respaldo y deploy requerirían su tarea/autorización correspondiente.

## Verificaciones ejecutadas y límites

| Comprobación | Evidencia y resultado |
|---|---|
| Inventario actual | 23 registros únicos, 3/11/9, todos presentes en el modelo real A02 y en su intermedia |
| URLs de categorías con query | Seis vistas: tres categorías × 390/1440 px, categoría correcta, imágenes cargadas y sin desborde |
| Cinco líneas | Desplegable operable por teclado en móvil/escritorio, cinco destinos y Bandas marcada como consulta general |
| Historial y hash | Atrás recupera la categoría; query prevalece sobre hash; no existe grupo clubes en el destino |
| Menú móvil | Enlaces actuales de categorías inspeccionados; navegación a Gráfica y cierre correctos |
| Rutas actuales | 40 respuestas HTTP 200, incluidas las 23 fichas, tres intermedias, cinco líneas, cinco Soluciones, Inicio, Nosotros, Catálogo y Mi consulta |
| Recursos IA | Las 23 miniaturas cargaron en sus categorías; hashes de las imágenes preservados |
| SEO actual | Tres canonicals de categoría y URLs en sitemap; las queries comparten canonical /productos y HTML inicial de Indumentaria |
| Excepciones de navegador | Ninguna en el recorrido probado; un solo navegador aislado, sin capturas nuevas |
| Integridad | Comparación por hash de src, imágenes y AGENTS.md frente al estado inicial; ver conservacion.json |
| No ejecutado | Eliminación simulada, redirecciones, build, ESLint/TypeScript, publicación, recepción WhatsApp o regresión completa de persistencia/conflictos F04. No son necesarios para documentar cambios que todavía no existen |

Las páginas intermedias no se retiraron en esta prueba: los resultados funcionales describen el sistema vigente. La conclusión de impacto se apoya en el inventario y sus dependencias, no se presenta como una migración ya validada. No se hicieron estimaciones numéricas de posicionamiento SEO o rendimiento.

Evidencia: [inventario.json](inventario.json), [verificaciones.json](verificaciones.json), [referencias.json](referencias.json), [seo-actual.json](seo-actual.json), [conservacion.json](conservacion.json).

**Detención:** solo se creó documentación nueva en `docs/a03-a05/`. No se implementó la simplificación ni se modificaron código, rutas, enlaces, fichas, configuradores, Mi consulta, F04, imágenes IA, AGENTS.md o master. Sin commit, push ni deploy.
