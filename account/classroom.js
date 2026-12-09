/* PaddlePod Classroom: our own version of Google Classroom, built into the staff hub.
   Spaces (like Classroom classes) with a Stream, Classwork (materials, tasks, quizzes) grouped by topic,
   submissions with feedback, and a progress grid. Finished CPD work is added to the teacher's profile.
   Prototype: saved in this browser (localStorage 'pp.class.v1'). Files are links until storage is connected. */
(function(){
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY='pp.class.v1',TODAY='2026-11-04';
const F3=()=>window.F3;
const fd=d=>d?new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'';
const uid=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const ME_T='Jake Robson';
const teachers=()=>{const f=F3();const l=f?f.people().filter(p=>/teacher/i.test(p.role||'')).map(p=>p.n):[];return l.length?l:['Jake Robson','Hannah Reid','Owen Scott','Priya Nair','Ellie Marsh']};
const isMgr=()=>['super','admin','coord'].includes(S.role);
const me=()=>S.role==='teacher'?ME_T:ME();
const GD=()=>window.PP_GUIDE||{std:{},new:{}};
const FOC=[['safety','Safety and teacher position'],['plan','Planning and preparation'],['comms','Communication'],['prof','Professionalism'],['eng','Engagement and behaviour management'],['enth','Enthusiasm and tempo'],['inc','Progressive, inclusive and adapted'],['blabt','BLABT and knowledge delivery'],['aids','Use of aids'],['flow','Overall lesson flow']];
const guideText=k=>FOC.filter(f=>GD()[k][f[0]]).map(f=>`${f[1]}\n1: ${GD()[k][f[0]][0]}\n2: ${GD()[k][f[0]][1]}\n3: ${GD()[k][f[0]][2]}\n4: ${GD()[k][f[0]][3]}`).join('\n\n');

/* ---------- data ---------- */
function seed(){
 const sp=[['all','All teachers','Everyone who teaches at PaddlePod. Standards, schemes of work, safety week and CPD.','#00223a','all'],
  ['ind','New teacher induction','Your first weeks: briefings, shadowing and your first supported observation.','#309985',['Martha Holland','David Armstrong','Amy Brown']],
  ['bt','Baby and Toddler','Songs, holds and session plans for Nemo Babies and Toddlers.','#e8a300',['Hannah Reid','Priya Nair','Ellie Marsh','Owen Scott']],
  ['adv','Stages 8 to 10 and SwimFit','Stroke technique, sets and timing for our advanced swimmers.','#5b4fd0',['Jake Robson','Owen Scott','Zoë Kirkwood','Jack Kirkham']],
  ['send','SEND sessions','Adapting lessons and working with families of swimmers with additional needs.','#d1495b',['Amy Brown','Priya Nair','Laura Curley']]].map(x=>({id:x[0],name:x[1],desc:x[2],color:x[3],members:x[4]}));
 const it=[
  {space:'all',topic:'Teaching standards',type:'material',title:'Observation rating guide',body:'The 1 to 4 guide observers use, so feedback is fair and consistent.\n\n'+guideText('std'),links:[],created:'2026-09-01'},
  {space:'all',topic:'Teaching standards',type:'task',title:'Read the teaching standards and poolside manner guide',body:'Read the guide in Lesson plans and resources, then press Mark as done to confirm.',ack:true,links:[{t:'Teaching standards and poolside manner',u:'#admin-sow'}],due:'2026-11-13',cpd:true,created:'2026-10-20'},
  {space:'all',topic:'Safety week',type:'task',title:'Safety week pack: read and confirm',body:'Safety week plans replace the normal weekly plan on the rota. Read the pack before your first safety week class.',ack:true,links:[{t:'Safety week pack',u:'#admin-sow'}],due:'2026-11-09',cpd:true,created:'2026-10-28'},
  {space:'all',topic:'CPD',type:'quiz',title:'BLABT refresher',body:'Five quick questions. Pass mark 4 out of 5.',quiz:[
    {q:'What does BLABT stand for?',o:['Body, Legs, Arms, Breathing, Timing','Balance, Legs, Arms, Breath, Technique','Body, Lift, Arms, Breathing, Turns'],a:0},
    {q:'Which should you usually check first when a stroke looks wrong?',o:['Timing','Body position','Arms'],a:1},
    {q:'A swimmer lifts their head to breathe in front crawl. Which part of BLABT is that?',o:['Legs','Breathing','Timing'],a:1},
    {q:'In breaststroke, "pull, breathe, kick, glide" is mainly about…',o:['Timing','Legs','Body position'],a:0},
    {q:'On the observation form, BLABT sits under…',o:['Use of aids','BLABT and knowledge delivery','Communication'],a:1}],pass:4,due:'2026-11-20',cpd:true,created:'2026-10-30'},
  {space:'all',topic:'CPD',type:'task',title:'Reflection after your observation',body:'Write three or four lines: what went well, what you are working on, and what support would help. Your observer will reply.',due:'2026-11-27',cpd:true,created:'2026-11-01'},
  {space:'ind',topic:'Week 1',type:'task',title:'Welcome and safeguarding briefing',body:'Complete the briefing with your coordinator, then mark as done.',ack:true,due:'2026-11-06',cpd:true,created:'2026-11-01'},
  {space:'ind',topic:'Week 1',type:'material',title:'New teacher rating guide',body:'How your first observations are scored, and the pathway: Continue supported, Developing independence, Ready for standard observation.\n\n'+guideText('new'),links:[],created:'2026-11-01'},
  {space:'ind',topic:'Shadowing',type:'task',title:'Shadowing log: three shifts',body:'For each shadowed shift write the date, class and one thing you learned.',due:'2026-11-20',cpd:true,created:'2026-11-01'},
  {space:'ind',topic:'Shadowing',type:'quiz',title:'How observations work',body:'Three questions on the observation tracker rules.',quiz:[
    {q:'If Safety is scored 1, the overall rating is…',o:['1','The average of all scores','2'],a:0},
    {q:'After an overall 2, the next observation is due in…',o:['2 weeks','6 weeks','6 months'],a:1},
    {q:'On the new teacher guide, a 3 means…',o:['Developing','Working independently','Needs support'],a:1}],pass:3,due:'2026-11-27',cpd:true,created:'2026-11-02'},
  {space:'bt',topic:'Session plans',type:'material',title:'Baby and Toddler skills guide',body:'Holds, songs and progressions for each age group.',links:[{t:'Baby and Toddler skills guide',u:'#admin-sow'}],created:'2026-09-10'},
  {space:'bt',topic:'Session plans',type:'task',title:'Share your favourite new song or game',body:'Post a short description so others can try it this week.',due:'2026-11-18',created:'2026-11-02'},
  {space:'adv',topic:'Technique',type:'task',title:'Film a 30 second demo of your Stage 9 drill',body:'Add a link to the video (school Google Drive or similar until uploads are switched on).',due:'2026-11-25',cpd:true,created:'2026-11-03'},
  {space:'send',topic:'Adapting lessons',type:'material',title:'Planning a SEND session',body:'Before the session: speak to the family, plan quiet starts, use visual cues and keep groups small.',links:[],created:'2026-09-12'}
 ].map(x=>Object.assign({id:uid(),links:[],assigned:'members'},x));
 const work={};const T=teachers();
 it.forEach((x,i)=>{if(x.type==='material')return;const ws=work[x.id]={};const mem=membersOf(sp.find(s=>s.id===x.space),T);
  mem.forEach((n,j)=>{const h=(n.length*7+i*13+j)%10;if(n===ME_T)return;if(h<4)ws[n]={st:'done',at:'2026-10-3'+(j%2),score:x.quiz?x.pass+(h%2):null};else if(h<6&&!x.ack&&!x.quiz)ws[n]={st:'submitted',at:'2026-11-0'+(1+j%3),text:x.title.startsWith('Reflection')?'Good start to the lesson, I want to work on shorter instructions.':'Done, see the link.',link:''}})});
 const posts=[{id:uid(),space:'all',author:'Zoe Kirkwood',date:'2026-11-03',text:'Safety week starts Monday 9 November. The rota will show the safety week plan for every class. Please read the pack before then.',comments:[{author:'Owen Scott',date:'2026-11-03',text:'Thanks Zoe, will do.'}]},
  {id:uid(),space:'all',author:'Theresa',date:'2026-10-29',text:'Lovely observation scores this month. Lots of you are using BLABT really well. Quick refresher quiz is in Classwork.',comments:[]},
  {id:uid(),space:'ind',author:'Zoe Kirkwood',date:'2026-11-01',text:'Welcome to the team! Start with the Week 1 tasks. Ask in here if anything is unclear.',comments:[]}];
 return {spaces:sp,items:it,work,posts,sel:{space:null,tab:'stream',item:null}};
}
function membersOf(s,T){T=T||teachers();return !s?[]:s.members==='all'?T:s.members.filter(n=>T.includes(n)||true)}
let C;try{C=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}if(!C||!C.spaces)C=seed();C.sel={};
function sampleBoards(){const sw=(x,y,k,s)=>({t:'stamp',k,x,y,s:s||1});
 return [
 {id:uid(),space:'all',title:'Stage 3 front crawl: lane drill',template:'pool25',updated:'2026-11-02',pages:[{bg:'pool25',items:[
  sw(300,46,'teacher'),sw(330,270,'n1'),sw(330,390,'n2'),sw(330,510,'n3'),sw(470,270,'swimmer'),sw(470,390,'float'),sw(470,510,'noodle',.8),
  {t:'arrow',c:'#d92d20',w:6,x1:540,y1:270,x2:1380,y2:270},{t:'arrow',c:'#0a84ff',w:6,x1:1380,y1:390,x2:540,y2:390,dash:true},
  {t:'note',x:1110,y:600,w:300,h:170,bg:'#fff3a3',text:'Push and glide to the flags, then 6 kicks + 1 arm. Watch for head lifting (Breathing).'},
  {t:'text',x:100,y:842,s:26,c:'#00223a',text:'Warm up: 2 widths kick with float · Main: lane drill above · Game: sharks and minnows'}]},
  {bg:'pool25',items:[{t:'text',x:120,y:30,s:34,c:'#00223a',text:'Contrast: back crawl, star float rest every width'},sw(400,270,'swimmer'),{t:'arrow',c:'#1f9d7a',w:6,x1:480,y1:270,x2:1300,y2:270}]}]},
 {id:uid(),space:'bt',title:'Nemo Toddlers: session plan',template:'plan',updated:'2026-11-01',pages:[{bg:'plan',items:[
  {t:'note',x:90,y:260,w:240,h:170,bg:'#c9f2e3',text:'Hello song in a circle. Wet faces with a watering can.'},
  {t:'note',x:390,y:260,w:240,h:200,bg:'#cfe8ff',text:'Kicking on the back with a noodle under arms. Parent walks backwards.'},
  {t:'note',x:690,y:260,w:240,h:170,bg:'#fff3a3',text:'Jump from the side into parent\'s arms. Count 1, 2, 3!'},
  {t:'note',x:990,y:260,w:240,h:170,bg:'#ffd1dc',text:'Humpty Dumpty off the mat.'},
  {t:'note',x:1290,y:260,w:240,h:170,bg:'#ffe0b8',text:'Goodbye song, ring a bell.'},
  {t:'text',x:180,y:96,s:22,c:'#00223a',text:'Nemo Toddlers 18 to 30 months'}]}]},
 {id:uid(),space:'all',title:'Safety week stations',template:'pool15',updated:'2026-11-03',pages:[{bg:'pool15',items:[
  {t:'rect',c:'#d92d20',w:6,x1:220,y1:220,x2:640,y2:470},{t:'rect',c:'#1f9d7a',w:6,x1:900,y1:220,x2:1380,y2:470},{t:'rect',c:'#0a84ff',w:6,x1:560,y1:520,x2:1100,y2:720},
  {t:'text',x:240,y:236,s:28,c:'#d92d20',text:'1. Call, reach, throw'},{t:'text',x:920,y:236,s:28,c:'#1f9d7a',text:'2. Float and shout'},{t:'text',x:580,y:536,s:28,c:'#0a84ff',text:'3. Climb out safely'},
  sw(420,380,'ring'),sw(1140,380,'swimmer'),sw(830,650,'cone'),sw(110,560,'teacher')]}]}]}
if(!C.boards)C.boards=sampleBoards();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(C,(k,v)=>k[0]==='_'?undefined:v))}catch(e){toast&&toast('This browser is out of space for whiteboards. Delete an old board or download pictures.')}};save();
const space=id=>C.spaces.find(s=>s.id===id);
const assignees=x=>x.assigned&&x.assigned!=='members'?x.assigned:membersOf(space(x.space));
const W=(x,n)=>(C.work[x.id]||{})[n];
const stOf=(x,n)=>{const w=W(x,n);if(w&&w.st==='done')return 'done';if(w&&w.st==='submitted')return 'submitted';if(w&&w.st==='returned')return 'returned';return x.due&&x.due<TODAY?'late':'todo'};
const mySpaces=()=>isMgr()?C.spaces:C.spaces.filter(s=>membersOf(s).includes(me()));
const myTodo=()=>C.items.filter(x=>x.type!=='material'&&assignees(x).includes(me())&&!['done','submitted'].includes(stOf(x,me()))).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1);
const toReview=()=>C.items.filter(x=>x.type==='task'&&!x.ack).reduce((a,x)=>a+Object.values(C.work[x.id]||{}).filter(w=>w.st==='submitted').length,0);
const logCpd=(n,x,score)=>{const f=F3();if(!f||!x.cpd)return;const G=f.G();G.trn=G.trn||{};const t=G.trn[n]=G.trn[n]||{cpd:[],goals:[],reviews:[]};const label='Classroom: '+x.title+(score!=null?` (${score}/${x.quiz.length})`:'');if(!t.cpd.some(c=>c.n===label)){t.cpd.push({n:label,d:TODAY});f.save()}};
window.PPClass={toReview,myTodo:()=>{const keep=S.role;return myTodo()},data:()=>C};

/* ---------- pieces ---------- */
const TYPE={material:['Material','doc'],task:['Task','check'],quiz:['Quiz','star']};
const pillSt={done:['Done','green'],submitted:['Handed in','blue'],returned:['Returned','amber'],late:['Missing','red'],todo:['To do','grey']};
const dueTxt=x=>x.due?(x.due<TODAY?`Was due ${fd(x.due)}`:`Due ${fd(x.due)}`):'No due date';
function spaceHead(s){return `<div class="cr-hero" style="--c:${s.color}"><div><span class="eb">Classroom</span><h2>${E(s.name)}</h2><p>${E(s.desc)}</p></div><span class="cr-mem">${membersOf(s).length} teachers</span></div>`}
function itemRow(x){const as=assignees(x),done=as.filter(n=>stOf(x,n)==='done').length,sub=as.filter(n=>stOf(x,n)==='submitted').length;
 const right=x.type==='material'?'':isMgr()?`<span class="sub">${done} of ${as.length} done${sub?` · <b>${sub} to review</b>`:''}</span>`:`<span class="pill ${pillSt[stOf(x,me())][1]}">${pillSt[stOf(x,me())][0]}</span>`;
 return `<button class="cr-item" data-a="crItem" data-id="${x.id}"><span class="cr-ic t-${x.type}">${ico(TYPE[x.type][1],18)}</span><span class="grow"><b>${E(x.title)}</b><small>${TYPE[x.type][0]}${x.type!=='material'?' · '+dueTxt(x):''}${x.cpd?' · Counts as CPD':''}</small></span>${right}</button>`}

/* ---------- views ---------- */
function home(){const sp=mySpaces(),td=isMgr()?[]:myTodo(),rv=isMgr()?toReview():0;
 return `${isMgr()?`<div class="hrow" style="margin-bottom:14px"><button class="btn navy" data-a="crNewSpace">${ico('plus',16)} New space</button>${rv?`<span class="pill blue">${rv} pieces of work to review</span>`:''}</div>`:''}
 ${!isMgr()?`<div class="card"><div class="ch"><div><h3>Your to-do</h3><span class="sub">Tasks and quizzes set for you, soonest first.</span></div></div>${td.length?td.map(itemRow).join(''):'<div class="empty">You are all caught up.</div>'}</div>`:''}
 <div class="cr-grid">${sp.map(s=>{const its=C.items.filter(x=>x.space===s.id),open=isMgr()?its.reduce((a,x)=>a+Object.values(C.work[x.id]||{}).filter(w=>w.st==='submitted').length,0):its.filter(x=>x.type!=='material'&&assignees(x).includes(me())&&!['done','submitted'].includes(stOf(x,me()))).length;
  return `<button class="cr-card" data-a="crOpen" data-id="${s.id}" style="--c:${s.color}"><span class="cr-band"></span><b>${E(s.name)}</b><small>${E(s.desc)}</small><span class="cr-foot"><span>${its.length} item${its.length===1?"":"s"} · ${membersOf(s).length} teachers</span>${open?`<span class="pill ${isMgr()?'blue':'amber'}">${open} ${isMgr()?'to review':'to do'}</span>`:''}</span></button>`}).join('')}</div>`}
function stream(s){const ps=C.posts.filter(p=>p.space===s.id).sort((a,b)=>b.date.localeCompare(a.date));
 const up=C.items.filter(x=>x.space===s.id&&x.due&&x.due>=TODAY).sort((a,b)=>a.due<b.due?-1:1).slice(0,4);
 return `<div class="cr-two"><div><div class="card"><label class="f"><span class="sr">Share with the space</span><textarea id="crPost" rows="2" placeholder="Share something with ${E(s.name)}"></textarea></label><div class="hrow" style="margin-top:8px"><button class="btn sm navy" data-a="crPost">Post</button></div></div>
 ${ps.map(p=>`<div class="card cr-post"><div class="ch"><div><b>${E(p.author)}</b><span class="sub"> · ${fd(p.date)}</span></div></div><p>${E(p.text).replace(/\n/g,'<br>')}</p>${p.comments.map(c=>`<div class="cr-cm"><b>${E(c.author)}</b> ${E(c.text)}</div>`).join('')}<div class="hrow" style="flex-wrap:nowrap;margin-top:8px"><input type="text" id="cm${p.id}" placeholder="Add a comment" style="flex:1"><button class="btn sm ghost" data-a="crCm" data-id="${p.id}">Send</button></div></div>`).join('')||'<div class="card"><div class="empty">Nothing posted yet.</div></div>'}</div>
 <div class="card"><h3>Coming up</h3>${up.length?up.map(x=>`<button class="cr-up" data-a="crItem" data-id="${x.id}"><b>${fd(x.due)}</b><span>${E(x.title)}</span></button>`).join(''):'<div class="empty">Nothing due.</div>'}</div></div>`}
function classwork(s){const its=C.items.filter(x=>x.space===s.id);const topics=[...new Set(its.map(x=>x.topic||'General'))];
 return `${isMgr()?`<div class="hrow" style="margin-bottom:12px"><button class="btn navy" data-a="crNew" data-t="task">${ico('plus',16)} Task</button><button class="btn ghost" data-a="crNew" data-t="quiz">Quiz</button><button class="btn ghost" data-a="crNew" data-t="material">Material</button></div>`:''}
 ${topics.map(t=>`<div class="card"><h3 class="cr-topic">${E(t)}</h3>${its.filter(x=>(x.topic||'General')===t).sort((a,b)=>(b.created||'').localeCompare(a.created||'')).map(itemRow).join('')}</div>`).join('')||'<div class="card"><div class="empty">No classwork yet.</div></div>'}`}
function bCard(b){return `<button class="cr-bd" data-a="crBoard" data-id="${b.id}"><span class="cr-th">${b.thumb?`<img src="${b.thumb}" alt="">`:`<canvas data-thumb="${b.id}" width="320" height="180"></canvas>`}</span><b>${E(b.title)}</b><small>${b.pages.length} page${b.pages.length>1?'s':''} · updated ${fd(b.updated)}</small></button>`}
function boards(s){const bs=(C.boards||[]).filter(b=>b.space===s.id).sort((a,b)=>(b.updated||'').localeCompare(a.updated||''));
 return `<div class="hrow" style="margin-bottom:12px"><button class="btn navy" data-a="crNewBoard">${ico('plus',16)} New whiteboard</button><span class="sub">Draw, write, add sticky notes and swim stamps, on a pool, lesson plan or blank board. Works with touch screens and pens.</span></div>
 <div class="cr-bgrid">${bs.map(bCard).join('')||'<div class="card"><div class="empty">No whiteboards in this space yet.</div></div>'}</div>`}
function people(s){const its=C.items.filter(x=>x.space===s.id&&x.type!=='material'),mem=membersOf(s);
 const cell=(x,n)=>{const st=stOf(x,n),w=W(x,n);return `<td><span class="cr-dot ${st}" title="${pillSt[st][0]}">${st==='done'?(w&&w.score!=null?w.score:'✓'):st==='submitted'?'•':st==='late'?'!':''}</span></td>`};
 return `<div class="card"><div class="ch"><div><h3>Progress</h3><span class="sub">✓ done · • handed in, waiting for review · ! missing. Quiz scores show in place of a tick.</span></div></div>${its.length?`<div class="tbl"><table class="rt otk"><thead><tr><th>Teacher</th>${its.map(x=>`<th title="${E(x.title)}">${E(x.title.length>22?x.title.slice(0,21)+'…':x.title)}</th>`).join('')}<th>Done</th></tr></thead><tbody>${mem.map(n=>`<tr><td><b>${E(n)}</b></td>${its.map(x=>cell(x,n)).join('')}<td>${its.filter(x=>stOf(x,n)==='done').length}/${its.length}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No tasks yet.</div>'}</div>`}
function itemView(x){const s=space(x.space),mine=W(x,me()),st=stOf(x,me());
 const body=`<div class="card"><div class="ch"><div><span class="eb">${E(s.name)} · ${E(x.topic||'General')}</span><h3>${E(x.title)}</h3><span class="sub">${TYPE[x.type][0]}${x.type!=='material'?' · '+dueTxt(x):''}${x.cpd?' · Counts as CPD on the teacher\'s profile':''}</span></div>${isMgr()?`<button class="btn sm ghost" data-a="crDel" data-id="${x.id}">Delete</button>`:''}</div>
  <div class="cr-body">${E(x.body||'').replace(/\n/g,'<br>')}</div>${x.board&&(C.boards||[]).find(b=>b.id===x.board)?`<div class="cr-att">${bCard(C.boards.find(b=>b.id===x.board))}</div>`:''}${(x.links||[]).length?`<div class="chips" style="margin-top:10px">${x.links.map(l=>`<a class="chip" href="${E(l.u)}" ${/^https?:/.test(l.u)?'target="_blank" rel="noopener"':''}>${ico('doc',14)} ${E(l.t||l.u)}</a>`).join('')}</div>`:''}</div>`;
 if(isMgr()){if(x.type==='material')return body;const as=assignees(x);
  return body+`<div class="card"><div class="ch"><div><h3>${x.type==='quiz'?'Results':'Work handed in'}</h3><span class="sub">${as.filter(n=>stOf(x,n)==='done').length} of ${as.length} done</span></div></div>${as.slice().sort((a,b)=>['submitted','late','todo','returned','done'].indexOf(stOf(x,a))-['submitted','late','todo','returned','done'].indexOf(stOf(x,b))).map(n=>{const w=W(x,n),k=stOf(x,n);
   return `<div class="row"><div class="grow"><b>${E(n)}</b>${w&&w.text?`<div class="cr-ans">${E(w.text)}</div>`:''}${w&&w.link?`<a class="sub" href="${E(w.link)}" target="_blank" rel="noopener">${E(w.link)}</a>`:''}${w&&w.score!=null?`<div class="sub">Score ${w.score} of ${x.quiz.length}</div>`:''}${w&&w.fb?`<div class="sub"><b>Feedback:</b> ${E(w.fb)}</div>`:''}
   ${k==='submitted'?`<div class="hrow" style="flex-wrap:nowrap;margin-top:6px"><input type="text" id="fb${x.id}${n.replace(/\W/g,'')}" placeholder="Feedback (optional)" style="flex:1"><button class="btn sm navy" data-a="crMark" data-id="${x.id}" data-n="${E(n)}" data-v="done">Mark done</button><button class="btn sm ghost" data-a="crMark" data-id="${x.id}" data-n="${E(n)}" data-v="returned">Return</button></div>`:''}</div><span class="pill ${pillSt[k][1]}">${pillSt[k][0]}</span></div>`}).join('')}</div>`}
 if(x.type==='material')return body;
 let act='';
 if(st==='done')act=`<div class="alert t-green">${ico('check')}<div class="grow"><b>Done${mine&&mine.score!=null?`: ${mine.score} of ${x.quiz.length}`:''}.</b>${mine&&mine.fb?' Feedback: '+E(mine.fb):''}${x.cpd?' Added to your training record.':''}</div></div>`;
 else if(st==='submitted')act=`<div class="alert t-blue">${ico('info')}<div class="grow"><b>Handed in.</b> Your coordinator will review it.</div></div>`;
 else if(x.type==='quiz')act=`<div class="card"><h3>Quiz</h3>${mine&&mine.st==='returned'?`<p class="sub">Last try ${mine.score} of ${x.quiz.length}. Pass mark ${x.pass}. Have another go.</p>`:''}${x.quiz.map((q,i)=>`<fieldset class="cr-q"><legend>${i+1}. ${E(q.q)}</legend>${q.o.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"> ${E(o)}</label>`).join('')}</fieldset>`).join('')}<button class="btn navy" data-a="crQuiz" data-id="${x.id}">Hand in</button></div>`;
 else if(x.ack)act=`<div class="card"><p>${mine&&mine.fb?'<b>Feedback:</b> '+E(mine.fb)+'<br>':''}When you have read it, confirm here.</p><button class="btn navy" data-a="crAck" data-id="${x.id}">Mark as done</button></div>`;
 else act=`<div class="card"><h3>Your work</h3>${mine&&mine.st==='returned'?`<div class="alert t-amber">${ico('alert')}<div class="grow"><b>Returned:</b> ${E(mine.fb||'Please have another look.')}</div></div>`:''}<label class="f">Answer<textarea id="crAns" rows="4">${E(mine&&mine.text||'')}</textarea></label><label class="f">Link (video, photo or document)<input type="url" id="crLink" placeholder="https://" value="${E(mine&&mine.link||'')}"></label><p class="note">${ico('info',16)} File uploads arrive with the database. For now, paste a link.</p><button class="btn navy" data-a="crHand" data-id="${x.id}">Hand in</button></div>`;
 return body+act}

/* the Classroom page (same route for managers and teachers) */
function page(){const sel=C.sel,s=sel.space&&space(sel.space);
 if(sel.item){const x=C.items.find(i=>i.id===sel.item);if(x)return {eb:'Classroom',h:x.title,sub:'',body:`<div class="hrow"><button class="btn sm ghost" data-a="crBack">${ico('back',16)} ${E(space(x.space).name)}</button></div>`+itemView(x)}}
 if(s){const tabs=[['stream','Stream'],['work','Classwork'],['boards','Whiteboards'],['people',isMgr()?'Progress':'People']];const t=sel.tab||'stream';
  return {eb:'Classroom',h:s.name,sub:'',body:`<div class="hrow"><button class="btn sm ghost" data-a="crHome">${ico('back',16)} All spaces</button></div>${spaceHead(s)}<div class="utabs">${tabs.map(x=>`<button class="${t===x[0]?'on':''}" data-a="crTab" data-t="${x[0]}">${x[1]}</button>`).join('')}</div>`+(t==='stream'?stream(s):t==='work'?classwork(s):t==='boards'?boards(s):isMgr()?people(s):`<div class="card"><h3>Teachers in this space</h3>${membersOf(s).map(n=>`<div class="row"><b>${E(n)}</b></div>`).join('')}</div>`)}}
 return {eb:isMgr()?'Team':'Teacher · '+ME_T,h:'Classroom',sub:isMgr()?'Our own Google Classroom: share resources, set tasks and quizzes, review work and see who has done what. Finished CPD is added to each teacher\'s profile.':'Your training spaces, tasks and resources in one place.',body:home()}}

/* ---------- actions ---------- */
const go=()=>{save();render();window.scrollTo({top:0})};
Object.assign(ACT,{
 crOpen(d){C.sel={space:d.id,tab:'stream',item:null};go()},
 crHome(){C.sel={};go()},
 crTab(d){C.sel.tab=d.t;C.sel.item=null;go()},
 crItem(d){const x=C.items.find(i=>i.id===d.id);C.sel.item=d.id;C.sel.space=x.space;if(S.view!=='class'){S.view='class'}go()},
 crBack(){C.sel.item=null;C.sel.tab='work';go()},
 crPost(){const t=(document.getElementById('crPost').value||'').trim();if(!t){toast('Write something first.');return}C.posts.push({id:uid(),space:C.sel.space,author:me(),date:TODAY,text:t,comments:[]});go();toast('Posted to the space.')},
 crCm(d){const el=document.getElementById('cm'+d.id),t=(el&&el.value||'').trim();if(!t)return;C.posts.find(p=>p.id===d.id).comments.push({author:me(),date:TODAY,text:t});go()},
 crAck(d){const x=C.items.find(i=>i.id===d.id);(C.work[x.id]=C.work[x.id]||{})[me()]={st:'done',at:TODAY};logCpd(me(),x);go();toast('Marked as done.')},
 crHand(d){const x=C.items.find(i=>i.id===d.id),t=(document.getElementById('crAns').value||'').trim(),l=(document.getElementById('crLink').value||'').trim();if(!t&&!l){toast('Add an answer or a link first.');return}(C.work[x.id]=C.work[x.id]||{})[me()]={st:'submitted',at:TODAY,text:t,link:l};go();toast('Handed in. Your coordinator will review it.')},
 crQuiz(d){const x=C.items.find(i=>i.id===d.id);let sc=0,miss=0;x.quiz.forEach((q,i)=>{const r=document.querySelector(`input[name=q${i}]:checked`);if(!r)miss++;else if(+r.value===q.a)sc++});if(miss){toast(`Answer all ${x.quiz.length} questions first.`);return}
  const pass=sc>=(x.pass||x.quiz.length);(C.work[x.id]=C.work[x.id]||{})[me()]={st:pass?'done':'returned',at:TODAY,score:sc};if(pass)logCpd(me(),x,sc);go();toast(pass?`Passed: ${sc} of ${x.quiz.length}.`:`${sc} of ${x.quiz.length}. Pass mark is ${x.pass}. Have another go.`)},
 crMark(d){const x=C.items.find(i=>i.id===d.id),w=C.work[x.id][d.n],el=document.getElementById('fb'+x.id+d.n.replace(/\W/g,''));w.st=d.v;w.fb=(el&&el.value||'').trim()||w.fb||'';if(d.v==='done')logCpd(d.n,x);go();toast(d.v==='done'?`Marked done for ${d.n}.`:`Returned to ${d.n} with your feedback.`)},
 crDel(d){if(!confirm('Delete this item and any work handed in?'))return;C.items=C.items.filter(i=>i.id!==d.id);delete C.work[d.id];C.sel.item=null;go()},
 crBoard(d){const b=(C.boards||[]).find(x=>x.id===d.id);if(!b||!window.PPBoard)return;PPBoard.open(b,()=>{save();if(!document.getElementById('wb'))setTimeout(render,0)})},
 crNewBoard(){modal('New whiteboard',`<div class="form"><label class="f">Name<input id="nbT" type="text" placeholder="For example: Stage 4 back crawl drill"></label><p class="sub" style="margin:4px 0">Start from</p><div class="cr-tpls">${PPBoardTemplates.map((t,i)=>`<label class="cr-tpl"><input type="radio" name="nbB" value="${t[0]}" ${i===2?'checked':''}><img src="${PPBoardThumb({bg:t[0],items:[]})}" alt=""><span>${t[1]}</span></label>`).join('')}</div></div>`,`<button class="btn navy" data-a="crSaveBoard">Create and open</button><button class="btn ghost" data-a="close">Cancel</button>`)},
 crSaveBoard(){const t=(document.getElementById('nbT').value||'').trim()||'Untitled board',bg=(document.querySelector('input[name=nbB]:checked')||{}).value||'blank';const b={id:uid(),space:C.sel.space,title:t,template:bg,updated:TODAY,pages:[{bg,items:[]}]};C.boards=C.boards||[];C.boards.push(b);close();C.sel.tab='boards';save();render();ACT.crBoard({id:b.id})},
 crNewSpace(){modal('New space',`<div class="form"><label class="f">Name<input id="nsN" type="text" placeholder="For example: Pre-school teachers"></label><label class="f">What it is for<input id="nsD" type="text"></label><label class="f">Who is in it<select id="nsM"><option value="all">All teachers</option><option value="pick">Pick teachers</option></select></label><div class="cr-pick">${teachers().map(n=>`<label><input type="checkbox" name="nsP" value="${E(n)}"> ${E(n)}</label>`).join('')}</div></div>`,`<button class="btn navy" data-a="crSaveSpace">Create space</button><button class="btn ghost" data-a="close">Cancel</button>`)},
 crSaveSpace(){const n=(document.getElementById('nsN').value||'').trim();if(!n){toast('Give the space a name.');return}const pick=[...document.querySelectorAll('input[name=nsP]:checked')].map(i=>i.value);const all=document.getElementById('nsM').value==='all';
  const cols=['#00223a','#309985','#e8a300','#5b4fd0','#d1495b','#03bedb'];const s={id:uid(),name:n,desc:document.getElementById('nsD').value||'',color:cols[C.spaces.length%cols.length],members:all?'all':pick};C.spaces.push(s);close();C.sel={space:s.id,tab:'work'};go();toast('Space created.')},
 crNew(d){const s=space(C.sel.space),topics=[...new Set(C.items.filter(x=>x.space===s.id).map(x=>x.topic||'General'))];const t=d.t;
  modal(t==='quiz'?'New quiz':t==='material'?'New material':'New task',`<div class="form"><label class="f">Title<input id="niT" type="text"></label>
  <div class="two"><label class="f">Topic<input id="niTp" type="text" list="niTl" placeholder="For example: CPD"><datalist id="niTl">${topics.map(x=>`<option value="${E(x)}">`).join('')}</datalist></label>${t!=='material'?`<label class="f">Due<input id="niD" type="date"></label>`:''}</div>
  <label class="f">Instructions or content<textarea id="niB" rows="4"></textarea></label>
  <div class="two"><label class="f">Link title<input id="niLt" type="text" placeholder="Optional"></label><label class="f">Link<input id="niLu" type="url" placeholder="https:// or a page in the hub"></label></div>
  ${(C.boards||[]).some(b=>b.space===s.id)?`<label class="f">Whiteboard (optional)<select id="niW"><option value="">None</option>${C.boards.filter(b=>b.space===s.id).map(b=>`<option value="${b.id}">${E(b.title)}</option>`).join('')}</select></label>`:''}
  ${t==='task'?`<label class="cr-chk"><input type="checkbox" id="niA"> Read and confirm only (no work to hand in)</label>`:''}
  ${t!=='material'?`<label class="cr-chk"><input type="checkbox" id="niC" checked> Counts as CPD (added to the teacher's profile when done)</label>`:''}
  ${t==='quiz'?`<p class="note">${ico('info',16)} One question per line: question | right answer | wrong answer | wrong answer</p><label class="f">Questions<textarea id="niQ" rows="4" placeholder="What does BLABT stand for? | Body, Legs, Arms, Breathing, Timing | Balance, Legs, Arms, Breath, Technique"></textarea></label>`:''}
  <p class="sub">Set for everyone in ${E(s.name)} (${membersOf(s).length} teachers).</p></div>`,`<button class="btn navy" data-a="crSaveNew" data-t="${t}">Post</button><button class="btn ghost" data-a="close">Cancel</button>`)},
 crSaveNew(d){const g=id=>{const e=document.getElementById(id);return e?(e.type==='checkbox'?e.checked:e.value.trim()):''};const title=g('niT');if(!title){toast('Give it a title.');return}
  const x={id:uid(),space:C.sel.space,topic:g('niTp')||'General',type:d.t,title,body:g('niB'),links:g('niLu')?[{t:g('niLt')||g('niLu'),u:g('niLu')}]:[],due:g('niD')||'',board:g('niW')||'',ack:!!g('niA'),cpd:d.t!=='material'&&!!g('niC'),assigned:'members',created:TODAY};
  if(d.t==='quiz'){const qs=(g('niQ')||'').split('\n').map(l=>l.split('|').map(z=>z.trim()).filter(Boolean)).filter(a=>a.length>=3);if(!qs.length){toast('Add at least one question.');return}
   x.quiz=qs.map(a=>{const o=a.slice(1),order=o.map((v,i)=>[v,i]).sort((p,q)=>p[0].length-q[0].length);return {q:a[0],o:order.map(z=>z[0]),a:order.findIndex(z=>z[1]===0)}});x.pass=Math.max(1,Math.ceil(x.quiz.length*0.8))}
  C.items.push(x);close();C.sel.tab='work';go();toast(`Posted to ${space(x.space).name}.`)}
});

function thumbs(){document.querySelectorAll('canvas[data-thumb]').forEach(c=>{const b=(C.boards||[]).find(x=>x.id===c.dataset.thumb);if(b&&window.PPBoardThumb){b.thumb=PPBoardThumb(b.pages[0]);const i=new Image();i.src=b.thumb;i.alt='';c.replaceWith(i)}});save()}
const _rt=render;render=function(sc){_rt(sc);if(document.querySelector('canvas[data-thumb]'))setTimeout(thumbs,30)};
/* ---------- wire into the hub ---------- */
A.class=page;T.class=page;
const nav=['class','Classroom','swim',()=>isMgr()?toReview():myTodo().length];
['super','admin'].forEach(r=>{if(!NAV[r].some(n=>n[0]==='class'))NAV[r].push(nav)});
if(!NAV.teacher.some(n=>n[0]==='class'))NAV.teacher.splice(NAV.teacher.findIndex(n=>n[0]==='plans')+1,0,nav);
const _go=ACT.go;ACT.go=function(d,el,e){if(d&&d.v==='class'&&S.view!=='class')C.sel={};return _go(d,el,e)};
/* teacher Today: classroom to-do */
const _today=T.today;T.today=function(){const v=_today();const td=myTodo();if(td.length)v.body=`<div class="card"><div class="ch"><div><h3>Classroom</h3><span class="sub">${td.length} thing${td.length>1?'s':''} to do</span></div><button class="btn sm ghost" data-a="go" data-v="class">Open Classroom</button></div>${td.slice(0,3).map(itemRow).join('')}</div>`+v.body;return v};
})();
