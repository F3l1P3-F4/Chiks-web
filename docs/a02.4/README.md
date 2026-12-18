# A02.4 — Catálogo A02.3 integrado en Next.js

**Implementado para aprobación visual.** Rama `desarrollo`, base `945c0aa`. No se hizo commit, push ni deploy.

## Abrir el catálogo

Desde la raíz del proyecto, ejecutar únicamente:

```powershell
npm run dev
```

Abrir [http://localhost:3000/productos](http://localhost:3000/productos) o el enlace **Catálogo** del Header. Ya no es necesario iniciar el servidor 3214. El catálogo anterior dejó de ser la presentación principal de esta ruta; no se eliminaron categorías, subcategorías ni fichas.

Las selecciones pueden recuperarse con `?categoria=indumentaria`, `?categoria=merchandising` o `?categoria=grafica`. El botón Atrás recupera la categoría anterior. Se conservaron también los accesos por ancla de las categorías y `#todos-los-productos`.

## Arquitectura

- `src/app/productos/page.tsx` continúa siendo una página de servidor. Conserva `pageMetadata('/productos')` y el componente Breadcrumb con sus datos estructurados.
- `src/data/catalogMosaic.ts` prepara un modelo tipado desde `catalogEntries`, `catalogProductSlugs`, `catalogEntryHref`, `catalogFamilies`, `indumentariaGroups` y `visualAssets`. No copia las fichas ni sus descripciones comerciales.
- `CatalogMosaic` es el componente cliente para seleccionar categorías y representar el modelo. Usa `useSyncExternalStore` con una instantánea inicial estable para SSR/hidratación. La selección se refleja en la URL mediante la API nativa de historial; no utiliza almacenamiento comercial.
- Los enlaces son `next/link`, sin orígenes locales hardcodeados ni prefijos agregados manualmente. Next incorpora el `basePath` configurado.
- Las fotos utilizan `next/image` con los mismos imports estáticos ya existentes. Next las incluye en la exportación; no se sirven desde el prototipo ni se depende de `docs/` para mostrar el catálogo.
- `CatalogProductPictogram` contiene la geometría SVG original de A02.3, trasladada a JSX. La miniatura muestra el pictograma correspondiente tanto si falta foto como si falla su carga.
- `CatalogMosaic.module.css` deriva de los estilos aprobados y queda limitado al componente. No se modificó `globals.css` ni los estilos de otras páginas.

La clasificación comercial sigue viniendo de cada ficha. El arreglo de orden visual contiene solo identificadores para conservar el recorrido aprobado; no reasigna productos a categorías.

## Datos y recursos conservados

| Categoría | Fichas | Fotos específicas | Pictogramas «Sin foto» |
| --- | ---: | ---: | ---: |
| Indumentaria | 3 | 1 | 2 |
| Merchandising | 11 | 3 | 8 |
| Gráfica | 9 | 3 | 6 |
| Total | 23 | 7 | 16 |

Se conservaron títulos, rutas, orden, miniaturas grandes, ausencia de descripciones en las tarjetas y calificadores **«General» / «Para clubes»** exclusivamente para las dos Banderas. Las cinco líneas de Indumentaria continúan diferenciadas de las fichas individuales en el desplegable existente.

Las fotos y sus encuadres son los de A02.3. La asignación detallada sigue documentada en [A02.3](../a02.3/README.md). No se editaron archivos de fotografías, se generaron imágenes ni se agregaron productos.

## Cambios compartidos mínimos

Las tres introducciones existentes se trasladaron literalmente a `catalogFamilyDescriptions`, en `src/data/catalogNavigation.ts`. Las páginas de categoría consumen ahora esas constantes; mantienen su texto y composición anteriores. Así el nuevo catálogo y las categorías no mantienen copias independientes del mismo contenido.

El servidor histórico `docs/a02.2/servidor.mjs` recibió únicamente una adaptación para leer esa fuente compartida, con el extractor previo como alternativa. Se comprobó su modo `--datos`: sigue generando 3/11/9 fichas y la instantánea permanece idéntica. Los prototipos y su documentación se conservaron.

## Diferencias necesarias respecto del prototipo independiente

1. Se utilizan el Header y Footer reales. No se trasladó la barra blanca «Vista de revisión» del prototipo.
2. Se conserva el Breadcrumb existente antes del lienzo del catálogo; por eso la posición vertical de la grilla es distinta de la vista independiente.
3. Se hereda Inter, la fuente ya configurada en la aplicación. El prototipo independiente podía utilizar el fallback del sistema; pueden variar ligeramente los saltos de línea. No se incorporó otra familia tipográfica.
4. El barrido cian queda anclado al fondo de la sección y contempla el espacio del Breadcrumb, evitando bordes de recorte expuestos. No se cambió el fondo de Inicio ni de otras páginas.
5. Las imágenes tienen URLs de recursos estáticos de Next en lugar de rutas `/public/` servidas por Node. Sus bytes y encuadres se comprobaron contra la referencia.

Los mosaicos mantienen el mismo ancho, alto y proporción en los seis tamaños comprobados. La grilla se conserva a la derecha en escritorio; en tablet se ubica debajo del selector de tres columnas y en celular debajo de las tres tarjetas horizontales apiladas.

## Verificaciones ejecutadas

Se reutilizó el cliente CDP de las pruebas de F04 con una sola instancia aislada de Chromium. No se utilizaron datos del navegador personal, no se completaron campos personales ni se enviaron consultas.

| Comprobación | Resultado |
| --- | --- |
| 320, 390, 768, 1024, 1280 y 1440 px | Tres categorías por ancho: 18 combinaciones correctas en desarrollo y en exportación |
| Fidelidad | Mismos 23 identificadores, títulos, orden, textos de categoría y selección; mismas dimensiones de mosaicos y posiciones de imagen |
| Recursos | Siete fotos y dieciséis pictogramas; fotografías contrastadas mediante SHA-256; sin imágenes faltantes en las vistas finales |
| Tarjetas | Sin descripciones; sin desbordes de títulos, scroll horizontal ni scroll interno del panel |
| Selección | Cambia sin recargar el documento; conserva el foco; recupera categoría al recargar y al usar Atrás |
| Teclado | Tab, Enter y Espacio; foco visible; Enter abre la ficha real de Lonas |
| Imagen con error provocado | Activa el pictograma específico y el aviso accesible de ausencia de foto |
| Rutas | 31 respuestas HTTP 200: 23 fichas, tres categorías y cinco líneas de Indumentaria |
| Header | Catálogo abre el mosaico en escritorio y celular; el menú móvil se cierra al navegar |
| Mi consulta | Una consulta anterior sintética de 30 tazas se conservó al cambiar categorías, abrir la ficha y volver a Mi consulta |
| Fondo y Footer | Continuidad comprobada sin separación vacía entre el contenedor del catálogo y el Footer |
| Movimiento reducido | Transiciones desactivadas |
| Consola | Sin excepciones ni errores de consola en los recorridos medidos |
| Protección | 146 archivos previos fuera del cambio conservan sus hashes, incluido AGENTS.md; Inicio, Header, Footer, fichas, R4 y prototipos visuales intactos |
| ESLint | `npm run lint -- src scripts/test-a024.mjs docs/a02.2/servidor.mjs`: correcto |
| TypeScript | `npx --no-install tsc --noEmit --incremental false`: correcto; también pasó durante la compilación final |
| Exportación estática | `npm run build` con `GITHUB_ACTIONS=true` y `GITHUB_REPOSITORY=F3l1P3-F4/Chiks-web`: 48 páginas generadas |
| Postbuild | Correcto: 44 nombres de segmentos normalizados |
| `/Chiks-web` | Navegación real y recursos comprobados en un servidor estático temporal; sin dependencia de 3214 |
| Metadatos/exportación | Se conserva metadata, el catálogo aparece en el sitemap y el HTML exportado no referencia el servidor ni los scripts del prototipo |

La exportación se probó con el servidor del prototipo apagado. Primero se ejecutaron las comprobaciones funcionales completas del alcance y, después del ajuste final del barrido, las comprobaciones visuales de las 18 combinaciones sobre los estilos definitivos. No se repitió la batería comercial completa de F04 ni se probó una recepción de WhatsApp.

Impeccable: se aplicaron manualmente sus criterios de critique, layout, polish, adapt y audit para comparar jerarquía, alineación, tipografía, selección, teclado y responsive. Su lanzador había fallado en esta sesión; no se simularon comandos ni detectores.

## Resultados y capturas

- [Desarrollo: comprobaciones funcionales](desarrollo.json)
- [Exportación: comprobaciones funcionales](produccion.json)
- [Estilos finales en desarrollo](visual-desarrollo.json)
- [Estilos finales en exportación](visual-produccion.json)
- [Navegación móvil, historial, anclas y continuidad del Footer](navegacion-produccion.json)

| Estado | Prototipo A02.3 | Integración final exportada |
| --- | --- | --- |
| Indumentaria · 1440 px | [Referencia](capturas/prototipo-indumentaria-1440.png) | [Integración](capturas/produccion-indumentaria-1440.png) |
| Merchandising · 1440 px | [Referencia](capturas/prototipo-merchandising-1440.png) | [Integración](capturas/produccion-merchandising-1440.png) |
| Gráfica · 1440 px | [Referencia](capturas/prototipo-grafica-1440.png) | [Integración](capturas/produccion-grafica-1440.png) |
| Indumentaria · 390 px | [Referencia](capturas/prototipo-indumentaria-390.png) | [Integración](capturas/produccion-indumentaria-390.png) |

También se conservan cuatro capturas del servidor de desarrollo, con el prefijo `integrado-`. El indicador de Next Dev no forma parte del catálogo publicado.

## Reutilizar las pruebas

Con un Chromium aislado disponible mediante `F04_CDP_URL` y Next en 3000:

```powershell
$env:F04_CDP_URL='http://127.0.0.1:9374'
node scripts/test-a024.mjs
node scripts/test-a024.mjs --production
```

La primera ejecución compara con el prototipo en 3214 y genera la referencia de desarrollo. La segunda utiliza esa referencia y sirve temporalmente `out/` en 3111 con `/Chiks-web`. No despliega.

`--visual-only` comprueba los estilos finales usando el registro de desarrollo, sin necesitar 3214 ni repetir la consulta sintética. `--production --navigation-only` ejecuta solo las verificaciones adicionales de navegación. Las pruebas completas escriben una consulta de ejemplo en el navegador aislado; no deben apuntar a un perfil personal.

## Archivos de A02.4

Creados:

- `src/components/CatalogMosaic.tsx`
- `src/components/CatalogMosaic.module.css`
- `src/components/CatalogProductPictogram.tsx`
- `src/data/catalogMosaic.ts`
- `scripts/test-a024.mjs`
- `docs/a02.4/`: este informe, resultados y capturas comparativas.

Modificados:

- `src/app/productos/page.tsx`: presentación principal reemplazada.
- `src/data/catalogNavigation.ts`: introducciones compartidas, sin alterar relaciones existentes.
- `src/app/productos/indumentaria/page.tsx`
- `src/app/productos/merchandising/page.tsx`
- `src/app/productos/grafica/page.tsx`: los tres cambios anteriores solo reemplazan el literal de introducción por su constante compartida.
- `docs/a02.2/servidor.mjs`: compatibilidad de la referencia histórica con la centralización.

## Pendientes y límites

Continúan pendientes las dieciséis fotografías específicas ya registradas en A02.3 y la validación comercial de contenidos anteriores. No son productos ni especificaciones creadas en esta integración. La revisión se hizo en Chromium con anchos emulados, no en dispositivos físicos o lectores de pantalla reales.

No se instalaron dependencias, no se modificó master y no se publicó la web. Los cambios locales previos de AGENTS.md y documentación histórica siguen preservados. Se detiene la tarea en A02.4 para aprobación visual; no se inicia A03.
