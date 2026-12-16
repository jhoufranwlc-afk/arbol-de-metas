# Mi árbol de metas

Página personal (HTML, CSS y JS puros) que muestra metas, ahorros y deudas como una lupuna amazónica. Habla en español, directo, paso a paso.

**Al empezar cada sesión, lee `bitácora.md`. Al terminar cada cambio, actualízala** (reglas dentro del mismo archivo).

## Abrir y probar

- Servir la carpeta en local: `python3 -m http.server 8000` y abrir `http://localhost:8000` (IndexedDB necesita un origen estable; no usar `file://`).
- Probar siempre en tamaño computadora y en celular (390 px) antes de decir que algo está listo. Si algo no se probó, decirlo.
- Datos reales: se cargan con "Importar copia" usando `datos-iniciales.json`. Nunca escribirlos dentro del código. Para pruebas, datos inventados.
- Pruebas de cálculos: `node --test` (usa el probador que trae Node; nada que instalar).
- El panel de Claude abre los archivos como texto incrustado y no carga `css/` ni `js/`. Para revisar ahí: `python3 pruebas/todo-en-uno.py` y abrir `.prueba/todo-en-uno.html` (fuera de Git).

## Estructura

- `index.html`: solo el HTML. Carga `css/estilos.css` y los scripts en este orden (son scripts clásicos que comparten nombres globales; el orden importa):
  1. `js/calculos.js`: formatos y cálculos puros (reciben los datos por parámetro). Lo prueba `pruebas/calculos.test.js`.
  2. `js/sincronia.js`: cifrado (frase → llaves con PBKDF2, AES-GCM) y el ciclo de sincronización, sin página ni IndexedDB. Lo prueba `pruebas/sincronia.test.js`.
  3. `js/dibujos.js`: ilustraciones SVG (ARTE, hojas, sapos, figura meditando).
  4. `js/datos.js`: estado en memoria, IndexedDB (versión 2: `metas`, `registros`, `fotos`, más `cambios` y `ajustes`), `guardar()`/`borrar()` (también anotan cada cambio para sincronizar), validar e importar copias.
  5. `js/escena.js`: `dibujar()` en capas y animaciones de aporte y pago.
  6. `js/interfaz.js`: botones, diálogos, vista ampliada, sincronizar y el arranque (va al final a propósito).

- App instalable: `manifest.webmanifest`, `iconos/` (dibujo en `iconos/icono.svg`) y `sw.js` (modo sin internet). La lista `ARCHIVOS` de `sw.js` debe incluir todo archivo nuevo de la página (lo revisa `pruebas/sitio.test.js`). La versión del caché la pone sola `armar-sitio.sh` al publicar.
- Publicación: Cloudflare Pages desde GitHub privado. `armar-sitio.sh` copia solo la página a `sitio/`. `functions/api/[[ruta]].js` es el servidor de sincronización (D1 `DB`, revisa el pase de Access con `EQUIPO`, `AUD` y `CORREO`). Pasos en `publicar.md`.

## Etapas (una a la vez; al terminar, mostrar cómo probar y esperar visto bueno)

1. Que funcione y guarde en la Mac: IndexedDB para datos y fotos (fotos reducidas), exportar/importar copia JSON con fotos, validar y confirmar antes de reemplazar. `guardar()` y `borrar()` siguen siendo la única vía de escritura.
2. Orden del código: separar estilos, dibujos, datos, escena e interfaz sin cambiar aspecto ni comportamiento. Sin frameworks (pedir permiso antes de instalar herramientas). Pruebas sencillas de los cálculos.
3. iPhone: app web instalable que abra sin internet. Antes de construir, explicar opciones de publicación y sincronización Mac–iPhone (costo y privacidad) y dejar que Jhoufran elija.
4. Mejoras en el orden que decida Jhoufran: corona de "sapo principal" (mayor interés, solo con datos completos), gastos mensuales, pasar cuota de deuda terminada a la siguiente meta, racha y celebración.

## Cálculos que no deben cambiar

- Avance de meta = suma de registros / `total`. Pagado de deuda = `previas × cuota` + suma de registros; total = `cuota × cuotas`.
- `null` = "todavía no lo sé"; nunca convertirlo en cero.
- En `metas` conviven metas (sin `clase`), deudas (`clase: 'deuda'`, con `destino` = meta que recibe su cuota al terminar) y gastos fijos (`clase: 'gasto'`, con `monto`).
- Metas por días: id del registro `idMeta_fecha` (un día no se cuenta dos veces).

## Privacidad

- Montos y datos personales nunca en código, commits, bitácora ni ejemplos.
- Fotos de referencia descargadas: en `fotos/` (fuera de Git), con autor y licencia en `fotos/FUENTES.md`.
- `.gitignore` cubre `datos-iniciales.json`, copias exportadas (`copia-arbol-*.json`, `copias/`), `fotos/`, `PROMPT.md` y `.DS_Store`.
- Nada de GitHub, push ni publicación sin aprobación de Jhoufran en ese momento. GitHub Pages suele ser público: revisar fugas antes.
- Sin analíticas ni envío de datos a otros servicios.

## Diseño

- Estilo actual (desde el rediseño del 2026-12-14): escena oscura y de alto contraste, cielo justo antes del amanecer, copa en verdes profundos, tierra rojiza oscura y vetas de luz verde que suben de las raíces al tronco y a las ramas. Títulos en Lilita One, texto en Nunito Sans.
- La figura de Jhoufran meditando conserva su postura (a él le gusta así).
- La escena va en capas: `#fondo` (estático), `#luz` (pulsos y esporas animados), `#arbol` (lo que se toca) y `#tiros` (guisantes). Las animaciones van en `#luz` y `#tiros`, que se pausan al abrir un detalle.
- Dibujos siempre originales (nada de Loki, One Piece, Plantas vs Zombies ni otras marcas).
- Escribir "soles" completo, nunca "S/". Números con coma de miles, como 35,000.
- Bien en 390 px y en computadora, botones grandes, teclado, "reducir movimiento". Guisantes en capa aparte y pausados al abrir un detalle.

## Forma de trabajar

- Hacer solo lo pedido; proponer mejoras en una línea y seguir.
- Preguntar antes de borrar archivos o cambiar la estructura de datos; los datos ya guardados deben seguir abriendo.
- Commits pequeños con mensajes claros en español.
- Si falta un dato de Jhoufran, preguntar. No inventar.
