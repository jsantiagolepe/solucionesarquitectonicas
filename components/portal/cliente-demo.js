/* Interacción de la demo /cliente. Se ejecuta una vez en el navegador. */
export default function init() {
  if (window.__ap_cliente) return;
  window.__ap_cliente = true;
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const money=n=>"$"+n.toLocaleString("es-MX");
const toast=t=>{const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("on"),2600);};
const AVANCE=72;

/* ---------- etapas ---------- */
const ETAPAS=[
 {n:"Anteproyecto",f:"Feb 2026",s:"done",img:"/img/plano-planta-baja.webp",d:"Programa arquitectónico, zonificación y primeras propuestas de fachada hasta aprobar el concepto.",t:[["Levantamiento del terreno",1],["Programa de necesidades",1],["Propuesta de distribución",1],["Concepto aprobado",1]]},
 {n:"Proyecto ejecutivo",f:"Mar 2026",s:"done",img:"/img/casa-cochera.webp",d:"Planos arquitectónicos, estructurales e instalaciones; renders finales y presupuesto cerrado.",t:[["Planos arquitectónicos",1],["Cálculo estructural",1],["Instalaciones",1],["Renders finales",1]]},
 {n:"Licencias y permisos",f:"Abr 2026",s:"done",img:"/img/plano-planta-baja.webp",d:"Alineamiento y número oficial, factibilidades y licencia de construcción municipal.",t:[["Alineamiento y número oficial",1],["Factibilidad de agua",1],["Licencia de construcción",1]]},
 {n:"Cimentación",f:"May 2026",s:"done",img:"/img/obra-2.webp",d:"Trazo, excavación, plantilla, zapatas corridas y cadenas de desplante.",t:[["Trazo y nivelación",1],["Excavación",1],["Zapatas y contratrabes",1],["Impermeabilización de cimientos",1]]},
 {n:"Obra negra",f:"Jun – Sep 2026",s:"done",img:"/img/obra-1.webp",d:"Muros de block, castillos, cadenas y losas de entrepiso y azotea.",t:[["Muros planta baja",1],["Losa de entrepiso",1],["Muros planta alta",1],["Losa de azotea",1]]},
 {n:"Obra gris",f:"Oct – Nov 2026",s:"done",img:"/img/verde-3.webp",d:"Aplanados, ranurado e instalaciones eléctricas, hidráulicas y sanitarias ocultas.",t:[["Aplanados interiores",1],["Instalación eléctrica",1],["Hidrosanitaria",1],["Impermeabilizante en azotea",1]]},
 {n:"Acabados",f:"Dic 2026 – Mar 2027",s:"now",img:"/img/piedra-3.webp",d:"Pisos, recubrimientos, muro de piedra, escalera, plafones, carpintería y pintura.",t:[["Pisos de mármol",1],["Muro de piedra laja",1],["Escalera y barandal de vidrio",1],["Plafón de madera en doble altura",0],["Carpintería de cocina",0],["Pintura final",0]]},
 {n:"Exteriores",f:"Mar 2027",s:"todo",img:"/img/blanca-1.webp",d:"Fachada, cancelería, iluminación exterior, jardinería y cochera.",t:[["Cancelería y vidrios",0],["Iluminación de fachada",0],["Jardín y riego",0]]},
 {n:"Entrega",f:"Abr 2027",s:"todo",img:"/img/blanca-2.webp",d:"Limpieza fina, revisión punto por punto contigo y entrega de llaves, manuales y garantías.",t:[["Recorrido de revisión",0],["Atención de detalles",0],["Entrega de llaves",0]]},
 {n:"Escrituración",f:"May 2027",s:"todo",img:"/img/blanca-3.webp",d:"Avalúo, certificados, firma ante notario e inscripción en el Registro Público.",t:[["Avalúo",0],["Firma ante notario",0],["Inscripción en el Registro Público",0]]}
];
$("#tlRow").insertAdjacentHTML("beforeend",ETAPAS.map((e,i)=>`<button class="st ${e.s}" data-i="${i}"><span class="node">${e.s==="done"?"✓":String(i+1).padStart(2,"0")}</span><h4>${e.n}</h4><small class="mono">${e.f}</small></button>`).join(""));
function showStage(i){
  const e=ETAPAS[i];$$(".st").forEach(s=>s.classList.toggle("sel",+s.dataset.i===i));
  const done=e.t.filter(t=>t[1]).length;
  $("#tlDetail").innerHTML=`<div><span class="mono" style="color:var(--mute)">Etapa ${String(i+1).padStart(2,"0")} · ${e.f}</span><h3 style="margin-top:.8rem">${e.n} <span class="serif">${e.s==="done"?"terminada.":e.s==="now"?"en curso.":"por venir."}</span></h3><p>${e.d}</p>
  <ul class="tasks">${e.t.map(t=>`<li class="${t[1]?"y":""}"><span><span class="ck">${t[1]?"✓":""}</span>${t[0]}</span><span class="pill ${t[1]?"ok":e.s==="now"?"warn":"ink"}">${t[1]?"Listo":e.s==="now"?"En proceso":"Pendiente"}</span></li>`).join("")}</ul>
  <p class="mono" style="margin-top:1rem;color:var(--mute)">${done} de ${e.t.length} actividades</p></div>
  <div class="tl-img"><img src="${e.img}" alt="${e.n}"></div>`;
}
$$(".st").forEach(s=>s.addEventListener("click",()=>showStage(+s.dataset.i)));
showStage(6);

/* ---------- avance por partida + galería ---------- */
const PART=[["Cimentación y estructura",100],["Albañilería",100],["Instalación hidrosanitaria",95],["Instalación eléctrica",88],["Aplanados y yesos",96],["Pisos y recubrimientos",62],["Muro de piedra y fachadas",70],["Escalera y barandales",80],["Carpintería",25],["Pintura",15],["Cancelería",10],["Jardinería",0]];
$("#bars").innerHTML=PART.map(p=>`<li class="${p[1]<100?"part":""}"><span>${p[0]}</span><b>${p[1]}%</b><span class="tr"><i data-v="${p[1]/100}"></i></span></li>`).join("");
const WEEKS=[["/img/piedra-1.webp","Escalera y barandal","Sem 34"],["/img/piedra-5.webp","Doble altura y plafón","Sem 34"],["/img/piedra-4.webp","Muro de piedra laja","Sem 33"],["/img/piedra-3.webp","Nicho del recibidor","Sem 32"],["/img/verde-5.webp","Alacena y cocina","Sem 31"],["/img/blanca-1.webp","Fachada principal","Sem 30"]];
$("#thumbs").innerHTML=WEEKS.map((w,i)=>`<button data-i="${i}" class="${i?"":"on"}"><img src="${w[0]}" alt=""></button>`).join("");
function week(i){const w=WEEKS[i];$("#weekImg").src=w[0];$("#weekCap").textContent=w[1];$("#weekN").textContent=w[2];$$("#thumbs button").forEach((b,k)=>b.classList.toggle("on",k===i));}
$$("#thumbs button").forEach(b=>b.addEventListener("click",()=>week(+b.dataset.i)));week(0);
$("#week").addEventListener("click",()=>{$("#lbImg").src=$("#weekImg").src;$("#lb").classList.add("on");});
$("#lb").addEventListener("click",()=>$("#lb").classList.remove("on"));

/* ---------- planos ---------- */
const altaSVG=`<svg class="pl" viewBox="0 0 520 640"><g class="t"><line x1="40" y1="20" x2="40" y2="620"/><line x1="300" y1="20" x2="300" y2="620"/><line x1="480" y1="20" x2="480" y2="620"/><line x1="20" y1="60" x2="500" y2="60"/><line x1="20" y1="330" x2="500" y2="330"/><line x1="20" y1="600" x2="500" y2="600"/></g>
<g>${[[40,"A"],[300,"B"],[480,"C"]].map(a=>`<circle cx="${a[0]}" cy="20" r="12" fill="#fff" stroke="#222"/><text x="${a[0]-4}" y="24">${a[1]}</text>`).join("")}${[[60,"1"],[330,"2"],[600,"3"]].map(a=>`<circle cx="500" cy="${a[0]}" r="12" fill="#fff" stroke="#222"/><text x="496" y="${a[0]+4}">${a[1]}</text>`).join("")}</g>
<rect class="w" x="40" y="60" width="440" height="540"/><line class="w" x1="300" y1="60" x2="300" y2="330"/><line class="w" x1="40" y1="330" x2="480" y2="330"/><line class="w" x1="200" y1="330" x2="200" y2="600"/><line class="w" x1="300" y1="430" x2="480" y2="430"/>
<text x="110" y="200">RECÁMARA PRINCIPAL</text><text x="110" y="216">4.80 × 5.10</text><text x="345" y="200">VESTIDOR</text><text x="345" y="216">+ BAÑO</text><text x="80" y="470">RECÁMARA 2</text><text x="225" y="390">DOBLE</text><text x="225" y="406">ALTURA</text><text x="350" y="520">RECÁMARA 3</text><text x="350" y="385">BAÑO</text>
<path d="M300 330 A40 40 0 0 1 260 370" fill="none" stroke="#999"/><path d="M200 470 A40 40 0 0 0 240 510" fill="none" stroke="#999"/>
<line x1="200" y1="340" x2="300" y2="420" stroke="#bbb"/><line x1="300" y1="340" x2="200" y2="420" stroke="#bbb"/>
<text x="180" y="632" style="font-size:13px">PLANTA ALTA ARQUITECTÓNICA</text></svg>`;
const elecSVG=`<svg class="pl" viewBox="0 0 520 640"><rect class="w" x="40" y="60" width="440" height="540"/><line class="w" x1="300" y1="60" x2="300" y2="330"/><line class="w" x1="40" y1="330" x2="480" y2="330"/><line class="w" x1="200" y1="330" x2="200" y2="600"/>
${[[120,130],[220,130],[120,250],[220,250],[390,150],[390,260],[110,420],[110,530],[340,400],[420,400],[340,520],[420,520],[250,460]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="none" stroke="#A9744F" stroke-width="2"/><line x1="${p[0]-6}" y1="${p[1]-6}" x2="${p[0]+6}" y2="${p[1]+6}" stroke="#A9744F" stroke-width="2"/>`).join("")}
<path d="M120 130 Q170 100 220 130 M120 250 Q170 280 220 250 M390 150 Q420 205 390 260 M110 420 Q80 475 110 530 M340 400 Q380 370 420 400 M340 520 Q380 550 420 520" fill="none" stroke="#A9744F" stroke-dasharray="4 4"/>
<rect x="455" y="300" width="20" height="26" fill="#222"/><text x="400" y="295">TABLERO</text>
<text x="60" y="625">○ LUMINARIA LED EMPOTRADA   - - - CIRCUITO   ■ CENTRO DE CARGA</text><text x="170" y="40" style="font-size:13px">INSTALACIÓN ELÉCTRICA · PA</text></svg>`;
const PLANOS=[["Planta baja","A-01",`<img src="/img/plano-planta-baja.webp" alt="Planta baja">`],["Planta alta","A-02",altaSVG],["Fachada principal","A-05",`<img src="/img/blanca-4.webp" alt="Fachada" style="max-width:100%;max-height:100%">`],["Instalación eléctrica","IE-02",elecSVG],["Interiores","D-03",`<img src="/img/piedra-5.webp" alt="Interior" style="max-height:100%">`]];
$("#ptabs").innerHTML=PLANOS.map((p,i)=>`<button data-i="${i}" class="${i?"":"on"}">${p[0]}<small>${p[1]}</small></button>`).join("");
let z=1;const cv=$("#canvas");
function plano(i){$$("#ptabs button").forEach((b,k)=>b.classList.toggle("on",k===i));cv.innerHTML=PLANOS[i][2];$("#sheetN").textContent=PLANOS[i][1];z=1;cv.style.transform="";}
$$("#ptabs button").forEach(b=>b.addEventListener("click",()=>plano(+b.dataset.i)));plano(0);
const setZ=v=>{z=Math.min(3,Math.max(1,v));cv.style.transform=`scale(${z})`;};
$("#zin").onclick=()=>setZ(z+.4);$("#zout").onclick=()=>setZ(z-.4);
$("#sheet").addEventListener("wheel",e=>{if(!e.ctrlKey&&Math.abs(e.deltaY)<1)return;e.preventDefault();setZ(z-e.deltaY*.002);},{passive:false});
$("#sheet").addEventListener("mousemove",e=>{if(z<=1)return;const r=e.currentTarget.getBoundingClientRect();cv.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;});
$$(".demo-dl").forEach(b=>b.addEventListener("click",()=>toast("Disponible en la versión final del portal")));

/* ---------- pagos ---------- */
const TOTAL=4150000;
const PAGOS=[["Anticipo · firma de contrato","05 feb 2026",1245000,"ok"],["Estimación 1 · Cimentación","30 may 2026",415000,"ok"],["Estimación 2 · Obra negra PB","15 jul 2026",415000,"ok"],["Estimación 3 · Losa de azotea","30 sep 2026",415000,"ok"],["Estimación 4 · Obra gris","20 nov 2026",415000,"ok"],["Estimación 5 · Acabados 30%","15 dic 2026",0,"skip"],["Estimación 6 · Acabados 60%","15 ene 2027",415000,"warn"],["Estimación 7 · Exteriores","15 mar 2027",415000,"ink"],["Finiquito · Entrega de llaves","Abr 2027",415000,"ink"]].filter(p=>p[3]!=="skip");
const paid=PAGOS.filter(p=>p[3]==="ok").reduce((a,p)=>a+p[2],0);
$("#payRows").innerHTML=PAGOS.map(p=>`<tr><td>${p[0]}</td><td class="mono" style="color:var(--mute)">${p[1]}</td><td>${money(p[2])}</td><td><span class="pill ${p[3]}">${p[3]==="ok"?"Pagado":p[3]==="warn"?"Próximo":"Programado"}</span></td></tr>`).join("");
const parts=[["Pagado",paid,"var(--paper)"],["Próximo",415000,"var(--wood)"],["Por pagar",TOTAL-paid-415000,"rgba(255,255,255,.2)"]];
$("#stack").innerHTML=parts.map(p=>`<i style="flex:${p[1]};background:${p[2]}"></i>`).join("");
$("#legend").innerHTML=parts.map(p=>`<span style="--c:${p[2]}">${p[0]} · ${money(p[1])}</span>`).join("");
$(".demo-pay").addEventListener("click",()=>toast("Te enviaremos la referencia de pago por WhatsApp (demo)"));

/* ---------- acabados ---------- */
const FIN=[["Piso de mármol travertino","Planta baja · 60×120 cm, pulido","/img/piedra-3.webp","ok"],["Muro de piedra laja negra","Recibidor y sala · iluminación al piso","/img/piedra-4.webp","ok"],["Plafón de madera tzalam","Doble altura · retícula de vigas","/img/piedra-5.webp","warn"],["Barandal de vidrio templado","Escalera y pasillo · 12 mm con botones","/img/piedra-1.webp","ok"],["Pintura exterior blanco ostión","Fachada · acabado mate elastomérico","/img/blanca-3.webp","warn"],["Cocina en madera oscura","Alacenas a techo · jaladeras acero","/img/verde-5.webp","warn"]];
function renderFin(){
  $("#fin").innerHTML=FIN.map((f,i)=>`<article class="sw rv in"><div class="tex"><img src="${f[2]}" alt="${f[0]}" loading="lazy"></div><div class="body"><h4>${f[0]}</h4><p>${f[1]}</p><div class="act"><span class="pill ${f[3]}">${f[3]==="ok"?"Aprobado":"Por aprobar"}</span>${f[3]==="ok"?"":`<button data-i="${i}">Aprobar</button>`}</div></div></article>`).join("");
  $("#finCount").textContent=FIN.filter(f=>f[3]==="ok").length+" de "+FIN.length+" aprobados";
  $$("#fin button").forEach(b=>b.addEventListener("click",()=>{FIN[b.dataset.i][3]="ok";renderFin();toast("Acabado aprobado. Avisamos al residente.");}));
}
renderFin();

/* ---------- documentos + notaría ---------- */
const DOCS=[["Contrato de obra a precio alzado","Firmado · 05 feb 2026","ok","Firmado"],["Licencia de construcción","Vigente hasta abr 2027","ok","Vigente"],["Planos autorizados con firma del DRO","Revisión 03","ok","Disponible"],["Memoria de cálculo estructural","PDF · 48 páginas","ok","Disponible"],["Avalúo bancario","Programado para feb 2027","warn","En proceso"],["Póliza de garantía y manuales","Se entrega con las llaves","ink","Al entregar"],["Escritura pública","Notaría · mayo 2027","ink","Pendiente"]];
$("#docs").innerHTML=DOCS.map(d=>`<div class="doc rv"><span class="ic mono" style="font-size:.55rem">PDF</span><div><b>${d[0]}</b><small>${d[1]}</small></div><span class="pill ${d[2]}">${d[3]}</span></div>`).join("");
const NOT=[["Entrega de documentos personales","Identificaciones, RFC, acta de matrimonio","y"],["Avalúo del inmueble","Perito valuador autorizado","n"],["Certificado de libertad de gravamen","Registro Público de la Propiedad",""],["Cálculo de impuestos y derechos","ISAI y gastos notariales",""],["Firma de la escritura","Ante notario público",""],["Inscripción en el Registro Público","Entrega de testimonio",""]];
$("#notaria").innerHTML=NOT.map((n,i)=>`<div class="ns ${n[2]}"><i>${n[2]==="y"?"✓":i+1}</i><div><b>${n[0]}</b><small>${n[1]}</small></div></div>`).join("");

/* ---------- bitácora ---------- */
const POSTS=[
 {a:"LM",who:"Ing. Luis Medina",rol:"Residente de obra",t:"Hoy",x:"Quedó colocado el barandal de vidrio templado de la escalera. La próxima semana arrancamos con el plafón de madera en la doble altura; necesitamos que apruebes el tono.",p:["/img/piedra-1.webp","/img/piedra-5.webp"]},
 {a:"FR",me:1,who:"Familia Ramírez",rol:"Tú",t:"Ayer",x:"¡Se ve increíble el muro de piedra! ¿Las luces del piso se pueden controlar aparte?"},
 {a:"aP",who:"Arquitecto responsable",rol:"aP Soluciones",t:"Ayer",x:"Sí, van en un circuito independiente con su propio apagador junto a la entrada. Lo dejamos marcado en el plano IE-02.",p:["/img/piedra-2.webp"]},
 {a:"LM",who:"Ing. Luis Medina",rol:"Residente de obra",t:"Hace 5 días",x:"Terminamos la colocación del mármol en planta baja. Se protegió con cartón para los trabajos que siguen.",p:["/img/piedra-3.webp"]}
];
const renderPosts=()=>$("#posts").innerHTML=POSTS.map(p=>`<article class="post"><span class="av ${p.me?"me":""}">${p.a}</span><div><header><span><b>${p.who}</b> <span class="mono" style="color:var(--mute);font-size:.62rem">${p.rol}</span></span><small>${p.t}</small></header><p></p>${p.p?`<div class="pics">${p.p.map(s=>`<img src="${s}" alt="" loading="lazy">`).join("")}</div>`:""}</div></article>`).join("");
function paintPosts(){renderPosts();$$("#posts .post p").forEach((el,i)=>el.textContent=POSTS[i].x);$$("#posts .pics img").forEach(im=>im.addEventListener("click",()=>{$("#lbImg").src=im.src;$("#lb").classList.add("on");}));}
paintPosts();
$("#send").addEventListener("click",()=>{const v=$("#msg").value.trim();if(!v){$("#msg").focus();return;}POSTS.unshift({a:"FR",me:1,who:"Familia Ramírez",rol:"Tú",t:"Ahora",x:v});$("#msg").value="";paintPosts();toast("Mensaje enviado a tu equipo");});
$("#team").innerHTML=[["Arquitecto responsable","Diseño y supervisión"],["Ing. Luis Medina","Residente de obra"],["Atención a clientes","Pagos y documentos"]].map(t=>`<div><span>${t[0]}<small>${t[1]}</small></span><a href="#" aria-label="WhatsApp" class="wa">↗</a></div>`).join("");
$$(".wa").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();toast("Abre WhatsApp con tu equipo (demo)");}));

/* ---------- hero ---------- */
const entrega=new Date(2027,3,15),hoy=new Date();
$("#days").textContent=Math.max(0,Math.ceil((entrega-hoy)/864e5))+" días restantes";
setTimeout(()=>{$("#ringFg").style.strokeDashoffset=1-AVANCE/100;
  const t0=performance.now();(function c(t){const k=Math.min(1,(t-t0)/2400);$("#pct").textContent=Math.round(AVANCE*(1-Math.pow(1-k,3)))+"%";if(k<1)requestAnimationFrame(c);})(t0);
},300);

/* ---------- scroll ---------- */
const doneCount=ETAPAS.filter(e=>e.s==="done").length;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;
  if(el.id==="bars")$$("#bars i").forEach((b,i)=>setTimeout(()=>b.style.transform=`scaleX(${b.dataset.v})`,i*80));
  else if(el.id==="tlRow")$("#tlFill").style.width=((doneCount+.5)/ETAPAS.length*100)+"%";
  else el.classList.add("in");
  io.unobserve(el);}),{threshold:.15});
$$(".rv").forEach(el=>io.observe(el));io.observe($("#bars"));io.observe($("#tlRow"));
const secs=$$("main section, body > section");
addEventListener("scroll",()=>{
  $("#top").classList.toggle("solid",scrollY>innerHeight*.85);
  let cur="resumen";$$("section[id]").forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.35)cur=s.id;});
  $$("#nav a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+cur));
},{passive:true});
$("#bell").addEventListener("click",e=>{e.stopPropagation();$("#notif").classList.toggle("on");$("#bell b").style.display="none";});
document.addEventListener("click",()=>$("#notif").classList.remove("on"));
}
}
