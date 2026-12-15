/* Revisa que la app instalable tenga todo lo que necesita para abrir sin internet. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');

test('el modo sin internet guarda todos los archivos que usa la página',()=>{
 const sw=leer('sw.js'),lista=JSON.parse(/const ARCHIVOS=(\[[^\]]*\])/.exec(sw)[1].replace(/'/g,'"')),html=leer('index.html');
 const usados=[...html.matchAll(/(?:src|href)="((?:css|js|iconos)\/[^"]+|manifest\.webmanifest)"/g)].map(m=>m[1]);
 for(const u of usados)assert.ok(lista.includes(u),'falta en sw.js: '+u);
 for(const u of lista)if(u!=='./')assert.ok(fs.existsSync(path.join(raiz,u)),'no existe: '+u);
 const man=JSON.parse(leer('manifest.webmanifest'));for(const i of man.icons)assert.ok(lista.includes(i.src),'ícono fuera de sw.js: '+i.src);
 assert.match(sw,/VERSION='arbol-dev'/,'armar-sitio.sh reemplaza esta marca al publicar')});

test('los scripts cargan en el orden acordado',()=>{
 const orden=[...leer('index.html').matchAll(/<script src="js\/([a-z-]+)\.js"><\/script>/g)].map(m=>m[1]);
 assert.deepEqual(orden,['calculos','sincronia','dibujos','datos','escena','interfaz'])});
