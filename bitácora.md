# Bitácora — Mi árbol de metas

> Memoria del proyecto. Se lee al empezar cada sesión y se actualiza al terminar cada cambio.
> Sin montos, cuotas ni otros datos privados: esos viven solo en los datos.

## Estado actual

- **Versión:** 4 (rediseño oscuro con vetas de luz).
- **Qué funciona:** guardado en IndexedDB y copias (Etapa 1, probada por Jhoufran en su Mac). Escena nueva de alto contraste con luz que sube de las raíces a los frutos, figura meditando mejorada y sapos en tonos naturales. Fotos de referencia listas en `fotos/`.
- **Pendiente:** que Jhoufran vea el rediseño y agregue las fotos de referencia con «Agregar foto». Etapa 2 (orden del código) sin empezar.
- **Siguiente paso:** visto bueno del rediseño y luego la Etapa 2.

## Reglas de esta bitácora

- Arriba va **Estado actual** (versión, qué funciona, qué falta, siguiente paso). Esta parte se reescribe.
- Debajo va el **Historial**, lo más reciente primero. No se borran entradas; si algo cambia, se agrega una nueva.
- Cada entrada lleva: fecha y hora de Perú, qué se pidió, qué se hizo, archivos tocados, decisiones y su motivo, cómo se probó y qué quedó pendiente.
- Se anotan también los errores y lo que no funcionó.
- Solo lo que de verdad pasó. Si algo no se probó, se dice.
- Nunca montos, cuotas ni datos privados.

## Historial

### 2026-12-14 23:55 (Perú) — Rediseño "árbol de la vida" y fotos de referencia

- **Pedido:** Jhoufran confirmó que la Etapa 1 funciona. Pidió un diseño menos infantil, con impacto y contraste, inspirado en el brillo verde que sube desde las raíces por el tronco hasta las ramas (sin copiar el árbol de Loki). Su figura meditando le gusta; mejorarla sin cambiar la postura. Buscar en internet imágenes de referencia para sus metas y deudas.
- **Hecho:**
  - Escena en cuatro capas: `#fondo` (cielo, copa, tronco y raíces, estático), `#luz` (pulsos de luz y esporas animados), `#arbol` (frutos, sapos, raíces y línea de tiempo) y `#tiros` (guisantes).
  - Paleta nueva: cielo casi negro que se aclara hasta el amanecer, estrellas, sol con halo, copa en verdes oscuros con hojas que brillan, corteza oscura con borde iluminado y tierra rojiza oscura.
  - Vetas de luz: cada raíz tiene una veta que sube por el tronco y sigue la rama hasta su fruto, más cuatro vetas sueltas en el tronco. Brillo fijo en el fondo y pulsos animados en `#luz`. La savia al regar recorre la misma veta.
  - Figura meditando: misma postura, con aura, sombras en la ropa, orejas, cejas, sonrisa leve, luz en las manos y borde de luz.
  - Frutos con halo que crece con el avance; etiquetas oscuras con borde de color; raíces con halo; sapos en colores más naturales.
  - 12 fotos de referencia en `fotos/` (fuera de Git), con fuentes y licencias en `fotos/FUENTES.md`.
- **Archivos:** `index.html`, `CLAUDE.md` (reglas de diseño), `bitácora.md`, `fotos/` (no entra a Git).
- **Decisiones:**
  - Las animaciones van en una capa aparte y sin filtros de desenfoque, para que el celular no tenga que redibujar todo el árbol. El desenfoque solo está en el fondo fijo.
  - Con "reducir movimiento" no hay pulsos ni esporas; queda el brillo fijo.
  - Fotos: Wikimedia Commons (licencia libre) siempre que se pudo. La TAILG N10L no está en Commons ni en la web global de TAILG; se tomaron fotos de la web de TAILG Perú, solo para uso personal.
  - No se buscaron fotos para "Casa de mi mamá", "Mi casa", el terreno ni el préstamo: una foto genérica no los representa. Mejor fotos propias.
  - Las fotos no se cargaron solas en la página: los datos reales están en el navegador de Jhoufran y no se tocan desde aquí. Se agregan con «Agregar foto» en cada meta.
- **Probado (panel del navegador, datos inventados, sin IndexedDB):** vista en 1280 px y en 375 px; los pulsos corren y se pausan al abrir un fruto y se reanudan al cerrarlo; al regar, la savia sube y el total se actualiza; agregar una foto de 3000×2000 la guarda en 1600×1067 y se ve en el detalle. Las fuentes de Google no cargan en el panel.
- **No probado:** Safari ni iPhone real; rendimiento en un celular de verdad; el modo "reducir movimiento" solo se revisó en el código, no en pantalla.
- **Pendiente:** visto bueno de Jhoufran.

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
