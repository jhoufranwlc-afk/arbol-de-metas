# Bitácora — Mi árbol de metas

> Memoria del proyecto. Se lee al empezar cada sesión y se actualiza al terminar cada cambio.
> Sin montos, cuotas ni otros datos privados: esos viven solo en los datos.

## Estado actual

- **Versión:** 6 (Etapa 4 construida: corona del sapo principal, gastos fijos, cuota liberada, racha y celebración).
- **Qué funciona:** app instalable sin internet, sincronización cifrada Mac–iPhone por Cloudflare, y las cuatro mejoras de la Etapa 4. 27 pruebas con `node --test`.
- **Pendiente:** publicar (push a GitHub) con aprobación de Jhoufran y que pruebe la Etapa 4 con sus datos; instalar la app desde Safari en el iPhone.
- **Siguiente paso:** visto bueno de la Etapa 4.

## Reglas de esta bitácora

- Arriba va **Estado actual** (versión, qué funciona, qué falta, siguiente paso). Esta parte se reescribe.
- Debajo va el **Historial**, lo más reciente primero. No se borran entradas; si algo cambia, se agrega una nueva.
- Cada entrada lleva: fecha y hora de Perú, qué se pidió, qué se hizo, archivos tocados, decisiones y su motivo, cómo se probó y qué quedó pendiente.
- Se anotan también los errores y lo que no funcionó.
- Solo lo que de verdad pasó. Si algo no se probó, se dice.
- Nunca montos, cuotas ni datos privados.

## Historial

### 2026-12-16 (Perú) — Etapa 4: las cuatro mejoras

- **Pedido:** Jhoufran pidió hacer los cuatro pasos seguidos, avisando al terminar cada uno. Eligió gastos fijos (no del día a día), racha por semanas, y aprobó dos datos nuevos.
- **Datos nuevos (aprobados):** gastos fijos como `clase: 'gasto'` con `monto`, dentro de `metas`; y `destino` en una deuda (id de la meta que recibe su cuota). Lo ya guardado sigue abriendo; `validar` acepta ambos.
- **1. Corona del sapo principal:** tasa anual de cada deuda a partir de lo prestado, la cuota y las cuotas (`teaDeuda`). Corona dorada solo con dos o más deudas vivas y todas con datos completos; si falta algo, el detalle dice qué completar.
- **2. Gastos fijos:** dato «gastos fijos al mes» arriba; al tocarlo, lista para agregar, editar y quitar, con total y lo que sale sumando cuotas.
- **3. Cuota liberada:** al registrar el último pago, la cuota pasa a la meta en soles con la fecha más cercana; se cambia en el detalle de la deuda pagada. La meta dice cuánto recibe y cuándo llega solo con eso; el aporte se sugiere con ese monto.
- **4. Racha y celebración:** semanas seguidas con algún registro (y la mejor racha). Celebración con hojas y chispas al 25/50/75/100 %, al pagar una deuda y a las 4, 8, 12, 26 y 52 semanas. Con «reducir movimiento», solo el mensaje.
- **Arreglo:** una prueba de sincronización fallaba a veces porque buscaba «m1» dentro del texto cifrado; ahora busca textos que no pueden salir por casualidad.
- **Error encontrado y corregido:** el botón de gastos tenía id `gastos`, igual que la lista; se renombró a `bGastos`.
- **Probado:** 27 pruebas; en el navegador con datos inventados, en computadora y a 390 px (corona, gastos, cuota liberada, celebración). No probado: Safari/iPhone y con sus datos reales.

### 2026-12-16 17:20 (Perú) — Etapa 3 aprobada

- **Probado por Jhoufran:** activó la sincronización en la Mac y en el iPhone; una meta creada en un aparato apareció en el otro. Dijo: "se sincroniza correctamente".
- **Pendiente:** Etapa 4 (orden a elegir).

### 2026-12-16 (Perú) — Página publicada abre en Mac y iPhone

- **Probado por Jhoufran:** entró con Access y la página abre bien en la Mac y en el iPhone (vacía, sin datos todavía).
- **Pendiente:** importar datos en la Mac, activar la sincronización y probarla en la app instalada del iPhone.

### 2026-12-16 16:50 (Perú) — Vuelta a Cloudflare y configuración terminada

- **Pedido:** tras entender que GitHub Pages no puede guardar datos, Jhoufran eligió seguir con Cloudflare para sincronizar.
- **Hecho (desde su Chrome):** conexión `DB` a la base D1; Access protege la dirección principal y las de prueba, solo su correo, con código al correo y sesión de 1 mes (equipo de Zero Trust `arbol-de-metas-pages`); variables `EQUIPO`, `AUD` y `CORREO`; publicación repetida con éxito (el servidor compiló).
- **Gratis:** solo se usó lo gratuito (Pages, D1 y Zero Trust Free con un usuario). En el plan gratis de Pages y D1, si se pasa el límite diario, deja de responder hasta el día siguiente; no cobra.
- **Probado:** sin sesión, la página y `/api/` redirigen al inicio de sesión de Access, también con un pase falso. Falta que Jhoufran entre y sincronice.

### 2026-12-16 (Perú) — Cambio a GitHub Pages público

- **Decisión de Jhoufran:** detuvo la publicación en Cloudflare. La página es simple y de organización personal, así que la hizo pública en GitHub con GitHub Pages (como loch cuotas). Los proyectos con fines de lucro siguen privados.
- **Comprobado:** el repositorio es público y GitHub Pages responde. No hay datos, copias, fotos ni montos en los archivos; el correo de autor sí aparece en los commits.
- **Consecuencia:** GitHub Pages solo sirve archivos; no puede guardar datos. La página funciona y guarda en cada aparato, pero la sincronización Mac–iPhone no funciona ahí. Para pasar datos: Exportar copia e Importar copia.
- **Quedó en Cloudflare:** proyecto Pages `arbol-de-metas` (protegido con Access, solo su correo), base D1 vacía y Zero Trust con plan gratis.

### 2026-12-15 06:48 (Perú) — Proyecto de Cloudflare Pages creado

- **Pedido:** Jhoufran no encontraba dónde conectar el repositorio en Pages y pidió que Claude manejara su navegador.
- **Hecho:** desde su Chrome, en Trabajadores y páginas → Crear → Pages → Importar repositorio de Git: se eligió `arbol-de-metas`, rama `main`, comando `sh armar-sitio.sh`, salida `sitio`. Primera publicación correcta en `arbol-de-metas.pages.dev`.
- **Nota:** sin Access todavía la página se puede abrir, pero solo trae el código, nada de datos; el servidor rechaza todo mientras falten `EQUIPO`, `AUD` y `CORREO`.
- **Pendiente:** conexión `DB`, Access, variables y volver a publicar.

### 2026-12-15 01:44 (Perú) — Repositorio privado en GitHub

- **Pedido:** Jhoufran aprobó crear el repositorio privado y subir el código.
- **Hecho:** repositorio privado `arbol-de-metas` en su cuenta de GitHub, rama `main` subida. Comprobado: es privado y no tiene datos, copias, fotos ni notas privadas (32 archivos).
- **Pendiente:** pasos de Cloudflare de `publicar.md` y prueba en el iPhone.

### 2026-12-15 01:18 (Perú) — Etapa 3: app instalable y sincronización cifrada

- **Pedido:** Jhoufran eligió Cloudflare con sincronización, publicar desde un repositorio privado de GitHub, y aprobó agregar la lista de cambios en el navegador.
- **Hecho:**
  - Ejemplos del código y las pruebas que coincidían con datos reales se cambiaron por otros.
  - App instalable: `manifest.webmanifest`, íconos propios (`iconos/`), `sw.js` (abre sin internet; en localhost pide primero a la red).
  - IndexedDB versión 2: se agregan `cambios` y `ajustes`; metas, registros y fotos no cambian de forma. Probado: una base versión 1 con datos inventados abre igual.
  - `js/sincronia.js`: frase → llaves (PBKDF2 600,000 vueltas), cifrado AES-GCM, nombres en el servidor con HMAC; gana el cambio más reciente; las fotos viajan cifradas.
  - Botón «Sincronizar» con diálogo: activar (la primera vez pide repetir la frase), sincronizar ahora, entrar de nuevo, dejar de sincronizar. Se sincroniza al abrir, tras cada cambio (2.5 s), al volver el internet y al volver a la app.
  - `functions/api/[[ruta]].js`: servidor para Cloudflare Pages + D1; revisa firma, equipo, aplicación, fecha y correo del pase de Access; si falta configuración no deja pasar.
  - `armar-sitio.sh` (publica solo la página y pone la versión del caché) y `publicar.md` (pasos para Jhoufran).
- **Archivos:** `index.html`, `js/datos.js`, `js/interfaz.js`, `js/sincronia.js`, `sw.js`, `manifest.webmanifest`, `iconos/`, `functions/api/[[ruta]].js`, `armar-sitio.sh`, `publicar.md`, `pruebas/sincronia.test.js`, `pruebas/sitio.test.js`, `CLAUDE.md`, `.gitignore`.
- **Probado:** 21 pruebas (cifrado, servidor con base SQLite que imita a D1 y pases de Access falsos, dos aparatos inventados). En el navegador del panel, con un servidor falso dentro de la página: activar, frase equivocada, dos orígenes como dos aparatos, un aporte que viaja de uno a otro, abrir sin servidor (modo sin internet), 390 px y computadora.
- **No probado:** Cloudflare real (Pages, D1, Access), Safari, iPhone, instalar en la pantalla de inicio, y que el ícono y la sesión de Access funcionen dentro de la app instalada.
- **Pendiente:** repositorio privado en GitHub (pedir aprobación), pasos de Cloudflare y prueba en el iPhone.

### 2026-12-15 00:59 (Perú) — Etapa 2 aprobada y opciones para la Etapa 3

- **Pedido:** Jhoufran probó la Etapa 2 con su servidor local («funciona») y se pasa a la Etapa 3.
- **Hecho:** se buscaron las condiciones actuales y se le presentaron las opciones para publicar la app y compartir datos entre Mac e iPhone, con costo y privacidad. No se construyó nada.
- **Archivos:** `bitácora.md`.
- **Datos comprobados en la web:** GitHub Pages gratis solo con el repositorio público; Cloudflare Access gratis hasta 50 usuarios; Supabase gratis pausa los proyectos tras una semana sin uso; en el iPhone, una app web agregada a la pantalla de inicio tiene su propio almacenamiento, separado de Safari, y no se le aplica el borrado por 7 días sin uso de Safari (según WebKit; conviene confirmarlo en un iPhone real).
- **Pendiente:** la elección de Jhoufran.

### 2026-12-15 00:57 (Perú) — Etapa 2: orden del código y pruebas

- **Pedido:** Jhoufran aprobó el rediseño y pidió seguir con la Etapa 2.
- **Hecho:**
  - `index.html` queda solo con el HTML. Los tres bloques de estilos pasan a `css/estilos.css`, en el mismo orden.
  - El código se reparte en `js/calculos.js`, `js/dibujos.js`, `js/datos.js`, `js/escena.js` y `js/interfaz.js`, cargados en ese orden. Los bloques se movieron enteros con un script, sin reescribirlos.
  - Los cálculos de la sección 4 del PROMPT pasan a funciones que reciben los datos por parámetro (`sumaDe`, `avanceMeta`, `pagadoDeuda`, `totalDeuda`, `cuotasHechas`, `avanceDeuda`, `filaAnio`, `ritmoMeta`, `estadoDeuda`, `monto`…). Los nombres de siempre (`suma`, `pct`, `pagado`, `ritmo`, `estado`…) siguen en `datos.js` y las llaman.
  - `pruebas/calculos.test.js`: 12 pruebas con datos inventados y fecha fija.
  - `pruebas/todo-en-uno.py`: arma `.prueba/todo-en-uno.html` para revisar en el panel de Claude, que no carga archivos por ruta.
- **Archivos:** `index.html`, `css/estilos.css`, `js/*.js`, `pruebas/*`, `.gitignore` (agrega `.prueba/`), `CLAUDE.md`, `bitácora.md`.
- **Decisiones:**
  - Scripts clásicos (`<script src>`) y no módulos: los módulos no abren desde `file://` y obligarían a usar siempre servidor. Comparten nombres globales, por eso el orden de carga importa y el arranque va al final.
  - Pruebas con `node --test`, que viene con Node: no se instaló nada.
  - No se corrigieron cosas raras que ya existían, para no cambiar el comportamiento (ver pendientes).
- **Probado:**
  - Comparación antes y después, el mismo día y con los mismos datos inventados: el SVG de las cuatro capas es idéntico en 1280 px y en 375 px, y los textos de la vista ampliada de las 13 metas y deudas son idénticos.
  - En la copia todo-en-uno: regar y deshacer, marcar y desmarcar un día, Escape, abrir un fruto con Enter, crear meta, editar deuda, pagar, eliminar y deshacer, exportar, importar y agregar una foto (3000 px → 1600 px).
  - `node --test`: 12 de 12. Se rompió a propósito la fórmula de lo pagado en una copia y fallaron 3 pruebas, así que sí detectan errores.
  - Al comparar, la primera medición de los textos salió distinta: era el historial oculto que quedaba de la meta anterior. Se repitió contando solo lo visible y coincidió.
- **No probado:** `index.html` cargando los archivos reales con el servidor local (el panel no lo permite y levantar el servidor fue bloqueado antes). Safari e iPhone.
- **Pendiente (ya existía, no se cambió):** una meta por días con fecha muy cercana puede pedir más de 7 días por semana (por ejemplo, 56); y se lee «1 días por semana» en singular.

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
