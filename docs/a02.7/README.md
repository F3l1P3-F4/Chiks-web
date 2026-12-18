# A02.7 — Dirección visual e imágenes ilustrativas del catálogo

**Estado: cuatro propuestas generadas, pendientes de aprobación visual.** Rama `desarrollo`; HEAD de referencia `945c0aa`. No se reemplazó ninguna imagen del catálogo ni se modificó código de la aplicación. No se generaron los otros 19 productos.

## Revisar las cuatro propuestas

[Comparación local: actual frente a propuesta](http://localhost:3215/). Permite revisar los marcos de 88 × 88, 80 × 80 y 68 × 80 px, abrir las muestras completas y acceder a las fichas actuales. Es documentación aislada; no sustituye `/productos`.

Para abrirla nuevamente desde la raíz del repositorio, con Node.js instalado:

~~~powershell
node docs/a02.7/servidor.mjs
~~~

Abrir **http://localhost:3215/**. No necesita npm, dependencias nuevas ni una compilación. Las imágenes se leen de esta carpeta y de los recursos originales del repositorio. El enlace al catálogo y a las fichas requiere que la aplicación esté activa en 3000. Ctrl+C detiene únicamente este servidor de revisión.

También puede abrirse `index.html` directamente como archivo local. Los originales están en `muestras/`. No hay rutas públicas nuevas, entradas de sitemap ni dependencia de esta vista en la aplicación.

| Muestra | Archivo | Dimensiones reales | Peso del máster | Aprobación |
| --- | --- | --- | --- | --- |
| Gorras | [PNG original](muestras/gorras-ia-v1.png) | 1254 × 1254 | 2.33 MB | Pendiente |
| Tazas | [PNG original](muestras/tazas-ia-v1.png) | 1254 × 1254 | 1.58 MB | Pendiente |
| Buzos y Hoodies | [PNG original](muestras/buzos-y-hoodies-ia-v1.png) | 1254 × 1254 | 2.04 MB | Pendiente |
| Lonas | [PNG original](muestras/lonas-ia-v1.png) | 1254 × 1254 | 1.62 MB | Pendiente |

Se utilizó **image_gen integrado**, sin CLI, nuevas dependencias ni credenciales del proyecto. La gorra definió la referencia de estudio; las otras tres usaron esa imagen solo como referencia de estilo. Lonas tuvo una segunda iteración para reducir la apariencia de tejido de bandera y mostrar una superficie más lisa y tensada. Se conservan cuatro archivos seleccionados en el proyecto; no son recursos ya optimizados para publicar.

Los prompts exactos de generación y del ajuste de Lonas están en [generacion.json](generacion.json) y [prompts-muestras.json](prompts-muestras.json). El plan íntegro de 23 productos está en [plan-imagenes.json](plan-imagenes.json).

## Diagnóstico de la vista actual

Se inspeccionaron `CatalogMosaic`, `CatalogProductPictogram`, su CSS, `catalogMosaic`, `catalogEntries`, `productImages`, `visualAssets` y la documentación A02.3–A02.6. La vista reúne **23 fichas**, distribuidas en **3 de Indumentaria, 11 de Merchandising y 9 de Gráfica**.

Hay **siete fotos reales** —Remeras Personalizadas, Gorras, Tazas, Banderas General, Vidrieras, Ploteo Vehicular y Stands y Cartelería— y **dieciséis guías SVG**. La matriz identifica cada recurso exacto.

Las fotografías proceden de `public/images/` mediante `catalogPhotos` y `visualAssets`. Las guías proceden de `src/components/CatalogProductPictogram.tsx`, mapa `shapes[slug]`. La fotografía tiene prioridad; si falta o falla, el catálogo muestra la guía. Los calificadores de Banderas distinguen dos fichas con el mismo título, sin modificar sus nombres.

## Guía de dirección artística

- **Finalidad:** identificar el tipo de producto. Las imágenes no son prueba de fabricación, stock, modelos disponibles ni trabajos realizados por Las Chikas.
- **Acabado:** fotografía comercial realista simulada, textura física plausible y silueta completa, sin apariencia de icono o render plástico.
- **Fondo:** gris muy claro y neutro, aproximadamente #F1F3F5, continuo y sin ambientación decorativa.
- **Luz solicitada:** fuente amplia y difusa arriba a la izquierda, relleno suave y sombra de contacto breve. Son instrucciones artísticas al generador, no datos EXIF de una sesión real.
- **Paleta:** azul grisáceo profundo para textiles y acentos; blanco roto y grises para piezas claras. Mantener separación entre el objeto y el fondo, especialmente en Tazas.
- **Formato:** cuadrado. Las cuatro salidas nativas seleccionadas son PNG de 1254 × 1254 px. El tamaño solicitado al modelo era orientativo; estas son las dimensiones realmente entregadas.
- **Encuadre:** frontal o tres cuartos según el producto, sin perspectiva extrema. Mantener el objeto completo y un margen seguro; normalizar la ocupación visual antes de producir toda la serie. No recortar mangas, viseras, asas, soportes o esquinas.
- **Prohibiciones:** textos, marcas, logotipos, etiquetas legibles, marcas de agua, clientes identificables, personas y accesorios no necesarios. No insertar el logo de Las Chikas.
- **Contexto mínimo:** solo cuando explica una aplicación, como lona, vidrio, retroiluminación, marquesina o ploteo. Ese contexto no define lo que está incluido comercialmente.

### Prompt común

Para los otros 19 productos, concatenar este bloque con el prompt individual de la matriz. Cada campo `prompt` de `plan-imagenes.json` ya contiene ambas partes completas y se puede copiar sin reconstruirlo.

~~~text
Uso: product-mockup. Crear una imagen ilustrativa generada con IA, de apariencia photorealistic de fotografía comercial de estudio para una miniatura de catálogo. Formato cuadrado 1:1, preferentemente 1024 × 1024. Fondo continuo gris muy claro y neutro, aproximadamente #F1F3F5, sin horizonte marcado. Cámara de producto equivalente a 70 mm, perspectiva natural y sin distorsión. Iluminación grande y difusa desde arriba a la izquierda; relleno suave a la derecha; sombra de contacto breve y delicada. Silueta completa y centrada, ocupando 70–80 % del encuadre en su dimensión mayor; margen de seguridad mínimo de 10 %. Nitidez realista y textura física creíble, sin aspecto de dibujo, render plástico o imagen vectorial. Paleta contenida: azul grisáceo profundo para textiles y acentos, blanco roto y grises neutros. Debe reconocerse a 68–88 px. No añadir textos, letras, números, marcas, logotipos, etiquetas legibles, marcas de agua, personas, manos, maniquíes visibles, escenografía decorativa ni objetos no solicitados. No representar un encargo real, cliente o trabajo de Las Chikas Design. Los detalles del producto son ilustrativos, no especificaciones comerciales confirmadas.
~~~

Para mantener la serie, aportar la muestra de Gorras como referencia **de estilo solamente**, conservando la silueta propia del nuevo producto. No copiar materiales de una gorra a una lona u otros artículos. Las condiciones comerciales siguen pendientes de confirmación.

## Comparación y evaluación con Impeccable

Se aplicaron manualmente las guías de critique, layout, polish, adapt y audit. El lanzador de Impeccable había fallado en esta sesión; no se simuló la ejecución de comandos o detectores. La evaluación se hizo sobre imágenes generadas reales y su representación en miniatura, no solo sobre los prompts.

| Producto | Recurso actual | Propuesta evaluada | Lectura y decisión sugerida |
| --- | --- | --- | --- |
| Gorras | Varias gorras con estampados, entorno y marcas reales | Una gorra lisa, aislada y completa | Menos elementos compiten por la atención; la visera permite reconocer el producto en los tres tamaños. Recomendada para revisar la dirección, no aprobada automáticamente. |
| Tazas | Foto real con varias piezas y contexto, acercada por CSS | Una sola taza blanca con asa visible | La silueta y el asa se distinguen, pero es la muestra de menor contraste. Conservar el fondo gris y revisar especialmente el marco de 68 px; no usar fondo blanco puro ni aumentar el brillo. |
| Buzos y Hoodies | Guía vectorial | Hoodie frontal, textura y volumen | Capucha, mangas y bolsillo se reconocen mejor como prenda. La silueta oscura contrasta bien; representa un hoodie, no todos los modelos de la ficha. Confirmar que sea el representante deseado. |
| Lonas | Guía vectorial de panel con ojales | Lona horizontal con gráfica abstracta, sin marca | Explica superficie y aplicación. A 68 px, los ojales y la textura son secundarios: deben sostenerla la forma horizontal, el título y el encuadre completo. No sustituye una foto de un trabajo real. |

La serie aporta consistencia de fondo y luz y reduce el ruido de logos y escenas. A cambio, pierde el valor testimonial de las fotos de trabajos auténticos; por eso los originales deben seguir disponibles en fichas y Trabajos realizados. Una imagen de aspecto fotográfico generada con IA sigue siendo una **ilustración**, aunque parezca una foto.

**Recomendación pendiente de aprobación:** continuar con esta dirección de estudio; revisar el contraste de Tazas y la representatividad de Lonas antes de producir el resto. No trasladar automáticamente esta aprobación a los 23 modelos ni a características comerciales.

### Evidencia de revisión

- [Comparación completa · escritorio, 1440 px](capturas/comparacion-1440.png)
- [Comparación completa · celular, 390 px](capturas/comparacion-390.png)
- [Resultados de las comprobaciones](pruebas.json)

En 320, 390 y 1440 px cargaron los cuatro PNG sin errores, con marcos iguales entre actual y propuesta: 68 × 80, 80 × 80 y 88 × 88 px. No se detectaron desbordes ni títulos recortados en esta comparación. Selector de tamaño, foco y apertura de las imágenes completas comprobados por teclado. No es una prueba con personas usuarias ni un estudio de reconocimiento medido; las conclusiones de composición y contraste son visuales.

La comparación simula las tarjetas y sus dimensiones, sin rediseñar la web ni sustituir sus componentes. Las etiquetas de procedencia están fuera de las tarjetas y de los PNG para distinguir material actual e ilustrativo.

## Matriz de los 23 productos

En la columna de recurso, las fotos parten de `public/images/`; los SVG señalan la clave del mapa `shapes` en `src/components/CatalogProductPictogram.tsx`. Los nombres de archivo son **previstos para una futura entrega WebP**, todavía no creados. Los dos nombres Banderas corresponden a slugs y contextos existentes diferentes.

| Nombre exacto | Slug | Categoría vigente | Recurso actual | Imagen guía propuesta | Encuadre recomendado | Prompt individual | Estado de aprobación | Archivo previsto |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Remeras Personalizadas | `remeras-personalizadas` | Indumentaria | Foto: `productos/indumentaria-corporativa.webp` | Remera básica sin marca | Frente ligeramente girado, prenda completa | [P01](#p01-remeras-personalizadas) | Sin generar; pendiente | `remeras-personalizadas-ia-v1.webp` |
| Camperas | `camperas` | Indumentaria | SVG: `camperas` | Campera deportiva | Frontal, mangas completas | [P02](#p02-camperas) | Sin generar; pendiente | `camperas-ia-v1.webp` |
| Conjuntos Deportivos | `conjuntos-deportivos` | Indumentaria | SVG: `conjuntos-deportivos` | Camiseta y short | Dos prendas juntas, frente | [P03](#p03-conjuntos-deportivos) | Sin generar; pendiente | `conjuntos-deportivos-ia-v1.webp` |
| Gorras | `gorras` | Merchandising | Foto: `productos/gorras-personalizadas.webp` | Gorra lisa | Tres cuartos, visera visible | [P04](#p04-gorras) | Muestra generada; pendiente | `gorras-ia-v1.webp` |
| Tazas | `tazas` | Merchandising | Foto: `productos/tazas-personalizadas.webp` | Taza sin marca | Tres cuartos, asa a la derecha | [P05](#p05-tazas) | Muestra generada; pendiente | `tazas-ia-v1.webp` |
| Buzos y Hoodies | `buzos-y-hoodies` | Merchandising | SVG: `buzos-y-hoodies` | Hoodie liso | Frontal, capucha y bolsillo visibles | [P06](#p06-buzos-y-hoodies) | Muestra generada; pendiente | `buzos-y-hoodies-ia-v1.webp` |
| Llaveros | `llaveros` | Merchandising | SVG: `llaveros` | Llavero promocional | Tres cuartos cercano | [P07](#p07-llaveros) | Sin generar; pendiente | `llaveros-ia-v1.webp` |
| Neceseres | `neceseres` | Merchandising | SVG: `neceseres` | Neceser | Tres cuartos, cierre visible | [P08](#p08-neceseres) | Sin generar; pendiente | `neceseres-ia-v1.webp` |
| Banderas | `banderas` | Merchandising | Foto: `productos/banderas-publicitarias.webp` | Bandera pluma genérica | Producto completo con base discreta | [P09](#p09-banderas) | Sin generar; pendiente | `banderas-ia-v1.webp` |
| Regalos Empresariales | `regalos-empresariales` | Merchandising | SVG: `regalos-empresariales` | Kit corporativo ilustrativo | Grupo compacto de tres piezas | [P10](#p10-regalos-empresariales) | Sin generar; pendiente | `regalos-empresariales-ia-v1.webp` |
| Botineros | `botineros` | Merchandising | SVG: `botineros` | Bolso botinero | Tres cuartos, asa y cierre visibles | [P11](#p11-botineros) | Sin generar; pendiente | `botineros-ia-v1.webp` |
| Mochilas | `mochilas` | Merchandising | SVG: `mochilas` | Mochila promocional | Frente ligeramente girado | [P12](#p12-mochilas) | Sin generar; pendiente | `mochilas-ia-v1.webp` |
| Toallones | `toallones` | Merchandising | SVG: `toallones` | Toallón | Plegado parcial, textura visible | [P13](#p13-toallones) | Sin generar; pendiente | `toallones-ia-v1.webp` |
| Banderas | `banderas-deportivas` | Merchandising | SVG: `banderas-deportivas` | Bandera deportiva | Rectángulo desplegado y borde visible | [P14](#p14-banderas-deportivas) | Sin generar; pendiente | `banderas-deportivas-ia-v1.webp` |
| Lonas | `lonas` | Gráfica | SVG: `lonas` | Lona gráfica horizontal | Frontal tres cuartos leve, cuatro esquinas | [P15](#p15-lonas) | Muestra generada; pendiente | `lonas-ia-v1.webp` |
| Banners | `banners` | Gráfica | SVG: `banners` | Banner roll-up | Vertical completo, base incluida | [P16](#p16-banners) | Sin generar; pendiente | `banners-ia-v1.webp` |
| Vinilos | `vinilos` | Gráfica | SVG: `vinilos` | Lámina de vinilo | Tres cuartos, esquina levantada | [P17](#p17-vinilos) | Sin generar; pendiente | `vinilos-ia-v1.webp` |
| Microperforados | `microperforados` | Gráfica | SVG: `microperforados` | Aplicación sobre vidrio | Panel compacto, trama y transparencia | [P18](#p18-microperforados) | Sin generar; pendiente | `microperforados-ia-v1.webp` |
| Backlite | `backlite` | Gráfica | SVG: `backlite` | Soporte traslúcido en aplicación retroiluminada | Muestra de soporte, luz mínima de contexto | [P19](#p19-backlite) | Sin generar; pendiente | `backlite-ia-v1.webp` |
| Marquesinas | `marquesinas` | Gráfica | SVG: `marquesinas` | Marquesina comercial | Frente mínimo, cartelería protagonista | [P20](#p20-marquesinas) | Sin generar; pendiente | `marquesinas-ia-v1.webp` |
| Vidrieras | `vidrieras` | Gráfica | Foto: `optimizadas/vidriera.webp` | Gráfica aplicada a vidriera | Ventana neutra, aplicación parcial | [P21](#p21-vidrieras) | Sin generar; pendiente | `vidrieras-ia-v1.webp` |
| Ploteo Vehicular | `ploteo-vehicular` | Gráfica | Foto: `productos/ploteo-vehicular.webp` | Vehículo con gráfica ilustrativa | Lateral tres cuartos, vehículo completo | [P22](#p22-ploteo-vehicular) | Sin generar; pendiente | `ploteo-vehicular-ia-v1.webp` |
| Stands y Cartelería | `stands-y-carteleria` | Gráfica | Foto: `trabajos/trabajo-03-stand.webp` | Stand genérico | Tres cuartos, conjunto compacto | [P23](#p23-stands-y-carteleria) | Sin generar; pendiente | `stands-y-carteleria-ia-v1.webp` |

## Prompts individuales

Los siguientes textos son la parte específica de cada producto y se combinan con la dirección común anterior. En el JSON se incluye el prompt compuesto. Solo cuatro tienen imagen generada; los demás son planificación para después de la aprobación.

### P01 remeras-personalizadas

**Producto:** Remeras Personalizadas · **Categoría vigente:** Indumentaria.

Una sola remera lisa de manga corta en azul grisáceo profundo, con volumen natural y cuello reconocible. Vista frontal levemente girada. Sin estampado ni percha visible; mostrar ambas mangas completas.

**Archivo previsto:** `remeras-personalizadas-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P02 camperas

**Producto:** Camperas · **Categoría vigente:** Indumentaria.

Una sola campera deportiva lisa en azul grisáceo profundo, cierre frontal y mangas completas. Forma genérica sin capucha destacada, sin escudos ni detalles de marca. No mostrar etiquetas ni accesorios adicionales.

**Archivo previsto:** `camperas-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P03 conjuntos-deportivos

**Producto:** Conjuntos Deportivos · **Categoría vigente:** Indumentaria.

Un conjunto deportivo genérico compuesto únicamente por una camiseta y un short lisos en azul grisáceo profundo. Disponer ambas piezas completas juntas, claramente diferenciadas, sin números, escudos, patrocinadores ni personas.

**Archivo previsto:** `conjuntos-deportivos-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P04 gorras

**Producto:** Gorras · **Categoría vigente:** Merchandising.

Una única gorra clásica lisa en azul grisáceo profundo, visera curva claramente visible y orientada hacia el frente izquierdo. Vista tres cuartos desde una altura moderada. Gorra completa apoyada sobre la superficie; sin bordado, texto, emblema ni etiqueta visible.

**Archivo previsto:** `gorras-ia-v1.webp`. **Estado:** muestra generada, pendiente de aprobación.

### P05 tazas

**Producto:** Tazas · **Categoría vigente:** Merchandising.

Una sola taza de aspecto cerámico blanco roto, lisa y vacía, vista tres cuartos con una única asa a la derecha bien separada de la silueta. Bordes y sombra suficientes para distinguirla del fondo claro. Sin plato, cuchara, bebida, impresión ni otra taza.

**Archivo previsto:** `tazas-ia-v1.webp`. **Estado:** muestra generada, pendiente de aprobación.

### P06 buzos-y-hoodies

**Producto:** Buzos y Hoodies · **Categoría vigente:** Merchandising.

Un solo buzo canguro con capucha en azul grisáceo profundo. Vista frontal, prenda completa con volumen suave natural, capucha elevada y bolsillo frontal reconocible; mangas relajadas. Sin persona, maniquí visible, percha, logotipo, texto ni estampado.

**Archivo previsto:** `buzos-y-hoodies-ia-v1.webp`. **Estado:** muestra generada, pendiente de aprobación.

### P07 llaveros

**Producto:** Llaveros · **Categoría vigente:** Merchandising.

Un único llavero promocional genérico: aro metálico y una pieza rectangular lisa azul grisáceo profundo, sin inscripción. Aro y pieza completos, ligeramente girados para mostrar espesor. Sin llaves ni embalaje.

**Archivo previsto:** `llaveros-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P08 neceseres

**Producto:** Neceseres · **Categoría vigente:** Merchandising.

Un solo neceser textil liso azul grisáceo profundo, compacto y con cierre superior reconocible. Vista tres cuartos con la forma completa; sin cosméticos, herramientas, letras ni marca.

**Archivo previsto:** `neceseres-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P09 banderas

**Producto:** Banderas · **Categoría vigente:** Merchandising.

Una única bandera pluma genérica de tela azul grisáceo profundo, sin textos ni logotipos. Mostrar su curva característica, mástil fino y base discreta completos, en el mismo estudio neutro; sin exterior, viento exagerado ni local comercial real.

**Por validar:** Confirmar que una pluma representa adecuadamente esta ficha general; no crear Fly banners como producto nuevo.

**Archivo previsto:** `banderas-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P10 regalos-empresariales

**Producto:** Regalos Empresariales · **Categoría vigente:** Merchandising.

Un kit corporativo ilustrativo con una libreta lisa azul grisáceo profundo, un bolígrafo sin marca y una taza blanca lisa. Agrupación compacta, con los tres objetos distinguibles, sin cajas decorativas, cintas ni textos. Esta agrupación no describe una composición comercial confirmada.

**Por validar:** Agrupación ilustrativa; no implica un kit con composición comercial confirmada.

**Archivo previsto:** `regalos-empresariales-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P11 botineros

**Producto:** Botineros · **Categoría vigente:** Merchandising.

Un único bolso botinero genérico liso azul grisáceo profundo, forma alargada con asa corta y cierre visible. Vista tres cuartos, producto completo. Sin calzado, escudos, nombres, otras bolsas ni accesorios.

**Archivo previsto:** `botineros-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P12 mochilas

**Producto:** Mochilas · **Categoría vigente:** Merchandising.

Una sola mochila promocional genérica azul grisáceo profundo, con forma y bolsillo frontal reconocibles y correas discretamente visibles. Mostrarla completa y sin marca. Sin persona, contenido, etiquetas, capacidad escrita ni decoraciones.

**Archivo previsto:** `mochilas-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P13 toallones

**Producto:** Toallones · **Categoría vigente:** Merchandising.

Un único toallón liso azul grisáceo profundo, parcialmente plegado para reconocer una pieza de tela amplia. Textura suave de rizo, bordes completos y composición limpia. Sin baño, personas, bordados, textos ni toallas adicionales.

**Archivo previsto:** `toallones-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P14 banderas-deportivas

**Producto:** Banderas · **Categoría vigente:** Merchandising.

Una única bandera deportiva rectangular lisa azul grisáceo profundo, con una ondulación muy leve que indique tela. Mostrar el rectángulo completo con soporte mínimo si hace falta. Sin escudos, banderas nacionales, números, clubes, público ni textos.

**Archivo previsto:** `banderas-deportivas-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P15 lonas

**Producto:** Lonas · **Categoría vigente:** Gráfica.

Una única lona gráfica flexible horizontal, proporción aproximada 3:2, completa y suavemente tensada por sus cuatro esquinas en un soporte gris muy discreto de estudio. Ojales y un pequeño pliegue deben permitir reconocer la tela de banner; no debe parecer un televisor ni un cartel rígido. Superficie blanca con una sola composición geométrica abstracta sencilla en azul grisáceo profundo y celeste apagado, sin letras, símbolos ni logotipos. No copiar una identidad real. Contexto mínimo, sin local, personas, herramientas ni decoraciones.

**Por validar:** La muestra no define frontlit, blackout, mesh, medidas o terminaciones disponibles.

**Archivo previsto:** `lonas-ia-v1.webp`. **Estado:** muestra generada, pendiente de aprobación.

### P16 banners

**Producto:** Banners · **Categoría vigente:** Gráfica.

Un solo banner roll-up genérico completo, vertical y con su base inferior discreta. Superficie clara con una composición geométrica abstracta sencilla azul grisáceo profundo, sin letras, logos ni mensajes. No mostrar un evento, público, otros banners ni objetos de ambientación.

**Archivo previsto:** `banners-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P17 vinilos

**Producto:** Vinilos · **Categoría vigente:** Gráfica.

Una sola lámina genérica de vinilo azul grisáceo profundo, parcialmente extendida y con una esquina levantada que deje ver el soporte claro. Forma completa, sin letras, calcos de marcas, herramientas ni productos adicionales.

**Archivo previsto:** `vinilos-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P18 microperforados

**Producto:** Microperforados · **Categoría vigente:** Gráfica.

Un único panel de vidrio pequeño y neutro con una aplicación parcial de película microperforada genérica azul grisáceo profundo. Dejar una parte del vidrio transparente y una esquina de película ligeramente levantada para explicar el uso; perforaciones regulares sutiles. No debe parecer una malla metálica. Sin logos, textos, personas ni un comercio identificable.

**Archivo previsto:** `microperforados-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P19 backlite

**Producto:** Backlite · **Categoría vigente:** Gráfica.

Una muestra de soporte traslúcido backlite con un borde visible delante de una pequeña fuente de retroiluminación neutra que explique su aplicación. Frente con una forma geométrica sencilla azul grisáceo profundo, sin texto ni logotipo. La caja de luz es solo contexto de uso, no un equipo ofrecido con el producto. Sin neón espectacular, negocio real, personas ni pared decorativa.

**Por validar:** Se ofrece un soporte traslúcido según el texto actual; no presentar la caja de luz de contexto como equipo incluido.

**Archivo previsto:** `backlite-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P20 marquesinas

**Producto:** Marquesinas · **Categoría vigente:** Gráfica.

Un fragmento mínimo de frente comercial anónimo con una marquesina horizontal lisa azul grisáceo profundo sobre una ventana neutra. La marquesina debe ser la protagonista, sin nombres, números, anuncios, logotipos, personas ni calle. Fondo y luz coherentes con el estudio de la serie; sin afirmar tecnología luminosa.

**Archivo previsto:** `marquesinas-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P21 vidrieras

**Producto:** Vidrieras · **Categoría vigente:** Gráfica.

Un fragmento mínimo de vidriera anónima, vidrio y marco neutros, con una aplicación gráfica geométrica sencilla azul grisáceo profundo y transparente. Mostrar claramente la relación entre gráfica y vidrio. Sin palabras, logotipos, precios, personas, mercadería ni un comercio real reconocible.

**Archivo previsto:** `vidrieras-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P22 ploteo-vehicular

**Producto:** Ploteo Vehicular · **Categoría vigente:** Gráfica.

Un vehículo compacto genérico blanco, sin fabricante ni matrícula legible, en estudio neutro, con una aplicación gráfica abstracta discreta azul grisáceo profundo y celeste apagado sobre el lateral. Vehículo completo, ruedas visibles. Sin letras, logotipos, números, taller, personas ni atribución a un trabajo real.

**Archivo previsto:** `ploteo-vehicular-ia-v1.webp`. **Estado:** solo prompt, no generada.

### P23 stands-y-carteleria

**Producto:** Stands y Cartelería · **Categoría vigente:** Gráfica.

Un stand expositivo mínimo y anónimo con un panel de fondo y un pequeño mostrador frontal, acabados neutros y una superficie azul grisáceo profundo lisa. Conjunto completo, sin textos, logos, pantallas con mensajes, personas, sillas, evento real ni elementos decorativos.

**Archivo previsto:** `stands-y-carteleria-ia-v1.webp`. **Estado:** solo prompt, no generada.

## Integración futura recomendada — no implementada

1. **Mapa exclusivo de la vista Catálogo.** Proponer `src/data/catalogGuideImages.ts` con claves de tipo `CatalogProductSlug`, imports estáticos y `CatalogPhoto`. Reutilizar su propiedad existente `illustrative: true` y textos alternativos que nombren la imagen como ilustrativa.
2. **No reemplazar las fotos canónicas.** En `getCatalogMosaic`, resolver el recurso de catálogo desde ese mapa y conservar `catalogEntries.photo` como referencia original. No sobrescribir `productImages` o `visualAssets`, porque también alimentan fichas y otras secciones.
3. **Prioridad y alternativa explícitas.** Definir el estado de cada recurso: imagen IA aprobada para catálogo, foto original o guía SVG. Un fallo de carga debe recuperar la alternativa correspondiente; no confundir una foto real con una ilustración.
4. **Marco uniforme.** Utilizar `object-fit: contain`, posición central y sin zoom para los nuevos packshots. Desactivar los acercamientos actuales de Remeras y Tazas cuando el recurso sea ilustrativo; el `scale(1.6)` de Tazas recortaría el nuevo PNG.
5. **Archivos optimizados.** Conservar estos PNG como másteres de revisión. Después de aprobar, exportar todos a WebP cuadrado de **384 × 384 px** como tamaño de entrega inicial para miniaturas de 68–88 px. Usar un ajuste de calidad visual y probar un presupuesto orientativo de **hasta 40 KB por imagen**, sin prometerlo antes de codificar y comparar. No publicar estos másteres de 1,58–2,33 MB como miniaturas.
6. **Ubicación propuesta.** `public/images/catalogo/guias/{slug}-ia-v1.webp`, separada de fotografías reales y trabajos. No se creó esa carpeta en esta etapa. Conservar originales y usar nombres versionados al renovar assets.
7. **Exportación estática.** El proyecto tiene `output: 'export'` e `images.unoptimized: true`. Optimizar los archivos antes de incorporarlos; no depender de un endpoint de transformación de imágenes en el hosting. Los imports y `next/image` deben conservar el `basePath`.
8. **Carga eficiente.** Tras aprobar, medir el peso real y cargar solo las miniaturas necesarias para la categoría activa, reutilizando la caché de recursos estáticos. Mantener tamaño reservado para evitar movimientos de layout. No introducir nuevas librerías de galería o carrusel.
9. **Información honesta.** Proponer una leyenda común fuera de la grilla que indique «Imágenes ilustrativas de productos», pendiente de aprobación. No añadir textos dentro de las fotografías ni usar estas imágenes en Trabajos realizados. Los alt deben describir el producto y su carácter ilustrativo, sin afirmar fabricación o disponibilidad.

### Decisiones por confirmar

- Aprobación de estas cuatro muestras, del fondo común y de los encuadres; ningún estado se marcó como aprobado por Codex.
- Modelo representativo por ficha: un hoodie no resume todos los buzos, una gorra no confirma modelos o colores ofrecidos.
- Tipo y acabado de la lona y terminaciones que realmente corresponden. La muestra no afirma frontlit, blackout o mesh concretos ni incluye medidas.
- Backlite es un soporte traslúcido según el texto actual: una caja de luz puede explicar su uso, pero no debe parecer un equipo incluido.
- Confirmar la representatividad de la bandera pluma para Banderas General, sin crear una ficha Fly banners nueva.
- El kit de Regalos Empresariales es una agrupación ilustrativa, no una composición comercial confirmada.
- Para Vinilos, Microperforados y Vidrieras, revisar posteriormente si las imágenes se distinguen entre sí a 68 px. No se generaron todavía.
- Aprobar el aviso de imagen ilustrativa y la conservación de las fotografías reales como evidencia en las secciones actuales.

## Archivos y límites de esta etapa

Todo el trabajo nuevo está en `docs/a02.7/`: este informe, matriz y prompts JSON, registro de generación, cuatro PNG, comparación HTML/CSS/JS, servidor local de documentación, comprobador y dos capturas. Los recursos originales permanecen disponibles sin cambios.

No se modificaron imágenes o componentes de producción, mosaico izquierdo, fichas, Trabajos realizados, Mi consulta, Header, Footer, rutas, SEO, dependencias o configuración de despliegue. No se ejecutaron builds ni baterías comerciales: solo las comprobaciones de documentación, visualización y conservación del catálogo. Se mantiene el estado previo de 23 tarjetas, siete fotos y dieciséis guías.

**Detención:** quedan estas cuatro propuestas para aprobación visual. No se generaron ni integraron los otros 19 productos, y no se hizo commit, push ni deploy.
