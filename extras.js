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
 /* home page: where parents log in */
 if(path==='/'){const sec=el(`<section class="fx-acct" aria-labelledby="fx-acct-h"><div class="fx-acct-in">
   <div class="fx-acct-t"><span class="fx-eb">Already swimming with us?</span><h2 id="fx-acct-h">Your PaddlePod account</h2>
   <p>Log in to manage everything for your family in one place.</p>
   <ul><li>See and change your bookings</li><li>Read progress reports and download certificates</li><li>Join waiting lists and request a class move</li><li>Update medical details, contacts and payments</li></ul></div>
   <div class="fx-acct-b"><a class="fx-acct-in1" href="${PL}">${ICO} Parent login</a><a class="fx-acct-in2" href="${PU}">New to PaddlePod? Create an account</a><small>Booked without an account? Create one with the same email and your bookings will be easy to find.</small></div></div></section>`);
  let tries=0;const place=()=>{const w=document.querySelector('.ppw');if(w&&w.parentNode){w.parentNode.insertBefore(sec,w.nextSibling)}else if(++tries<15){return setTimeout(place,200)}else if(foot){foot.parentNode.insertBefore(sec,foot)}};place()}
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
