/* PaddlePod: sends website bookings, waiting lists and enquiries to the database.
   Runs only when pp/db.js is live. The booking screens keep using window.PP exactly as before;
   this file swaps PP.create / cancel / addWait / addEnquiry for versions that save to the database,
   and keeps live place counts up to date. In prototype mode it does nothing. */
(function(){
'use strict';
const P=window.PP,DB=window.PPDB;
if(!P||!DB||!DB.live)return;
const vid=v=>String(v||'').toLowerCase();
const pence=x=>Math.round((+x||0)*100);
const save=()=>P.save();

/* ---- live place counts for the next three weeks ---- */
let keys=[];
function collect(){
  const out=new Set();
  for(let i=0;i<22;i++){const d=P.iso(P.addDays(i));P.VENUES.forEach(v=>{try{P.sessions('',v,d).forEach(s=>out.add(s.id))}catch(e){}})}
  keys=[...out]}
let busy=false;
async function counts(){
  if(busy)return;busy=true;
  try{
    if(!keys.length)collect();
    const m={};keys.forEach(k=>m[k]=0);
    for(let i=0;i<keys.length;i+=800){
      const r=await DB.rpc('session_taken',{keys:keys.slice(i,i+800)});
      (r||[]).forEach(x=>m[x.session_key]=x.taken)}
    P.setTaken(m)}
  catch(e){console.warn('[PaddlePod] could not load live places',e.message)}
  finally{busy=false}}

/* ---- signed-in parents: their bookings and waiting list come from the database ---- */
function fromRow(b){
  const s=P.findSession(b.session_key)||{};
  return {id:'db-'+b.id,dbId:b.id,ref:b.ref,sessionId:b.session_key,kind:b.kind,venue:s.venue||(b.venue_id[0].toUpperCase()+b.venue_id.slice(1)),
    date:b.date,time:String(b.time).slice(0,5),title:b.title,stage:s.stage||'',swimmers:b.swimmers||[],adults:b.adults||0,
    parent:b.contact||{},total:(b.price_pence||0)/100,status:b.status,flags:b.flags||[],created:b.created_at,live:true}}
async function mine(){
  if(!DB.session)return;
  try{
    const rows=await DB.select('bookings','select=*&order=date.desc,time.desc&limit=200');
    const local=P.data().bookings.filter(b=>!b.live&&!b.ref); // anything never sent (should be none)
    P.data().bookings=rows.map(fromRow).concat(local);save()}
  catch(e){console.warn('[PaddlePod] could not load your bookings',e.message)}}

/* ---- writes ---- */
const _create=P.create;
P.create=function(o){
  // run the normal checks (places, age rules, price) without keeping the result locally
  const r=_create(o);if(r.error)return r;
  const b=r.booking;P.data().bookings=P.data().bookings.filter(x=>x!==b);save();
  return DB.rpc('create_booking',{p:{session_key:b.sessionId,kind:b.kind,venue_id:vid(b.venue),date:b.date,time:b.time,title:b.title,
      swimmers:b.swimmers,adults:b.adults,contact:o.parent||{},flags:b.flags,price_pence:pence(b.total)}})
    .then(x=>{
      if(!x||x.error){counts();return {error:(x&&x.error)||'We could not save your booking. Please try again.'}}
      b.ref=x.ref;b.dbId=x.id;b.id='db-'+x.id;b.status=x.status;b.total=(x.price_pence||0)/100;b.live=true;
      P.data().bookings.unshift(b);save();counts();notify('booking',x.id);return {booking:b}})};

const _cancel=P.cancel;
P.cancel=function(id){
  const b=P.data().bookings.find(x=>x.id===id);if(!b)return;
  if(!b.ref){_cancel(id);return}
  return DB.rpc('cancel_booking',{booking_ref:b.ref}).then(ok=>{
    if(ok){b.status='cancelled';save();counts();notify('cancel',b.dbId);return true}
    alert(DB.session?'This booking could not be cancelled. Please contact us.':'Please log in to your account to cancel, or contact us and quote '+b.ref+'.');return false},
    e=>{alert(e.message);return false})};

const _wait=P.addWait;
P.addWait=function(o){
  const w=_wait(o);
  const st=o.stage&&P.STAGE(o.stage)?o.stage:null,v=o.venue&&o.venue!=='Any'?vid(o.venue):null;
  DB.insert('waitlist',{type:o.type==='move'?'move':'waiting',kind:o.kind||'lesson',stage_key:st,venue_id:v,day_pref:o.day||'any',
      session_key:o.sessionId||null,contact:{parent:o.parent||{},swimmers:o.swimmers||[],adults:o.adults||0,title:o.title||'',booking:o.bookingId||null},
      note:o.title||null},{minimal:true})
    .then(()=>{w.saved=true;save()},e=>console.warn('[PaddlePod] waiting list not saved',e.message));
  return w};

const _enq=P.addEnquiry;
P.addEnquiry=function(o){
  const e=_enq(o),f=o.fields||{};
  const msg=Object.keys(f).map(k=>k+': '+f[k]).join('\n')||o.message||'';
  DB.insert('enquiries',{name:o.name||'Website visitor',email:o.email||null,phone:o.phone||null,topic:o.form||'Website form',message:msg},{minimal:true})
    .then(()=>{e.saved=true;save()},x=>console.warn('[PaddlePod] enquiry not saved',x.message));
  return e};

/* booking emails: the send-email function looks the booking up itself, so only the id is sent */
function notify(type,id){DB.fn('send-email',{type,id}).catch(()=>{})}

collect();counts();mine();
setInterval(()=>{if(!document.hidden)counts()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)counts()});
DB.onAuth(()=>{mine();});
})();
