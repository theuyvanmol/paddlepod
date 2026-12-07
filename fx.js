/* PaddlePod staging: calm motion. Gentle fade-in on scroll only. No parallax, no floating objects. */
(function(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
document.documentElement.classList.add('fx');
function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
ready(()=>{
 const SEL='.pp-tile,.pp-card,.pp-stage,.elementor-widget-heading,.pp-formcard';
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('fx-in');io.unobserve(e.target)}}),{threshold:.1,rootMargin:'0px 0px -5% 0px'});
 const seen=new Set();
 document.querySelectorAll(SEL).forEach(el=>{if(seen.has(el)||el.closest('.pp-hero,#uicore-tb-footer,header,#bk'))return;seen.add(el);el.classList.add('fx-r');io.observe(el)});
 /* anything already near the top shows straight away */
 document.querySelectorAll('.fx-r').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight)el.classList.add('fx-in')});
});
})();
