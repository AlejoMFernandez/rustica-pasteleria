// Rústica · hero, intro, torta de pisos, menú y entradas. Sin dependencias.
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],R=document.documentElement;
const plata=n=>'$'+Number(n).toLocaleString('es-AR'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,REB='cubic-bezier(.22,1.2,.4,1)';
/* ---------- hero: una torta y un color por vez ---------- */
// t = id de la torta en la carta; los precios se actualizan con la carta del panel
const H=[{k:'milka',t:'Milka',id:'torta-milka',c:'#6A68B4',c2:'#5D5BA6',v:{gra:88000}},{k:'cadbury',t:'Cadbury',id:'torta-cadbury',c:'#B0437F',c2:'#A03872',v:{}},{k:'cheesecake',t:'Cheesecake',id:'torta-cheesecake-fr',c:'#56669A',c2:'#4B5A8C',v:{med:31000,gra:53000}},{k:'rogel',t:'Rogel',id:'torta-rogel',c:'#A34C63',c2:'#954256',v:{med:47000,gra:72000}},{k:'matilda',t:'Matilda',id:'torta-matilda',c:'#A85A14',c2:'#995010',v:{med:43000,gra:67000}}];
const hero=$('.hero'),capas=$('[data-capas]'),caja=$('[data-pz]'),pt=$('[data-pt]');let hi=0,reloj=0,tocado=false;
const precios=h=>(h.v.med||h.v.gra)?`${h.v.med?`<div><dt>Mediana, 6 a 8</dt><dd>${plata(h.v.med)}</dd></div>`:''}${h.v.gra?`<div><dt>Grande, 12 a 15</dt><dd>${plata(h.v.gra)}</dd></div>`:''}`:'<div><dt>Edición de la casa</dt><dd>Precio a consultar</dd></div>';
const rotulo=()=>{const h=H[hi];$('[data-nom]').textContent=h.t;$('[data-pre]').innerHTML=precios(h);$$('button',pt).forEach((b,j)=>{b.classList.toggle('on',j===hi);b.setAttribute('aria-current',j===hi)})};
const foto=h=>{const i=new Image;i.className='pz';i.sizes='(min-width:900px) 46vw, 52vw';i.srcset=`img/t-${h.k}-s.webp 640w, img/t-${h.k}.webp 1000w`;i.src=`img/t-${h.k}.webp`;i.width=1000;i.height=850;i.alt=`Porción de torta ${h.t}`;i.dataset.kitPh='no';return i};
let turno=0;
const mostrar=i=>{if(i===hi)return;const m=++turno,h=H[i],im=foto(h);
 im.decode().catch(()=>{}).then(()=>{if(m!==turno)return;hi=i;
  const c=document.createElement('div');c.className='capa';c.style.setProperty('--c',h.c);c.innerHTML=`<svg viewBox="0 0 640 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="${h.c2}" d="M0 0H640V640H0Z"/><path fill="${h.c}" d="${CELDAS}"/></svg>`;
  const vc=$$('.capa',capas),vi=$$('.pz',caja);capas.append(c);caja.append(im);
  if(!quieto){c.animate([{clipPath:'ellipse(0 0 at 50% 62%)'},{clipPath:'ellipse(110vmax 95vmax at 50% 62%)'}],{duration:900,easing:'cubic-bezier(.6,0,.2,1)'}).onfinish=()=>vc.forEach(e=>e.remove());
   im.animate([{transform:'translateY(60%) rotate(12deg) scale(.7)',opacity:0},{transform:'none',opacity:1}],{duration:750,delay:160,easing:REB,fill:'backwards'})}else vc.forEach(e=>e.remove());
  vi.forEach(e=>{e.animate([{transform:'none',opacity:1},{transform:'translateY(-14%) rotate(-10deg) scale(.8)',opacity:0}],{duration:quieto?1:300,fill:'forwards'}).onfinish=()=>e.remove()});
  $('meta[name=theme-color]').content=h.c;rotulo()})};
pt.innerHTML=H.map(h=>`<button aria-label="Ver torta ${h.t}"><i></i></button>`).join('');
$$('button',pt).forEach((b,i)=>b.onclick=()=>{tocado=true;mostrar(i)});rotulo();
const arrancar=()=>{if(quieto)return;clearInterval(reloj);reloj=setInterval(()=>{if(!tocado&&!document.hidden&&scrollY<innerHeight*.5&&!R.classList.contains('kit-lock')&&!$('.mn.on'))mostrar((hi+1)%H.length)},4600);H.slice(1).forEach(h=>foto(h))};
{let x0=null;hero.addEventListener('pointerdown',e=>{if(!e.target.closest('button,a'))x0=e.clientX});hero.addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>50){tocado=true;mostrar((hi+(d<0?1:-1)+H.length)%H.length)}});hero.addEventListener('pointercancel',()=>x0=null);hero.addEventListener('dragstart',e=>e.preventDefault())}
/* ---------- intro: la porción del hero se arma capa por capa ---------- */
const cortes=[-14,31,46,60,74,130]; // alturas (en %) de los cortes de la Milka, inclinados como sus capas
const intro=async()=>{
 const fin=()=>{R.classList.remove('con-intro');$('.telon')?.remove();arrancar()};
 if(!R.classList.contains('con-intro')){fin();return}
 const im=$('.pz'),cel=innerWidth<900,k=cel?.8:1;
 await Promise.race([Promise.all([document.fonts.load('40px Chonburi'),im.decode().catch(()=>{})]),new Promise(r=>setTimeout(r,2200))]);
 if(!im.complete||!im.naturalWidth){fin();return}
 const telon=$('.telon'),m=$('svg',telon),logo=$('.logo'),b=im.getBoundingClientRect(),q=logo.getBoundingClientRect();
 // caja real de la foto adentro del <img> (object-fit: contain, apoyada abajo)
 const e=Math.min(b.width/im.naturalWidth,b.height/im.naturalHeight),fw=im.naturalWidth*e,fh=im.naturalHeight*e,fx=(b.width-fw)/2,fy=b.height-fh,Y=p=>fy+fh*p/100;
 const s=Math.min(innerWidth*.5,330)/q.width,ly=Math.max(b.top+fy-(cel?90:120),70)-(q.top+q.height/2);
 const arriba=q.top+q.height/2+ly-q.height*s/2,abajo=b.top+b.height,D=abajo-arriba+(cel?90:130),tam=m.getBoundingClientRect?m.clientWidth||parseFloat(getComputedStyle(m).width):960,s0=D/(.84*tam);m.style.top=(arriba+abajo)/2+'px';logo.style.visibility='visible';
 m.animate([{transform:'scale(0) rotate(-40deg)'},{transform:`scale(${s0})`}],{duration:640*k,easing:REB,fill:'both'});
 logo.animate([{transform:`translateY(${ly}px) scale(0)`},{transform:`translateY(${ly}px) scale(${s})`}],{duration:560*k,delay:90*k,easing:REB,fill:'both'});
 const inc=7,bandas=cortes.slice(0,-1).map((c,i)=>{const n=im.cloneNode();n.classList.add('banda');n.alt='';const h=cortes[i+1];
  n.style.clipPath=`polygon(-20px ${Y(c+inc)}px,${b.width+20}px ${Y(c-inc)}px,${b.width+20}px ${Y(h-inc)+.6}px,-20px ${Y(h+inc)+.6}px)`;caja.append(n);return n});
 const N=bandas.length,t0=380*k;
 const entradas=bandas.map((n,i)=>{const orden=N-1-i,d=i%2?1:-1;return n.animate([{transform:`translate(${d*(innerWidth/2+b.width/2+40)}px,-30px) rotate(${d*9}deg)`},{transform:'none'}],{duration:480*k,delay:t0+orden*95*k,easing:'cubic-bezier(.2,1.15,.4,1)',fill:'both'}).finished});
 await Promise.all(entradas);
 im.style.visibility='visible';im.style.transformOrigin='50% 100%';bandas.forEach(n=>n.remove());
 im.animate([{transform:'none'},{transform:'scale(1.05,.93)'},{transform:'none'}],{duration:360*k,easing:'ease-out'});
 m.animate([{transform:`scale(${s0})`},{transform:`scale(${Math.hypot(innerWidth,innerHeight)/tam*2}) rotate(30deg)`}],{duration:460*k,easing:'cubic-bezier(.6,0,.9,.6)',fill:'forwards'});
 await logo.animate([{transform:`translateY(${ly}px) scale(${s})`},{transform:'none'}],{duration:520*k,easing:'cubic-bezier(.6,0,.2,1)',fill:'forwards'}).finished;
 logo.getAnimations().forEach(a=>a.cancel());logo.style.visibility=im.style.visibility='';
 const sale=telon.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).finished;
 R.classList.remove('con-intro');telon.style.display='block';telon.style.cssText+=';position:absolute;inset:0;z-index:1;background:#6A68B4';
 const w=$('.hero h1 span');w.innerHTML=[...w.textContent].map(c=>`<i style="display:inline-block;font-style:normal">${c}</i>`).join('');w.setAttribute('aria-label','tortaholik');
 $$('i',w).forEach((l,j)=>l.animate([{transform:'translateY(70%) scaleY(.2)',opacity:0},{transform:'none',opacity:1}],{duration:520*k,delay:j*32*k,easing:REB,fill:'backwards'}));
 [$('.hero h1 small'),$('.fB'),$('.cab')].forEach((x,j)=>x.animate([{opacity:0,transform:`translateY(${j===2?-24:26}px)`},{opacity:1,transform:'none'}],{duration:520*k,delay:120*k,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}));
 await sale;telon.remove();arrancar()};
/* ---------- torta de pisos ---------- */
const T={redvelvet:{n:'Red velvet',p:12500,g:67000,e:'torta-redvelvet'},cheesecake:{n:'Cheesecake',p:11900,g:55000,e:'torta-cheesecake-cb'},matilda:{n:'Matilda',p:12500,g:67000,e:'torta-matilda'},rogel:{n:'Rogel',p:null,g:72000,e:'torta-rogel'},carrot:{n:'Carrot cake',p:11900,g:67000,e:'torta-carrot'},balcarce:{n:'Balcarce',p:null,g:67000,e:'torta-balcarce'},milka:{n:'Milka',p:null,g:88000,e:'torta-milka'}};
const K=Object.keys(T),arma=$('.arma'),box=$('[data-torta]'),pisos=$$('.piso',box),st=['redvelvet','cheesecake','matilda'],src=k=>`img/piso-${k}.webp`;
const nueva=(p,k)=>{const i=new Image;i.alt='';i.width=920;i.height=400;i.draggable=false;i.dataset.kitPh='no';i.src=src(k);p.prepend(i);return i};
const rot=(p,k)=>$('.cart',p).innerHTML=`${T[k].n} <b>${T[k].p?plata(T[k].p):'consultar'}</b>`;
const igual=()=>st.every(k=>k===st[0]),sumar=$('[data-sumar]');
const cuenta=()=>{const s=st.reduce((a,k)=>a+(T[k].p||0),0),f=st.filter(k=>!T[k].p).length,t=T[st[0]];
 $('[data-cuenta]').innerHTML=igual()?`<b>${plata(t.g)}</b><small>¡Tres iguales! Va entera, 12 a 15 porciones</small>`:`<b>${s?plata(s):'A consultar'}</b><small>${f&&s?`3 porciones, ${f} a consultar`:'3 porciones en su caja'}</small>`;
 sumar.textContent=igual()?'Encargala entera':'Quiero esta torta'};
const golpe=()=>{box.classList.remove('golpe');void box.offsetWidth;box.classList.add('golpe')};
const ir=(i,k,dir,desde=0)=>{const p=pisos[i],v=p.img,W=p.clientWidth;if(p.ocupado)p.ocupado.finish();st[i]=k;const n=nueva(p,k),L=Math.max(W*1.25,innerWidth*.5+W*.5);p.img=n;rot(p,k);cuenta();n.style.visibility='hidden';
 n.decode().catch(()=>{}).then(()=>{n.style.visibility='';v.animate([{transform:`translateX(${desde}px)`},{transform:`translateX(${dir*L}px) rotate(${dir*7}deg)`}],{duration:quieto?1:430,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}).onfinish=()=>v.remove();
  p.ocupado=n.animate([{transform:`translateX(${-dir*L+desde}px) rotate(${dir*5}deg)`},{transform:'none'}],{duration:quieto?1:620,easing:REB,fill:'backwards'});p.ocupado.onfinish=()=>{p.ocupado=null;golpe()}})};
const paso=(i,d,x)=>ir(i,K[(K.indexOf(st[i])+d+K.length)%K.length],d>0?-1:1,x);
pisos.forEach((p,i)=>{p.img=nueva(p,st[i]);rot(p,st[i]);$('.fl.i',p).onclick=()=>paso(i,-1);$('.fl.d',p).onclick=()=>paso(i,1);let x0=null,dx=0;
 p.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;x0=e.clientX;dx=0;p.setPointerCapture(e.pointerId)});
 p.addEventListener('pointermove',e=>{if(x0===null)return;dx=e.clientX-x0;p.img.style.transform=`translateX(${dx}px) rotate(${dx/60}deg)`});
 const fin=()=>{if(x0===null)return;x0=null;const m=p.img;m.style.transform='';if(Math.abs(dx)>44)paso(i,dx<0?1:-1,dx);else if(dx)m.animate([{transform:`translateX(${dx}px)`},{transform:'none'}],{duration:350,easing:REB})};
 p.addEventListener('pointerup',fin);p.addEventListener('pointercancel',fin)});
$('[data-azar]').onclick=()=>{const b=[...K].sort(()=>Math.random()-.5);pisos.forEach((p,i)=>setTimeout(()=>ir(i,b[i]===st[i]?b[i+3]:b[i],i%2?1:-1),i*130))};
cuenta();
const armarla=()=>{K.forEach(k=>new Image().src=src(k));if(quieto)return;const gl=$('.glas'),fl=$('.flor');gl.style.clipPath='inset(0 0 100% 0)';fl.style.transform='scale(0)';
 [2,1,0].forEach((n,j)=>pisos[n].animate([{transform:`translateX(${(n%2?1:-1)*innerWidth*.8}px) rotate(${n%2?8:-8}deg)`},{transform:'none'}],{duration:620,delay:350+j*140,easing:REB,fill:'backwards'}));
 setTimeout(()=>{gl.style.clipPath='';gl.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],{duration:620,easing:'cubic-bezier(.4,0,.2,1)'})},1080);
 setTimeout(()=>{fl.style.transform='';fl.animate([{transform:'scale(0) rotate(-120deg)'},{transform:'none'}],{duration:600,easing:REB})},1350)};
/* ---------- entradas ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('visto');if(e.target===arma)armarla()}),{rootMargin:'0px 0px -22% 0px'});$$('[data-sec]').forEach(s=>io.observe(s));
/* cabecera y píldora del panel */
const cab=$('[data-cab]');let pend=false;const alMover=()=>{pend=false;const y=scrollY,h=innerHeight,a=arma.getBoundingClientRect();cab.classList.toggle('fija',y>h*.6);R.classList.toggle('tapa',y<h*.6||(a.top<h*.6&&a.bottom>h*.4))};
addEventListener('scroll',()=>{if(!pend){pend=true;requestAnimationFrame(alMover)}},{passive:true});alMover();
/* menú */
const mn=$('.mn'),bm=$('[data-menu]'),menu=on=>{mn.classList.toggle('on',on);mn.inert=!on;document.body.style.overflow=on?'hidden':'';on?$('[data-cerrar]').focus({preventScroll:true}):bm.focus({preventScroll:true})};
bm.onclick=()=>menu(true);$('[data-cerrar]').onclick=()=>menu(false);$$('a',mn).forEach(a=>a.addEventListener('click',()=>menu(false)));addEventListener('keydown',e=>e.key==='Escape'&&mn.classList.contains('on')&&menu(false));
/* brunch */
const br=$$('[data-brunch]');br.forEach((b,i)=>{b.onclick=()=>{if(b.ariaSelected==='true'||b.getAttribute('aria-selected')==='true')return;br.forEach(x=>x.setAttribute('aria-selected',x===b));$$('.bp').forEach(p=>p.classList.toggle('on',p.id==='bp-'+b.dataset.brunch));$$('.bf').forEach(f=>{const on=f.dataset.bf===b.dataset.brunch;f.classList.toggle('sale',f.classList.contains('on')&&!on);f.classList.toggle('on',on)})};
 b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=br[(i+d+br.length)%br.length];n.focus();n.click()}}});
/* filas que se arrastran con el mouse */
$$('[data-arrastra]').forEach(f=>{let x=null,s=0,mov=false;f.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||f.scrollWidth<=f.clientWidth)return;x=e.clientX;s=f.scrollLeft;mov=false});addEventListener('pointermove',e=>{if(x===null)return;const d=e.clientX-x;if(Math.abs(d)>5){mov=true;f.style.scrollSnapType='none'}f.scrollLeft=s-d});addEventListener('pointerup',()=>{if(x===null)return;x=null;f.style.scrollSnapType=''});f.addEventListener('click',e=>{if(mov){e.stopPropagation();e.preventDefault();mov=false}},true);f.addEventListener('dragstart',e=>e.preventDefault())});
window.RUSTICA={H,T,st,igual,plata,cuenta,rotulo,golpe,pisos,actual:()=>H[hi],rot:()=>pisos.forEach((p,i)=>rot(p,st[i]))};
intro();
}
