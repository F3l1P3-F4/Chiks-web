# G22.4 — Seguridad de dependencias

## Resultado

**Corrección completada:** los tres paquetes de desarrollo señalados por G21 quedaron en versiones corregidas y compatibles. `npm audit` pasó de tres paquetes vulnerables a **cero**; `npm audit --omit=dev` conservó **cero**. Se modificó únicamente `package-lock.json` y se incorporó la documentación y las herramientas de comprobación de esta carpeta. No se modificaron componentes, diseños, navegación, datos comerciales, `package.json`, `AGENTS.md` ni el workflow.

Base de trabajo: rama `desarrollo`, HEAD `05b806f7404fb9a936256aaf100c51f05516ee54`, con todos los cambios locales anteriores preservados. Entorno: Windows, Node **24.13.1**, npm **11.8.0**, lockfile v3. Se consultaron el informe y el plan de G21 y se contrastaron con la auditoría actual, el árbol instalado, los avisos y el registro npm.

## Diagnóstico y versiones

| Paquete | Versión anterior | Versión nueva | Vulnerabilidad | Severidad | Resultado | Riesgo restante |
|---|---|---|---|---|---|---|
| cross-spawn | 7.0.6 | **7.1.1** | Inyección de comandos/argumentos en Windows, incluidos los casos de archivos batch y comandos que no son un nombre de programa simple | Crítica; también dos avisos altos | Tres avisos eliminados de la auditoría | Sin aviso vigente detectado; las herramientas deben seguir separando programa y argumentos |
| semver, rama 6 | 6.3.1 | **6.3.2** | ReDoS al analizar rangos | Moderada | Aviso eliminado | Sin aviso vigente detectado |
| semver, rama 7 | 7.8.5 | **7.8.6** | El mismo ReDoS | Moderada | Aviso eliminado | Sin aviso vigente detectado |
| minimatch, copia de typescript-estree | 11.0.9 | **11.0.10** | Claves de prototipo eluden la ponderación de la caché compartida de matchers | Baja | Aviso eliminado | Sin aviso vigente detectado |

Son **tres nombres de paquetes, cuatro entradas instaladas y cinco avisos distintos**; las dos ramas de semver comparten un aviso. Fuentes de seguridad:

- cross-spawn: [archivos batch](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), [argumentos](https://github.com/advisories/GHSA-m6qr-m48x-3xhh), [forma del comando](https://github.com/advisories/GHSA-w3gc-668g-rf8f). Se eligió 7.1.1 porque 7.1.0 no cubre el último caso.
- semver: [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6), corregido en 6.3.2 y 7.8.6.
- minimatch: [GHSA-3924-r96c-gp9w](https://github.com/advisories/GHSA-3924-r96c-gp9w), afecta 11.0.6–11.0.9; se eligió 11.0.10.

### Dependencias consumidoras y alcance

Todos los nodos actualizados son **transitivos de desarrollo**, marcados `dev: true`:

- `eslint@9.39.5 → cross-spawn`; su rango `^7.0.6` admite 7.1.1.
- Las herramientas de ESLint de importaciones, React y Babel consumen la rama 6 de semver. `eslint-import-resolver-typescript → is-bun-module` consume la copia 7.8.5 actualizada. Las otras copias de semver 7.8.6 ya seguras permanecen intactas, incluida la utilizada por **Sharp 0.35.5** en el árbol de producción.
- `eslint-config-next → typescript-eslint@8.73.0 → typescript-estree → minimatch@11`. La copia raíz 3.1.5 no estaba afectada y no cambió.

La explotación de cross-spawn requiere condiciones de ejecución de procesos en Windows y argumentos no confiables; semver y minimatch afectan el procesamiento de entradas por herramientas. No se confirmó una vía desde visitantes del sitio estático hasta esas operaciones. La ausencia de servidor Node en GitHub Pages reduce la exposición del despliegue, pero no elimina el riesgo del entorno de desarrollo o compilación: por eso se actualizaron las dependencias, sin ensayar explotación.

Los requisitos publicados son compatibles con Node 24: cross-spawn >=8; semver 7 >=10; minimatch 20 o >=22. Evidencias: [registro cross-spawn](registro-cross-spawn.json), [semver 6](registro-semver-6.json), [semver 7](registro-semver-7.json), [minimatch](registro-minimatch.json), [árbol inicial](arbol-antes.json).

## Cambio mínimo aplicado

La primera resolución, realizada en una copia temporal de los manifiestos, actualizaba también dos dependencias no afectadas de minimatch. Se descartó: [plan inicial](plan-lock.json).

Se seleccionaron las primeras versiones estables corregidas de las ramas existentes en esa copia temporal. Las restricciones temporales de selección se retiraron antes de volver a resolver y comprobar el lock con el `package.json` original. **No se incorporaron overrides ni dependencias nuevas al proyecto.** El [plan aplicado](plan-minimo.json) cambia solamente `version`, `resolved` e `integrity` en cuatro entradas del lock, 12 líneas sustituidas. No cambia la cantidad ni las rutas de paquetes.

`package.json` conserva exactamente sus bytes iniciales. Permanecen Next.js **16.4.5**, React/React DOM **19.2.8**, ESLint **9.39.5**, TypeScript y Tailwind en sus versiones previas. No se utilizó `npm audit fix --force` ni se realizó una migración mayor.

## Verificaciones ejecutadas

| Comprobación | Resultado / evidencia |
|---|---|
| Auditoría completa inicial | 3 paquetes vulnerables: 1 crítico, 1 moderado y 1 bajo; [JSON](audit-antes.json) |
| Auditoría de producción inicial | 0; [JSON](audit-produccion-antes.json) |
| Instalación reproducible | `npm ci --no-audit --no-fund`, scripts de instalación habilitados, salida 0; [registro](npm-ci.txt) |
| Auditoría completa posterior | `npm audit --json`, salida 0, **0 vulnerabilidades**; [JSON](audit-despues.json) |
| Auditoría de producción posterior | `npm audit --omit=dev --json`, salida 0, **0 vulnerabilidades**; [JSON](audit-produccion-despues.json) |
| Integridad del árbol | `npm ls --all --json`, salida 0, sin dependencias inválidas o faltantes; [árbol](arbol-despues.json) |
| ESLint de aplicación | `eslint src`, correcto, sin mensajes; [salida](eslint.txt) |
| TypeScript | `tsc --noEmit`, salida 0; [salida](typescript.txt) |
| Producción estática y postbuild | `npm run build` con `GITHUB_ACTIONS=true`, `GITHUB_REPOSITORY=F3l1P3-F4/Chiks-web`; compilación/exportación correctas y 49 nombres de segmentos normalizados; [registro](compilacion.txt) |
| Modelo F04 y persistencia | Las 15 regresiones existentes pasaron: consultas antiguas, múltiples configuraciones, edición, eliminación, bloqueo del almacenamiento, sincronización/conflictos y datos excluidos de persistencia; [resultados](regresion-f04.txt) |
| Mensaje de consulta | Prueba existente correcta: contenido, opcionales, Unicode, validaciones, destinatario y alternativa extensa; [salida](regresion-mensaje.txt) |
| Navegador real sobre la exportación | Inicio, Catálogo, Remeras y Mi consulta a **390 y 1440 px**; sin desbordes, imágenes visibles rotas, errores JS/consola ni HTTP fallidos; [reporte](navegador.json) |
| Catálogo con basePath | Tres categorías y **23 destinos únicos con HTTP 200**, enlaces bajo `/Chiks-web` |
| Recorrido comercial en navegador | Taza 30 + Remeras 20 con DTF, color y observaciones; guardado, recarga y edición a 25 sin duplicar ni perder la taza; datos temporales conservados; eliminación y estado vacío correctos |
| WhatsApp | Mensaje preparado con ambos productos, cantidades, personalización, observaciones y nombre; destinatario **5491163372060**. **Cero aperturas/solicitudes externas y ningún envío real** |
| Sitemap y metadatos | Sitemap exportado con **43 URLs** bajo el prefijo esperado, sin localhost ni Mi consulta. Canónicas presentes en las cuatro pantallas; Mi consulta conserva `noindex, follow` |
| Preservación | Comparación SHA-256 de los **1.206 archivos preexistentes**: sólo cambió el lock; rama y HEAD intactos. [Comprobación](preservacion.json) |

Las pruebas de sincronización, conflictos y almacenamiento bloqueado de esta etapa son regresiones del modelo/store; no se repitió una auditoría visual completa ni toda la matriz de varias pestañas en navegador. Las comprobaciones funcionales se ejecutaron sin movimiento para hacerlas deterministas; no constituyen una evaluación nueva de animaciones o de rendimiento.

Herramientas dirigidas: [smoke de navegador](herramientas/smoke.mjs) y [adaptador de la prueba F04 existente](herramientas/browser.mjs). Para repetirlo, servir `out` con `node docs/g21/herramientas/serve-export.mjs`, abrir Chrome con un perfil temporal y depuración CDP y ejecutar el smoke con `F04_CDP_URL` apuntando a ese puerto. El servidor sirve `/Chiks-web` en el puerto 3111. Los datos sintéticos se guardan únicamente en ese perfil aislado.

## GitHub Pages y riesgo residual

El workflow existente conserva **Node 24**, instalación mediante `npm ci`, compilación Next y carga de `out`. `next.config.ts` conserva `output: 'export'`, `images.unoptimized` y el prefijo calculado `/Chiks-web`. No se alteró el workflow, hosting, dominio ni WhatsApp. La compatibilidad se comprobó mediante revisión de configuración y exportación local con el prefijo de GitHub; **no se ejecutó Actions, una compilación Linux ni un despliegue**.

La reinstalación advirtió que **ESLint 9.39.5 está fuera de soporte**. La [política oficial de soporte](https://eslint.org/version-support/) indica fin de soporte de la rama 9 desde el 6 de agosto de 2026. No es una vulnerabilidad pendiente informada por la auditoría posterior, pero sí una deuda de mantenimiento. Migrar a ESLint 10 requiere una tarea separada de compatibilidad con la configuración de Next, de acuerdo con la restricción de no aplicar automáticamente actualizaciones mayores potencialmente disruptivas. Hasta entonces, conservar el lint ejecutado, no procesar entradas no confiables con herramientas locales y repetir las auditorías al actualizar o publicar; esto no sustituye una futura migración.

Una auditoría sin avisos es evidencia del estado consultado, no una garantía frente a vulnerabilidades futuras. No se validó recepción comercial de WhatsApp en esta etapa.

Se cerró el navegador aislado y se restauró el servidor de desarrollo en `http://localhost:3000`. Se preservaron los cambios anteriores de G22 y Mi consulta. **Sin commit, push ni deploy; no se inició G22.5.**
