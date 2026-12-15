/* Pruebas de la sincronización: cifrado, servidor (con una base SQLite en memoria que imita a D1)
   y dos aparatos inventados que se sincronizan entre sí. Datos inventados. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const{DatabaseSync}=require('node:sqlite');
const S=require('../js/sincronia.js');
const ITER=1000; // pocas vueltas para que las pruebas sean rápidas; la página usa 600,000

/* ---- imitación de D1 ---- */
function d1(){const db=new DatabaseSync(':memory:');
 const st=(sql,args=[])=>({sql,bind:(...a)=>st(sql,a),
  all:async()=>({results:db.prepare(sql).all(...args).map(r=>({...r}))}),
  first:async()=>{const r=db.prepare(sql).get(...args);return r?{...r}:null},
  run:async()=>{const r=db.prepare(sql).run(...args);return{success:true,meta:{changes:Number(r.changes)}}}});
 return{raw:db,prepare:sql=>st(sql),batch:async l=>{db.exec('BEGIN');try{const o=[];for(const s of l)o.push(await s.run());db.exec('COMMIT');return o}catch(e){db.exec('ROLLBACK');throw e}}}}

/* ---- pase de Access inventado, firmado con una llave creada aquí ---- */
const b64u=u=>Buffer.from(u).toString('base64url');
let vez=0;
async function preparar(){const kid='k'+(++vez),par=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
 const jwk={...(await crypto.subtle.exportKey('jwk',par.publicKey)),kid};
 globalThis.fetch=async u=>{assert.equal(String(u),'https://equipo-prueba.cloudflareaccess.com/cdn-cgi/access/certs');return new Response(JSON.stringify({keys:[jwk]}))};
 const firmar=async(c,k=kid,llave=par.privateKey)=>{const h=b64u(JSON.stringify({alg:'RS256',kid:k})),p=b64u(JSON.stringify(c));return h+'.'+p+'.'+b64u(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',llave,Buffer.from(h+'.'+p))))};
 const mod=await import(pathToFileURL(path.join(__dirname,'..','functions','api','[[ruta]].js')).href);
 const env={EQUIPO:'equipo-prueba',AUD:'aud-prueba',CORREO:'yo@ejemplo.com',DB:d1()};
 const bueno={iss:'https://equipo-prueba.cloudflareaccess.com',aud:['aud-prueba'],email:'Yo@Ejemplo.com',exp:Math.floor(Date.now()/1000)+3600};
 const pase=await firmar(bueno);
 const llamar=async(metodo,ruta,cuerpo,tok=pase,e=env)=>{const req=new Request('https://arbol.example/api/'+ruta,{method:metodo,headers:{'Cf-Access-Jwt-Assertion':tok,'content-type':'application/json'},body:cuerpo?JSON.stringify(cuerpo):undefined});
  return mod.onRequest({request:req,env:e,params:{ruta:ruta.split('?')[0].split('/')}})};
 const api=async(m,r,c)=>{const x=await llamar(m,r,c);assert.ok(x.ok,`${m} ${r}: ${x.status}`);return x.json()};
 return{mod,env,firmar,bueno,llamar,api,par}}

/* ---- un aparato inventado: misma lógica de cambios que datos.js ---- */
function aparato(){const datos={metas:new Map(),registros:new Map(),fotos:new Map()},cambios=new Map();let ultimo=0,desde=0;
 const marca=(col,id,b,remoto)=>({k:col+'/'+id,col,id,borrado:b?1:0,cambio:remoto?remoto.cambio:(ultimo=Math.max(Date.now(),ultimo+1)),pendiente:remoto?0:1});
 const guardar=(col,id,d,r)=>{datos[col].set(id,{...d,id});cambios.set(col+'/'+id,marca(col,id,0,r))};
 const borrar=(col,id,r)=>{datos[col].delete(id);cambios.set(col+'/'+id,marca(col,id,1,r))};
 const local={get desde(){return desde},cambioLocal:(c,i)=>cambios.get(c+'/'+i),
  aplicar:async l=>{for(const x of l)x.borrado?borrar(x.col,x.id,x):guardar(x.col,x.id,x.data,x)},
  guardarDesde:async n=>{desde=n},pendientes:()=>[...cambios.values()].filter(c=>c.pendiente),
  leer:async(c,i)=>datos[c].get(i)??null,
  enviados:async l=>{for(const p of l){const c=cambios.get(p.k);if(c&&c.cambio===p.cambio)c.pendiente=0}}};
 return{datos,cambios,guardar,borrar,local}}

test('el cifrado devuelve lo mismo y una frase distinta no abre',async()=>{
 const sal=crypto.getRandomValues(new Uint8Array(16)),a=await S.derivarLlaves('una frase de prueba larga',sal,ITER),b=await S.derivarLlaves('otra frase distinta',sal,ITER);
 const c=await S.cifrar(a,new TextEncoder().encode('35,000 soles'));
 assert.equal(new TextDecoder().decode(await S.descifrar(a,c.iv,c.datos)),'35,000 soles');
 await assert.rejects(S.descifrar(b,c.iv,c.datos));
 assert.ok(!new TextDecoder().decode(c.datos).includes('35,000'));
 assert.match(await S.claveDe(a,'metas','m1'),/^[0-9a-f]{64}$/);
 assert.notEqual(await S.claveDe(a,'metas','m1'),await S.claveDe(b,'metas','m1'))});

test('empacar y desempacar conserva datos y fotos',async()=>{
 const blob=new Blob([new Uint8Array([1,2,3,250])],{type:'image/jpeg'});
 const p=S.desempacar(await S.empacar('fotos','f1',{blob,tipo:'image/jpeg'}));
 assert.equal(p.col,'fotos');assert.equal(p.data.tipo,'image/jpeg');assert.deepEqual([...new Uint8Array(await p.data.blob.arrayBuffer())],[1,2,3,250]);
 const q=S.desempacar(await S.empacar('metas','m1',{nombre:'Moto inventada',total:null}));
 assert.deepEqual(q,{col:'metas',id:'m1',data:{nombre:'Moto inventada',total:null}})});

test('el servidor no deja pasar sin un pase válido de Access',async()=>{
 const{llamar,firmar,bueno,env}=await preparar(),otra=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign']);
 assert.equal((await llamar('GET','estado')).status,200);
 const casos={'sin pase':'', 'pase falso':'a.b.c',
  'firmado con otra llave':await firmar(bueno,undefined,otra.privateKey),
  'otro correo':await firmar({...bueno,email:'otro@ejemplo.com'}),
  'otra aplicación':await firmar({...bueno,aud:['otra']}),
  'otro equipo':await firmar({...bueno,iss:'https://otro.cloudflareaccess.com'}),
  'vencido':await firmar({...bueno,exp:Math.floor(Date.now()/1000)-10})};
 for(const[n,t]of Object.entries(casos))assert.equal((await llamar('GET','estado',null,t)).status,401,n);
 const{CORREO,...sinCorreo}=env;assert.equal((await llamar('GET','estado',null,undefined,sinCorreo)).status,401,'sin CORREO configurado')});

test('el servidor rechaza datos mal formados y guarda solo lo más reciente',async()=>{
 const{llamar,api,env}=await preparar(),k='a'.repeat(64),it=(cambio,datos)=>({k,cambio,borrado:0,iv:'AAAAAAAAAAAAAAAA',datos});
 assert.equal((await llamar('POST','cambios',{items:[{...it(5,'QUJD'),k:'no-hex'}]})).status,400);
 assert.equal((await llamar('POST','cambios',{items:[it(5,'no es base64!')]})).status,400);
 await api('POST','cambios',{items:[it(5,'TlVFVk8=')]});
 await api('POST','cambios',{items:[it(3,'VklFSk8=')]}); // más antiguo: no debe pisar
 const r=await api('GET','cambios?desde=0');assert.equal(r.items.length,1);assert.equal(r.items[0].datos,'TlVFVk8=');assert.equal(r.items[0].cambio,5);
 assert.equal((await llamar('DELETE','cambios')).status,405);
 const fila=env.DB.raw.prepare('SELECT * FROM cambios').get();assert.deepEqual(Object.keys(fila).sort(),['borrado','cambio','datos','iv','k','seq'])});

test('dos aparatos se sincronizan, con fotos, borrados y la frase equivocada',async()=>{
 const{api,env}=await preparar(),mac=aparato(),cel=aparato();
 mac.guardar('metas','m1',{nombre:'Meta inventada',tipo:'soles',total:5000,fotos:['f1']});
 mac.guardar('registros','r1',{meta:'m1',valor:120,fecha:'2026-12-10',nota:'',ts:1});
 mac.guardar('fotos','f1',{tipo:'image/jpeg',blob:new Blob([new Uint8Array([9,8,7])],{type:'image/jpeg'})});
 const a=await S.prepararLlaves('frase inventada para pruebas',api,ITER);assert.equal(a.nueva,true);
 assert.deepEqual((await S.cicloSync(a.llaves,mac.local,api)).enviados,3);
 /* el servidor no guarda nada legible */
 const todo=JSON.stringify(env.DB.raw.prepare('SELECT * FROM cambios').all());for(const t of['Meta inventada','5000','m1','metas','2026-12-10'])assert.ok(!todo.includes(t),t);
 await assert.rejects(S.prepararLlaves('frase equivocada',api,ITER),/no coincide/);
 const b=await S.prepararLlaves('frase inventada para pruebas',api,ITER);assert.equal(b.nueva,false);
 const r=await S.cicloSync(b.llaves,cel.local,api);assert.equal(r.recibidos,3);
 assert.equal(cel.datos.metas.get('m1').nombre,'Meta inventada');assert.equal(cel.datos.registros.get('r1').valor,120);
 assert.deepEqual([...new Uint8Array(await cel.datos.fotos.get('f1').blob.arrayBuffer())],[9,8,7]);
 /* el celular borra un registro y agrega otro; la Mac lo recibe */
 cel.borrar('registros','r1');cel.guardar('registros','r2',{meta:'m1',valor:80,fecha:'2026-12-14',nota:'',ts:2});
 await S.cicloSync(b.llaves,cel.local,api);await S.cicloSync(a.llaves,mac.local,api);
 assert.equal(mac.datos.registros.has('r1'),false);assert.equal(mac.datos.registros.get('r2').valor,80);
 /* sin cambios nuevos: no reenvía nada */
 const q=await S.cicloSync(a.llaves,mac.local,api);assert.equal(q.enviados,0);assert.equal(q.recibidos,0);
 /* conflicto: gana el cambio más reciente */
 mac.guardar('metas','m1',{nombre:'Nombre de la Mac',tipo:'soles',total:5000,fotos:['f1']});
 await new Promise(r=>setTimeout(r,5));
 cel.guardar('metas','m1',{nombre:'Nombre del celular',tipo:'soles',total:5000,fotos:['f1']});
 await S.cicloSync(a.llaves,mac.local,api);await S.cicloSync(b.llaves,cel.local,api);await S.cicloSync(a.llaves,mac.local,api);
 assert.equal(mac.datos.metas.get('m1').nombre,'Nombre del celular');assert.equal(cel.datos.metas.get('m1').nombre,'Nombre del celular')});

test('los datos antiguos de un aparato nuevo no pisan lo sincronizado',async()=>{
 const{api}=await preparar(),mac=aparato(),cel=aparato();
 mac.guardar('metas','m1',{nombre:'Versión buena'});const a=await S.prepararLlaves('frase inventada para pruebas',api,ITER);await S.cicloSync(a.llaves,mac.local,api);
 /* el celular ya tenía la misma meta guardada antes de activar: se marca como «muy antigua» (cambio 1) */
 cel.datos.metas.set('m1',{id:'m1',nombre:'Versión vieja'});cel.datos.metas.set('m9',{id:'m9',nombre:'Solo del celular'});
 for(const id of['m1','m9'])cel.cambios.set('metas/'+id,{k:'metas/'+id,col:'metas',id,borrado:0,cambio:1,pendiente:1});
 const b=await S.prepararLlaves('frase inventada para pruebas',api,ITER);await S.cicloSync(b.llaves,cel.local,api);await S.cicloSync(a.llaves,mac.local,api);
 assert.equal(cel.datos.metas.get('m1').nombre,'Versión buena');assert.equal(mac.datos.metas.get('m1').nombre,'Versión buena');assert.equal(mac.datos.metas.get('m9').nombre,'Solo del celular')});

test('muchos cambios llegan por partes',async()=>{
 const{api}=await preparar(),mac=aparato(),cel=aparato();
 for(let i=0;i<95;i++)mac.guardar('registros','r'+i,{meta:'m1',valor:i+1,fecha:'2026-12-01',nota:'',ts:i});
 const a=await S.prepararLlaves('frase inventada para pruebas',api,ITER);assert.equal((await S.cicloSync(a.llaves,mac.local,api)).enviados,95);
 assert.equal((await S.cicloSync(a.llaves,cel.local,api)).recibidos,95);assert.equal(cel.datos.registros.size,95)});
