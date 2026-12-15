/* Sincronización cifrada: cifrado y protocolo, sin página ni IndexedDB, para poder probarlo con «node --test».
   Los datos se cifran en el aparato con una llave que sale de la frase de Jhoufran.
   El servidor solo ve texto cifrado y nombres ilegibles (k = HMAC de «coleccion/id»). */

/* SYNC_MAX: tamaño máximo de un dato cifrado. En base64 crece 4/3 y la base de Cloudflare acepta hasta 2 MB por fila. */
const SYNC_ITER=600000,SYNC_PRUEBA='arbol-de-metas',SYNC_MAX=1400000;
const aBytes=t=>new TextEncoder().encode(t),deBytes=u=>new TextDecoder().decode(u);
function b64(u8){let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)}
function deB64u8(s){const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u}

/* Llaves: AES-GCM para cifrar y HMAC para los nombres. No se pueden exportar. */
async function derivarLlaves(frase,sal,iter=SYNC_ITER){
 const base=await crypto.subtle.importKey('raw',aBytes(String(frase).normalize('NFC')),'PBKDF2',false,['deriveBits']);
 const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:sal,iterations:iter,hash:'SHA-256'},base,512));
 const aes=await crypto.subtle.importKey('raw',bits.slice(0,32),{name:'AES-GCM'},false,['encrypt','decrypt']);
 const hmac=await crypto.subtle.importKey('raw',bits.slice(32),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 bits.fill(0);return{aes,hmac}}
async function cifrar(llaves,bytes){const iv=crypto.getRandomValues(new Uint8Array(12));return{iv,datos:new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},llaves.aes,bytes))}}
async function descifrar(llaves,iv,datos){return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv},llaves.aes,datos))}
async function claveDe(llaves,col,id){const s=new Uint8Array(await crypto.subtle.sign('HMAC',llaves.hmac,aBytes(col+'/'+id)));return Array.from(s,b=>b.toString(16).padStart(2,'0')).join('')}

/* Paquete: 4 bytes con el largo de la cabecera JSON, la cabecera y, si es una foto, sus bytes tal cual. */
async function empacar(col,id,data){let cab={col,id,data},bin=new Uint8Array(0);
 if(data&&data.blob){bin=new Uint8Array(await data.blob.arrayBuffer());const{blob,...resto}=data;cab={col,id,data:resto,binario:1}}
 const j=aBytes(JSON.stringify(cab)),out=new Uint8Array(4+j.length+bin.length);new DataView(out.buffer).setUint32(0,j.length);out.set(j,4);out.set(bin,4+j.length);return out}
function desempacar(u8){const n=new DataView(u8.buffer,u8.byteOffset,u8.byteLength).getUint32(0),cab=JSON.parse(deBytes(u8.subarray(4,4+n)));
 if(cab.binario){cab.data.blob=new Blob([u8.slice(4+n)],{type:cab.data.tipo||''});delete cab.binario}return cab}

/* Primera vez: crea la sal y una prueba cifrada en el servidor. Después: comprueba que la frase abre esa prueba. */
async function prepararLlaves(frase,api,iter=SYNC_ITER){const e=await api('GET','estado');
 if(!e.sal){const sal=crypto.getRandomValues(new Uint8Array(16)),llaves=await derivarLlaves(frase,sal,iter),p=await cifrar(llaves,aBytes(SYNC_PRUEBA));
  const r=await api('PUT','estado',{sal:b64(sal),prueba:{iv:b64(p.iv),datos:b64(p.datos)}});if(r&&r.yaExiste)return prepararLlaves(frase,api,iter);return{llaves,nueva:true}}
 const llaves=await derivarLlaves(frase,deB64u8(e.sal),iter);
 try{if(deBytes(await descifrar(llaves,deB64u8(e.prueba.iv),deB64u8(e.prueba.datos)))!==SYNC_PRUEBA)throw 0}catch{const x=new Error('La frase no coincide con la que usaste en tu otro aparato.');x.frase=true;throw x}
 return{llaves,nueva:false}}

/* Un ciclo: primero trae lo nuevo del servidor, luego envía lo pendiente. Gana el cambio más reciente.
   local = {desde, cambioLocal(col,id), aplicar(lista), guardarDesde(n), pendientes(), leer(col,id), enviados(lista)}
   api(metodo, ruta, cuerpo) devuelve el JSON del servidor. */
async function cicloSync(llaves,local,api){let desde=local.desde||0,recibidos=0,enviados=0,ilegibles=0;const omitidos=[];
 for(;;){const r=await api('GET','cambios?desde='+desde),lote=[];
  for(const it of r.items){let p;try{p=desempacar(await descifrar(llaves,deB64u8(it.iv),deB64u8(it.datos)))}catch{ilegibles++;desde=Math.max(desde,it.seq);continue}const l=local.cambioLocal(p.col,p.id);
   if(!l||it.cambio>l.cambio)lote.push({col:p.col,id:p.id,cambio:it.cambio,borrado:!!it.borrado,data:p.data});desde=Math.max(desde,it.seq)}
  if(lote.length){await local.aplicar(lote);recibidos+=lote.length}
  await local.guardarDesde(desde);if(!r.mas)break}
 const pend=local.pendientes();
 for(let i=0;i<pend.length;){const lote=[];let tam=0;
  while(i<pend.length&&lote.length<20&&tam<6e6){const p=pend[i++],data=p.borrado?null:await local.leer(p.col,p.id),borrado=p.borrado||data==null,paq=await empacar(p.col,p.id,borrado?null:data);
   if(paq.length>SYNC_MAX){omitidos.push(p);continue}
   const c=await cifrar(llaves,paq);lote.push({p,item:{k:await claveDe(llaves,p.col,p.id),cambio:p.cambio,borrado:borrado?1:0,iv:b64(c.iv),datos:b64(c.datos)}});tam+=c.datos.length}
  if(!lote.length)continue;
  await api('POST','cambios',{items:lote.map(x=>x.item)});await local.enviados(lote.map(x=>x.p));enviados+=lote.length}
 return{recibidos,enviados,omitidos,ilegibles}}

if(typeof module==='object'&&module.exports)module.exports={b64,deB64u8,derivarLlaves,cifrar,descifrar,claveDe,empacar,desempacar,prepararLlaves,cicloSync,SYNC_MAX};
