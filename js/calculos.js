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

if(typeof module==='object'&&module.exports)module.exports={esc,num,iso,deIso,leg,uni,monto,sumaDe,avanceMeta,textoMeta,totalDeuda,pagadoDeuda,cuotasHechas,avanceDeuda,textoDeuda,enAnios,filaAnio,estadoDeuda,ritmoMeta};
