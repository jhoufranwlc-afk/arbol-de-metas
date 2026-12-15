# Bitácora — Mi árbol de metas

> Memoria del proyecto. Se lee al empezar cada sesión y se actualiza al terminar cada cambio.
> Sin montos, cuotas ni otros datos privados: esos viven solo en los datos.

## Estado actual

- **Versión:** 3.1 (Etapa 1 escrita, falta la prueba de guardado real).
- **Qué funciona:** guardado en IndexedDB (datos y fotos reducidas), "Exportar copia" e "Importar copia" con validación y confirmación. Probado sin IndexedDB (modo en memoria): importar, validar, cancelar, exportar, reimportar y foto en el detalle.
- **Pendiente:** probar que los datos sobreviven al cerrar el navegador, sirviendo la página en `http://localhost:8000`. No se pudo hacer todavía.
- **Siguiente paso:** esa prueba con Jhoufran y su visto bueno para pasar a la Etapa 2.

## Reglas de esta bitácora

- Arriba va **Estado actual** (versión, qué funciona, qué falta, siguiente paso). Esta parte se reescribe.
- Debajo va el **Historial**, lo más reciente primero. No se borran entradas; si algo cambia, se agrega una nueva.
- Cada entrada lleva: fecha y hora de Perú, qué se pidió, qué se hizo, archivos tocados, decisiones y su motivo, cómo se probó y qué quedó pendiente.
- Se anotan también los errores y lo que no funcionó.
- Solo lo que de verdad pasó. Si algo no se probó, se dice.
- Nunca montos, cuotas ni datos privados.

## Historial

### 2026-12-14 23:55 (Perú) — Etapa 1: guardado local y copias

- **Pedido:** Etapa 1 del PROMPT: dejar de depender de `window.claude`, guardar en la Mac, exportar e importar copia.
- **Hecho:**
  - `guardar()` y `borrar()` escriben en IndexedDB (base `arbol-de-metas`, colecciones `metas`, `registros`, `fotos`) y siguen siendo la única vía de escritura. Si IndexedDB no abre, la página trabaja en memoria y lo avisa.
  - Fotos: se reducen a 1600 px por lado (JPEG) antes de guardarse; se muestran desde el propio navegador. Una foto que no está guardada muestra un aviso en lugar de una imagen rota.
  - Botones "Exportar copia" (descarga `copia-arbol-AAAA-MM-DD.json` con fotos en base64, solo las que usa alguna meta) e "Importar copia" (valida todo antes de tocar nada; si ya hay datos, muestra un diálogo con lo que trae y lo que se va a reemplazar).
  - Se pide al navegador guardado persistente (`navigator.storage.persist`).
- **Archivos:** `index.html`, `.claude/launch.json` (servidor local en el puerto 8000), `bitácora.md`.
- **Decisiones:**
  - La importación borra y vuelve a escribir con `borrar()` y `guardar()` para respetar la regla de una sola vía de escritura. Como no es una sola transacción, si falla a mitad, la página vuelve a escribir lo que había antes.
  - El formato de la copia es el mismo de `datos-iniciales.json` (`version`, `exportado`, `metas`, `registros`) más `fotos`, opcional. No cambia la estructura de los datos.
  - Las fotos quitadas quedan guardadas (para que "Deshacer" funcione) pero no salen en las copias.
- **Probado (panel del navegador, sin IndexedDB porque abre la página como `data:`):** aviso de "no deja guardar"; rechazo de archivo que no es JSON, sin versión, con registro de una meta inexistente y con cuota en texto; importación con 2 metas, 2 deudas, 2 registros y 1 foto; diálogo de reemplazo y cancelar; exportar y reimportar dan metas y registros idénticos; foto visible en el detalle; vista en computadora y en 375 px. Las fuentes de Google no cargaron en el panel (sin internet).
- **No probado:** que los datos sigan tras cerrar y abrir el navegador; subir una foto real y su reducción; Safari. Se intentó levantar el servidor local y la herramienta lo bloqueó por permisos.
- **Pendiente:** la prueba de persistencia y el visto bueno.

### 2026-12-14 23:40 (Perú) — Inicio en Claude Code

- **Pedido:** leer `PROMPT.md` y cumplir la sección 3.
- **Hecho:** se leyeron los tres archivos; se inicializó Git (rama `main`) con `.gitignore` antes del primer commit; el primer commit guarda `index.html` sin cambios; se crearon esta bitácora y `CLAUDE.md`.
- **Archivos:** `.gitignore`, `bitácora.md`, `CLAUDE.md`.
- **Decisiones:**
  - `.gitignore` excluye `datos-iniciales.json`, `PROMPT.md`, `copia-arbol-*.json`, `copias/`, `fotos/` y `.DS_Store`. Las copias que exporte la página se llamarán `copia-arbol-AAAA-MM-DD.json` para que queden fuera de Git.
  - Autor de los commits configurado solo en este repositorio (no global), porque la Mac no tenía uno.
- **Probado:** `git check-ignore` confirma que los datos privados y `PROMPT.md` quedan fuera.
- **Pendiente:** Etapa 1.

### 2026-12-14 — Antes de Claude Code (chat con Claude)

1. **Idea inicial.** Organizar proyectos, gastos y metas de forma visual. Inspiración: el árbol de la serie Loki y las frutas de One Piece.
2. **Versión 1.** Diseño propio, porque esos personajes y diseños tienen dueño: una lupuna amazónica y frutos con escamas inspirados en el aguaje. Siete metas: moto eléctrica, carro híbrido, estado físico, inglés, japonés, chino y matemáticas. Raíces para registrar, vista ampliada, calendario de días, historial, crear, editar, eliminar y deshacer.
   - Corrección: el carro de la meta es el BYD Song Pro DM-i, híbrido enchufable. El BYD Seal es eléctrico puro.
3. **Versión 2.** Línea de tiempo de 1 a 5 años; metas "Casa de mi mamá" y "Mi casa" (en ese orden); tres deudas (nombres solo en los datos). Las deudas eran ramas secas que reverdecían con cada pago.
   - El reparto de metas por año fue propuesta de Claude y puede cambiar.
4. **Versión 3.** Las ramas secas se reemplazan por sapos que escupen guisantes (idea de Jhoufran). Sapos de diseño propio, no personajes de Plantas vs Zombies.
5. **Paso a Claude Code.** El proyecto pasa a su propia carpeta en la Mac.
