# Bitácora — Mi árbol de metas

> Memoria del proyecto. Se lee al empezar cada sesión y se actualiza al terminar cada cambio.
> Sin montos, cuotas ni otros datos privados: esos viven solo en los datos.

## Estado actual

- **Versión:** 3 (sapos), en proceso de pasar a Claude Code.
- **Qué funciona:** la página abre en el navegador y dibuja el árbol, pero fuera de Claude no guarda nada (depende de `window.claude`).
- **Pendiente:** Etapa 1 (guardado local en IndexedDB, exportar e importar copia).
- **Siguiente paso:** terminar y probar la Etapa 1, luego esperar el visto bueno de Jhoufran.

## Reglas de esta bitácora

- Arriba va **Estado actual** (versión, qué funciona, qué falta, siguiente paso). Esta parte se reescribe.
- Debajo va el **Historial**, lo más reciente primero. No se borran entradas; si algo cambia, se agrega una nueva.
- Cada entrada lleva: fecha y hora de Perú, qué se pidió, qué se hizo, archivos tocados, decisiones y su motivo, cómo se probó y qué quedó pendiente.
- Se anotan también los errores y lo que no funcionó.
- Solo lo que de verdad pasó. Si algo no se probó, se dice.
- Nunca montos, cuotas ni datos privados.

## Historial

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
