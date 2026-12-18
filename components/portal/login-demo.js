/* Interacción de la demo /login. Se ejecuta una vez en el navegador. */
export default function init() {
  if (window.__ap_login) return;
  window.__ap_login = true;
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const SL={
  cliente:[{img:"/img/casa-cochera.webp",cap:"Portal de clientes"},{img:"/img/piedra-3.webp",cap:"Interiores en obra"},{img:"/img/verde-2.webp",cap:"Obra terminada"}],
  admin:[{img:"/img/plano-planta-baja.webp",cap:"Panel del estudio"},{img:"/img/verde-1.webp",cap:"Obras en curso"},{img:"/img/obra-2.webp",cap:"Casas en venta"}]
};
const TXT={
  cliente:{v:'Tu casa, <span class="serif">en tiempo real.</span>',h:'Bienvenido <span class="serif">de vuelta.</span>',p:'Consulta el avance de tu obra, tus planos y tus pagos desde un solo lugar.'},
  admin:{v:'El estudio, <span class="serif">bajo control.</span>',h:'Panel del <span class="serif">estudio.</span>',p:'Obras, casas en venta, clientes, cuadrillas, materiales y comisiones en un mismo tablero.'}
};
let mode="cliente",idx=0,timer;
function build(){
  $("#slides").innerHTML=SL[mode].map((s,i)=>`<div class="sl${i===0?" on":""}"><img src="${s.img}" alt=""></div>`).join("");
  $("#dots").innerHTML=SL[mode].map((_,i)=>`<i class="${i===0?"on":""}"></i>`).join("");
  idx=0;$("#vCap").textContent=SL[mode][0].cap;clearInterval(timer);timer=setInterval(next,5200);
}
function next(){
  const s=$$(".sl"),d=$$("#dots i");s[idx].classList.remove("on");d[idx].classList.remove("on");
  idx=(idx+1)%s.length;s[idx].classList.add("on");d[idx].classList.add("on");$("#vCap").textContent=SL[mode][idx].cap;
}
function setMode(m){
  if(m===mode)return;mode=m;
  $("#seg").classList.toggle("admin",m==="admin");
  $$("#seg button").forEach(b=>b.classList.toggle("on",b.dataset.m===m));
  $("#fCliente").classList.toggle("off",m!=="cliente");$("#fCliente").classList.toggle("left",m!=="cliente");
  $("#fAdmin").classList.toggle("off",m!=="admin");
  $("#vTitle").innerHTML=TXT[m].v;$("#hTitle").innerHTML=TXT[m].h;$("#hSub").textContent=TXT[m].p;
  build();
}
$$("#seg button").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.m)));
$$(".eye").forEach(b=>b.addEventListener("click",()=>{const i=b.previousElementSibling;i.type=i.type==="password"?"text":"password";}));
$$(".forgot").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();const t=$("#toast");t.textContent="Te enviaremos un enlace por WhatsApp (demo)";t.classList.add("on");setTimeout(()=>t.classList.remove("on"),2400);}));
$$(".forms form").forEach(f=>f.addEventListener("submit",e=>{
  e.preventDefault();$("#goMsg").textContent=f.dataset.msg;$("#go").classList.add("on");
  setTimeout(()=>location.href=f.dataset.go,2500);
}));
if(location.hash==="#admin")setMode("admin");
$("#yr").textContent=new Date().getFullYear();
build();
}
}
