/* PaddlePod portal: real logins and live bookings. Runs only when pp/db.js is live (pp/config.js filled in).
   - Log in, create an account, reset a password and log out go through Supabase Auth.
   - The portal opens in the role on the person's profile; the role switcher is removed.
   - Parents get a live "My bookings" card; staff get live website bookings, waiting lists and enquiries.
   Everything else in the portal still shows sample data until it moves onto the database (see HANDOVER.md). */
(function(){
'use strict';
const DB=window.PPDB;
if(/[?&]signup=1/.test(location.search)&&typeof S!=='undefined'){S.loginTab='reg';if(S.view==='login')render()}
if(!DB||!DB.live)return;
const ROLE={parent:'parent',teacher:'teacher',coordinator:'coord',admin:'admin',super:'super'};
const TITLE={parent:'Parent',teacher:'Teacher',coordinator:'Coordinator',admin:'Admin',super:'Super admin'};
let me=null,bk=null,office=null,loading=false;
const h=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const v=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
const first=n=>String(n||'').split(' ')[0];
const day=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
const money=p=>p?'£'+(p/100).toFixed(2):'No charge';
const VN=id=>id?id[0].toUpperCase()+id.slice(1):'';

/* ---- top bar: who is signed in, instead of the prototype role switcher ---- */
function bar(){
  const d=document.querySelector('.demo .wrap');if(!d)return;
  d.innerHTML=me?`<b>${h(TITLE[me.role]||'')}</b><span class="addr">${h(me.full_name||me.email)}</span><span style="flex:1"></span><span class="addr">Bookings are live. Other sections still show sample data.</span><button class="dbtn" data-a="logout">Log out</button><span id="path" hidden></span>`
    :`<b>PaddlePod account</b><span style="flex:1"></span><span id="path" hidden></span>`}

/* ---- sign in / sign up / reset ---- */
function busy(btn,on,txt){if(!btn)return;if(on){btn.dataset.t=btn.textContent;btn.textContent=txt||'Please wait…';btn.disabled=true}else{btn.textContent=btn.dataset.t||btn.textContent;btn.disabled=false}}
const btnOf=a=>document.querySelector('[data-a="'+a+'"]');
ACT.role=function(){};       // no role switching on the real system
ACT.doLogin=async function(){
  const e=v('lgE'),p=document.getElementById('lgP')?document.getElementById('lgP').value:'';
  if(!/\S+@\S+\.\S+/.test(e)||!p){toast('Add your email address and password.');return}
  const b=btnOf('doLogin');busy(b,true,'Logging in…');
  try{await DB.signIn(e,p);await start(true)}catch(x){toast(x.message)}finally{busy(b,false)}};
ACT.doReg=async function(){
  const f=v('rgF'),l=v('rgL'),e=v('rgE'),m=v('rgM'),p=document.getElementById('rgP')?document.getElementById('rgP').value:'';
  if(!f||!/\S+@\S+\.\S+/.test(e)){toast('Add your name and a valid email address.');return}
  if(p.length<8){toast('Choose a password of at least 8 characters.');return}
  if(!document.getElementById('rgC').checked){toast('Please agree to the terms to continue.');return}
  const b=btnOf('doReg');busy(b,true,'Creating your account…');
  try{const r=await DB.signUp(e,p,{full_name:(f+' '+l).trim(),phone:m});
    if(r.session){await start(true)}
    else modal('Check your email',`<p>We have sent a link to <b>${h(e)}</b>. Tap it to confirm your address and you will be logged in.</p><p class="note">Nothing arrived? Check your spam folder, or try again in a few minutes.</p>`,`<button class="btn navy" data-a="close">OK</button>`)}
  catch(x){toast(x.message)}finally{busy(b,false)}};
ACT.forgot=function(){modal('Reset your password',`<p>Enter the email address you use for PaddlePod and we will send you a link to choose a new password.</p><label class="f">Email address<input type="email" id="fgE" autocomplete="email" value="${h(v('lgE'))}"></label>`,`<button class="btn ghost" data-a="close">Cancel</button><button class="btn navy" data-a="forgotSend">Send link</button>`)};
ACT.forgotSend=async function(){
  const e=v('fgE');if(!/\S+@\S+\.\S+/.test(e)){toast('Add a valid email address.');return}
  const b=btnOf('forgotSend');busy(b,true,'Sending…');
  try{await DB.recover(e);close();toast('If there is an account for '+e+', a reset link is on its way.')}catch(x){toast(x.message)}finally{busy(b,false)}};
ACT.newPass=async function(){
  const p=document.getElementById('npP').value;if(p.length<8){toast('Choose a password of at least 8 characters.');return}
  if(p!==document.getElementById('npP2').value){toast('The two passwords do not match.');return}
  const b=btnOf('newPass');busy(b,true,'Saving…');
  try{await DB.setPassword(p);close();toast('Password changed. You are logged in.')}catch(x){toast(x.message)}finally{busy(b,false)}};
ACT.logout=async function(){await DB.signOut();me=null;bk=null;office=null;toLogin();toast('You are logged out.')};

/* the login page: same design, real "forgot password" */
const _login=VIEWS.parent.login;
VIEWS.parent.login=function(){const o=_login();o.body=o.body.replace('value="sarah.thompson@example.com"','value=""').replace('value="example-password"','value=""')
  .replace(/data-a="toast" data-m="We would email a secure link to reset your password\."/,'data-a="forgot"')
  .replace(/<p class="note"[^]*?paddlepod\.co\.uk\/account\/login, inside the PaddlePod website\.<\/p>/,'');return o};

function toLogin(){S.role='parent';S.view='login';S.preview=null;bar();render();window.scrollTo({top:0})}
async function start(fresh){
  me=await DB.profile();
  if(!me){toLogin();return}
  const r=ROLE[me.role]||'parent';
  S.role=r;S.view=FIRST[r]||Object.keys(VIEWS[r])[0];S.preview=null;
  bar();render();window.scrollTo({top:0});
  if(fresh)toast('Welcome'+(me.full_name?', '+first(me.full_name):'')+'.');
  load()}

/* keep people in their own role: links like #admin-dash cannot switch a parent into the staff portal */
const _go=ACT.go;ACT.go=function(d){if(!me&&S.view==='login'&&!/^(login)$/.test(d.v||'')){toast('Please log in first.');return}_go(d)};
const _name=ME;ME=function(){return me&&me.full_name?me.full_name:_name()};
const _al=acctLabel;acctLabel=function(){return me?(me.full_name||me.email)+', '+(TITLE[me.role]||'').toLowerCase():_al()};

/* ---- live data ---- */
async function load(){
  if(!me||loading)return;loading=true;
  try{
    const today=new Date().toISOString().slice(0,10);
    if(me.role==='parent'){bk=await DB.select('bookings','select=*&order=date,time&limit=100')}
    else{
      const q=[DB.select('bookings','select=*&status=neq.cancelled&date=gte.'+today+'&order=date,time&limit=200')];
      if(['admin','super'].includes(me.role))q.push(DB.select('enquiries','select=*&status=eq.new&order=created_at.desc&limit=50'));else q.push(Promise.resolve([]));
      q.push(DB.select('waitlist','select=*&status=eq.waiting&order=created_at&limit=100'));
      const [b,e,w]=await Promise.all(q);bk=b;office={enq:e,wait:w}}
    paint()}
  catch(x){console.warn('[PaddlePod]',x.message);if(x.status===401){me=null;toLogin()}}
  finally{loading=false}}

function rowB(b,staff){
  const who=(b.swimmers||[]).map(s=>s.name).filter(Boolean).join(', ')||(b.contact&&b.contact.name)||'';
  const st=b.status==='cancelled'?'<span class="pill" style="background:#eee">Cancelled</span>':b.status==='check'?'<span class="pill" style="background:#fff3cd">Office to check</span>':'<span class="pill" style="background:#d9f5e5">Confirmed</span>';
  const can=b.status!=='cancelled'&&b.date>=new Date().toISOString().slice(0,10);
  return `<div class="lv-row"><div class="lv-d"><b>${h(day(b.date))}</b><span>${h(String(b.time).slice(0,5))}</span></div>
   <div class="lv-m"><b>${h(b.title)}</b><span>${h(VN(b.venue_id))} · ${h(who)}${staff&&b.contact&&b.contact.email?' · '+h(b.contact.email):''}</span><span>${h(b.ref)} · ${money(b.price_pence)} ${st}</span>
   ${staff&&(b.flags||[]).length?`<span class="lv-flag">${(b.flags||[]).map(f=>h(f.text)).join('<br>')}</span>`:''}</div>
   ${can&&(!staff||['admin','super'].includes(me.role))?`<button class="btn sm ghost" data-a="lvCancel" data-r="${h(b.ref)}">Cancel</button>`:''}</div>`}
function card(){
  if(!me||!bk)return '';
  if(me.role==='parent'){
    const up=bk.filter(b=>b.status!=='cancelled'&&b.date>=new Date().toISOString().slice(0,10));
    return `<div class="card lv" id="lvCard"><div class="lv-h"><h2>My bookings</h2><a class="btn sm navy" href="/book/">Book</a></div>
     ${up.length?up.map(b=>rowB(b,false)).join(''):'<p class="note">No upcoming bookings yet. Book a lesson or a swim and it will appear here.</p>'}</div>`}
  const o=office||{enq:[],wait:[]};
  return `<div class="card lv" id="lvCard"><div class="lv-h"><h2>Website bookings <small>live</small></h2><span class="note">${bk.length} upcoming · ${o.wait.length} waiting${['admin','super'].includes(me.role)?' · '+o.enq.length+' new enquiries':''}</span></div>
   ${bk.slice(0,12).map(b=>rowB(b,true)).join('')||'<p class="note">No upcoming website bookings.</p>'}
   ${bk.length>12?`<p class="note">Showing the next 12 of ${bk.length}.</p>`:''}
   ${o.wait.length?`<h3>Waiting lists</h3>${o.wait.slice(0,8).map(w=>`<div class="lv-row"><div class="lv-m"><b>${h((w.contact&&w.contact.title)||w.stage_key||'Any class')}</b><span>${h(VN(w.venue_id)||'Any venue')} · ${h(w.day_pref||'any day')} · ${h((w.contact&&w.contact.parent&&(w.contact.parent.name+' '+(w.contact.parent.email||'')))||'')}</span></div></div>`).join('')}`:''}
   ${o.enq.length?`<h3>New enquiries</h3>${o.enq.slice(0,8).map(e=>`<div class="lv-row"><div class="lv-m"><b>${h(e.name)} · ${h(e.topic||'')}</b><span>${h(e.email||'')} ${h(e.phone||'')}</span><span style="white-space:pre-line">${h(e.message).slice(0,300)}</span></div><button class="btn sm ghost" data-a="lvDone" data-i="${h(e.id)}">Done</button></div>`).join('')}`:''}</div>`}
const WHERE={parent:['home','lessons'],teacher:['today'],coord:['dash','web'],admin:['dash','web'],super:['dash','web']};
function paint(){
  const old=document.getElementById('lvCard');if(old)old.remove();
  if(!me||!(WHERE[S.role]||[]).includes(S.view))return;
  const m=document.getElementById('main');if(!m)return;
  const ph=m.querySelector('.ph');const html=card();if(!html)return;
  const t=document.createElement('div');t.innerHTML=html;const c=t.firstElementChild;
  if(ph&&ph.parentNode)ph.parentNode.insertBefore(c,ph.nextSibling);else m.insertBefore(c,m.firstChild)}
ACT.lvCancel=async function(d){
  if(!confirm('Cancel booking '+d.r+'?'))return;
  try{const ok=await DB.rpc('cancel_booking',{booking_ref:d.r});toast(ok?'Booking '+d.r+' cancelled.':'That booking could not be cancelled.');
    if(ok){const b=bk.find(x=>x.ref===d.r);if(b)DB.fn('send-email',{type:'cancel',id:b.id}).catch(()=>{})}load()}catch(x){toast(x.message)}};
ACT.lvDone=async function(d){try{await DB.update('enquiries','id=eq.'+d.i,{status:'replied',handled_by:me.id});load()}catch(x){toast(x.message)}};

/* every screen goes through here: signed-out people only see the login page, and nobody can
   switch role with a link (#admin-dash etc.). The database rules protect the data either way. */
const _r=render;render=function(sc){
  if(!me){S.role='parent';S.view='login';S.preview=null}
  else if(!(S.preview&&S.role==='parent'&&['admin','super'].includes(me.role))){const r=ROLE[me.role]||'parent';if(S.role!==r){S.role=r;S.view=FIRST[r]}if(!VIEWS[r][S.view])S.view=FIRST[r]}
  _r(sc);paint()};

/* styles for the live cards */
const css=document.createElement('style');css.textContent=`.lv{margin:0 0 18px}.lv-h{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px}.lv-h h2{margin:0;font-size:20px}.lv-h small{font:600 11px var(--body);background:var(--aqua,#7fd6d0);color:var(--navy,#00223a);padding:2px 8px;border-radius:99px;vertical-align:middle;margin-left:6px}
.lv h3{font-size:15px;margin:16px 0 6px}.lv-row{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--line,#e5e9ee)}.lv-d{display:grid;min-width:84px}.lv-d span,.lv-m span{font-size:13px;color:var(--muted,#5b6b7a)}.lv-m{display:grid;gap:2px;flex:1;min-width:0}.lv-m .pill{display:inline-block;font-size:11px;font-weight:600;padding:1px 8px;border-radius:99px;margin-left:4px;color:#00223a}.lv-flag{background:#fff7e0;border-radius:8px;padding:6px 8px;color:#6b4e00!important}
@media(max-width:600px){.lv-row{flex-wrap:wrap}.lv-d{min-width:0;grid-auto-flow:column;gap:8px}}`;document.head.appendChild(css);

/* ---- boot ---- */
(async function(){
  bar();
  const lt=DB.linkType||'';
  if(lt.startsWith('error:')){toLogin();toast('That link has expired or was already used. Please try again.');return}
  if(!DB.session){toLogin();return}
  await start(lt==='signup'||lt==='magiclink');
  if(lt==='signup')toast('Your email address is confirmed. Welcome to PaddlePod.');
  if(lt==='recovery')modal('Choose a new password',`<label class="f">New password<input type="password" id="npP" autocomplete="new-password"></label><label class="f">Type it again<input type="password" id="npP2" autocomplete="new-password"></label>`,`<button class="btn navy" data-a="newPass">Save password</button>`);
  setInterval(()=>{if(!document.hidden&&me)load()},60000);
})();
})();
