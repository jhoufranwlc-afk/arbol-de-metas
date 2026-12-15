/* Modo sin internet: guarda una copia de la página en el aparato y la abre desde ahí.
   VERSION la cambia solo armar-sitio.sh al publicar (según el contenido de los archivos), así los aparatos bajan la nueva.
   En localhost pide primero a la red, para que los cambios se vean sin esperar. */
const VERSION='arbol-dev',FUENTES='arbol-fuentes',LOCAL=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const ARCHIVOS=['./','css/estilos.css','js/calculos.js','js/sincronia.js','js/dibujos.js','js/datos.js','js/escena.js','js/interfaz.js','manifest.webmanifest','iconos/icono-180.png','iconos/icono-192.png','iconos/icono-512.png'];

self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(VERSION);
 /* Sin seguir redirecciones: si la sesión venció, no guarda la pantalla de inicio de sesión como si fuera la página. */
 await Promise.all(ARCHIVOS.map(async u=>{const r=await fetch(u,{cache:'reload',redirect:'error',credentials:'same-origin'});if(!r.ok)throw new Error(u);await c.put(u,r)}));
 await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==VERSION&&k!==FUENTES)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(u.origin===location.origin){if(u.pathname.startsWith('/api/'))return;
  e.respondWith((async()=>{const c=await caches.open(VERSION);
   const guardada=()=>q.mode==='navigate'?c.match('./'):c.match(q,{ignoreSearch:true});
   if(LOCAL)return fetch(q).catch(async()=>(await guardada())||Response.error());
   return(await guardada())||fetch(q)})());return}
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com')e.respondWith((async()=>{const c=await caches.open(FUENTES),r=await c.match(q);if(r)return r;const n=await fetch(q);if(n.ok)c.put(q,n.clone());return n})())});
