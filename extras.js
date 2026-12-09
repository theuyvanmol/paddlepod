/* PaddlePod staging: design polish (trust strip, help me choose, testimonials placeholders, mobile bar, hero water) */
(function(){
const path=location.pathname.replace(/\/$/,'')||'/';
const $=(s,r=document)=>r.querySelector(s),el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const open=o=>{if(window.PPBook&&localStorage.getItem('pp.mode')!=='orig')PPBook.open(o);else location.href=localStorage.getItem('pp.mode')==='orig'?'/book/original/':'/book/'};
function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
ready(()=>{
 const link=document.createElement('link');link.rel='stylesheet';link.href='/extras.css';document.head.appendChild(link);
 /* parent login: in the header on every page (next to Book now) and in the mobile menu */
 const PL='/account/#parent-login',PU='/account/?signup=1#parent-login';
 const ICO='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
 document.querySelectorAll('.uicore-cta-wrapper').forEach(w=>{if(w.querySelector('.fx-login'))return;const a=el(`<a class="fx-login" href="${PL}" aria-label="Parent login">${ICO}<span>Parent login</span></a>`);w.insertBefore(a,w.firstChild)});
 /* mobile menu: one visible toggle, opens a panel built from the site menu */
 const tgs=[...document.querySelectorAll('.uicore-toggle.uicore-ham')];tgs.slice(1).forEach(t=>t.style.setProperty('display','none','important'));
 const ul=document.querySelector('ul.uicore-menu');
 if(tgs[0]&&ul){const items=[...ul.children].map(li=>{const a=li.querySelector(':scope>a');const subs=[...li.querySelectorAll(':scope>.sub-menu>li>a')];return a?`<li><a href="${a.getAttribute('href')}">${a.textContent.trim()}</a>${subs.length?`<ul>${subs.map(x=>`<li><a href="${x.getAttribute('href')}">${x.textContent.trim()}</a></li>`).join('')}</ul>`:''}</li>`:''}).join('');
  const pn=el(`<div class="fx-mnav" id="fx-mnav" hidden><nav aria-label="Main menu"><a class="fx-mlogin" href="${PL}">${ICO} Parent login</a><ul>${items}</ul><a class="fx-mbook" href="/book/">Book now</a><p><a href="tel:01912817678">0191 281 7678</a> · <a href="mailto:hello@paddlepod.co.uk">hello@paddlepod.co.uk</a></p></nav></div>`);document.body.appendChild(pn);
  const t=tgs[0];t.setAttribute('aria-controls','fx-mnav');t.setAttribute('aria-expanded','false');t.setAttribute('aria-label','Open menu');
  const set=o=>{pn.hidden=!o;t.classList.toggle('fx-on',o);t.setAttribute('aria-expanded',o);t.setAttribute('aria-label',o?'Close menu':'Open menu');document.documentElement.style.overflow=o?'hidden':''};
  t.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();set(pn.hidden)},true);
  pn.addEventListener('click',e=>{if(e.target===pn||e.target.closest('a'))set(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pn.hidden)set(false)})}
 const foot=document.getElementById('uicore-tb-footer')||document.querySelector('footer');
 const heroes=[...document.querySelectorAll('.pp-hero')];
 /* hero: the PaddlePod video plays muted on a loop behind the text (photo stays as the fallback);
    skipped for people who ask for reduced motion or data saving. "Watch the video" opens it with sound. */
 if(heroes[0]&&path==='/'){const h=heroes[0];const calm=matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator.connection&&navigator.connection.saveData);
  if(!calm){const v=el('<div class="fx-hvid" aria-hidden="true"><iframe tabindex="-1" title="" allow="autoplay; encrypted-media" src="https://www.youtube-nocookie.com/embed/etRPnb6dcGg?autoplay=1&mute=1&loop=1&playlist=etRPnb6dcGg&controls=0&disablekb=1&fs=0&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3"></iframe></div>');
   h.insertBefore(v,h.firstChild);h.classList.add('fx-has-vid');
   const fit=()=>{const r=h.getBoundingClientRect(),f=v.firstChild;let w=r.width,hh=w*9/16;if(hh<r.height){hh=r.height;w=hh*16/9}f.style.width=w+'px';f.style.height=hh+'px'};fit();addEventListener("resize",fit);addEventListener("load",fit);setTimeout(fit,1500);
   v.firstChild.addEventListener('load',()=>setTimeout(()=>v.classList.add('on'),1200))}}
 /* hero: a calm "Watch the video" button instead of autoplay */
 if(heroes[0]&&path==='/'){const bt=heroes[0].querySelector('.pp-btns,.elementor-widget-button')||heroes[0];const wb=el('<button type="button" class="fx-watch" aria-label="Watch the PaddlePod video"><span>&#9654;</span> Watch the video</button>');
  const row=heroes[0].querySelector('.pp-btns');(row||bt).appendChild(wb);
  wb.onclick=()=>{const m=el('<div class="fx-modal" role="dialog" aria-modal="true"><div class="fx-modal-in"><button class="fx-x" aria-label="Close">&times;</button><iframe allow="autoplay; encrypted-media; fullscreen" allowfullscreen src="https://www.youtube-nocookie.com/embed/etRPnb6dcGg?autoplay=1&rel=0&modestbranding=1" title="PaddlePod video"></iframe></div></div>');document.body.appendChild(m);const x=()=>m.remove();m.onclick=e=>{if(e.target===m||e.target.classList.contains('fx-x'))x()};document.addEventListener('keydown',function k(e){if(e.key==='Escape'){x();document.removeEventListener('keydown',k)}})}}
 /* home page: where parents log in (animated, immersive; calm for reduced motion) */
 if(path==='/'){
  const wave=c=>`<svg viewBox="0 0 1440 110" preserveAspectRatio="none"><path fill="${c}" d="M0,64 C180,110 360,20 540,48 C720,76 900,110 1080,72 C1260,34 1350,40 1440,64 L1440,110 L0,110 Z"/></svg>`;
  const W=(pos,l,c)=>`<div class="fx-wv ${pos} ${l}" aria-hidden="true">${wave(c)}${wave(c)}</div>`;
  const I={cal:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',star:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',swap:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',shield:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>'};
  const sec=el(`<section class="fx-acct" id="parent-account" aria-labelledby="fx-acct-h">
   ${W('t','l1','#ffffff')}${W('t','l2','rgba(255,255,255,.6)')}${W('b','l2','rgba(255,255,255,.6)')}${W('b','l1','#ffffff')}
   <div class="fx-acct-in">
    <div class="fx-acct-t">
     <span class="fx-eb fx-rv"><i></i>Already swimming with us?</span>
     <h2 id="fx-acct-h" class="fx-rv d1">Your swim journey, <em>all in one place<svg viewBox="0 0 240 14" preserveAspectRatio="none" aria-hidden="true"><path d="M2,9 C40,2 80,13 120,7 C160,1 200,12 238,5"/></svg></em></h2>
     <p class="fx-lead fx-rv d2">Log in to your PaddlePod account to manage lessons, follow progress and keep your family's details up to date, from your phone or computer.</p>
     <ul class="fx-feat">
      <li class="fx-rv d2"><span class="ic">${I.cal}</span><div><b>Your bookings</b><span>See what's next, book more or cancel</span></div></li>
      <li class="fx-rv d3"><span class="ic">${I.star}</span><div><b>Progress and certificates</b><span>Reports after lessons, badges to download</span></div></li>
      <li class="fx-rv d3"><span class="ic">${I.swap}</span><div><b>Waiting lists and moves</b><span>Ask for a new day or time in a tap</span></div></li>
      <li class="fx-rv d4"><span class="ic">${I.shield}</span><div><b>Details and payments</b><span>Medical info, contacts and cards</span></div></li>
     </ul>
     <div class="fx-cta fx-rv d5"><a class="go" href="${PL}">${ICO} Parent login</a><a class="nw" href="${PU}">Create an account</a></div>
     <small class="fx-note fx-rv d5">Booked without an account? Create one with the same email address and your bookings will be waiting for you.</small>
    </div>
    <div class="fx-ph-wrap fx-rv d2" aria-hidden="true">
     <div class="fx-ph-glow"></div>
     <div class="fx-float f1"><span class="dot">${I.star}</span><div>Stage 3 passed<small>Certificate ready</small></div></div>
     <div class="fx-float f2"><span class="dot">${I.cal}</span><div>Saturday 9:30<small>Place confirmed</small></div></div>
     <div class="fx-ph"><div class="fx-scr">
      <div class="top"><small>My PaddlePod</small><b>Hi Sarah</b></div>
      <div class="card c1"><div class="lbl">Next lesson</div><div class="row"><div class="day">SAT<b>14</b></div><div><div class="nm">Mia · Toddlers</div><div class="sb">9:30 · Killingworth</div></div></div></div>
      <div class="card c2"><div class="lbl">Progress</div><div class="row"><svg class="fx-ring" viewBox="0 0 54 54"><circle class="bg" cx="27" cy="27" r="22"/><circle class="fg" cx="27" cy="27" r="22"/><text x="27" y="31" text-anchor="middle">70%</text></svg><div><div class="nm">Junior Stage 3</div><div class="sb">Front crawl 10m ✓</div><div class="fx-bar"><i></i></div></div></div></div>
      <div class="card c3"><div class="row" style="margin:0"><span class="fx-medal">${I.star}</span><div><div class="nm">New certificate</div><div class="sb">Leo · Water confidence</div></div></div></div>
      <div class="fx-toast"><i>✓</i><div><b>Booking confirmed</b><br>Open swim · Sun 10:00</div></div>
     </div></div>
    </div>
   </div></section>`);
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!calm){const n=innerWidth<600?7:14;for(let i=0;i<n;i++){const b=document.createElement('span');b.className='fx-bub';const z=6+Math.random()*22;b.style.cssText=`left:${Math.random()*100}%;width:${z}px;height:${z}px;animation-duration:${9+Math.random()*10}s;animation-delay:${-Math.random()*15}s`;sec.appendChild(b)}}
  const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){sec.classList.add('in');io.disconnect()}}),{threshold:.2}):null;
  /* gentle 3D tilt of the phone with the mouse (desktop only) */
  if(!calm&&matchMedia('(hover:hover) and (pointer:fine)').matches){const ph=sec.querySelector('.fx-ph'),wr=sec.querySelector('.fx-ph-wrap');
   wr.addEventListener('pointermove',e=>{const r=wr.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;ph.style.transform=`rotateY(${x*16}deg) rotateX(${-y*12}deg)`});
   wr.addEventListener('pointerleave',()=>{ph.style.transform=''})}
  let tries=0;const place=()=>{const w=document.querySelector('.ppw');if(w&&w.parentNode){w.parentNode.insertBefore(sec,w.nextSibling)}else if(++tries<15){return setTimeout(place,200)}else if(foot){foot.parentNode.insertBefore(sec,foot)}
   /* waves take the colour of the sections above and below, so the join is seamless */
   const bg=e=>{while(e&&e!==document.documentElement){const c=getComputedStyle(e).backgroundColor;if(c&&c!=='transparent'&&!/rgba\(0, 0, 0, 0\)/.test(c))return c;e=e.parentElement}return '#ffffff'};
   const up=bg(sec.previousElementSibling||sec.parentNode),dn=bg(sec.nextElementSibling||sec.parentNode);
   sec.querySelectorAll('.fx-wv.t path').forEach(x=>x.setAttribute('fill',up));sec.querySelectorAll('.fx-wv.b path').forEach(x=>x.setAttribute('fill',dn));
   if(io)io.observe(sec);else sec.classList.add('in')};place()}
 /* trust strip + live places + help me choose + testimonials on the home page */
 if(path==='/'&&heroes[0]){
  const top=heroes[0].closest('.e-parent')||heroes[0];
  const strip=el(`<section class="fx-trust"><ul><li><b data-n="2">0</b><span>venues, Killingworth and Shiremoor</span></li><li><b data-n="7">0</b><span>days a week of classes</span></li><li><b data-n="10">0</b><span>swim stages after Nemo</span></li><li><b data-n="0" data-p="£">£0</b><span>booking fee, ever</span></li></ul></section>`);
  top.parentNode.insertBefore(strip,top.nextSibling);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.disconnect();strip.querySelectorAll('b').forEach(b=>{const n=+b.dataset.n,p=b.dataset.p||'';if(!n){b.textContent=p+'0';return}let i=0;const t=setInterval(()=>{i++;b.textContent=p+Math.round(n*i/24);if(i>=24)clearInterval(t)},40)})}),{threshold:.4});io.observe(strip);
  /* the Help me choose quiz replaces the long enquiry form on the home page (Contact keeps it) */
  [...document.querySelectorAll('h2,h3')].filter(h=>/Let us find your perfect class/i.test(h.textContent)).forEach(h=>{const c=h.closest('.e-parent');if(c)c.style.display='none'});
  /* move the live places widget up under the strip */
  let tries=0;const mv=setInterval(()=>{const w=document.querySelector('.ppw');if(w||++tries>30){clearInterval(mv);if(w)strip.parentNode.insertBefore(w,strip.nextSibling)}},200);
 }
 const later=cb=>{let n=0;const t=setInterval(()=>{if(document.querySelector('.ppw')||++n>15){clearInterval(t);cb()}},200)};
 later(()=>{
 /* help me choose */
 if(foot&&['/','/learn-swim','/nemo-swimming-journey','/swim'].includes(path)){
  const Q=[['Who is swimming?',[['Baby','Under 18 months','B&T'],['Toddler','18 to 36 months','B&T'],['Pre-school','3 to 4 years','PS'],['School age','5 years and up','J']]],
   ['What matters most?',[['Confidence','Happy and relaxed in the water',''],['Water safety','Skills that keep them safe',''],['Fun','Laughing and splashing',''],['Technique','Proper strokes and badges','']]],
   ['When suits you?',[['Weekday mornings','',''],['After school','',''],['Weekends','',''],['Not sure','',''] ]]];
  const sec=el(`<section class="fx-help"><div class="fx-help-in"></div></section>`),box=sec.firstChild;let step=0,ans=[];
  const draw=()=>{if(step>=3){const g=ans[0][2]||'J',who=ans[0][0];const nm={baby:'Nemo Babies',toddler:'Nemo Toddlers','pre-school':'Nemo Pre-school','school age':'Nemo Juniors'}[who.toLowerCase()];
    box.innerHTML=`<div class="e">Your match</div><div class="res"><div class="big">${nm}</div><p>Based on ${who.toLowerCase()} swimmers who want ${ans[1][0].toLowerCase()}, ${ans[2][0].toLowerCase()}.</p><button class="go">See places and book</button><button class="back">Start again</button></div>`;
    box.querySelector('.go').onclick=()=>open({kind:'lesson',grp:g,venue:'Killingworth'});box.querySelector('.back').onclick=()=>{step=0;ans=[];draw()};return}
   const q=Q[step];box.innerHTML=`<div class="e">Help me choose a class</div><h2>${q[0]}</h2><div class="dots">${[0,1,2].map(i=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div><div class="opts">${q[1].map((o,i)=>`<button data-i="${i}">${o[0]}${o[1]?`<small>${o[1]}</small>`:''}</button>`).join('')}</div>${step?'<button class="back">Back</button>':''}`;
   box.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{ans[step]=q[1][+b.dataset.i];step++;draw()});const bk=box.querySelector('.back');if(bk)bk.onclick=()=>{step--;ans.length=step;draw()}};
  draw();foot.parentNode.insertBefore(sec,foot);
 }
 /* testimonials (placeholders until real quotes are supplied) */
 if(foot&&path==='/'&&(window.PP_TESTIMONIALS||/[?&]testimonials=1/.test(location.search))){
  const T=window.PP_TESTIMONIALS||[['Replace with a real parent quote about the first lesson.','Parent name','Nemo Babies','#fee003'],['Replace with a real parent quote about confidence in the water.','Parent name','Nemo Pre-school','#309985'],['Replace with a real parent quote about the team or the cafe.','Parent name','Nemo Juniors','#f0701e']];
  const ph=!window.PP_TESTIMONIALS;
  foot.parentNode.insertBefore(el(`<section class="fx-testi"><h2>What families say</h2><p class="s">${ph?'Placeholder layout. Add real parent quotes in a PP_TESTIMONIALS list.':'Real words from PaddlePod families.'}</p><div class="g">${T.map(t=>`<figure style="--c:${t[3]}">${ph?'<span class="ph">PLACEHOLDER</span>':''}<blockquote>“${t[0]}”</blockquote><figcaption>${t[1]}<span>${t[2]}</span></figcaption></figure>`).join('')}</div></section>`),foot);
 }
 });
 /* sticky mobile book bar */
 if(!/^\/(book|account)/.test(path)){document.body.appendChild(el(`<div class="fx-sticky"><a class="y" href="/book/" data-fxbook>Book a class</a><a class="l" href="/learn-swim/">Find my class</a></div>`));
  document.querySelector('[data-fxbook]').addEventListener('click',e=>{if(window.PPBook&&localStorage.getItem('pp.mode')!=='orig'){e.preventDefault();PPBook.open({kind:'lesson'})}else if(localStorage.getItem('pp.mode')==='orig'){e.currentTarget.href='/book/original/'}})}
});
})();
