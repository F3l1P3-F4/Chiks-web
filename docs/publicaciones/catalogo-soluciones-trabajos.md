# Respaldo del catálogo, Soluciones y Trabajos realizados

## Alcance

- Catálogo principal integrado con mosaico triple, 23 imágenes guía IA y agrupaciones informativas.
- Accesos directos por categoría, compatibilidad de rutas antiguas y documentación SEO.
- Selector de Soluciones por perfil.
- Mosaico interactivo de Trabajos realizados y cinco galerías en preparación.
- Fotografía real de referencia de Obras en Inicio, con procedencia documentada.
- Pruebas, recursos y documentación de las etapas A02.4–A07.2.

Los configuradores, Mi consulta y el circuito comercial existente se conservan. No se incorporan credenciales, archivos de entorno ni compilaciones. AGENTS.md y los materiales históricos ajenos a estas etapas permanecen locales.

## Verificaciones previas

- ESLint de `src` y `scripts`: correcto.
- TypeScript: correcto.
- Compilación estática con `/Chiks-web`: correcta, 53 páginas generadas.
- Postbuild: correcto, 49 nombres de segmentos normalizados.
- SEO exportado: 44 páginas comprobadas, 43 entradas del sitemap, 57 enlaces y 41 recursos; sin títulos o descripciones duplicados.
- Navegación exportada: 23 productos, tres categorías directas y ocho páginas antiguas comprobadas, sin errores del navegador.
- Soluciones: 10 selecciones y 20 destinos comprobados, sin errores.
- Hidratación: 18 casos y 23 enlaces, sin discrepancias ni errores de consola.
- Portafolio: cinco galerías, cinco estados hover, cinco recorridos por teclado y cinco accesos táctiles correctos.
- Sistema de consultas: 15 pruebas de persistencia, configuraciones, conflictos y mensaje único correctas. Pruebas de construcción del mensaje y del enlace de WhatsApp correctas; sin envíos reales.

`npm run lint` completo detecta un error previo en `docs/a02/preview.mjs:19` (`@next/next/no-assign-module-variable`). Ese prototipo no se modificó ni forma parte de la exportación. La aplicación y los scripts actuales pasan ESLint.

## Publicación

La rama de trabajo y respaldo es `desarrollo`. GitHub Pages utiliza el workflow existente y el entorno `github-pages`, que sólo autoriza `master`; la publicación se realiza avanzando esa rama a la misma revisión validada, sin merge ni cambios de configuración.

El enlace público es https://f3l1p3-f4.github.io/Chiks-web/ . El resultado remoto del despliegue debe comprobarse en GitHub Actions y en esa URL; un push por sí solo no confirma la publicación.

## Pendientes existentes

- No hay número comercial de WhatsApp configurado en las variables del repositorio; la recepción real continúa pendiente.
- Las cinco galerías específicas de Trabajos siguen en preparación hasta disponer de fotografías autorizadas. Están marcadas `noindex` y fuera del sitemap.
- Las imágenes IA del catálogo son ilustrativas; no son trabajos reales de Las Chikas Design.
