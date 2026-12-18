# A03.1 — Indumentaria: auditoría UX/UI y tres propuestas

**Rama:** desarrollo · **HEAD inicial:** 945c0aa · **Modalidad:** análisis y prototipos aislados. No se modificó producción ni se hizo commit, push o deploy.

## Abrir las alternativas

**[Comparación interactiva](http://localhost:3216/)** — [A: refinamiento](http://localhost:3216/?variante=a) · [B: visual](http://localhost:3216/?variante=b) · [C: productos primero](http://localhost:3216/?variante=c).

Desde la raíz del repositorio:

```powershell
npm run dev
# En otra terminal:
node docs/a03.1/servidor.mjs
```

El servidor 3216 sirve solamente esta documentación y recursos existentes de `public/images/`. Los enlaces a fichas y líneas abren la aplicación del puerto 3000. No agrega rutas Next.js, navegación pública ni entradas de sitemap. No requiere dependencias nuevas. Las pestañas A/B/C y los filtros de C funcionan; los botones de contacto y fichas son enlaces reales, sin simular guardados.

Para otra URL local se pueden definir `A031_SITE_URL` y `A031_BASE_PATH` al iniciar el servidor. El estado seleccionado del prototipo está en memoria y en `?variante=`; no utiliza localStorage, Mi consulta ni F04. `datos.json` es una instantánea documental extraída de los módulos actuales, no una nueva fuente comercial. La tipografía del prototipo usa Inter si está disponible y una alternativa sans serif local; no descarga fuentes. Una futura integración reutilizaría la fuente Inter y los componentes reales del sitio.

## Diagnóstico principal

**No se encontraron bloqueos P0 ni rutas rotas en el alcance.** Hay mejoras importantes de descubrimiento visual y coherencia entre información y fichas. La identidad azul/fucsia ya funciona; no hace falta reemplazarla.

La página general no es el catálogo A02: conserva un encabezado amplio, metadatos, instrucciones, índice textual de tres productos, separador y cinco tarjetas de líneas. A 390 px, el primer «Ver línea» comienza a **1.238 px** y la primera fotografía real a **1.328 px** del documento. A 1440 px, la primera fotografía comienza a **727 px**. No son tiempos de carga: son posiciones de layout medidas con el documento cargado.

### Estructura y rutas verificadas

| Página/línea | Ruta existente | Fichas vinculadas actualmente |
| --- | --- | --- |
| Indumentaria | `/productos/indumentaria` | Remeras Personalizadas, Camperas, Conjuntos Deportivos |
| Egresados | `/productos/ficha/egresados` | Remeras Personalizadas |
| Deportiva | `/productos/ficha/deportiva` | Conjuntos Deportivos |
| Empresarial | `/productos/ficha/empresarial` | Remeras Personalizadas |
| Bandas | `/productos/ficha/bandas` | Ninguna; acceso a Contacto |
| Personalizada | `/productos/ficha/personalizada` | Remeras Personalizadas y Camperas |

**Bandas existe como quinta línea**, aunque el pedido enumera otras cuatro. Se conserva y se revisó adicionalmente; no se inventó ni eliminó una línea. Las páginas con `/ficha/egresados`, etc., son agrupaciones aunque su URL contenga «ficha»; los componentes distinguen correctamente ambos tipos.

**Buzos y Hoodies pertenece actualmente a Merchandising.** Su ficha se auditó porque forma parte del pedido, pero no se añadió a Indumentaria ni a ninguna línea en los prototipos. Esa clasificación requiere una decisión comercial si se quiere cambiar.

### Hallazgos y prioridades

| ID | Prioridad | Pantalla y evidencia | Impacto | Recomendación para una etapa posterior |
| --- | --- | --- | --- | --- |
| H01 | P1 · UX | General: primera foto a 1.328 px y primer CTA de línea a 1.238 px en 390 px. `src/app/productos/indumentaria/page.tsx`, `CatalogIntro`, `ProductCard`. | Se navega inicialmente por texto y espacios; la identificación visual de prendas llega tarde. | Compactar la introducción y priorizar accesos visuales a productos/líneas. Comparar A/B/C antes de integrar. |
| H02 | P1 · Contenido/navegación | `indumentariaGroups.ts`: Egresados describe buzos, camperas, remeras y chombas pero enlaza una remera; Empresarial menciona chombas y abrigo pero enlaza una remera. | El visitante espera encontrar opciones que la agrupación no permite explorar. | Validar alcance y asociaciones con Aldana y Karina. Mostrar las fichas realmente vinculadas sin crear productos ni asignaciones por inferencia. |
| H03 | P1 · Presentación | Galerías principales de Camperas, Conjuntos y Buzos sin foto; Deportiva conduce a una tarjeta de Conjuntos sin foto. `ProductDetail`, `ProductGallery`, `CatalogImage`, datos. A02 sí muestra sus guías IA. | Se pierde reconocimiento al pasar de una miniatura clara a un gran estado neutro. | Obtener fotos pertinentes o aprobar explícitamente una guía ilustrativa en esas vistas. Mantener la distinción frente a un trabajo real. No se trata de imágenes rotas ni de una regresión de A02.8: su alcance era solo el catálogo. |
| H04 | P2 · Recorrido | General → Egresados/Empresarial → misma Remera. Los accesos directos ya existen pero son textos pequeños frente a las tarjetas. | El camino por línea añade una pantalla que a veces aporta poco contenido diferencial. | Conservar páginas y contexto; ofrecer una vía visual directa para quien ya reconoce la prenda. C permite ambos recorridos. |
| H05 | P2 · Interacción | `ProductCard.tsx` solo envuelve el CTA en Link; imagen/título no son enlaces. A02 usa tarjeta completa. | Cambia la expectativa de clic al navegar entre superficies parecidas. | Evaluar una única área enlazada por tarjeta, sin enlaces anidados y conservando foco visible. Los CTA actuales sí funcionan. |
| H06 | P2 · Estado vacío | Bandas muestra descripción y «Consultar por esta línea», sin fichas. Su tarjeta general dice «Ver línea» igual que las demás. | No anticipa que la acción principal será una consulta general. | Identificar ese recorrido como consulta general, manteniendo la página de Bandas y sin inventar productos. |
| H07 | P2 · Densidad | Remeras: «Continuar» del primer paso a 2.009 px en móvil 390 y 2.276 px en 320. Formulario comienza a 623 px en 390. | Varias preferencias y ayudas requieren recorrido largo antes de avanzar. | Revisar agrupación/longitud de ayudas en otra tarea; preservar selecciones, asesoramiento y la experiencia aprobada. No es un bloqueo ni justifica cambiar automáticamente el configurador. |
| H08 | P2 · Etiquetas | General: «Productos disponibles», «5 líneas de producción» y metadatos de confección propia. | «Disponibles» puede interpretarse como stock; la relación entre productos y líneas no queda explícita. | Preferir rótulos de navegación como «Productos»/«Líneas» y validar afirmaciones productivas antes de editarlas. |

Los pendientes de materiales, talles, técnicas, plazos y fotografías no se clasifican como errores de programación. Tampoco se considera un defecto que las tres fichas generales tengan un formulario sencillo mientras no existan opciones confirmadas.

## Fichas revisadas

| Producto y ruta | Qué funciona | Limitación visual/UX | Evolución posible, sin implementar |
| --- | --- | --- | --- |
| Remeras Personalizadas · `/productos/indumentaria/remeras-personalizadas` | Dos fotos reales y miniaturas funcionales; selección visual de preferencias; asesoramiento; tres pasos; cantidad y resumen; advertencias de disponibilidad por confirmar. Orden móvil Galería → Prepará tu consulta → Tu selección. | Primer paso largo; resumen debajo del formulario en móvil requiere bajar o usar su acceso. Relacionados incluyen tres estados sin imagen. Algunas FAQ siguen pendientes. | Conservar estructura y F04. Revisar densidad de ayudas y completar fotos/contenido real; no suprimir opciones aprobadas ni convertir preferencias en disponibilidad. |
| Camperas · `/productos/ficha/camperas` | Nombre, usos, personalización informativa, cantidad y observaciones; dos acciones para agregar/presupuestar. | Sin foto principal; formulario a 923 px en 390. | Formulario simplificado válido. Para opciones visuales: confirmar modelos, materiales, talles, usos y técnicas específicos. |
| Conjuntos Deportivos · `/productos/ficha/conjuntos-deportivos` | Descripción y característica «Camiseta y short»; cantidad, observaciones y consulta. | Sin foto principal ni fotos de sus tres relacionados; formulario a 860 px en 390. | Puede necesitar reparto por talles/prendas, pero primero confirmar qué incluye cada conjunto, correspondencia camiseta/short y personalización. |
| Buzos y Hoodies · `/productos/ficha/buzos-y-hoodies` | Descripción, variantes informativas, consulta accesible y breadcrumb coherente con Merchandising. | Sin foto principal; formulario a 940 px en 390; no aparece entre los tres productos de Indumentaria. | Confirmar su clasificación antes de cambiar navegación. Futuras opciones: modelo, talles y técnica solo con información validada. |

En las fichas generales, los datos no confirmados se agrupan en un desplegable, después de la consulta: esto ya evita una lista larga antes del formulario y conviene conservarlo. Los controles tienen etiquetas explícitas; cantidades de 50 px de alto, textarea de 112 px y botones de al menos 44 px en las vistas medidas. Las miniaturas de Remeras miden aproximadamente 76 × 54 px en móvil. No se confundió el radio nativo de 18 px con el tamaño total clickeable de su tarjeta/etiqueta.

### Preguntas del pedido, respondidas

1. **Presentación de líneas:** aparecen las cinco, pero tras una introducción extensa y con dos bloques sin foto.
2. **Diferenciación:** los nombres ayudan; las imágenes no bastan para distinguir Egresados, Empresarial y Personalizada, y sus productos se solapan.
3. **Pasos innecesarios:** el paso por línea puede aportar contexto, pero resulta redundante para quien ya sabe que quiere una remera. Mantenerlo opcional.
4. **Imágenes:** las fotos reales ayudan en las líneas que las tienen; los estados neutros y el salto A02 → ficha reducen esa ayuda.
5. **Coherencia con A02:** paleta y tipografía sí; densidad, tarjetas y estrategia de imágenes todavía difieren.
6. **Protagonismo de tarjetas:** son grandes, pero empiezan tarde y parte de su tamaño se dedica a áreas sin imagen.
7. **Títulos/descripciones:** legibles; algunas descripciones tienen más alcance que las fichas enlazadas y necesitan validación comercial.
8. **Redundancia:** índice textual + tarjetas + agrupaciones con la misma remera; conviene aclarar sus funciones, sin eliminar accesos útiles.
9. **Botones:** «Ver línea», «Ver ficha», consulta general y presupuesto tienen destinos válidos. La tarjeta completa podría mejorar la consistencia. La consulta general no debe obligar a seleccionar productos.
10. **Móvil:** funciona sin desbordes; el recorrido inicial de la página general es más largo de lo necesario.
11. **Avance a Mi consulta:** controles y destinos existentes están presentes; Remeras permite revisar su selección y las generales usan el mismo formulario de guardado/presupuesto. Se probó edición local y revisión, sin guardar ni repetir toda la persistencia de F04.
12. **Consistencia de fichas:** Remeras guía decisiones visualmente; las otras tres muestran cantidad/observaciones. Esa diferencia es funcionalmente razonable, pero falta continuidad de imágenes y orientación.

## Fortalezas para conservar

- Azul eléctrico/profundo, fucsia, blanco y títulos sans serif: identidad reconocible, sin necesidad de rediseñar Inicio o A02.
- Separación entre fichas reales y agrupaciones en los datos, con rutas válidas y sin duplicar Remeras para cada línea.
- Accesos directos ya existentes; deben ganar lectura visual, no desaparecer.
- Consulta general separada del presupuesto por productos.
- Remeras conserva fotos reales, galería seleccionable, asesoramiento, preferencias sujetas a confirmación y revisión antes de guardar.
- Estados de imagen honestos y especificaciones pendientes agrupadas; no se inventan fotos ni disponibilidad.
- Foco visible en los recorridos de teclado probados, etiquetas de campos y ausencia de desbordes en el alcance.

## Tres propuestas aisladas

### A — Refinamiento conservador

Mantiene encabezado, accesos directos, grilla de cinco líneas y contacto. Compacta espaciado, hace explícito cuántas fichas se enlazan y conserva fotos reales donde existen. En Egresados/Bandas usa una superficie tipográfica neutra; no simula fotografías. Conserva los textos actuales de las líneas para comparar estructura, no los da por comercialmente validados.

**Ventaja:** menor cambio de componentes. **Límite:** sigue siendo larga en móvil y mantiene zonas sin imagen; no resuelve la falta de diferenciación comercial.

### B — Indumentaria visual

Cinco accesos a líneas con guías IA de prendas que ya están vinculadas, y acceso posterior a las tres fichas. En móvil las tarjetas se vuelven horizontales; en escritorio las imágenes tienen mayor superficie. Bandas conserva una presentación neutra por no tener fichas asociadas.

**Ventaja:** las prendas aparecen antes. **Límite:** Egresados, Empresarial y Personalizada comparten remera; mostrar fotos diferentes sería inventar asociaciones o exigir nuevas referencias aprobadas. La foto representa una ficha vinculada, no toda la línea. La falta de contenido diferencial no se arregla solo con imágenes.

### C — Navegación simplificada

Presenta las tres fichas como destino principal, con las miniaturas IA de A02.8. Permite filtrar por las cinco líneas usando exactamente `indumentariaGroups.products`; cada línea conserva acceso a su página. Bandas informa que no tiene fichas vinculadas y ofrece Contacto. No agrega Buzos a Indumentaria.

**Ventaja:** quien reconoce una prenda puede abrir su ficha directamente; quien parte de una necesidad puede filtrar y explorar la línea. No duplica productos ni necesita cinco fotografías diferentes para justificar los accesos.

**Límite:** requiere un pequeño componente cliente para filtros y su foco/estado accesible; con solo tres productos, debe conservar una densidad moderada. No es un configurador ni cambia el guardado de F04.

### Comparación razonada

| Criterio | A | B | C |
| --- | --- | --- | --- |
| Claridad | Familiar; conserva dos niveles de decisión | Líneas visibles; remeras repetidas | Producto directo y filtro opcional |
| Calidad visual | Ordena lo actual; dos paneles neutros | Mayor presencia de imagen | Imágenes consistentes con A02, menos repetición |
| Navegación | Mantiene los recorridos actuales | Primero línea; acceso directo más abajo | Acceso directo o filtro por línea |
| Móvil | Más largo | Más visual y compacto | Menos contenido repetido; controles de 44 px |
| Accesibilidad | Enlaces nativos y foco | Enlaces nativos y foco | Enlaces, filtros con aria-pressed, estado y foco conservado |
| Coherencia con A02 | Alta en marca, menor en miniaturas | Alta en dirección de imágenes | Alta en miniaturas y tarjeta completa |
| Reutilización | ProductCard, CatalogIntro, datos de líneas | Datos, CatalogImage y guías IA; variante de tarjeta | Datos existentes, guías IA y patrón de selección de A02 |
| Complejidad estimada | Baja | Media, condicionada a representatividad de imágenes | Media, por filtros accesibles; sin cambios a F04 |

**Recomendación: C, sujeta a tu aprobación.** Prioriza la tarea principal —reconocer una prenda y abrir su ficha— y conserva las líneas como forma alternativa de explorar. B gana en aparición temprana de fotografías, pero no resuelve la repetición de una misma remera entre líneas. A es una opción de menor alcance si se prefiere conservar la estructura actual.

No se integró ni seleccionó una alternativa definitiva en el sitio. La comparación abre A por defecto para partir del refinamiento conservador; recomendar C no cambia producción.

### Medidas de primera imagen

Posición vertical aproximada desde el inicio del documento:

| Vista | 390 px | 1440 px |
| --- | ---: | ---: |
| Página actual | 1.328 px | 727 px |
| A | 1.111 px | 524 px |
| B | 487 px | 414 px |
| C | 655 px | 534 px |

**Límite de comparación:** los prototipos incluyen su propia barra de revisión y no el Header/Footer públicos. Son mediciones reales de cada documento, no una predicción de posiciones finales después de integrar. En A la primera fotografía sigue siendo Deportiva porque Egresados conserva un estado neutro; en B/C se mide la primera ilustración IA. Una posición menor no basta por sí sola para decidir la mejor navegación.

### Capturas

| Vista | Escritorio 1440 | Celular 390 |
| --- | --- | --- |
| General actual | [Ver](capturas/actual-indumentaria-1440.png) | [Ver](capturas/actual-indumentaria-390.png) |
| Remeras actual | [Ver](capturas/actual-remeras-1440.png) | [Ver](capturas/actual-remeras-390.png) |
| A | [Ver](capturas/propuesta-a-1440.png) | [Ver](capturas/propuesta-a-390.png) |
| B | [Ver](capturas/propuesta-b-1440.png) | [Ver](capturas/propuesta-b-390.png) |
| C | [Ver](capturas/propuesta-c-1440.png) | [Ver](capturas/propuesta-c-390.png) |

## Componentes potencialmente afectados, solo después de aprobar

| Archivo/componente | Cambio futuro posible |
| --- | --- |
| `src/app/productos/indumentaria/page.tsx` | Composición y prioridad de acceso a líneas/productos |
| `CatalogIntro` | Variante compacta local; evitar cambiar otras categorías por accidente |
| `ProductCard` y su CSS | Variante de líneas o tarjeta enlazada; revisar sus consumidores antes de cualquier cambio compartido |
| `IndumentariaGroup` | Claridad del alcance y estado de Bandas, preservando todas las rutas |
| `indumentariaGroups.ts` | Confirmar asociaciones y textos; no inferir nuevos vínculos |
| `catalogEntries.ts`, `catalogNavigation.ts` | Validación de descripciones y coherencia de resúmenes; no crear productos |
| `CatalogImage`, `ProductGallery` y mapas de imágenes | Posible presentación ilustrativa explícita, solo con aprobación y sin sustituir fotos reales |
| `ProductDetail` | Orientación y continuidad visual local para fichas generales, sin imponer tres pasos |
| `RemerasProductDetail`, `RemerasGuidedWorkspace`, componentes guiados | Únicamente una revisión posterior de densidad si se aprueba; no alterar V11/F04 ahora |

No se propone modificar `ConsultationProvider`, esquema de persistencia, configuradores de Lonas, Inicio, Header, Footer, catálogo A02, categorías ni slugs para ejecutar la alternativa recomendada.

## Pendientes para Aldana y Karina

1. ¿Qué fichas concretas pertenecen a Egresados, Empresarial, Personalizada y Bandas? ¿Se ofrecen chombas, camperas y buzos como productos separados o como consultas a medida? No crear fichas hasta confirmarlo.
2. ¿Buzos y Hoodies debe permanecer en Merchandising o tener también acceso contextual desde Indumentaria? Separar acceso contextual de cambio de categoría.
3. ¿Qué diferencias reales deben explicar las cuatro líneas con producto frente a una remera personalizada general?
4. Validar confección/estampado propio, producción directa, técnicas, Dry Fit y afirmaciones de rendimiento que aparecen en textos actuales. El repositorio no acredita por sí solo su aprobación comercial.
5. Fotografías representativas de Camperas, Conjuntos, Buzos y de Egresados/Bandas; o autorización para usar guías IA expresamente ilustrativas en esas vistas.
6. Modelos, materiales, talles y medidas, técnicas/ubicaciones, mínimos y condiciones aplicables a cada prenda; no extrapolar las preferencias de Remeras.
7. Respuestas reales a las FAQ de Remeras y demás fichas, y revisión de frases de productos relacionados, por ejemplo «logo bordado» y usos deportivos.

## Validaciones ejecutadas y límites

- **Producción actual, sin editar:** diez rutas × 320/390/768/1024/1440 = **50 vistas**. Todas cargaron; ningún desborde horizontal ni imagen rota entre las fotos existentes. Los placeholders se registraron aparte, no como errores de carga.
- **Rutas:** diez destinos del alcance, todos HTTP 200. Se verificó también la entrada desde A02: tres productos directos y las cinco líneas en el desplegable.
- **Teclado actual:** acceso a Deportiva por Enter con foco visible; radios de modelos de Remeras operables con flechas; miniaturas seleccionables.
- **Remeras:** cambio real de foto, tres pasos, cantidad 20, preferencias y observaciones reflejadas en la revisión. No se pulsó guardar ni se añadieron productos al almacenamiento del perfil aislado.
- **Otras tres fichas:** cantidad 20 y observaciones editables, formulario válido y acciones habilitadas. No se ejecutó el guardado ni el envío.
- **Prototipos:** tres alternativas × los cinco anchos = **15 vistas**. Imágenes cargadas, sin desbordes ni controles de botón menores de 44 px de alto. Se probaron las seis selecciones del filtro C, incluidas Bandas y Todas, contra la asociación real de productos.
- **Prototipos/teclado:** flechas/Home/End en pestañas, estado aria-selected, filtros con aria-pressed y conservación del foco, Tab y foco visible en tarjetas, Enter a ficha real. Diez destinos distintos del prototipo devuelven HTTP 200.
- **Código de documentación:** `node --check` y ESLint dirigido sobre los scripts A03.1. No se repitió la compilación, TypeScript o batería completa de F04 porque no se modifica código de aplicación ni dependencias.
- **Impeccable:** criterios documentados aplicados manualmente de critique, layout, adapt, polish y audit. El ejecutable no estuvo disponible en la sesión; no se afirmaron detector, puntuaciones automáticas o comandos inexistentes.
- **Accesibilidad:** revisión visual de legibilidad, semántica y controles, además de las pruebas de teclado. No se ejecutó un lector de pantalla, un estudio con clientes ni una certificación de contraste WCAG sobre todos los píxeles de los degradados.
- **basePath:** los enlaces actuales conservan Next Link y las rutas existentes. No se alteró configuración. El prototipo tiene base configurable; no se repitió una exportación de producción en esta auditoría documental ni se declara una prueba nueva con basePath.
- **Conservación:** `estado-inicial.json` y `conservacion.json` verifican hashes de `src/`, imágenes existentes y `AGENTS.md`. No se modificaron esos archivos; toda la entrega nueva está en `docs/a03.1/`.

Evidencia: [auditoria.json](auditoria.json), [pruebas-prototipos.json](pruebas-prototipos.json), [interacciones-fichas.json](interacciones-fichas.json), [datos.json](datos.json). Se reutilizó el cliente CDP de la prueba existente, con un solo Chromium aislado y sin ejecutar el circuito comercial completo. Las fotografías diferidas se forzaron a cargar para verificar sus recursos; las posiciones registradas describen composición, no rendimiento en red.

**Detención:** A03.1 queda preparada para comparar y aprobar una alternativa. No se inició A03.2, no se integraron prototipos y no hubo commit, push o deploy.
