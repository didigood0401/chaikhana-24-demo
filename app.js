'use strict';
// Настройки заведения. Цены: впишите число в price, и сумма заказа начнёт считаться сама.
const WHATSAPP=''; // демо: номер впишем после подтверждения
const DISHES=[
 {id:'plov',n:'Плов с говядиной',d:'Рис, морковь, говядина, лимон. На расписном лягане.',img:'plov',c:'a',price:null},
 {id:'govsh',n:'Шашлык из говядины',d:'Мягкий, с углей. С маринованным луком и красным соусом.',img:'shashlyk',c:'b',price:null,pos:'50% 60%'},
 {id:'lyulya',n:'Люля-кебаб',d:'С овощами, зеленью и соусом.',img:'myaso-ruka',price:null},
 {id:'rulet',n:'Кебаб в лаваше',d:'Запечён на огне. С салатом и двумя соусами.',img:'rulety',price:null},
 {id:'gov',n:'Говядина с картофелем',d:'Свежие овощи и острый соус в центре.',img:'govyadina',price:null},
 {id:'kazan',n:'Мясо с картофелем и перцем',d:'К нему тарелка зелени с луком.',img:'kazan',c:'b',price:null,pos:'78% 50%'},
 {id:'lep',n:'Лепёшка',d:'С золотистой коркой и кунжутом.',img:'lepeshki',c:'a',price:null},
];
const MORE=[['shurpa','Шурпа'],['lagman','Лагман'],['borsch','Борщ'],['manty','Манты'],['shaurma','Шаурма'],['ovoshi','Овощная тарелка','ovoshi'],['salat','Салат'],['chai','Чай']].map(([id,n,img])=>({id,n,img,price:null}));
const ALL=Object.fromEntries([...DISHES,...MORE].map(x=>[x.id,x]));
const SLOTS=[
 {f:5,t:11,id:'gov',p:'p-govyadina',a:'Утром советуем говядину с картофелем: сытно до самого обеда.',b:'Добавить говядину',alt:'Говядина с картофелем, овощами и соусом'},
 {f:11,t:17,id:'plov',p:'p-plov',a:'На обед советуем плов с говядиной.',b:'Добавить плов',alt:'Плов с говядиной, морковью и лимоном на расписном лягане'},
 {f:17,t:23,id:null,p:'p-assorti-sinee',a:'Вечером берите большой ляган на компанию.',b:'Собрать ляган',alt:'Ляган ассорти с шашлыком и овощами'},
 {f:23,t:29,id:'lyulya',p:'p-lyulya',a:'Ночью советуем люля-кебаб с овощами.',b:'Добавить люля-кебаб',alt:'Люля-кебаб с овощами и лимоном на синем блюде'}];
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};

/* заказ */
let cart={};try{cart=JSON.parse(localStorage.getItem('chaikhana'))||{}}catch{}
for(const k in cart)if(!(cart[k]>0||(k==='lyagan'&&cart[k]&&cart[k].t)))delete cart[k];else if(k!=='lyagan'&&!ALL[k])delete cart[k];
const total=()=>Object.entries(cart).reduce((s,[k,v])=>s+(k==='lyagan'?1:v),0);
function set(id,n){if(n>0)cart[id]=Math.min(n,99);else delete cart[id];sync()}
function stepper(id){const s=el('div',{className:'step'}),n=ALL[id].n;s.append(el('button',{type:'button',textContent:'−',ariaLabel:'Убрать: '+n,onclick:()=>{set(id,cart[id]-1);refocus(id)}}),el('output',{textContent:cart[id]}),el('button',{type:'button',textContent:'+',ariaLabel:'Ещё: '+n,onclick:()=>{set(id,cart[id]+1);refocus(id)}}));return s}
let last;function refocus(id){const box=(dlg.open?dlg:document).querySelector(`[data-ctl="${id}"]`);const b=box&&box.querySelector('button:last-child');if(b)b.focus({preventScroll:true})}
function ctl(box,id){box.replaceChildren(cart[id]?stepper(id):el('button',{type:'button',className:'add',textContent:'В заказ',ariaLabel:'В заказ: '+ALL[id].n,onclick:e=>{fly(e.currentTarget,ALL[id].img);set(id,1);refocus(id)}}))}
function fly(from,img){if(calm||!img)return;const t=$$('[data-open]').find(b=>b.offsetParent&&b.getBoundingClientRect().top<innerHeight&&b.getBoundingClientRect().top>=0);if(!t)return;const a=from.getBoundingClientRect(),b=t.getBoundingClientRect(),i=el('img',{src:`img/${img}.webp`,className:'fly',alt:''});i.style.cssText=`left:${a.left+a.width/2-45}px;top:${a.top-45}px;width:90px;height:90px`;document.body.append(i);
 i.animate([{transform:'none'},{transform:`translate(${(b.left-a.left)*.5}px,${(b.top-a.top)*.5-90}px) scale(1.1) rotate(120deg)`,offset:.45},{transform:`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top-a.top+20}px) scale(.2) rotate(300deg)`,opacity:.6}],{duration:750,easing:'cubic-bezier(.4,0,.3,1)'}).onfinish=()=>i.remove()}
const dlg=$('.ord');
function sync(){try{localStorage.setItem('chaikhana',JSON.stringify(cart))}catch{}
 const n=total();$$('[data-count]').forEach(c=>{c.hidden=!n;c.textContent=n;const p=c.parentElement;p.classList.remove('bump');void p.offsetWidth;if(n)p.classList.add('bump')});
 $$('main [data-ctl]').forEach(b=>ctl(b,b.dataset.ctl));
 $('[data-empty]').hidden=!!n;$('[data-full]').hidden=!n;
 $('[data-lines]').replaceChildren(...Object.entries(cart).map(([k,v])=>{const ly=k==='lyagan',x=ly?{n:'Ляган на компанию',img:'p-assorti-sinee'}:ALL[k];const box=el('div');if(ly)box.append(el('button',{type:'button',className:'x',textContent:'Убрать',onclick:()=>{delete cart.lyagan;sync()}}));else{box.dataset.ctl=k;box.append(stepper(k))}
  const nm=el('div',{textContent:x.n});if(ly)nm.append(el('small',{textContent:v.t}));return el('li',{},x.img?el('img',{src:`img/${x.img}.webp`,alt:'',width:64,height:64}):el('i'),nm,box)}));
 const up=['lep','ovoshi','chai','shurpa'].filter(i=>!cart[i]).slice(0,3);$('[data-up]').hidden=!up.length;$('[data-upl]').replaceChildren(...up.map(i=>el('button',{type:'button',textContent:'+ '+ALL[i].n,onclick:()=>set(i,1)})));
 const ps=Object.entries(cart).map(([k,v])=>k==='lyagan'?null:ALL[k].price==null?null:ALL[k].price*v);$('.note').textContent=n&&ps.every(p=>p!=null)?`Итого ${ps.reduce((a,b)=>a+b,0).toLocaleString('ru')} ₽`:'Сумму назовём, когда подтвердим заказ.'}
function text(){const m=$('[name=mode]:checked').value,t=$('[name=time]').value,nm=$('[name=name]').value.trim(),ad=$('[name=addr]').value.trim();
 return ['Здравствуйте! Хочу заказать:',...Object.entries(cart).map(([k,v])=>k==='lyagan'?`• Ляган: ${v.t}`:`• ${ALL[k].n} × ${v}`),'',m+(t?`, к ${t}`:', как можно скорее'),...(m.includes('доставка')&&ad?['Адрес: '+ad]:[]),...(nm?['Имя: '+nm]:[]),'Подтвердите, пожалуйста, и назовите сумму.'].join('\n')}
const ok=()=>{const a=$('[name=addr]'),bad=$('[name=mode]:checked').value.includes('доставка')&&!a.value.trim();$('[data-oerr]').textContent=bad?'Укажите адрес доставки.':'';a.setAttribute('aria-invalid',bad);if(bad)a.focus();return !bad};
$$('[data-open]').forEach(b=>b.onclick=()=>{last=b;dlg.showModal();document.documentElement.style.overflow='hidden'});
dlg.addEventListener('close',()=>{document.documentElement.style.overflow='';last&&last.focus({preventScroll:true})});
$('[data-close]').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
$$('[name=mode]').forEach(r=>r.onchange=()=>{$('[data-addr]').hidden=!$('[name=mode]:checked').value.includes('доставка');$('[data-oerr]').textContent=''});
$('[data-hits]').onclick=()=>{cart.govsh=1;cart.shurpa=1;sync()};
$('[data-wa]').onclick=()=>{if(!ok())return;if(!WHATSAPP){$('[data-oerr]').textContent='Это демо: заказ никуда не отправлен. Отправку включим после подтверждения номера.';return}window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text())}`,'_blank','noopener')};
$('[data-copy]').onclick=async e=>{if(!ok())return;const b=e.currentTarget;try{await navigator.clipboard.writeText(text());b.textContent='Скопировано'}catch{b.textContent='Не удалось скопировать'}setTimeout(()=>b.textContent='Скопировать список',2000)};

/* меню */
$('[data-menu]').append(...DISHES.map(x=>{const c=el('div');c.dataset.ctl=x.id;const im=el('img',{src:`img/${x.img}.webp`,alt:x.n,loading:'lazy',width:1175,height:1175});if(x.pos)im.style.objectPosition=x.pos;const a=el('article',{className:'dish '+(x.c||'')},el('div',{className:'ph'},im),el('div',{className:'dt'},el('div',{},el('h3',{textContent:x.n}),el('p',{textContent:x.d+(x.price!=null?` ${x.price} ₽`:'')})),c));a.dataset.r='';return a}));
$('[data-more]').append(...MORE.map(x=>{const c=el('div');c.dataset.ctl=x.id;const l=el('li',{},el('span',{textContent:x.n}),c);l.dataset.r='';return l}));

/* ляган-часы */
const tk=$('[data-ticks]'),NS='http://www.w3.org/2000/svg';
for(let h=0;h<24;h++){const a=h/24*2*Math.PI-Math.PI/2,p=r=>[400+r*Math.cos(a),400+r*Math.sin(a)];if(h%3===0){const t=document.createElementNS(NS,'text'),[x,y]=p(376);t.setAttribute('x',x);t.setAttribute('y',y);t.textContent=h||24;tk.append(t)}else{const l=document.createElementNS(NS,'line'),[x,y]=p(368),[u,v]=p(382);l.setAttribute('x1',x);l.setAttribute('y1',y);l.setAttribute('x2',u);l.setAttribute('y2',v);tk.append(l)}}
const plates=$('[data-plates]'),hand=$('[data-hand]'),rng=$('[data-hour]'),hb=$('[data-hero-add]');let slot,rot=0,live=true;
const ufa=()=>new Intl.DateTimeFormat('ru',{timeZone:'Asia/Yekaterinburg',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
function hour(v,now){const h=Math.floor(v)%24;const s=SLOTS.find(s=>(h>=s.f&&h<s.t)||(h+24>=s.f&&h+24<s.t));
 let d=v/24*360,delta=((d-rot)%360+540)%360-180;rot+=delta;hand.style.transform=`rotate(${rot}deg)`;
 const night=h>=22||h<6;document.documentElement.style.setProperty('--hb',night?'var(--night)':'var(--blue)');
 rng.value=h;rng.setAttribute('aria-valuetext',h+':00');$('[data-now]').textContent=now?`Сейчас в Уфе ${now}, кухня работает.`:`В ${String(h).padStart(2,'0')}:00 кухня работает.`;$('[data-advice]').textContent=s.a;
 if(s!==slot){slot=s;hb.textContent=s.b;let i=$(`img[data-p="${s.p}"]`,plates);if(!i){i=$('img:not([data-p])',plates);if(i&&i.src.includes(s.p))i.dataset.p=s.p;else{i=el('img',{src:`img/${s.p}.webp`,alt:s.alt,width:1100,height:1100});i.dataset.p=s.p;plates.append(i);void i.offsetWidth}}
  $$('img',plates).forEach(q=>{const on=q===i;if(!on&&q.classList.contains('on'))q.classList.add('off');if(on)q.classList.remove('off');q.classList.toggle('on',on);q.toggleAttribute('aria-hidden',!on)})}}
$('img',plates).dataset.p='p-plov';
function tick(){if(!live)return;const t=ufa(),[h,m]=t.split(':').map(Number);hour(h+m/60,t)}tick();setInterval(tick,30000);
rng.oninput=()=>{live=false;hour(+rng.value)};
const dial=$('[data-dial]');let drag=false;const at=e=>{const r=dial.getBoundingClientRect();let a=Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI+90;live=false;hour(Math.round(((a+360)%360)/15)%24)};
let x0=0;dial.onpointerdown=e=>{drag=e.pointerType==='touch'?'tap':'on';x0=e.clientX;if(drag==='on'){e.preventDefault();dial.setPointerCapture(e.pointerId);at(e)}};
// на телефоне вертикальная прокрутка поверх блюда не должна менять время
dial.onpointermove=e=>{if(drag==='tap'&&Math.abs(e.clientX-x0)>12)drag='on';if(drag==='on')at(e)};dial.onpointerup=e=>{if(drag)at(e);drag=false};dial.onpointercancel=()=>drag=false;
hb.onclick=()=>{if(slot.id){fly(hb,ALL[slot.id].img);const h=+rng.value;if(!live)$('[name=time]').value=String(h).padStart(2,'0')+':00';set(slot.id,(cart[slot.id]||0)+1)}else $('#lyagan').scrollIntoView({behavior:calm?'auto':'smooth'})};

/* сборка лягана */
let g=6;$$('[data-g]').forEach(b=>b.onclick=()=>{g=Math.max(2,Math.min(40,g+ +b.dataset.g));$('[data-guests]').textContent=g});
$('[data-build]').onsubmit=e=>{e.preventDefault();const v=$$('[data-build] input:checked').map(i=>i.value);$('[data-berr]').textContent=v.length?'':'Выберите хотя бы одно блюдо.';if(!v.length)return;cart.lyagan={t:`на ${g} гостей: ${v.join(', ')}`};sync();last=e.submitter;dlg.showModal();document.documentElement.style.overflow='hidden'};

/* движение при прокрутке */
const grow=$('#grow'),st=grow.style,spin=$('[data-spin]');
function scroll(){const vh=innerHeight,r=grow.getBoundingClientRect();
 if(!calm){const p=Math.max(0,Math.min(1,-r.top/(r.height-vh||1))),q=Math.min(1,p/.75),vm=Math.min(innerWidth*.44,vh*.34),iw=Math.max(innerWidth,vh*1175/1517),full=Math.hypot(innerWidth,vh)*.62;const R=vm+(full-vm)*q*q;st.setProperty('--r',R+'px');st.setProperty('--z',Math.min(1.06,R*2.02/iw));st.setProperty('--iw',iw+'px');st.setProperty('--o',.5*q);
  plates.style.setProperty('--sr',scrollY*.05+'deg');spin.style.setProperty('--sr',spin.parentElement.getBoundingClientRect().top*-.045+'deg')}
 $('.mob').classList.toggle('on',scrollY>vh*.7)}
let q=false;addEventListener('scroll',()=>{if(!q){q=true;requestAnimationFrame(()=>{q=false;scroll()})}},{passive:true});addEventListener('resize',scroll);scroll();
const io=new IntersectionObserver(es=>{es.filter(e=>e.isIntersecting).forEach((e,i)=>{e.target.style.setProperty('--d',i*.08+'s');e.target.classList.add('in');io.unobserve(e.target);if('rate' in e.target.dataset&&!calm){const t0=performance.now();(function f(t){const k=Math.min(1,Math.max(0,(t-t0)/900));e.target.textContent=(1+3.5*(1-(1-k)**3)).toFixed(1).replace('.',',');if(k<1)requestAnimationFrame(f)})(t0)}})},{rootMargin:'0px 0px -8% 0px'});
$$('[data-r]').forEach(e=>io.observe(e));sync();
