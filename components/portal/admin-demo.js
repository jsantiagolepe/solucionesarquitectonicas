/* Interacción de la demo /admin. Se ejecuta una vez en el navegador. */
export default function init() {
  if (window.__ap_admin) return;
  window.__ap_admin = true;
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const M=n=>"$"+Math.round(n).toLocaleString("es-MX");
const K=n=>n>=1e6?"$"+(n/1e6).toFixed(1)+" M":"$"+Math.round(n/1e3)+" k";
const toast=t=>{const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("on"),2400);};
const ini=s=>s.split(" ").filter(w=>w.length>2||/^[A-Z]/.test(w)).slice(0,2).map(w=>w[0]).join("").toUpperCase();
const ico={
 tablero:'<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
 obras:'<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/>',
 modelos:'<path d="M3 10 12 3l9 7"/><path d="M5 9v12h14V9"/><rect x="9" y="13" width="6" height="8"/>',
 inventario:'<path d="M3 11 12 4l9 7v9H3z"/><path d="M8 14h3v3H8zM14 14h2"/><path d="M15 2h5v5"/>',
 clientes:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-6"/>',
 pipeline:'<rect x="3" y="4" width="5" height="16"/><rect x="10" y="4" width="5" height="11"/><rect x="17" y="4" width="4" height="7"/>',
 cuadrillas:'<path d="M4 15a8 8 0 0 1 16 0"/><path d="M2 15h20v3H2zM12 7V4"/>',
 proveedores:'<path d="M2 7h13v10H2zM15 10h4l3 3v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
 materiales:'<rect x="3" y="13" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/><rect x="8" y="4" width="8" height="8"/>',
 comisiones:'<circle cx="12" cy="12" r="9"/><path d="M15 9c0-1-1.3-2-3-2s-3 .9-3 2 1.2 1.8 3 2.2 3 1.1 3 2.3-1.3 2-3 2-3-1-3-2M12 5.5v13"/>'
};
const NAV=[["","Estudio"],["tablero","Tablero"],["obras","Obras","7"],["modelos","Modelos","6"],["inventario","En venta","6"],["clientes","Clientes","12"],["pipeline","Ventas"],["","Operación"],["cuadrillas","Cuadrillas","9"],["proveedores","Proveedores"],["materiales","Materiales"],["comisiones","Comisiones"]];
$("#nav").innerHTML=NAV.map(n=>n[0]?`<a href="#${n[0]}" data-v="${n[0]}"><svg viewBox="0 0 24 24">${ico[n[0]]}</svg>${n[1]}${n[2]?`<em>${n[2]}</em>`:""}</a>`:`<small class="mono">${n[1]}</small>`).join("");
function route(){const v=(location.hash||"#tablero").slice(1);const el=$("#v-"+v)||$("#v-tablero");$$(".view").forEach(x=>x.classList.toggle("on",x===el));$$("#nav a").forEach(a=>a.classList.toggle("on","v-"+a.dataset.v===el.id));document.body.classList.remove("nav-open");scrollTo(0,0);if(el.id==="v-comisiones")setTimeout(drawHB,60);}
addEventListener("hashchange",route);
$("#menu").onclick=()=>document.body.classList.add("nav-open");$("#scrim").onclick=()=>document.body.classList.remove("nav-open");
$("#newBtn").onclick=()=>toast("Nuevo registro · disponible en la versión final");
$("#today").textContent=new Date().toLocaleDateString("es-MX",{weekday:"long",day:"numeric",month:"long"});
const segs=id=>$$("#"+id+" button").forEach(b=>b.addEventListener("click",()=>{$$("#"+id+" button").forEach(x=>x.classList.remove("on"));b.classList.add("on");}));segs("range");

/* ---------------- DATOS ---------------- */
const OBRAS=[
 {n:"Residencia Blanca",c:"Familia Ramírez",img:"/img/blanca-4.webp",e:"Acabados",a:72,p:4150000,g:2780000,r:"Ing. L. Medina",f:"Abr 2027"},
 {n:"Casa Marco Verde",c:"Sofía Delgado",img:"/img/verde-2.webp",e:"Acabados",a:88,p:1980000,g:1610000,r:"Arq. P. Gómez",f:"Feb 2027"},
 {n:"Casa Volado",c:"Héctor y Ana Ruiz",img:"/img/casa-cochera.webp",e:"Obra gris",a:54,p:3600000,g:1720000,r:"Ing. L. Medina",f:"Jul 2027"},
 {n:"Casa Esquina",c:"Grupo Ferrer",img:"/img/casa-esquina.webp",e:"Obra negra",a:31,p:5200000,g:1830000,r:"Arq. P. Gómez",f:"Oct 2027"},
 {n:"Casa Muro",c:"Daniel Castañeda",img:"/img/casa-muro.webp",e:"Obra negra",a:22,p:3300000,g:690000,r:"Ing. R. Silva",f:"Nov 2027"},
 {n:"Casa Patio",c:"Mariana López",img:"/img/casa-un-nivel.webp",e:"Obra gris",a:61,p:2450000,g:1420000,r:"Ing. R. Silva",f:"May 2027"},
 {n:"Interior Piedra",c:"Jorge Villaseñor",img:"/img/piedra-3.webp",e:"Acabados",a:93,p:1350000,g:1180000,r:"Arq. P. Gómez",f:"Ene 2027"}
];
const MODELOS=[
 {n:"Modelo Volado",img:"/img/casa-cochera.webp",m2:220,t:"10×25",rec:3,ban:3.5,precio:3600000,costo:2700000},
 {n:"Modelo Muro",img:"/img/casa-muro.webp",m2:195,t:"9×22",rec:3,ban:2.5,precio:3300000,costo:2480000},
 {n:"Modelo Patio",img:"/img/casa-un-nivel.webp",m2:140,t:"12×20",rec:2,ban:2,precio:2450000,costo:1860000},
 {n:"Modelo Esquina",img:"/img/casa-esquina.webp",m2:280,t:"15×25",rec:4,ban:4.5,precio:5200000,costo:4010000},
 {n:"Modelo Celosía",img:"/img/casa-celosia.webp",m2:175,t:"8×20",rec:3,ban:2.5,precio:2950000,costo:2200000},
 {n:"Modelo Terracota",img:"/img/casa-terracota.webp",m2:117,t:"6.5×18",rec:2,ban:1.5,precio:1650000,costo:1270000}
];
const CLIENTES=[
 ["Familia Ramírez","AP-2026-014","Residencia Blanca","Acabados",72,4150000,1245000,"Karla M.","En obra"],
 ["Sofía Delgado","AP-2026-009","Modelo Patio","Acabados",88,1980000,198000,"Diego R.","En obra"],
 ["Héctor y Ana Ruiz","AP-2026-021","Modelo Volado","Obra gris",54,3600000,1440000,"Karla M.","En obra"],
 ["Grupo Ferrer","AP-2026-025","Modelo Esquina","Obra negra",31,5200000,3380000,"Andrea V.","Atrasado"],
 ["Daniel Castañeda","AP-2026-030","Modelo Muro","Obra negra",22,3300000,2310000,"Diego R.","En obra"],
 ["Mariana López","AP-2026-018","Modelo Patio","Obra gris",61,2450000,735000,"Andrea V.","Atrasado"],
 ["Jorge Villaseñor","AP-2026-011","Interiorismo","Acabados",93,1350000,135000,"Karla M.","En obra"],
 ["Patricia Núñez","AP-2025-031","Modelo Celosía","Entregada",100,2800000,0,"Diego R.","Entregado"],
 ["Luis y Carmen Ortiz","AP-2025-027","Modelo Terracota","Entregada",100,1590000,0,"Andrea V.","Entregado"],
 ["Roberto Alcaraz","AP-2025-019","Remodelación","Entregada",100,860000,0,"Karla M.","Entregado"],
 ["Elena Fuentes","AP-2025-022","Modelo Patio","Entregada",100,2300000,0,"Diego R.","Entregado"],
 ["Miguel Ángel Rosas","AP-2025-015","Modelo Volado","Entregada",100,3450000,0,"Andrea V.","Entregado"]
];
const PIPE={"Prospecto":[["Ana Beltrán","Compra · Casa Marco Verde",1980000],["Ricardo Pineda","Terreno 10×30 · Modelo Volado",3600000],["Laura Chávez","Remodelación de fachada",650000],["Fam. Contreras","Casa a medida · 300 m²",5800000]],
 "Cotización":[["Ivonne Salas","Modelo Celosía",2950000],["Óscar Mendoza","Compra · Residencia Volados · crédito bancario",4850000],["Constructora Real","4 casas Modelo Patio",9800000]],
 "Apartado":[["Tomás Herrera","Modelo Muro · anticipo 10%",3300000],["Grupo Ferrer","Compra · Casa Esquina · apartado",5200000]],
 "En obra":[["Familia Ramírez","Residencia Blanca",4150000],["Grupo Ferrer","Modelo Esquina",5200000]],
 "Entregado":[["Patricia Núñez","Modelo Celosía",2800000]]};
const CREWS=[
 {o:"Albañilería",m:"Mtro. Ramón Ortega",p:8,pago:"$28,500 / semana",ob:"Casa Esquina",s:"En obra",r:5,i:'<path d="M3 20h18M5 20v-6h14v6M8 14V9h8v5"/><path d="m14 4 4 3-2 2"/>'},
 {o:"Albañilería",m:"Mtro. Felipe Cárdenas",p:6,pago:"$21,000 / semana",ob:"Casa Muro",s:"En obra",r:4,i:'<path d="M3 20h18M5 20v-6h14v6M8 14V9h8v5"/><path d="m14 4 4 3-2 2"/>'},
 {o:"Pintura",m:"Pinturas Ávalos",p:4,pago:"$48 / m² mano de obra",ob:"Disponible desde 05 ene",s:"Disponible",r:5,i:'<rect x="4" y="3" width="14" height="6" rx="1"/><path d="M18 6h2v5h-8v3"/><rect x="10" y="14" width="4" height="7"/>'},
 {o:"Impermeabilización",m:"Impercasa Colima",p:3,pago:"$95 / m² sistema 5 años",ob:"Casa Volado",s:"En obra",r:5,i:'<path d="M2 12 12 4l10 8"/><path d="M12 13c-2 3-3 4.2-3 5.5a3 3 0 0 0 6 0c0-1.3-1-2.5-3-5.5z"/>'},
 {o:"Cantería · piedra",m:"Canteros Hnos. Silva",p:3,pago:"$380 / m² colocación",ob:"Residencia Blanca",s:"En obra",r:5,i:'<path d="M3 20 7 9l5 3 4-7 5 15z"/><path d="M7 9l3 11M16 5l-2 15"/>'},
 {o:"Electricidad",m:"Ing. Víctor Pérez",p:2,pago:"$9,800 / semana",ob:"Casa Patio",s:"En obra",r:4,i:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'},
 {o:"Plomería",m:"Hidráulica Medina",p:2,pago:"Por salida · $1,150",ob:"Disponible",s:"Disponible",r:4,i:'<path d="M4 4v6h10v10"/><path d="M14 20h6M10 4h-6"/><circle cx="14" cy="14" r="1"/>'},
 {o:"Herrería y cancelería",m:"Aluminios del Pacífico",p:3,pago:"Por proyecto",ob:"Casa Marco Verde",s:"En obra",r:4,i:'<rect x="4" y="3" width="16" height="18"/><path d="M12 3v18M4 12h16"/>'},
 {o:"Carpintería",m:"Taller Tzalam",p:4,pago:"Por proyecto",ob:"Disponible desde 15 ene",s:"Disponible",r:5,i:'<path d="M3 21 14 10M14 10l3-3 4 4-3 3zM6 18l-3-3"/>'}
];
const PROV=[["Materiales del Valle","Agregados y cementos","30 días","24 h",2860000,5],["Aceros de Occidente","Acero de refuerzo","15 días","48 h",1940000,4],["Blockera La Joya","Block y adocreto","Contado","24 h",860000,4],["Piedras y Mármoles del Sur","Piedra, mármol, cantera","50% anticipo","10 días",1320000,5],["Pinturas y Recubrimientos Colima","Pintura e impermeabilizantes","30 días","24 h",740000,5],["Aluminios del Pacífico","Cancelería y vidrio","50% anticipo","15 días",1180000,4],["Eléctrica Industrial","Material eléctrico","30 días","24 h",630000,4],["Maderas Finas Tzalam","Madera y tableros","Contado","7 días",510000,5]];
const MAT=[["Cemento gris CPC 30R","Bulto 50 kg",289,2.1,"Materiales del Valle","Obra negra","#9A9A96",180],["Varilla corrugada 3/8\"","Pieza 12 m",198,-1.4,"Aceros de Occidente","Obra negra","#6E6255",420],["Block hueco 15×20×40","Pieza",18.5,0,"Blockera La Joya","Obra negra","#B9B6AF",3200],["Arena de río","m³",620,3.0,"Materiales del Valle","Obra negra","#C9B48C",12],["Grava 3/4\"","m³",680,1.2,"Materiales del Valle","Obra negra","#8F8A80",9],["Concreto premezclado f'c 250","m³",2950,1.8,"Materiales del Valle","Obra negra","#A7A6A1",0],["Piedra laja negra","m²",540,0,"Piedras y Mármoles del Sur","Acabados","#2B2724",36],["Mármol travertino 60×120","m²",1180,4.5,"Piedras y Mármoles del Sur","Acabados","#D9CDB8",64],["Pintura vinílica premium","Cubeta 19 L",2390,-2.0,"Pinturas y Recubrimientos Colima","Acabados","#F1EFEA",22],["Impermeabilizante acrílico 5 años","Cubeta 19 L",1890,1.5,"Pinturas y Recubrimientos Colima","Obra gris","#C9463D",15],["Tablaroca 1/2\"","Hoja 1.22×2.44",235,0.8,"Materiales del Valle","Obra gris","#E9E6DF",140],["Cable THW cal. 12","Rollo 100 m",1450,-0.6,"Eléctrica Industrial","Obra gris","#C2483B",18]];
const COM=[["Familia Ramírez","Karla M.",4150000,3,"Pagada"],["Grupo Ferrer","Andrea V.",5200000,3,"Pagada"],["Héctor y Ana Ruiz","Karla M.",3600000,3,"Pendiente"],["Daniel Castañeda","Diego R.",3300000,3,"Pendiente"],["Mariana López","Andrea V.",2450000,3,"Pagada"],["Sofía Delgado","Diego R.",1980000,3,"Pagada"],["Jorge Villaseñor","Karla M.",1350000,4,"Pendiente"],["Tomás Herrera","Diego R.",3300000,1.5,"Anticipo"]];

/* ---------------- TABLERO ---------------- */
const spark=(pts,c)=>{const mx=Math.max(...pts),mn=Math.min(...pts);return `<svg class="sp" viewBox="0 0 80 30"><polyline fill="none" stroke="${c}" stroke-width="1.5" points="${pts.map((p,i)=>`${i*80/(pts.length-1)},${28-(p-mn)/(mx-mn||1)*26}`).join(" ")}"/></svg>`;};
const activos=CLIENTES.filter(c=>c[8]!=="Entregado");
const porCobrar=activos.reduce((a,c)=>a+c[6],0);
$("#kpis").innerHTML=[
 ["Obras activas",OBRAS.length,"2 entregas este trimestre",[3,4,4,5,6,6,7],1],
 ["Ventas 2026",K(CLIENTES.filter(c=>c[1].includes("2026")).reduce((a,c)=>a+c[5],0)),'<span class="up">▲ 18%</span> vs 2025',[10,12,11,15,17,19,22]],
 ["Por cobrar",K(porCobrar),"2 clientes con atraso",[12,11,10,11,10,9.6,9.4]],
 ["Comisiones",K(COM.reduce((a,c)=>a+c[2]*c[3]/100,0)),K(COM.filter(c=>c[4]!=="Pagada").reduce((a,c)=>a+c[2]*c[3]/100,0))+" pendientes",[2,3,3,4,5,5,6]]
].map((k,i)=>`<div class="card kpi ${i===0?"dk":""}"><span class="mono" style="opacity:.6">${k[0]}</span>${spark(k[3],i===0?"#F4F4F4":"#131313")}<b>${k[1]}</b><small>${k[2]}</small></div>`).join("");
const MES=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"],ING=[1.9,2.4,2.1,3.0,2.7,3.4,3.1,3.8,3.3,4.1,3.6,4.4],COS=[1.4,1.8,1.6,2.3,2.0,2.6,2.4,2.9,2.5,3.1,2.7,3.3];
const mx=Math.max(...ING);
$("#chart").innerHTML=MES.map((m,i)=>`<div class="col"><span class="tip">${M(ING[i]*1e6)} · costo ${M(COS[i]*1e6)}</span><div class="b"><i style="height:${(ING[i]-COS[i])/mx*100}%;background:var(--ink);transition-delay:${i*50}ms"></i><i style="height:${COS[i]/mx*100}%;background:var(--wood);transition-delay:${i*50}ms"></i></div><span>${m}</span></div>`).join("");
$("#agenda").innerHTML=[["09:00","Visita de obra","Casa Esquina · colado de losa"],["11:30","Visita a casa en venta","Ana Beltrán · Casa Marco Verde"],["13:00","Proveedor","Piedras y Mármoles · muestras de travertino"],["17:00","Recorrido de entrega","Interior Piedra · Jorge Villaseñor"]].map(a=>`<div><span class="h">${a[0]}</span><span><b>${a[1]}</b><small>${a[2]}</small></span></div>`).join("");
$("#obrasMini").innerHTML=OBRAS.slice(0,3).map(o=>`<a class="card om" href="#obras"><img src="${o.img}" alt=""><div><b>${o.n}</b><small>${o.c} · ${o.e}</small><div class="mini"><i style="transform:scaleX(${o.a/100})"></i></div><span class="mono" style="font-size:.62rem;color:var(--mute)">${o.a}% · entrega ${o.f}</span></div></a>`).join("");
$("#alerts").innerHTML=[["var(--bad)","Grupo Ferrer tiene la estimación 3 vencida por 12 días."],["var(--warn)","Mármol travertino subió 4.5% este mes; actualizar cotizaciones."],["var(--warn)","Quedan 9 m³ de grava en bodega: alcanza para 1 colado."],["var(--ok)","Residencia Volados recibió 3 solicitudes de visita esta semana."],["var(--ok)","Impercasa terminó la azotea de Casa Volado con garantía de 5 años."]].map(a=>`<div style="--c:${a[0]}"><i></i>${a[1]}</div>`).join("");

/* ---------------- OBRAS ---------------- */
function renderObras(f="all"){
 const q=$("#q").value.toLowerCase();
 $("#obras").innerHTML=OBRAS.filter(o=>(f==="all"||o.e===f)&&(o.n+o.c).toLowerCase().includes(q)).map(o=>`<article class="card ob"><div class="ph"><img src="${o.img}" alt="" loading="lazy"><span class="pill ink">${o.e}</span></div><div class="bd"><div><h3>${o.n}</h3><span style="color:var(--mute);font-size:.9rem">${o.c}</span></div>
 <div><div style="display:flex;justify-content:space-between;font-size:.85rem;margin-bottom:.4rem"><span>Avance físico</span><b style="font-weight:500">${o.a}%</b></div><div class="mini"><i style="transform:scaleX(${o.a/100})"></i></div></div>
 <div><div style="display:flex;justify-content:space-between;font-size:.85rem;margin-bottom:.4rem"><span>Ejercido ${M(o.g)}</span><span style="color:var(--mute)">de ${M(o.p)}</span></div><div class="budget"><i style="width:${o.g/o.p*100}%;background:${o.g/o.p>o.a/100+.05?"var(--bad)":"var(--wood)"}"></i></div></div>
 <div class="meta"><div><small>Residente</small>${o.r}</div><div><small>Entrega</small>${o.f}</div></div></div></article>`).join("")||`<p style="color:var(--mute)">Sin resultados.</p>`;
}
$$("#obFilter button").forEach(b=>b.addEventListener("click",()=>{$$("#obFilter button").forEach(x=>x.classList.remove("on"));b.classList.add("on");renderObras(b.dataset.f);}));

/* ---------------- MODELOS ---------------- */
$("#models").innerHTML=MODELOS.map(m=>`<article class="card md"><div class="ph"><img src="${m.img}" alt="${m.n}" loading="lazy"><span class="mono">${Math.round((m.precio-m.costo)/m.precio*100)}% margen</span></div><div class="bd"><h3>${m.n}</h3>
<div class="specs"><div><b>${m.m2}</b><small>m² const.</small></div><div><b>${m.t}</b><small>Terreno</small></div><div><b>${m.rec}</b><small>Recámaras</small></div><div><b>${m.ban}</b><small>Baños</small></div></div>
<div class="price"><div><small class="mono">Precio de venta</small><b>${M(m.precio)}</b></div><div style="text-align:right"><small class="mono">Costo estimado</small><span>${M(m.costo)}</span><small>${M(m.precio/m.m2)} / m²</small></div></div></div></article>`).join("");
$("#addModel").onclick=()=>toast("Alta de modelo · disponible en la versión final");

/* ---------------- CLIENTES ---------------- */
function renderCli(f="all"){
 const q=$("#q").value.toLowerCase();
 $("#cliTable tbody").innerHTML=CLIENTES.filter(c=>(f==="all"||c[8]===f)&&c.join(" ").toLowerCase().includes(q)).map(c=>`<tr><td><div class="who"><span class="a">${ini(c[0])}</span><span>${c[0]}</span></div></td><td class="mono" style="font-size:.72rem;white-space:nowrap">${c[1]}</td><td>${c[2]}</td><td>${c[3]}</td><td><div style="display:flex;align-items:center;gap:.6rem"><div class="mini" style="flex:1"><i style="transform:scaleX(${c[4]/100})"></i></div><span class="mono" style="font-size:.68rem">${c[4]}%</span></div></td><td class="r">${M(c[5])}</td><td class="r">${c[6]?M(c[6]):"—"}</td><td>${c[7]}</td><td><span class="pill ${c[8]==="Atrasado"?"bad":c[8]==="Entregado"?"ok":"ink"}">${c[8]}</span></td></tr>`).join("");
}
$$("#cliFilter button").forEach(b=>b.addEventListener("click",()=>{$$("#cliFilter button").forEach(x=>x.classList.remove("on"));b.classList.add("on");renderCli(b.dataset.f);}));

/* ---------------- PIPELINE ---------------- */
function renderPipe(){
 $("#kanban").innerHTML=Object.entries(PIPE).map(([k,v])=>`<div class="kcol" data-k="${k}"><header><b>${k}</b><small>${v.length} · ${K(v.reduce((a,x)=>a+x[2],0))}</small></header>${v.map((c,i)=>`<div class="kc" draggable="true" data-k="${k}" data-i="${i}"><b>${c[0]}</b><small>${c[1]}</small><div class="f"><span>${M(c[2])}</span><span class="who"><span class="a" style="width:26px;height:26px;font-size:.6rem">${ini(c[0])}</span></span></div></div>`).join("")}</div>`).join("");
 $("#pipeTotal").textContent="Valor en embudo · "+K(Object.values(PIPE).flat().reduce((a,x)=>a+x[2],0));
 let drag=null;
 $$(".kc").forEach(c=>{c.addEventListener("dragstart",()=>{drag=c;c.classList.add("drag");});c.addEventListener("dragend",()=>c.classList.remove("drag"));});
 $$(".kcol").forEach(col=>{col.addEventListener("dragover",e=>{e.preventDefault();col.classList.add("over");});col.addEventListener("dragleave",()=>col.classList.remove("over"));
  col.addEventListener("drop",e=>{e.preventDefault();col.classList.remove("over");if(!drag)return;const from=drag.dataset.k,to=col.dataset.k;if(from===to)return;const it=PIPE[from].splice(+drag.dataset.i,1)[0];PIPE[to].push(it);renderPipe();toast(`${it[0]} → ${to}`);});});
}

/* ---------------- CUADRILLAS ---------------- */
function renderCrews(f="all"){
 $("#crews").innerHTML=CREWS.filter(c=>f==="all"||c.s===f).map(c=>`<article class="card cw"><div class="top"><span class="ic"><svg viewBox="0 0 24 24">${c.i}</svg></span><span class="pill ${c.s==="Disponible"?"ok":"ink"}">${c.s}</span></div><div><span class="mono" style="color:var(--mute)">${c.o}</span><h3>${c.m}</h3></div>
 <div><div class="row"><span>Personal</span><span>${c.p} personas</span></div><div class="row"><span>Pago</span><span>${c.pago}</span></div><div class="row"><span>Obra</span><span>${c.ob}</span></div><div class="row"><span>Calificación</span><span class="stars">${"★".repeat(c.r)}${"☆".repeat(5-c.r)}</span></div></div></article>`).join("");
}
$$("#crewFilter button").forEach(b=>b.addEventListener("click",()=>{$$("#crewFilter button").forEach(x=>x.classList.remove("on"));b.classList.add("on");renderCrews(b.dataset.f);}));

/* ---------------- PROVEEDORES ---------------- */
$("#provTable tbody").innerHTML=PROV.map(p=>`<tr><td><div class="who"><span class="a">${ini(p[0])}</span><span>${p[0]}</span></div></td><td>${p[1]}</td><td>${p[2]}</td><td>${p[3]}</td><td class="r">${M(p[4])}</td><td class="stars">${"★".repeat(p[5])}${"☆".repeat(5-p[5])}</td><td><button class="pill ink prov-c">Cotizar</button></td></tr>`).join("");
$$(".prov-c").forEach(b=>b.addEventListener("click",()=>toast("Solicitud de cotización enviada (demo)")));

/* ---------------- MATERIALES ---------------- */
const cats=["Todos",...new Set(MAT.map(m=>m[5]))];
$("#matFilter").innerHTML=cats.map((c,i)=>`<button class="${i?"":"on"}" data-f="${c}">${c}</button>`).join("");
function renderMat(f="Todos"){
 const q=$("#q").value.toLowerCase();
 $("#matTable tbody").innerHTML=MAT.filter(m=>(f==="Todos"||m[5]===f)&&(m[0]+m[4]).toLowerCase().includes(q)).map(m=>`<tr><td><div class="mi"><span class="sq" style="background:${m[6]}"></span><span>${m[0]}</span></div></td><td style="color:var(--mute)">${m[1]}</td><td class="r">$${m[2].toLocaleString("es-MX",{minimumFractionDigits:m[2]%1?2:0})}</td><td class="r chg ${m[3]>0?"up":m[3]<0?"dn":""}">${m[3]>0?"▲":m[3]<0?"▼":"–"} ${Math.abs(m[3]).toFixed(1)}%</td><td>${m[4]}</td><td><span class="stock"><span class="pill ${m[7]===0?"ink":m[7]<15?"warn":"ok"}">${m[7]===0?"Sobre pedido":m[7]+" en bodega"}</span></span></td></tr>`).join("");
}
$("#matFilter").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$$("#matFilter button").forEach(x=>x.classList.remove("on"));b.classList.add("on");renderMat(b.dataset.f);});
function calc(){
 const a=Math.max(0,+$("#m2").value||0),pz=a*12.5*1.05,mort=a*0.022,cem=mort*7.5,ar=mort*1.1;
 const costo=pz*MAT[2][2]+cem*MAT[0][2]+ar*MAT[3][2];
 $("#res").innerHTML=[["Block",Math.ceil(pz).toLocaleString("es-MX")+" pzas"],["Cemento",Math.ceil(cem)+" bultos"],["Arena",ar.toFixed(1)+" m³"],["Costo de material",M(costo)]].map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join("");
}
$("#m2").addEventListener("input",calc);$("#blk").addEventListener("change",calc);

/* ---------------- COMISIONES ---------------- */
const ases=[...new Set(COM.map(c=>c[1]))];
function drawHB(){
 const tot=ases.map(a=>{const r=COM.filter(c=>c[1]===a);return[a,r.filter(c=>c[4]==="Pagada").reduce((s,c)=>s+c[2]*c[3]/100,0),r.filter(c=>c[4]!=="Pagada").reduce((s,c)=>s+c[2]*c[3]/100,0)];});
 const mxc=Math.max(...tot.map(t=>t[1]+t[2]));
 $("#hb").innerHTML=tot.map(t=>`<div><span>${t[0]}</span><span class="tr"><i data-w="${t[1]/mxc*100}"></i><i data-w="${t[2]/mxc*100}" style="left:${t[1]/mxc*100}%"></i></span><b>${K(t[1]+t[2])}</b></div>`).join("");
 requestAnimationFrame(()=>$$("#hb i").forEach(i=>i.style.width=i.dataset.w+"%"));
 $("#comTable tbody").innerHTML=COM.map(c=>`<tr><td>${c[0]}</td><td>${c[1]}</td><td class="r">${M(c[2])}</td><td class="r">${c[3]}%</td><td class="r">${M(c[2]*c[3]/100)}</td><td><span class="pill ${c[4]==="Pagada"?"ok":"warn"}">${c[4]}</span></td></tr>`).join("");
}
$("#payCom").onclick=()=>{COM.forEach(c=>c[4]="Pagada");drawHB();toast("Comisiones marcadas como pagadas (demo)");};


/* ---------------- INVENTARIO ---------------- */
const INV=[
 {n:"Residencia Volados",code:"AP-V-01",img:"/img/obra-2.webp",st:"Disponible",p:4850000,c:3620000,dias:38,int:14,vis:6,who:""},
 {n:"Casa Marco Verde",code:"AP-V-02",img:"/img/verde-2.webp",st:"Disponible",p:1980000,c:1480000,dias:21,int:22,vis:9,who:""},
 {n:"Casa Volado",code:"AP-V-03",img:"/img/casa-cochera.webp",st:"Preventa",p:3420000,c:2700000,dias:64,int:18,vis:4,who:""},
 {n:"Casa Patio",code:"AP-V-04",img:"/img/casa-un-nivel.webp",st:"Preventa",p:2310000,c:1860000,dias:12,int:7,vis:2,who:""},
 {n:"Casa Esquina",code:"AP-V-05",img:"/img/casa-esquina.webp",st:"Apartada",p:5200000,c:4010000,dias:45,int:11,vis:5,who:"Grupo Ferrer"},
 {n:"Residencia Blanca",code:"AP-V-06",img:"/img/blanca-4.webp",st:"Vendida",p:4150000,c:3100000,dias:57,int:16,vis:7,who:"Familia Ramírez"}
];
const stC={Disponible:"ok",Preventa:"warn",Apartada:"ink",Vendida:"bad"};
const venta=INV.filter(h=>h.st==="Disponible"||h.st==="Preventa");
$("#invK").innerHTML=[["Inventario a la venta",venta.length+" casas",K(venta.reduce((a,h)=>a+h.p,0))+" en valor"],["Interesados",INV.reduce((a,h)=>a+h.int,0),"Desde la página y WhatsApp"],["Días promedio en venta",Math.round(INV.reduce((a,h)=>a+h.dias,0)/INV.length),"Meta: menos de 60"],["Utilidad esperada",K(INV.reduce((a,h)=>a+h.p-h.c,0)),"Sobre inventario total"]]
 .map((k,i)=>`<div class="card kpi ${i===0?"dk":""}"><span class="mono" style="opacity:.6">${k[0]}</span><b>${k[1]}</b><small>${k[2]}</small></div>`).join("");
function renderInv(f="all"){
 const q=$("#q").value.toLowerCase();
 $("#inv").innerHTML=INV.filter(h=>(f==="all"||h.st===f)&&(h.n+h.code+h.who).toLowerCase().includes(q)).map(h=>`<article class="card iv"><div class="ph"><img src="${h.img}" alt="" loading="lazy"><span class="pill ${stC[h.st]}">${h.st}</span><span class="code mono">${h.code}</span></div><div class="bd">
 <div><h3>${h.n}</h3>${h.who?`<span style="color:var(--mute);font-size:.88rem">${h.st==="Vendida"?"Comprador":"Apartada por"}: ${h.who}</span>`:`<span style="color:var(--mute);font-size:.88rem">Sin apartar</span>`}</div>
 <div class="pr"><b>${M(h.p)}</b><span class="mono" style="color:var(--mute);font-size:.62rem">Margen ${Math.round((h.p-h.c)/h.p*100)}%</span></div>
 <div class="st4"><div><b>${h.dias}</b><small>Días</small></div><div><b>${h.int}</b><small>Interesados</small></div><div><b>${h.vis}</b><small>Visitas</small></div><div><b>${K(h.p-h.c)}</b><small>Utilidad</small></div></div>
 <div class="act">${h.st==="Vendida"?`<button class="inv-a" data-m="Abrir expediente de escrituración">Expediente</button><button class="inv-a" data-m="Abrir portal del cliente">Portal</button>`:`<button class="inv-a" data-m="Ficha compartida por WhatsApp (demo)">Compartir ficha</button><button class="inv-a" data-m="Visita agendada (demo)">Agendar visita</button><button class="inv-a" data-m="Precio actualizado en la página (demo)">Editar precio</button>`}</div></div></article>`).join("")||`<p style="color:var(--mute)">Sin resultados.</p>`;
 $$(".inv-a").forEach(b=>b.addEventListener("click",()=>toast(b.dataset.m)));
}
$$("#invFilter button").forEach(b=>b.addEventListener("click",()=>{$$("#invFilter button").forEach(x=>x.classList.remove("on"));b.classList.add("on");renderInv(b.dataset.f);}));

/* ---------------- búsqueda global ---------------- */
$("#q").addEventListener("input",()=>{renderObras($("#obFilter .on").dataset.f);renderInv($("#invFilter .on").dataset.f);renderCli($("#cliFilter .on").dataset.f);renderMat($("#matFilter .on").dataset.f);
 const v=location.hash.slice(1);if(!["obras","clientes","materiales"].includes(v)&&$("#q").value.length>1)location.hash="clientes";});

renderObras();renderInv();renderCli();renderPipe();renderCrews();renderMat();calc();drawHB();route();
}
}
