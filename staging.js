/* PaddlePod staging: booking system switch + integration (replaces the original staging.js) */
(function(){
if(!/^\/(account|book)\/(?!original)/.test(location.pathname)){const l=document.createElement('link');l.rel='stylesheet';l.href='/fx.css';document.head.appendChild(l);const j=document.createElement('script');j.src='/fx.js';document.head.appendChild(j);const x=document.createElement('script');x.src='/extras.js';document.head.appendChild(x)}
const MODE=()=>{try{return localStorage.getItem('pp.mode')==='orig'?'orig':'new'}catch(e){return'new'}};
const path=location.pathname;
/* mobile menu: built in extras.js (the theme's own menu script is not part of this static mirror) */
const isBookLink=a=>/book a|book now|book an|book pool|book your|book your first|find a swimming class|book session|gift voucher/i.test(a.textContent)||/\/book\/?$/.test(a.getAttribute('href')||'');
function ctx(a){const t=(a.textContent||'').toLowerCase().trim();const o={};
 if(/\/play\//.test(path))o.kind='play';
 if(/class|lesson|find a swimming/.test(t)||/learn-swim|nemo-swimming-journey/.test(path))o.kind='lesson';
 if(/session|open swim|family|sensory|voucher/.test(t))o.kind=/sensory/.test(t)?'sensory':/family/.test(t)?'family':'open';
 const m=path.match(/nemo-swimming-journey\/(baby|toddler|preschool|junior)/);if(m){o.kind='lesson';o.grp={baby:'B&T',toddler:'B&T',preschool:'PS',junior:'J'}[m[1]]}
 return o}
/* load the booking engine */
const load=(src,type)=>new Promise(r=>{let e;if(type==='css'){e=document.createElement('link');e.rel='stylesheet';e.href=src}else{e=document.createElement('script');e.src=src}e.onload=e.onerror=r;document.head.appendChild(e)});
load('/pp/book.css','css');
load('/account/classes.js').then(()=>load('/pp/config.js')).then(()=>load('/pp/db.js')).then(()=>load('/pp/store.js')).then(()=>load('/pp/sync.js')).then(()=>load('/pp/book.js')).then(init);
function init(){
 const mode=MODE();
 /* links */
 document.querySelectorAll('a').forEach(a=>{if(isBookLink(a)&&!/#|\/account|customer-zone/.test(a.getAttribute('href')||'x')||/\/book\/?$/.test(a.getAttribute('href')||'')){a.setAttribute('href',mode==='orig'?'/book/original/':'/book/');a.removeAttribute('target')}});
 if(mode==='new'){document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const h=a.getAttribute('href')||'';if(/^\/book\/?$/.test(h)&&!a.closest('#bk')){e.preventDefault();e.stopPropagation();PPBook.open(ctx(a))}},true)}
 /* switch */
 const sw=document.createElement('div');sw.id='ppsw';sw.innerHTML='<button class="tg" aria-expanded="false" title="Staging tools">Staging</button><div class="op"><span>Private staging · no live transactions</span><button data-m="new" class="'+(mode==='new'?'on':'')+'">New system</button><button data-m="orig" class="'+(mode==='orig'?'on':'')+'">Original</button><a href="/account/#parent-home">Parent portal</a><a href="/account/#admin-dash">Staff portal</a></div>';
 sw.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('tg')){const o=sw.classList.toggle('open');b.setAttribute('aria-expanded',o);return}try{localStorage.setItem('pp.mode',b.dataset.m)}catch(x){}location.reload()};document.body.appendChild(sw);
 if(mode!=='new')return;
 /* page blocks */
 const foot=document.getElementById('uicore-tb-footer')||document.querySelector('footer');
 const after=re=>{if(!re)return null;const hd=[...document.querySelectorAll('h1,h2,h3')].find(x=>re.test(x.textContent));return hd&&hd.closest('.e-parent')};
 const add=(o,re)=>{if(!foot)return;const h=document.createElement('section');h.className='ppw';const a=after(re);if(a)a.parentNode.insertBefore(h,a.nextSibling);else foot.parentNode.insertBefore(h,foot);PPBook.widget(h,o);return h};
 const L={kind:'lesson',eyebrow:'BOOK A CLASS',title:'Next lesson places',sub:'Live places across both venues. Pick one and you are booked in two minutes.'};
 const W={kind:'open',eyebrow:'PAY AS YOU GO',title:'Next open swims',sub:'Open swims from £3.75 per person. No booking fee.'};
 const P={kind:'play',eyebrow:'PLAY AND SENSORY',title:'Play areas and calm pool sensory',sub:'Play areas are drop-in. Pool sensory sessions can be booked here.',count:3};
 const pg=path.replace(/\/$/,'')||'/';
 if(pg==='/')add(L);
 else if(pg==='/swim'){add(W,/Swim sessions for everyone/i);add(L,/Learn to Swim Journey/i)}
 else if(pg==='/learn-swim'||pg==='/nemo-swimming-journey')add(L,/easy to book/i);
 else if(/baby-swimming/.test(pg))add(Object.assign({},L,{title:'Next baby class places',stage:'B&T - 0-9,B&T - 9-18',grp:'B&T'}),/Classes at PaddlePod/i);
 else if(/toddler-swimming/.test(pg))add(Object.assign({},L,{title:'Next toddler class places',stage:'B&T - 18-30,B&T - 30-36',grp:'B&T'}),/Classes at PaddlePod/i);
 else if(/preschool-swimming/.test(pg))add(Object.assign({},L,{title:'Next pre-school class places',stage:'grp:PS',grp:'PS'}),/Classes at PaddlePod/i);
 else if(/junior-swimming/.test(pg))add(Object.assign({},L,{title:'Next junior class places',stage:'grp:J',grp:'J'}),/Classes at PaddlePod/i);
 else if(pg==='/play'){add(Object.assign({},P,{kind:'sensory',title:'Pool sensory sessions',eyebrow:'BOOK ONLINE',sub:'A calm, dimmed pool session with sensory toys. Book a place below.'}),/Classes at our venues/i)}
 else if(pg==='/venues'){PP.VENUES.forEach(v=>add(Object.assign({},L,{venue:v,title:v+': next lesson places',sub:'Live places at PaddlePod '+v+'. Pick one and you are booked in two minutes.',count:3}),v==='Killingworth'?/stunning heated 25m/i:/beautiful, warm 15m/i))}
 else if(pg==='/customer-zone'){const h=document.createElement('section');h.className='ppw';foot.parentNode.insertBefore(h,foot);myBookings(h)}
 /* forms: save enquiries so the team sees them in the staff area */
 document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;const d={};new FormData(f).forEach((v,k)=>{if(!/nonce|_wp|__fluent|http_referer/.test(k))d[k]=v});
  const em=Object.entries(d).find(([k])=>/email/i.test(k));if(em&&!/@/.test(em[1])){alert('Please add a valid email address.');return}
  const nm=[d['names[first_name]'],d['names[last_name]']].filter(Boolean).join(' ');const lg=f.querySelector('legend');
  PP.addEnquiry({form:lg?lg.textContent.trim():'Website form',name:nm,email:em?em[1]:'',fields:d});
  const ok=document.createElement('div');ok.style.cssText='background:#e3f5ef;color:#1c6b5a;padding:18px;border-radius:14px;font-weight:600';ok.textContent='Thank you. We have your message. (Test mode: the team can see it in the staff area.)';f.replaceWith(ok)},true);
}
/* customer zone: my bookings */
function myBookings(h){
 const draw=()=>{const D=PP.data(),bs=D.bookings,ws=D.waits;const row=b=>`<div class="ppw-bk${b.status==='cancelled'?' off':''}"><span class="d">${b.ref} · ${b.status==='check'?'Being checked by the team':b.status}</span><h3>${b.title}</h3><small>${b.venue} · ${new Date(b.date+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})} at ${b.time} · ${b.swimmers.map(x=>x.name).join(', ')||'Family'}</small>${b.status==='cancelled'?'':`<div class="ppw-bk-a">${b.kind==='lesson'?`<button data-mv="${b.id}">Move to another day or venue</button>`:''}<button class="cx" data-cx="${b.id}">Cancel</button></div>`}</div>`;
  h.innerHTML=`<div class="ppw-in"><div class="ppw-hd"><div><div class="e">CUSTOMER ZONE</div><h2>My bookings</h2><p class="s">Everything you have booked on this device. Move or cancel in one tap.</p></div><button class="ppw-all" id="nb">Book something new</button></div>${bs.length?bs.map(row).join(''):'<p class="ppw-none">No bookings yet.</p>'}${ws.length?`<h3 class="ppw-sub">Waiting and move list</h3>${ws.map(w=>`<div class="ppw-bk"><span class="d">${w.type==='move'?'Move request':'Waiting list'}</span><h3>${w.title||''}</h3><small>${w.venue||'Either venue'} · ${w.day||'any day'}</small></div>`).join('')}`:''}</div>`;
  h.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='nb')PPBook.open();if(b.dataset.cx&&confirm('Cancel this booking?')){PP.cancel(b.dataset.cx);draw()}if(b.dataset.mv)PPBook.open({mode:'move',bookingId:b.dataset.mv})}};
 draw();window.addEventListener('pp-store',draw)}
})();
