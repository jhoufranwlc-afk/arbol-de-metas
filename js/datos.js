/* Datos: lo que hay en memoria, el guardado en IndexedDB y las copias.
   guardar() y borrar() son la única vía de escritura. */

/* ---------- estado ---------- */
let docs=[],metas=[],deudas=[],gastos=[],regs=[],fotos=[],idb=null,callado=false,listo={m:0,r:0};
/* atajos sobre los registros en memoria; los cálculos están en calculos.js */
const de=id=>regs.filter(r=>r.meta===id),suma=id=>sumaDe(regs,id),pct=m=>avanceMeta(m,suma(m.id));
const pagado=d=>pagadoDeuda(d,suma(d.id)),tot=totalDeuda,hechas=d=>cuotasHechas(d,suma(d.id)),pctD=d=>avanceDeuda(d,suma(d.id));
const anio=m=>filaAnio(m.fin),meta$=m=>textoMeta(m,suma(m.id)),lin=d=>textoDeuda(d,suma(d.id));
const estado=d=>estadoDeuda(d,suma(d.id)),ritmo=(m,s)=>ritmoMeta(m,s,de(m.id));

/* ---------- guardar ---------- */
/* Todo se guarda en IndexedDB, dentro de este navegador. Si no se puede abrir, se trabaja solo en memoria. */
const COLS=['metas','registros','fotos'],local={metas:()=>docs,registros:()=>regs,fotos:()=>fotos},urls={};
/* Versión 2 de la base: agrega «cambios» (cuándo cambió cada dato y qué se borró, para sincronizar) y «ajustes».
   Metas, registros y fotos no cambian de forma. */
const abrirIDB=()=>new Promise((ok,mal)=>{const q=indexedDB.open('arbol-de-metas',2);q.onupgradeneeded=()=>{const b=q.result,hay=c=>b.objectStoreNames.contains(c);COLS.forEach(c=>hay(c)||b.createObjectStore(c,{keyPath:'id'}));hay('cambios')||b.createObjectStore('cambios',{keyPath:'k'});hay('ajustes')||b.createObjectStore('ajustes',{keyPath:'id'})};q.onsuccess=()=>{q.result.onversionchange=()=>q.result.close();ok(q.result)};q.onerror=()=>mal(q.error);q.onblocked=()=>mal(new Error('bloqueada'))});
const tx=(cols,modo,fn)=>new Promise((ok,mal)=>{const t=idb.transaction(cols,modo),r=fn(t);t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>mal(t.error)});
const pedir=(col,modo,fn)=>tx(col,modo,t=>fn(t.objectStore(col)));
/* Lista de cambios: una entrada por dato («col/id»). remoto = el cambio vino del otro aparato y no hay que reenviarlo. */
let cambios=new Map(),ultimo=0,alCambiar=null;
const marca=(col,id,borrado,remoto)=>{const n=remoto?(ultimo=Math.max(ultimo,remoto.cambio),remoto.cambio):(ultimo=Math.max(Date.now(),ultimo+1));return{k:col+'/'+id,col,id,borrado:borrado?1:0,cambio:n,pendiente:remoto?0:1}};
async function guardar(col,id,data,remoto){const x={...data,id},c=marca(col,id,0,remoto);if(idb)await tx([col,'cambios'],'readwrite',t=>{t.objectStore(col).put(x);t.objectStore('cambios').put(c)});cambios.set(c.k,c);
 const a=local[col](),i=a.findIndex(q=>q.id===id);i<0?a.push(x):a[i]=x;if(col!=='fotos'&&!callado){ordenar();pintar()}if(!remoto)alCambiar?.()}
async function borrar(col,id,remoto){const c=marca(col,id,1,remoto);if(idb)await tx([col,'cambios'],'readwrite',t=>{t.objectStore(col).delete(id);t.objectStore('cambios').put(c)});cambios.set(c.k,c);
 const a=local[col](),i=a.findIndex(x=>x.id===id);if(i>=0)a.splice(i,1);if(urls[id]){URL.revokeObjectURL(urls[id]);delete urls[id]}if(col!=='fotos'&&!callado){ordenar();pintar()}if(!remoto)alCambiar?.()}
const srcFoto=id=>{if(urls[id])return urls[id];const f=fotos.find(x=>x.id===id);return f?.blob?urls[id]=URL.createObjectURL(f.blob):''};
const ordenar=()=>{docs.sort((a,b)=>(a.orden||0)-(b.orden||0));metas=docs.filter(m=>!m.clase);deudas=docs.filter(m=>m.clase==='deuda');gastos=docs.filter(m=>m.clase==='gasto');regs.sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha))||(b.ts||0)-(a.ts||0))};
const limpia=({id,...x})=>x;
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---------- copias ---------- */
const aB64=b=>new Promise((ok,mal)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=()=>mal(r.error);r.readAsDataURL(b)});
const deB64=(d,tipo)=>{const s=atob(d),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Blob([u],{type:tipo})};
const cuenta=(m,r,f)=>{const d=m.filter(x=>x.clase==='deuda').length,g=m.filter(x=>x.clase==='gasto').length,p=(n,a,b)=>num(n)+' '+(n===1?a:b);return`${p(m.length-d-g,'meta','metas')}, ${p(d,'deuda','deudas')}, ${g?p(g,'gasto fijo','gastos fijos')+', ':''}${p(r,'registro','registros')} y ${p(f,'foto','fotos')}`};
/* Revisa una copia antes de tocar nada. Devuelve los datos listos o lanza un mensaje claro. */
function validar(o){const fallo=t=>{throw new Error(t)},fecha=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(deIso(s)),cifra=v=>v==null||typeof v==='number'&&isFinite(v)&&v>=0,texto=v=>v==null||typeof v==='string';
 if(!o||typeof o!=='object'||Array.isArray(o))fallo('El archivo no es una copia del árbol.');
 if(typeof o.version!=='number')fallo('El archivo no es una copia del árbol: le falta la versión.');if(o.version>1)fallo('Esta copia es de una versión más nueva de la página.');
 if(!Array.isArray(o.metas))fallo('La copia no trae la lista de metas.');if(o.registros!=null&&!Array.isArray(o.registros))fallo('La lista de registros de la copia está dañada.');
 const ids=new Set();o.metas.forEach((m,i)=>{const q=`La meta ${i+1}`;if(!m||typeof m!=='object')fallo(q+' está dañada.');if(typeof m.id!=='string'||!m.id)fallo(q+' no tiene identificador.');if(ids.has(m.id))fallo(q+' está repetida.');ids.add(m.id);
  if(typeof m.nombre!=='string'||!m.nombre.trim())fallo(q+' no tiene nombre.');if(m.tipo!=='soles'&&m.tipo!=='dias')fallo(`«${m.nombre}» tiene un tipo desconocido.`);if(m.clase!=null&&m.clase!=='deuda'&&m.clase!=='gasto')fallo(`«${m.nombre}» tiene una clase desconocida.`);
  for(const k of['total','cuota','cuotas','previas','prestado','orden','monto'])if(!cifra(m[k]))fallo(`«${m.nombre}»: el dato «${k}» no es un número válido.`);
  if(m.fin!=null&&!fecha(m.fin))fallo(`«${m.nombre}»: la fecha límite no es válida.`);for(const k of['arte','porque','destino'])if(!texto(m[k]))fallo(`«${m.nombre}»: el dato «${k}» está dañado.`);
  if(m.fotos!=null&&!(Array.isArray(m.fotos)&&m.fotos.every(f=>typeof f==='string')))fallo(`«${m.nombre}»: la lista de fotos está dañada.`)});
 const rids=new Set(),registros=(o.registros||[]).map((r,i)=>{const q=`El registro ${i+1}`;if(!r||typeof r!=='object')fallo(q+' está dañado.');if(typeof r.id!=='string'||!r.id)fallo(q+' no tiene identificador.');if(rids.has(r.id))fallo(q+' está repetido.');rids.add(r.id);
  if(!ids.has(r.meta))fallo(q+' apunta a una meta que no está en la copia.');if(typeof r.valor!=='number'||!(r.valor>0)||!isFinite(r.valor))fallo(q+' tiene un valor no válido.');if(!fecha(r.fecha))fallo(q+' tiene una fecha no válida.');if(!texto(r.nota))fallo(q+' tiene una nota dañada.');if(r.ts!=null&&typeof r.ts!=='number')fallo(q+' está dañado.');return{...r}});
 if(o.fotos!=null&&(typeof o.fotos!=='object'||Array.isArray(o.fotos)))fallo('Las fotos de la copia están dañadas.');
 const fotos=Object.entries(o.fotos||{}).map(([id,f])=>{if(!f||typeof f.datos!=='string'||typeof f.tipo!=='string'||!/^image\//.test(f.tipo))fallo('Una de las fotos de la copia está dañada.');try{return{id,tipo:f.tipo,blob:deB64(f.datos,f.tipo)}}catch{fallo('Una de las fotos de la copia está dañada.')}});
 return{metas:o.metas.map(m=>({...m,fotos:Array.isArray(m.fotos)?m.fotos:[]})),registros,fotos,exportado:fecha(o.exportado)?o.exportado:null}}
/* Reemplaza todo usando solo guardar() y borrar(). Si algo falla a mitad, vuelve a poner lo que había. */
async function volcar(c){for(const col of COLS)for(const x of[...local[col]()])await borrar(col,x.id);for(const col of COLS)for(const x of c[col])await guardar(col,x.id,limpia(x))}
let copia=null;
async function reemplazar(){if(!copia)return;cerrar();const antes={metas:docs.map(x=>({...x})),registros:regs.map(x=>({...x})),fotos:fotos.map(x=>({...x}))},c=copia;callado=true;
 try{await volcar(c);copia=null;toast('Copia importada: '+cuenta(c.metas,c.registros.length,c.fotos.length))}
 catch(e){try{await volcar(antes)}catch{}toast('No se pudo importar. Tus datos anteriores siguen como estaban.');throw e}
 finally{callado=false;ordenar();pintar()}}

/* ---------- sincronizar: puente entre la base local y sincronia.js ---------- */
const ajustes={get:id=>idb?pedir('ajustes','readonly',s=>s.get(id)):Promise.resolve(null),put:x=>idb?pedir('ajustes','readwrite',s=>s.put(x)):Promise.resolve(),quitar:id=>idb?pedir('ajustes','readwrite',s=>s.delete(id)):Promise.resolve()};
/* Al activar se envía todo otra vez, con la fecha de su último cambio (el servidor se queda con lo más reciente).
   Lo guardado antes de existir la lista de cambios va como «muy antiguo»: nunca pisa lo ya sincronizado desde el otro aparato. */
async function marcarExistentes(){const nuevos=[...cambios.values()].map(c=>({...c,pendiente:1}));for(const col of COLS)for(const x of local[col]()){const k=col+'/'+x.id;if(!cambios.has(k))nuevos.push({k,col,id:x.id,borrado:0,cambio:1,pendiente:1})}
 if(idb&&nuevos.length)await tx('cambios','readwrite',t=>{const s=t.objectStore('cambios');nuevos.forEach(c=>s.put(c))});nuevos.forEach(c=>cambios.set(c.k,c))}
function adaptador(sync,despues){return{desde:sync.desde||0,
 cambioLocal:(col,id)=>cambios.get(col+'/'+id),
 async aplicar(lote){callado=true;try{for(const x of lote){if(!COLS.includes(x.col)||typeof x.id!=='string'||!x.id)continue;const r={cambio:x.cambio};
   if(x.borrado)await borrar(x.col,x.id,r);else if(x.data&&typeof x.data==='object')await guardar(x.col,x.id,limpia(x.data),r)}}
  finally{callado=false;ordenar();pintar();despues?.()}},
 async guardarDesde(n){sync.desde=n;await ajustes.put(sync)},
 pendientes:()=>[...cambios.values()].filter(c=>c.pendiente),
 leer:async(col,id)=>local[col]().find(x=>x.id===id)??null,
 async enviados(lista){const listos=lista.map(p=>cambios.get(p.k)).filter((c,i)=>c&&c.cambio===lista[i].cambio);listos.forEach(c=>c.pendiente=0);
  if(idb&&listos.length)await tx('cambios','readwrite',t=>{const s=t.objectStore('cambios');listos.forEach(c=>s.put(c))})}}}
