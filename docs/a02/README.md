⚠️ DEGRADED: single-context (revisión manual de criterios autorizada; comandos de Impeccable no operativos).

# A02.1 — Auditoría y alternativas del Catálogo

8 de diciembre de 2026 · `desarrollo` · HEAD `a1f0c67`.

**El catálogo funciona y conserva su identidad, pero la exploración visual es desigual.** El principal problema es la combinación de fotografías faltantes, grandes espacios reservados y productos visualmente relegados. No se detectaron rutas rotas ni desbordes en la muestra revisada. Se recomienda evaluar **C — Exploración directa**, sin activarla automáticamente.

Esta etapa no modifica la web. Las tres propuestas son prototipos separados en `docs/a02/`; no hay una ganadora implementada ni se inicia A02.2.

## Comparar las propuestas

Con el servidor de comparación local activo:

- [A — Optimización del catálogo actual](http://localhost:3213/#a)
- [B — Catálogo editorial por categorías](http://localhost:3213/#b)
- [C — Exploración directa](http://localhost:3213/#c)

Las pestañas superiores cambian de propuesta. «Abrir catálogo actual» permite contrastarlas con la web real. Los botones «Ver ficha» llevan a las páginas existentes en `http://localhost:3000`; ninguna propuesta guarda productos, datos personales ni solicitudes.

Para iniciar nuevamente el comparador desde la raíz del repositorio:

```powershell
npm run dev
# En otra terminal:
node docs/a02/preview.mjs
```

Se sirve únicamente en loopback, puerto 3213. Ctrl+C en esa terminal lo detiene. No es un despliegue. También puede abrirse `docs/a02/index.html` directamente en un navegador: los scripts y fotografías usan archivos locales; los enlaces a fichas requieren Next en ejecución.

La interfaz de revisión y su franja de marca son contexto del prototipo; **no sustituyen ni proponen cambios en Header o Footer**.

## Método y alcance real

Se aplicaron manualmente las guías de Impeccable `critique`, `audit`, `layout`, `adapt` y `polish`, más la comprobación visual del resultado. No se ejecutaron sus detectores, su flujo formal de doble evaluación independiente ni una auditoría automática certificada. El pedido permite utilizar los criterios manualmente cuando los comandos no están operativos.

Se revisaron componentes y datos reales antes de formular las propuestas. Se inspeccionaron en Chromium las cuatro páginas principales y las cinco líneas de Indumentaria a 390 y 1440 px; los prototipos se comprobaron además a 768 px. Los juicios de diseño se distinguen de las mediciones y no equivalen a pruebas con clientes reales.

No se auditaron nuevamente F04, los configuradores ni la arquitectura general. Se reutilizó el cliente CDP existente, con un único Chromium aislado. No hubo instalaciones, builds generales ni modificaciones de TypeScript de producción: no eran necesarios para estos documentos y prototipos HTML/CSS/JS.

## Inventario que se conserva

| Categoría comercial | Fichas | Con fotografía asociada | Sin fotografía asociada |
| --- | ---: | ---: | ---: |
| Indumentaria | 3 | 1 | 2 |
| Merchandising | 11 | 3 | 8 |
| Gráfica | 9 | 3 | 6 |
| **Total** | **23** | **7** | **16** |

No son las cuatro familias técnicas de V14. Buzos y Hoodies continúa en Merchandising; las dos fichas de Banderas conservan su contexto y su URL. Las cinco líneas siguen siendo Egresados, Deportiva, Empresarial, Bandas y Personalizada.

El catálogo general presenta nueve destacados, tres con fotografía y seis con marcador. Su índice de texto permite llegar a las 23 fichas. No faltan catorce rutas: falta una presentación visual equivalente para descubrirlas.

[Inventario de las 23 fichas y cinco agrupaciones](inventario.md).

## Diagnóstico: hallazgos y severidad

P0 = impide utilizar el catálogo. P1 = fricción importante para descubrir o elegir. P2 = refinamiento. **No se encontró un P0 en el alcance probado.**

| ID | Prioridad | Evidencia y pantalla | Impacto | Recomendación |
| --- | --- | --- | --- | --- |
| UX01 | P1 | `/productos`: nueve tarjetas y un índice de 23 enlaces situado a Y≈4747 px en móvil y Y≈2402 px en escritorio. `src/app/productos/page.tsx:28` y `:40`. | Los artículos fuera de destacados se descubren principalmente por texto o entrando a categorías. El ancla «Ver todos los productos» ya permite saltar: no es un bloqueo. | Mantener el acceso directo y evaluar una grilla completa o una presentación que dé visibilidad a los demás artículos. |
| UX02 | P1 | `/productos/grafica`: cinco soportes de impresión sin foto, bloque de tecnología y comienzo de servicios sin foto antes de Vidrieras. Primera área con fotografía a Y≈3883 px en móvil y Y≈2284 px en escritorio. `src/app/productos/grafica/page.tsx:38`. | El usuario puede recorrer varias pantallas sin ver una fotografía real disponible de esa categoría. | Reducir el peso de los estados sin foto y facilitar acceso visible a los dos grupos; evaluar la ubicación del bloque técnico. Reordenar la presentación debe aprobarse, sin reasignar productos. |
| UX03 | P1 de contenido/presentación | 16 de 23 fichas sin fotografía propia; seis de nueve destacados sin foto. `catalogEntries.ts`, `ProductCard.tsx:20`, `CatalogImage.tsx:31`. | Una parte importante de la grilla comunica ausencia de material antes que producto. La interfaz no puede resolverlo inventando fotografías. | Estado neutro más compacto y plan de fotos específicas. Mantener nombre, descripción y acceso a la ficha. |
| UX04 | P2 | El encabezado de imagen 4:3 usa `object-contain`. En Remeras a 390 px, la caja mide 341×254,75, pero la imagen panorámica ocupa unos 341×149,66 px: aproximadamente 59 % del área. `CatalogImage.tsx:38`. | Hay bandas libres que aumentan la altura de las tarjetas sin ampliar realmente el producto. | Probar un marco más adecuado a la fotografía; mantener `contain` para evitar recortes engañosos. Los prototipos usan 16:10 sin deformación. |
| UX05 | P2 | Foto y título de las tarjetas actuales no son enlaces; solo lo es «Ver ficha». `ProductCard.tsx:20` y `:36`. El CTA mide al menos 44 px y funciona. | Tocar una foto no abre el producto, aunque sea un gesto habitual al explorar. | Una única área de enlace extendida a la tarjeta, con nombre accesible específico; evitar tres paradas de teclado para el mismo destino. Implementado únicamente en los prototipos. |
| UX06 | P2 | Indumentaria ofrece tres productos como enlaces y luego cinco tarjetas de agrupación. Primera tarjeta a Y≈901 px y primera fotografía a Y≈1328 px en móvil. `indumentaria/page.tsx:28` y `:43`. | Se combinan dos maneras de explorar antes de mostrar mucho contenido visual; el usuario debe entender «producto» frente a «línea». | Conservar ambas, dar prioridad a la intención actual y presentar las líneas como accesos contextuales claramente diferenciados. |
| UX07 | P2 / decisión comercial | Bandas tiene `products: []` y la página muestra descripción y «Consultar por esta línea», sin una explicación expresa de que no hay fichas vinculadas. `indumentariaGroups.ts:34`, `IndumentariaGroup.tsx:19`. | Puede esperarse una lista de artículos que no aparece. La ruta existe y la consulta general es válida. | Explicar el estado de asesoramiento y confirmar qué productos corresponde vincular. No inventar ni asignar Buzos a esa línea. |
| UX08 | P2 | Enlaces de categorías y breadcrumbs más pequeños que los CTA: alturas observadas de aproximadamente 32–36 px; CTA de ficha de 44 px. | Menor comodidad táctil en accesos secundarios. No se informa como un incumplimiento automático de WCAG: el umbral mínimo no es siempre 44 px. | Aumentar el área útil de los accesos secundarios sin agrandar todos los textos. |
| UX09 | Pendiente comercial | Algunas fotos, especialmente Tazas, incluyen teléfono, correo o identificadores impresos. Se conservaron los archivos reales. | El visitante puede interpretarlos como canales vigentes, aunque los datos comerciales del sitio estén pendientes. | Confirmar su vigencia con Aldana y Karina. No extraerlos como datos de contacto verificados ni editar fotografías en esta tarea. |

### Fortalezas que conviene conservar

- Tres categorías reconocibles y accesibles desde el catálogo y la navegación.
- Todas las fichas tienen rutas existentes; las agrupaciones no duplican las fichas de producto.
- Datos centralizados y relaciones ya establecidas; no hace falta reconstruir el catálogo.
- Fondo azul coherente con Inicio, superficies blancas y acentos de marca.
- Nombres, usos y descripciones suficientes para orientar una primera exploración, aunque parte de las afirmaciones requiere validación comercial.
- CTA «Ver ficha» y «Ver línea» distinguen dos destinos; «Consulta general» conserva una vía sin selección de productos.
- Estado «Sin imagen disponible» claro, con tratamiento de error de carga en `CatalogImage` y etiqueta para imágenes ilustrativas cuando corresponda.
- Jerarquía de encabezados consistente en las páginas actuales revisadas, foco visible y ausencia de desbordes.

## Respuestas a las doce preguntas

| Pregunta | Conclusión |
| --- | --- |
| ¿Comunica qué ofrece Las Chikas? | Sí: el texto inicial identifica las tres áreas. La evidencia fotográfica es desigual y Gráfica demora especialmente en mostrarla. |
| ¿Se identifican las categorías? | Sí. Conviene conservar esos tres nombres y separar visualmente categorías, líneas y productos. |
| ¿Categorías o destacados primero? | Depende de la intención. B facilita elegir un área; A conserva selección editorial; C favorece descubrir artículos concretos. Con 23 fichas, la exploración directa es manejable. |
| ¿Demasiados clics? | No siempre: destacados e índice permiten abrir una ficha con un clic. El recorrido por categoría, línea y producto puede llevar tres. La mayor fricción medida es el scroll, no una obligación de hacer muchos clics. |
| ¿Tamaños de tarjetas adecuados? | El ancho es legible: 343 px en móvil y unos 392 px en la grilla principal de escritorio. La altura y los grandes campos vacíos tienen más margen de mejora que el ancho. |
| ¿Fotografías suficientes? | Las disponibles se cargan y no se deforman, pero solo siete productos tienen foto; `contain` dentro de un marco fijo puede reducir el área fotografiada. |
| ¿Qué ocurre sin foto? | El estado actual es explícito y honesto; su repetición visual es pesada. Los prototipos reducen ese bloque, sin sustituirlo con imágenes de otros productos. |
| ¿Títulos y descripciones ayudan? | En general sí. Algunos nombres se repiten, como Banderas, y necesitan conservar su contexto. No corresponde convertir afirmaciones del código en especificaciones comercialmente confirmadas. |
| ¿Botones claros? | Sí para «Ver ficha», «Ver línea» y «Consulta general». Mejoraría la superficie clickeable de las tarjetas, sin introducir un presupuesto simulado desde el catálogo. |
| ¿Demasiados elementos? | No hay un exceso general de adornos. Sí se acumulan introducción, ayuda, navegación, divisores, encabezados y repetición de categoría antes o dentro de las tarjetas. |
| ¿Funciona en celular? | Funciona sin desbordes; el recorrido es largo, especialmente en Gráfica. Deben priorizarse la densidad útil y los blancos, además de los tamaños táctiles. |
| ¿Es coherente con Inicio? | Sí en color, tipografía y superficies. La portada exhibe fotografía y acción antes; el catálogo tiene más texto y estados vacíos. Puede mejorarse esa continuidad sin rediseñar la identidad. |

## Tres alternativas comparables

### A — Optimización del esquema actual

Conserva los mismos nueve destacados, sus tres grupos comerciales y el directorio de las 23 fichas. Reduce el bloque sin imagen, adapta el marco fotográfico a 16:10, simplifica la presentación y extiende el enlace a la tarjeta completa. No cambia qué productos se consideran destacados.

**Ventaja:** menor intervención y riesgo; familiar para quien ya usa el sitio. **Límite:** los otros catorce productos continúan dependiendo de categorías o directorio y persiste la necesidad de fotografías.

| Escritorio | Celular |
| --- | --- |
| ![A escritorio](capturas/propuesta-a-1440.png) | ![A celular](capturas/propuesta-a-390.png) |

### B — Editorial por categorías

Presenta tres entradas con fotografías representativas reales de Remeras, Tazas y Vidrieras, todas correspondientes a su categoría. «Ver productos aquí» salta al grupo en la misma página; «Abrir categoría» conserva la ruta existente. Debajo se encuentran las 23 fichas y los accesos a las cinco líneas de Indumentaria.

**Ventaja:** reduce la decisión inicial a tres áreas y explica la amplitud del negocio. **Límite:** en móvil las tres entradas ocupan espacio antes de las tarjetas individuales. No debería obligarse a entrar a una página adicional para recién encontrar productos.

| Escritorio | Celular |
| --- | --- |
| ![B escritorio](capturas/propuesta-b-1440.png) | ![B celular](capturas/propuesta-b-390.png) |

### C — Exploración directa

Presenta las 23 fichas con controles de categoría. La propuesta muestra primero las fotografías disponibles; es un orden visual declarado, **no una nueva selección comercial de destacados ni una reasignación de productos**. Al filtrar, el usuario conserva el acceso a la página de categoría y, en Indumentaria, a sus cinco líneas mediante un desplegable contextual. Todos los productos permanecen accesibles.

Los filtros funcionan solo en este prototipo: actualizan el número de resultados, tienen estado accesible y no guardan preferencias. La selección de «Todos» restaura el listado completo. Las tarjetas tienen una sola parada de teclado por destino.

**Ventaja:** permite descubrir todo el catálogo sin una decisión previa y facilita ver el material real disponible. **Límite:** una lista de 23 artículos aún requiere desplazamiento en celular; el filtro y el orden de exploración deben aprobarse. No resuelve por sí sola las dieciséis fotografías faltantes.

| Escritorio | Celular |
| --- | --- |
| ![C escritorio](capturas/propuesta-c-1440.png) | ![C celular](capturas/propuesta-c-390.png) |

## Matriz de evaluación

Valoración de diseño fundamentada, no resultados de un estudio con clientes. En complejidad se describe esfuerzo relativo, no presupuesto ni plazo.

| Criterio | A | B | C |
| --- | --- | --- | --- |
| Encontrar un producto concreto | Buena si es destacado; media para el resto | Buena si el usuario reconoce su categoría | Alta: catálogo completo y filtro directo |
| Calidad visual | Más compacta; conserva marcadores entre destacados | Mayor protagonismo de las tres áreas | Mayor presencia de fotos reales y variedad de productos |
| Móvil | Familiar, pero sigue siendo un recorrido por destacados | Clara orientación inicial; demora más la primera ficha | Mejor acceso directo; requiere controles de filtro claros |
| Pasos hasta la ficha | 1 desde destacado o índice | 2 si se usa salto a grupo y ficha; 2–3 por páginas de categoría/línea | 1 sin filtrar; 2 si se filtra antes |
| Accesibilidad | Enlace de tarjeta único; pocos controles nuevos | Enlaces y anclas nativas; hay que distinguir sus dos acciones | Botones nativos, estado anunciado y foco conservado; mayor responsabilidad de implementar bien el filtro |
| Identidad | Muy alta continuidad | Muy alta continuidad, enfoque más editorial | Alta continuidad sin añadir una identidad nueva |
| Capacidad de crecer | Media: destacar no equivale a mostrar todo | Alta para nuevas líneas bien definidas | Alta para el tamaño actual; con muchos más productos podría necesitar búsqueda |
| Complejidad | Baja | Media por composición y navegación contextual | Media por listado completo, filtro y pruebas de estado |
| Componentes afectados en una implementación futura | Catálogo y variante contextual de tarjeta | Catálogo, bloques de categoría y tarjeta | Catálogo, explorador liviano y variante de tarjeta |
| Riesgo principal | Mejora parcial de descubrimiento | Añadir una pantalla de selección que no aporte valor | Ocultar productos accidentalmente si se implementa mal el filtro |

### Recomendación

**Recomiendo comparar C como candidata principal y A como opción de menor alcance.** C responde mejor al objetivo de encontrar productos y llegar a su ficha, mantiene visibles las tres categorías y aprovecha siete fotografías reales sin inventar otras. Sus filtros son proporcionales a 23 artículos; no requieren librería, backend ni cambios de F04.

B es una alternativa válida si Aldana y Karina quieren que el visitante elija primero un área comercial. No la recomiendo por encima de C para alguien que llega buscando «Tazas» o «Gorras», porque esa decisión adicional no siempre aporta información.

La aprobación debe incluir el orden «fotografías disponibles primero». Una prioridad comercial distinta puede reemplazarlo sin cambiar categorías ni duplicar fichas. **Esta recomendación no activa ninguna alternativa.**

## Medidas y navegación

### Web actual

Coordenadas del documento, en píxeles CSS. «Foto» indica el comienzo de la caja de imagen; con `object-contain` el primer píxel fotografiado puede estar más abajo.

| Página | Primera tarjeta, móvil | Primera caja con foto, móvil | Primera caja con foto, escritorio |
| --- | ---: | ---: | ---: |
| Catálogo | 680 | 681 | 596 |
| Indumentaria | 901 | 1328 | 727 |
| Merchandising | 697 | 698 | 599 |
| Gráfica | 749 | 3883 | 2284 |

La cifra histórica de unos 2027 px de otra auditoría no se reutilizó: la medición actual del catálogo general es 681 px. No se informa como un problema vigente ya corregido.

### Comparación normalizada de propuestas

Los prototipos llevan una barra de revisión y una franja de marca distintas del Header real. Para no atribuirles una falsa ventaja o desventaja, esta tabla mide desde el comienzo de `main`.

| Vista | Primera caja con foto a 390 px | A 1440 px | Qué fotografía se ve |
| --- | ---: | ---: | --- |
| Actual | 600 | 507 | Remeras, producto |
| A | 461 | 366 | Remeras, producto |
| B | 214 | 227 | Remeras como entrada de categoría; la primera tarjeta de producto está bastante más abajo |
| C | 365 | 326 | Remeras, producto |

No se usan estas cifras como objetivo arbitrario de altura. B muestra antes una imagen, pero esa imagen sirve para elegir categoría; C permite llegar antes a una ficha individual. La elección depende del recorrido buscado.

## Accesibilidad y validaciones ejecutadas

- Nueve rutas del catálogo/agrupaciones inspeccionadas a 390 y 1440 px: 18 estados, sin desbordes horizontales.
- Las tres propuestas verificadas a 390, 768 y 1440 px; fotografías cargadas, sin deformaciones ni productos duplicados en sus grillas.
- 33 rutas reales comprobadas mediante HTTP: catálogo, categorías, agrupaciones, 23 fichas y Contacto. Todas respondieron 200.
- Propuesta C: filtros comprobados con 23, 3, 11 y 9 productos. Enter conserva el foco del botón y actualiza el estado.
- Clic en una fotografía del prototipo abre la ficha real de Tazas; no se agregó nada a Mi consulta.
- CTA actual «Ver ficha»: foco visible, outline sólido con offset de 4 px y altura de 44 px.
- En las propuestas, enlace único por tarjeta, nombres accesibles específicos, foco visible y controles de al menos 44 px. Sin animaciones ni interacciones de hover obligatorias.
- Comprobación de sintaxis Node en los scripts nuevos. Ninguna excepción JavaScript registrada en la batería final.

Las capturas actuales se guardan como `capturas/actual-*.png`; las propuestas como `capturas/propuesta-*.png`. Evidencia: `auditoria-actual.json`, `auditoria.json` y `pruebas-propuestas.json`. El último archivo registra la versión final de los prototipos.

La pila tipográfica es la misma base sans serif Inter/system-ui. En este servidor de desarrollo no se encontró un recurso webfont Inter en las hojas entregadas: se utilizó el fallback del sistema, sin descargar ni cambiar fuentes. No se certificó WCAG ni se hicieron pruebas con lectores de pantalla, teléfonos físicos o usuarios comerciales. No se midieron conversiones ni rendimiento de producción.

El marco 16:10 reduce el espacio libre de fotografías panorámicas, pero una fotografía vertical como Banderas puede verse más pequeña que en 4:3. Antes de trasladar una propuesta a producción debe revisarse ese caso y contemplarse una presentación contextual por imagen; no se propone un recorte universal.

## Impacto futuro en componentes compartidos

| Componente o datos | Reutilizar | Cambio eventual que necesitaría aprobación |
| --- | --- | --- |
| `catalogEntries.ts`, `catalogNavigation.ts`, `indumentariaGroups.ts` | Identificadores, rutas, grupos y destacados existentes | Ninguna reasignación. El orden visual debe ser independiente de la estructura comercial. |
| `ProductCard.tsx` y su módulo CSS | Título, descripción, foto y CTA | Variante exclusiva del contexto catálogo: estado sin foto más compacto y enlace extendido. Evitar efectos globales en fichas y relacionados. |
| `CatalogImage.tsx` | Fotografía real, fallback y tratamiento de errores | Mantener las proporciones; no convertir imágenes de categoría en fotos de productos diferentes. |
| `CatalogIntro`, `SectionDivider`, `Breadcrumb` | Componentes existentes y jerarquía semántica | Reducir repetición/espacio donde aporte valor; conservar enlaces y rutas. |
| `/productos` | Página existente | Cambiar la composición solo tras elegir A, B o C. |
| Páginas de categorías | Estructura y agrupaciones actuales | Ajustes posteriores específicos, especialmente ubicación de información técnica y prioridad visual en Gráfica. No quedan rediseñadas por estos prototipos. |
| Header, Footer, A01, F04 y fichas guiadas | Intactos | Sin cambios previstos para implementar una opción del catálogo. |

## Riesgos y decisiones pendientes

1. Elegir entre A, B y C; confirmar si se prioriza una entrada por categorías o descubrimiento directo.
2. Validar qué productos deben ser destacados y si se acepta el orden visual por disponibilidad de fotografía.
3. Incorporar las 16 fotos específicas faltantes indicadas en el inventario; no resolverlas con sustituciones ambiguas.
4. Confirmar los productos de Bandas y las diferencias de alcance entre líneas. No mover Buzos y Hoodies desde Merchandising sin decisión comercial.
5. Revisar las afirmaciones ya existentes, como «Producción 100% propia», materiales/técnicas y las descripciones de líneas. Se reutilizaron; esta auditoría no las confirma ni las reescribe.
6. Confirmar los datos de contacto impresos dentro de fotografías existentes.
7. Si se elige C, comprobar en la implementación definitiva que ocultar/mostrar resultados mantenga las 23 fichas, su accesibilidad y su compatibilidad con Next y `basePath`. El prototipo no reemplaza esa futura verificación.

## Archivos de esta etapa y preservación

Solo se crearon archivos dentro de `docs/a02/`:

- Este informe e `inventario.md`.
- `index.html`, `estilos.css`, `prototipos.js`: comparación aislada.
- `datos.js`: instantánea generada de los datos existentes; no es una fuente comercial nueva.
- `preview.mjs`: exportador de datos y servidor local de solo lectura de recursos públicos.
- `comprobar.mjs`, resultados JSON y capturas.

No se modificaron archivos de `src/`, dependencias, configuración, rutas, Header/Footer, A01, Remeras/Lonas, Mi consulta ni F04. `AGENTS.md` y los cambios locales previos se conservaron. No hubo commit, push, deploy ni cambio de rama.

Questions skipped: las decisiones pendientes están documentadas para la revisión de A, B y C; no se solicita ni se presume autorización para iniciar A02.2.
