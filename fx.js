/* PaddlePod staging: motion layer (scroll reveal, parallax, floating bubbles, progress bar). Respects reduced motion. */
(function(){
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
document.documentElement.classList.add('fx');
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
ready(()=>{
 /* progress bar */
 const pg=document.createElement('div');pg.className='fx-prog';document.body.appendChild(pg);
 /* reveal targets */
 const SEL='.pp-eyebrow,.pp-title,.pp-lead,.pp-btns,.elementor-widget-heading,.elementor-widget-text-editor,.elementor-widget-image,.pp-tile,.pp-card,.pp-stage,.pp-chip,.pp-ticks li,.pp-formcard,.elementor-widget-button,.pp-age';
 const seen=new Set(),items=[];
 $$(SEL).forEach(el=>{if(seen.has(el)||el.closest('.pp-hero,#uicore-tb-footer,.uicore-header,header,#bk'))return;if(el.parentElement&&el.parentElement.closest(SEL)&&el.matches('.pp-eyebrow,.pp-title,.pp-lead,.pp-btns,.elementor-widget-heading,.elementor-widget-text-editor,.elementor-widget-button'))return;seen.add(el);items.push(el)});
 /* stagger siblings */
 const groups=new Map();items.forEach(el=>{const p=el.parentElement;if(!groups.has(p))groups.set(p,[]);groups.get(p).push(el)});
 groups.forEach(list=>list.forEach((el,i)=>{el.classList.add('fx-r');if(el.matches('.pp-tile,.pp-card,.pp-stage'))el.classList.add('fx-z');el.style.setProperty('--fxd',Math.min(i*0.09,0.6)+'s')}));
 /* alternate split images from the sides */
 $$('.pp-split').forEach(sp=>{const k=[...sp.children];if(k[0])k[0].classList.add('fx-r','fx-l');if(k[1])k[1].classList.add('fx-r','fx-rt')});
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('fx-in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 $$('.fx-r').forEach(el=>io.observe(el));
 /* hero bubbles */
 $$('.pp-hero').forEach(h=>{for(let i=0;i<9;i++){const b=document.createElement('span');b.className='fx-bub';const s=14+Math.random()*46;b.style.cssText=`width:${s}px;height:${s}px;left:${(innerWidth>768?52:5)+Math.random()*(innerWidth>768?44:90)}%;top:${10+Math.random()*80}%;--fd:${7+Math.random()*7}s;--fl:${-Math.random()*8}s`;h.appendChild(b)}});
 /* parallax */
 const imgs=$$('.elementor-widget-image img'),heros=$$('.pp-hero'),deco=$$('.pp-rings,.pp-ripples');
 let tick=false;
 function frame(){tick=false;const vh=innerHeight,y=scrollY,max=document.documentElement.scrollHeight-vh;
  pg.style.transform='scaleX('+(max>0?y/max:0)+')';
  imgs.forEach(im=>{const r=im.parentElement.getBoundingClientRect();if(r.bottom<-80||r.top>vh+80)return;const c=(r.top+r.height/2-vh/2)/vh;im.style.setProperty('--fxy',(-c*34).toFixed(1)+'px')});
  heros.forEach(h=>{const r=h.getBoundingClientRect();if(r.bottom<0)return;const inn=h.querySelector('.e-con-inner');if(inn){const p=Math.min(1,Math.max(0,-r.top/Math.max(1,r.height)));inn.style.transform='translate3d(0,'+(p*70).toFixed(1)+'px,0)';inn.style.opacity=(1-p*.9).toFixed(2)}
   h.querySelectorAll('.fx-bub').forEach((b,i)=>{b.style.marginTop=(-y*(0.05+i*0.012)).toFixed(1)+'px'});
   h.style.backgroundPositionY='calc(50% + '+(Math.max(0,-r.top)*0.3).toFixed(1)+'px)'});
  deco.forEach((d,i)=>{const r=d.getBoundingClientRect();if(r.bottom<-100||r.top>vh+100)return;d.style.transform='translate3d(0,'+(((r.top+r.height/2-vh/2)/vh)*-40*(i%2?1:-1)).toFixed(1)+'px,0)'})}
 addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});addEventListener('resize',frame);frame();
});
})();
