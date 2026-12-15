# Publicar en Cloudflare y sincronizar Mac e iPhone

Guía para dejar la página publicada, protegida con tu correo e instalada en el iPhone.
Las cuentas, contraseñas y códigos los manejas tú. Nada de esto lleva datos personales.

## Cómo funciona

- La página vive en Cloudflare Pages. Cloudflare Access pide tu correo y un código antes de dejar entrar a cualquiera.
- Los datos se cifran en cada aparato con tu frase secreta. En la base de Cloudflare (D1) solo queda texto ilegible.
- El servidor (`functions/api/[[ruta]].js`) vuelve a revisar el pase de Access y el correo antes de responder.
- La app abre sin internet: guarda una copia de la página en el aparato (`sw.js`). Al volver la conexión, sincroniza sola.

## 1. GitHub (una vez)

Repositorio privado con el código. Los datos (`datos-iniciales.json`, copias, fotos) no entran: están en `.gitignore`.

## 2. Cloudflare (una vez)

1. Crea tu cuenta en cloudflare.com (plan gratis).
2. **Base de datos:** Storage & Databases → D1 → Create. Nombre: `arbol-de-metas`.
3. **Página:** Workers & Pages → Create → pestaña Pages → Connect to Git → elige el repositorio privado.
   - Framework preset: None
   - Build command: `sh armar-sitio.sh`
   - Build output directory: `sitio`
   - Save and Deploy. Anota la dirección que te da (algo como `https://NOMBRE.pages.dev`).
4. **Conectar la base:** en el proyecto → Settings → Bindings → Add → D1 database. Variable name: `DB`. Base: `arbol-de-metas`.
5. **Inicio de sesión con tu correo (Access):**
   1. Zero Trust → Integrations → Identity providers → Add → **One-time PIN** (código al correo).
   2. En el proyecto de Pages → Settings → General → **Enable access policy**. Eso protege solo las versiones de prueba.
   3. Para proteger también la dirección principal: Manage en esa política → en Access → Applications abre la aplicación → Configure → en *Public hostname*, en *Subdomain*, borra el asterisco (`*`) y guarda (si da error, cambia el nombre de la aplicación).
   4. Vuelve a Settings → General del proyecto y otra vez **Enable access policy**, para que las versiones de prueba sigan protegidas. Deben quedar dos aplicaciones en Access.
   5. En la aplicación de la dirección principal: la política debe ser *Allow* e *Include → Emails →* tu correo. Duración de la sesión: **1 mes** (así no pide código a cada rato).
6. **Variables del servidor:** en el proyecto → Settings → Variables and Secrets → Add (tipo texto):
   - `EQUIPO`: el nombre de tu equipo de Zero Trust (Zero Trust → Settings → *Team domain*: la parte antes de `.cloudflareaccess.com`).
   - `AUD`: en Access → Applications → la aplicación de la dirección principal → *Application Audience (AUD) Tag*.
   - `CORREO`: tu correo, el mismo de la política.
7. **Publica otra vez** para que tome la base y las variables: Deployments → en la última → Retry deployment.

Si falta `EQUIPO`, `AUD`, `CORREO` o la base, el servidor no deja pasar a nadie (la página abre, pero no sincroniza).

## 3. Primera sincronización

1. **En la Mac:** abre la dirección `https://NOMBRE.pages.dev`, entra con el código que llega a tu correo, toca **Sincronizar**, escribe tu frase dos veces. Sube todo lo que ya tienes.
2. **En el iPhone:** abre la misma dirección en Safari, entra con el código, toca Compartir → **Agregar a inicio**. Abre la app desde el ícono, toca **Sincronizar** y escribe la misma frase (una vez). Baja todo.

Frase: cuatro palabras o más que no vayan juntas. Guárdala en tu llavero o apúntala en un lugar seguro: sin ella no se abre lo guardado en la nube.

## Si algo pasa

- **El botón dice «Entrar de nuevo»:** la sesión de Access venció. Toca el botón, entra con el código de tu correo y vuelve.
- **El botón dice «Sin conexión»:** sigue usando la app; al volver el internet se sincroniza sola.
- **Olvidaste la frase:** tus aparatos siguen con todo. En cada uno toca Sincronizar → «Dejar de sincronizar en este aparato». Borra la base en D1 (Console: `DROP TABLE cambios; DROP TABLE estado; DROP TABLE contador;`). Activa de nuevo, con una frase nueva, primero en el aparato que tenga los datos más al día y luego en el otro.
- **Actualizar la página:** cada vez que se sube un cambio a GitHub, Cloudflare la publica sola. El aparato baja la versión nueva al abrirla y la usa la vez siguiente.
