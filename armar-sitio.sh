#!/bin/sh
# Lo usa Cloudflare al publicar: copia solo los archivos de la página a «sitio/».
# Así no se publican la bitácora, las pruebas ni las notas. La carpeta functions/ la toma Cloudflare aparte.
set -e
rm -rf sitio && mkdir sitio
cp -R index.html manifest.webmanifest sw.js css js iconos sitio/
# Versión según el contenido: si algo cambió, los aparatos bajan la página nueva.
V=$(cd sitio && find . -type f ! -name sw.js | LC_ALL=C sort | xargs cat | cksum | cut -d' ' -f1)
sed "s/VERSION='arbol-dev'/VERSION='arbol-$V'/" sw.js > sitio/sw.js
grep -q "arbol-$V" sitio/sw.js
echo "Listo: sitio/"
