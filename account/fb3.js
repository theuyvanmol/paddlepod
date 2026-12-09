/* PaddlePod feedback round 3: teacher profiles linked to the observation tracker, teacher matrix, coordinator log,
   schemes of work on the rota, themes, retention, move waiting lists, Baby & Toddler age gap, class ages.
   Prototype. Anything entered here is kept in this browser (localStorage) so the team can test it for real. */
(function(){
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const H=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const F=S.fb;
const TODAY='2026-11-04',TERM='2027-01-05';
const fd=d=>d?new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
const VEN=['Killingworth','Shiremoor'];
const STG=[['B&T - 0-9','Babies 0 to 9 months','B&T',0,9],['B&T - 9-18','Babies 9 to 18 months','B&T',9,18],['B&T - 18-30','Toddlers 18 to 30 months','B&T',18,30],['B&T - 30-36','Toddlers 30 to 36 months','B&T',30,36],
 ['PS - Red','Pre-school Red','PS',36,60],['PS - Orange','Pre-school Orange','PS',36,60],['PS - Yellow','Pre-school Yellow','PS',36,60],['PS - Green','Pre-school Green','PS',36,60],['PS - Blue','Pre-school Blue','PS',36,60],
 ['J - Stage 1','Junior Stage 1','J',48,200],['J - Stage 2','Junior Stage 2','J',48,200],['J - Stage 3','Junior Stage 3','J',48,200],['J - Stage 4','Junior Stage 4','J',48,200],['J - Stage 5','Junior Stage 5','J',48,200],['J - Stage 6','Junior Stage 6','J',48,200],
 ['J+ - Stage 7','Junior Stage 7','J+',60,200],['J+ - Stage 8','Junior Stage 8','J+',60,200],['J+ - Pre-Comp 9','Pre-Comp Stage 9','J+',60,200],['J+ - Pre-Comp 10','Pre-Comp Stage 10','J+',60,200],['J+ - SwimFit','Junior SwimFit','J+',60,200],['SEND','SEND sessions','SEND',0,200]];
const GRP={'B&T':'Baby and Toddler','PS':'Pre-school','J':'Juniors','J+':'Juniors plus','SEND':'SEND'};
const FOCUS=[['safety','Safety and teacher position'],['plan','Planning and preparation'],['comms','Communication'],['prof','Professionalism'],['eng','Engagement and behaviour management'],['enth','Enthusiasm and tempo'],['inc','Progressive, inclusive and adapted'],['blabt','BLABT and knowledge delivery'],['aids','Use of aids'],['flow','Overall lesson flow']];
const AREAS=[['Lesson plan on poolside','Planning and preparation'],['Following the scheme of work','Planning and preparation'],['Punctuality and preparation time','Professionalism'],['Teaching standards and procedures','Professionalism'],['Safety and teacher position','Safety and teacher position'],['Communication','Communication'],['Engagement and behaviour','Engagement and behaviour management'],['Enthusiasm and tempo','Enthusiasm and tempo'],['Inclusive and adapted teaching','Progressive, inclusive and adapted'],['Support or guidance needed',''],['Good practice or going above and beyond','']];
const INDUCT=['Welcome, safeguarding and child protection briefing','Normal operating plan and emergency action plan','Poolside standards and teaching procedures','Lesson plans, schemes of work and resources walkthrough','Shadowed shifts completed','First supported observation','Signed off to teach independently'];
const OBSERVERS=['Theresa','Senior Teacher','Mentor','Cover Observer','Zoe','Fiona','Amy'];
const REAL=['Aidan Raftery','Alfie Ward','Alison Cox','Amy Brown','Ashleigh Robinson','Caitlin Lau','Charlotte Payton','David Armstrong','Eleanor Watson','Fiona Auchterlonie','Imogen Saddler','Jack Kirkham','Jessica Coakley Clark','Joanna Outhwaite','Katy Sykes','Kerry Armstrong','Laura Curley','Laura Donkin','Leah Selby','Louise Halliday','Lydia Charlton','Martha Everett','Martha Holland','Megan Cairns','Michelle Corsane','Paige Paterson','Pippa Croucher','Roman Viereckl','Rosie Belcher','Ruby Armstrong','Samantha Patterson','Taylor Gillyon','Zoë Kirkwood'];
const GUIDE=window.PP_GUIDE||{std:{},new:{}};

/* ---------- people: add the tracker teachers to the staff list ---------- */
REAL.forEach(n=>{if(F.ppl.some(p=>p.n===n))return;const h=H(n);F.ppl.push({n,role:'Swim teacher',v:VEN[h%2],email:n.toLowerCase().replace(/[^a-z ]/g,'').split(' ')[0]+'@paddlepod.co.uk',ph:'07700 900'+String(100+h%800),since:'',ent:20,taken:h%11,booked:h%4,em:{n:'',rel:'',ph:''},med:'',obs:[],abs:[],
 docs:[{n:'Swim England Teaching Certificate',exp:'No expiry',st:'green'},{n:'Safeguarding and child protection',exp:['Mar 2027','Jan 2027','Nov 2026','Jun 2027'][h%4],st:h%4===2?'amber':'green'},{n:'Pool rescue (NPLQ or similar)',exp:['Aug 2027','Dec 2026','Apr 2027'][h%3],st:h%3===1?'amber':'green'}]})});

/* ---------- data (kept in this browser) ---------- */
const KEY='pp.f3.v1';
const seed=()=>({obs:[
 {id:'o1',date:'2026-08-18',teacher:'Paige Paterson',observer:'Theresa',venue:'Shiremoor',stage:'B&T - 0-9',focus:'Overall lesson flow',type:'Standard',r:{safety:4,plan:4,comms:4,prof:4,eng:4,enth:4,inc:4,blabt:4,aids:4,flow:4},saw:{},act:{},strengths:'',dev:'',follow:false,next:'2027-02-16'},
 {id:'o2',date:'2026-08-18',teacher:'Paige Paterson',observer:'Theresa',venue:'Shiremoor',stage:'PS - Red',focus:'Overall lesson flow',type:'Standard',r:{safety:2,plan:3,comms:2,prof:3,eng:2,enth:3,inc:2,blabt:2,aids:2,flow:2},saw:{},act:{},strengths:'',dev:'',follow:true,next:'2026-09-29'}],
 log:[],mx:{},trn:{},sow:{},safety:false,sowLog:[],moves:[],passed:{},movingUp:{},checks:[],ex:false,form:null,lf:null,sel:{teacher:'',cls:'',mvT:'all'}});
let G=S.f3=seed();
try{const raw=localStorage.getItem(KEY);if(raw)G=S.f3=Object.assign(seed(),JSON.parse(raw))}catch(e){}
G.form=null;G.lf=null;
const save=()=>{try{const c=Object.assign({},G,{form:null,lf:null});localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}};
const uid=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const avg=o=>{const v=Object.values(o.r).filter(Boolean);return v.length?v.reduce((a,b)=>a+ +b,0)/v.length:0};
const NEWN={safety:'Safety and positioning',plan:'Lesson structure and planning',comms:'Communication',prof:'Professionalism',eng:'Engagement and control',enth:'Enthusiasm and tempo',blabt:'Teaching knowledge / BLABT',aids:'Use of aids',flow:'Lesson flow'};
const FSHORT={safety:'Safety',plan:'Plan',comms:'Comms',prof:'Prof.',eng:'Eng. & Behav.',enth:'Enthus. & Tempo',inc:'Inc. & Diff.',blabt:'BLABT',aids:'Aids',flow:'Flow'};
const OSTAT=['Planned','Completed','Follow Up Needed','Rescheduled','Cancelled'];
const PATH=['Continue supported','Developing independence','Ready for standard observation'];
const RLBL=['','Immediate support needed','Developing','Good standard','Strong practice'],NLBL=['','Needs support','Developing','Working independently','Growing in confidence'];
const overall=o=>{const v=Object.values(o.r||{}).filter(Boolean).map(Number);if(!v.length)return 0;if(+o.r.safety===1)return 1;return Math.round(v.reduce((a,b)=>a+b,0)/v.length)};
const addD=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const nextDue=o=>{const r=overall(o);return r?addD(o.date,r===1?14:r===2?42:182):''};
const done=o=>(o.status||'Completed')!=='Planned'&&(o.status||'Completed')!=='Cancelled'&&(o.status||'Completed')!=='Rescheduled';
const tObs=t=>G.obs.filter(o=>o.teacher===t).sort((a,b)=>b.date.localeCompare(a.date));
const tAvg=t=>{const l=tObs(t);return l.length?l.reduce((a,o)=>a+avg(o),0)/l.length:0};
const openActs=t=>G.log.filter(l=>(!t||l.teacher===t)&&l.follow&&l.status!=='resolved');
const tabs=(key,list,cur)=>`<div class="utabs">${list.map(x=>`<button class="${cur===x[0]?'on':''}" data-a="fbTab" data-k="${key}" data-t="${x[0]}">${x[1]}${x[2]!=null&&x[2]!==''?` <span class="cnt">${x[2]}</span>`:''}</button>`).join('')}</div>`;
const rtone=v=>v>=3.5?'green':v>=2.5?'blue':v>=1.5?'amber':'red';
const addTask=(t,who,pri)=>S.tasks.unshift({id:Date.now()+Math.floor(Math.random()*999),t,who:who||'Emma Clarke',pri:pri||'Medium',due:'This week',st:'To do',c:[]});
const mkI=s=>`<input type="text" id="${s}">`;

/* ---------- examples (clearly labelled) ---------- */
function loadExamples(){
  const ts=REAL.filter(n=>n!=='Paige Paterson'),r=H;
  const mk=(i,t,dd,good)=>{const h=r(t+i);const rr={};FOCUS.forEach((f,j)=>{rr[f[0]]=good?3+((h>>>j)&1):1+((h>>>(j+2))%3)});return {id:uid(),example:1,date:dd,teacher:t,observer:OBSERVERS[h%7],venue:VEN[h%2],stage:STG[3+h%14][0],focus:FOCUS[h%10][1],type:'Standard',r:rr,saw:{},act:{},strengths:good?'Calm, clear and confident.':'',dev:good?'':FOCUS[h%10][1],follow:!good,next:''}};
  ts.slice(0,18).forEach((t,i)=>G.obs.push(mk(i,t,`2026-${i%2?'10':'09'}-${String(3+(i*3)%24).padStart(2,'0')}`,i%3===0)));
  const lg=(t,k,note,sup,fol,due,st,out)=>G.log.push({id:uid(),example:1,teacher:t,date:'2026-10-27',venue:VEN[H(t)%2],coordinator:'Zoe',kind:k,area:'',note,support:sup,follow:fol,due,status:st,doneBy:st==='resolved'?'Fiona':'',outcome:out||'',response:''});
  lg('Amy Brown','concern','Lesson plan was not on poolside for the 17:15 class.','Reminded her where plans are kept.','Check the plan is poolside at the next shift','2026-11-02','open');
  lg('Alison Cox','concern','Arrived with 5 minutes to set up before the first class.','Talked through the 15 minute arrival standard.','Check arrival time on next shift','2026-11-09','open');
  lg('Megan Cairns','positive','Went well beyond for a nervous swimmer and the parent emailed to thank her.','Thanked her in person.','','','resolved');
  lg('Kerry Armstrong','concern','Not following the Stage 3 scheme of work.','Went through the weekly plan together.','Observe Stage 3 again','2026-11-16','open');
  lg('Leah Selby','concern','Needs help with positioning in the teaching pool.','Shadowed for one class.','Re-check positioning','2026-10-30','resolved','Positioning is now consistent.');
  lg('Zoë Kirkwood','positive','Models excellent scanning and supports newer teachers.','Asked her to mentor a new teacher.','','','resolved');
  ts.slice(0,22).forEach((t,i)=>{const h=r(t);G.mx[t]=G.mx[t]||{};STG.forEach((s,j)=>{const x=(h>>(j%20))&3;if(j<=4+(h%12))G.mx[t][s[0]]={lv:Math.min(3,1+x%3+(j<8?1:0)),d:'2026-0'+(2+j%6)+'-12'};})});
  G.ex=true;save();
}
function clearExamples(){G.obs=G.obs.filter(o=>!o.example);G.log=G.log.filter(l=>!l.example);REAL.forEach(t=>{if(G.mx[t]&&G.ex)delete G.mx[t]});G.ex=false;save()}

/* ---------- staff profile: new tabs ---------- */
const NEWT=['tobs','mtx','clog','trn'];
const TABS_PP=[['det','Details'],['hol','Holiday and absence'],['tobs','Observations'],['mtx','Teacher matrix'],['clog','Coordinator log'],['trn','Training and goals'],['docs','Certificates']];
const _people=A.people;
function followRows(list,nameToo){return list.map(l=>{const od=l.due&&l.due<TODAY;return `<div class="row"><div class="grow"><b>${nameToo?E(l.teacher)+' · ':''}${E(l.follow)}</b><div class="sub">${E(l.note)} · ${fd(l.date)} · ${E(l.coordinator)}</div></div><span class="pill ${od?'red':'amber'}">${od?'Overdue':'Due '+fd(l.due)}</span>${nameToo?`<button class="btn sm ghost" data-a="f3Open" data-n="${E(l.teacher)}" data-t="clog">Open</button>`:''}</div>`}).join('')}
A.people=function(){
  const p=F.pp&&F.ppl.find(x=>x.n===F.pp);
  if(!p){
    const v=_people(),oa=openActs();
    const q=G.sel.q||'';
    const list=F.ppl.filter(x=>!q||x.n.toLowerCase().includes(q.toLowerCase()));
    v.body=`${oa.length?`<div class="card"><div class="ch"><div><h3>Follow-ups waiting</h3><span class="sub">From the coordinator log. Whoever is in next picks these up.</span></div><span class="pill ${oa.some(l=>l.due&&l.due<TODAY)?'red':'amber'}">${oa.length}</span></div>${followRows(oa,1)}</div>`:''}`+
    v.body.replace(/<div class="card"><div class="ch"><h3>Everyone<\/h3><\/div>[\s\S]*$/,'')+
    `<div class="card"><div class="ch"><div><h3>Everyone</h3><span class="sub">${F.ppl.length} teachers. Click a name for the full profile: observations, matrix, coordinator log, training and certificates.</span></div><div class="hrow">${G.ex?`<button class="btn sm ghost" data-a="f3ClearEx">Remove example data</button>`:`<button class="btn sm ghost" data-a="f3Ex">Load example data</button>`}<button class="btn sm navy" data-a="f3NewObs" data-n="">${ico('plus',16)} New observation</button></div></div>
    <label class="f" style="margin-bottom:8px">Search<input type="text" id="f3q" value="${E(q)}" placeholder="Type a name" data-a="f3Q"></label>
    ${list.map(x=>{const a=tAvg(x.n),oc=openActs(x.n).length,flag=x.docs.some(d=>d.st==='red')?['Certificate expiring','red']:x.docs.some(d=>d.st==='amber')?['Renew soon','amber']:null;
      return `<button class="row rowb" data-a="fbPerson" data-n="${E(x.n)}"><div class="av">${ini(x.n)}</div><div class="grow"><b>${E(x.n)}</b><div class="sub">${E(x.role)} · ${E(x.v)}${tObs(x.n).length?' · '+tObs(x.n).length+' observation'+(tObs(x.n).length>1?'s':''):''}</div></div>${a?`<span class="pill ${rtone(a)}">${a.toFixed(1)} avg</span>`:''}${oc?`<span class="pill amber">${oc} follow-up</span>`:''}${flag?`<span class="pill ${flag[1]}">${flag[0]}</span>`:''}${ico('arrow',18)}</button>`}).join('')||'<div class="empty">No one matches.</div>'}</div>`;
    return v;
  }
  const t=F.tab.pp;
  if(!NEWT.includes(t)){const v=_people();v.body=v.body.replace(/<div class="utabs">[\s\S]*?<\/div>/,tabs('pp',TABS_PP,t));return v}
  const body=t==='tobs'?pObs(p):t==='mtx'?pMtx(p):t==='clog'?pLog(p):pTrn(p);
  return {eb:'Staff profile',h:p.n,sub:`${p.role} · ${p.v}`,body:`<div class="hrow"><button class="btn sm ghost" data-a="fbPerson" data-n="">${ico('back',16)} All staff</button></div>`+tabs('pp',TABS_PP,t)+body};
};
document.addEventListener('input',e=>{if(e.target.id==='f3q'){G.sel.q=e.target.value;const pos=e.target.selectionStart;render();const i=document.getElementById('f3q');if(i){i.focus();i.setSelectionRange(pos,pos)}}});

/* Observations */
const newObs=t=>({id:uid(),date:TODAY,teacher:t||F.ppl[0].n,observer:'Theresa',venue:'Killingworth',stage:'J - Stage 3',focus:FOCUS[0][1],type:'Standard',r:{},saw:{},act:{},strengths:'',dev:'',follow:false,next:''});
function pObs(p){
  const l=tObs(p.n);
  const byF=FOCUS.map(f=>{const v=l.map(o=>+o.r[f[0]]).filter(Boolean);return [f[1],v.length?v.reduce((a,b)=>a+b,0)/v.length:0]});
  return `<div class="card"><div class="ch"><div><h3>Observations</h3><span class="sub">Entered once on the PaddlePod observation form. They update this profile, the matrix, the themes page and the follow-up list.</span></div><button class="btn sm navy" data-a="f3NewObs" data-n="${E(p.n)}">${ico('plus',16)} New observation</button></div>
  ${l.length?`<div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kpi"><span>Observations</span><b>${l.length}</b></div><div class="kpi"><span>Average score</span><b>${tAvg(p.n).toFixed(1)}</b></div><div class="kpi"><span>Last observed</span><b style="font-size:20px">${fd(l[0].date)}</b></div></div>
  <h4 style="margin:14px 0 6px">Average by focus area</h4>${byF.map(b=>`<div class="row"><div class="grow">${E(b[0])}</div>${b[1]?`${bar3(b[1])}<b class="num" style="min-width:36px;text-align:right">${b[1].toFixed(1)}</b>`:'<span class="sub">Not rated</span>'}</div>`).join('')}`:'<div class="empty">No observations yet. Add the first one with the form.</div>'}</div>
  ${l.map(o=>`<div class="card"><div class="ch"><div><div class="eb">${fd(o.date)}${o.time?' '+o.time:''} · ${E(o.venue)} · ${E(o.stage)}${o.status&&o.status!=='Completed'?' · '+E(o.status):''}</div><h3>${E(o.focus)}</h3><span class="sub">Observer ${E(o.observer)} · ${o.type==='New teacher'?'New teacher guide':'Standard guide'}${o.example?' · example':''}</span></div><span class="pill ${overall(o)?rtone(overall(o)):'grey'}" title="Average ${avg(o).toFixed(1)}">${overall(o)?'Overall '+overall(o)+' · '+(o.type==='New teacher'?NLBL:RLBL)[overall(o)]:E(o.status||'Planned')}</span></div>
   <div class="chips">${FOCUS.filter(f=>o.r[f[0]]).map(f=>`<span class="chip static">${E(f[1].split(' ')[0])} <b>${o.r[f[0]]}</b></span>`).join('')}</div>
   ${o.strengths?`<p style="margin-top:8px"><b>Strengths:</b> ${E(o.strengths)}</p>`:''}${o.dev?`<p><b>Development:</b> ${E(o.dev)}</p>`:''}${o.path?`<p><b>Pathway:</b> ${E(o.path)}</p>`:''}${o.next?`<p class="sub">${o.follow?'Follow-up':'Next observation due'} ${fd(o.next)}</p>`:''}
   <div class="hrow" style="margin-top:8px"><button class="btn sm ghost" data-a="f3EditObs" data-id="${o.id}">Edit</button><button class="btn sm ghost" data-a="f3DelObs" data-id="${o.id}">Delete</button></div></div>`).join('')}`;
}
const bar3=v=>`<span class="fbar ${rtone(v)==='red'?'red':rtone(v)==='amber'?'amber':''}"><i style="width:${v/4*100}%"></i></span>`;
window.__f3form=()=>{if(G.form){readForm();render()}};
function obsForm(){
  const o=G.form,nw=o.type==='New teacher',Gd=nw?GUIDE.new:GUIDE.std,list=FOCUS.filter(f=>Gd[f[0]]||!GUIDE.std.safety);
  const opt=(arr,cur)=>arr.map(x=>`<option ${x===cur?'selected':''}>${E(x)}</option>`).join('');
  return {eb:'Staff profile',h:'Observation feedback form',sub:'The PaddlePod form, in one place. Saving adds it to the teacher profile, the matrix check and the themes.',body:`
  <div class="hrow"><button class="btn sm ghost" data-a="f3FormX">${ico('back',16)} Back</button></div>
  <div class="card"><div class="form"><div class="two"><label class="f">Teacher<select id="f3t">${opt(F.ppl.map(p=>p.n),o.teacher)}</select></label><label class="f">Observer<select id="f3ob">${opt(OBSERVERS,o.observer)}</select></label></div>
  <div class="two"><label class="f">Observation type<select id="f3ty">${opt(['Standard','New teacher'],o.type)}</select></label><label class="f">Status<select id="f3ss">${opt(OSTAT,o.status||'Completed')}</select></label></div>
  <div class="two"><label class="f">Lesson date<input type="date" id="f3d" value="${o.date}"></label><label class="f">Lesson time<input type="time" id="f3tm" value="${o.time||''}"></label></div>
  <div class="two"><label class="f">Venue<select id="f3v">${opt(VEN,o.venue)}</select></label><label class="f">Stage or class<select id="f3s">${STG.map(s=>`<option value="${E(s[0])}" ${s[0]===o.stage?'selected':''}>${E(s[0])}</option>`).join('')}</select></label></div>
  <label class="f">Main focus<select id="f3f">${opt(FOCUS.map(f=>f[1]),o.focus)}</select></label></div>
  <p class="note" style="margin-top:12px">${ico('info',16)} ${nw?'New teacher guide: 1 needs support, 2 developing, 3 working independently, 4 growing in confidence.':'Rating guide: 1 immediate support needed, 2 developing, 3 good standard, 4 strong practice. Overall rating follows the tracker: a safety score of 1 makes the overall 1, otherwise it is the rounded average.'} Tap a score to see what it means.</p></div>
  ${list.map(([k,n])=>`<div class="card"><h3>${E(nw?(NEWN[k]||n):n)}</h3><div class="f3r">${[1,2,3,4].map(i=>`<button class="v${i} ${+o.r[k]===i?'on':''}" data-a="f3Rate" data-k="${k}" data-v="${i}">${i}</button>`).join('')}</div><div class="sub" style="margin:8px 0">${+o.r[k]&&Gd[k]?E(Gd[k][o.r[k]-1]):'Tap a score to see what it means.'}</div>
   <div class="form"><div class="two"><label class="f">What I saw<textarea data-saw="${k}" rows="2">${E(o.saw[k]||'')}</textarea></label><label class="f">Agreed action or support<textarea data-act="${k}" rows="2">${E((o.act||{})[k]||'')}</textarea></label></div></div></div>`).join('')}
  <div class="card"><div class="form"><label class="f">Strengths seen<textarea id="f3st" rows="2">${E(o.strengths)}</textarea></label><label class="f">Development highlighted<textarea id="f3dv" rows="2">${E(o.dev)}</textarea></label>
  <div class="two"><label class="f">Follow-up needed?<select id="f3fu"><option value="0" ${!o.follow?'selected':''}>No</option><option value="1" ${o.follow?'selected':''}>Yes</option></select></label><label class="f">Next steps or follow-up date<input type="date" id="f3nx" value="${o.next||''}"><span class="sub">Leave blank to use the tracker rule: overall 1 in 2 weeks, 2 in 6 weeks, 3 or 4 in 6 months.</span></label></div>${nw?`<label class="f">New teacher pathway<select id="f3pw">${opt(PATH,o.path||PATH[0])}</select></label>`:''}</div>
  <div class="hrow" style="margin-top:14px"><button class="btn navy" data-a="f3SaveObs">Save observation</button><button class="btn ghost" data-a="f3FormX">Cancel</button></div></div>`};
}
function readForm(){const o=G.form,g=id=>{const e=document.getElementById(id);return e?e.value:null};if(g('f3t')===null)return;o.teacher=g('f3t');o.observer=g('f3ob');o.type=g('f3ty');o.date=g('f3d');o.venue=g('f3v');o.stage=g('f3s');o.focus=g('f3f');o.strengths=g('f3st');o.dev=g('f3dv');o.follow=g('f3fu')==='1';o.next=g('f3nx');o.time=g('f3tm')||'';o.status=g('f3ss')||'Completed';if(g('f3pw')!==null)o.path=g('f3pw');document.querySelectorAll('[data-saw]').forEach(e=>o.saw[e.dataset.saw]=e.value);document.querySelectorAll('[data-act]').forEach(e=>(o.act=o.act||{})[e.dataset.act]=e.value)}

/* Teacher matrix */
const LV=['Not started','Shadowed','Taught with support','Signed off to teach alone'];
function pMtx(p){
  const m=G.mx[p.n]||{};
  const n=STG.filter(s=>(m[s[0]]||{}).lv===3).length;
  return `<div class="card"><div class="ch"><div><h3>Teacher matrix</h3><span class="sub">Tap a stage to move it on: shadowed, taught with support, then signed off to teach alone. The office and coordinators use this when arranging cover.</span></div><span class="pill green">${n} signed off</span></div>
  ${['B&T','PS','J','J+','SEND'].map(g=>`<h4 style="margin:12px 0 6px">${GRP[g]}</h4><div class="mxg">${STG.filter(s=>s[2]===g).map(s=>{const c=m[s[0]]||{lv:0};return `<button class="mx l${c.lv}" data-a="f3Mx" data-n="${E(p.n)}" data-s="${E(s[0])}"><b>${E(s[1])}</b><span>${LV[c.lv]}</span>${c.d&&c.lv?`<small>${fd(c.d)}</small>`:''}</button>`}).join('')}</div>`).join('')}
  <p class="note" style="margin-top:14px">${ico('info',16)} Stages 8 to 10, SwimFit and SEND are the ones to check first when planning cover.</p></div>`;
}

/* Coordinator log */
function pLog(p){
  const l=G.log.filter(x=>x.teacher===p.n).sort((a,b)=>b.date.localeCompare(a.date)),f=G.lf;
  return `<div class="card"><div class="ch"><div><h3>Coordinator log</h3><span class="sub">Record concerns and support, and also praise and good practice. The next coordinator in can follow it up.</span></div><button class="btn sm navy" data-a="f3NewLog" data-n="${E(p.n)}">${ico('plus',16)} Add entry</button></div>
  ${f&&f.teacher===p.n?`<div class="card" style="border:2px solid var(--yellow)"><div class="form"><div class="two"><label class="f">Date<input type="date" id="l3d" value="${f.date}"></label><label class="f">Venue<select id="l3v">${VEN.map(v=>`<option ${v===f.venue?'selected':''}>${v}</option>`).join('')}</select></label></div>
   <div class="two"><label class="f">Recorded by<select id="l3r"><option>Coordinator</option><option>Pool lead</option><option>Manager</option></select></label><label class="f">Area<select id="l3a">${AREAS.map(a=>`<option value="${a[0]}">${a[0]}</option>`).join('')}</select></label></div><div class="two"><label class="f">Name<select id="l3c">${OBSERVERS.map(v=>`<option>${v}</option>`).join('')}</select></label><label class="f">Type<select id="l3k"><option value="concern">Concern or support needed</option><option value="positive">Positive feedback or recognition</option></select></label></div>
   <label class="f">What was observed or raised<textarea id="l3n" rows="2"></textarea></label><label class="f">Feedback or support given to the teacher<textarea id="l3s" rows="2"></textarea></label>
   <div class="two"><label class="f">Follow-up action needed<input type="text" id="l3f"></label><label class="f">Follow-up due<input type="date" id="l3u"></label></div></div><div class="hrow" style="margin-top:12px"><button class="btn navy" data-a="f3SaveLog">Save entry</button><button class="btn ghost" data-a="f3LogX">Cancel</button></div></div>`:''}
  ${l.length?l.map(x=>`<div class="card"><div class="ch"><div><div class="eb">${fd(x.date)} · ${E(x.venue)} · ${E(x.coordinator)}${x.role&&x.role!=='Coordinator'?' ('+E(x.role)+')':''}${x.areaLabel?' · '+E(x.areaLabel):''}${x.example?' · example':''}</div><h3 style="font-size:17px">${E(x.note)}</h3></div><span class="pill ${x.kind==='positive'?'green':x.status==='resolved'?'grey':'amber'}">${x.kind==='positive'?'Positive':x.status==='resolved'?'Resolved':'Ongoing'}</span></div>
   ${x.support?`<p class="sub"><b>Support given:</b> ${E(x.support)}</p>`:''}${x.follow?`<p class="sub"><b>Follow-up:</b> ${E(x.follow)}${x.due?', due '+fd(x.due):''}${x.status!=='resolved'&&x.due&&x.due<TODAY?' <span class="pill red">Overdue</span>':''}</p>`:''}${x.outcome?`<p class="sub"><b>Outcome</b>${x.doneBy?' ('+E(x.doneBy)+')':''}: ${E(x.outcome)}</p>`:''}${x.response?`<p class="sub"><b>Teacher response:</b> ${E(x.response)}</p>`:''}
   ${x.status!=='resolved'&&x.follow?`<div class="hrow" style="margin-top:8px;flex-wrap:nowrap"><input type="text" id="oc${x.id}" placeholder="What happened, and who followed it up?" style="flex:1"><button class="btn sm navy" data-a="f3Resolve" data-id="${x.id}">Mark resolved</button></div>`:''}</div>`).join(''):'<div class="empty">Nothing recorded for this teacher yet.</div>'}</div>`;
}

/* Training, development needs and goals */
function pTrn(p){
  const t=G.trn[p.n]=G.trn[p.n]||{cpd:[],goals:[],reviews:[]};
  const low=FOCUS.map(f=>{const v=tObs(p.n).map(o=>+o.r[f[0]]).filter(Boolean);return [f[1],v.length?v.reduce((a,b)=>a+b,0)/v.length:null]}).filter(x=>x[1]!=null&&x[1]<2.5);
  const ind=(G.ind=G.ind||{})[p.n]=G.ind[p.n]||{};const done=INDUCT.filter(x=>ind[x]).length;
  const L=G.log.filter(l=>l.teacher===p.n),late=L.filter(l=>/Punctuality/i.test(l.areaLabel||'')||/\blate\b/i.test(l.note||'')),pos=L.filter(l=>l.kind==='positive');
  return `<div class="grid g2">
  <div class="card"><div class="ch"><div><h3>Induction and shadowing</h3><span class="sub">${done} of ${INDUCT.length} done. Stage-by-stage shadowing is on the Teacher matrix tab.</span></div><span class="pill ${done===INDUCT.length?'green':'amber'}">${done===INDUCT.length?'Complete':'In progress'}</span></div>${INDUCT.map(x=>`<div class="row"><div class="grow"><b>${E(x)}</b>${ind[x]?`<div class="sub">Done ${fd(ind[x])}</div>`:''}</div><button class="btn sm ${ind[x]?'ghost':'navy'}" data-a="f3Ind" data-n="${E(p.n)}" data-i="${E(x)}">${ind[x]?'Undo':'Mark done'}</button></div>`).join('')}</div>
  <div class="card"><div class="ch"><h3>Attendance, punctuality and recognition</h3></div>
   <div class="kpis" style="grid-template-columns:repeat(4,minmax(0,1fr))"><div class="kpi"><span>Hours this week</span><b>${(()=>{try{const m=PPCLS.classesFor(0).filter(c=>c.teacher===p.n&&!c.cancelled).reduce((n,c)=>n+(c.dur||30),0);return (m/60).toFixed(1).replace(/\.0$/,'')}catch(e){return '–'}})()}</b></div><div class="kpi"><span>Late</span><b style="${late.length?'color:var(--amber)':''}">${late.length}</b></div><div class="kpi"><span>Praise</span><b style="color:var(--green)">${pos.length}</b></div><div class="kpi"><span>Follow-ups</span><b>${openActs(p.n).length}</b></div></div>
   ${late.slice(-3).reverse().map(l=>`<div class="row"><div class="grow"><b>${E(l.note)}</b><div class="sub">${fd(l.date)} · ${E(l.venue)} · ${E(l.coordinator)}</div></div></div>`).join('')}
   <p class="note" style="margin-top:10px">${ico('info',16)} Lateness comes from coordinator log entries marked Punctuality. Hours are the classes they teach on this week's rota. Absence and holiday are on the Holiday and absence tab.</p></div>
  <div class="card"><div class="ch"><h3>Identified development needs</h3></div>${low.length?low.map(x=>`<div class="row"><div class="grow"><b>${E(x[0])}</b><div class="sub">Average ${x[1].toFixed(1)} across observations</div></div><span class="pill amber">Support</span></div>`).join(''):'<div class="empty">None identified from observations.</div>'}<p class="note" style="margin-top:10px">${ico('info',16)} Pulled automatically from observation scores below 2.5.</p></div>
  <div class="card"><div class="ch"><h3>Training and CPD completed</h3></div>${t.cpd.map(c=>`<div class="row"><div class="grow"><b>${E(c.n)}</b><div class="sub">${fd(c.d)}</div></div></div>`).join('')||'<div class="empty">Nothing recorded yet.</div>'}<div class="hrow" style="margin-top:10px;flex-wrap:nowrap"><input type="text" id="t3c" placeholder="Course or CPD session" style="flex:1"><button class="btn sm navy" data-a="f3Cpd" data-n="${E(p.n)}">Add</button></div></div>
  <div class="card"><div class="ch"><h3>Development goals</h3></div>${t.goals.map((g,i)=>`<div class="row"><div class="grow"><b style="${g.done?'text-decoration:line-through;opacity:.6':''}">${E(g.n)}</b></div><button class="btn sm ghost" data-a="f3Goal" data-n="${E(p.n)}" data-i="${i}">${g.done?'Reopen':'Done'}</button></div>`).join('')||'<div class="empty">No goals yet.</div>'}<div class="hrow" style="margin-top:10px;flex-wrap:nowrap"><input type="text" id="t3g" placeholder="New goal" style="flex:1"><button class="btn sm navy" data-a="f3AddGoal" data-n="${E(p.n)}">Add</button></div></div>
  <div class="card"><div class="ch"><h3>Reviews and appraisals</h3></div>${t.reviews.map(r=>`<div class="row"><div class="grow"><b>${fd(r.d)}</b><div class="sub">${E(r.n)}</div></div></div>`).join('')||'<div class="empty">No reviews recorded.</div>'}<div class="hrow" style="margin-top:10px;flex-wrap:nowrap"><input type="text" id="t3r" placeholder="Review notes" style="flex:1"><button class="btn sm navy" data-a="f3Rev" data-n="${E(p.n)}">Add</button></div></div></div>`;
}

/* ---------- Observation tracker (matches the Observations Tracker workbook) ---------- */
const GRPS=[['B&T','B&T'],['PS','PS'],['J','J'],['J+','J+']];
function trow(n){const all=G.obs.filter(o=>o.teacher===n),c=all.filter(o=>done(o)&&overall(o));
 const last=c.map(o=>o.date).sort().pop()||'',due=all.map(o=>o.next||(overall(o)?nextDue(o):'')).filter(Boolean).sort().pop()||'';
 const days=last?Math.round((new Date(TODAY)-new Date(last))/864e5):'';
 const st=!last?'Not yet observed':due&&TODAY>due?'Overdue':due&&(new Date(due)-new Date(TODAY))/864e5<=28?'Due soon':'Up to date';
 const av=a=>a.length?Math.round(a.reduce((x,o)=>x+overall(o),0)/a.length*10)/10:'';
 const lastO=c.filter(o=>o.date===last).pop();
 return {n,tot:all.length,comp:c.length,last,due,days,st,avg:av(c),lr:lastO?overall(lastO):'',g:GRPS.map(g=>av(c.filter(o=>(o.stage||'').startsWith(g[0]+' ')||(o.stage||'').startsWith(g[0]+' -')))),note:openActs(n).length?openActs(n).length+' open follow-up'+(openActs(n).length>1?'s':''):''}}
A.obstrack=function(){
 const t=F.tab.otk||'ov',names=F.ppl.filter(p=>/teacher/i.test(p.role||'teacher')).map(p=>p.n);
 const rows=names.map(trow),cnt=k=>rows.filter(r=>r.st===k).length,stc={'Overdue':'red','Due soon':'amber','Up to date':'green','Not yet observed':'grey'};
 const sf=G.sel.otf||'all',vis=rows.filter(r=>sf==='all'||r.st===sf).sort((a,b)=>['Overdue','Due soon','Not yet observed','Up to date'].indexOf(a.st)-['Overdue','Due soon','Not yet observed','Up to date'].indexOf(b.st)||a.n.localeCompare(b.n));
 const num=v=>v===''?'<span class="sub">-</span>':`<b class="num" style="color:var(--${v<1.5?'red':v<2.5?'amber':v<3.5?'blue':'green'})">${v}</b>`;
 let body='';
 if(t==='ov')body=`<div class="kpis" style="grid-template-columns:repeat(4,minmax(0,1fr))">${['Overdue','Due soon','Up to date','Not yet observed'].map(k=>`<button class="kpi" data-a="f3OtF" data-v="${sf===k?'all':k}" style="text-align:left;cursor:pointer;${sf===k?'outline:2px solid var(--navy)':''}"><span>${k}</span><b style="color:var(--${stc[k]==='grey'?'muted':stc[k]})">${cnt(k)}</b></button>`).join('')}</div>
  <div class="card"><div class="ch"><div><h3>Teacher overview</h3><span class="sub">Observations, last seen and next due. Next due follows the tracker: overall 1 in 2 weeks, 2 in 6 weeks, 3 or 4 in 6 months. Due soon means within 28 days.</span></div><button class="btn sm navy" data-a="f3NewObs" data-n="">${ico('plus',16)} New observation</button></div>
  <div class="tbl"><table class="rt otk"><thead><tr><th>Teacher</th><th>Total</th><th>Completed</th><th>Last observed</th><th>Next due</th><th>Days since</th><th>Status</th><th>Average</th><th>Last</th><th>B&amp;T</th><th>PS</th><th>J</th><th>J+</th><th>Support notes</th></tr></thead><tbody>
  ${vis.map(r=>`<tr><td><button class="lnk" data-a="f3Open" data-n="${E(r.n)}" data-t="tobs">${E(r.n)}</button></td><td>${r.tot}</td><td>${r.comp}</td><td>${r.last?fd(r.last):'-'}</td><td>${r.due?fd(r.due):'-'}</td><td>${r.days===''?'-':r.days}</td><td><span class="pill ${stc[r.st]}">${r.st}</span></td><td>${num(r.avg)}</td><td>${num(r.lr)}</td>${r.g.map(num).map(x=>`<td>${x}</td>`).join('')}<td class="sub">${E(r.note)}</td></tr>`).join('')}</tbody></table></div></div>`;
 if(t==='focus'){const fr=names.map(n=>{const c=G.obs.filter(o=>o.teacher===n&&done(o)&&overall(o));return {n,tot:c.length,f:FOCUS.map(f=>{const v=c.map(o=>+o.r[f[0]]).filter(Boolean);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10:''})}}).filter(r=>r.tot);
  body=`<div class="card"><div class="ch"><div><h3>Teacher focus overview</h3><span class="sub">Average score in each focus area. Red and amber show where support or CPD would help.</span></div></div>${fr.length?`<div class="tbl"><table class="rt otk"><thead><tr><th>Teacher</th><th>Obs</th>${FOCUS.map(f=>`<th title="${E(f[1])}">${E(FSHORT[f[0]])}</th>`).join('')}</tr></thead><tbody>${fr.map(r=>`<tr><td><button class="lnk" data-a="f3Open" data-n="${E(r.n)}" data-t="tobs">${E(r.n)}</button></td><td>${r.tot}</td>${r.f.map(v=>`<td>${num(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<div class="empty">No completed observations yet.</div>'}</div>`}
 if(t==='obs'){const M=[];for(let i=0;i<12;i++){const d=new Date(2026,6+i,1);M.push([d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),d.toLocaleDateString('en-GB',{month:'short',year:'2-digit'})])}
  const obsv=[...new Set(OBSERVERS.concat(G.obs.map(o=>o.observer)))];
  body=`<div class="card"><div class="ch"><div><h3>Observer dashboard</h3><span class="sub">Observations each observer has completed, by month, July 2026 to June 2027.</span></div></div><div class="tbl"><table class="rt otk"><thead><tr><th>Observer</th>${M.map(m=>`<th>${m[1]}</th>`).join('')}<th>Total</th></tr></thead><tbody>${obsv.map(ob=>{const c=M.map(m=>G.obs.filter(o=>o.observer===ob&&done(o)&&(o.date||'').startsWith(m[0])).length);return `<tr><td><b>${E(ob)}</b></td>${c.map(x=>`<td>${x||'<span class="sub">0</span>'}</td>`).join('')}<td><b>${c.reduce((a,b)=>a+b,0)}</b></td></tr>`}).join('')}</tbody></table></div></div>`}
 if(t==='log'){const L=G.obs.slice().sort((a,b)=>b.date.localeCompare(a.date));
  body=`<div class="card"><div class="ch"><div><h3>Master observation log</h3><span class="sub">Every observation, planned or done. Enter it once on the form and every view above updates.</span></div><button class="btn sm navy" data-a="f3NewObs" data-n="">${ico('plus',16)} New observation</button></div>${L.length?`<div class="tbl"><table class="rt otk"><thead><tr><th>Date</th><th>Teacher</th><th>Observer</th><th>Time</th><th>Venue</th><th>Stage</th><th>Main focus</th>${FOCUS.map(f=>`<th title="${E(f[1])}">${E(FSHORT[f[0]])}</th>`).join('')}<th>Overall</th><th>Status</th><th>Follow-up</th><th>Next review</th></tr></thead><tbody>${L.map(o=>`<tr><td>${fd(o.date)}</td><td><button class="lnk" data-a="f3Open" data-n="${E(o.teacher)}" data-t="tobs">${E(o.teacher)}</button></td><td>${E(o.observer)}</td><td>${E(o.time||'')}</td><td>${E(o.venue)}</td><td>${E(o.stage)}</td><td>${E(o.focus)}</td>${FOCUS.map(f=>`<td>${o.r[f[0]]||''}</td>`).join('')}<td>${overall(o)?num(overall(o)):''}</td><td>${E(o.status||'Completed')}</td><td>${o.follow?'Yes':'No'}</td><td>${o.next?fd(o.next):overall(o)?fd(nextDue(o)):''}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No observations yet.</div>'}</div>`}
 return {eb:'Teachers',h:'Observation tracker',sub:'Paige\'s tracker, built in: teacher overview, focus averages, observer dashboard and the master log, all fed by the one observation form.',body:tabs('otk',[['ov','Teacher overview'],['focus','Focus areas'],['obs','Observer dashboard'],['log','Master log']],t)+`${(!G.obs.length||G.obs.length<4)&&!G.ex?`<div class="alert t-blue">${ico('info')}<div class="grow"><b>Only ${G.obs.length} observations so far.</b> Load example data to see how the tracker fills up.</div><button class="btn sm ghost" data-a="f3Ex">Load example data</button></div>`:''}`+body};
};

/* ---------- Themes and CPD ---------- */
A.themes=function(){
  const th=FOCUS.map(f=>{const low=[],hi=[];F.ppl.forEach(p=>{const v=tObs(p.n).map(o=>+o.r[f[0]]).filter(Boolean);if(!v.length)return;const a=v.reduce((x,y)=>x+y,0)/v.length;if(a<2.5)low.push(p.n);else if(a>=3.5)hi.push(p.n)});
    const lg=G.log.filter(l=>l.kind==='concern'&&(l.area===f[1]||(l.note||'').toLowerCase().includes(f[0]==='plan'?'plan':f[0]==='prof'?'late':'zzz'))).length;return {n:f[1],low,hi,lg}});
  const grp=th.filter(t=>t.low.length>=2),one=th.filter(t=>t.low.length===1),good=th.filter(t=>t.hi.length);
  return {eb:'Teachers',h:'Themes and CPD',sub:'Common themes from observations and coordinator feedback, so you can plan a CPD session or one-to-one support.',body:`
  ${!G.obs.length||(G.obs.length<4&&!G.ex)?`<div class="alert t-blue">${ico('info')}<div class="grow"><b>Only ${G.obs.length} observations so far.</b> Themes appear as more are recorded. You can load example data to see how it looks.</div><button class="btn sm navy" data-a="f3Ex">Load example data</button></div>`:''}
  <div class="grid g2"><div class="card"><div class="ch"><div><h3>Group CPD ideas</h3><span class="sub">Two or more teachers need help with the same thing.</span></div></div>
  ${grp.length?grp.map(t=>`<div class="row"><div class="grow"><b>${E(t.n)}</b><div class="sub">${t.low.length} teachers: ${E(t.low.slice(0,6).join(', '))}${t.low.length>6?'…':''}</div></div><button class="btn sm navy" data-a="f3Cpd2" data-t="${E(t.n)}" data-c="${t.low.length}">Plan CPD</button></div>`).join(''):'<div class="empty">No shared themes yet.</div>'}</div>
  <div class="card"><div class="ch"><div><h3>One-to-one support</h3><span class="sub">Only one teacher needs help. Check at their next observation.</span></div></div>
  ${one.length?one.map(t=>`<div class="row"><div class="grow"><b>${E(t.low[0])}</b><div class="sub">${E(t.n)}</div></div><button class="btn sm ghost" data-a="f3Sup" data-n="${E(t.low[0])}" data-t="${E(t.n)}">Arrange</button></div>`).join(''):'<div class="empty">Nothing right now.</div>'}</div></div>
  <div class="card"><div class="ch"><div><h3>Good practice to share</h3><span class="sub">Teachers who score 3.5 or more on average. Ask them to mentor or share.</span></div></div>
  ${good.length?good.map(t=>`<div class="row"><div class="grow"><b>${E(t.n)}</b><div class="sub">${E(t.hi.join(', '))}</div></div><span class="pill green">${t.hi.length}</span></div>`).join(''):'<div class="empty">Nothing yet.</div>'}</div>
  <div class="card"><div class="ch"><h3>Open follow-ups</h3><span class="pill ${openActs().length?'amber':'green'}">${openActs().length}</span></div>${openActs().length?followRows(openActs(),1):'<div class="empty">Everything has been followed up.</div>'}</div>`};
};

/* ---------- Schemes of work, lesson plans and resources ---------- */
const WEEKS=['Week 1','Week 2','Week 3','Week 4','Week 5','Week 6'];
const planFor=k=>{const s=STG.find(x=>x[0]===k)||STG[0];const o=G.sow[k]||{};return Object.assign({v:1,upd:'2026-09-02',by:'Zoe',focus:o.focus||'Weekly focus: '+s[1],acts:['Warm up and settle','Main teaching block (skill of the week)','Contrast activity','Game and cool down'],res:[]},o)};
const safetyPlan=()=>({v:1,upd:'2026-11-02',by:'Zoe',focus:'Safety week: water safety and floating',acts:['Warm up and safety talk','Float, roll and kick back to the wall','Reach and throw rescue demonstration','Clothes on swim (where agreed) and game'],res:['Safety week pack']});
const planNow=k=>G.safety?safetyPlan():planFor(k);
const PLANS=()=>window.PPT?PPT.classesFor(0).filter(c=>c.d===PPT.TT.d):[];
const RES=[['Teaching standards and poolside manner','Standards'],['Assessment criteria: Stages 1 to 10','Assessment'],['Baby and Toddler skills guide','Assessment'],['Safety week pack','Plans'],['Poolside lesson plan template','Template'],['SEND sessions guide','Guide'],['Swim England lesson plan library','Link']];
A.sow=function(){
  const t=F.tab.sow||'rota';
  let body='';
  if(t==='rota'){
    const dd=window.PPT?PPT.TT.d:2;const L=window.PPT?PPT.classesFor(0).filter(c=>c.d===dd).sort((a,b)=>a.t-b.t).slice(0,18):[];
    body=`<div class="card"><div class="ch"><div><h3>What teachers see on the rota</h3><span class="sub">Each class on the rota shows the current plan. Update a plan and every class shows the latest version straight away.</span></div><label class="tgl"><input type="checkbox" data-a="f3Safety" ${G.safety?'checked':''}><span></span></label></div>
    <div class="note">${ico('info',16)} Safety week is <b>${G.safety?'on':'off'}</b>. ${G.safety?'Every class shows the safety week plan.':'Classes show their normal weekly plan.'}</div>
    <div class="tbl" style="margin-top:12px"><table class="rt"><thead><tr><th>Time</th><th>Venue</th><th>Class</th><th>Teacher</th><th>Plan on the rota</th></tr></thead><tbody>${L.map(c=>{const s=STG.find(x=>(window.PPT&&c.st&&(PPT.TT&&0))||false)||null;const key=stageKey(c);const p=planNow(key);return `<tr><td>${PPT.hm(c.t)}</td><td>${E(c.v)}</td><td>${E(stageLabel(c))}</td><td>${E(c.teacher)}</td><td><button class="btn link" data-a="f3Plan" data-k="${E(key)}">${E(p.focus)}</button> <span class="pill ${G.safety?'amber':'blue'}">v${p.v}</span></td></tr>`}).join('')||'<tr><td colspan="5">Open the timetable to load classes.</td></tr>'}</tbody></table></div></div>`;
  }else if(t==='plans'){
    body=`<div class="card"><div class="ch"><div><h3>Schemes of work</h3><span class="sub">One weekly plan per stage. Edit a plan and the rota updates.</span></div></div>${STG.map(s=>{const p=planFor(s[0]);return `<button class="row rowb" data-a="f3Plan" data-k="${E(s[0])}"><div class="grow"><b>${E(s[1])}</b><div class="sub">${E(p.focus)} · updated ${fd(p.upd)} by ${E(p.by)}</div></div><span class="pill blue">v${p.v}</span>${ico('arrow',18)}</button>`}).join('')}</div>
    ${G.sowLog.length?`<div class="card"><div class="ch"><h3>Plan changes</h3></div>${G.sowLog.slice(0,8).map(l=>`<div class="row"><div class="grow">${E(l)}</div></div>`).join('')}</div>`:''}`;
  }else{
    body=`<div class="card"><div class="ch"><div><h3>Teaching resources</h3><span class="sub">Everything teachers used to look for in Google Classroom. These are placeholders until the real files are uploaded.</span></div><label class="btn sm navy" for="f3up">${ico('plus',16)} Upload</label><input type="file" id="f3up" hidden></div>${RES.map(r=>`<div class="row"><div class="av">${ico('doc',17)}</div><div class="grow"><b>${E(r[0])}</b><div class="sub">${E(r[1])}</div></div><button class="btn sm ghost" data-a="toast" data-m="This will open the file once it is uploaded.">Open</button></div>`).join('')}</div>`;
  }
  return {eb:'Teachers',h:'Lesson plans and resources',sub:'Schemes of work, weekly plans, assessment criteria and teaching resources in one place, linked to the rota.',body:tabs('sow',[['rota','On the rota'],['plans','Schemes of work'],['res','Resources']],t)+body};
};
const stageLabel=c=>{const x=window.PPT&&PPT.TT?null:null;return (c.stName||ST_NAME(c))};
const ST_NAME=c=>({b1:'Baby 0 to 9 months',b2:'Baby 9 to 18 months',t1:'Toddler 18 to 30 months',t2:'Toddler 30 to 36 months',nr:'Pre-school Red',no:'Pre-school Orange',ny:'Pre-school Yellow',ng:'Pre-school Green',nb:'Pre-school Blue',s1:'Stage 1',s2:'Stage 2',s3:'Stage 3',s4:'Stage 4',s5:'Stage 5',s6:'Stage 6',s7:'Stage 7',s8:'Stage 8',s9:'Pre-Comp Stage 9',s10:'Pre-Comp Stage 10',pc:'Pre-Comp',sf:'Junior SwimFit',pv:'Private'}[c.st]||c.st);
const stageKey=c=>({b1:'B&T - 0-9',b2:'B&T - 9-18',t1:'B&T - 18-30',t2:'B&T - 30-36',nr:'PS - Red',no:'PS - Orange',ny:'PS - Yellow',ng:'PS - Green',nb:'PS - Blue',s1:'J - Stage 1',s2:'J - Stage 2',s3:'J - Stage 3',s4:'J - Stage 4',s5:'J - Stage 5',s6:'J - Stage 6',s7:'J+ - Stage 7',s8:'J+ - Stage 8',s9:'J+ - Pre-Comp 9',s10:'J+ - Pre-Comp 10',pc:'J+ - Pre-Comp 9',sf:'J+ - SwimFit',pv:'J - Stage 1'}[c.st]||'J - Stage 1');
/* teacher: today's plans */
const _tplans=T.plans;
T.plans=function(){const v=_tplans();const mine=PLANS().filter(c=>c.teacher===ME()).slice(0,4);const list=(mine.length?mine:PLANS().slice(0,3));
  v.body+=`<div class="card"><div class="ch"><div><h3>Schemes of work for my classes today</h3><span class="sub">${G.safety?'Safety week plans are showing.':'The latest weekly plan for each class on the rota.'}</span></div></div>${list.map(c=>{const p=planNow(stageKey(c));return `<div class="row"><div class="grow"><b>${PPT.hm(c.t)} ${E(ST_NAME(c))}</b><div class="sub">${E(c.v)} · ${E(p.focus)}</div><ul style="margin:6px 0 0 18px;padding:0">${p.acts.map(a=>`<li class="sub">${E(a)}</li>`).join('')}</ul></div><span class="pill blue">v${p.v}</span></div>`}).join('')}</div>`;return v};
/* teacher profile: own observations and log */
const _tprof=T.profile;
T.profile=function(){const v=_tprof?_tprof():{eb:'My profile',h:'My profile',sub:'',body:''};const me=ME(),ob=tObs(me),lg=G.log.filter(l=>l.teacher===me);
  v.body+=`<div class="card"><div class="ch"><h3>My observations</h3></div>${ob.length?ob.map(o=>`<div class="row"><div class="grow"><b>${fd(o.date)} · ${E(o.stage)}</b><div class="sub">Observer ${E(o.observer)}${o.strengths?' · '+E(o.strengths):''}</div></div><span class="pill ${rtone(avg(o))}">${avg(o).toFixed(1)}</span></div>`).join(''):'<div class="empty">No observations recorded yet.</div>'}</div>
  <div class="card"><div class="ch"><div><h3>Feedback from coordinators</h3><span class="sub">You can add your own response to anything here.</span></div></div>${lg.length?lg.map(x=>`<div class="row"><div class="grow"><b>${E(x.note)}</b><div class="sub">${fd(x.date)} · ${E(x.coordinator)}${x.support?' · '+E(x.support):''}</div>${x.response?`<div class="sub"><b>My response:</b> ${E(x.response)}</div>`:`<div class="hrow" style="margin-top:6px;flex-wrap:nowrap"><input type="text" id="rs${x.id}" placeholder="Add my response" style="flex:1"><button class="btn sm navy" data-a="f3Respond" data-id="${x.id}">Send</button></div>`}</div><span class="pill ${x.kind==='positive'?'green':'amber'}">${x.kind==='positive'?'Positive':'Support'}</span></div>`).join(''):'<div class="empty">Nothing recorded.</div>'}</div>`;return v};

/* ---------- Retention ---------- */
const REASONS=['Moved up a stage','Needed a different day or time','Moved away','Cost','Lost interest','Changed activity','Other'];
function retention(){const rows=[];F.ppl.forEach(p=>{STG.forEach(s=>{const h=H(p.n+s[0]);if(h%5>1&&p.n.length%3!==0&&!(F.ppl.indexOf(p)<5))return;if(F.ppl.indexOf(p)>=5&&h%3)return;
  const tot=6+h%14,leave=Math.round(tot*((h%7)/30+(h%11===0?.3:.04))),mv=Math.round(tot*((h>>>3)%5)/16),stay=tot-leave-mv;const rs={};for(let i=0;i<leave+mv;i++){const r=REASONS[(h>>>(i+2))%REASONS.length];rs[r]=(rs[r]||0)+1}rows.push({t:p.n,s:s[0],sn:s[1],g:s[2],tot,stay,mv,leave,rs})})});return rows}
A.retention=function(){
  const R=retention(),sel=G.sel.rt||'',gf=G.sel.rg||'all';
  const view=R.filter(r=>(gf==='all'||r.g===gf));
  const per={};view.forEach(r=>{const o=per[r.t]=per[r.t]||{tot:0,stay:0,mv:0,leave:0,rs:{}};o.tot+=r.tot;o.stay+=r.stay;o.mv+=r.mv;o.leave+=r.leave;Object.entries(r.rs).forEach(([k,v])=>o.rs[k]=(o.rs[k]||0)+v)});
  const all=Object.values(per).reduce((a,o)=>({tot:a.tot+o.tot,leave:a.leave+o.leave}),{tot:0,leave:0}),avgL=all.tot?all.leave/all.tot:0;
  const top=o=>{const e=Object.entries(o.rs).sort((a,b)=>b[1]-a[1])[0];return e?e[0]:'-'};
  const names=Object.keys(per).sort((a,b)=>per[b].leave/per[b].tot-per[a].leave/per[a].tot);
  const flags=view.filter(r=>r.tot>=8&&r.leave/r.tot>avgL+.12).sort((a,b)=>b.leave/b.tot-a.leave/a.tot).slice(0,6);
  let body=`<div class="alert t-blue">${ico('info')}<div class="grow"><b>Sample figures.</b> These are example numbers so you can see how the page works. Once real bookings flow in, they come from who stayed, moved or left and the reason given.</div></div>
  <div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kpi"><span>Swimmers tracked</span><b>${all.tot}</b></div><div class="kpi"><span>Left</span><b>${Math.round(avgL*100)}%</b></div><div class="kpi"><span>Teachers shown</span><b>${names.length}</b></div></div>
  <div class="card"><div class="ch"><div><h3>Worth a look</h3><span class="sub">Classes where more swimmers leave than usual.</span></div></div>${flags.length?flags.map(r=>`<div class="row"><div class="grow"><b>${E(r.t)} · ${E(r.sn)}</b><div class="sub">${r.leave} of ${r.tot} left (${Math.round(r.leave/r.tot*100)}%). Main reason: ${E(Object.entries(r.rs).sort((a,b)=>b[1]-a[1])[0]?Object.entries(r.rs).sort((a,b)=>b[1]-a[1])[0][0]:'none given')}</div></div><button class="btn sm navy" data-a="f3Obs" data-n="${E(r.t)}" data-s="${E(r.sn)}">Plan an observation</button></div>`).join(''):'<div class="empty">Nothing stands out.</div>'}</div>
  <div class="card"><div class="ch"><div><h3>Stay, move or leave by teacher</h3><span class="sub">Click a teacher to see age group, stage and reasons.</span></div><label class="f" style="margin:0"><select data-a="f3Rg">${[['all','All age groups'],['B&T','Baby and Toddler'],['PS','Pre-school'],['J','Juniors'],['J+','Juniors plus']].map(g=>`<option value="${g[0]}" ${g[0]===gf?'selected':''}>${g[1]}</option>`).join('')}</select></label></div>
  <div class="tbl"><table class="rt"><thead><tr><th>Teacher</th><th>Swimmers</th><th>Stay</th><th>Move</th><th>Leave</th><th>Main reason</th></tr></thead><tbody>${names.map(n=>{const o=per[n];return `<tr data-a="f3Rt" data-n="${E(n)}" tabindex="0" style="cursor:pointer"><td><b>${E(n)}</b></td><td>${o.tot}</td><td>${Math.round(o.stay/o.tot*100)}%</td><td>${Math.round(o.mv/o.tot*100)}%</td><td><span class="pill ${o.leave/o.tot>avgL+.12?'red':'grey'}">${Math.round(o.leave/o.tot*100)}%</span></td><td>${E(top(o))}</td></tr>`}).join('')}</tbody></table></div></div>`;
  if(sel&&per[sel]){const rows=R.filter(r=>r.t===sel);body+=`<div class="card"><div class="ch"><h3>${E(sel)}</h3><button class="btn sm ghost" data-a="f3Rt" data-n="">Close</button></div><div class="tbl"><table class="rt"><thead><tr><th>Age group</th><th>Stage</th><th>Swimmers</th><th>Stay</th><th>Move</th><th>Leave</th><th>Reasons given</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${GRP[r.g]}</td><td>${E(r.sn)}</td><td>${r.tot}</td><td>${r.stay}</td><td>${r.mv}</td><td>${r.leave}</td><td>${E(Object.entries(r.rs).map(([k,v])=>k+' ('+v+')').join(', '))||'-'}</td></tr>`).join('')}</tbody></table></div></div>`}
  const lv=G.leavers||[];
  body=`<div class="card"><div class="ch"><div><h3>Reasons recorded by the office</h3><span class="sub">Asked every time a swimmer is removed from a class on the timetable.</span></div><span class="pill">${lv.length}</span></div>${lv.length?lv.slice(0,12).map(l=>`<div class="row"><div class="grow"><b>${E(l.n)} · ${E(l.reason)}</b><div class="sub">${E(l.cls)} · ${E(l.v||'')} · ${E(l.teacher||'')} · ${fd(l.date)}</div></div></div>`).join(''):'<div class="empty">None yet. When the office removes a swimmer from a class, the reason they give appears here.</div>'}</div>`+body;
  return {eb:'Reports',h:'Customer retention',sub:'How many swimmers stay, move or leave for each teacher, by age group and stage, with the reasons families gave.',body};
};

/* ---------- Waiting lists: moves, ready to move up, demand ---------- */
G.moves=G.moves.length?G.moves:[
 {id:'m1',sw:'Olivia Thompson',cur:'Juniors Stage 3 · Wed 16:30 · Killingworth',want:'A weekend class at Killingworth',stage:'J - Stage 3',day:'Sat',venue:'Killingworth',from:'3 Nov',st:'Waiting'},
 {id:'m2',sw:'Zara Khan',cur:'Juniors Stage 2 · Thu 17:30 · Killingworth',want:'Any day at Shiremoor',stage:'J - Stage 2',day:'Any',venue:'Shiremoor',from:'30 Oct',st:'Waiting'},
 {id:'m3',sw:'Leo Ford',cur:'Pre-school Green · Mon 09:30 · Shiremoor',want:'After school, Killingworth',stage:'PS - Green',day:'Tue',venue:'Killingworth',from:'28 Oct',st:'Waiting'}];
const mvMatch=m=>F.wl.find(c=>c.sp>0&&c.v===m.venue&&(c.cls.toLowerCase().replace(/nemo |juniors /g,'').includes(m.stage.split(' - ')[1].toLowerCase())||m.stage.includes('Stage')&&c.cls.includes(m.stage.split(' - ')[1])));
const readyList=()=>F.sw.filter(s=>s.stage&&((s.done>=s.total&&!F.moved[s.n])||G.passed[s.n])&&!F.moved[s.n]);
const nearList=()=>F.sw.filter(s=>s.stage&&s.total-s.done===1&&!G.passed[s.n]&&!F.moved[s.n]).slice(0,6);
const _wl=A.waitlist;
const WL_TABS=a=>[['lists','Waiting lists'],['moves','Move requests',G.moves.filter(m=>m.st==='Waiting').length],['ready','Ready to move up',readyList().length],['demand','Demand'],['changes','Class changes'],['catch','Catch-ups']];
A.waitlist=function(){
  const t=F.tab.wl;
  if(!['moves','ready','demand'].includes(t)){const v=_wl();v.body=v.body.replace(/<div class="utabs">[\s\S]*?<\/div>/,tabs('wl',WL_TABS(),t));return v}
  let body='';
  if(t==='moves'){
    body=`<div class="card"><div class="ch"><div><h3>Move requests from current swimmers</h3><span class="sub">Families who keep their space while they wait for a different day, time or venue. We flag it when a suitable space opens.</span></div><button class="btn sm navy" data-a="f3AddMove">${ico('plus',16)} Add request</button></div>
    ${G.moves.map(m=>{const c=m.st==='Waiting'?mvMatch(m):null;return `<div class="row"><div class="grow"><b>${E(m.sw)}</b> <span class="sub">since ${E(m.from)}</span><div class="sub">Now: ${E(m.cur)}</div><div class="sub">Wants: ${E(m.want)}</div>${c?`<div class="note" style="margin-top:6px">${ico('star',16)} Space free: ${E(c.cls)}, ${E(c.slot)}, ${E(c.v)}</div>`:''}</div>${m.st!=='Waiting'?`<span class="pill green">${E(m.st)}</span>`:c?`<button class="btn sm navy" data-a="f3OfferMove" data-id="${m.id}">Offer the move</button>`:`<span class="pill grey">No space yet</span>`}</div>`}).join('')}</div>`;
  }else if(t==='ready'){
    const L=readyList(),N=nearList();
    body=`<div class="card"><div class="ch"><div><h3>Passed their stage</h3><span class="sub">Teachers mark a swimmer as passed. They show here as ready to move up, with a space when one opens.</span></div></div>
    ${L.length?L.map(s=>{const nxt=nextStage(s.prog);const c=F.wl.find(c=>c.sp>0&&nxt&&c.cls.includes(nxt.replace('Stage ','Stage ')));return `<div class="row"><div class="av">${E(s.n[0])}</div><div class="grow"><b>${E(s.n)}</b><div class="sub">${E(s.prog)} → <b>${E(nxt||'next stage')}</b> · teacher ${E(s.tc)}</div>${c?`<div class="note" style="margin-top:6px">${ico('star',16)} Space free: ${E(c.cls)}, ${E(c.slot)}</div>`:''}</div><button class="btn sm navy" data-a="fbMv" data-n="${E(s.n)}" data-to="${E(nxt||'next stage')}">Move up</button></div>`}).join(''):'<div class="empty">No one is waiting to move up.</div>'}</div>
    <div class="card"><div class="ch"><div><h3>Nearly there</h3><span class="sub">One skill left. Teachers can mark these as passed.</span></div></div>${N.map(s=>`<div class="row"><div class="grow"><b>${E(s.n)}</b><div class="sub">${E(s.prog)} · ${s.done} of ${s.total} skills</div></div><button class="btn sm ghost" data-a="f3Pass" data-n="${E(s.n)}">Mark as passed</button></div>`).join('')||'<div class="empty">None.</div>'}</div>`;
  }else{
    const rows={};const add=(stage,day,venue,k)=>{const key=stage+'|'+day+'|'+venue;const o=rows[key]=rows[key]||{stage,day,venue,wait:0,move:0,up:0};o[k]++};
    F.wl.forEach(c=>c.q.forEach(()=>add(c.cls.replace('Nemo ',''),c.slot.split(' ')[0],c.v,'wait')));
    G.moves.filter(m=>m.st==='Waiting').forEach(m=>add(STG.find(s=>s[0]===m.stage)[1],m.day,m.venue,'move'));
    readyList().forEach(s=>add(nextStage(s.prog)||s.prog,'Any','Either','up'));
    const L=Object.values(rows).sort((a,b)=>b.wait+b.move+b.up-a.wait-a.move-a.up);
    body=`<div class="card"><div class="ch"><div><h3>How many are waiting</h3><span class="sub">By stage, day and venue. Use it to decide where to add a class or change the timetable.</span></div></div><div class="tbl"><table class="rt"><thead><tr><th>Stage</th><th>Day</th><th>Venue</th><th>Waiting list</th><th>Move requests</th><th>Ready to move up</th><th>Total</th></tr></thead><tbody>${L.map(r=>`<tr><td><b>${E(r.stage)}</b></td><td>${E(r.day)}</td><td>${E(r.venue)}</td><td>${r.wait}</td><td>${r.move}</td><td>${r.up}</td><td><span class="pill ${r.wait+r.move+r.up>=3?'amber':'grey'}">${r.wait+r.move+r.up}</span></td></tr>`).join('')}</tbody></table></div></div>`;
  }
  return {eb:'Bookings',h:'Waiting lists and requests',sub:'Offer free spaces, move current swimmers, see who is ready to move up, and see where demand is.',body:tabs('wl',WL_TABS(),t)+body};
};
const nextStage=sk=>{const nm=(sk||'').replace('Nemo ','');const m=nm.match(/Stage (\d+)/);if(m)return +m[1]<10?'Stage '+(+m[1]+1):'Pre-Comp';const o=['Red','Orange','Yellow','Green','Blue'];const c=o.find(x=>nm.includes(x));if(c)return c==='Blue'?'Stage 1':'Pre-school '+o[o.indexOf(c)+1];return null};

/* ---------- Baby and Toddler: age gap and class ages ---------- */
const BT=['b1','b2','t1','t2'];
const NEXT={b1:'b2',b2:'t1',t1:'t2',t2:'nr'};
const RNG={b1:[0,9],b2:[9,18],t1:[18,30],t2:[30,36],nr:[36,60]};
const SNM=k=>ST_NAME({st:k});
const mAt=(m,addM)=>m+addM;
function classAges(c){if(window.PPCLS)return PPCLS.classAges(c);const r=RNG[c.st],base=r[0]+H(c.id)%Math.max(1,(r[1]-r[0])-5);return c.sw.map((s,i)=>({n:s.n,m:Math.min(r[1]+1,base+H(c.id+s.n)%7+(i===0&&H(c.id)%4===0?4:0))}))}
const gapOf=a=>a.length?Math.max(...a.map(x=>x.m))-Math.min(...a.map(x=>x.m)):0;
const monthsTo=(TERM_MONTHS=2)=>TERM_MONTHS;
const BTC=()=>window.PPT?PPT.classesFor(0).filter(c=>BT.includes(c.st)&&!c.cancelled):[];
function check(c,age){const a=classAges(c),r=RNG[c.st],issues=[];const all=a.concat([{n:'New child',m:age}]);
  if(c.st==='t1'&&gapOf(all)>6)issues.push(`Age gap would be ${gapOf(all)} months, over the 6 month limit`);
  if(age<r[0]-0)issues.push(`${age} months is under this class's range (${r[0]} to ${r[1]} months)`);
  if(age>r[1]+1)issues.push(`${age} months is over this class's range (${r[0]} to ${r[1]} months)`);
  if(G.movingUp[c.id]){const nx=RNG[NEXT[c.st]];if(nx&&age+2<nx[0])issues.push(`This class is moving up. At next term the child would be ${age+2} months, still under the ${nx[0]} month start of ${SNM(NEXT[c.st])}`)}
  return issues}
A.classages=function(){
  const L=BTC().sort((a,b)=>a.d-b.d||a.t-b.t),tab=F.tab.ca||'ages';
  let body='';
  if(tab==='ages'){
    body=`<div class="alert t-blue">${ico('info')}<div class="grow"><b>Ages are sample figures</b> until real dates of birth come from the bookings. Ages shown are for the start of next term (${fd(TERM)}).</div></div>
    ${L.length?L.map(c=>{const a=classAges(c),g=gapOf(a),nx=a.map(x=>x.m+2),mu=G.movingUp[c.id],nr=RNG[NEXT[c.st]],ready=nr?nx.filter(m=>m>=nr[0]).length:0;
      return `<div class="card ${mu?'':''}"><div class="ch"><div><div class="eb">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][c.d]} ${PPT.hm(c.t)} · ${E(c.v)}</div><h3>${E(SNM(c.st))}</h3><span class="sub">${E(c.teacher)} · ${c.sw.length} of ${c.cap}</span></div><div class="hrow">${c.st==='t1'?`<span class="pill ${g>6?'red':'green'}">Gap ${g} months</span>`:''}<span class="pill ${ready===c.sw.length&&c.sw.length?'green':ready?'amber':'grey'}">${nr?ready+' of '+c.sw.length+' ready to move up':'Moves to Pre-school'}</span></div></div>
      <div class="chips">${a.map(x=>`<span class="chip static">${E(x.n.split(' ')[0])} <b>${x.m} → ${x.m+2}m</b></span>`).join('')||'<span class="sub">No swimmers yet</span>'}</div>
      <div class="hrow" style="margin-top:12px"><button class="btn sm ${mu?'ghost':'navy'}" data-a="f3Up" data-id="${c.id}">${mu?'Marked as moving up. Undo':'Mark as moving up'}</button>${mu?`<span class="sub">New bookings and moves that would still be too young are flagged.</span>`:''}</div></div>`}).join(''):'<div class="card"><div class="empty">Open the timetable once to load the classes.</div></div>'}`;
  }else{
    const sel=G.sel.cls||(L[0]&&L[0].id);const c=L.find(x=>x.id===sel)||L[0];
    body=`<div class="card"><div class="ch"><div><h3>Check a new booking or office move</h3><span class="sub">Flags it if it would take the age gap in a 18 to 30 month class over 6 months, or the child is too young or old for the class.</span></div></div>
    <div class="form"><div class="two"><label class="f">Class<select data-a="f3Cls">${L.map(x=>`<option value="${x.id}" ${x===c?'selected':''}>${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][x.d]} ${PPT.hm(x.t)} ${E(x.v)} · ${E(SNM(x.st))}</option>`).join('')}</select></label><label class="f">Child's age today (months)<input type="number" min="0" max="48" id="f3age" value="${G.sel.age||18}"></label></div><div><button class="btn navy" data-a="f3Check">Check</button></div></div>
    ${G.checks.slice(0,6).map(k=>`<div class="row"><div class="grow"><b>${E(k.cls)}</b> · ${k.age} months<div class="sub">${k.ok?'Fine to book.':E(k.issues.join('. '))}</div></div><span class="pill ${k.ok?'green':'red'}">${k.ok?'OK':'Check'}</span></div>`).join('')}</div>`;
  }
  return {eb:'Bookings',h:'Class ages',sub:'See how old the children in each Baby and Toddler class will be next term, and check bookings and moves against the age rules.',body:tabs('ca',[['ages','Class ages next term'],['chk','Check a booking']],tab)+body};
};

/* ---------- actions ---------- */
const chkAfter=(fn)=>(d,el,e)=>{fn(d,el,e);save()};
Object.assign(ACT,{
  f3Ex(){loadExamples();render();toast('Example data loaded. Remove it any time.')},
  f3ClearEx(){clearExamples();render();toast('Example data removed.')},
  f3Open(d){F.pp=d.n;F.tab.pp=d.t||'tobs';S.view='people';render();scrollTo({top:0})},
  f3NewObs(d){G.form=newObs(d.n);S.view='people';if(d.n){F.pp=d.n}render();scrollTo({top:0})},
  f3Obs(d){G.form=newObs(d.n);G.form.dev=d.s||'';S.view='people';F.pp=d.n;render();scrollTo({top:0})},
  f3EditObs(d){G.form=JSON.parse(JSON.stringify(G.obs.find(o=>o.id===d.id)));S.view='people';render();scrollTo({top:0})},
  f3DelObs(d){G.obs=G.obs.filter(o=>o.id!==d.id);save();render();toast('Observation deleted.')},
  f3FormX(){G.form=null;render()},
  f3Rate(d){readForm();G.form.r[d.k]=+d.v;render()},
  f3SaveObs(){readForm();const o=G.form;if(!Object.keys(o.r).length&&(o.status||'Completed')==='Completed'){toast('Give at least one score first.');return}if(!o.next&&Object.keys(o.r).length)o.next=nextDue(o);if(o.status==='Follow Up Needed')o.follow=true;const i=G.obs.findIndex(x=>x.id===o.id);if(i>=0)G.obs[i]=o;else G.obs.push(o);
    if(o.follow){G.log.push({id:uid(),teacher:o.teacher,date:o.date,venue:o.venue,coordinator:o.observer,kind:'concern',area:o.focus,note:'Observation follow-up: '+(o.dev||o.focus),support:'',follow:'Check at next observation',due:o.next,status:'open',doneBy:'',outcome:'',response:''})}
    logIt(ME(),'Staff','Added observation for '+o.teacher);G.form=null;F.pp=o.teacher;F.tab.pp='tobs';save();render();toast('Saved. The profile, matrix and themes are updated.')},
  f3Mx(d){const m=G.mx[d.n]=G.mx[d.n]||{};const c=m[d.s]||{lv:0};c.lv=(c.lv+1)%4;c.d=TODAY;m[d.s]=c;save();render();toast(LV[c.lv])},
  f3OtF(d){G.sel.otf=d.v;render()},
  f3Ind(d){const m=(G.ind=G.ind||{})[d.n]=G.ind[d.n]||{};if(m[d.i])delete m[d.i];else m[d.i]=TODAY;save();render();toast(m[d.i]?'Marked done':'Undone')},
  f3NewLog(d){G.lf={teacher:d.n,date:TODAY,venue:VEN[0]};render()},
  f3LogX(){G.lf=null;render()},
  f3SaveLog(){const g=id=>(document.getElementById(id)||{}).value||'';const n=g('l3n').trim();if(!n){toast('Say what was observed.');return}
    G.log.push({id:uid(),teacher:G.lf.teacher,date:g('l3d')||TODAY,venue:g('l3v'),coordinator:g('l3c'),role:g('l3r')||'Coordinator',areaLabel:g('l3a'),kind:g('l3k'),area:(AREAS.find(a=>a[0]===g('l3a'))||[])[1]||'',note:n,support:g('l3s'),follow:g('l3f'),due:g('l3u'),status:g('l3f')?'open':'resolved',doneBy:'',outcome:'',response:''});G.lf=null;logIt(ME(),'Staff','Added coordinator log entry');save();render();toast('Saved. It shows for the next coordinator in.')},
  f3Resolve(d){const x=G.log.find(l=>l.id===d.id);x.status='resolved';x.doneBy=ME();x.outcome=(document.getElementById('oc'+d.id)||{}).value||'Followed up';save();render();toast('Marked as resolved.')},
  f3Respond(d){const x=G.log.find(l=>l.id===d.id);x.response=(document.getElementById('rs'+d.id)||{}).value||'';save();render();toast('Response sent to the coordinator.')},
  f3Cpd(d){const t=G.trn[d.n]=G.trn[d.n]||{cpd:[],goals:[],reviews:[]},v=(document.getElementById('t3c')||{}).value;if(!v)return;t.cpd.push({n:v,d:TODAY});save();render()},
  f3AddGoal(d){const t=G.trn[d.n]=G.trn[d.n]||{cpd:[],goals:[],reviews:[]},v=(document.getElementById('t3g')||{}).value;if(!v)return;t.goals.push({n:v,done:false});save();render()},
  f3Goal(d){const g=G.trn[d.n].goals[+d.i];g.done=!g.done;save();render()},
  f3Rev(d){const t=G.trn[d.n]=G.trn[d.n]||{cpd:[],goals:[],reviews:[]},v=(document.getElementById('t3r')||{}).value;if(!v)return;t.reviews.push({n:v,d:TODAY});save();render()},
  f3Cpd2(d){addTask(`Plan a CPD session on "${d.t}" (${d.c} teachers need support)`,'Phil','High');toast('Added to Tasks.')},
  f3Sup(d){addTask(`One-to-one support for ${d.n}: ${d.t}. Check at their next observation.`,'Emma Clarke','Medium');toast('Added to Tasks.')},
  f3Safety(d,el){G.safety=el.checked;if(G.safety)G.sowLog.unshift(`${fd(TODAY)}: Safety week plans switched on for every class`);else G.sowLog.unshift(`${fd(TODAY)}: Safety week switched off. Normal plans are back`);save();render();toast(G.safety?'Safety week plans now show on every class.':'Normal weekly plans are back on the rota.')},
  f3Plan(d){const p=planFor(d.k),s=STG.find(x=>x[0]===d.k);modal(E(s?s[1]:d.k)+': weekly plan',`<div class="form"><label class="f">Focus<input type="text" id="p3f" value="${E(p.focus)}"></label><label class="f">Activities (one per line)<textarea id="p3a" rows="5">${E(p.acts.join('\n'))}</textarea></label></div><p class="note" style="margin-top:10px">${ico('info',16)} Version ${p.v}. Saving makes version ${p.v+1} and every class on the rota shows it.</p>`,`<button class="btn navy" data-a="f3PlanSave" data-k="${E(d.k)}">Save new version</button>`)},
  f3PlanSave(d){const p=planFor(d.k);G.sow[d.k]=Object.assign({},p,{focus:val('p3f'),acts:val('p3a').split('\n').filter(Boolean),v:p.v+1,upd:TODAY,by:ME()});G.sowLog.unshift(`${fd(TODAY)}: ${(STG.find(x=>x[0]===d.k)||[0,d.k])[1]} plan updated to v${p.v+1} by ${ME()}. The rota shows it now`);save();close();render();toast(`Saved as version ${p.v+1}. The rota shows it now.`)},
  f3Rg(d,el){G.sel.rg=el.value;render()},
  f3Rt(d){G.sel.rt=d.n;render()},
  f3Pass(d){G.passed[d.n]=true;save();render();toast(`${d.n} marked as passed. They show as ready to move up.`)},
  f3AddMove(){modal('Add a move request',`<div class="form"><label class="f">Swimmer<select id="mv3s">${F.sw.filter(s=>s.stage).slice(0,30).map(s=>`<option value="${E(s.n)}|${E(s.prog)}|${E(s.stage)}">${E(s.n)} · ${E(s.prog)}</option>`).join('')}</select></label><div class="two"><label class="f">They would like<select id="mv3d"><option>Any day</option><option>Mon</option><option>Tue</option><option>Wed</option><option>Thu</option><option>Fri</option><option>Sat</option><option>Sun</option></select></label><label class="f">At<select id="mv3v"><option>Killingworth</option><option>Shiremoor</option></select></label></div></div>`,`<button class="btn navy" data-a="f3MoveSave">Add to the list</button>`)},
  f3MoveSave(){const [n,prog]=val('mv3s').split('|');const sk=STG.find(s=>prog.includes(s[1].replace('Junior ','').replace('Pre-school ','')))||STG[11];G.moves.push({id:uid(),sw:n,cur:prog,want:val('mv3d')+' at '+val('mv3v'),stage:sk[0],day:val('mv3d'),venue:val('mv3v'),from:'Today',st:'Waiting'});save();close();render();toast('Added. They keep their current space.')},
  f3OfferMove(d){const m=G.moves.find(x=>x.id===d.id),c=mvMatch(m);if(c)c.sp--;m.st='Offered';logIt(ME(),'Booking',`Offered ${m.sw} a move: ${m.want}`);save();render();toast(`Move offered. We hold the space for ${F.set.hold} hours and ${m.sw} keeps their current space until they accept.`)},
  f3Up(d){G.movingUp[d.id]=!G.movingUp[d.id];save();render()},
  f3Cls(d,el){G.sel.cls=el.value;G.sel.age=+val('f3age')||18;render()},
  f3Check(){const c=BTC().find(x=>x.id===(G.sel.cls||(BTC()[0]||{}).id));if(!c)return;const age=+val('f3age')||0;G.sel.age=age;const is=check(c,age);G.checks.unshift({cls:`${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][c.d]} ${PPT.hm(c.t)} ${c.v} ${SNM(c.st)}`,age,ok:!is.length,issues:is});if(is.length)addTask(`Check booking: ${age} month old into ${SNM(c.st)} (${is[0]})`,'Becky Hall','High');save();render();toast(is.length?'Flagged for the office to check.':'Fine to book.')}
});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&['f3Rg','f3Cls'].includes(el.dataset.a))ACT[el.dataset.a](el.dataset,el)});

/* ---------- parent side: age gap check on class changes ---------- */
const _cm=ACT.changeGo;
if(_cm){ACT.changeGo=function(){const r=_cm.apply(this,arguments);try{const rq=S.changeReqs[0];if(rq&&/toddler|18/i.test(rq.to+rq.from)){addTask(`Check age gap for ${rq.sw}'s class change to ${rq.to} (18 to 30 month classes must stay within 6 months)`,'Becky Hall','High');save()}}catch(e){}return r}}


/* ---------- website bookings flow into the portal ---------- */
G.webSeen=G.webSeen||{};
const WK='pp.store.v3';
const webData=()=>{try{const x=JSON.parse(localStorage.getItem(WK));return x&&x.v===3?x:{bookings:[],waits:[],enquiries:[]}}catch(e){return{bookings:[],waits:[],enquiries:[]}}};
const DN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function syncWeb(){
  const W=webData();let changed=false;
  W.bookings.forEach(b=>{
    const c=b.kind==='lesson'&&window.PPT?PPT.findC(b.sessionId):null;
    if(c){const has=c.sw.some(x=>x.web===b.ref);
      if(b.status==='cancelled'&&has){c.sw=c.sw.filter(x=>x.web!==b.ref);changed=true}
      else if(b.status!=='cancelled'&&!has){b.swimmers.forEach(k=>c.sw.push({n:k.name,age:Math.floor((k.age||0)/12)>=2?Math.floor(k.age/12)+' years':(k.age||0)+' months',tag:'Web',att:null,web:b.ref}));changed=true}}
    if(!G.webSeen[b.id]&&b.status!=='cancelled'){G.webSeen[b.id]=1;changed=true;
      logIt('Website','Booking',`${b.parent&&b.parent.name||'A parent'} booked ${b.title} (${b.ref})`);
      if(b.status==='check')addTask(`Check website booking ${b.ref}: ${(b.flags[0]||{}).text||'needs a check'}`,'Becky Hall','High')}});
  W.waits.forEach(w=>{if(G.webSeen[w.id])return;G.webSeen[w.id]=1;changed=true;
    const who=(w.swimmers||[]).map(x=>x.name).join(', ')||'Family',par=(w.parent&&w.parent.name)||'Website';
    if(w.type==='move'){const b=W.bookings.find(x=>x.id===w.bookingId);G.moves.push({id:w.id,sw:b?b.swimmers.map(x=>x.name).join(', '):who,cur:b?`${b.title} · ${fd(b.date)} ${b.time} · ${b.venue}`:'',want:`${w.day==='any'?'Any day':w.day} at ${w.venue==='Any'?'either venue':w.venue}`,stage:(b&&b.stage)||'J - Stage 3',day:w.day==='weekend'?'Sat':w.day==='weekday'?'Mon':'Any',venue:w.venue==='Any'?'Killingworth':w.venue,from:'Website',st:'Waiting'})}
    else{const sn=w.sessionId&&window.PPT?PPT.findC(w.sessionId):null;const slot=sn?`${DN[sn.d]} ${PPT.hm(sn.t)}`:'';const cls=w.title||'Class';const v=sn?sn.v:(w.venue||'');
      let e=F.wl.find(x=>x.cls===cls&&x.slot===slot&&x.v===v);if(!e){e={cls,slot,v,sp:0,hide:false,q:[]};F.wl.push(e)}e.q.push([who,par,'Website'])}
    logIt('Website','Booking',`${par} joined a ${w.type==='move'?'move request':'waiting list'}`)});
  W.enquiries.forEach(q=>{if(G.webSeen[q.id])return;G.webSeen[q.id]=1;changed=true;S.enq.unshift({id:Date.now()+Math.floor(Math.random()*999),name:q.name||'Website visitor',subject:q.form||'Website form',src:'Website form',age:'Just now',hrs:0,body:Object.values(q.fields||{}).filter(Boolean).join(' · ')+(q.email?' ('+q.email+')':'')})});
  if(changed)save();return changed}
A.web=function(){
  syncWeb();const W=webData(),bs=W.bookings;
  const chk=bs.filter(b=>b.status==='check');
  return {eb:'Bookings',h:'Website bookings',sub:'Everything booked on the PaddlePod website. Lessons also appear on the class register and the timetable.',body:`
  ${!bs.length?`<div class="alert t-blue">${ico('info')}<div class="grow"><b>No website bookings yet.</b> Make one on the <a href="/book/" target="_blank"><b>website booking page</b></a> and it appears here straight away. Same browser only for now.</div></div>`:''}
  ${chk.length?`<div class="alert t-amber">${ico('alert')}<div class="grow"><b>${chk.length} booking${chk.length>1?'s need':' needs'} a check.</b> Age gap, or a child outside the class age range.</div></div>`:''}
  <div class="card"><div class="ch"><div><h3>Bookings</h3><span class="sub">${bs.filter(b=>b.status!=='cancelled').length} active</span></div><a class="btn sm ghost" href="/book/" target="_blank">Open the website booking page</a></div>
  ${bs.map(b=>`<div class="row"><div class="grow"><b>${E(b.title)}</b> <span class="sub">${E(b.ref)} · ${E(b.venue)} · ${fd(b.date)} ${E(b.time)}</span><div class="sub">${E((b.swimmers||[]).map(x=>x.name).join(', ')||'Family')} · ${E(b.parent&&b.parent.name||'')} ${E(b.parent&&b.parent.email||'')}</div>${(b.flags||[]).map(f=>`<div class="note" style="margin-top:6px">${ico('alert',16)} ${E(f.text)}</div>`).join('')}</div><span class="pill ${b.status==='cancelled'?'grey':b.status==='check'?'amber':'green'}">${b.status==='check'?'Needs a check':b.status==='cancelled'?'Cancelled':'Confirmed'}</span>${b.status==='check'?`<button class="btn sm navy" data-a="f3WebOk" data-id="${b.id}">Checked, fine</button>`:''}${b.status!=='cancelled'?`<button class="btn sm ghost" data-a="f3WebX" data-id="${b.id}">Cancel</button>`:''}</div>`).join('')||'<div class="empty">Nothing yet.</div>'}</div>
  ${W.waits.length?`<div class="card"><div class="ch"><h3>Waiting list and move requests from the website</h3></div>${W.waits.map(w=>`<div class="row"><div class="grow"><b>${E(w.title||'Request')}</b><div class="sub">${w.type==='move'?'Move request':'Waiting list'} · ${E((w.parent&&w.parent.name)||'')}</div></div></div>`).join('')}<p class="note" style="margin-top:10px">${ico('info',16)} These are also on the Waiting lists page.</p></div>`:''}`}};
const wsave=fn=>{const x=webData();fn(x);try{localStorage.setItem(WK,JSON.stringify(x))}catch(e){}};
Object.assign(ACT,{f3WebOk(d){wsave(x=>{const b=x.bookings.find(y=>y.id===d.id);if(b)b.status='confirmed'});render();toast('Marked as checked.')},
 f3WebX(d){wsave(x=>{const b=x.bookings.find(y=>y.id===d.id);if(b)b.status='cancelled'});syncWeb();render();toast('Cancelled. The place is free again on the timetable and the website.')}});
/* parent portal: show the website bookings */
const _pl=P.lessons;
P.lessons=function(){const v=_pl();syncWeb();const bs=webData().bookings.filter(b=>b.status!=='cancelled');
  v.body+=`<div class="card"><div class="ch"><div><h3>Booked on the website</h3><span class="sub">Bookings you made on this device through the PaddlePod website.</span></div><a class="btn sm navy" href="/book/">Book another</a></div>${bs.map(b=>`<div class="row"><div class="grow"><b>${E(b.title)}</b><div class="sub">${fd(b.date)} at ${E(b.time)} · ${E(b.venue)} · ${E((b.swimmers||[]).map(x=>x.name).join(', ')||'Family')}</div></div><span class="pill ${b.status==='check'?'amber':'green'}">${b.status==='check'?'Being checked':'Confirmed'}</span></div>`).join('')||'<div class="empty">Nothing booked on the website yet.</div>'}</div>`;return v};
const _rs=render;render=function(sc){try{syncWeb()}catch(e){}_rs(sc)};
window.addEventListener('storage',e=>{if(e.key===WK){syncWeb();render()}});

ACT.bookModal=function(){location.href='/book/'};
/* ---------- navigation ---------- */
const ins=(nv,after,item)=>{if(nv.some(n=>n[0]===item[0]))return;const i=nv.findIndex(n=>n[0]===after);nv.splice(i<0?nv.length:i+1,0,item)};
[NAV.super,NAV.admin].forEach(nv=>{
  ins(nv,'people',['obstrack','Observation tracker','chart']);ins(nv,'obstrack',['themes','Themes and CPD','chart']);ins(nv,'themes',['sow','Lesson plans','doc']);
  ins(nv,'cust',['web','Website bookings','cal',()=>webData().bookings.filter(b=>b.status==='check').length]);ins(nv,'waitlist',['classages','Class ages','cal']);ins(nv,'movers',['retention','Retention','users']);
});
SHORT.obstrack='Tracker';SHORT.web='Website';SHORT.themes='Themes';SHORT.sow='Plans';SHORT.classages='Ages';SHORT.retention='Retention';
const _r=render;render=function(sc){if(S.view==='people'&&G.form&&['admin','super','coord'].includes(S.role)){const v=obsForm();const keep=VIEWS[S.role].people;VIEWS[S.role].people=()=>v;try{_r(sc)}finally{VIEWS[S.role].people=keep}}else _r(sc)};
window.F3={G:()=>G,save,openActs,trow,AREAS,OBSERVERS,VEN,TODAY:()=>TODAY,uid,people:()=>F.ppl,fd,overall};
const h=window.__h0||'';if(h){const p=h.slice(1).split('-');if(VIEWS[p[0]]&&VIEWS[p[0]][p[1]]){S.role=p[0];S.view=p[1]}}
render();
})();

/* re-draw the observation form when its type changes (new teacher guide and pathway) */
document.addEventListener('change',e=>{if(e.target&&e.target.id==='f3ty'&&window.__f3form)window.__f3form()});
