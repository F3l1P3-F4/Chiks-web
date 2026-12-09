# A02.2 — Catálogo con mosaico triple vertical

**Estado: implementado, pendiente de aprobación visual.** Rama `desarrollo`; base de trabajo `a1f0c67`. El catálogo público no fue sustituido.

## Abrir la vista local

- [Indumentaria](http://localhost:3214/?categoria=indumentaria)
- [Merchandising](http://localhost:3214/?categoria=merchandising)
- [Gráfica](http://localhost:3214/?categoria=grafica)
- [Catálogo actual, sin cambios](http://localhost:3000/productos)

Desde la raíz del repositorio:

```powershell
node docs/a02.2/servidor.mjs
```

Next.js debe estar disponible con `npm run dev` para abrir fichas y categorías reales. El prototipo usa un servidor independiente, limitado a loopback, en el puerto 3214. Se detiene con Ctrl+C. No agrega rutas Next.js ni entradas al sitemap y no forma parte de la exportación estática. Incluye `noindex,nofollow`.

Si Next usa otro puerto o un prefijo, configurar `A022_SITE_URL` y `A022_BASE_PATH` antes de iniciar el servidor. Por ejemplo, `A022_BASE_PATH=/Chiks-web`. Las imágenes de revisión se sirven localmente desde `public/`; los enlaces a la aplicación incorporan el prefijo configurado.

## Composición y comportamiento

Se tomó la [referencia recibida](referencia-opcion-2.png): tres mosaicos fotográficos iguales, banda blanca inclinada, iconos azul marino, flechas fucsias y panel blanco redondeado. La selección tiene contorno fucsia y una marca de verificación, además de `aria-pressed`; no depende solamente del color.

En escritorio, la distribución disponible es 55 % para los mosaicos y 45 % para el panel, descontando la separación. Los mosaicos tienen 650 px de alto. El panel crece según la cantidad real de productos, con desplazamiento natural de página y sin scroll interno. Se reserva el espacio de la barra de desplazamiento para evitar movimientos horizontales al cambiar de categoría.

Los botones actualizan inmediatamente el panel, conservan el foco y no recargan el documento. La categoría se refleja en `?categoria=`: recargar o usar Atrás/Adelante recupera esa selección. No se utiliza almacenamiento comercial para este estado.

| Categoría | Fichas | Con foto específica | Sin foto específica |
| --- | ---: | ---: | ---: |
| Indumentaria | 3 | 1 | 2 |
| Merchandising | 11 | 3 | 8 |
| Gráfica | 9 | 3 | 6 |

Se conservan nombres, identificadores, descripciones, asociaciones y rutas actuales. Las cinco líneas de Indumentaria están en un desplegable separado: Egresados, Deportiva, Empresarial, Bandas y Personalizada. Bandas mantiene su página y acceso de consulta general, sin inventar productos. Las dos fichas llamadas Banderas se distinguen con contexto de artículos generales o para clubes, manteniendo sus nombres y destinos.

El CTA **«Ver categoría completa»** abre la categoría existente. Cada opción abre su ficha real, desde donde continúa el circuito vigente de Mi consulta. No se promete un envío ni se dirige a una consulta vacía como si ya contuviera productos.

## Fotografías y encuadres

Se utilizan archivos originales, sin modificarlos. El recorte de los mosaicos se realiza únicamente con `object-fit: cover` y `object-position`:

| Mosaico | Foto superior y encuadre | Foto inferior y encuadre |
| --- | --- | --- |
| Indumentaria | `public/images/productos/indumentaria-corporativa.webp` · 80 % / 50 % | `public/images/productos/indumentaria-clubes.webp` · 55 % / 38 % |
| Merchandising | `public/images/optimizadas/merchandising.webp` · 54 % / 28 % | `public/images/productos/gorras-personalizadas.webp` · 50 % / 52 % |
| Gráfica | `public/images/trabajos/trabajo-03-stand.webp` · 80 % / 56 % | `public/images/optimizadas/vidriera.webp` · 34 % / 25 % |

Las miniaturas conservan sus asociaciones vigentes y usan `contain` para mostrar la foto sin deformarla. Ante ausencia o error de carga aparece un icono neutro con «Sin foto» y nombre accesible «Sin imagen disponible». Las fotos de categoría no se asignan artificialmente a productos sin fotografía.

Fotografías específicas pendientes:

- **Indumentaria:** Camperas y Conjuntos Deportivos.
- **Merchandising:** Buzos y Hoodies, Llaveros, Neceseres, Regalos Empresariales, Botineros, Mochilas, Toallones y Banderas para clubes.
- **Gráfica:** Lonas, Banners, Vinilos, Microperforados, Backlite y Marquesinas.

Para acercarse más a la referencia conviene solicitar fotos verticales de cada familia, con espacio alrededor del producto y estampados legibles. No se generaron ni descargaron fotografías nuevas.

## Responsive y accesibilidad

- **1280–1440 px:** mosaicos verticales a la izquierda, panel a la derecha; dos columnas de opciones.
- **768–1024 px:** tres mosaicos más bajos sobre el panel; dos columnas de opciones.
- **320–390 px:** tres tarjetas horizontales apiladas, foto a la izquierda y etiqueta completa a la derecha; panel debajo y opciones en una columna. No se esconden categorías en un carrusel.
- Botones nativos con Tab, Enter y Espacio; foco visible, selección semántica, aviso de cambio para lectores de pantalla y enlace para saltar a las opciones.
- Transiciones breves de borde y resalte, desactivadas con `prefers-reduced-motion`.

## Impeccable y diferencias respecto de la referencia

Se aplicaron manualmente los criterios documentados de critique, layout, polish, adapt y audit. El lanzador de Impeccable no estuvo operativo en esta sesión; no se atribuyen resultados a comandos ni detectores que no se ejecutaron.

La jerarquía conserva la fotografía como selector y el panel blanco como espacio de lectura. Los ajustes se concentraron en proporciones, títulos legibles, etiquetas completas, selección inequívoca y controles táctiles.

Diferencias deliberadas:

1. Se muestran 3, 11 o 9 fichas, en lugar de copiar las seis opciones ilustrativas. No se agregan chombas ni productos inexistentes.
2. Las fotos reales tienen composiciones y fondos diferentes de las tomas preparadas de la maqueta.
3. No se copian el Header, las garantías ni los datos comerciales de la imagen. La pequeña barra de revisión es independiente del Header público.
4. El CTA describe su destino real. Las cinco líneas de Indumentaria permanecen diferenciadas de los productos.
5. El panel aumenta su altura para conservar todos los accesos y su legibilidad.

Antes de integrar en producción se necesita aprobar esta composición, completar las fotos y validar las afirmaciones comerciales ya existentes en las descripciones. El prototipo las conserva; no constituye una nueva validación comercial.

## Capturas

| Referencia recibida | Prototipo · Indumentaria · 1440 px |
| --- | --- |
| ![Referencia opción 2](referencia-opcion-2.png) | ![Prototipo Indumentaria](capturas/escritorio-indumentaria.png) |

- [Merchandising · escritorio](capturas/escritorio-merchandising.png)
- [Gráfica · escritorio](capturas/escritorio-grafica.png)
- [Selector y productos · celular, 390 px](capturas/celular-indumentaria.png)

## Verificaciones

Se utilizó una única instancia aislada de Chromium y el cliente CDP de las pruebas existentes de F04. No se usaron datos del navegador personal ni se abrió WhatsApp.

| Comprobación | Resultado |
| --- | --- |
| Tres categorías en 320, 390, 768, 1024, 1280 y 1440 px | 18 combinaciones correctas; 23 productos únicos, agrupados 3/11/9 |
| Cambio de categoría | Sin recarga; selección y contenido consistentes |
| Geometría | Sin desbordes horizontales, etiquetas recortadas ni scroll interno; posiciones y anchos estables entre categorías |
| Desplazamientos inesperados | Sin desplazamientos ajenos a la interacción en los recorridos medidos |
| Recursos | Sin imágenes rotas; siete fotos específicas y dieciséis estados neutros |
| Navegación | 31 rutas HTTP 200: 23 fichas, cinco líneas y tres categorías |
| Teclado | Enter, Espacio, foco conservado y visible; tabulación nativa según el documento |
| Recarga | Recupera la categoría del parámetro local |
| `basePath` | Enlaces generados con `/Chiks-web` verificados; no se realizó despliegue |
| Mi consulta | Selección sintética previa de 30 tazas conservada al abrir la ficha y volver a Mi consulta |
| Movimiento reducido | Transiciones desactivadas correctamente |
| Contraste muestreado | Texto secundario sobre blanco: 9,67:1; no equivale a una auditoría completa de contraste |
| Errores JavaScript | Ninguno registrado en los recorridos |
| Protección | Hashes de 100 archivos de producción/configuración y `AGENTS.md` iguales antes y después de las pruebas |
| ESLint | Correcto, sin advertencias, para los tres archivos JavaScript escritos a mano |
| TypeScript | `npx --no-install tsc --noEmit --incremental false`: correcto |

Resultados: [pruebas.json](pruebas.json). Script: [comprobar.mjs](comprobar.mjs), que requiere Next en 3000, el prototipo en 3214 y un Chromium **aislado de pruebas**, con CDP indicado por `F04_CDP_URL`. Escribe una selección sintética en ese perfil; no debe ejecutarse contra un navegador personal. El JavaScript del prototipo se verificó en Node/Chromium; no está incluido en el alcance de tipos de la aplicación Next.

No se ejecutó una compilación de producción: no cambió código de Next, configuración ni dependencias y el prototipo queda fuera de sus rutas. No se repitió la batería comercial completa de F04; se comprobó la conservación de una consulta previa al navegar.

## Archivos de esta etapa

Todos los cambios están dentro de `docs/a02.2/`:

- `index.html`, `mosaico.css`, `mosaico.js`: interfaz aislada.
- `servidor.mjs`: servidor local y lectura de datos vigentes.
- `datos.js`: instantánea regenerada desde los datos existentes al iniciar el servidor; no es una segunda fuente comercial.
- `comprobar.mjs`, `pruebas.json`: comprobaciones dirigidas y resultados.
- `referencia-opcion-2.png`: copia de la referencia proporcionada.
- `capturas/`: cuatro capturas representativas.
- `README.md`: este informe reemplaza la nota preparatoria anterior.

El cargador reutiliza `catalogEntries`, `catalogNavigation`, `indumentariaGroups`, `visualAssets` y las descripciones existentes. Para mantener el aislamiento no se modifican ni importan componentes React públicos en esta vista HTML. La extracción de descripciones depende de la estructura actual de `CatalogIntro`; si cambia, habrá que adaptar este cargador de revisión.

Inicio, Header, Footer, Remeras, Lonas, Mi consulta, F04 y los cambios locales anteriores permanecen intactos. Sin dependencias nuevas, commit, push ni deploy. A02.3 no fue iniciada.

## Recuperar el prototipo vigente hasta A02.3 — G18

La descripción y las capturas anteriores corresponden a A02.2. El código de esta carpeta contiene además [A02.3](../a02.3/README.md): 23 tarjetas sin descripciones, siete fotografías específicas, dieciséis pictogramas y los indicadores de Banderas. No sustituye `/productos`.

Después de clonar el repositorio, con Node.js 24 y npm disponibles:

```powershell
git clone --branch desarrollo https://github.com/F3l1P3-F4/Chiks-web.git
cd Chiks-web
npm ci
npm run dev
```

Mantener esa terminal abierta. En una segunda terminal, desde la misma carpeta:

```powershell
node docs/a02.2/servidor.mjs
```

Abrir **http://localhost:3214/**. Las tres categorías funcionan en el prototipo y las tarjetas abren sus fichas en **http://localhost:3000/**. Detener los servidores con Ctrl+C cuando ya no sean necesarios.

El servidor utiliza TypeScript, ya declarado en `devDependencies`; no instalar con `--omit=dev`. `datos.js` se regenera al iniciar a partir de `src/data/` y las categorías existentes. Las fotografías y el logo están versionados en `public/images/`; los pictogramas forman parte de `mosaico.js`. No se necesita ningún archivo de Temp, un servicio externo ni una ruta absoluta de esta computadora.

Para revisar una exportación local con el prefijo de Pages, configurar antes de iniciar el prototipo:

```powershell
$env:A022_SITE_URL='http://localhost:3111'
$env:A022_BASE_PATH='/Chiks-web'
node docs/a02.2/servidor.mjs
```

Esto solo ajusta los enlaces hacia un servidor estático que debe estar disponible en ese origen. No inicia un despliegue ni configura Pages. En desarrollo normal no establecer esas variables.

La auditoría A02.1 y sus alternativas se conservan en `docs/a02/`; se abren con `node docs/a02/preview.mjs` en el puerto 3213. No son el mosaico vigente. Los informes y pruebas de A02.2 son históricos: su comprobación de contraste busca las descripciones retiradas en A02.3. Para la versión vigente consultar `docs/a02.3/`. Su línea de base contiene hashes del entorno de la revisión anterior; para una nueva comparación se debe regenerar con `--antes` en un navegador aislado, antes de ejecutar la comprobación normal. Esa operación actualiza únicamente resultados y capturas locales de revisión.

### Enlace público de pruebas

Al revisar GitHub en G18 solo existe el entorno `github-pages`, publicado en https://f3l1p3-f4.github.io/Chiks-web/. Es la web principal, no una preview independiente. El workflow se activa por push a `master` o manualmente; un push a `desarrollo` no publica este prototipo. No se ejecuta manualmente ni se cambia su fuente.

La alternativa separada es crear, con autorización adicional, un repositorio de pruebas con GitHub Pages y una copia estática del prototipo y sus recursos. Habrá que adaptar sus rutas de recursos y enlaces para el prefijo de ese repositorio y comprobarlos. No se creó ese repositorio, rama, workflow ni sitio. GitHub limita cada repositorio a un sitio Pages: [documentación oficial](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).
