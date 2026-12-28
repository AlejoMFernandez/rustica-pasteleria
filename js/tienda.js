// Rústica · encargos, caja, listas de la carta y mayorista, sobre el kit.
import { initKit } from '../kit/kit.js?v=1';
import { popup } from '../kit/core/ui.js';
import { opcionesRetiro } from '../kit/core/encargos.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],W=window.RUSTICA,plata=W.plata;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kit=await initKit({config:'cliente.json',carrito:{fab:false},imagenes:{lqip:'img/lqip.json'}});
let P=[],C=[],tam='gra';const de=id=>P.find(p=>p.id===id),v=(p,t)=>p?.variantes?.find(x=>x.id===t)?.precio??null;
const hay=p=>p&&p.disponible!==false;
/* precios desde la carta: lo que el dueño cambia en el panel se ve acá */
const pintar=()=>{
 W.H.forEach(h=>{const p=de(h.id);if(p)h.v={med:v(p,'med'),gra:v(p,'gra')}});W.rotulo();
 Object.entries(W.T).forEach(([k,t])=>{const a=de('porcion-'+k),b=de(t.e);if(a)t.p=a.precio;if(b)t.g=v(b,'gra')??t.g});W.rot();W.cuenta();
 $$('[data-precio-de]').forEach(e=>{const p=de(e.dataset.precioDe);if(p?.precio)e.textContent=plata(p.precio)});precios()};
const precios=anima=>$$('[data-torta-id]').forEach(c=>{const p=de(c.dataset.tortaId);if(!p)return;const x=v(p,tam),e=$('[data-precio]',c);e.innerHTML=x?plata(x):`${plata(v(p,tam==='med'?'gra':'med'))} <small>${tam==='med'?'solo grande':'solo mediana'}</small>`;if(anima){e.classList.remove('cambia');void e.offsetWidth;e.classList.add('cambia')}});
const cargar=async()=>{[P,C]=await Promise.all([kit.store.getProductos(),kit.store.getCategorias()]);pintar()};
kit.store.onChange(cargar);await cargar();
$$('[data-tam]').forEach(b=>b.onclick=()=>{tam=b.dataset.tam;$$('[data-tam]').forEach(x=>x.setAttribute('aria-pressed',x===b));precios(true)});
/* contador de la caja */
const contar=()=>{$('[data-n]').textContent=kit.carrito.lineas.reduce((a,l)=>a+l.cant,0)};document.addEventListener('kit:carrito',contar);kit.carrito.listo.then(contar);contar();
/* ---------- popup de encargo ---------- */
const DIAS=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const encargar=(id,t0)=>{const p=de(id);if(!hay(p))return;const vs=(p.variantes||[]).filter(x=>x.precio!=null);let t=vs.find(x=>x.id===t0)?.id||vs.find(x=>x.id===tam)?.id||vs[0]?.id||null;
 const op=opcionesRetiro({horarios:kit.config.horarios,encargo:kit.config.pedidos.encargo,tz:kit.tz,productos:P,categorias:C,lineas:[...kit.carrito.lineas,{id}]});const dias=op.dias.filter(d=>d.abierto).slice(0,12);let dia=dias.find(d=>d.fecha===kit.carrito.retiro.fecha)?.fecha||dias[0]?.fecha;
 const d=document.createElement('div');d.className='enc';
 d.innerHTML=`<div class="enc__t">${p.foto?`<img src="${esc(kit.asset(p.foto))}" alt="" width="260" height="260" data-kit-ph="no">`:`<img src="img/isotipo.png" alt="" width="400" height="400" data-kit-ph="no">`}<div><h3>${esc(p.nombre)}</h3>${p.descripcion?`<p>${esc(p.descripcion)}</p>`:''}</div></div>
 ${vs.length?`<fieldset><legend>¿Para cuántos?</legend><div class="op">${vs.map(x=>`<button type="button" data-v="${x.id}" aria-pressed="${x.id===t}"><b>${esc(x.nombre)}</b>${plata(x.precio)}</button>`).join('')}</div></fieldset>`:''}
 <fieldset><legend>¿Qué día la retirás?</legend><div class="op fila">${dias.map(x=>`<button type="button" data-d="${x.fecha}" aria-pressed="${x.fecha===dia}"><b>${DIAS[x.dow]}</b>${x.fecha.slice(8).replace(/^0/,'')}/${x.fecha.slice(5,7).replace(/^0/,'')}</button>`).join('')}</div></fieldset>
 <div><label for="enc-m">¿Le escribimos algo? (opcional)</label><input id="enc-m" maxlength="40" placeholder="Feliz cumple, Juli" autocomplete="off"></div>
 <div class="enc__p"><b data-t></b><button type="button" class="btn" data-ok>Sumar a la caja</button></div>`;
 const pop=popup({titulo:'Contanos para cuándo.',contenido:d});const total=()=>{const x=t?v(p,t):p.precio;$('[data-t]',d).textContent=x?plata(x):'A confirmar'};total();
 d.addEventListener('click',e=>{const a=e.target.closest('[data-v]'),b=e.target.closest('[data-d]');if(a){t=a.dataset.v;$$('[data-v]',d).forEach(x=>x.setAttribute('aria-pressed',x===a));total()}if(b){dia=b.dataset.d;$$('[data-d]',d).forEach(x=>x.setAttribute('aria-pressed',x===b))}
  if(e.target.closest('[data-ok]')){const m=$('#enc-m',d).value.trim();kit.carrito.agregar(id,1,{variante:t||undefined,nota:m?`Mensaje: “${m}”`:'',origen:$('[data-ok]',d)});const f=dias.find(x=>x.fecha===dia);if(f)kit.carrito.setRetiro({fecha:dia,franja:f.franjas.find(x=>x.disponible)?.id||''});pop.close();setTimeout(()=>kit.carrito.abrir(),420)}})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-encargar]');if(b)encargar(b.dataset.encargar)});
$('[data-hero-encargar]').onclick=()=>encargar(W.actual().id,'gra');
/* ---------- la torta de pisos va a la caja ---------- */
const sumar=$('[data-sumar]');let ocupado=false;
sumar.onclick=()=>{if(ocupado)return;if(W.igual()){encargar(W.T[W.st[0]].e,'gra');return}ocupado=true;W.golpe();
 W.st.forEach((k,i)=>setTimeout(()=>kit.carrito.agregar('porcion-'+k,1,{origen:W.pisos[i]}),i*170));sumar.textContent='¡Adentro de la caja!';setTimeout(()=>{ocupado=false;W.cuenta();kit.carrito.abrir()},1250)};
/* ---------- listas ---------- */
const precioDe=p=>{const vs=(p.variantes||[]).filter(x=>x.precio!=null);return vs.length?vs.map(x=>`${esc(x.nombre.replace(/,.*/,''))} ${plata(x.precio)}`).join('<br>'):p.precio?plata(p.precio):'A consultar'};
const lista=(ids,titulo,encargo)=>{const cs=ids.map(i=>C.find(c=>c.id===i)).filter(c=>c&&P.some(p=>p.categoria===c.id&&hay(p)));if(!cs.length)return;const d=document.createElement('div');let act=cs[0].id;
 const fila=p=>`<li class="${encargo?'b':''}"><b>${esc(p.nombre)}</b><span>${precioDe(p)}</span>${encargo?`<button type="button" class="mas" data-encargar="${esc(p.id)}" aria-label="Encargar ${esc(p.nombre)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="#241D4A" stroke-width="2.8" stroke-linecap="round"/></svg></button>`:''}${p.descripcion?`<p>${esc(p.descripcion)}</p>`:''}</li>`;
 const pinta=()=>{d.innerHTML=`${cs.length>1?`<div class="op fila lt" role="group" aria-label="Secciones">${cs.map(c=>`<button type="button" data-c="${esc(c.id)}" aria-pressed="${c.id===act}">${esc(c.nombre)}</button>`).join('')}</div>`:''}<ul class="li">${P.filter(p=>p.categoria===act&&hay(p)).map(fila).join('')}</ul>`};pinta();
 const pop=popup({titulo,contenido:d,clase:'lista'});d.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){act=b.dataset.c;const x=$('.lt',d).scrollLeft;pinta();$('.lt',d).scrollLeft=x;$(`[data-c="${act}"]`,d).focus({preventScroll:true});pop.body.scrollTop=0}if(e.target.closest('[data-encargar]'))pop.close()})};
$$('[data-lista]').forEach(b=>b.addEventListener('click',()=>lista(b.dataset.lista.split(','),b.dataset.titulo)));
$('[data-todas]').onclick=()=>lista(['tortas'],'Todas las tortas',true);
/* ---------- mayorista ---------- */
$('[data-mayor]').onclick=()=>{const d=document.createElement('div');d.className='enc';let q='Pan dulce';
 d.innerHTML=`<div class="enc__t"><img src="img/pan-dulce-s.webp" alt="Pan dulce cortado, con frutas y nueces" width="640" height="666" style="object-fit:cover;border-radius:28px 34px 26px 36px"><p>Contanos qué necesitás y Rústica te pasa precios y tiempos por WhatsApp.</p></div>
 <fieldset><legend>¿Qué necesitás?</legend><div class="op">${['Pan dulce','Cajas para regalar','Otra cosa'].map((x,i)=>`<button type="button" data-q="${x}" aria-pressed="${!i}">${x}</button>`).join('')}</div></fieldset>
 <div><label for="may-c">¿Cuántas unidades?</label><input id="may-c" inputmode="numeric" autocomplete="off" placeholder="30"></div>
 <div><label for="may-f">¿Para cuándo?</label><input id="may-f" autocomplete="off" placeholder="Mediados de mes"></div>
 <div><label for="may-n">Tu nombre o empresa</label><input id="may-n" autocomplete="organization" placeholder="Estudio Sur"></div>
 <p class="enc__e" role="alert"></p><button type="button" class="btn" data-ok>Consultar por WhatsApp</button>`;
 popup({titulo:'Pedido por mayor.',contenido:d});
 d.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b){q=b.dataset.q;$$('[data-q]',d).forEach(x=>x.setAttribute('aria-pressed',x===b))}
  if(e.target.closest('[data-ok]')){const c=$('#may-c',d).value.trim(),f=$('#may-f',d).value.trim(),n=$('#may-n',d).value.trim();if(!c||!n){$('.enc__e',d).textContent='Completá cuántas unidades y tu nombre.';$(c?'#may-n':'#may-c',d).focus();return}
   open(`https://wa.me/${kit.config.whatsapp}?text=${encodeURIComponent(`Hola Rústica! Quiero consultar por mayor:\n${q}, ${c} unidades${f?`\nPara: ${f}`:''}\nSoy ${n}`)}`,'_blank','noopener')}})};
/* ---------- abierto ahora ---------- */
const estado=()=>{const e=kit.abierto();$('[data-estado]').textContent=e.abierto?`Abierto ahora, hasta las ${e.cierra} hs`:e.abre?`Cerrado ahora, abre a las ${e.abre} hs`:'Cerrado ahora'};estado();setInterval(estado,60000);
