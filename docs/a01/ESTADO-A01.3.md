# A01 — Estado definitivo respaldado en G18

Revisión del 9 de diciembre de 2026, rama `desarrollo`.

- Header: logo original encuadrado y Mi consulta dentro de la fila de acciones, conservando contador y cierre del menú.
- Hero: sin barra inferior, contador visible ni enlace de trabajos dentro del carrusel.
- Transición definitiva: **12B**, recorrido corto con fundido; avance cada **4.000 ms**, animaciones de **650 ms**.
- Se conservan las cinco fotografías originales, navegación manual, pausa por interacción/foco, control accesible de pausa y movimiento reducido.
- Footer: no hay cambios pendientes de código para respaldar. El recurso original transparente continúa pendiente; no se creó ni alteró un logo.

`README.md` y `../a01.2/README.md` describen etapas anteriores y conservan sus resultados como registro histórico. Sus tiempos anteriores no describen la versión actual. Los comprobadores `scripts/test-a01.mjs` y `scripts/test-a012.mjs` se conservan como pruebas de esas etapas; no deben interpretarse como la validación del carrusel final de A01.3.

Los componentes `HeroParallaxComparison.tsx` y su CSS quedan respaldados como material de A01.2, sin consumidor en la ficha actual de Inicio. No se reactiva la variante 12A, el hash antiguo no abre el comparador y no se agregan controles a producción.

La captura de transición de escritorio `12b-transicion-1440.png` es idéntica byte por byte a `12a-transicion-1440.png`. Se respalda una sola copia y el informe utiliza esa imagen compartida. El archivo duplicado permanece local, sin borrarlo.

Para abrir la versión actual: Node.js 24, `npm ci`, `npm run dev` y [Inicio local](http://localhost:3000/). No ejecutar el workflow de Pages para revisar este respaldo: utiliza el entorno de producción incluso cuando se selecciona otra rama manualmente.
