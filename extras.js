/* PaddlePod staging: design polish (trust strip, help me choose, testimonials placeholders, mobile bar, hero water) */
(function(){
const path=location.pathname.replace(/\/$/,'')||'/';
const $=(s,r=document)=>r.querySelector(s),el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const open=o=>{if(window.PPBook&&localStorage.getItem('pp.mode')!=='orig')PPBook.open(o);else location.href=localStorage.getItem('pp.mode')==='orig'?'/book/original/':'/book/'};
function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
ready(()=>{
 const link=document.createElement('link');link.rel='stylesheet';link.href='/extras.css';document.head.appendChild(link);
 const foot=document.getElementById('uicore-tb-footer')||document.querySelector('footer');
 const heroes=[...document.querySelectorAll('.pp-hero')];
 /* hero water + optional video */
 const wave=c=>`<svg viewBox="0 0 1440 120" preserveAspectRatio="none"><path d="M0 60 C 120 20 240 100 360 60 S 600 20 720 60 S 960 100 1080 60 S 1320 20 1440 60 V120 H0Z" fill="${c}"/><path transform="translate(720 0)" d="M0 60 C 120 20 240 100 360 60 S 600 20 720 60 S 960 100 1080 60 S 1320 20 1440 60 V120 H0Z" fill="${c}" style="display:none"/></svg>`;
 heroes.forEach(h=>{if(h.querySelector('.fx-water'))return;const w=el(`<div class="fx-water">${wave('rgba(255,255,255,.22)')}</div>`);h.appendChild(w)});
 if(heroes[0]&&path==='/'&&!reduce&&innerWidth>768&&!(navigator.connection&&navigator.connection.saveData)){const wrap=el('<div class="fx-yt" aria-hidden="true"><iframe title="" tabindex="-1" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/etRPnb6dcGg?autoplay=1&mute=1&loop=1&playlist=etRPnb6dcGg&controls=0&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&disablekb=1"></iframe></div>');heroes[0].insertBefore(wrap,heroes[0].firstChild);const f=wrap.firstChild;f.addEventListener('load',()=>setTimeout(()=>wrap.classList.add('on'),1800))}
 /* trust strip + live places + help me choose + testimonials on the home page */
 if(path==='/'&&heroes[0]){
  const top=heroes[0].closest('.e-parent')||heroes[0];
  const strip=el(`<section class="fx-trust"><ul><li><b data-n="2">0</b><span>venues, Killingworth and Shiremoor</span></li><li><b data-n="7">0</b><span>days a week of classes</span></li><li><b data-n="10">0</b><span>swim stages after Nemo</span></li><li><b data-n="0" data-p="£">£0</b><span>booking fee, ever</span></li></ul></section>`);
  top.parentNode.insertBefore(strip,top.nextSibling);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.disconnect();strip.querySelectorAll('b').forEach(b=>{const n=+b.dataset.n,p=b.dataset.p||'';if(!n){b.textContent=p+'0';return}let i=0;const t=setInterval(()=>{i++;b.textContent=p+Math.round(n*i/24);if(i>=24)clearInterval(t)},40)})}),{threshold:.4});io.observe(strip);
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
 if(foot&&path==='/'){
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
