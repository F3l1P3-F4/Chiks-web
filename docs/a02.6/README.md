# A02.6 — Imágenes guía del catálogo

Implementado exclusivamente en [el catálogo integrado](http://localhost:3000/productos), rama `desarrollo`. El trabajo local anterior se conserva. Sin commit, push ni deploy.

## Resultado

Las tarjetas sin fotografía ya no muestran «Sin foto». Utilizan representaciones vectoriales del producto, con fondo uniforme, trazos consistentes y relleno azul suave. Las guías tienen mayor presencia dentro del marco existente, sin cambiar las dimensiones de tarjetas y mosaicos.

Son ilustraciones esquemáticas sin marca, no fotografías ni trabajos atribuidos a Las Chikas. Su nombre accesible es «Imagen guía ilustrativa de [producto]». No se añadieron rótulos visibles, descripciones ni chips de uso. Se conservaron únicamente «General» y «Para clubes» para distinguir Banderas.

La fotografía real mantiene prioridad. Ante un error de carga aparece la guía correspondiente, sin volver a mostrar el aviso de ausencia.

## Fotos reales conservadas

| Producto | Recurso desde `public/images/` |
| --- | --- |
| Remeras Personalizadas | `productos/indumentaria-corporativa.webp` |
| Gorras | `productos/gorras-personalizadas.webp` |
| Tazas | `productos/tazas-personalizadas.webp` |
| Banderas — General | `productos/banderas-publicitarias.webp` |
| Vidrieras | `optimizadas/vidriera.webp` |
| Ploteo Vehicular | `productos/ploteo-vehicular.webp` |
| Stands y Cartelería | `trabajos/trabajo-03-stand.webp` |

## Imágenes guía

| Producto | Representación |
| --- | --- |
| Camperas | Campera deportiva con cierre |
| Conjuntos Deportivos | Camiseta y short |
| Buzos y Hoodies | Buzo con capucha y bolsillo frontal |
| Llaveros | Aro y pieza promocional |
| Neceseres | Neceser con cierre |
| Botineros | Bolso botinero con manija |
| Mochilas | Mochila con bolsillo frontal |
| Toallones | Toallón |
| Regalos Empresariales | Kit corporativo esquemático, sin afirmar su composición comercial |
| Banderas — Para clubes | Bandera deportiva |
| Lonas | Lona gráfica con puntos de sujeción |
| Banners | Banner roll-up |
| Vinilos | Lámina con esquina despegada |
| Microperforados | Vidrio dividido con trama perforada |
| Backlite | Cartel luminoso |
| Marquesinas | Marquesina sobre un frente comercial |

**Diferencia de inventario:** Fly banners no existe como ficha independiente entre los 23 productos. Banderas — General ya utiliza una foto de bandera pluma y la conserva; su alternativa ante error también representa una pluma. Vinilos sí existe y mantiene su guía de lámina, aunque no figuraba en la lista orientativa del pedido. No se agregaron ni renombraron productos.

Las formas no representan modelos, materiales o terminaciones seleccionables. No se implementaron opciones comerciales nuevas.

## Archivos

Modificados:

- `src/components/CatalogMosaic.tsx`: retira el texto visible e identifica la miniatura como guía ilustrativa.
- `src/components/CatalogProductPictogram.tsx`: adapta las representaciones; kit corporativo, campera deportiva, roll-up y marquesina tienen geometrías específicas.
- `src/components/CatalogMosaic.module.css`: centra y amplía únicamente las guías y elimina la regla del rótulo retirado.

Creados: `scripts/test-a026.mjs` y `docs/a02.6/`, con este informe, línea de base, resultados y cuatro capturas.

No se modificaron datos de productos, fotografías, rutas, navegación, Header, Footer, fichas, Mi consulta, metadatos SEO ni prototipos históricos.

## Verificaciones

| Prueba | Resultado |
| --- | --- |
| 320, 390 y 1440 px; tres categorías por ancho | Nueve vistas correctas, sin desbordes |
| Inventario | 23 tarjetas: siete fotos y dieciséis guías |
| Texto | No aparece «Sin foto»; las guías no agregan texto visible |
| Fotografías | Mismos recursos, encuadres y transformaciones que antes |
| Protección visual | Mismos mosaicos y dimensiones de tarjetas antes/después |
| Enlaces | Mismos destinos; 23 fichas HTTP 200 |
| Teclado | Tab, foco visible y Enter sobre una tarjeta funcional |
| Error provocado de imagen | Guía específica sin texto de ausencia |
| ESLint dirigido | Correcto para ambos componentes TSX y el script nuevo |
| TypeScript | `npx --no-install tsc --noEmit --incremental false`: correcto |

Se reutilizó el cliente de navegador de F04 con un solo Chromium aislado, sin datos personales ni envíos. No se repitió la compilación completa: el cambio solo afecta JSX/SVG y estilos locales, sin recursos externos, dependencias o rutas nuevas.

Resultados: [pruebas.json](pruebas.json). Línea de base: [antes.json](antes.json). Para repetir una comparación, usar `scripts/test-a026.mjs --before` antes del ajuste y después sin esa opción, con Next en 3000 y un Chromium aislado indicado por `F04_CDP_URL`.

Capturas:

- [Indumentaria · escritorio](capturas/indumentaria-1440.png)
- [Merchandising · escritorio](capturas/merchandising-1440.png)
- [Gráfica · escritorio](capturas/grafica-1440.png)
- [Merchandising · celular](capturas/merchandising-390.png)

## Pendiente

Incorporar fotografías reales confirmadas de los dieciséis productos de la tabla de guías. Al asignar una foto válida en los datos existentes, el catálogo la mostrará con prioridad, sin rediseñar la tarjeta. Las guías seguirán disponibles ante errores de carga.

Se detiene A02.6; no se inicia otra etapa.
