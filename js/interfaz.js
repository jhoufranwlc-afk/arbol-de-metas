/* Interfaz: botones, diálogos, vista ampliada y arranque de la página. */

let abierta=null,ancho=0,editando=null,regando=null,deshacer=null,toT=0,origen=null;
$('mArte').innerHTML=$('dArte').innerHTML=Object.entries(ARTE).map(([k,a])=>`<option value="${k}">${a.n}</option>`).join('');
const avisar=t=>{$('aviso').textContent=t;$('aviso').hidden=!t};

/* ---------- avisos ---------- */
function toast(t,fn){$('toTxt').textContent=t;deshacer=fn;$('toUndo').hidden=!fn;$('toast').hidden=false;clearTimeout(toT);toT=setTimeout(()=>$('toast').hidden=true,7000)}
$('toUndo').onclick=async()=>{const f=deshacer;$('toast').hidden=true;try{await f?.()}catch{toast('No se pudo deshacer. Inténtalo otra vez.')}};
const falla='No se pudo guardar en este navegador. Inténtalo otra vez.';

/* ---------- regar ---------- */
$('rChips').innerHTML=[10,20,50,100,200].map(v=>`<button type="button" data-v="${v}">${v}</button>`).join('');
$('rChips').onclick=e=>{const v=e.target.dataset.v;if(v)$('rMonto').value=v};
function regar(m){regando=m.id;const deu=m.clase==='deuda';$('rTit').textContent=(deu?'Pagar: ':'Regar: ')+m.nombre;$('rChips').hidden=deu;$('rSoles').hidden=m.tipo!=='soles';$('rMonto').value=deu&&m.cuota?m.cuota:(!deu&&liberadoPara(m.id,deudas,suma).monto)||'';$('rNota').value='';$('rFecha').value=$('rFecha').max=iso(new Date());$('rErr').hidden=true;$('rOk').textContent=deu?'Registrar pago':m.tipo==='soles'?'Regar':'Día cumplido';$('dRegar').showModal();if(m.tipo==='soles')$('rMonto').focus()}
const error=(id,t)=>{$(id).textContent=t;$(id).hidden=false};
$('fRegar').onsubmit=async e=>{e.preventDefault();const m=docs.find(x=>x.id===regando);if(!m)return;const f=$('rFecha').value,v=m.tipo==='soles'?monto($('rMonto').value):1;
 if(!(v>0))return error('rErr','Escribe un monto mayor que cero, por ejemplo 50.');if(!f||f>iso(new Date()))return error('rErr','Elige una fecha de hoy o anterior.');
 const id=m.tipo==='soles'?nid():m.id+'_'+f,yaPagada=m.clase==='deuda'&&deudaTerminada(m,suma(m.id));if(m.tipo!=='soles'&&regs.some(r=>r.id===id))return error('rErr','Ese día ya está marcado. Elige otra fecha.');
 $('rOk').disabled=true;const antes=pct(m),rAntes=racha(regs.map(r=>r.fecha)).n;
 try{await guardar('registros',id,{meta:m.id,valor:v,fecha:f,nota:$('rNota').value.trim(),ts:Date.now()});$('dRegar').close();if(m.clase==='deuda'){const ya=abierta;cerrar();if(!quieto)setTimeout(()=>golpe(m.id),ya?520:60)}else animar(m.id,antes);
  if(m.clase==='deuda'&&!yaPagada&&deudaTerminada(m,suma(m.id))){const sig=m.destino?null:siguienteMeta(metas,suma),d=docs.find(x=>x.id===m.id);
   if(sig)await guardar('metas',m.id,{...limpia(d),destino:sig.id});
   setTimeout(()=>celebrar('¡Sapo tragado!',`Terminaste de pagar ${m.nombre}. Ya no ataca a tu árbol.${sig&&+m.cuota?` Sus ${num(m.cuota)} soles al mes ahora riegan ${sig.nombre}.`:''}`),quieto?0:2200);
   toast(`¡Sapo tragado! Terminaste de pagar ${m.nombre}.${sig&&+m.cuota?` Sus ${num(m.cuota)} soles al mes pasan a ${sig.nombre}.`:''}`,()=>borrar('registros',id));return}
  fiesta(m,antes,rAntes);
  toast(m.clase==='deuda'?`Mordisco al sapo: ${num(v)} soles a ${m.nombre}`:m.tipo==='soles'?`${num(v)} soles para ${m.nombre}`:`Día cumplido: ${m.nombre}`,()=>borrar('registros',id))}catch{error('rErr',falla)}finally{$('rOk').disabled=false}};

/* ---------- celebración ---------- */
const COLORES=['#ffcf3f','#5fd38a','#7be0ff','#ff9eb0','#fff5d9','#1fe39a'];
function celebrar(tit,txt){$('fTit').textContent=tit;$('fTxt').textContent=txt;
 $('fChispas').innerHTML=quieto?'':Array.from({length:46},(_,i)=>{const a=Math.random()*6.283,r=220+Math.random()*300,c=COLORES[i%COLORES.length];
  return`<g style="--dx:${(Math.cos(a)*r).toFixed()}px;--dy:${(Math.sin(a)*r-120).toFixed()}px;--g:${(Math.random()*720-360).toFixed()}deg;--t:${(1.4+Math.random()*1.2).toFixed(2)}s;--e:${(Math.random()*.25).toFixed(2)}s">${i%3?`<use href="#hj" fill="${c}" transform="scale(.5)"/>`:`<circle r="${(5+Math.random()*7).toFixed()}" fill="${c}"/>`}</g>`}).join('');
 $('fiesta').hidden=false;$('fOk').focus()}
$('fOk').onclick=()=>{$('fiesta').hidden=true;$('fChispas').innerHTML=''};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('fiesta').hidden)$('fOk').click()});
/* Elige qué celebrar después de un registro: meta cumplida, hito de avance o hito de racha. */
function fiesta(m,antes,rAntes){const p=m.clase==='deuda'?pctD(m):pct(m),h=m.clase==='deuda'?null:hitoAvance(antes,p),ra=racha(regs.map(r=>r.fecha)),hr=ra.n>rAntes&&hitoRacha(ra.n);
 const ir=(t,x)=>setTimeout(()=>celebrar(t,x),quieto?0:2700);
 if(h===1)return ir('¡Fruto maduro!',`Cumpliste «${m.nombre}». Todo lo que regaste dio fruto.`);
 if(hr)return ir(`¡${num(ra.n)} semanas seguidas!`,'Cada semana le diste agua a tu árbol. Sigue así, la constancia es la que hace crecer los frutos.');
 if(h)return ir(`¡${h*100} % de «${m.nombre}»!`,h===.5?'Ya vas por la mitad del camino.':h===.75?'Ya falta poco: el fruto empieza a madurar.':'Primer cuarto cumplido. El fruto ya tiene color.')}

/* ---------- detalle ---------- */
function abrir(m,el){if(!m)return;abierta=m.id;origen=el?.id;const c=el?.querySelector('.foco')?.getBoundingClientRect(),z=$('zoom');
 z.style.setProperty('--x',(c?c.x+c.width/2:innerWidth/2)+'px');z.style.setProperty('--y',(c?c.y+c.height/2:innerHeight/2)+'px');z.style.setProperty('--r',(c?c.width/2:40)+'px');
 $('tiros').pauseAnimations();$('luz').pauseAnimations();z.hidden=false;z.scrollTop=0;z.className='abre';document.body.style.overflow='hidden';document.querySelectorAll('header,main').forEach(x=>x.inert=true);$('zFotos').dataset.k='';detalle();$('zFotos').scrollLeft=0;z.focus({preventScroll:true})}
function cerrar(){const z=$('zoom');if(!abierta)return;abierta=null;const fin=()=>{if(abierta)return;$('tiros').unpauseAnimations();$('luz').unpauseAnimations();z.hidden=true;z.className='';document.body.style.overflow='';document.querySelectorAll('header,main').forEach(x=>x.inert=false);$(origen)?.focus({preventScroll:true})};if(quieto)return fin();z.className='';void z.offsetWidth;z.className='cierra';setTimeout(fin,430)}
function detalle(){const m=docs.find(x=>x.id===abierta);if(!m)return cerrar();const a=arte(m),deu=m.clase==='deuda',s=suma(m.id),p=deu?pctD(m):pct(m),z=$('zoom'),fotos=Array.isArray(m.fotos)?m.fotos:[];
 z.style.setProperty('--fondo',a.f);z.style.setProperty('--tinte',a.c);$('zNom').textContent=m.nombre;$('zNum').textContent=!deu?meta$(m):tot(m)?(m.previas==null?`${num(m.cuota)} soles al mes, ${num(m.cuotas)} cuotas`:`${num(pagado(m))} de ${num(tot(m))} soles pagados`):m.prestado?`Préstamo de ${num(m.prestado)} soles`:'Faltan datos';$('zPTit').textContent=deu?'Nota':'Para qué lo hago';$('zEditar').textContent=deu?'Editar deuda':'Editar meta';$('zBar').style.width=p*100+'%';
 $('zRitmo').textContent=deu?estado(m)+interes(m):ritmo(m,s)+recibe(m,s);libre(m);$('zPorque').textContent=m.porque||(deu?'Sin nota.':'Todavía no escribiste el motivo. Agrégalo en «Editar meta».');$('zRegar').textContent=deu?'Registrar pago':m.tipo==='soles'?'Agregar soles':'Marcar un día';
 const vistas=deu&&p<1?[`<path fill="#f2d985" d="M0 0h200v200H0z"/><path fill="#5fa079" d="M0 96q30-30 60-8t70-10 70 8v60H0z"/><path fill="#4c9c50" d="M0 118q100-16 200 0v82H0z"/><ellipse cx="92" cy="164" rx="74" ry="9" fill="#143825" opacity=".5"/><g transform="translate(92 162) scale(${(1.12-p*.45).toFixed(2)})">${sapo(m,deudas.indexOf(m),1)}</g><circle cx="184" cy="98" r="8" fill="#8fdc3c" stroke="#2c5a12" stroke-width="2.5"/>`,...a.v]:a.v,k=m.arte+(deu?p.toFixed(2):'')+fotos.join();if($('zFotos').dataset.k!==k){$('zFotos').dataset.k=k;$('zFotos').innerHTML=fotos.map((f,i)=>{const u=srcFoto(f);return`<figure${u?'':' class="sinfoto"'}>${u?`<img src="${u}" alt="Foto ${i+1} de ${esc(m.nombre)}">`:'<p>Esta foto no está guardada en este navegador.</p>'}<button data-q="${esc(f)}">Quitar foto</button></figure>`}).join('')+vistas.map((v,i)=>`<figure><svg viewBox="0 14 200 172" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${a.n}, vista ${i+1}">${v}</svg></figure>`).join('');lugar()}
 const dias=m.tipo!=='soles';$('zCalBox').hidden=!dias;$('zHistBox').hidden=dias;
 if(dias){const h=new Date();h.setHours(12,0,0,0);const ini=new Date(h);ini.setDate(h.getDate()-28-(h.getDay()+6)%7);const hechos=new Set(de(m.id).map(r=>r.fecha)),f=document.activeElement?.dataset?.d;let t=['L','M','X','J','V','S','D'].map(d=>`<span>${d}</span>`).join('');
  for(let i=0;i<35;i++){const d=new Date(ini);d.setDate(ini.getDate()+i);const q=iso(d);t+=`<button data-d="${q}" aria-pressed="${hechos.has(q)}" aria-label="${leg(q)}" ${d>h?'disabled':''}>${d.getDate()}</button>`}$('zCal').innerHTML=t;if(f)$('zCal').querySelector(`[data-d="${f}"]`)?.focus()}
 else $('zHist').innerHTML=de(m.id).map(r=>`<li><b>${num(r.valor)} soles</b><span>${esc(leg(r.fecha))}${r.nota?' · '+esc(r.nota):''}</span><button class="txt" data-x="${esc(r.id)}">Quitar</button></li>`).join('')||`<li><span>${deu?'Aún no registras pagos aquí. Cada uno encoge al sapo.':'Aún no hay aportes. El primero enciende la primera escama del fruto.'}</span></li>`}
/* Cuota liberada: en la meta, cuánto le llega cada mes; en la deuda pagada, a qué meta pasa su cuota. */
function recibe(m,s){if(m.tipo!=='soles')return'';const l=liberadoPara(m.id,deudas,suma);if(!l.monto)return'';const f=+m.total?m.total-s:0,c=conLiberado(f,l.monto);
 return` Recibe ${num(l.monto)} soles al mes de ${l.de.length===1?'la deuda que pagaste':'las deudas que pagaste'} (${l.de.map(d=>d.nombre).join(', ')}).${c?` Solo con eso, llegas hacia ${c}.`:''}`}
function libre(m){const ok=m.clase==='deuda'&&deudaTerminada(m,suma(m.id))&&+m.cuota>0;$('zLibre').hidden=!ok;if(!ok)return;
 const ops=metas.filter(x=>x.tipo==='soles'&&(x.id===m.destino||!(+x.total&&suma(x.id)>=x.total)));
 $('zLibTxt').textContent=`Tu cuota de ${num(m.cuota)} soles ya está libre. Pásala a:`;
 $('zDest').innerHTML='<option value="">Ninguna meta por ahora</option>'+ops.map(x=>`<option value="${esc(x.id)}">${esc(x.nombre)}</option>`).join('');$('zDest').value=ops.some(x=>x.id===m.destino)?m.destino:''}
$('zDest').onchange=async()=>{const m=actual(),v=$('zDest').value,c=limpia(m),meta=metas.find(x=>x.id===v);
 try{await guardar('metas',m.id,{...c,destino:v||null});toast(meta?`Los ${num(m.cuota)} soles de ${m.nombre} pasan a ${meta.nombre}`:'La cuota libre no va a ninguna meta',()=>guardar('metas',m.id,c))}catch{toast(falla)}};

/* Interés y corona: solo para deudas sin terminar. */
function interes(m){if(pctD(m)>=1)return'';const r=sapoPrincipal(deudas,suma),t=teaDeuda(m);
 if(r.d===m)return` Sapo principal: es tu deuda con más interés, cerca de ${pctTexto(r.tea)} al año. Si te sobra dinero, adelanta pagos aquí primero.`;
 if(r.falta?.length)return` Para coronar al sapo principal (la deuda con más interés), completa en «Editar» el monto prestado y las cuotas de: ${r.falta.map(d=>d.nombre).join(', ')}.`;
 return t?` Interés: cerca de ${pctTexto(t)} al año.`:''}
function lugar(){const f=$('zFotos'),n=f.children.length,i=Math.round(f.scrollLeft/(f.clientWidth||1));$('zPos').textContent=`${i+1} de ${n}`;$('zAnt').hidden=$('zSig').hidden=n<2;return[i,n]}
const mover=d=>{const[i,n]=lugar(),f=$('zFotos');f.scrollTo({left:(i+d+n)%n*f.clientWidth,behavior:quieto?'auto':'smooth'})};
$('zFotos').onscroll=lugar;$('zAnt').onclick=()=>mover(-1);$('zSig').onclick=()=>mover(1);
$('zFotos').onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();mover(e.key==='ArrowRight'?1:-1)}};
const actual=()=>docs.find(x=>x.id===abierta);
$('zVolver').onclick=cerrar;$('zRegar').onclick=()=>regar(actual());$('zEditar').onclick=()=>actual().clase==='deuda'?editarD(actual()):editar(actual());
$('zHist').onclick=async e=>{const r=regs.find(x=>x.id===e.target.dataset.x);if(!r)return;const c=limpia(r);try{await borrar('registros',r.id);toast('Registro quitado',()=>guardar('registros',r.id,c))}catch{toast(falla)}};
$('zCal').onclick=async e=>{const d=e.target.dataset.d,m=actual();if(!d||e.target.disabled)return;const id=m.id+'_'+d,y=regs.some(r=>r.id===id);e.target.disabled=true;try{y?await borrar('registros',id):await guardar('registros',id,{meta:m.id,valor:1,fecha:d,nota:'',ts:Date.now()})}catch{toast(falla)}finally{e.target.disabled=false}};
$('zSubir').onclick=()=>$('zFile').click();
/* Reduce la foto a 1600 px por lado como máximo antes de guardarla. */
async function reducir(f){if(!/^image\//.test(f.type))throw new Error('Elige una imagen JPG, PNG o WebP.');
 const b=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1600/Math.max(b.width,b.height));if(k===1&&f.size<6e5){b.close?.();return f}
 const c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);b.close?.();
 return new Promise((ok,mal)=>c.toBlob(q=>q?ok(q):mal(new Error('No se pudo leer la foto.')),'image/jpeg',.85))}
$('zFile').onchange=async()=>{const f=$('zFile').files[0],m=actual();$('zFile').value='';if(!f||!m)return;toast('Guardando foto…');
 try{const blob=await reducir(f),id=nid();await guardar('fotos',id,{blob,tipo:blob.type});const v=docs.find(x=>x.id===m.id);await guardar('metas',m.id,{...limpia(v),fotos:[id,...(v.fotos||[])]});$('zFotos').scrollLeft=0;toast('Foto agregada')}catch(e){toast(e?.message||'No se pudo guardar la foto.')}};
$('zFotos').onclick=async e=>{const q=e.target.dataset.q,m=actual();if(!q)return;const c=limpia(m);try{await guardar('metas',m.id,{...c,fotos:m.fotos.filter(x=>x!==q)});toast('Foto quitada',()=>guardar('metas',m.id,c))}catch{toast(falla)}};

/* ---------- crear y editar ---------- */
let seguro=false;
function editar(m){editando=m?.id||null;seguro=false;$('mTit').textContent=m?'Editar meta':'Nueva meta';$('mNom').value=m?.nombre||'';$('mTipo').value=m?.tipo||'soles';$('mTipo').disabled=!!(m&&de(m.id).length);$('mMeta').value=m?.total||'';$('mPorque').value=m?.porque||'';$('mArte').value=m?.arte||'ahorro';$('mFin').value=m?.fin||'';$('mErr').hidden=true;$('mBorrar').hidden=!m;$('mBorrar').textContent='Eliminar esta meta';$('dMeta').showModal()}
$('nueva').onclick=()=>editar();
$('fMeta').onsubmit=async e=>{e.preventDefault();const n=$('mNom').value.trim(),q=$('mMeta').value.trim(),t=q?monto(q):null;if(!n)return error('mErr','Ponle un nombre a la meta.');if(q&&!(t>0))return error('mErr','Escribe cuánto quieres lograr, por ejemplo 5000.');if(!q&&$('mTipo').value!=='soles')return error('mErr','Escribe cuántos días quieres cumplir.');
 const v=docs.find(x=>x.id===editando),id=editando||nid();try{await guardar('metas',id,{...(v?limpia(v):{orden:Math.max(0,...docs.map(m=>m.orden||0))+1,fotos:[]}),nombre:n,tipo:$('mTipo').value,total:t,porque:$('mPorque').value.trim(),arte:$('mArte').value,fin:$('mFin').value||null});$('dMeta').close();toast(v?'Meta guardada':'Nueva semilla plantada: '+n)}catch{error('mErr',falla)}};
$('mBorrar').onclick=async()=>{if(!seguro){seguro=true;$('mBorrar').textContent='¿Seguro? Toca otra vez para eliminar la meta';return}const v=docs.find(x=>x.id===editando),c=limpia(v);try{await borrar('metas',v.id);$('dMeta').close();cerrar();toast('Meta eliminada',()=>guardar('metas',v.id,c))}catch{error('mErr',falla)}};
$('mAnios').innerHTML=[1,2,3,4,5].map(a=>`<button type="button" data-a="${a}">${a} ${a===1?'año':'años'}</button>`).join('');
$('mAnios').onclick=e=>{const a=+e.target.dataset.a;if(a)$('mFin').value=iso(enAnios(a))};
function editarD(d){editando=d?.id||null;seguro=false;$('dTit').textContent=d?'Editar deuda':'Nueva deuda';for(const[k,c]of[['dNom','nombre'],['dCuota','cuota'],['dN','cuotas'],['dPrev','previas'],['dPrest','prestado'],['dNota','porque']])$(k).value=d?.[c]??'';$('dArte').value=d?.arte||'prestamo';$('dErr').hidden=true;$('dBorrar').hidden=!d;$('dBorrar').textContent='Eliminar esta deuda';$('dDeuda').showModal()}
$('nuevaD').onclick=()=>editarD();
$('fDeuda').onsubmit=async e=>{e.preventDefault();const n=$('dNom').value.trim(),x={};if(!n)return error('dErr','Ponle un nombre a la deuda.');
 for(const[k,c,ent,t]of[['dCuota','cuota',0,'la cuota'],['dN','cuotas',1,'el total de cuotas'],['dPrev','previas',1,'las cuotas ya pagadas'],['dPrest','prestado',0,'el monto prestado']]){const q=$(k).value.trim();x[c]=q?monto(q):null;if(q&&(!(x[c]>=0)||ent&&x[c]%1||k!=='dPrev'&&!x[c]))return error('dErr',`Revisa ${t}: escribe solo el número.`)}
 if(x.previas!=null&&x.cuotas&&x.previas>x.cuotas)return error('dErr','Las cuotas ya pagadas no pueden ser más que el total.');
 const v=docs.find(q=>q.id===editando),id=editando||nid();try{await guardar('metas',id,{...(v?limpia(v):{orden:Math.max(0,...docs.map(m=>m.orden||0))+1,fotos:[]}),...x,clase:'deuda',tipo:'soles',nombre:n,arte:$('dArte').value,porque:$('dNota').value.trim()});$('dDeuda').close();toast('Deuda guardada')}catch{error('dErr',falla)}};
$('dBorrar').onclick=async()=>{if(!seguro){seguro=true;$('dBorrar').textContent='¿Seguro? Toca otra vez para eliminar la deuda';return}const v=docs.find(x=>x.id===editando),c=limpia(v);try{await borrar('metas',v.id);$('dDeuda').close();cerrar();toast('Deuda eliminada',()=>guardar('metas',v.id,c))}catch{error('dErr',falla)}};
document.querySelectorAll('[data-cerrar]').forEach(b=>b.onclick=()=>b.closest('dialog').close());

/* ---------- gastos fijos ---------- */
let gEdit=null;
function panelGastos(){const t=totalGastos(gastos),cu=deudas.filter(d=>pctD(d)<1).reduce((a,d)=>a+(+d.cuota||0),0);
 $('gSuma').textContent=gastos.length?`${num(t)} soles al mes en gastos fijos.${cu?` Con tus cuotas, salen ${num(t+cu)} soles cada mes.`:''}`:'Anota lo que pagas todos los meses: alquiler, luz, agua, internet, celular. Así sabes cuánto sale antes de ahorrar.';
 $('gLista').innerHTML=gastos.map(g=>`<li><b>${esc(g.nombre)}</b><span>${num(g.monto)} soles</span><button type="button" class="txt" data-e="${esc(g.id)}">Editar</button><button type="button" class="txt" data-x="${esc(g.id)}">Quitar</button></li>`).join('');
 $('gForm').textContent=gEdit?'Cambiar gasto':'Agregar gasto';$('gOk').textContent=gEdit?'Guardar cambio':'Agregar';$('gOtro').hidden=!gEdit}
function limpiarG(){gEdit=null;$('gNom').value=$('gMonto').value='';$('gErr').hidden=true;panelGastos()}
$('bGastos').onclick=()=>{limpiarG();$('dGastos').showModal()};
$('gOtro').onclick=limpiarG;
$('gLista').onclick=async e=>{const ed=gastos.find(g=>g.id===e.target.dataset.e),x=gastos.find(g=>g.id===e.target.dataset.x);
 if(ed){gEdit=ed.id;$('gNom').value=ed.nombre;$('gMonto').value=ed.monto;$('gErr').hidden=true;panelGastos();$('gNom').focus()}
 if(x){const c=limpia(x);try{await borrar('metas',x.id);if(gEdit===x.id)limpiarG();else panelGastos();toast('Gasto quitado: '+x.nombre,async()=>{await guardar('metas',x.id,c);if($('dGastos').open)panelGastos()})}catch{error('gErr',falla)}}};
$('fGastos').onsubmit=async e=>{e.preventDefault();const n=$('gNom').value.trim(),v=monto($('gMonto').value);
 if(!n)return error('gErr','Ponle un nombre al gasto, por ejemplo Internet.');if(!(v>0))return error('gErr','Escribe cuánto pagas al mes, por ejemplo 80.');
 const viejo=docs.find(x=>x.id===gEdit),id=gEdit||nid();$('gOk').disabled=true;
 try{await guardar('metas',id,{...(viejo?limpia(viejo):{orden:Math.max(0,...docs.map(m=>m.orden||0))+1,fotos:[]}),clase:'gasto',tipo:'soles',nombre:n,monto:v});toast(viejo?'Gasto guardado':'Gasto agregado: '+n);limpiarG();$('gNom').focus()}
 catch{error('gErr',falla)}finally{$('gOk').disabled=false}};

/* ---------- toques ---------- */
const tocar=e=>{const f=e.target.closest('.fruto'),r=e.target.closest('.raiz');const d=e.target.closest('.rama');if(f)abrir(metas[+f.dataset.i],f);else if(d)abrir(deudas[+d.dataset.i],d);else if(r)regar(metas[+r.dataset.i])};
$('arbol').addEventListener('click',tocar);
$('arbol').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tocar(e)}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&abierta&&!document.querySelector('dialog[open]'))cerrar()});
const obs=new ResizeObserver(()=>{const w=document.querySelector('main').clientWidth<720;if(w!==ancho){ancho=w;pintar()}});obs.observe(document.querySelector('main'));

/* ---------- copias ---------- */
$('exportar').onclick=async()=>{
 try{const usadas=new Set(docs.flatMap(m=>Array.isArray(m.fotos)?m.fotos:[])),fo={};for(const f of fotos)if(usadas.has(f.id)&&f.blob)fo[f.id]={tipo:f.tipo||f.blob.type,datos:await aB64(f.blob)};
  const c={version:1,exportado:iso(new Date()),metas:docs.map(m=>({...m})),registros:regs.map(r=>({...r})),fotos:fo};
  const u=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=`copia-arbol-${c.exportado}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);
  toast('Copia descargada: '+cuenta(c.metas,c.registros.length,Object.keys(fo).length))}catch{toast('No se pudo crear la copia.')}};
$('importar').onclick=()=>$('iFile').click();
$('iFile').onchange=async()=>{const f=$('iFile').files[0];$('iFile').value='';if(!f)return;
 try{copia=validar(JSON.parse(await f.text()))}catch(e){copia=null;toast(e instanceof SyntaxError?'El archivo no es una copia del árbol: no se pudo leer.':e.message);return}
 if(!docs.length&&!regs.length)return reemplazar().catch(()=>{});
 $('iTxt').textContent=`La copia${copia.exportado?' del '+leg(copia.exportado):''} trae ${cuenta(copia.metas,copia.registros.length,copia.fotos.length)}. Va a reemplazar lo que hay ahora en este navegador: ${cuenta(docs,regs.length,fotos.length)}.`;$('iErr').hidden=true;$('dImportar').showModal()};
$('fImportar').onsubmit=async e=>{e.preventDefault();$('iOk').disabled=true;try{await reemplazar();$('dImportar').close()}catch{error('iErr','No se pudo importar. Tus datos anteriores siguen como estaban.')}finally{$('iOk').disabled=false}};

/* ---------- sincronizar ---------- */
let sync=null,sincronizando=false,otraVez=false,syncT=0,syncError=null,seguroS=false;
const fallaSync=(t,x)=>Object.assign(new Error(t),x);
/* Habla con el servidor de Cloudflare. Sin seguir redirecciones: si la sesión venció, Access respondería con su pantalla de inicio. */
async function api(metodo,ruta,cuerpo){let r;
 try{r=await fetch('api/'+ruta,{method:metodo,headers:cuerpo?{'content-type':'application/json'}:{},body:cuerpo?JSON.stringify(cuerpo):undefined,credentials:'same-origin',redirect:'manual',cache:'no-store'})}
 catch{throw fallaSync('Sin conexión. Se sincroniza solo cuando vuelva el internet.',{red:1})}
 if(r.type==='opaqueredirect'||r.status===401||r.status===403)throw fallaSync('Tu sesión de Cloudflare venció. Toca «Entrar de nuevo con tu correo».',{sesion:1});
 if(r.status===404||r.status===405||r.status===501)throw fallaSync('La sincronización solo funciona en la página publicada en Cloudflare, no en la Mac con el servidor local.',{local:1});
 if(!r.ok)throw fallaSync((await r.json().catch(()=>null))?.error||'El servidor no respondió bien. Inténtalo más tarde.');
 return r.json()}
const hora=t=>{const d=new Date(t),h=d.toLocaleTimeString('es-PE',{hour:'numeric',minute:'2-digit'});return iso(d)===iso(new Date())?'hoy a las '+h:leg(iso(d))+', '+h};
function estadoSync(t){$('sync').textContent=t||(!sync?'Sincronizar':syncError?.red?'Sin conexión':syncError?.sesion?'Entrar de nuevo':syncError?'Revisar sincronización':'Sincronizado')}
async function sincronizar(){if(!sync)return;if(sincronizando){otraVez=true;return}sincronizando=true;clearTimeout(syncT);estadoSync('Sincronizando…');
 try{const r=await cicloSync(sync.llaves,adaptador(sync,()=>{if(abierta){$('zFotos').dataset.k='';detalle()}}),api);syncError=null;sync.ultima=Date.now();await ajustes.put(sync);
  if(r.omitidos.length)toast(`${num(r.omitidos.length)} ${r.omitidos.length===1?'foto es':'fotos son'} demasiado grandes para sincronizar.`);
  if(r.ilegibles)toast('Algunos cambios de la nube no se pudieron leer con tu frase.')}
 catch(e){syncError=e}
 finally{sincronizando=false;estadoSync();if($('dSync').open)panelSync();if(otraVez){otraVez=false;sincronizar()}}}
alCambiar=()=>{if(!sync)return;clearTimeout(syncT);syncT=setTimeout(sincronizar,2500)};
addEventListener('online',()=>sincronizar());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sincronizar()});
function panelSync(){const on=!!sync;$('sOff').hidden=on;$('sInfo').hidden=!on;$('sApagar').hidden=!on;$('sOk').textContent=on?'Sincronizar ahora':'Activar';$('sErr').hidden=!syncError;
 $('sInfo').textContent=on?(sync.ultima?'Última sincronización: '+hora(sync.ultima).replace(/\.$/,'')+'.':'Todavía no se sincroniza.')+' Se sincroniza sola al abrir la página y después de cada cambio.':'';
 if(syncError)$('sErr').textContent=syncError.message;$('sEntrar').hidden=!syncError?.sesion}
$('sync').onclick=()=>{seguroS=false;$('sApagar').textContent='Dejar de sincronizar en este aparato';$('sRepBox').hidden=true;$('sFrase').value=$('sRep').value='';
 if(!globalThis.crypto?.subtle){syncError=fallaSync('Este navegador no permite cifrar aquí. Abre la página publicada (https) o desde http://localhost.')}
 panelSync();$('dSync').showModal();if(!sync)$('sFrase').focus()};
$('sEntrar').onclick=()=>{location.href='api/entrar'};
$('sApagar').onclick=async()=>{if(!seguroS){seguroS=true;$('sApagar').textContent='¿Seguro? Toca otra vez. Tus datos se quedan en este aparato.';return}
 await ajustes.quitar('sync').catch(()=>{});sync=null;syncError=null;estadoSync();$('dSync').close();toast('Sincronización apagada en este aparato')};
$('fSync').onsubmit=async e=>{e.preventDefault();if(sync){sincronizar();return}
 const f=$('sFrase').value,rep=!$('sRepBox').hidden;syncError=null;$('sErr').hidden=true;
 if(!globalThis.crypto?.subtle)return error('sErr','Este navegador no permite cifrar aquí. Abre la página publicada (https) o desde http://localhost.');
 if(f.trim().length<12)return error('sErr','Usa una frase de 12 letras o más. Mejor cuatro palabras que no vayan juntas.');
 if(rep&&$('sRep').value!==f)return error('sErr','Las dos frases no son iguales.');
 $('sOk').disabled=true;$('sOk').textContent='Preparando…';
 try{if(!rep){const st=await api('GET','estado');if(!st.sal){$('sRepBox').hidden=false;$('sRep').focus();return error('sErr','Es la primera vez: repite la frase para confirmarla.')}}
  const{llaves}=await prepararLlaves(f,api);await marcarExistentes();sync={id:'sync',llaves,desde:0};await ajustes.put(sync);
  $('sFrase').value=$('sRep').value='';$('dSync').close();toast('Sincronización activada');sincronizar()}
 catch(x){error('sErr',x.message||'No se pudo activar. Inténtalo otra vez.');$('sEntrar').hidden=!x.sesion}
 finally{$('sOk').disabled=false;if(!sync)$('sOk').textContent='Activar'}};

/* ---------- arranque ---------- */
/* ---------- datos ---------- */
(async()=>{
 try{idb=await abrirIDB();let cs;[docs,regs,fotos,cs]=await Promise.all([...COLS,'cambios'].map(c=>pedir(c,'readonly',s=>s.getAll())));cambios=new Map(cs.map(c=>[c.k,c]));ultimo=Math.max(0,...cs.map(c=>c.cambio));navigator.storage?.persist?.().catch(()=>{})}
 catch{idb=null;avisar('Este navegador no deja guardar aquí: lo que registres se perderá al cerrar. Abre la página desde http://localhost en una ventana normal, no privada.')}
 listo={m:1,r:1};ordenar();pintar();
 if(idb){sync=await ajustes.get('sync').catch(()=>null);if(!sync?.llaves)sync=null;estadoSync();sincronizar()}
 if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){const habia=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(reg=>{reg.onupdatefound=()=>{const n=reg.installing;if(n)n.onstatechange=()=>{if(n.state==='activated'&&habia)toast('Hay una versión nueva de la página. Ciérrala y ábrela otra vez para usarla.')}}}).catch(()=>{})}
})();
