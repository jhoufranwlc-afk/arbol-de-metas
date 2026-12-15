/* Servidor de sincronización (Cloudflare Pages Functions + base D1 con el nombre DB).
   Guarda solo lo que mandan los aparatos ya cifrado: nunca ve montos, nombres ni fotos.
   Antes de todo revisa el pase de Cloudflare Access (inicio de sesión con tu correo).
   Variables en Cloudflare: EQUIPO (nombre del equipo de Zero Trust), AUD (etiqueta de la aplicación de Access)
   y CORREO (el único correo que puede entrar). Si falta alguna, no deja pasar a nadie. */

const LIMITE_FILAS=40,MAX_DATOS=1950000,MAX_ITEMS=50;
let certs=null,certsT=0;

const json=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
const b64url=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u};
const equipo=e=>String(e||'').trim().replace(/^https?:\/\//,'').replace(/\.cloudflareaccess\.com.*$/,'');

async function llavesAccess(eq,forzar){if(!forzar&&certs&&Date.now()-certsT<36e5)return certs;
 const r=await fetch(`https://${eq}.cloudflareaccess.com/cdn-cgi/access/certs`);if(!r.ok)throw new Error('certs');certs=(await r.json()).keys||[];certsT=Date.now();return certs}

/* Revisa la firma, el emisor, la audiencia, la fecha y el correo del pase. */
async function pasaAccess(request,env){
 const eq=equipo(env.EQUIPO),aud=String(env.AUD||'').trim(),correo=String(env.CORREO||'').trim().toLowerCase();if(!eq||!aud||!correo)return false;
 const tok=request.headers.get('Cf-Access-Jwt-Assertion')||(/(?:^|;\s*)CF_Authorization=([^;]+)/.exec(request.headers.get('Cookie')||'')||[])[1];if(!tok)return false;
 try{const[h,p,f]=tok.split('.'),cab=JSON.parse(new TextDecoder().decode(b64url(h)));if(cab.alg!=='RS256'||!f)return false;
  let jwk=(await llavesAccess(eq)).find(k=>k.kid===cab.kid);if(!jwk)jwk=(await llavesAccess(eq,true)).find(k=>k.kid===cab.kid);if(!jwk)return false;
  const llave=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',llave,b64url(f),new TextEncoder().encode(h+'.'+p)))return false;
  const c=JSON.parse(new TextDecoder().decode(b64url(p))),ahora=Date.now()/1000,auds=Array.isArray(c.aud)?c.aud:[c.aud];
  return c.iss===`https://${eq}.cloudflareaccess.com`&&auds.includes(aud)&&typeof c.exp==='number'&&c.exp>ahora&&!(c.nbf>ahora+60)&&String(c.email||'').toLowerCase()===correo}
 catch{return false}}

/* Se revisa en cada pedido (no escribe nada si ya existen), así vuelve a crearlas si se borraron. */
async function prepararTablas(db){await db.batch([
 db.prepare('CREATE TABLE IF NOT EXISTS estado (id INTEGER PRIMARY KEY CHECK (id=1), sal TEXT NOT NULL, prueba TEXT NOT NULL)'),
 db.prepare('CREATE TABLE IF NOT EXISTS contador (id INTEGER PRIMARY KEY CHECK (id=1), n INTEGER NOT NULL)'),
 db.prepare('INSERT OR IGNORE INTO contador (id,n) VALUES (1,0)'),
 db.prepare('CREATE TABLE IF NOT EXISTS cambios (k TEXT PRIMARY KEY, seq INTEGER NOT NULL, cambio INTEGER NOT NULL, borrado INTEGER NOT NULL, iv TEXT NOT NULL, datos TEXT NOT NULL)'),
 db.prepare('CREATE INDEX IF NOT EXISTS cambios_seq ON cambios (seq)')])}

const esB64=(s,max)=>typeof s==='string'&&s.length<=max&&/^[A-Za-z0-9+/]*={0,2}$/.test(s);
function revisarItem(x){return x&&typeof x==='object'&&typeof x.k==='string'&&/^[0-9a-f]{64}$/.test(x.k)&&Number.isSafeInteger(x.cambio)&&x.cambio>0&&(x.borrado===0||x.borrado===1)&&esB64(x.iv,24)&&x.iv.length===16&&esB64(x.datos,MAX_DATOS)}

export async function onRequest({request,env,params}){
 if(!await pasaAccess(request,env))return json({error:'No autorizado. Entra con tu correo en Cloudflare Access.'},401);
 if(!env.DB)return json({error:'Falta conectar la base D1 con el nombre DB.'},503);
 const ruta=(Array.isArray(params?.ruta)?params.ruta:[params?.ruta]).filter(Boolean).join('/'),m=request.method,db=env.DB;
 if(ruta==='entrar')return new Response(null,{status:302,headers:{location:'/','cache-control':'no-store'}});
 await prepararTablas(db);
 if(ruta==='estado'){
  if(m==='GET'){const e=await db.prepare('SELECT sal,prueba FROM estado WHERE id=1').first();return json(e?{sal:e.sal,prueba:JSON.parse(e.prueba)}:{})}
  if(m==='PUT'){const b=await request.json().catch(()=>null);if(!b||!esB64(b.sal,64)||!b.prueba||!esB64(b.prueba.iv,24)||!esB64(b.prueba.datos,200))return json({error:'Datos no válidos.'},400);
   const r=await db.prepare('INSERT OR IGNORE INTO estado (id,sal,prueba) VALUES (1,?,?)').bind(b.sal,JSON.stringify({iv:b.prueba.iv,datos:b.prueba.datos})).run();
   return json(r.meta.changes?{ok:1}:{yaExiste:1})}
  return json({error:'Método no permitido.'},405)}
 if(ruta==='cambios'){
  if(m==='GET'){const desde=Math.max(0,parseInt(new URL(request.url).searchParams.get('desde'),10)||0);
   const{results}=await db.prepare('SELECT seq,cambio,borrado,iv,datos FROM cambios WHERE seq>? ORDER BY seq LIMIT ?').bind(desde,LIMITE_FILAS).all();
   return json({items:results,mas:results.length===LIMITE_FILAS})}
  if(m==='POST'){if(+(request.headers.get('content-length')||0)>3e7)return json({error:'Envío demasiado grande.'},413);
   const b=await request.json().catch(()=>null),items=b?.items;if(!Array.isArray(items)||!items.length||items.length>MAX_ITEMS||!items.every(revisarItem))return json({error:'Datos no válidos.'},400);
   const st=[];for(const x of items)st.push(db.prepare('UPDATE contador SET n=n+1 WHERE id=1'),
    db.prepare('INSERT INTO cambios (k,seq,cambio,borrado,iv,datos) VALUES (?,(SELECT n FROM contador WHERE id=1),?,?,?,?) ON CONFLICT(k) DO UPDATE SET seq=excluded.seq,cambio=excluded.cambio,borrado=excluded.borrado,iv=excluded.iv,datos=excluded.datos WHERE excluded.cambio>cambios.cambio').bind(x.k,x.cambio,x.borrado,x.iv,x.datos));
   await db.batch(st);return json({ok:items.length})}
  return json({error:'Método no permitido.'},405)}
 return json({error:'No existe.'},404)}
