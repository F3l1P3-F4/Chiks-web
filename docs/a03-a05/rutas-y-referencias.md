# Referencias exactas a páginas intermedias

Búsqueda actual de literales en src, más expansión de rutas dinámicas y comprobación HTML. No se buscaron como rutas las imágenes cuyos nombres empiezan por «indumentaria-», ni se confundió la ficha hija de Remeras con la raíz de categoría.

## Referencias literales

| Archivo y línea | Ruta actual | Destino o acción propuesta | Riesgo |
|---|---|---|---|
| src/app/nosotros/page.tsx:24 | /productos/indumentaria | /productos?categoria=indumentaria | Bajo: conservar manejo de menú/foco |
| src/app/nosotros/page.tsx:25 | /productos/grafica | /productos?categoria=grafica | Bajo: conservar manejo de menú/foco |
| src/app/nosotros/page.tsx:26 | /productos/merchandising | /productos?categoria=merchandising | Bajo: conservar manejo de menú/foco |
| src/app/page.tsx:56 | /productos/merchandising#articulos-clubes | REVISAR: /productos?categoria=merchandising no conserva el grupo; mantener origen hasta trasladar agrupación/ancla | Medio: pérdida de contexto, no de ficha |
| src/app/page.tsx:63 | /productos/grafica | /productos?categoria=grafica | Bajo: conservar manejo de menú/foco |
| src/app/page.tsx:70 | /productos/grafica#carteleria-servicios | REVISAR: /productos?categoria=grafica no conserva el grupo; mantener origen hasta trasladar agrupación/ancla | Medio: pérdida de contexto, no de ficha |
| src/app/page.tsx:70 | /productos/grafica | /productos?categoria=grafica | Bajo: conservar manejo de menú/foco |
| src/app/page.tsx:77 | /productos/grafica#impresion-ecosolvente | REVISAR: /productos?categoria=grafica no conserva el grupo; mantener origen hasta trasladar agrupación/ancla | Medio: pérdida de contexto, no de ficha |
| src/app/page.tsx:77 | /productos/merchandising#articulos-generales | REVISAR: /productos?categoria=merchandising no conserva el grupo; mantener origen hasta trasladar agrupación/ancla | Medio: pérdida de contexto, no de ficha |
| src/app/page.tsx:84 | /productos/grafica#carteleria-servicios | REVISAR: /productos?categoria=grafica no conserva el grupo; mantener origen hasta trasladar agrupación/ancla | Medio: pérdida de contexto, no de ficha |
| src/app/page.tsx:84 | /productos/grafica#carteleria-servicios | REVISAR: /productos?categoria=grafica no conserva el grupo; mantener origen hasta trasladar agrupación/ancla | Medio: pérdida de contexto, no de ficha |
| src/app/productos/ficha/[slug]/page.tsx:39 | /productos/merchandising#articulos-clubes | REVISAR: breadcrumb de agrupación; destino actual específico no equivalente a /productos?categoria=merchandising | Medio: 20 fichas pierden enlace de subagrupación |
| src/app/productos/ficha/[slug]/page.tsx:40 | /productos/merchandising#articulos-generales | REVISAR: breadcrumb de agrupación; destino actual específico no equivalente a /productos?categoria=merchandising | Medio: 20 fichas pierden enlace de subagrupación |
| src/app/productos/grafica/page.tsx:12 | /productos/grafica | Referencia a la propia página: mantener durante transición; retirar con su contenido tras decidir compatibilidad | Bajo en enlaces propios; conservar ruta hija Remeras |
| src/app/productos/grafica/page.tsx:17 | /productos/grafica | Referencia a la propia página: mantener durante transición; retirar con su contenido tras decidir compatibilidad | Bajo en enlaces propios; conservar ruta hija Remeras |
| src/app/productos/indumentaria/page.tsx:14 | /productos/indumentaria | Referencia a la propia página: mantener durante transición; retirar con su contenido tras decidir compatibilidad | Bajo en enlaces propios; conservar ruta hija Remeras |
| src/app/productos/indumentaria/page.tsx:19 | /productos/indumentaria | Referencia a la propia página: mantener durante transición; retirar con su contenido tras decidir compatibilidad | Bajo en enlaces propios; conservar ruta hija Remeras |
| src/app/productos/merchandising/page.tsx:12 | /productos/merchandising | Referencia a la propia página: mantener durante transición; retirar con su contenido tras decidir compatibilidad | Bajo en enlaces propios; conservar ruta hija Remeras |
| src/app/productos/merchandising/page.tsx:17 | /productos/merchandising | Referencia a la propia página: mantener durante transición; retirar con su contenido tras decidir compatibilidad | Bajo en enlaces propios; conservar ruta hija Remeras |
| src/components/Header.tsx:11 | /productos/indumentaria | /productos?categoria=indumentaria | Bajo: conservar manejo de menú/foco |
| src/components/Header.tsx:12 | /productos/merchandising | /productos?categoria=merchandising | Bajo: conservar manejo de menú/foco |
| src/components/Header.tsx:13 | /productos/grafica | /productos?categoria=grafica | Bajo: conservar manejo de menú/foco |
| src/components/IndumentariaGroup.tsx:14 | /productos/indumentaria | /productos?categoria=indumentaria | Bajo: conservar manejo de menú/foco |
| src/data/solutionProfiles.ts:20 | /productos/merchandising#articulos-clubes | REVISAR: /productos?categoria=merchandising no conserva el grupo; mantener origen hasta trasladar agrupación/ancla | Medio: pérdida de contexto, no de ficha |
| src/data/solutionProfiles.ts:44 | /productos/indumentaria | /productos?categoria=indumentaria | Bajo: conservar manejo de menú/foco |
| src/data/solutionProfiles.ts:50 | /productos/indumentaria | /productos?categoria=indumentaria | Bajo: conservar manejo de menú/foco |
| src/data/solutionProfiles.ts:56 | /productos/grafica | /productos?categoria=grafica | Bajo: conservar manejo de menú/foco |
| src/data/solutionProfiles.ts:62 | /productos/grafica | /productos?categoria=grafica | Bajo: conservar manejo de menú/foco |
| src/data/solutionProfiles.ts:68 | /productos/grafica | /productos?categoria=grafica | Bajo: conservar manejo de menú/foco |
| src/lib/seo.ts:12 | /productos/indumentaria | Mantener mientras exista la página; al migrar revisar metadata, canonical, Open Graph y sitemap | Alto si se elimina o consolida sin plan SEO |
| src/lib/seo.ts:13 | /productos/merchandising | Mantener mientras exista la página; al migrar revisar metadata, canonical, Open Graph y sitemap | Alto si se elimina o consolida sin plan SEO |
| src/lib/seo.ts:14 | /productos/grafica | Mantener mientras exista la página; al migrar revisar metadata, canonical, Open Graph y sitemap | Alto si se elimina o consolida sin plan SEO |

## Referencias calculadas y consumidores

| Origen | Expansión actual | Propuesta | Riesgo |
|---|---|---|---|
| CatalogMosaic.tsx · footer del panel | /productos/{category.slug}: 3 destinos | Quitar o sustituir «Ver categoría completa» tras aprobación; ya muestra todos los productos de la categoría | Bajo; no retirar las 23 tarjetas |
| ProductDetail.tsx | Breadcrumb de categoría para 21 fichas generales | /productos?categoria={categorySlug}; conservar label comercial | Medio: revisar retorno y datos estructurados |
| RemerasProductDetail.tsx | Breadcrumb de Remeras y Lonas | Query equivalente de categoría; conservar rutas de las dos fichas | Medio; no tocar configuradores |
| IndumentariaGroup.tsx | Breadcrumb /productos/indumentaria en cinco líneas | /productos?categoria=indumentaria | Bajo; conservar acceso contextual |
| Breadcrumb.tsx | absoluteUrl(item.href) -> BreadcrumbList | Actualizar junto con los enlaces visibles; no dejar JSON-LD con destinos obsoletos | Medio SEO |
| lib/seo.ts + app/sitemap.ts | Tres páginas de categoría en seoPages, canonical, OG y sitemap | Mantener si son landings; consolidar solo después de aprobar migración | Alto si se dejan URLs 404 o canonicals incoherentes |
| Header.tsx | PRODUCT_LINKS alimenta escritorio y móvil | Tres queries de categoría, conservando onClick/closeMenu | Bajo; verificar cierre, foco y estados activos |
| SolutionDetail.tsx | Botón catalogHref de cinco perfiles; los servicios sin vínculo específico quedan como texto, sin enlace propio | Queries de categoría; no cambiar enlaces directos válidos a fichas o líneas | Medio si servicios amplios pierden contexto |

## Ausencias confirmadas y exclusiones

- Footer.tsx enlaza /productos, no las tres páginas intermedias: conservar.
- Contacto y FAQ remiten a /productos o Mi consulta/Contacto: no necesitan cambiar por este retiro.
- ConsultationReview y ConsultationIndicator usan /productos, /mi-consulta y rutas de fichas, sin dependencia directa de páginas intermedias.
- La ruta /productos/indumentaria/remeras-personalizadas NO es una intermedia: conservarla. No aplicar un reemplazo a todas las URLs con ese prefijo.
- Los imports de fotografías /images/productos/indumentaria-*.webp no son enlaces de navegación: conservar.

## Evidencia reproducida

Se registraron 32 referencias literales y 66 ocurrencias de enlaces afectados en 40 respuestas HTML muestreadas. Los 66 enlaces no incluyen el submenú condicional cerrado del Header ni el footer dinámico del mosaico no seleccionado; por eso no se presentan como censo total de enlaces renderizados. referencias.json contiene cada origen, etiqueta y destino; los componentes calculados anteriores completan la búsqueda de código.
