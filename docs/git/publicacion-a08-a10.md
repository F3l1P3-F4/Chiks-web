# Publicación A08–A10

Verificada: 2026-12-21T16:44:59.366Z.

## Respaldo y despliegue

- Commit funcional: `9a8ffd780d34e8cd47c54f0ccdcfa17e59cac223` — feat: optimizar Nosotros, FAQ y Contacto A08-A10.
- Rama de trabajo: `desarrollo`. Respaldo subido a `origin/desarrollo`.
- Publicación: avance directo de `origin/master` desde `11fa521` al commit funcional, sin merge ni reescritura de historial.
- GitHub Actions: [ejecución 50849132185](https://github.com/F3l1P3-F4/Chiks-web/actions/runs/50849132185), build y deploy completados correctamente.
- Se mantuvieron hosting, workflow, basePath `/Chiks-web` y configuración comercial.
- Este informe y las tres evidencias públicas se respaldan después en desarrollo; no cambian la aplicación publicada.

## Enlaces para revisión

- [Nosotros](https://f3l1p3-f4.github.io/Chiks-web/nosotros)
- [Preguntas frecuentes](https://f3l1p3-f4.github.io/Chiks-web/faq)
- [Contacto](https://f3l1p3-f4.github.io/Chiks-web/contacto)

## Comprobaciones

- `npx eslint src scripts`: correcto. No se modificó el aviso previo de ESLint en documentación histórica fuera de este alcance.
- `npx tsc --noEmit`: correcto.
- `npm run build`, con GITHUB_ACTIONS=true y GITHUB_REPOSITORY=F3l1P3-F4/Chiks-web: correcto; 53 páginas estáticas y postbuild con 49 nombres de segmentos normalizados.
- HTML exportado y recursos locales con el prefijo `/Chiks-web`: correctos.
- GitHub Actions: instalación, build, artefacto y despliegue correctos.

| Página pública | Anchos comprobados | Enlaces internos 200 | Consola / excepciones | Resultado |
| --- | --- | --- | --- | --- |
| nosotros | 1440, 390, 320, 768 px | 6 | 0 / 0 | Correcto |
| faq | 1440, 390, 320, 768 px | 2 | 0 / 0 | Correcto |
| contacto | 1440, 390, 320, 768 px | 3 | 0 / 0 | Correcto |

- Sin desbordes horizontales; enlaces de acción, foco visible y contraste comprobados por la prueba dirigida.
- FAQ: cinco anclas informativas y diez desplegables operables con Tab, Enter y Espacio; cinco respuestas pendientes conservadas.
- Contacto: enlace general a `https://wa.me/5491163372060`, en otra pestaña y sin datos personales en la URL. La activación por teclado se interceptó en la prueba; no se enviaron mensajes ni se probó recepción comercial.
- Evidencias públicas: `docs/a08/pruebas-publicas.json`, `docs/a09/pruebas-publicas.json` y `docs/a10/pruebas-publicas.json`.
- Las comprobaciones anteriores de desarrollo, producción local y regresión se conservan en cada carpeta de etapa.

## Alcance preservado

- Únicamente siete archivos de interfaz/datos institucionales, una prueba dirigida y documentación/capturas de A08–A10.
- No se cambiaron Inicio, Header, Footer, Catálogo, fichas, configuradores, Mi consulta ni F04.
- AGENTS.md y todos los archivos locales ajenos (capturas, logs e informes históricos) se conservaron fuera del commit. Su estado de Git se cotejó antes y después de publicar.
- Continúan pendientes de validación los datos comerciales ya señalados en las FAQ y los canales secundarios de Contacto; no se inventaron datos.

## Archivos del commit funcional

- `docs/a08/a08.md`
- `docs/a08/capturas/nosotros-1440.png`
- `docs/a08/capturas/nosotros-390.png`
- `docs/a08/pruebas-desarrollo.json`
- `docs/a08/pruebas-produccion.json`
- `docs/a09/a09.md`
- `docs/a09/capturas/faq-1440.png`
- `docs/a09/capturas/faq-390.png`
- `docs/a09/pruebas-desarrollo.json`
- `docs/a09/pruebas-produccion.json`
- `docs/a10/a10.md`
- `docs/a10/capturas/contacto-1440.png`
- `docs/a10/capturas/contacto-390.png`
- `docs/a10/pruebas-desarrollo.json`
- `docs/a10/pruebas-produccion.json`
- `docs/a10/regresion.json`
- `scripts/test-a08-a10.mjs`
- `src/app/Institutional.module.css`
- `src/app/contacto/Contact.module.css`
- `src/app/contacto/page.tsx`
- `src/app/faq/Faq.module.css`
- `src/app/faq/page.tsx`
- `src/app/nosotros/page.tsx`
- `src/data/faqs.ts`
