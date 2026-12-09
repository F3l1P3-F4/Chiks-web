# A02.3 — Tarjetas visuales del panel derecho

Implementado sobre el prototipo A02.2 en `desarrollo`. [Abrir la vista local](http://localhost:3214/). Si ya estaba abierta, recargar para ver los cambios. Se mantiene el servidor de revisión de A02.2, sin sustituir el catálogo público.

## Cambios

- Se ajustaron las **23 tarjetas**, conservando nombres, categorías, identificadores y destinos.
- Se retiraron las descripciones del renderizado de las tarjetas. Los textos comerciales siguen intactos en los datos y fichas existentes.
- Las miniaturas pasan de 54 × 64 a 88 × 88 px en escritorio amplio. Se adaptan a 72 × 88 px en escritorio intermedio y a 68–80 × 80 px en celular.
- El título gana jerarquía: 17 px en escritorio amplio y 15–16 px en pantallas pequeñas. Se conserva el nombre completo y su peso destacado.
- Las tarjetas mantienen clic completo, flecha, hover, foco visible y navegación interna compatible con `basePath`.
- Ante ausencia de foto se muestra un pictograma específico del producto y «Sin foto». Son iconos esquemáticos, no fotografías ni especificaciones de modelos disponibles. Un fallo de carga activa el mismo reemplazo.

La grilla comunica **producto → nombre → acceso a su ficha**, sin competir con párrafos explicativos. Las miniaturas y los títulos se alinean de forma consistente. Los datos detallados siguen disponibles al abrir la ficha.

## Imagen utilizada en cada tarjeta

Las rutas de la tabla parten de `public/images/`. No se descargaron ni generaron fotografías, ni se modificaron los archivos originales.

| Categoría | Tarjeta | Recurso visual |
| --- | --- | --- |
| Indumentaria | Remeras Personalizadas | `productos/indumentaria-corporativa.webp`; recorte cuadrado de presentación centrado en la prenda |
| Indumentaria | Camperas | Pictograma de campera; «Sin foto» |
| Indumentaria | Conjuntos Deportivos | Pictograma de camiseta y pantalón corto; «Sin foto» |
| Merchandising | Gorras | `productos/gorras-personalizadas.webp` |
| Merchandising | Tazas | `productos/tazas-personalizadas.webp`; acercamiento CSS al grupo de tazas para evitar que el cartel ocupe la miniatura |
| Merchandising | Buzos y Hoodies | Pictograma de buzo; «Sin foto» |
| Merchandising | Llaveros | Pictograma de llavero; «Sin foto» |
| Merchandising | Neceseres | Pictograma de neceser; «Sin foto» |
| Merchandising | Banderas — General | `productos/banderas-publicitarias.webp` |
| Merchandising | Regalos Empresariales | Pictograma de regalo; «Sin foto» |
| Merchandising | Botineros | Pictograma de bolso; «Sin foto» |
| Merchandising | Mochilas | Pictograma de mochila; «Sin foto» |
| Merchandising | Toallones | Pictograma de toallón; «Sin foto» |
| Merchandising | Banderas — Para clubes | Pictograma de bandera; «Sin foto» |
| Gráfica | Lonas | Pictograma de lona; «Sin foto» |
| Gráfica | Banners | Pictograma de banner vertical; «Sin foto» |
| Gráfica | Vinilos | Pictograma de lámina; «Sin foto» |
| Gráfica | Microperforados | Pictograma de panel con puntos; «Sin foto» |
| Gráfica | Backlite | Pictograma de panel iluminado; «Sin foto» |
| Gráfica | Marquesinas | Pictograma de cartel frontal; «Sin foto» |
| Gráfica | Vidrieras | `optimizadas/vidriera.webp` |
| Gráfica | Ploteo Vehicular | `productos/ploteo-vehicular.webp` |
| Gráfica | Stands y Cartelería | `trabajos/trabajo-03-stand.webp` |

Total: siete fotos reales y dieciséis pictogramas de reemplazo. Los dos encuadres particulares se aplican exclusivamente a estas miniaturas mediante CSS, sin deformar las fotos. Las demás conservan la fotografía completa con `contain`.

## Indicadores secundarios

No se agregaron chips de deporte, eventos, empresa u otros usos a todas las tarjetas: añadirían otra capa de lectura y podrían sugerir asociaciones comerciales no confirmadas.

Solo se conservaron dos calificadores breves, **«General»** y **«Para clubes»**, para distinguir las fichas homónimas Banderas. Se apoyan en la diferenciación ya existente en A02.2; no cambian sus títulos, categorías ni rutas. No se incorporaron iconos secundarios de uso.

## Validación

Se reutilizó el cliente CDP existente de F04 con una única instancia aislada de Chromium. Se registró la situación anterior antes de editar.

| Prueba | Resultado |
| --- | --- |
| Tres categorías en 320, 390, 768, 1024, 1280 y 1440 px | 18 combinaciones correctas |
| Inventario, nombres y enlaces | 23 fichas conservadas; agrupación 3/11/9 |
| Presentación de tarjetas | Sin párrafos descriptivos; títulos sin desbordes; miniaturas de tamaño uniforme dentro de cada ancho |
| Imágenes reales | Todas cargaron; sin deformación de proporciones |
| Ausencia de foto | Pictograma específico y etiqueta en las 16 fichas pendientes |
| Error de carga provocado en una miniatura real | Reemplazo del producto visible y con nombre accesible |
| Teclado | Tab recorre las tarjetas en orden; Enter/Espacio operan categorías; foco visible |
| Enlaces | Mismos destinos que los datos vigentes; generación con `/Chiks-web` correcta |
| Movimiento reducido | Transiciones desactivadas |
| Mosaico izquierdo | DOM y geometría iguales antes/después en las 18 vistas |
| Producción, configuración y AGENTS.md | 100 archivos con hashes conservados |
| Errores JavaScript | Ninguno registrado |
| ESLint dirigido y sintaxis Node | Correctos |

Resultados: [pruebas.json](pruebas.json). Línea de base: [antes.json](antes.json). Prueba reproducible: [comprobar.mjs](comprobar.mjs), con `F04_CDP_URL` apuntando a un Chromium aislado.

No se repitieron TypeScript, compilación ni la batería comercial de F04: solo cambió JavaScript/CSS del prototipo independiente, fuera de las rutas Next.js. No se alteraron componentes o tipos de la aplicación. Los destinos permanecen idénticos a los comprobados en A02.2; en esta etapa se verificó su conservación y la generación del prefijo, sin repetir las 31 peticiones HTTP.

## Comparación visual

- [Antes · escritorio](capturas/antes-indumentaria-1440.png) / [Después · escritorio](capturas/despues-indumentaria-1440.png)
- [Antes · celular](capturas/antes-indumentaria-390.png) / [Después · celular](capturas/despues-indumentaria-390.png)
- [Merchandising · después](capturas/despues-merchandising-1440.png)
- [Gráfica · después](capturas/despues-grafica-1440.png)

Se aplicaron manualmente las guías de Impeccable sobre jerarquía, densidad, alineación y adaptación. Su lanzador continuó indisponible; no se simuló la ejecución de detectores.

## Archivos

Modificados:

- `docs/a02.2/mosaico.js`: pictogramas, reemplazo de imágenes y contenido sintético de las tarjetas.
- `docs/a02.2/mosaico.css`: tamaño de miniaturas, jerarquía del título y encuadres localizados.

Creados en `docs/a02.3/`: este informe, comprobación dirigida, resultados y seis capturas comparativas/representativas.

Pendiente: incorporar las dieciséis fotografías específicas. Los pictogramas permiten identificar el producto durante la revisión, pero no sustituyen esas fotos definitivas.

Mosaico izquierdo, Header, Footer, catálogo público, datos, rutas, Mi consulta y cambios locales anteriores conservados. Sin dependencias nuevas, commit, push ni deploy. La tarea se detiene en A02.3.
