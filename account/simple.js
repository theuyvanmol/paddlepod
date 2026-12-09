/* PaddlePod simplification pass (9 Dec 2026)
   - Staff menu grouped into five areas; related pages become tabs of one area (no feature removed)
   - Home leads with one to-do list; duplicate cards removed
   - Coordinator role with its own short menu and home
   - Quick "Log feedback" from anywhere
   Loaded after ui.js. Builds on the globals S, NAV, A, ACT, VIEWS, TABS, SHORT, FIRST, render, modal, close, toast, ico. */
(function(){
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const STAFF=['super','admin','coord'];

/* ---------- coordinator role ---------- */
const COORD_IDS=['dash','timetable','sow','cover','staff','people','obstrack','themes','class','tasks'];
NAV.coord=COORD_IDS.map(id=>NAV.admin.find(n=>n[0]===id)).filter(Boolean);
VIEWS.coord=A;FIRST.coord='dash';FIRST.super=FIRST.super||'dash';
const rb=document.querySelector('#roles button[data-r="teacher"]');
if(rb&&!document.querySelector('#roles button[data-r="coord"]')){const b=document.createElement('button');b.dataset.a='role';b.dataset.r='coord';b.textContent='Coordinator';rb.parentNode.insertBefore(b,rb)}
const _ME=ME;ME=function(){return S.role==='coord'?'Zoe Kirkwood':_ME()};
const _acct=acctHTML;acctHTML=function(){return S.role==='coord'?'<span class="cav" style="width:28px;height:28px;background:var(--aqua);font:600 11px var(--display);color:var(--navy);box-shadow:0 0 0 1.5px var(--navy)">ZK</span><span class="lbl">Zoe</span>':_acct()};
const _acl=acctLabel;acctLabel=function(){return S.role==='coord'?'Zoe Kirkwood, coordinator':_acl()};
const _bell=bellCount;bellCount=function(){if(S.role!=='coord')return _bell();const F=window.F3;return (F?F.openActs().length:0)+S.cover.filter(c=>!c.to).length};

/* ---------- five areas, each a sidebar item with tabs inside ---------- */
const HUBS=[
 ['Today',[
   ['home','Home','home',['dash']],
   ['tasks','Tasks and notes','list',['tasks']],
   ['cover','Cover','clip',['cover']]]],
 ['Classes and bookings',[
   ['tt','Timetable','cal',['timetable','planner','sow']],
   ['book','Bookings','list',['web','waitlist']],
   ['prog','Progress','star',['progress','skillsrep','movers','classages']]]],
 ['Customers',[
   ['cust','Customers','users',['cust','inbox']],
   ['msg','Messages','mail',['email','sms','mkt']]]],
 ['Team',[
   ['team','Team','users',['people','obstrack','themes','staff','retention']],
   ['class','Classroom','swim',['class']]]],
 ['Business',[
   ['biz','Money and reports','pound',['pay','books','reports','costs','cafe','log']],
   ['set','Settings','sliders',['settings','brand','setup']]]]];
const TABNAME={class:'Classroom',dash:'Home',tasks:'Tasks and notes',cover:'Cover',timetable:'Timetable',planner:'Plan classes',sow:'Lesson plans',web:'Website bookings',waitlist:'Waiting lists',progress:'Certificates',skillsrep:'Skills check',movers:'Moving up',classages:'Class ages',cust:'Customers',inbox:'Enquiries',email:'Emails',sms:'Texts',mkt:'Offers and campaigns',people:'Staff profiles',obstrack:'Observation tracker',themes:'Themes and CPD',staff:'Rota and holidays',retention:'Retention',pay:'Payments',books:'Accounts',reports:'Reports',costs:'Cost savings',cafe:'Cafe and tills',log:'History',brand:'Website content',settings:'Settings',setup:'Team and access'};
const navItem=id=>(NAV[S.role]||[]).find(n=>n[0]===id);
const badge=id=>{const n=navItem(id);try{return n&&n[3]?(+n[3]()||0):0}catch(e){return 0}};
const hubsFor=r=>HUBS.map(([sec,items])=>[sec,items.map(h=>[h[0],h[1],h[2],h[3].filter(id=>(NAV[r]||[]).some(n=>n[0]===id))]).filter(h=>h[3].length)]).filter(s=>s[1].length);
const hubOf=v=>{for(const [,items] of hubsFor(S.role))for(const h of items)if(h[3].includes(v))return h;return null};
const hubBtn=(h,sz)=>{const c=h[3].reduce((a,id)=>a+badge(id),0),on=h[3].includes(S.view);return `<button class="${on?'on':''}" data-a="go" data-v="${h[3][0]}" ${on?'aria-current="page"':''}>${ico(h[2],sz)}<span>${E(h[1])}</span>${c?`<span class="cnt">${c}</span>`:''}</button>`};

function sidebar(){const sd=document.getElementById('side');if(!sd||!STAFF.includes(S.role))return;
 const logo=sd.querySelector('.sb-logo'),foot=sd.querySelector('.sb-foot');
 sd.innerHTML=hubsFor(S.role).map(([sec,items])=>`<div class="sb-sec">${E(sec)}</div>${items.map(h=>hubBtn(h,19)).join('')}`).join('')+`<button class="sb-help" data-a="tourOpen">${ico('info',18)}<span>How does this work?</span></button>`;
 if(foot){if(S.role==='coord'){const sp=foot.querySelector('span');if(sp)sp.textContent='Coordinator'}sd.insertBefore(foot,sd.firstChild)}if(logo)sd.insertBefore(logo,sd.firstChild)}
function hubTabs(){if(!STAFF.includes(S.role))return;const h=hubOf(S.view),m=document.getElementById('main');if(!h||h[3].length<2||!m)return;
 const t=document.createElement('div');t.className='hubtabs';t.setAttribute('role','tablist');t.setAttribute('aria-label',h[1]);
 t.innerHTML=h[3].map(id=>{const c=badge(id),on=id===S.view;return `<button role="tab" aria-selected="${on}" class="${on?'on':''}" data-a="go" data-v="${id}">${E(TABNAME[id]||id)}${c?` <span class="cnt">${c}</span>`:''}</button>`}).join('');
 const ph=m.querySelector(':scope > .ph');if(ph)ph.insertAdjacentElement('afterend',t);else m.insertBefore(t,m.firstChild)}

/* phone: bottom bar and the All sections sheet */
TABS.admin=['dash','timetable','cust','people'];TABS.super=TABS.admin;TABS.coord=['dash','people','obstrack','cover'];
Object.assign(SHORT,{timetable:'Timetable',people:'Team',obstrack:'Tracker',cover:'Cover',tasks:'Tasks',register:'Registers',reports:'Reports',time:'Timesheet'});
const _more=ACT.more;
ACT.more=function(d,el,e){if(!STAFF.includes(S.role))return _more(d,el,e);
 modal('All sections',hubsFor(S.role).map(([sec,items])=>`<div class="more-h">${E(sec)}</div><div class="more">${items.map(h=>hubBtn(h,24)).join('')}</div>`).join('')+`<div class="hrow" style="margin-top:14px"><button class="btn ghost" data-a="tourOpen">${ico('info',16)} How does this work?</button></div>`)};

/* ---------- Home: one to-do list ---------- */
function todo(){const F=window.F3,r=S.role,out=[];const add=(n,label,go,tone,btn)=>{if(n>0)out.push({n,label,go,tone,btn})};
 const T=F?F.TODAY():'',G=F?F.G():null;
 const fol=F?F.openActs().filter(l=>!l.due||l.due<=T):[];
 const ppl=F?F.people():[],obsOver=F?ppl.filter(p=>/teacher/i.test(p.role||'')).map(p=>F.trow(p.n)).filter(x=>x.st==='Overdue').length:0;
 const certs=F?ppl.filter(p=>(p.docs||[]).some(d=>d.st==='amber'||d.st==='red')).length:0;
 if(r!=='coord'){
  if(r==='super')add(S.failed.length,'failed payments to chase','pay','red','Chase');
  add(S.cover.filter(c=>!c.to).length,'classes need a cover teacher','cover','red','Find cover');
  add(S.enq.length,'enquiries waiting for a reply','inbox','amber','Reply');
  add(typeof pending==='function'?pending().length:0,'class change requests to approve','dash#appr','amber','Review');
  add(badge('web'),'website bookings to check','web','amber','Check');
  add(badge('waitlist'),'waiting-list spaces and move requests','waitlist','amber','Offer');
  add(S.overdueReg?1:0,'register not completed','staff','amber','Chase');
  add(fol.length,'staff follow-ups due','people','amber','Follow up');
  add(obsOver,'teachers overdue an observation','obstrack','amber','Plan');
  add(window.PPClass?PPClass.toReview():0,'pieces of Classroom work to review','class','blue','Review');
  add(certs,'staff certificates expiring soon','people','amber','Check');
  add(badge('sms'),'texts to read','sms','blue','Read');
 }else{
  add(fol.length,'follow-ups due, from your log and observations','people','amber','Follow up');
  add(obsOver,'teachers overdue an observation','obstrack','red','Plan');
  add(F?ppl.map(p=>F.trow(p.n)).filter(x=>x.st==='Due soon').length:0,'observations due in the next 4 weeks','obstrack','amber','See');
  add(window.PPClass?PPClass.toReview():0,'pieces of Classroom work to review','class','blue','Review');
  add(S.cover.filter(c=>!c.to).length,'classes need a cover teacher','cover','red','Find cover');
  add(certs,'staff certificates expiring soon','people','amber','Check');
 }
 return out}
function todoCard(){const items=todo(),coord=S.role==='coord';
 return `<div class="card todo"><div class="ch"><div><h3>${coord?'Your to-do':'To do today'}</h3><span class="sub">${items.length?`${items.length} thing${items.length>1?'s':''} need${items.length>1?'':'s'} you. Press one to deal with it.`:'Nothing needs you right now.'}</span></div>
 <div class="hrow"><button class="btn sm navy" data-a="qlOpen">${ico('plus',16)} Log feedback</button>${coord?`<button class="btn sm ghost" data-a="go" data-v="obstrack">New observation</button>`:''}</div></div>
 ${items.length?`<div class="todo-l">${items.map(i=>`<button class="todo-i t-${i.tone}" data-a="go" data-v="${i.go}"><b>${i.n}</b><span>${E(i.label)}</span><em>${E(i.btn)} ›</em></button>`).join('')}</div>`:'<div class="empty">All clear.</div>'}</div>`}
function homePost(){if(S.view!=='dash'||!STAFF.includes(S.role))return;const m=document.getElementById('main');if(!m||m.querySelector('.todo'))return;
 const hasH=(el,re)=>[...el.querySelectorAll('h2,h3')].some(h=>re.test(h.textContent));
 const cardWith=re=>{const hs=[...m.querySelectorAll('h2,h3')].filter(h=>re.test(h.textContent.trim()));if(!hs.length)return null;const c=hs[0].closest('.card');return c||[...m.children].find(x=>x.contains(hs[0]))};
 // duplicates: the next-classes card (Today's classes stays), the attention tiles, and the AI brief's attention list
 const nx=cardWith(/^Next classes today/);if(nx)nx.remove();
 const tile=m.querySelector('.tile');if(tile){const row=tile.parentElement;if(row&&row!==m)row.remove()}
 const brief=[...m.querySelectorAll('*')].find(el=>/^What is happening today$/.test((el.textContent||'').trim())&&/H\d/.test(el.tagName));
 let summary='';if(brief){const box=brief.closest('.brief')||brief.parentElement.closest('div[class]');const p=box&&box.querySelector('p');summary=p?p.textContent.trim():'';const top=[...m.children].find(c=>c.contains(brief));if(top)top.remove()}
 // the long announcement form folds away
 const ann=cardWith(/^Staff announcement/);if(ann&&!ann.closest('details')){const d=document.createElement('details');d.className='card fold';d.innerHTML='<summary><b>Post a staff announcement</b><span class="sub"> Shown to staff when they next log in</span></summary>';ann.classList.remove('card');ann.style.padding='12px 0 0';ann.querySelector('h3')&&ann.querySelector('h3').remove();d.appendChild(ann);m.appendChild(d)}
 if(S.role==='coord'){[/^Waiting for approval/,/^Business overview/,/^Team messages/].forEach(re=>{const c=cardWith(re);if(c){const g=c.parentElement!==m?c.parentElement:null;c.remove();if(g&&!g.children.length)g.remove()}});[...m.querySelectorAll('.lockn, .note')].forEach(n=>{if(/super admin/i.test(n.textContent))n.remove()});const bo=[...m.querySelectorAll('h2,h3')].find(h=>/^Business overview/.test(h.textContent));if(bo){const row=bo.closest('.sech')||bo.parentElement;const k=row&&row.nextElementSibling;if(k&&k.classList.contains('kpis'))k.remove();if(row&&row!==m)row.remove()}}
 if(S.role==='coord')summary='';const html=todoCard()+(summary?`<p class="todo-sum">${ico('info',16)} ${E(summary)}</p>`:'');const ph=m.querySelector(':scope > .ph'),row=ph&&ph.nextElementSibling;if(row)row.insertAdjacentHTML('afterend',html);else m.insertAdjacentHTML('afterbegin',html);
 if(S.role==='coord'&&ph){ph.innerHTML=ph.innerHTML.replace(/Emma/g,'Zoe').replace(/ADMIN[^<]*/i,'COORDINATOR · TEACHING STANDARDS').replace(/Here is everything that needs your attention today\./,'Your follow-ups, observations and cover for today.')}}


/* Team: the people list first, time off after */
function teamPost(){if(S.view!=='people'||!STAFF.includes(S.role))return;const m=document.getElementById('main');const h=[...m.querySelectorAll('h3')].find(x=>x.textContent.trim()==='Everyone');const c=h&&h.closest('.card');const tabs=m.querySelector('.hubtabs');if(c&&tabs&&tabs.nextElementSibling!==c){const wrap=c.parentElement!==m&&c.parentElement.children.length===1?c.parentElement:c;tabs.insertAdjacentElement('afterend',wrap)}}

/* ---------- quick feedback log ---------- */
ACT.qlOpen=function(d){const F=window.F3;if(!F){toast('Staff records are not loaded yet.');return}
 const names=F.people().map(p=>p.n).sort(),pre=d&&d.n||'';
 modal('Log feedback',`<div class="form">
  <label class="f">Teacher<select id="qlT">${names.map(n=>`<option ${n===pre?'selected':''}>${E(n)}</option>`).join('')}</select></label>
  <div class="two"><label class="f">Type<select id="qlK"><option value="concern">Concern or support needed</option><option value="positive">Positive feedback or recognition</option></select></label><label class="f">Area<select id="qlA">${F.AREAS.map(a=>`<option>${E(a[0])}</option>`).join('')}</select></label></div>
  <div class="two"><label class="f">Venue<select id="qlV">${F.VEN.map(v=>`<option>${v}</option>`).join('')}</select></label><label class="f">Recorded by<select id="qlR"><option>Coordinator</option><option>Pool lead</option><option>Manager</option></select></label></div>
  <label class="f">What happened<textarea id="qlN" rows="2" placeholder="For example: lesson plan not on poolside for the 17:15 class"></textarea></label>
  <label class="f">Feedback or support given<textarea id="qlS" rows="2"></textarea></label>
  <div class="two"><label class="f">Follow-up for the next coordinator<input id="qlF" type="text" placeholder="Leave blank if nothing to follow up"></label><label class="f">Follow-up due<input id="qlU" type="date"></label></div></div>`,
  `<button class="btn navy" data-a="qlSave">Save</button><button class="btn ghost" data-a="close">Cancel</button>`)};
ACT.qlSave=function(){const F=window.F3,g=id=>(document.getElementById(id)||{}).value||'';const n=g('qlN').trim();if(!n){toast('Say what happened first.');return}
 const area=F.AREAS.find(a=>a[0]===g('qlA'))||['',''];
 F.G().log.push({id:F.uid(),teacher:g('qlT'),date:F.TODAY(),venue:g('qlV'),coordinator:ME(),role:g('qlR'),areaLabel:area[0],kind:g('qlK'),area:area[1],note:n,support:g('qlS'),follow:g('qlF'),due:g('qlU'),status:g('qlF')?'open':'resolved',doneBy:'',outcome:'',response:''});
 F.save();close();toast(`Saved to ${g('qlT')}'s profile.${g('qlF')?' The next coordinator will see the follow-up.':''}`);render()};

/* ---------- wire into render ---------- */
const _r=render;render=function(sc){_r(sc);if(STAFF.includes(S.role)){sidebar();hubTabs();homePost();teamPost();
 const pth=document.getElementById('path');if(pth&&S.role==='coord')pth.textContent='paddlepod.co.uk/account/team'+(S.view==='dash'?'':'/'+S.view);
 document.querySelectorAll('#roles button').forEach(b=>b.classList.toggle('on',b.dataset.r===S.role))}};
const h=window.__h0||'';if(h){const p=h.slice(1).split('-');if(VIEWS[p[0]]&&VIEWS[p[0]][p[1]]){S.role=p[0];S.view=p[1]}}
render();
})();
