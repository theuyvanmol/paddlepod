/* PaddlePod timetable generator, shared by the website booking and the staff and parent portal so both see the same classes. */
(function(){
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],DAYF=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MON0=new Date(2026,11,7),TODAY={w:0,d:0,m:10*60};
const STAGES=[['b1','Baby 0-9 months','#8FD0F0',6,'0 to 9 months','baby'],['b2','Baby 9-18 months','#5BB5E6',6,'9 to 18 months','baby'],['t1','Toddler 18-30 months','#5CCBB5',6,'18 to 30 months','tod'],['t2','Toddler 30-36 months','#2FA896',6,'30 to 36 months','tod'],
 ['nr','Nemo 3+ Red','#EF6B6B',6,'3+ years','nemo'],['no','Nemo 3+ Orange','#F5A04A',6,'3+ years','nemo'],['ny','Nemo 3+ Yellow','#F2CB4D',6,'3+ years','nemo'],['ng','Nemo 3+ Green','#7BC06A',6,'3+ years','nemo'],['nb','Nemo 3+ Blue','#5F8FE0',6,'3+ years','nemo'],
 ['s1','Stage 1','#F7D26B',6,'5 years','s14'],['s2','Stage 2','#F6B45A',6,'6 years','s14'],['s3','Stage 3','#F39A6B',6,'6 years','s14'],['s4','Stage 4','#EC7F8E',6,'7 years','s14'],
 ['s5','Stage 5','#D880B8',8,'8 years','s57'],['s6','Stage 6','#B58AE0',8,'9 years','s57'],['s7','Stage 7','#8C93E8',8,'10 years','s57'],
 ['s8','Stage 8','#6C86C9',8,'11 years','s810'],['s9','Stage 9','#4F6BA8',8,'11 years','s810'],['s10','Stage 10','#3A4F86',8,'12 years','s810'],
 ['pc','Pre-Comp (Stages 9 and 10)','#2D3E6E',10,'12+ years','adv'],['sf','Junior SwimFit','#6B7F95',8,'11+ years','adv'],['pv','Private','#A7B3BF',1,'1 to 1','pv']];
const FAM=[['baby','Baby'],['tod','Toddler'],['nemo','Nemo 3+'],['s14','Stages 1-4'],['s57','Stages 5-7'],['s810','Stages 8-10'],['adv','Pre-Comp & SwimFit'],['pv','Private']];
const ST=Object.fromEntries(STAGES.map(s=>[s[0],{k:s[0],name:s[1],c:s[2],cap:s[3],age:s[4],fam:s[5]}]));
const POOLS=[{id:'kw1',v:'Killingworth',n:'Main pool'},{id:'kw2',v:'Killingworth',n:'Teaching pool'},{id:'sm1',v:'Shiremoor',n:'Main pool'}];
const TEACH=['Jake Robson','Hannah Reid','Owen Scott','Priya Nair','Ellie Marsh'];
const FN='Olivia Alfie Mia Isla Ben Zara Leo Jack Ruby Freddie Harry Grace Oscar Lily Noah Ava Theo Ella Arthur Freya Ivy Max Poppy Finn Evie Sonny Maya Rory Willow Archie Daisy Elsie Jacob Millie Harvey Amelie Reggie Rosie Teddy Hallie Kai Nina Eli Ada Joel Cleo Sam Tilly'.split(' ');
const LN='Thompson Price Bennett Walsh Khan Ellis Young Lowe Ford Hill Moore Shaw Cole Reed Scott Nair Marsh Grant Hall Patel Clarke Wood Bell Fox Gray Hunt Lane Page Ross West'.split(' ');
const hs=s=>{let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return h>>>0};
const rngF=seed=>{let a=hs(seed);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const tm=t=>{const[a,b]=t.split(':').map(Number);return a*60+b};
const dateOf=(w,d)=>{const x=new Date(MON0);x.setDate(x.getDate()+w*7+d);return x};
const fmt=(x,o)=>x.toLocaleDateString('en-GB',o);
const CACHE={};
function classesFor(w){
  if(CACHE[w])return CACHE[w];
  const out=[];
  for(let d=0;d<7;d++)POOLS.forEach((p,pi)=>{
    let slots=[];
    if(d<5){if(p.id!=='kw1')['09:15','09:45','10:15','10:45'].forEach(t=>slots.push([t,1]));['15:45','16:15','16:45','17:15','17:45','18:15'].forEach(t=>slots.push([t,0]));if(p.id==='kw1'&&[2,3].includes(d))slots.push(['19:00',2])}
    else if(d===5)['08:45','09:15','09:45','10:15','10:45','11:15','11:45','12:15'].forEach((t,i)=>slots.push([t,(i<3&&p.id!=='kw1')?1:0]));
    else if(p.id!=='sm1')['09:00','09:30','10:00','10:30','11:00','11:30','12:00'].forEach((t,i)=>slots.push([t,i<2&&p.id==='kw2'?1:0]));
    slots.forEach(([t,kind],si)=>{
      const id=`w${w}-${d}-${p.id}-${si}`,r=rngF(id);
      const keys=kind===1?['b1','b2','t1','t2','nr','no','ny','ng','nb']:kind===2?['sf','pc']:['s1','s2','s3','s4','s5','s6','s7','s8','s9','s10','pv','s3','s4','s5','s6','s7'];
      const st=ST[keys[Math.floor(r()*keys.length)]];
      let n,x=r();n=st.cap===1?(r()<.7?1:0):x<.24?st.cap:x<.36?1+Math.floor(r()*2):Math.max(2,st.cap-1-Math.floor(r()*3));
      const teacher=TEACH[Math.floor(r()*TEACH.length)];
      const past=w<0||(w===0&&(d<TODAY.d||(d===TODAY.d&&tm(t)+30<TODAY.m)));
      const used=new Set(),mk=()=>{let nm;do{nm=FN[Math.floor(r()*FN.length)]+' '+LN[Math.floor(r()*LN.length)]}while(used.has(nm));used.add(nm);return nm};
      const ageOf=()=>st.fam==='baby'?(st.k==='b1'?(3+Math.floor(r()*6))+' months':(9+Math.floor(r()*9))+' months'):st.fam==='tod'?(2+Math.floor(r()*2))+' years':st.fam==='nemo'?(3+Math.floor(r()*2))+' years':st.k==='pv'?'':(parseInt(st.k.slice(1))||9)+4+' years';
      const sw=[];for(let i=0;i<n;i++){const a=r();sw.push({n:mk(),age:ageOf(),tag:a<.08?'Trial':a<.14?'New':'',att:past?(r()<.1?'absent':'present'):null})}
      const wait=n===st.cap&&st.cap>1?Math.floor(r()*3):0,wl=[];for(let i=0;i<wait;i++)wl.push(mk());
      out.push({id,w,d,pool:p.id,v:p.v,pn:p.n,t:tm(t),dur:30,st:st.k,cap:st.cap,teacher,sw,wl,cover:false,cancelled:false,done:past});
    });
  });
  if(w===0){out.forEach(c=>{if(c.d===3&&c.pool==='sm1'&&c.t<12*60){c.teacher='Hannah Reid';c.cover=true}});}
  return CACHE[w]=out;
}
const all=()=>{const a=[];for(let w=-1;w<=3;w++)a.push(...classesFor(w));return a};
const findC=id=>all().find(c=>c.id===id);
const Hh=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const RNG={b1:[0,9],b2:[9,18],t1:[18,30],t2:[30,36],nr:[36,60]};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const on=(date,venue)=>{const d=new Date(date+'T12:00:00'),n=Math.round((d-new Date(MON0.getFullYear(),MON0.getMonth(),MON0.getDate(),12))/864e5),w=Math.floor(n/7),dd=((n%7)+7)%7;return classesFor(w).filter(c=>c.d===dd&&(!venue||c.v===venue)&&!c.cancelled)};
const classAges=c=>{const r=RNG[c.st];if(!r)return c.sw.map(s=>({n:s.n,m:0}));const base=r[0]+Hh(c.id)%Math.max(1,(r[1]-r[0])-5);return c.sw.map((s,i)=>({n:s.n,m:Math.min(r[1]+1,base+Hh(c.id+s.n)%7+(i===0&&Hh(c.id)%4===0?4:0))}))};
const KEYS={b1:'B&T - 0-9',b2:'B&T - 9-18',t1:'B&T - 18-30',t2:'B&T - 30-36',nr:'PS - Red',no:'PS - Orange',ny:'PS - Yellow',ng:'PS - Green',nb:'PS - Blue',s1:'J - Stage 1',s2:'J - Stage 2',s3:'J - Stage 3',s4:'J - Stage 4',s5:'J - Stage 5',s6:'J - Stage 6',s7:'J+ - Stage 7',s8:'J+ - Stage 8',s9:'J+ - Pre-Comp 9',s10:'J+ - Pre-Comp 10',pc:'J+ - Pre-Comp 9',sf:'J+ - SwimFit',pv:'J - Stage 1'};
window.PPCLS={classesFor,all,findC,on,classAges,ST,STAGES,POOLS,hm,dateOf,iso,MON0,TODAY,KEYS,RNG};
})();
