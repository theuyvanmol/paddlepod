/* PaddlePod data layer: talks to Supabase (logins + database) with plain fetch, no libraries.
   Switched on by pp/config.js setting window.PP_CONFIG = {url, key}. Without it the site stays in
   prototype mode and everything keeps working from this browser's storage, exactly as before.
   The key is Supabase's publishable (anon) key: it is meant to be public. Access is controlled by the
   row level security rules in supabase/migrations. Never put the service role key in this file. */
(function(){
'use strict';
const C=window.PP_CONFIG||{};
const URL_=(C.url||'').replace(/\/$/,''),KEY=C.key||'';
const live=!!(URL_&&KEY)&&!/[?&]prototype=1/.test(location.search);
const SK='pp.auth.v1';
let sess=null,prof=null,refreshing=null;
const subs=[];

function readSess(){try{sess=JSON.parse(localStorage.getItem(SK))}catch(e){sess=null}}
function writeSess(s){sess=s;try{s?localStorage.setItem(SK,JSON.stringify(s)):localStorage.removeItem(SK)}catch(e){}prof=null;subs.forEach(f=>{try{f(s)}catch(e){}})}
function stamp(s){if(s&&s.expires_in&&!s.expires_at)s.expires_at=Math.floor(Date.now()/1000)+s.expires_in;return s}

async function call(path,opt){
  opt=opt||{};
  const h=Object.assign({apikey:KEY,'Content-Type':'application/json'},opt.headers||{});
  if(opt.auth!==false){const t=await token();if(t)h.Authorization='Bearer '+t;else if(!/^sb_/.test(KEY))h.Authorization='Bearer '+KEY} // new sb_publishable keys go in apikey only
  let r;
  try{r=await fetch(URL_+path,{method:opt.method||'GET',headers:h,body:opt.body!==undefined?JSON.stringify(opt.body):undefined})}
  catch(e){throw new DBError('We could not reach the booking system. Check your connection and try again.',0)}
  const txt=await r.text();let data=null;try{data=txt?JSON.parse(txt):null}catch(e){data=txt}
  if(!r.ok){
    if(r.status===401&&opt.auth!==false&&sess&&!opt.retried){await refresh(true);return call(path,Object.assign({},opt,{retried:true}))}
    throw new DBError(niceError(data,r.status),r.status,data)}
  return data}
function DBError(msg,status,data){this.message=msg;this.status=status;this.data=data}
DBError.prototype=Object.create(Error.prototype);
function niceError(d,st){
  const m=(d&&(d.msg||d.message||d.error_description||d.error))||'';
  if(/invalid login credentials/i.test(m))return 'That email and password do not match. Try again or reset your password.';
  if(/email not confirmed/i.test(m))return 'Please confirm your email address first. We sent you a link when you signed up.';
  if(/already registered|already been registered/i.test(m))return 'There is already an account with that email. Log in or reset your password.';
  if(/password should be at least|weak password/i.test(m))return 'Choose a longer password (at least 8 characters).';
  if(/rate limit|too many/i.test(m)||st===429)return 'Too many attempts. Please wait a minute and try again.';
  if(st===401||st===403)return 'Please log in again.';
  return m||'Something went wrong. Please try again.'}

async function token(){
  if(!sess)return null;
  if(sess.expires_at&&sess.expires_at-60<Date.now()/1000)await refresh();
  return sess&&sess.access_token}
async function refresh(force){
  if(!sess||!sess.refresh_token)return;
  if(refreshing)return refreshing;
  refreshing=(async()=>{
    try{const s=await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',auth:false,body:{refresh_token:sess.refresh_token}});writeSess(stamp(s))}
    catch(e){if(e.status&&e.status<500)writeSess(null)}
    finally{refreshing=null}})();
  return refreshing}

/* links from emails (confirm address, reset password, magic link) land with tokens in the address */
let linkType=null;
function fromLink(){
  const h=new URLSearchParams(location.hash.replace(/^#/,''));
  if(h.get('access_token')){
    linkType=h.get('type')||'magiclink';
    writeSess(stamp({access_token:h.get('access_token'),refresh_token:h.get('refresh_token'),expires_in:+h.get('expires_in')||3600,token_type:'bearer'}));
    history.replaceState(null,'',location.pathname+location.search)}
  else if(h.get('error_description')){linkType='error:'+h.get('error_description').replace(/\+/g,' ');history.replaceState(null,'',location.pathname+location.search)}}

/* query helpers: select('bookings','status=neq.cancelled&order=date') */
const enc=v=>encodeURIComponent(v);
const DB={
  live,url:URL_,
  get session(){return sess},
  get linkType(){return linkType},
  onAuth(f){subs.push(f)},
  async signUp(email,password,meta){
    const s=await call('/auth/v1/signup?redirect_to='+enc(location.origin+'/account/'),{method:'POST',auth:false,body:{email,password,data:meta||{}}});
    if(s&&s.access_token){writeSess(stamp(s));return {session:true}}
    return {confirm:true}},
  async signIn(email,password){
    const s=await call('/auth/v1/token?grant_type=password',{method:'POST',auth:false,body:{email,password}});
    writeSess(stamp(s));return s.user},
  async magicLink(email){await call('/auth/v1/otp?redirect_to='+enc(location.origin+'/account/'),{method:'POST',auth:false,body:{email,create_user:false}})},
  async recover(email){await call('/auth/v1/recover?redirect_to='+enc(location.origin+'/account/'),{method:'POST',auth:false,body:{email}})},
  async setPassword(password){await call('/auth/v1/user',{method:'PUT',body:{password}})},
  async signOut(){try{if(sess)await call('/auth/v1/logout',{method:'POST'})}catch(e){}writeSess(null)},
  async user(){if(!sess)return null;try{return await call('/auth/v1/user')}catch(e){return null}},
  async profile(){
    if(!sess)return null;if(prof)return prof;
    const u=await DB.user();if(!u){writeSess(null);return null}
    const r=await DB.select('profiles','id=eq.'+u.id);prof=r[0]||{id:u.id,role:'parent',email:u.email};return prof},
  select(table,q){return call('/rest/v1/'+table+'?'+(q||'select=*'))},
  insert(table,rows,opt){opt=opt||{};return call('/rest/v1/'+table+(opt.onConflict?'?on_conflict='+opt.onConflict:''),{method:'POST',body:rows,headers:{Prefer:(opt.minimal?'return=minimal':'return=representation')+(opt.onConflict?',resolution=merge-duplicates':'')}})}, // minimal: for tables the visitor may add to but not read
  update(table,q,patch){return call('/rest/v1/'+table+'?'+q,{method:'PATCH',body:patch,headers:{Prefer:'return=representation'}})},
  remove(table,q){return call('/rest/v1/'+table+'?'+q,{method:'DELETE'})},
  rpc(fn,args){return call('/rest/v1/rpc/'+fn,{method:'POST',body:args||{}})},
  fn(name,body){return call('/functions/v1/'+name,{method:'POST',body:body||{}})},
  Error:DBError
};
if(live){readSess();fromLink()}
window.PPDB=DB;
})();
