# A01.2 — Comparación de Parallax con fotografías reales

Fecha: 2 de diciembre de 2026. Rama: `desarrollo`. HEAD inicial: `a1f0c67`.

> Registro histórico de A01.2. En [A01.3](../a01/ESTADO-A01.3.md) se activó definitivamente 12B. El comparador ya no está conectado a Inicio; este documento conserva el análisis y las capturas anteriores.

**Estado durante A01.2:** 12A y 12B estaban disponibles para comparar. Ninguna se había activado como transición definitiva. El Inicio normal y la exportación conservaban A01.1: fotografías sin barra inferior, fundido de 500 ms y avance cada seis segundos.

## Abrir la comparación

Con `npm run dev` activo, abrir:

**http://localhost:3000/#comparar-parallax**

La vista existe únicamente en desarrollo y no se agrega al menú, al sitemap ni a una nueva ruta. En escritorio muestra las dos variantes una al lado de la otra; en celular las apila con marcos del mismo tamaño. Ambas usan un único reloj y la misma selección de fotografía.

- Cada cuatro segundos se cambia de foto; la transición dura 650 ms.
- Los botones 1–5 eligen la misma fotografía en ambas variantes.
- «Pausar comparación» detiene ambas; «Reanudar comparación» inicia un nuevo plazo de cuatro segundos.
- Hover o foco sobre una fotografía pausa las dos variantes.
- Con el marco enfocado: flechas, Inicio y Fin cambian la foto; Espacio pausa o reanuda.
- Escape o «Volver al Inicio» cierran la comparación y devuelven el foco al carrusel original.
- `prefers-reduced-motion` desactiva el avance automático y las animaciones. La selección manual sigue funcionando.

La vista usa un diálogo nativo para mantener el foco dentro de la comparación y dejar inerte el contenido de fondo. Al cerrarla se restaura el scroll del documento. Sus controles son de evaluación y no recuperan la barra inferior del carrusel público.

## Diferencias visuales

| Criterio | 12A — Parallax lateral | 12B — Parallax suave con fundido |
| --- | --- | --- |
| Desplazamiento | El contenedor saliente recorre hacia la izquierda su ancho y el siguiente entra desde la derecha. | La foto saliente recorre un 2,5 % hacia la izquierda. La entrante se desplaza un 4 % con una compensación interna del 1,5 %. |
| Profundidad | La imagen completa compensa un 14 % del recorrido del contenedor: marco e imagen avanzan a velocidades diferentes. | El pequeño movimiento interno acompaña el fundido y reduce el desplazamiento neto entrante a aproximadamente 2,5 %. |
| Opacidad | El relevo es principalmente lateral. | Fundido progresivo entre ambas fotos. |
| Sensación | Más gráfica y perceptible; el cambio pide más atención. | Más delicada; mantiene mayor estabilidad visual de los estampados. |
| Estado de reposo | Fotografía sin transformaciones, zoom ni recortes adicionales de animación. | Idéntico a 12A. |

En ambos casos: relación 3:2 de A01.1, bordes de 16 px, idéntico orden, encuadre y tamaño entre variantes. Las animaciones solo modifican `transform` y `opacity`; no animan el tamaño del marco. La foto previa completa permanece como respaldo durante el relevo, evitando exponer un fondo vacío entre capas. No se separaron objetos, no se generaron imágenes ni se modificaron archivos originales.

## Las cinco fotografías

Se inspeccionaron individualmente los archivos y sus presentaciones en el comparador. Las fuentes se importan directamente desde `trabajos` y `visualAssets`, sin duplicar el catálogo de imágenes.

| Foto y fuente utilizada | Tamaño | Evaluación del producto y espacio | Recorte y legibilidad | Transición y encuadre |
| --- | --- | --- | --- | --- |
| 1. Remeras — `public/images/productos/indumentaria-corporativa.webp` | 1800 × 790; 125.308 bytes | Estampado principal a la derecha del centro; varias inscripciones y bandera hacia los bordes. Es la foto más panorámica. | `cover` en 3:2 recorta horizontalmente. Se conserva `75% 60%`, que prioriza el estampado del bolsillo; parte de la bandera izquierda queda recortada como en A01.1. | 12A desplaza claramente las letras durante el relevo. 12B resulta menos invasiva. No conviene añadir zoom ni más recorte para exagerar profundidad. |
| 2. Vidriera — `public/images/optimizadas/vidriera.webp` | 1400 × 1050; 198.630 bytes | Dos identificaciones sobre los vidrios; mobiliario en la zona inferior. Hay espacio de contexto alrededor. | El recorte es vertical moderado; `50% 30%` mantiene ambos textos. No se estiran ni alteran sus proporciones. | Tolera bien 12A. El fundido de 12B acompaña mejor el cambio de luminosidad hacia el stand. Se mantiene el encuadre. |
| 3. Stand — `public/images/trabajos/trabajo-03-stand.webp` | 1800 × 1350; 99.608 bytes | Panel blanco dominante a la derecha, mostrador y contexto a la izquierda. Logo grande y textos secundarios pequeños. | `50% 60%` conserva panel y mostrador. Los textos menores ya tienen resolución limitada en el archivo; en celular no deben tomarse como contenido legible. | Es la transición con mayor contraste tonal. 12B suaviza su entrada y salida; 12A sigue siendo válida pero se percibe más marcada. No se cambió el encuadre. |
| 4. Vehículo — `public/images/productos/ploteo-vehicular.webp` | 1600 × 900; 155.270 bytes | La gráfica ocupa casi toda la foto; hay poco margen horizontal y una persona hacia el borde derecho. | `50% 50%` recorta los extremos al pasar de 16:9 a 3:2; la gráfica central y las ruedas permanecen identificables. | 12A muestra más recorrido de las letras durante el cambio. Como alternativa futura se puede probar `45% 50%` para dar más margen al frente izquierdo; **solo se propone, no se aplicó**. Evitar ampliar la imagen. |
| 5. Merchandising — `public/images/optimizadas/merchandising.webp` | 1400 × 1050; 219.020 bytes | La taza está en la zona superior central y las cintas ocupan el primer plano. Buen margen lateral. | `50% 25%` conserva completa la taza y prioriza su impresión; el recorte inferior afecta al contexto de las cintas. | Ambas funcionan. 12B facilita seguir mirando la taza al volver a Remeras; 12A destaca más el cambio de composición. Se mantiene el encuadre. |

Los cinco archivos suman 797.836 bytes, aproximadamente 0,80 MB, sin contar el resto del sitio. El comparador decodifica estas cinco fuentes antes de reproducir y las reutiliza en ambos paneles. Esto no representa una medición del peso total de la página.

## Evaluación con las guías de Impeccable

Se aplicaron manualmente `critique`, `layout`, `polish`, `adapt` y `audit`. El ejecutable de Impeccable no estaba operativo en esta sesión; no se ejecutaron ni se atribuyen resultados a sus detectores.

- **Critique:** el producto debe conservar el protagonismo. Los estampados de Remeras y los textos del stand penalizan los recorridos largos más que las fotos ambientales.
- **Layout:** marcos idénticos y sincronizados; comparación en dos columnas y apilado móvil. La foto ocupa el marco completo, sin controles superpuestos.
- **Polish:** mismo punto de reposo, sin zoom permanente, con compensación interna y respaldo de la foto anterior durante los relevos. No se alteró la marca.
- **Adapt:** el marco mantiene 3:2 en los cuatro anchos. Los controles de comparación tienen un mínimo de 44 px y se reorganizan sin desbordar.
- **Audit:** diálogo con nombre, foco visible, pausa explícita, teclado, salida con Escape y preferencia de movimiento reducido verificados. No se declara una certificación de accesibilidad ni una prueba con lector de pantalla real.

**Recomendación para la revisión: 12B.** Su movimiento corto y fundido acompañan mejor la tipografía editorial, los bordes redondeados y los diseños impresos de estas fotografías. 12A es una alternativa más dinámica si se prefiere que el relevo sea protagonista. La recomendación no constituye una selección ni una activación: ambas siguen disponibles y la decisión queda pendiente del usuario.

## Capturas y video

Las capturas de transición se inmovilizaron a los **325 ms de una animación de 650 ms** para comparar exactamente el mismo instante. No representan un cambio del ritmo de reproducción. Las capturas de reposo muestran las cinco fotografías en escritorio y celular, con fuentes idénticas en ambos paneles.

### Escritorio: transición entre Remeras y Vidriera

![12A y 12B en escritorio](capturas/12a-transicion-1440.png)

### Celular: misma transición

![12A y 12B en celular](capturas/12b-transicion-390.png)

### Revisión de las cinco fotos en reposo

| Fotografía | Escritorio, 1440 px | Celular, 390 px |
| --- | --- | --- |
| Remeras | [Captura](capturas/foto-1-1440.png) | [Captura](capturas/foto-1-390.png) |
| Vidriera | [Captura](capturas/foto-2-1440.png) | [Captura](capturas/foto-2-390.png) |
| Stand | [Captura](capturas/foto-3-1440.png) | [Captura](capturas/foto-3-390.png) |
| Vehículo | [Captura](capturas/foto-4-1440.png) | [Captura](capturas/foto-4-390.png) |
| Merchandising | [Captura](capturas/foto-5-1440.png) | [Captura](capturas/foto-5-390.png) |

### Movimiento real

[Video comparativo WebM](comparacion-12a-12b.webm): ambas variantes sincronizadas en una grabación de aproximadamente 22 segundos. Son capturas reales del navegador codificadas con MediaRecorder, sin acelerar el reloj. **La captura local solo consiguió 36 cuadros, aproximadamente 1,6 por segundo:** sirve como referencia del ciclo y las fotografías, pero no permite juzgar fielmente la suavidad de una transición de 650 ms. Para decidir entre los movimientos hay que usar la comparación interactiva local. Se verificó la reproducción del WebM a 1440 × 1000, sin error de decodificación. No se añadieron herramientas de video ni dependencias.

## Pruebas

| Verificación | Resultado |
| --- | --- |
| Cinco fotos, orden y ciclo automático | Correcto: 1 → 2 → 3 → 4 → 5 → 1, sincronizadas. Intervalos medidos entre 4000,6 y 4008,4 ms. |
| Duración de animaciones | 650 ms en los efectos de ambas variantes. |
| 390 / 768 / 1024 / 1440 px | Sin desbordes. Marcos iguales entre variantes: 343 × 228,66 / 346 × 230,66 / 474 × 316 / 582 × 388 px. |
| Fotografías y encuadres | Cinco fuentes cargadas; `object-fit: cover` y `object-position` iguales entre paneles. |
| Pausa y navegación | Hover, foco, pausa explícita, flechas, Inicio/Fin, Espacio y Escape correctos. Al cerrar se limpia el temporizador de cuatro segundos y se recupera el foco en A01.1. |
| Movimiento reducido | Sin autoavance ni animaciones; selección manual disponible. También se probó activar la preferencia durante una transición. |
| Temporizadores | Máximo de un temporizador de autoavance compartido; sin intervalos duplicados por panel. |
| Layout durante el ciclo | Suma de desplazamientos de layout observados: 0. |
| Escritorio emulado | Durante el ciclo: intervalo de `requestAnimationFrame` P95 de 17,1 ms y ninguna tarea larga registrada. |
| Móvil emulado, 390 px y CPU ×4 | Después de cargar las fotos: dos transiciones en 8,7 s, P95 de 16,9 ms, dos tareas largas de 62 y 99 ms, sin desplazamientos de layout. No es una medición sobre un teléfono físico. |
| ESLint y TypeScript | Verificaciones dirigidas satisfactorias. TypeScript también pasó en la compilación. |
| Compilación estática y postbuild | Correctos: 48 páginas generadas, 44 segmentos normalizados y `/Chiks-web` conservado. |
| Aislamiento de producción | Ausencia de la vista y de sus marcadores en HTML, JavaScript y CSS exportados. Abrir el hash en producción conserva A01.1 sin barra y con su avance original de seis segundos. |
| Errores JavaScript de la batería | Ninguna excepción registrada. |

Se reutilizó el cliente CDP existente y un único Chromium aislado, sin ejecutar las baterías comerciales completas. Los resultados se guardan en `pruebas.json`, `produccion.json`, `capturas.json`, `rendimiento-mobile.json` y `video.json`.

**Límites:** no se probó hardware móvil ni un lector de pantalla real. Un ensayo adicional de arranque con CPU ×4 excedió el plazo de 18 segundos del comprobador; por eso la cifra móvil corresponde a la animación después de cargar las imágenes, no al tiempo de arranque. Las tareas largas registradas justifican volver a medir en teléfonos reales si se aprueba una variante. La grabación es material de revisión y no un benchmark de rendimiento.

### Reutilizar las comprobaciones

Con Chromium aislado disponible en el puerto CDP y Next en desarrollo:

```powershell
$env:F04_CDP_URL='http://127.0.0.1:9374'
node scripts/test-a012.mjs
node scripts/test-a012.mjs --mobile-performance
node scripts/test-a012.mjs --video-only
```

`--captures-only` actualiza únicamente las capturas y sus medidas. `--production` verifica la exportación existente en un servidor estático temporal con `/Chiks-web`; no despliega.

## Archivos y protección del proyecto

Modificado en A01.2:

- `src/components/HeroWorkCarousel.tsx`: mantiene el carrusel aprobado y añade únicamente la carga condicional del comparador en desarrollo.

Creados:

- `src/components/HeroParallaxComparison.tsx`
- `src/components/HeroParallaxComparison.module.css`
- `scripts/test-a012.mjs`
- `docs/a01.2/README.md`, resultados, capturas y video.

`HeroWorkCarousel.module.css` conserva los cambios pendientes de A01.1 sin modificaciones adicionales de A01.2. No se tocaron las fotografías, datos de `trabajos`, Header, Footer, resto de Inicio, Mi consulta, fichas, dependencias ni configuración de despliegue. Los cambios locales previos siguen presentes, incluido `AGENTS.md`, cuyo hash de contenido permanece `a7f678b5d0c49fdc3e3f9cb6ce06ef82b8b90ef4`.

Sin commit, push, deploy ni cambio de rama. **Se detiene A01.2 con ambas propuestas disponibles para revisión.**
