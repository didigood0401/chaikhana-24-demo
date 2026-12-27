'use strict';
// Настройки заведения. WHATSAPP: впишите номер цифрами, и отправка заказов включится.
// Цены: впишите число в price, и сумма заказа начнёт считаться сама.
const WHATSAPP='';
const MENU=[
 {id:'shashlyki',n:'Шашлык и кебаб',items:[{id:'govsh',n:'Шашлык из говядины',d:'С углей, с луком и красным соусом.',img:'shashlyk'},{id:'lyulya',n:'Люля и шашлык',d:'На одном лягане, с овощами и лимоном.',img:'lyulya'},{id:'rulet',n:'Кебаб в лаваше',d:'С салатом и двумя соусами.',img:'rulet'}]},
 {id:'goryachee',n:'Плов и горячее',items:[{id:'plov',n:'Плов с говядиной',d:'Рис, морковь, говядина, лимон.',img:'plov'},{id:'gov',n:'Говядина с картофелем',d:'С овощами и острым соусом.',img:'govyadina'},{id:'kazan',n:'Мясо с картофелем и перцем',d:'К нему тарелка зелени с луком.',img:'kazan'},{id:'lagman',n:'Лагман'},{id:'manty',n:'Манты'}]},
 {id:'supy',n:'Супы',items:[{id:'shurpa',n:'Шурпа'},{id:'borsch',n:'Борщ'}]},
 {id:'lepeshki',n:'Лепёшки и закуски',items:[{id:'lep',n:'Лепёшка',d:'С золотистой коркой и кунжутом.',img:'lepeshki'},{id:'ovoshi',n:'Овощная тарелка',d:'Огурцы, помидоры, зелень, лимон.',img:'ovoshi'},{id:'salat',n:'Салат'},{id:'shaurma',n:'Шаурма'},{id:'chai',n:'Чай'}]}];
MENU.forEach(c=>c.items.forEach(x=>x.price??=null));
const ALL=Object.fromEntries(MENU.flatMap(c=>c.items).map(x=>[x.id,x]));
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};

/* заказ */
let cart={};try{cart=JSON.parse(localStorage.getItem('chaikhana2'))||{}}catch{}
for(const k in cart)if(!(cart[k]>0||(k==='lyagan'&&cart[k]&&cart[k].t)))delete cart[k];else if(k!=='lyagan'&&!ALL[k])delete cart[k];
const total=()=>Object.entries(cart).reduce((s,[k,v])=>s+(k==='lyagan'?1:v),0);
function set(id,n){if(n>0)cart[id]=Math.min(n,99);else delete cart[id];sync()}
function stepper(id){const s=el('div',{className:'step'}),n=ALL[id].n;s.append(el('button',{type:'button',textContent:'−',ariaLabel:'Убрать: '+n,onclick:()=>{set(id,cart[id]-1);refocus(id)}}),el('output',{textContent:cart[id]}),el('button',{type:'button',textContent:'+',ariaLabel:'Ещё: '+n,onclick:()=>{set(id,cart[id]+1);refocus(id)}}));return s}
let last;function refocus(id){const box=(dlg.open?dlg:document).querySelector(`[data-ctl="${id}"]`);const b=box&&box.querySelector('button:last-child');if(b)b.focus({preventScroll:true})}
function ctl(box,id){box.replaceChildren(cart[id]?stepper(id):el('button',{type:'button',className:'add',textContent:'В заказ',ariaLabel:'В заказ: '+ALL[id].n,onclick:e=>{fly(e.currentTarget,ALL[id].img);set(id,1);refocus(id)}}))}
function fly(from,img){if(calm||!img)return;const t=$$('[data-open]').find(b=>b.offsetParent&&b.getBoundingClientRect().top<innerHeight&&b.getBoundingClientRect().top>=0);if(!t)return;const a=from.getBoundingClientRect(),b=t.getBoundingClientRect(),i=el('img',{src:`img/${img}.webp`,className:'fly',alt:''});i.style.cssText=`left:${a.left+a.width/2-45}px;top:${a.top-45}px;width:90px;height:90px`;document.body.append(i);
 i.animate([{transform:'none'},{transform:`translate(${(b.left-a.left)*.5}px,${(b.top-a.top)*.5-90}px) scale(1.1) rotate(120deg)`,offset:.45},{transform:`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top-a.top+20}px) scale(.2) rotate(300deg)`,opacity:.6}],{duration:750,easing:'cubic-bezier(.4,0,.3,1)'}).onfinish=()=>i.remove()}
const dlg=$('.ord');
function sync(){try{localStorage.setItem('chaikhana2',JSON.stringify(cart))}catch{}
 const n=total();$$('[data-count]').forEach(c=>{c.hidden=!n;c.textContent=n;const p=c.parentElement;p.classList.remove('bump');void p.offsetWidth;if(n)p.classList.add('bump')});
 $$('main [data-ctl]').forEach(b=>ctl(b,b.dataset.ctl));
 $('[data-side]').replaceChildren(...(n?[el('ul',{},...Object.entries(cart).map(([k,v])=>el('li',{},el('span',{textContent:k==='lyagan'?'Ляган на компанию':ALL[k].n}),el('b',{textContent:k==='lyagan'?1:v})))),el('button',{className:'btn y',textContent:'Оформить',onclick:e=>opened(e.currentTarget)})]:[el('p',{textContent:'Добавьте блюда. Сумму назовём, когда подтвердим заказ.'})]));$('[data-empty]').hidden=!!n;$('[data-full]').hidden=!n;
 $('[data-lines]').replaceChildren(...Object.entries(cart).map(([k,v])=>{const ly=k==='lyagan',x=ly?{n:'Ляган на компанию',img:'lyagan2'}:ALL[k];const box=el('div');if(ly)box.append(el('button',{type:'button',className:'x',textContent:'Убрать',onclick:()=>{delete cart.lyagan;sync()}}));else{box.dataset.ctl=k;box.append(stepper(k))}
  const nm=el('div',{textContent:x.n});if(ly)nm.append(el('small',{textContent:v.t}));return el('li',{},x.img?el('img',{src:`img/${x.img}.webp`,alt:'',width:64,height:64}):el('i'),nm,box)}));
 const up=['lep','ovoshi','chai','shurpa'].filter(i=>!cart[i]).slice(0,3);$('[data-up]').hidden=!up.length;$('[data-upl]').replaceChildren(...up.map(i=>el('button',{type:'button',textContent:'+ '+ALL[i].n,onclick:()=>set(i,1)})));
 const ps=Object.entries(cart).map(([k,v])=>k==='lyagan'?null:ALL[k].price==null?null:ALL[k].price*v);$('.note').textContent=n&&ps.every(p=>p!=null)?`Итого ${ps.reduce((a,b)=>a+b,0).toLocaleString('ru')} ₽`:'Сумму назовём, когда подтвердим заказ.'}
function text(){const m=$('[name=mode]:checked').value,t=$('[name=time]').value,nm=$('[name=name]').value.trim(),ad=$('[name=addr]').value.trim();
 return ['Здравствуйте! Хочу заказать:',...Object.entries(cart).map(([k,v])=>k==='lyagan'?`• Ляган: ${v.t}`:`• ${ALL[k].n} × ${v}`),'',m+(t?`, к ${t}`:', как можно скорее'),...(m.includes('доставка')&&ad?['Адрес: '+ad]:[]),...(nm?['Имя: '+nm]:[]),'Подтвердите, пожалуйста, и назовите сумму.'].join('\n')}
const ok=()=>{const a=$('[name=addr]'),bad=$('[name=mode]:checked').value.includes('доставка')&&!a.value.trim();$('[data-oerr]').textContent=bad?'Укажите адрес доставки.':'';a.setAttribute('aria-invalid',bad);if(bad)a.focus();return !bad};
$$('[data-open]').forEach(b=>b.onclick=()=>{last=b;dlg.showModal();document.documentElement.style.overflow='hidden'});
dlg.addEventListener('close',()=>{document.documentElement.style.overflow='';last&&last.focus({preventScroll:true})});
$('[data-close]').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
/* способ получения: шапка, секция доставки и заказ связаны */
function mode(v){$$('[name=mode]').forEach(r=>r.checked=r.value===v);$('[data-addr]').hidden=!v.includes('доставка');$('[data-oerr]').textContent='';$$('[data-m]').forEach((b,i)=>{const on=b.dataset.m===v;b.setAttribute('aria-pressed',on);if(on)$('[data-mode]').style.setProperty('--i',i)})}
$$('[name=mode]').forEach(r=>r.onchange=()=>mode(r.value));$$('[data-m]').forEach(b=>b.onclick=()=>mode(b.dataset.m));mode('Нужна доставка');
const opened=b=>{last=b;dlg.showModal();document.documentElement.style.overflow='hidden'};
$$('[data-go]').forEach(b=>b.onclick=()=>{mode(b.dataset.go);if(total())opened(b);else $('#menu').scrollIntoView({behavior:calm?'auto':'smooth'})});
$('[data-hits]').onclick=()=>{cart.govsh=1;cart.shurpa=1;sync()};
$('[data-wa]').onclick=()=>{if(!ok())return;if(!WHATSAPP){$('[data-oerr]').textContent='Это демо: заказ никуда не отправлен. Отправку включим после подтверждения номера.';return}window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text())}`,'_blank','noopener')};
$('[data-copy]').onclick=async e=>{if(!ok())return;const b=e.currentTarget;try{await navigator.clipboard.writeText(text());b.textContent='Скопировано'}catch{b.textContent='Не удалось скопировать'}setTimeout(()=>b.textContent='Скопировать список',2000)};

/* меню: карточки с фото, остальное строками */
const box=id=>{const c=el('div');c.dataset.ctl=id;return c};
$('[data-menu]').append(...MENU.map(c=>{const s=el('section',{className:'cat',id:c.id},el('h3',{textContent:c.n}),el('div',{className:'cards'},...c.items.filter(x=>x.img).map(x=>{const a=el('article',{className:'dish'},el('div',{className:'ph'},el('img',{src:`img/${x.img}.webp`,alt:x.n,loading:'lazy',width:900,height:900})),el('h4',{textContent:x.n}),el('p',{textContent:x.d+(x.price!=null?` ${x.price} ₽`:'')}),box(x.id));a.dataset.r='';return a})));
 const rest=c.items.filter(x=>!x.img);if(rest.length)s.append(el('ul',{className:'rows'},...rest.map(x=>{const l=el('li',{},el('span',{textContent:x.n+(x.price!=null?`, ${x.price} ₽`:'')}),box(x.id));l.dataset.r='';return l})));return s}));
$('[data-tabs]').append(...MENU.map(c=>el('a',{href:'#'+c.id,textContent:c.n})));

/* ляган */
let g=6;$$('[data-g]').forEach(b=>b.onclick=()=>{g=Math.max(2,Math.min(40,g+ +b.dataset.g));$('[data-guests]').textContent=g});
$('[data-build]').onsubmit=e=>{e.preventDefault();const v=$$('[data-build] input:checked').map(i=>i.value);$('[data-berr]').textContent=v.length?'':'Выберите хотя бы одно блюдо.';if(!v.length)return;cart.lyagan={t:`на ${g} гостей: ${v.join(', ')}`};sync();opened(e.submitter)};

/* время в Уфе */
const now=()=>$('[data-now]').textContent='Сейчас в Уфе '+new Intl.DateTimeFormat('ru',{timeZone:'Asia/Yekaterinburg',hour:'2-digit',minute:'2-digit'}).format(new Date())+', мы работаем';now();setInterval(now,30000);

/* движение */
const seal=$('.seal'),hbg=$('.hbg'),par=$('[data-par]'),cats=$$('.cat'),tabs=$$('[data-tabs] a');let cur;
function scroll(){const y=scrollY,vh=innerHeight;if(!calm){seal.style.setProperty('--sr',y*.18+'deg');hbg.style.setProperty('--hz',1+Math.min(.08,y/9000));const r=par.parentElement.getBoundingClientRect();par.style.setProperty('--py',Math.max(-5,Math.min(5,(r.top+r.height/2-vh/2)/vh*7))+'%')}
 $('.mob').classList.toggle('on',y>vh*.6);
 let k=0;cats.forEach((c,i)=>{if(c.getBoundingClientRect().top<vh*.4)k=i});if(k!==cur){cur=k;tabs.forEach((t,i)=>i===k?t.setAttribute('aria-current','true'):t.removeAttribute('aria-current'));const t=tabs[k],p=t.parentElement;p.scrollTo({left:t.offsetLeft-p.clientWidth/2+t.offsetWidth/2,behavior:calm?'auto':'smooth'})}}
let q=false;addEventListener('scroll',()=>{if(!q){q=true;requestAnimationFrame(()=>{q=false;scroll()})}},{passive:true});addEventListener('resize',scroll);scroll();
const io=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,i)=>{e.target.style.setProperty('--dl',i*.08+'s');e.target.classList.add('in');io.unobserve(e.target)}),{rootMargin:'0px 0px -8% 0px'});
$$('[data-r]').forEach(e=>io.observe(e));
const ar=$('[data-ar]');new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){ar.classList.add('in');o.disconnect()}},{threshold:.3}).observe(ar.parentElement);
sync();
