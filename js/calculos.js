/* Cálculos y formatos del árbol.
   No tocan la página ni lo guardado: todo entra por parámetros, para poder probarlos con «node --test pruebas/». */

/* ---------- formatos ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=n=>(+n||0).toLocaleString('es-PE',{maximumFractionDigits:2});
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const deIso=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,b-1,c)};
const leg=s=>deIso(s).toLocaleDateString('es-PE',{day:'numeric',month:'short',year:'numeric'});
const uni=(m,n)=>m.tipo==='soles'?'soles':(n===1?'día':'días');
/* Lee un monto escrito a mano: «1,500», «1.500», «50.5», «20 soles». Devuelve NaN si no es un número. */
const monto=s=>{s=String(s).replace(/\s|soles|s\//gi,'');if(/^\d{1,3}([.,]\d{3})+$/.test(s))s=s.replace(/[.,]/g,'');else s=s.replace(/,(?=\d{3}(\D|$))/g,'').replace(',','.');return /^\d+(\.\d+)?$/.test(s)?Math.round(s*100)/100:NaN};

/* ---------- metas ---------- */
/* s = suma de los registros de la meta o deuda; rs = sus registros, del más nuevo al más viejo */
const sumaDe=(rs,id)=>rs.filter(r=>r.meta===id).reduce((a,r)=>a+(+r.valor||0),0);
const avanceMeta=(m,s)=>Math.min(1,Math.max(0,s/(+m.total||1e12)));
const textoMeta=(m,s)=>+m.total?`${num(s)} de ${num(m.total)} ${uni(m,2)}`:s?`${num(s)} ${uni(m,2)}`:'Monto por definir';

/* ---------- deudas ---------- */
const totalDeuda=d=>(+d.cuota||0)*(+d.cuotas||0);
const pagadoDeuda=(d,s)=>(+d.previas||0)*(+d.cuota||0)+s;
const cuotasHechas=(d,s)=>d.cuota?Math.min(+d.cuotas||1e9,Math.floor(pagadoDeuda(d,s)/d.cuota+.005)):0;
const avanceDeuda=(d,s)=>totalDeuda(d)?Math.min(1,pagadoDeuda(d,s)/totalDeuda(d)):0;
const textoDeuda=(d,s)=>totalDeuda(d)&&d.previas!=null?`${cuotasHechas(d,s)} de ${num(d.cuotas)} cuotas`:d.cuota?`${num(d.cuota)} soles al mes`:'Completa los datos';

/* Interés de una deuda en cuotas mensuales fijas: busca la tasa mensual con la que esas cuotas pagan justo lo prestado.
   Devuelve la tasa anual (0.25 = 25 %), 0 si no hay interés y null si falta la cuota, el total de cuotas o lo prestado. */
function teaDeuda(d){const P=+d.prestado,c=+d.cuota,n=+d.cuotas;if(!(P>0&&c>0&&n>0))return null;if(c*n<=P)return 0;
 const va=r=>c*(1-(1+r)**-n)/r;let a=1e-9,b=1;while(va(b)>P&&b<1e6)b*=2;for(let k=0;k<200;k++){const m=(a+b)/2;va(m)>P?a=m:b=m}return(1+(a+b)/2)**12-1}
const datosCompletos=d=>+d.cuota>0&&+d.cuotas>0&&d.previas!=null&&+d.prestado>0;
/* Sapo principal: entre las deudas sin terminar, la de mayor interés. Solo con dos o más deudas y todas con sus datos completos.
   sumaDe(id) = suma de los pagos registrados. Devuelve {d, tea} o, si no se puede elegir, {falta:[deudas sin datos]}. */
function sapoPrincipal(ds,sumaDe){const vivas=ds.filter(d=>avanceDeuda(d,sumaDe(d.id))<1),falta=vivas.filter(d=>!datosCompletos(d));
 if(vivas.length<2||falta.length)return{falta};
 const con=vivas.map(d=>({d,tea:teaDeuda(d),saldo:totalDeuda(d)-pagadoDeuda(d,sumaDe(d.id))})).sort((x,y)=>y.tea-x.tea||y.saldo-x.saldo);
 return con[0].tea>0?{d:con[0].d,tea:con[0].tea}:{falta:[]}}
const pctTexto=t=>num(Math.round(t*1000)/10)+' %';

/* ---------- cuota liberada ---------- */
/* Al terminar una deuda, su cuota pasa a una meta en soles (d.destino = id de la meta). */
const deudaTerminada=(d,s)=>totalDeuda(d)>0&&avanceDeuda(d,s)>=1;
/* Meta sugerida: la meta en soles sin terminar con la fecha límite más cercana (las sin fecha, al final). */
function siguienteMeta(ms,sumaDe){return ms.filter(m=>m.tipo==='soles'&&!m.clase&&!(+m.total&&sumaDe(m.id)>=m.total))
 .sort((a,b)=>(a.fin?0:1)-(b.fin?0:1)||String(a.fin).localeCompare(String(b.fin))||(a.orden||0)-(b.orden||0))[0]||null}
/* Soles al mes que recibe una meta de deudas ya pagadas. */
function liberadoPara(id,ds,sumaDe){const de=ds.filter(d=>d.destino===id&&deudaTerminada(d,sumaDe(d.id))&&+d.cuota>0);return{monto:de.reduce((a,d)=>a+(+d.cuota),0),de}}
/* Mes en que se llega a una meta solo con lo liberado. */
function conLiberado(falta,porMes,hoy=new Date()){if(!(porMes>0)||!(falta>0))return null;const e=new Date(hoy);e.setDate(1);e.setMonth(e.getMonth()+Math.ceil(falta/porMes));return e.toLocaleDateString('es-PE',{month:'long',year:'numeric'})}

/* ---------- racha y celebración ---------- */
/* Lunes de la semana de una fecha, como número de semana desde 1970 (para contar semanas seguidas). */
const semana=f=>{const d=deIso(f);d.setDate(d.getDate()-(d.getDay()+6)%7);return Math.round(d.getTime()/6048e5)};
/* Racha: semanas seguidas con al menos un registro, contando hasta esta semana.
   Si esta semana aún no hay nada, la racha sigue viva desde la semana pasada (falta = true). mejor = la racha más larga. */
function racha(fechas,hoy=new Date()){const s=new Set(fechas.map(semana)),h=semana(iso(hoy));let n=0,k=s.has(h)?h:h-1;while(s.has(k)){n++;k--}
 let mejor=0,run=0,prev=null;for(const w of[...s].sort((a,b)=>a-b)){run=prev!=null&&w===prev+1?run+1:1;mejor=Math.max(mejor,run);prev=w}
 return{n,falta:n>0&&!s.has(h),mejor}}
const HITOS_RACHA=[4,8,12,26,52];
const hitoRacha=n=>HITOS_RACHA.includes(n)||n>52&&n%52===0;
/* Hito de avance que se cruzó al aportar: 0.25, 0.5, 0.75 o 1; null si ninguno. */
const hitoAvance=(antes,despues)=>[1,.75,.5,.25].find(h=>antes<h&&despues>=h)??null;

/* ---------- gastos fijos ---------- */
/* Lo que sale cada mes: gastos fijos más las cuotas de las deudas que siguen vivas. */
const totalGastos=gs=>gs.reduce((a,g)=>a+(+g.monto||0),0);

/* ---------- tiempo ---------- */
const enAnios=(n,hoy=new Date())=>{const d=new Date(hoy);d.setFullYear(d.getFullYear()+n);return d};
/* Fila de la línea de tiempo: 1 = dentro de un año. 0 = sin fecha. */
const filaAnio=(fin,hoy=new Date())=>fin?Math.max(1,Math.ceil((deIso(fin)-deIso(iso(hoy)))/864e5/365.25-.02)):0;
function estadoDeuda(d,s,hoy=new Date()){const c=+d.cuota||0,n=+d.cuotas||0,q=[];if(!c)q.push('cuánto pagas de cuota');if(!n)q.push('cuántas cuotas son en total');if(d.previas==null)q.push('cuántas ya pagaste');
 let t='';if(c&&n){const f=Math.max(0,n-cuotasHechas(d,s));if(!f)return'Deuda pagada: te tragaste este sapo y ya no ataca a tu árbol.';if(d.previas!=null){const e=new Date(hoy);e.setDate(1);e.setMonth(e.getMonth()+f);t=`Te quedan ${num(f)} cuotas, ${num(Math.max(0,totalDeuda(d)-pagadoDeuda(d,s)))} soles. Al día, terminas hacia ${e.toLocaleDateString('es-PE',{month:'long',year:'numeric'})}.`}if(d.prestado&&totalDeuda(d)>d.prestado)t+=` En total pagas ${num(totalDeuda(d)-d.prestado)} soles de intereses.`}
 return(t+(q.length?' Falta completar en «Editar»: '+q.join(', ')+'.':'')).trim()}
function ritmoMeta(m,s,rs,hoy=new Date()){if(!+m.total)return'Todavía no hay monto. Ponlo en «Editar» y te digo cuánto juntar al mes.';const falta=m.total-s;if(falta<=0)return'Fruto maduro: meta cumplida.';const f=`Te faltan ${num(falta)} ${uni(m,falta)}. `;
 if(m.fin){const d=Math.ceil((deIso(m.fin)-deIso(iso(hoy)))/864e5);if(d<=0)return f+'La fecha límite ya pasó: puedes moverla en «Editar meta».';const mes=d/30.4;
  return f+(m.tipo==='soles'?(mes>1?`Para llegar al ${leg(m.fin)}, junta unos ${num(Math.ceil(falta/mes))} soles al mes.`:`Quedan ${d} días para el ${leg(m.fin)}.`):`Para llegar al ${leg(m.fin)}, cumple unos ${num(Math.ceil(falta/d*70)/10)} días por semana.`)}
 if(rs.length>1){const d=(hoy.getTime()-deIso(rs[rs.length-1].fecha))/864e5;if(d>=14&&s>0){const q=falta/(s/d);return f+(q<60?`A tu ritmo, llegas en unos ${Math.ceil(q)} días.`:`A tu ritmo, llegas en unos ${Math.ceil(q/30.4)} meses.`)}}
 return f+'Con una fecha límite te digo cuánto avanzar cada mes o semana.'}

if(typeof module==='object'&&module.exports)module.exports={esc,num,iso,deIso,leg,uni,monto,sumaDe,avanceMeta,textoMeta,totalDeuda,pagadoDeuda,cuotasHechas,avanceDeuda,textoDeuda,enAnios,filaAnio,estadoDeuda,ritmoMeta,teaDeuda,datosCompletos,sapoPrincipal,pctTexto,totalGastos,deudaTerminada,siguienteMeta,liberadoPara,conLiberado,semana,racha,hitoRacha,hitoAvance};
