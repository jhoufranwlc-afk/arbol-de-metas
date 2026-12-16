/* Pruebas de los cálculos del árbol. Datos inventados.
   Correr con:  node --test pruebas/
   Usa el probador que ya trae Node; no hace falta instalar nada. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const c=require('../js/calculos.js');

const HOY=new Date(2026,11,15,10,0); // 15 de diciembre de 2026, fija para que las pruebas no dependan del día
const reg=(meta,valor,fecha)=>({id:meta+fecha+valor,meta,valor,fecha,nota:'',ts:1});

test('números con coma de miles y la palabra soles', ()=>{
 assert.equal(c.num(35000),'35,000');
 assert.equal(c.num(1234.5),'1,234.5');
 assert.equal(c.num(null),'0');
 assert.equal(c.textoMeta({tipo:'soles',total:1000},250),'250 de 1,000 soles');
 assert.ok(!c.textoMeta({tipo:'soles',total:1000},250).includes('S/'));
});

test('suma de registros: solo los de esa meta', ()=>{
 const rs=[reg('a',100,'2026-12-01'),reg('b',999,'2026-12-01'),reg('a',50.5,'2026-12-02'),reg('a','20','2026-12-03')];
 assert.equal(c.sumaDe(rs,'a'),170.5);
 assert.equal(c.sumaDe(rs,'z'),0);
});

test('avance de una meta = suma / total, entre 0 y 1', ()=>{
 assert.equal(c.avanceMeta({total:1000},250),.25);
 assert.equal(c.avanceMeta({total:1000},1500),1);
 assert.equal(c.avanceMeta({total:1000},0),0);
 assert.ok(c.avanceMeta({total:null},300)<1e-6,'sin total casi no avanza');
});

test('texto de una meta con total por definir', ()=>{
 assert.equal(c.textoMeta({tipo:'soles',total:null},0),'Monto por definir');
 assert.equal(c.textoMeta({tipo:'soles',total:null},80),'80 soles');
 assert.equal(c.textoMeta({tipo:'dias',total:30},1),'1 de 30 días');
});

test('deuda: pagado = previas × cuota + registros; total = cuota × cuotas', ()=>{
 const d={cuota:100,cuotas:20,previas:5};
 assert.equal(c.pagadoDeuda(d,100),600);
 assert.equal(c.totalDeuda(d),2000);
 assert.equal(c.cuotasHechas(d,100),6);
 assert.equal(c.avanceDeuda(d,100),.3);
 assert.equal(c.textoDeuda(d,100),'6 de 20 cuotas');
 assert.equal(c.avanceDeuda(d,99999),1,'no pasa de 100 %');
});

test('deuda: null es «no lo sé», no cero, y no se modifica', ()=>{
 const d={cuota:100,cuotas:20,previas:null,prestado:null};
 assert.equal(c.pagadoDeuda(d,300),300);
 assert.equal(c.textoDeuda(d,300),'100 soles al mes');
 assert.equal(d.previas,null);
 const sin={cuota:null,cuotas:null,previas:null};
 assert.equal(c.cuotasHechas(sin,0),0);
 assert.equal(c.avanceDeuda(sin,0),0);
 assert.equal(c.textoDeuda(sin,0),'Completa los datos');
});

test('deuda: cuotas con decimales se cuentan bien', ()=>{
 assert.equal(c.cuotasHechas({cuota:33.33,cuotas:10,previas:0},33.33*3),3);
 assert.equal(c.cuotasHechas({cuota:10.1,cuotas:10,previas:7},0),7);
});

test('fila de la línea de tiempo según la fecha límite', ()=>{
 assert.equal(c.filaAnio(null,HOY),0);
 assert.equal(c.filaAnio('2027-03-01',HOY),1);
 assert.equal(c.filaAnio('2027-12-15',HOY),1);
 assert.equal(c.filaAnio('2028-12-14',HOY),2);
 assert.equal(c.filaAnio('2031-12-14',HOY),5);
 assert.equal(c.filaAnio('2020-01-01',HOY),1,'una fecha pasada queda en el primer año');
 assert.equal(c.iso(c.enAnios(1,HOY)),'2027-12-15');
});

test('cuánto avanzar: soles por mes y días por semana', ()=>{
 assert.equal(c.ritmoMeta({tipo:'soles',total:1000,fin:'2027-12-14'},400,[],HOY),'Te faltan 600 soles. Para llegar al 14 dic. 2027, junta unos 51 soles al mes.');
 assert.equal(c.ritmoMeta({tipo:'dias',total:100,fin:'2027-12-14'},1,[],HOY),'Te faltan 99 días. Para llegar al 14 dic. 2027, cumple unos 2 días por semana.');
 assert.equal(c.ritmoMeta({tipo:'soles',total:500,fin:'2026-12-30'},100,[],HOY),'Te faltan 400 soles. Quedan 15 días para el 30 dic. 2026.');
 assert.equal(c.ritmoMeta({tipo:'soles',total:500,fin:'2026-12-01'},100,[],HOY),'Te faltan 400 soles. La fecha límite ya pasó: puedes moverla en «Editar meta».');
});

test('cuánto avanzar: casos sin fecha, sin monto o cumplida', ()=>{
 assert.match(c.ritmoMeta({tipo:'soles',total:null},50,[],HOY),/^Todavía no hay monto/);
 assert.equal(c.ritmoMeta({tipo:'soles',total:300},300,[],HOY),'Fruto maduro: meta cumplida.');
 const rs=[reg('i',30,'2026-11-20'),reg('i',50,'2026-10-01')];
 assert.equal(c.ritmoMeta({tipo:'soles',total:300,fin:null},80,rs,HOY),'Te faltan 220 soles. A tu ritmo, llegas en unos 7 meses.');
 assert.equal(c.ritmoMeta({tipo:'soles',total:300,fin:null},80,rs.slice(0,1),HOY),'Te faltan 220 soles. Con una fecha límite te digo cuánto avanzar cada mes o semana.');
});

test('estado de una deuda', ()=>{
 assert.equal(c.estadoDeuda({cuota:100,cuotas:20,previas:5,prestado:1500},100,HOY),'Te quedan 14 cuotas, 1,400 soles. Al día, terminas hacia febrero de 2028. En total pagas 500 soles de intereses.');
 assert.equal(c.estadoDeuda({cuota:10,cuotas:3,previas:3},0,HOY),'Deuda pagada: te tragaste este sapo y ya no ataca a tu árbol.');
 assert.equal(c.estadoDeuda({cuota:50,cuotas:72,previas:null},0,HOY),'Falta completar en «Editar»: cuántas ya pagaste.');
 assert.equal(c.estadoDeuda({cuota:null,cuotas:null,previas:null,prestado:500},0,HOY),'Falta completar en «Editar»: cuánto pagas de cuota, cuántas cuotas son en total, cuántas ya pagaste.');
});

test('leer montos escritos a mano', ()=>{
 assert.equal(c.monto('1,500'),1500);
 assert.equal(c.monto('1.500'),1500);
 assert.equal(c.monto('1,234.56'),1234.56);
 assert.equal(c.monto('50.5'),50.5);
 assert.equal(c.monto('12,5'),12.5);
 assert.equal(c.monto('20 soles'),20);
 assert.equal(c.monto('S/ 30'),30);
 assert.ok(Number.isNaN(c.monto('abc')));
 assert.ok(Number.isNaN(c.monto('')));
});

test('interés de una deuda: tasa anual a partir de lo prestado, la cuota y las cuotas', ()=>{
 // préstamo de 1,000 a 12 cuotas de 100: unos 35 % al año (2.9 % al mes)
 const t=c.teaDeuda({prestado:1000,cuota:100,cuotas:12});
 assert.ok(t>.40&&t<.43,'tasa '+t);
 assert.equal(c.teaDeuda({prestado:1200,cuota:100,cuotas:12}),0);
 assert.equal(c.teaDeuda({cuota:100,cuotas:12}),null);
 assert.equal(c.teaDeuda({prestado:1000,cuota:null,cuotas:12}),null);
});

test('sapo principal: la deuda con más interés, solo con datos completos', ()=>{
 const a={id:'a',nombre:'A',prestado:1000,cuota:100,cuotas:12,previas:0},b={id:'b',nombre:'B',prestado:1000,cuota:95,cuotas:12,previas:0};
 const nada=()=>0;
 assert.equal(c.sapoPrincipal([a,b],nada).d,a);
 assert.equal(c.sapoPrincipal([a],nada).d,undefined,'con una sola deuda no hay corona');
 const sinDato={...b,prestado:null};
 const r=c.sapoPrincipal([a,sinDato],nada);
 assert.equal(r.d,undefined);assert.deepEqual(r.falta,[sinDato]);
 // una deuda ya pagada no cuenta
 const pagada={...a,id:'p',previas:12};
 assert.equal(c.sapoPrincipal([pagada,b,{...b,id:'c',cuota:90}],nada).d.id,'b');
 // sin intereses no hay corona
 assert.equal(c.sapoPrincipal([{...a,prestado:1200},{...b,prestado:1140}],nada).d,undefined);
});

test('gastos fijos: suma de lo que sale cada mes', ()=>{
 assert.equal(c.totalGastos([{monto:80},{monto:45.5},{monto:null}]),125.5);
 assert.equal(c.totalGastos([]),0);
});

test('cuota liberada: la deuda pagada pasa su cuota a una meta', ()=>{
 const pagada={id:'d',clase:'deuda',nombre:'D',cuota:200,cuotas:10,previas:10,destino:'m2'},viva={id:'v',clase:'deuda',cuota:100,cuotas:10,previas:2,destino:'m2'};
 const nada=()=>0;
 assert.equal(c.deudaTerminada(pagada,0),true);
 assert.equal(c.deudaTerminada(viva,0),false);
 const l=c.liberadoPara('m2',[pagada,viva],nada);
 assert.equal(l.monto,200,'solo cuenta la deuda ya pagada');assert.deepEqual(l.de,[pagada]);
 assert.equal(c.liberadoPara('otra',[pagada],nada).monto,0);
 const ms=[{id:'a',tipo:'soles',total:100,orden:1},{id:'b',tipo:'soles',total:500,fin:'2028-01-01',orden:2},{id:'c',tipo:'soles',total:500,fin:'2027-06-01',orden:3},{id:'e',tipo:'dias',total:30,fin:'2026-12-30'}];
 assert.equal(c.siguienteMeta(ms,nada).id,'c','la de fecha más cercana, solo en soles');
 assert.equal(c.siguienteMeta(ms,id=>id==='c'?500:0).id,'b','salta las metas cumplidas');
 assert.equal(c.conLiberado(1000,200,HOY),'mayo de 2027');
 assert.equal(c.conLiberado(0,200,HOY),null);
});

test('racha: semanas seguidas con algún registro', ()=>{
 // HOY = martes 15 de diciembre de 2026; su semana empieza el lunes 14
 assert.deepEqual(c.racha([],HOY),{n:0,falta:false,mejor:0});
 assert.deepEqual(c.racha(['2026-12-14','2026-12-08','2026-12-01'],HOY),{n:3,falta:false,mejor:3});
 // esta semana todavía sin registro: la racha sigue viva desde la pasada
 assert.deepEqual(c.racha(['2026-12-08','2026-12-03'],HOY),{n:2,falta:true,mejor:2});
 // una semana sin nada corta la racha
 assert.deepEqual(c.racha(['2026-12-15','2026-12-01','2026-11-24','2026-11-17'],HOY),{n:1,falta:false,mejor:3});
 // dos registros en la misma semana cuentan una vez; domingo y lunes son semanas distintas
 assert.equal(c.racha(['2026-12-14','2026-12-13','2026-12-13'],HOY).n,2);
 assert.equal(c.hitoRacha(4),true);assert.equal(c.hitoRacha(5),false);assert.equal(c.hitoRacha(104),true);
});

test('celebración: hitos de avance de una meta', ()=>{
 assert.equal(c.hitoAvance(.2,.3),.25);
 assert.equal(c.hitoAvance(.2,.8),.75,'si salta varios, celebra el más alto');
 assert.equal(c.hitoAvance(.9,1),1);
 assert.equal(c.hitoAvance(.3,.4),null);
 assert.equal(c.hitoAvance(1,1),null);
});
