# A01 — Header, carrusel y diagnóstico del logo del Footer

> Registro histórico. El estado definitivo es [A01.3](ESTADO-A01.3.md): transición 12B, avance cada 4 segundos y duración de 650 ms.

Fecha: 29 de noviembre de 2026. Rama: `desarrollo`. Base: `a1f0c67`.

Header y carrusel implementados y verificados. **Footer pendiente del logo original con transparencia.** No se modificó ni recreó el archivo de marca. Sin commit, push ni deploy.

## Diagnóstico y cambios

| Elemento | Causa comprobada | Resolución |
| --- | --- | --- |
| Header: Mi consulta | El indicador se renderizaba en un contenedor separado, debajo de la fila de navegación. | Se trasladó al grupo de acciones, junto a Contacto. Conserva el contador y `onNavigate={closeMenu}`. |
| Header: logo | El encuadre del original cuadrado ocupaba prácticamente los 80 px completos de la primera fila. Su posición dependía de `top: -25%` del contenedor. | Se conservó el recurso y la relación de aspecto. Se ajustaron el encuadre, la alineación y el aire vertical: 120 px de ancho y 104 px en celular. |
| Hero | Solo existía navegación manual y el fundido duraba 320 ms. | Avance cada 6 segundos y fundido de 500 ms. Un único timeout por ciclo, con cancelación al pausar, cambiar de foto o desmontar. |
| Footer: blanco del logo | Además del fondo blanco del enlace en CSS, las dos imágenes disponibles contienen blanco opaco en el propio archivo. | Sin cambios en Footer ni en los recursos originales. Quitar solamente el fondo CSS no resolvería el problema. Se necesita una variante original transparente. |

En el carrusel se conservan las cinco fotografías, su orden, encuadres, relación 8:5, enlace a Trabajos y controles anterior/siguiente. El avance manual reinicia el plazo completo. Hover, foco, interacción y pestaña oculta detienen el temporizador. La preferencia de movimiento reducido desactiva el avance automático, también si cambia durante la sesión.

Se agregó pausa/reanudación explícita, operable con teclado. Los avisos de fotografía no se anuncian continuamente durante la rotación automática. Los controles pueden acomodarse en otra línea cuando el ancho es insuficiente. No se cambiaron textos comerciales, galería, título, subtítulo ni botones del hero.

### Recurso pendiente del Footer

- Fuente utilizada: `public/images/optimizadas/logo.webp`, 512 × 512, sin canal alfa.
- Original conservado: `public/images/logo/20231028_172144_0000 (1).png`, 1080 × 1080. Tiene canal alfa, pero todos sus píxeles son opacos: alfa mínimo 255; esquina blanca RGBA `(255, 255, 255, 255)`.
- Inspección visual del PNG original y búsqueda dirigida por nombres de logo en el repositorio: no apareció otra variante original transparente.
- El contorno coloreado del original ocupa aproximadamente X=20–1079 e Y=164–803. El encuadre mediante CSS conserva los colores y no deforma ni edita la imagen.
- **Hace falta aportar el logo original con transparencia para eliminar el recuadro del Footer.** No se aplicaron filtros, mezclas ni recortes que alteren la marca.

## Archivos de esta tarea

Código:

- `src/components/Header.tsx`
- `src/components/Header.module.css`
- `src/components/ConsultationIndicator.tsx`
- `src/components/HeroWorkCarousel.tsx`
- `src/components/HeroWorkCarousel.module.css`

Pruebas y registro:

- `scripts/test-a01.mjs`
- `docs/a01/README.md`
- `docs/a01/antes.json`, `despues.json`, `despues-produccion.json` y `capturas.json`
- `docs/a01/capturas/`: comparaciones de Header/Footer y estado final del carrusel.

No se modificaron Footer, fotografías, datos comerciales, dependencias, rutas, configuración de despliegue, Remeras, Lonas, F04, V13 ni V14. Los pendientes previos permanecen; `AGENTS.md` conserva el mismo hash de contenido registrado al inicio (`a7f678b5d0c49fdc3e3f9cb6ce06ef82b8b90ef4`).

## Impeccable

Se aplicaron manualmente las guías disponibles de `critique`, `layout`, `polish`, `adapt` y `audit`: agrupación de acciones, proporciones del logo, alineación, adaptación, foco y control del movimiento. El ejecutable no estaba operativo en esta sesión; **no se afirma haber ejecutado sus detectores ni una auditoría automática de Impeccable**. La comprobación del resultado se realizó con Chromium aislado, capturas y pruebas CDP existentes.

## Verificación

| Prueba ejecutada | Resultado |
| --- | --- |
| 390, 768, 1024 y 1440 px: Header, Footer y hero | Sin desbordes. Contacto y Mi consulta alineados a 768/1024/1440; Mi consulta visible y Contacto accesible desde el menú a 390. |
| Altura del Header | Antes: 122 px. Después: 81 px a 390; 89 px en los otros tres anchos. |
| Proporciones del hero | Mismos anchos y alturas de fotografía antes y después; únicamente cambia su posición vertical por la reducción del Header. |
| Menú móvil | Mi consulta navega, cierra el menú y conserva el contador. Contacto también cierra. Escape devuelve el foco al botón del menú. |
| Catálogo de escritorio | Hover abre; clic en la flecha mantiene abierto; salida cierra. Enter, Tab y Escape funcionan, con retorno del foco. Seleccionar una categoría cierra y navega. |
| Regresión compartida | Ficha de Tazas en los cuatro anchos; logos cargados y proporcionados. Ocho destinos de Header/Footer respondieron HTTP 200 tanto en desarrollo como bajo `/Chiks-web`. |
| Autoavance real | Primer avance a 6004,5 ms en desarrollo y 6003 ms en exportación estática. No se aceleraron los temporizadores. |
| Fundido, orden y ciclo | Animación calculada de 0,5 s; cinco fotos distintas en el orden original. Vuelta automática de la última a la primera. |
| Navegación manual | Flechas, Inicio y Fin. Tras cambiar manualmente no avanza al vencer el plazo anterior; espera seis segundos desde que finaliza la interacción. |
| Pausas | Sin avance durante esperas superiores a seis segundos con hover, foco o pausa explícita. Botones utilizables por teclado, con foco visible. |
| Movimiento reducido | Sin temporizador ni avance automático al activar la preferencia o cargar con ella. La navegación manual permanece disponible. |
| Limpieza | Máximo de un temporizador de 6000 ms activo; cero al navegar fuera del Inicio. Instrumentación de observación sin modificar la duración real. |
| Ancho mínimo adicional | Sin desborde horizontal a 320 px. |
| ESLint | `npm run lint`: correcto, sin errores ni advertencias finales. |
| TypeScript | `npx --no-install tsc --noEmit --incremental false`: correcto. También pasó TypeScript dentro del build. |
| Producción | Build estático correcto, 48 páginas generadas, postbuild correcto y 44 segmentos normalizados, con `basePath` `/Chiks-web`. Sitemap accesible. |

La batería dirigida de desarrollo contiene siete grupos satisfactorios; la comprobación de la exportación contiene cuatro. No hubo excepciones JavaScript registradas. La compilación inicial falló al descargar la fuente Inter por la restricción de conexión; se repitió con acceso permitido y completó, sin modificar fuentes ni configuración.

Se reutilizó únicamente el cliente CDP de `test-f04-integration.mjs`; no se ejecutó su batería comercial completa ni se sobrescribieron sus informes. Se empleó un Chromium aislado, sin envíos, con datos sintéticos. No se efectuaron pruebas físicas en teléfonos ni con un lector de pantalla real.

### Reutilizar la prueba

Con Chromium de pruebas disponible mediante CDP y el servidor de desarrollo activo:

```powershell
$env:F04_CDP_URL='http://127.0.0.1:9374'
$env:F04_SITE_URL='http://localhost:3000'
node scripts/test-a01.mjs
```

Contra la exportación ya compilada, sin desplegar:

```powershell
node scripts/test-a01.mjs --production --smoke
```

`--before` registra el estado previo; `--captures-only --production` actualiza únicamente las capturas finales. El servidor estático de prueba se cierra al finalizar.

## Comparaciones visuales

Las capturas finales de producción evitan el indicador de Next Dev. Footer conserva su diseño anterior, incluido el blanco pendiente del recurso.

### Header: escritorio

Antes:

![Header anterior a 1440 px](capturas/antes-header-1440.png)

Después:

![Header final a 1440 px](capturas/despues-header-1440-produccion.png)

### Header: celular

Antes:

![Header anterior a 390 px](capturas/antes-header-390.png)

Después:

![Header final a 390 px](capturas/despues-header-390-produccion.png)

### Footer: escritorio

Antes:

![Footer anterior a 1440 px](capturas/antes-footer-1440.png)

Después, sin alterar el logo:

![Footer final a 1440 px](capturas/despues-footer-1440-produccion.png)

### Footer: celular

Antes:

![Footer anterior a 390 px](capturas/antes-footer-390.png)

Después, pendiente del original transparente:

![Footer final a 390 px](capturas/despues-footer-390-produccion.png)

### Carrusel final

Escritorio:

![Carrusel final a 1440 px](capturas/despues-carrusel-1440-produccion.png)

Celular:

![Carrusel final a 390 px](capturas/despues-carrusel-390-produccion.png)

## Pendientes

1. Recibir el logo original con transparencia para resolver el blanco del Footer.
2. Revisión y aprobación visual del Header y carrusel por el usuario.

No se inicia A02.
