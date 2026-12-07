/* PaddlePod staging: booking system switch (new system / original) until go-live */
(function(){
const MODE=()=>{try{return localStorage.getItem('pp.mode')==='orig'?'orig':'new'}catch(e){return'new'}};
const mode=MODE(),path=location.pathname;
document.querySelectorAll('.uicore-toggle').forEach(b=>b.addEventListener('click',()=>{const m=document.querySelector('.uicore-mobile-menu-overflow');if(m)m.classList.toggle('staging-open');}));
const isBookLink=a=>/book a|book now|book an|book pool|book your|find a swimming class|book session|gift voucher/i.test(a.textContent)||/\/book\/?$/.test(a.getAttribute('href')||'');
document.querySelectorAll('a').forEach(a=>{const h=a.getAttribute('href')||'';if(isBookLink(a)&&!/#|\/account|customer-zone/.test(h||'x')||/\/book\/?$/.test(h)){a.setAttribute('href',mode==='orig'?'/book/original/':'/book/');a.removeAttribute('target')}
 if(/customer-zone/.test(h)&&mode==='new')a.setAttribute('href','/account/#parent-home')});
if(/^\/(book|account)\//.test(path)&&!/original/.test(path))return;
const sw=document.createElement('div');sw.id='ppsw';
sw.innerHTML='<span>Booking</span><button data-m="new" class="'+(mode==='new'?'on':'')+'">New system</button><button data-m="orig" class="'+(mode==='orig'?'on':'')+'">Original</button><a href="/account/#admin-dash">Staff and parent portal</a>';
sw.onclick=e=>{const b=e.target.closest('button');if(!b)return;try{localStorage.setItem('pp.mode',b.dataset.m)}catch(x){}location.reload()};
const st=document.createElement('style');st.textContent='#ppsw{position:fixed;left:14px;bottom:14px;z-index:99999;display:flex;align-items:center;gap:4px;background:#00223a;color:#fff;border-radius:99px;padding:6px 8px 6px 14px;font:600 12px system-ui;box-shadow:0 8px 24px rgba(0,34,58,.35)}#ppsw span{opacity:.7;margin-right:4px}#ppsw button,#ppsw a{border:0;border-radius:99px;padding:7px 12px;font:600 12px system-ui;cursor:pointer;background:transparent;color:#fff;text-decoration:none}#ppsw button.on{background:#fee003;color:#00223a}#ppsw a{background:rgba(255,255,255,.14)}';
document.head.appendChild(st);document.body.appendChild(sw);
})();
