(function(){
const P=window.PP,$=(s,r=document)=>r.querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=n=>n===0?'Free':'£'+n.toFixed(2);
const fmtD=(iso,o)=>new Date(iso+'T12:00:00').toLocaleDateString('en-GB',o||{weekday:'short',day:'numeric',month:'short'});
const VIMG={Killingworth:P.IMG(30),Shiremoor:P.IMG(42)};const VADD={Killingworth:'Camperdown, NE12 5AB',Shiremoor:'New York Road, NE27 0NB'};
const GRP=[['all','All stages'],['B&T','Baby & Toddler'],['PS','Pre-school'],['J','Juniors']];
let st=null;
const fresh=o=>Object.assign({mode:'book',step:0,land:true,kind:'lesson',venue:'Killingworth',day:0,sessionId:null,grp:'all',pick:[],adults:1,parent:Object.assign({name:'',email:'',phone:''},P.data().family.parent||{}),done:null,add:{name:'',dob:''},err:''},o||{});
const kids=()=>P.data().family.swimmers.map((k,i)=>({i,name:k.name,dob:k.dob,age:P.ageMonths(k.dob)}));
const sess=()=>st.sessionId?P.findSession(st.sessionId):null;
const chosen=()=>kids().filter(k=>st.pick.includes(k.i));
function list(){
 const now=new Date(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),d=P.iso(P.addDays(st.day));
 let l=P.sessions(st.kind,st.venue,d).filter(s=>st.day>0||s.time>hm);
 if(st.kind==='lesson'&&st.grp!=='all')l=l.filter(s=>P.STAGE(s.stage).g===st.grp);return l}
function total(){const s=sess();if(!s)return 0;if(s.kind==='family')return s.price;if(s.kind==='lesson')return s.price*st.pick.length;return s.price*(st.pick.length+st.adults)}
function sum(){const s=sess();const who=chosen().map(k=>k.name).join(', ');
 return `<div class="bk-sum"><h3>Your booking</h3><div class="ln"><span>${esc(P.KINDS.find(k=>k.id===st.kind).name)}</span><span>${esc(st.venue)}</span></div>
 <div class="ln"><span>${s?fmtD(s.date)+' · '+s.time:'Pick a session'}</span><span>${s?esc(s.title):''}</span></div>
 <div class="ln"><span>Who</span><span>${who?esc(who):'Not chosen yet'}${st.kind!=='lesson'&&st.adults?' + '+st.adults+' adult'+(st.adults>1?'s':''):''}</span></div>
 <div class="ln"><span>Booking fee</span><span>£0.00</span></div><div class="ln tot"><span>Total</span><span>${s&&s.left<1?'On waiting list':s&&s.price&&!total()?money(s.price)+(s.kind==='family'?' per area':s.kind==='lesson'?' per swimmer':' per person'):money(total())}</span></div>
 <p class="em">No booking fee. Test mode: no payment is taken.</p></div>`}
function steps(){return ['Choose','Who’s coming','Check','Done'].map((x,i)=>`<span class="${i===st.step?'on':i<st.step?'done':''}"><b>${i<st.step?'✓':i+1}</b>${x}</span>`).join('')}

function sLand(){return `<div class="bk-card"><h3>Pick your booking</h3><p class="s">Choose lessons or a pay-as-you-go session.</p><div class="bk-pick">
 <button class="bk-pc" data-pick="lesson"><div class="ph" style="background-image:url(${P.IMG(56)})"></div><div class="bd"><h3>Learn to swim classes</h3><p>Nemo Babies, Toddlers, Pre-school and Juniors, plus SwimFit.</p></div></button>
 <button class="bk-pc" data-pick="open"><div class="ph" style="background-image:url(${P.IMG(29)})"></div><div class="bd"><h3>Swim and sensory sessions</h3><p>Open swims, family swims, pool sensory and play.</p></div></button></div></div>`}
function sChoose(){
 const ss=list(),sd=P.addDays(st.day),k=P.KINDS.find(x=>x.id===st.kind);
 const sug=st.kind==='lesson'?kids().flatMap(x=>P.stagesFor(x.age).map(s=>[s,x.name])):[];
 const days=Array.from({length:14},(_,i)=>{const d=P.addDays(i);return `<button class="bk-day ${st.day===i?'on':''}" data-day="${i}"><small>${d.toLocaleDateString('en-GB',{weekday:'short'})}</small><strong>${d.getDate()}</strong><small class="mo">${d.toLocaleDateString('en-GB',{month:'short'})}</small></button>`}).join('');
 return `<div class="bk-card"><h3>What would you like to book?</h3><p class="s">Tap a picture.</p>
 <div class="bk-tiles">${P.KINDS.map(x=>`<button class="bk-tile ${st.kind===x.id?'on':''}" data-kind="${x.id}" style="background-image:url(${x.img})"><i>✓</i><span><b>${x.name}</b><em>${x.note}</em></span></button>`).join('')}</div>
 <h4 class="bk-h">Where?</h4><div class="bk-vtiles">${P.VENUES.map(v=>`<button class="bk-tile v ${st.venue===v?'on':''}" data-ven="${v}" style="background-image:url(${VIMG[v]})"><i>✓</i><span><b>${v}</b><em>${VADD[v]}</em></span></button>`).join('')}</div>
 <h4 class="bk-h">When? <span class="bk-month">${sd.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span></h4><div class="bk-days">${days}</div>
 ${st.kind==='lesson'?`<div class="bk-row" style="margin:0 0 12px">${GRP.map(g=>`<button class="bk-btn alt" style="padding:8px 16px;min-height:40px;font-size:14px;${st.grp===g[0]?'background:#00223a;color:#fff':''}" data-grp="${g[0]}">${g[1]}</button>`).join('')}</div>`:''}
 ${ss.map(s=>{const lc=s.left===0?'full':s.left<=3?'low':'',lt=s.left===0?'Full · join waiting list':s.left<=3?'Only '+s.left+' left':s.left+' places',m=sug.find(x=>x[0]===s.stage);
  return `<button class="bk-ses ${st.sessionId===s.id?'on':''}" data-ses="${esc(s.id)}"><div class="t">${s.time}</div><div><h4>${esc(s.title)}${m?`<span class="bk-sug">Suggested for ${esc(m[1])}</span>`:''}</h4><small>${esc(s.sub)}</small></div><div class="rt"><span class="bk-left ${lc}">${lt}</span><span class="bk-price">${s.price?money(s.price)+(s.kind==='family'?' / area':s.kind==='lesson'?' / class':' / person'):'Free'}</span></div></button>`}).join('')||'<p>No sessions this day. Try another day or venue.</p>'}
 <div class="bk-row">${st.land?'':''}<button class="bk-btn alt" data-back="1">Back</button><button class="bk-btn" data-go="1" ${sess()?'':'disabled'}>${sess()&&sess().left<1?'Join the waiting list':'Continue'}</button></div></div>`}
function ageNote(s){const out=[];if(!s||s.kind!=='lesson')return'';const stg=P.STAGE(s.stage);
 chosen().forEach(k=>{if(k.age<stg.min-1||(stg.g==='B&T'&&k.age>stg.max+1))out.push(`<div class="bk-note warn"><b>${esc(k.name)} is ${P.ageText(k.age)}.</b> ${esc(s.title)} is usually for ${stg.g==='B&T'?stg.min+'–'+stg.max+' months':'a different age group'}. You can still book; the team will check it before the first lesson.</div>`)});
 const g=P.ageGap(s,chosen().map(k=>k.age));if(g)out.push(`<div class="bk-note warn"><b>Age-gap check.</b> This class would then have a ${g.gap}-month gap between the youngest (${P.ageText(g.youngest)}) and oldest (${P.ageText(g.oldest)}) swimmer. The office will check and may offer a more suitable class before your first lesson.</div>`);
 return out.join('')}
function sWho(){const s=sess(),k=kids(),lesson=st.kind==='lesson',need=s&&s.left<1;
 return `<div class="bk-card"><h3>Who is coming?</h3><p class="s">${need?'This class is full. We will add you to the waiting list and let you know when a place opens.':lesson?'Choose the swimmers, or add one below. Saved on this device only.':'Choose who is coming. Children are optional.'}</p>
 <div class="bk-g2"><div><label>Your name</label><input id="p-n" value="${esc(st.parent.name)}" autocomplete="name"></div><div><label>Phone</label><input id="p-t" value="${esc(st.parent.phone)}" inputmode="tel" autocomplete="tel"></div></div>
 <label>Email for your confirmation</label><input id="p-e" type="email" value="${esc(st.parent.email)}" autocomplete="email">
 <h4 class="bk-h">Swimmers</h4>
 ${k.map(x=>`<button class="bk-kid ${st.pick.includes(x.i)?'on':''}" data-kid="${x.i}"><span class="bk-av">${esc(x.name[0]||'?')}</span><span><b>${esc(x.name)}</b><br><small>${P.ageText(x.age)}</small></span><span class="bk-tick">${st.pick.includes(x.i)?'✓':''}</span></button>`).join('')}
 <div class="bk-g3"><div><label>Swimmer’s first name</label><input id="a-n" value="${esc(st.add.name)}"></div><div><label>Date of birth</label><input id="a-d" type="date" max="${P.iso(new Date())}" value="${esc(st.add.dob)}"></div><button class="bk-btn alt" data-addk="1" style="min-height:48px">Add</button></div>
 ${st.err?`<div class="bk-note warn">${esc(st.err)}</div>`:''}
 ${lesson?'':`<label>Adults</label><select id="adults">${[0,1,2,3,4].map(n=>`<option ${st.adults===n?'selected':''}>${n}</option>`).join('')}</select>`}
 ${ageNote(s)}
 <div class="bk-row"><button class="bk-btn alt" data-go="-1">Back</button><button class="bk-btn" data-go="1">Continue</button></div></div>`}
function sCheck(){const s=sess(),need=s.left<1;
 return `<div class="bk-card"><h3>${need?'Join the waiting list':'Check and confirm'}</h3><p class="s">${esc(s.title)} · ${esc(s.venue)} · ${fmtD(s.date,{weekday:'long',day:'numeric',month:'long'})} at ${s.time}</p>
 <div class="bk-note info"><b>Test booking.</b> This stores your booking in this browser so the team can see it in the staff area. No payment is taken and no email or text is sent yet.</div>
 ${need?`<div class="bk-g2"><div><label>Which days could you do?</label><select id="w-d"><option value="any">Any day</option><option value="weekday">Weekdays</option><option value="weekend">Weekends</option></select></div><div><label>Venue</label><select id="w-v"><option value="Any">Either venue</option>${P.VENUES.map(v=>`<option ${v===st.venue?'selected':''}>${v}</option>`).join('')}</select></div></div>`:''}
 ${ageNote(s)}
 <div class="bk-row"><button class="bk-btn alt" data-go="-1">Back</button><button class="bk-btn" data-confirm="1">${need?'Join waiting list':'Confirm booking ('+money(total())+')'}</button></div></div>`}
function sDone(){const b=st.done;if(b.wait)return `<div class="bk-card bk-ok"><div class="big">✓</div><h3>You are on the waiting list</h3><p class="s">${esc(b.title)} · ${esc(b.venue)}<br>We will let you know when a suitable place opens.</p><div class="bk-row" style="justify-content:center"><button class="bk-btn alt" data-close="1">Close</button></div></div>`;
 return `<div class="bk-card bk-ok"><div class="big">✓</div><h3>${b.status==='check'?'Booked, the team will double-check':'You are booked in'}</h3><p class="s">${esc(b.title)} · ${esc(b.venue)}<br>${fmtD(b.date,{weekday:'long',day:'numeric',month:'long'})} at ${b.time} · ${esc(b.swimmers.map(x=>x.name).join(', ')||'Family')}</p>
 <div class="bk-ref">${b.ref}</div>${b.flags.map(f=>`<div class="bk-note warn" style="text-align:left">${esc(f.text)}</div>`).join('')}
 <div class="bk-row" style="justify-content:center"><button class="bk-btn" data-ics="1">Add to calendar</button><a class="bk-btn alt" style="text-decoration:none;display:inline-grid;place-items:center" href="/account/#parent-lessons">Manage my bookings</a><button class="bk-btn alt" data-new="1">Book another</button></div></div>
 <div class="bk-card"><h3>What happens next</h3><div class="bk-flow"><div><b>1. Booked</b>Your place is held straight away.</div><div><b>2. Register</b>${b.kind==='lesson'?'Your swimmer appears on the class register.':'You appear on the session list.'}</div><div><b>3. Reminder</b>A text and email the day before (not switched on in this test).</div><div><b>4. Changes</b>Move or cancel in the Customer zone.</div></div>
 <p style="margin:14px 0 0"><a href="/account/#admin-dash" target="_blank" rel="noopener"><b>See this booking in the staff area ↗</b></a></p></div>`}
function sMove(){const b=P.data().bookings.find(x=>x.id===st.bookingId);return `<div class="bk-card"><h3>Move to a different day or venue</h3><p class="s">You keep your current place (${esc(b.title)}, ${fmtD(b.date)} at ${b.time}) until a new one opens. When a suitable place comes up for the same stage, the office will offer you the move.</p>
 <div class="bk-g2"><div><label>Which days?</label><select id="m-d"><option value="any">Any day</option><option value="weekday">Weekdays</option><option value="weekend">Weekends</option></select></div><div><label>Venue</label><select id="m-v"><option value="Any">Either venue</option>${P.VENUES.map(v=>`<option>${v}</option>`).join('')}</select></div></div>
 <div class="bk-row"><button class="bk-btn alt" data-close="1">Cancel</button><button class="bk-btn" data-domove="1">Add me to the move list</button></div></div>`}

function draw(){const e=$('#bk');if(!e)return;const body=st.mode==='move'?sMove():st.land&&st.step===0?sLand():[sChoose,sWho,sCheck,sDone][st.step]();const side=st.mode==='move'||st.land&&st.step===0||st.step>2||!sess()&&st.step>0?'':sum();
 e.innerHTML=`<div class="bk-top"><img src="/wp-content/uploads/2026/09/PaddlePodLogo.png" alt="PaddlePod" style="filter:brightness(0) invert(1)"><span class="tag">BOOKING TEST</span><span class="sp"></span><button class="bk-x" aria-label="Close booking" data-close="1">×</button></div>${st.mode==='move'||st.land&&st.step===0?'':`<div class="bk-steps">${steps()}</div>`}<div class="bk-body ${side?'':'one'}"><div class="bk-main">${body}</div>${side?`<div class="bk-side">${side}</div>`:''}</div>`;
 const b=$('.bk-body',e);if(b)b.scrollTop=0}
function readWho(){const g=id=>{const x=$('#'+id);return x?x.value:null};if(g('p-n')!==null){st.parent={name:g('p-n').trim(),phone:g('p-t').trim(),email:g('p-e').trim()};st.add={name:g('a-n')||'',dob:g('a-d')||''};const a=g('adults');if(a!==null)st.adults=+a}}
function open(o){st=fresh(o);if(o&&o.sessionId){const s=P.findSession(o.sessionId);if(s){st.kind=s.kind;st.venue=s.venue;st.day=Math.max(0,Math.round((new Date(s.date+'T12:00:00')-P.addDays(0))/864e5));st.step=1;st.land=false}}
 else if(o&&(o.kind||o.mode==='move')){st.land=false}
 let e=$('#bk');if(!e){e=document.createElement('div');e.id='bk';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');document.body.appendChild(e);bind(e)}
 e.classList.add('on');document.documentElement.style.overflow='hidden';draw()}
function close(){const e=$('#bk');if(e)e.classList.remove('on');document.documentElement.style.overflow='';window.dispatchEvent(new CustomEvent('pp-store'))}
function ics(b){const d=new Date(b.date+'T'+b.time+':00'),f=x=>x.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',e=new Date(d.getTime()+45*6e4);
 const t=['BEGIN:VCALENDAR','VERSION:2.0','BEGIN:VEVENT','SUMMARY:'+b.title+' (PaddlePod)','DTSTART:'+f(d),'DTEND:'+f(e),'LOCATION:PaddlePod '+b.venue,'END:VEVENT','END:VCALENDAR'].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/calendar'}));a.download='paddlepod-booking.ics';a.click()}
function bind(e){
 e.addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t)return;const D=t.dataset;
  if(D.close!==undefined)return close();
  if(D.pick){st.land=false;st.kind=D.pick;st.sessionId=null;return draw()}
  if(D.kind){st.kind=D.kind;st.sessionId=null;st.pick=[];return draw()}
  if(D.ven){st.venue=D.ven;st.sessionId=null;return draw()}
  if(D.day){st.day=+D.day;st.sessionId=null;return draw()}
  if(D.grp){st.grp=D.grp;st.sessionId=null;return draw()}
  if(D.ses){st.sessionId=D.ses;return draw()}
  if(D.back){st.land=true;st.sessionId=null;return draw()}
  if(D.kid!==undefined){readWho();const i=+D.kid,x=st.pick.indexOf(i);x<0?st.pick.push(i):st.pick.splice(x,1);return draw()}
  if(D.addk){readWho();const n=st.add.name.trim(),d=st.add.dob;if(!n||!d){st.err='Add a first name and date of birth.';return draw()}st.err='';const fam=P.data().family;fam.swimmers.push({name:n,dob:d});P.save();st.pick.push(fam.swimmers.length-1);st.add={name:'',dob:''};return draw()}
  if(D.go){const dir=+D.go;if(dir>0){if(st.step===1){readWho();const lesson=st.kind==='lesson',people=st.pick.length+(lesson?0:st.adults);
    if(!st.parent.name||!/@/.test(st.parent.email)){st.err='Please add your name and a valid email.';return draw()}
    if(lesson&&!st.pick.length){st.err='Choose or add at least one swimmer.';return draw()}
    if(!lesson&&!people){st.err='Choose at least one adult or child.';return draw()}
    const s=sess();if(s&&s.left>0&&s.kind!=='family'){const need=lesson?st.pick.length:people;if(need>s.left){st.err='Only '+s.left+' place'+(s.left>1?'s':'')+' left in this session.';return draw()}}st.err=''}}
   st.step+=dir;return draw()}
  if(D.confirm){const s=sess(),c=chosen();
   if(s.left<1){const w=P.addWait({kind:s.kind,stage:s.stage||'',sessionId:s.id,title:s.title,venue:$('#w-v')?$('#w-v').value:'Any',day:$('#w-d')?$('#w-d').value:'any',parent:st.parent,swimmers:c.map(k=>({name:k.name,dob:k.dob,age:k.age})),adults:st.adults,type:'full'});st.done={wait:true,title:s.title,venue:s.venue};st.step=3;return draw()}
   const r=P.create({sessionId:s.id,swimmers:c.map(k=>({name:k.name,dob:k.dob,age:k.age})),adults:s.kind==='lesson'?0:st.adults,parent:st.parent});
   if(r.error){st.err=r.error;st.step=0;return draw()}st.done=r.booking;st.step=3;return draw()}
  if(D.ics)return ics(st.done);
  if(D.new){const k=st.kind;st=fresh({kind:k,land:false,parent:st.parent});return draw()}
  if(D.domove){P.addWait({type:'move',bookingId:st.bookingId,kind:'lesson',stage:P.data().bookings.find(x=>x.id===st.bookingId).stage,venue:$('#m-v').value,day:$('#m-d').value,title:'Move request'});close();return alert('Done. You are on the move list. The office will contact you when a suitable place opens.')}
 });
 e.addEventListener('change',ev=>{if(ev.target.id==='adults'){readWho();draw()}});
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape')close()})}

/* inline widget: week calendar of live places */
function widget(host,o){
 host._o=o;host.setAttribute('data-ppw','1');
 if(host._wk==null){host._wk=0;host._v=o.venue||'';host._di=null;host._g='';host._all=false}
 const now=new Date(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
 const days=[];for(let i=0;i<7;i++){const off=host._wk*7+i,d=P.iso(P.addDays(off));let list=[];(host._v?[host._v]:P.VENUES).forEach(v=>P.sessions(o.kind,v,d).forEach(x=>{if(o.stage&&!stageOk(x))return;if(host._g&&!grpOk(x))return;if(off===0&&x.time<hm)return;list.push(x)}));list.sort((x,y)=>x.time<y.time?-1:x.time>y.time?1:x.venue<y.venue?-1:1);days.push({off,d,list,open:list.filter(x=>x.left>0).length})}
 function grpOk(x){const g=(P.STAGE(x.stage)||{}).g;return host._g==='J'?(g==='J'||g==='J+'):g===host._g}
 function stageOk(x){if(!x.stage)return false;return o.stage.split(',').some(f=>f.startsWith('grp:')?(P.STAGE(x.stage)||{}).g===f.slice(4):f===x.stage)}
 if(host._di==null||!days[host._di]||!days[host._di].list.length){const f=days.findIndex(d=>d.open>0);host._di=f<0?0:f}
 const MAX=5,both=!host._v,showG=o.kind==='lesson'&&!o.stage;
 const slot=x=>{const lc=x.left===0?'full':x.left<=3?'low':'ok',lt=x.left===0?'Full':x.left<=3?'Only '+x.left+' left':x.left+' places';return `<button class="ppc-s ${lc}" data-ws="${esc(x.id)}" aria-label="${x.left?'Book':'Join waiting list for'} ${esc(x.title)}, ${fmtD(x.date)} ${x.time}, ${esc(x.venue)}, ${lt}"><span class="t">${x.time}</span><span class="n">${esc(x.title)}</span>${both?`<span class="v">${esc(x.venue)}</span>`:''}<span class="pl">${lt}</span></button>`};
 const col=(d,i)=>{const dt=new Date(d.d+'T12:00:00'),today=d.off===0;return `<div class="ppc-col${today?' today':''}${i===host._di?' on':''}"><div class="ppc-h"><span>${today?'Today':dt.toLocaleDateString('en-GB',{weekday:'short'})}</span><b>${dt.getDate()}</b><small>${dt.toLocaleDateString('en-GB',{month:'short'})}</small></div><div class="ppc-l">${d.list.length?(()=>{const op=d.list.filter(x=>x.left>0),sh=(op.length?op:d.list).slice(0,MAX),rest=d.list.length-sh.length,full=d.list.length-op.length;return sh.map(slot).join('')+(rest?`<button class="ppc-more" data-wday="${d.off}">+${rest} more${full?` <small>(${full} full)</small>`:''}</button>`:'')})():'<p class="ppc-none">No sessions</p>'}</div></div>`};
 const strip=days.map((d,i)=>{const dt=new Date(d.d+'T12:00:00');return `<button class="ppc-day${i===host._di?' on':''}" data-di="${i}" aria-pressed="${i===host._di}"><span>${d.off===0?'Today':dt.toLocaleDateString('en-GB',{weekday:'short'})}</span><b>${dt.getDate()}</b><i class="${d.open?'y':''}"></i></button>`}).join('');
 const sel=days[host._di];
 const wkLbl=host._wk===0?'This week':host._wk===1?'Next week':'In 2 weeks';
 const first=new Date(days[0].d+'T12:00:00'),last=new Date(days[6].d+'T12:00:00');
 host.innerHTML=`<div class="ppw-in ppc"><div class="ppw-hd"><div><div class="e">${esc(o.eyebrow||'BOOK ONLINE')}</div><h2>${esc(o.title||'Next available')}</h2><p class="s">${esc(o.sub||'Live places. Book in two minutes, no booking fee.')}</p></div>
 <div class="ppc-ctl">${o.venue?'':`<div class="ppc-vt" role="group" aria-label="Venue">${[['','Both'],['Killingworth','Killingworth'],['Shiremoor','Shiremoor']].map(v=>`<button data-wvv="${v[0]}" class="${host._v===v[0]?'on':''}" aria-pressed="${host._v===v[0]}">${v[1]}</button>`).join('')}</div>`}
 <div class="ppc-wk"><button data-wk-="1" ${host._wk?'':'disabled'} aria-label="Previous week">‹</button><span><b>${wkLbl}</b><small>${first.getDate()} ${first.toLocaleDateString('en-GB',{month:'short'})} to ${last.getDate()} ${last.toLocaleDateString('en-GB',{month:'short'})}</small></span><button data-wk+="1" ${host._wk<2?'':'disabled'} aria-label="Next week">›</button></div></div></div>
 ${showG?`<div class="ppc-g" role="group" aria-label="Age group">${[['','All ages'],['B&T','Baby and toddler'],['PS','Pre-school'],['J','Juniors']].map(g=>`<button data-wg="${g[0]}" class="${host._g===g[0]?'on':''}" aria-pressed="${host._g===g[0]}">${g[1]}</button>`).join('')}</div>`:''}<div class="ppc-grid">${days.map(col).join('')}</div>
 <div class="ppc-mob"><div class="ppc-strip">${strip}</div><div class="ppc-dl">${sel.list.length?(host._all?sel.list:sel.list.slice(0,8)).map(slot).join('')+(!host._all&&sel.list.length>8?`<button class="ppc-all" data-wall="1">Show all ${sel.list.length} sessions</button>`:''):'<p class="ppc-none">No sessions this day. Try another day.</p>'}</div></div>
 <div class="ppc-foot"><span class="ppc-key"><span><i class="ok"></i>Places</span><span><i class="low"></i>Nearly full</span><span><i class="full"></i>Full: join the waiting list</span></span><button class="ppw-all" data-wk="${o.kind}">See all times <span aria-hidden="true">→</span></button></div></div>`;
 host.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.ws)return open({sessionId:b.dataset.ws});
  if(b.hasAttribute('data-wk-')){host._wk=Math.max(0,host._wk-1);host._di=null;return widget(host,o)}
  if(b.hasAttribute('data-wk+')){host._wk=Math.min(2,host._wk+1);host._di=null;return widget(host,o)}
  if(b.dataset.wvv!=null){host._v=b.dataset.wvv;host._di=null;return widget(host,o)}
  if(b.dataset.di!=null){host._di=+b.dataset.di;host._all=false;return widget(host,o)}
  if(b.dataset.wg!=null){host._g=b.dataset.wg;host._di=null;return widget(host,o)}
  if(b.dataset.wall){host._all=true;return widget(host,o)}
  if(b.dataset.wday!=null)return open({kind:o.kind,venue:host._v||'Killingworth',day:+b.dataset.wday,grp:o.grp||'all',land:false});
  if(b.dataset.wk)open({kind:b.dataset.wk,venue:host._v||o.venue||'Killingworth',grp:o.grp||'all'})}}
window.addEventListener('pp-store',()=>{document.querySelectorAll('[data-ppw]').forEach(h=>{if(h._o)widget(h,h._o)})});
window.PPBook={open,close,widget,isNew:()=>{try{return localStorage.getItem('pp.mode')!=='orig'}catch(e){return true}}};
})();
