/* PaddlePod whiteboard: an interactive-screen style board for planning lessons and drills.
   Pen, highlighter, eraser, text, sticky notes, lines, arrows, boxes, circles, swim stamps,
   pool and lesson-plan templates, pages, undo/redo, zoom and pan (touch, pen and mouse),
   full screen, and PNG export. Boards are stored with the Classroom data (window.PPClass). */
(function(){
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FW=1600,FH=900; // template frame (16:9)
const COLORS=['#00223a','#d92d20','#1f9d7a','#0a84ff','#fee003','#f38b00','#7a4fd0','#111111','#ffffff'];
const NOTE_COLORS=['#fff3a3','#ffd1dc','#c9f2e3','#cfe8ff','#ffe0b8'];
const WIDTHS=[3,6,12];
const TEMPLATES=[['blank','Blank'],['grid','Grid'],['pool25','25m pool (6 lanes)'],['pool15','15m teaching pool'],['plan','Lesson plan'],['week','Weekly planner']];
const STAMPS=[['swimmer','Swimmer'],['teacher','Teacher'],['float','Float'],['noodle','Noodle'],['ring','Ring'],['cone','Cone'],['n1','1'],['n2','2'],['n3','3'],['n4','4'],['n5','5'],['n6','6']];

/* ---------- drawing helpers ---------- */
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function wrap(g,text,maxW){const out=[];String(text||'').split('\n').forEach(par=>{let line='';par.split(' ').forEach(w=>{const t=line?line+' '+w:w;if(g.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t});out.push(line)});return out}
function drawBg(g,bg){
 g.save();
 if(bg==='grid'){g.strokeStyle='#e3edf2';g.lineWidth=1;for(let x=0;x<=FW;x+=40){g.beginPath();g.moveTo(x,0);g.lineTo(x,FH);g.stroke()}for(let y=0;y<=FH;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(FW,y);g.stroke()}}
 if(bg==='pool25'||bg==='pool15'){const p25=bg==='pool25',x=80,y=p25?90:150,w=FW-160,h=p25?720:600,lanes=p25?6:4;
  g.fillStyle='#e6f6fb';rr(g,x-24,y-24,w+48,h+48,22);g.fill();g.fillStyle='#bfe9f5';rr(g,x,y,w,h,10);g.fill();
  const lh=h/lanes;for(let i=1;i<lanes;i++){const ly=y+i*lh;for(let k=0;k<w;k+=24){g.fillStyle=(k/24)%2?'#ffffff':'#d92d20';g.beginPath();g.arc(x+k+12,ly,5,0,7);g.fill()}}
  g.strokeStyle='#0a6f8a';g.lineWidth=6;for(let i=0;i<lanes;i++){const cy=y+i*lh+lh/2;g.globalAlpha=.35;g.beginPath();g.moveTo(x+70,cy);g.lineTo(x+w-70,cy);g.stroke();g.beginPath();g.moveTo(x+w-70,cy-18);g.lineTo(x+w-70,cy+18);g.stroke();g.beginPath();g.moveTo(x+70,cy-18);g.lineTo(x+70,cy+18);g.stroke();g.globalAlpha=1}
  g.fillStyle='#0a6f8a';g.font='700 22px PPMona,system-ui,sans-serif';g.textAlign='center';
  for(let i=0;i<lanes;i++){g.fillText(String(i+1),x-0+38,y+i*lh+lh/2+8)}
  g.font='700 20px PPMona,system-ui,sans-serif';g.fillText(p25?'25m':'15m',x+w/2,y-34);
  if(!p25){g.fillStyle='#ffffff';g.globalAlpha=.8;for(let s=0;s<3;s++){g.fillRect(x+8+s*18,y+h-120,16,112)}g.globalAlpha=1;g.fillStyle='#0a6f8a';g.font='600 16px PPMona,system-ui,sans-serif';g.textAlign='left';g.fillText('Steps',x+8,y+h+42);g.textAlign='center';g.fillText('Shallow end',x+120,y-6);g.fillText('Deeper end',x+w-120,y-6)}
  else{g.font='600 16px PPMona,system-ui,sans-serif';g.fillText('Shallow end',x+90,y-6);g.fillText('Deep end',x+w-90,y-6)}
 }
 if(bg==='plan'){const cols=[['Warm up','5 min'],['Main skill','12 min'],['Contrast','8 min'],['Game','5 min'],['Cool down','3 min']];
  g.fillStyle='#00223a';g.font='400 34px PPDyna,PPMona,system-ui,sans-serif';g.textAlign='left';g.fillText('Lesson plan',60,70);
  g.font='600 18px PPMona,system-ui,sans-serif';g.fillStyle='#5b7383';[['Class',60],['Stage',420],['Date',720],['Teacher',1000]].forEach(([t,lx])=>{g.fillText(t+':',lx,120);g.strokeStyle='#c9dbe4';g.lineWidth=2;g.beginPath();g.moveTo(lx+(t==='Teacher'?80:t==='Class'?62:58),124);g.lineTo(lx+(t==='Teacher'?520:280),124);g.stroke()});
  const cw=(FW-120)/cols.length;cols.forEach((c,i)=>{const cx=60+i*cw;g.fillStyle=['#e3f5ef','#e2f3fb','#fff4c7','#ece8ff','#fde4e4'][i];rr(g,cx+6,160,cw-12,680,18);g.fill();g.fillStyle='#00223a';g.font='700 22px PPMona,system-ui,sans-serif';g.fillText(c[0],cx+26,202);g.fillStyle='#5b7383';g.font='600 16px PPMona,system-ui,sans-serif';g.fillText(c[1],cx+26,226)});
  g.fillStyle='#8aa0ad';g.font='600 15px PPMona,system-ui,sans-serif';g.fillText('BLABT focus · Aids · Safety notes go on sticky notes',60,880)}
 if(bg==='week'){const d=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],rows=['Killingworth','Shiremoor'];
  g.fillStyle='#00223a';g.font='400 34px PPDyna,PPMona,system-ui,sans-serif';g.textAlign='left';g.fillText('Weekly planner',60,70);
  const lx=220,cw=(FW-lx-40)/7,rh=340;d.forEach((t,i)=>{g.fillStyle='#00223a';g.font='700 20px PPMona,system-ui,sans-serif';g.textAlign='center';g.fillText(t,lx+i*cw+cw/2,130)});
  rows.forEach((r,j)=>{const ry=150+j*(rh+20);g.textAlign='left';g.fillStyle='#309985';g.font='700 18px PPMona,system-ui,sans-serif';g.fillText(r,60,ry+40);for(let i=0;i<7;i++){g.fillStyle=j?'#f6f2ff':'#eef8fb';rr(g,lx+i*cw+4,ry,cw-8,rh,14);g.fill()}})}
 g.restore()}
function drawStamp(g,k,x,y,s,c){g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';g.lineJoin='round';
 if(k==='swimmer'){g.strokeStyle=c||'#00223a';g.fillStyle=c||'#00223a';g.lineWidth=6;g.beginPath();g.arc(-26,0,11,0,7);g.fill();g.beginPath();g.moveTo(-14,2);g.lineTo(26,6);g.stroke();g.beginPath();g.moveTo(-8,0);g.quadraticCurveTo(-2,-24,14,-26);g.stroke();g.beginPath();g.moveTo(26,6);g.lineTo(40,-4);g.moveTo(26,6);g.lineTo(42,14);g.stroke()}
 else if(k==='teacher'){g.fillStyle='#00223a';g.beginPath();g.arc(0,0,26,0,7);g.fill();g.fillStyle='#fee003';g.font='700 28px PPMona,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('T',0,2)}
 else if(k==='float'){g.fillStyle='#0a84ff';rr(g,-34,-22,68,44,12);g.fill();g.fillStyle='#ffffff55';rr(g,-26,-14,20,28,6);g.fill()}
 else if(k==='noodle'){g.fillStyle='#f38b00';rr(g,-70,-9,140,18,9);g.fill()}
 else if(k==='ring'){g.strokeStyle='#d92d20';g.lineWidth=12;g.beginPath();g.arc(0,0,22,0,7);g.stroke()}
 else if(k==='cone'){g.fillStyle='#f38b00';g.beginPath();g.moveTo(0,-28);g.lineTo(20,22);g.lineTo(-20,22);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(-12,2,24,6)}
 else if(k[0]==='n'){g.fillStyle=c||['#d92d20','#0a84ff','#1f9d7a','#7a4fd0','#f38b00','#00223a'][+k.slice(1)-1];g.beginPath();g.arc(0,0,22,0,7);g.fill();g.fillStyle='#fff';g.font='700 24px PPMona,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(k.slice(1),0,2)}
 g.restore()}
const STAMP_R={swimmer:46,teacher:28,float:36,noodle:72,ring:30,cone:30};
function drawItem(g,it,sel){if(it._hide)return;g.save();g.lineCap='round';g.lineJoin='round';
 if(it.t==='path'){g.strokeStyle=it.c;g.lineWidth=it.w;if(it.hl){g.globalAlpha=.32;g.lineWidth=it.w*3}g.beginPath();const p=it.p;g.moveTo(p[0],p[1]);if(p.length===2)g.lineTo(p[0]+.1,p[1]+.1);for(let i=2;i<p.length;i+=2){const mx=(p[i-2]+p[i])/2,my=(p[i-1]+p[i+1])/2;g.quadraticCurveTo(p[i-2],p[i-1],mx,my)}g.lineTo(p[p.length-2],p[p.length-1]);g.stroke()}
 else if(it.t==='line'||it.t==='arrow'){g.strokeStyle=it.c;g.lineWidth=it.w;g.beginPath();g.moveTo(it.x1,it.y1);g.lineTo(it.x2,it.y2);if(it.dash)g.setLineDash([it.w*3,it.w*2.5]);g.stroke();g.setLineDash([]);if(it.t==='arrow'){const a=Math.atan2(it.y2-it.y1,it.x2-it.x1),L=12+it.w*3;g.fillStyle=it.c;g.beginPath();g.moveTo(it.x2,it.y2);g.lineTo(it.x2-L*Math.cos(a-.45),it.y2-L*Math.sin(a-.45));g.lineTo(it.x2-L*Math.cos(a+.45),it.y2-L*Math.sin(a+.45));g.closePath();g.fill()}}
 else if(it.t==='rect'){g.strokeStyle=it.c;g.lineWidth=it.w;const x=Math.min(it.x1,it.x2),y=Math.min(it.y1,it.y2);rr(g,x,y,Math.abs(it.x2-it.x1),Math.abs(it.y2-it.y1),8);g.stroke()}
 else if(it.t==='ell'){g.strokeStyle=it.c;g.lineWidth=it.w;g.beginPath();g.ellipse((it.x1+it.x2)/2,(it.y1+it.y2)/2,Math.abs(it.x2-it.x1)/2||1,Math.abs(it.y2-it.y1)/2||1,0,0,7);g.stroke()}
 else if(it.t==='note'){g.shadowColor='rgba(0,34,58,.18)';g.shadowBlur=14;g.shadowOffsetY=5;g.fillStyle=it.bg;rr(g,it.x,it.y,it.w,it.h,6);g.fill();g.shadowColor='transparent';g.fillStyle='#1d2b36';g.font='500 22px PPMona,system-ui,sans-serif';g.textBaseline='top';const ls=wrap(g,it.text,it.w-28);ls.slice(0,Math.floor((it.h-24)/28)).forEach((l,i)=>g.fillText(l,it.x+14,it.y+14+i*28))}
 else if(it.t==='text'){g.fillStyle=it.c;g.font=`600 ${it.s}px PPMona,system-ui,sans-serif`;g.textBaseline='top';String(it.text).split('\n').forEach((l,i)=>g.fillText(l,it.x,it.y+i*it.s*1.25))}
 else if(it.t==='stamp')drawStamp(g,it.k,it.x,it.y,it.s,it.c);
 g.restore();
 if(sel){const b=bbox(it);g.save();g.strokeStyle='#03bedb';g.lineWidth=2;g.setLineDash([6,5]);g.strokeRect(b.x-8,b.y-8,b.w+16,b.h+16);g.restore()}}
function bbox(it){let x1,y1,x2,y2;
 if(it.t==='path'){x1=y1=1e9;x2=y2=-1e9;for(let i=0;i<it.p.length;i+=2){x1=Math.min(x1,it.p[i]);x2=Math.max(x2,it.p[i]);y1=Math.min(y1,it.p[i+1]);y2=Math.max(y2,it.p[i+1])}const pad=(it.hl?it.w*3:it.w)/2;return {x:x1-pad,y:y1-pad,w:x2-x1+pad*2,h:y2-y1+pad*2}}
 if('x1' in it){x1=Math.min(it.x1,it.x2);y1=Math.min(it.y1,it.y2);return {x:x1,y:y1,w:Math.abs(it.x2-it.x1),h:Math.abs(it.y2-it.y1)}}
 if(it.t==='note')return {x:it.x,y:it.y,w:it.w,h:it.h};
 if(it.t==='text'){const ls=String(it.text).split('\n');const mw=Math.max(...ls.map(l=>l.length))*it.s*.56;return {x:it.x,y:it.y,w:Math.max(20,mw),h:ls.length*it.s*1.25}}
 if(it.t==='stamp'){const r=(STAMP_R[it.k]||24)*it.s;return {x:it.x-r,y:it.y-r,w:r*2,h:r*2}}
 return {x:0,y:0,w:0,h:0}}
function segD(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy;let t=l?((px-x1)*dx+(py-y1)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-x1-t*dx,py-y1-t*dy)}
function hit(it,x,y,tol){const b=bbox(it);if(x<b.x-tol||x>b.x+b.w+tol||y<b.y-tol||y>b.y+b.h+tol)return false;
 if(it.t==='path'){for(let i=2;i<it.p.length;i+=2)if(segD(x,y,it.p[i-2],it.p[i-1],it.p[i],it.p[i+1])<tol+it.w)return true;return it.p.length===2}
 if(it.t==='line'||it.t==='arrow')return segD(x,y,it.x1,it.y1,it.x2,it.y2)<tol+it.w;
 if(it.t==='rect'||it.t==='ell'){const inside=x>b.x+tol&&x<b.x+b.w-tol&&y>b.y+tol&&y<b.y+b.h-tol;return !inside||it.fill}
 return true}
function moveItem(it,dx,dy){if(it.t==='path'){for(let i=0;i<it.p.length;i+=2){it.p[i]+=dx;it.p[i+1]+=dy}}else if('x1' in it){it.x1+=dx;it.x2+=dx;it.y1+=dy;it.y2+=dy}else{it.x+=dx;it.y+=dy}}
function renderPage(g,page,w,h,view,sel){g.save();g.fillStyle='#f3f7f9';g.fillRect(0,0,w,h);g.translate(view.x,view.y);g.scale(view.z,view.z);
 g.fillStyle='#ffffff';g.shadowColor='rgba(0,34,58,.10)';g.shadowBlur=24;g.fillRect(0,0,FW,FH);g.shadowColor='transparent';
 drawBg(g,page.bg);page.items.forEach(it=>drawItem(g,it,sel&&sel.includes(it)));g.restore()}
function thumb(page){const c=document.createElement('canvas');c.width=320;c.height=180;const g=c.getContext('2d');renderPage(g,page,320,180,{x:0,y:0,z:320/FW},null);try{return c.toDataURL('image/jpeg',.7)}catch(e){return ''}}
window.PPBoardThumb=thumb;window.PPBoardTemplates=TEMPLATES;

/* ---------- editor ---------- */
window.PPBoard={open(board,onSave){
 const old=document.getElementById('wb');if(old)old.remove();
 const root=document.createElement('div');root.id='wb';root.setAttribute('role','dialog');root.setAttribute('aria-label','Whiteboard: '+board.title);
 const ico=(n,s)=>window.ico?window.ico(n,s||18):'';
 const tools=[['select','Select and move','V','<path d="M5 3l14 8-6 2-3 6z"/>'],['hand','Move the board','M','<path d="M8 13V5a1.5 1.5 0 013 0v6m0-1V4a1.5 1.5 0 013 0v6m0-.5V6a1.5 1.5 0 013 0v8a7 7 0 01-7 7h-.5A6.5 6.5 0 016 18l-2.6-4.4a1.5 1.5 0 012.5-1.6L8 15"/>'],['pen','Pen','P','<path d="M4 20l4-1 11-11-3-3L5 16z"/>'],['hl','Highlighter','H','<path d="M9 15l-4 5h6l2-2M9 15l7-11 4 3-8 11z"/>'],['eraser','Eraser','E','<path d="M8 20h12M5 14l8-8 6 6-8 8H8z"/>'],['text','Text','T','<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'],['note','Sticky note','N','<path d="M5 4h14v10l-6 6H5zM13 20v-6h6"/>'],['line','Line','L','<path d="M5 19L19 5"/>'],['arrow','Arrow','A','<path d="M5 19L19 5M10 5h9v9"/>'],['rect','Box','R','<rect x="4" y="6" width="16" height="12" rx="2"/>'],['ell','Circle','O','<ellipse cx="12" cy="12" rx="8" ry="6"/>'],['stamp','Swim stamps','S','<circle cx="7" cy="10" r="2.5"/><path d="M10 11l9 1M11 10c1-3 3-4 5-4"/>']];
 const st={tool:'pen',color:COLORS[0],w:WIDTHS[1],note:NOTE_COLORS[0],stamp:'swimmer',dash:false,pg:0,sel:[],undo:[],redo:[],view:{x:0,y:0,z:1}};
 board.pages=board.pages&&board.pages.length?board.pages:[{bg:board.template||'blank',items:[]}];
 const svg=p=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
 root.innerHTML=`<div class="wb-top"><button class="wb-b wb-x" data-b="close" aria-label="Close whiteboard">${svg('<path d="M15 5l-7 7 7 7"/>')}<span>Back</span></button><input class="wb-title" value="${E(board.title)}" aria-label="Whiteboard name"><span class="wb-sp"></span>
  <button class="wb-b" data-b="undo" title="Undo (Ctrl+Z)" aria-label="Undo">${svg('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>')}</button><button class="wb-b" data-b="redo" title="Redo (Ctrl+Y)" aria-label="Redo">${svg('<path d="M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3"/>')}</button>
  <span class="wb-div"></span><button class="wb-b" data-b="zout" aria-label="Zoom out">${svg('<path d="M5 12h14"/>')}</button><button class="wb-b wb-zoom" data-b="fit" title="Fit to screen">100%</button><button class="wb-b" data-b="zin" aria-label="Zoom in">${svg('<path d="M12 5v14M5 12h14"/>')}</button>
  <span class="wb-div"></span><label class="wb-tpl"><span>Background</span><select data-b="bg">${TEMPLATES.map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('')}</select></label>
  <button class="wb-b" data-b="clear" title="Clear page">${svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')}</button><button class="wb-b" data-b="png" title="Download as picture">${svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>')}</button><button class="wb-b" data-b="full" title="Full screen">${svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>')}</button></div>
 <div class="wb-tools" role="toolbar" aria-label="Tools">${tools.map(t=>`<button class="wb-t" data-tool="${t[0]}" title="${t[1]} (${t[2]})" aria-label="${t[1]}">${svg(t[3])}</button>`).join('')}</div>
 <div class="wb-opts" aria-label="Tool options"></div>
 <div class="wb-stage"><canvas></canvas><textarea class="wb-edit" hidden aria-label="Type here"></textarea></div>
 <div class="wb-pages"></div><div class="wb-hint">Draw with a finger, pen or mouse. Two fingers or the hand tool move the board; pinch or Ctrl + scroll to zoom. Double-tap a note or text to edit it.</div>`;
 document.body.appendChild(root);document.documentElement.style.overflow='hidden';
 const cv=root.querySelector('canvas'),g=cv.getContext('2d'),stage=root.querySelector('.wb-stage'),ed=root.querySelector('.wb-edit');
 const page=()=>board.pages[st.pg];
 let W=0,H=0,dpr=1;
 function size(){const r=stage.getBoundingClientRect();dpr=window.devicePixelRatio||1;W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';draw()}
 function fit(){const z=Math.min((W-40)/FW,(H-40)/FH);st.view={z,x:(W-FW*z)/2,y:(H-FH*z)/2};draw()}
 function draw(){g.setTransform(dpr,0,0,dpr,0,0);renderPage(g,page(),W,H,st.view,st.sel);if(live){g.save();g.translate(st.view.x,st.view.y);g.scale(st.view.z,st.view.z);drawItem(g,live,false);g.restore()}
  root.querySelector('.wb-zoom').textContent=Math.round(st.view.z*100/ (Math.min((W-40)/FW,(H-40)/FH)||1))+'%'}
 const snap=()=>JSON.stringify(page().items);
 function push(){st.undo.push({pg:st.pg,s:snap()});if(st.undo.length>60)st.undo.shift();st.redo=[]}
 let saveT;function changed(){clearTimeout(saveT);saveT=setTimeout(persist,400)}
 function persist(){board.title=root.querySelector('.wb-title').value.trim()||'Untitled board';board.updated=new Date().toISOString().slice(0,10);board.thumb=thumb(board.pages[0]);onSave&&onSave(board)}
 const toWorld=(cx,cy)=>{const r=cv.getBoundingClientRect();return [(cx-r.left-st.view.x)/st.view.z,(cy-r.top-st.view.y)/st.view.z]};
 /* options bar */
 function opts(){const o=root.querySelector('.wb-opts'),t=st.tool;let h='';
  if(['pen','hl','line','arrow','rect','ell','text'].includes(t))h+=`<div class="wb-sw" role="group" aria-label="Colour">${COLORS.map(c=>`<button class="wb-c${st.color===c?' on':''}" data-color="${c}" style="--c:${c}" aria-label="Colour ${c}"></button>`).join('')}</div>`;
  if(['pen','hl','line','arrow','rect','ell'].includes(t))h+=`<div class="wb-sw" role="group" aria-label="Thickness">${WIDTHS.map(w=>`<button class="wb-w${st.w===w?' on':''}" data-w="${w}" aria-label="Thickness ${w}"><i style="width:${w+4}px;height:${w+4}px"></i></button>`).join('')}</div>`;
  if(t==='line'||t==='arrow')h+=`<button class="wb-pill${st.dash?' on':''}" data-dash="1">Dashed (lane rope / route)</button>`;
  if(t==='note')h+=`<div class="wb-sw" role="group" aria-label="Note colour">${NOTE_COLORS.map(c=>`<button class="wb-c sq${st.note===c?' on':''}" data-note="${c}" style="--c:${c}" aria-label="Note colour"></button>`).join('')}</div><span class="wb-tip">Tap the board to add a note</span>`;
  if(t==='stamp')h+=`<div class="wb-st" role="group" aria-label="Stamps">${STAMPS.map(s=>`<button class="wb-stp${st.stamp===s[0]?' on':''}" data-stamp="${s[0]}" title="${s[1]}"><canvas width="56" height="40" data-prev="${s[0]}"></canvas><span>${s[1]}</span></button>`).join('')}</div>`;
  if(t==='select')h+=st.sel.length?`<button class="wb-pill" data-del="1">Delete selected</button><button class="wb-pill" data-dup="1">Duplicate</button><button class="wb-pill" data-front="1">Bring to front</button>`:'<span class="wb-tip">Tap something to select it, then drag to move. Drag on empty space to select several.</span>';
  if(t==='eraser')h+='<span class="wb-tip">Drag over anything to rub it out</span>';
  if(t==='hand')h+='<span class="wb-tip">Drag to move around the board</span>';
  o.innerHTML=h;o.querySelectorAll('canvas[data-prev]').forEach(c=>{const x=c.getContext('2d');drawStamp(x,c.dataset.prev,28,20,c.dataset.prev==='noodle'?.36:.62)});
  root.querySelectorAll('.wb-t').forEach(b=>b.classList.toggle('on',b.dataset.tool===t));cv.style.cursor={hand:'grab',select:'default',text:'text',eraser:'cell'}[t]||'crosshair'}
 function pages(){const p=root.querySelector('.wb-pages');p.innerHTML=board.pages.map((x,i)=>`<button class="wb-pg${i===st.pg?' on':''}" data-pg="${i}" aria-label="Page ${i+1}">${i+1}</button>`).join('')+`<button class="wb-pg add" data-addpg="1" aria-label="Add a page">+</button>${board.pages.length>1?`<button class="wb-pg del" data-delpg="1" title="Delete this page">${svg('<path d="M4 7h16M6 7l1 13h10l1-13"/>')}</button>`:''}`;root.querySelector('select[data-b=bg]').value=page().bg}
 /* text editing */
 let editing=null;
 function edit(it){editing=it;const s=st.view.z,r=cv.getBoundingClientRect(),sr=stage.getBoundingClientRect();
  ed.hidden=false;ed.value=it.text||'';const isN=it.t==='note';
  Object.assign(ed.style,{left:(r.left-sr.left+st.view.x+it.x*s)+'px',top:(r.top-sr.top+st.view.y+it.y*s)+'px',width:((isN?it.w:Math.max(260,bbox(it).w+40))*s)+'px',height:((isN?it.h:Math.max(60,bbox(it).h+20))*s)+'px',fontSize:((isN?22:it.s)*s)+'px',background:isN?it.bg:'rgba(255,255,255,.9)',color:isN?'#1d2b36':it.c,padding:(isN?14*s:2)+'px'});
  it._hide=true;ed.focus();ed.select();draw()}
 function endEdit(){if(!editing)return;const it=editing;editing=null;delete it._hide;it.text=ed.value;ed.hidden=true;if(!it.text.trim()&&page().items.includes(it))page().items.splice(page().items.indexOf(it),1);draw();changed()}
 ed.addEventListener('blur',endEdit);ed.addEventListener('keydown',e=>{if(e.key==='Escape'){ed.blur()}e.stopPropagation()});
 /* pointer handling */
 const ptrs=new Map();let live=null,act=null,start=null,pinch=null,lastTap={t:0,x:0,y:0};
 const top=(x,y)=>{const its=page().items;for(let i=its.length-1;i>=0;i--)if(hit(its[i],x,y,8/st.view.z))return its[i];return null};
 cv.addEventListener('mousedown',e=>e.preventDefault());
 cv.addEventListener('pointerdown',e=>{if(editing){endEdit();return}cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===2){live=null;act=null;const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,view:{...st.view}};draw();return}
  const [x,y]=toWorld(e.clientX,e.clientY);start={x,y,cx:e.clientX,cy:e.clientY,view:{...st.view}};const t=e.button===1||(e.button===0&&spaceDown)?'hand':st.tool;
  const now=Date.now();const dbl=now-lastTap.t<350&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<20;lastTap={t:now,x:e.clientX,y:e.clientY};
  if(dbl){const it=top(x,y);if(it&&(it.t==='note'||it.t==='text')){edit(it);act=null;return}}
  if(t==='hand'){act='pan';return}
  if(t==='pen'||t==='hl'){push();live={t:'path',c:st.color,w:st.w,hl:t==='hl',p:[x,y]};act='draw';return}
  if(['line','arrow','rect','ell'].includes(t)){push();live={t,c:st.color,w:st.w,x1:x,y1:y,x2:x,y2:y,dash:st.dash&&(t==='line'||t==='arrow')};act='shape';return}
  if(t==='eraser'){push();act='erase';erase(x,y);return}
  if(t==='note'){push();const it={t:'note',x:x-110,y:y-80,w:220,h:160,bg:st.note,text:''};page().items.push(it);draw();edit(it);changed();act=null;return}
  if(t==='text'){const ex=top(x,y);if(ex&&ex.t==='text'){edit(ex);return}push();const it={t:'text',x,y:y-14,s:34,c:st.color,text:''};page().items.push(it);edit(it);act=null;return}
  if(t==='stamp'){push();page().items.push({t:'stamp',k:st.stamp,x,y,s:1});draw();changed();act=null;return}
  if(t==='select'){const it=top(x,y);if(it){if(!st.sel.includes(it))st.sel=[it];push();act='move'}else{st.sel=[];act='marquee';live={t:'rect',c:'#03bedb',w:2/st.view.z,x1:x,y1:y,x2:x,y2:y}}opts();draw()}});
 cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&ptrs.size>=2){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,r=cv.getBoundingClientRect();const z=Math.max(.15,Math.min(6,pinch.view.z*d/pinch.d));const wx=(pinch.cx-r.left-pinch.view.x)/pinch.view.z,wy=(pinch.cy-r.top-pinch.view.y)/pinch.view.z;st.view={z,x:cx-r.left-wx*z,y:cy-r.top-wy*z};draw();return}
  if(!act)return;const [x,y]=toWorld(e.clientX,e.clientY);
  if(act==='pan'){st.view.x=start.view.x+e.clientX-start.cx;st.view.y=start.view.y+e.clientY-start.cy;draw();return}
  if(act==='draw'){const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];evs.forEach(ev=>{const [px,py]=toWorld(ev.clientX,ev.clientY);const p=live.p;if(Math.hypot(px-p[p.length-2],py-p[p.length-1])>1.2/st.view.z)p.push(Math.round(px*10)/10,Math.round(py*10)/10)});draw();return}
  if(act==='shape'||act==='marquee'){live.x2=x;live.y2=y;if(e.shiftKey&&act==='shape'){if(live.t==='rect'||live.t==='ell'){const d=Math.max(Math.abs(x-live.x1),Math.abs(y-live.y1));live.x2=live.x1+Math.sign(x-live.x1)*d;live.y2=live.y1+Math.sign(y-live.y1)*d}}draw();return}
  if(act==='erase'){erase(x,y);return}
  if(act==='move'){const dx=x-start.x,dy=y-start.y;st.sel.forEach(it=>moveItem(it,dx,dy));start.x=x;start.y=y;draw()}});
 const up=e=>{ptrs.delete(e.pointerId);if(pinch){if(ptrs.size<2)pinch=null;return}
  if(act==='draw'&&live){page().items.push(live);changed()}
  if(act==='shape'&&live){if(Math.hypot(live.x2-live.x1,live.y2-live.y1)>4)page().items.push(live);else st.undo.pop();changed()}
  if(act==='marquee'&&live){const b={x:Math.min(live.x1,live.x2),y:Math.min(live.y1,live.y2),w:Math.abs(live.x2-live.x1),h:Math.abs(live.y2-live.y1)};st.sel=page().items.filter(it=>{const q=bbox(it);return q.x>=b.x&&q.y>=b.y&&q.x+q.w<=b.x+b.w&&q.y+q.h<=b.y+b.h});opts()}
  if(act==='move'||act==='erase')changed();live=null;act=null;draw()};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 function erase(x,y){const its=page().items,tol=14/st.view.z;for(let i=its.length-1;i>=0;i--)if(hit(its[i],x,y,tol)){its.splice(i,1);draw()}}
 cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();if(e.ctrlKey||e.metaKey){const z=Math.max(.15,Math.min(6,st.view.z*Math.exp(-e.deltaY*.0018)));const wx=(e.clientX-r.left-st.view.x)/st.view.z,wy=(e.clientY-r.top-st.view.y)/st.view.z;st.view={z,x:e.clientX-r.left-wx*z,y:e.clientY-r.top-wy*z}}else{st.view.x-=e.deltaX;st.view.y-=e.deltaY}draw()},{passive:false});
 cv.addEventListener('dblclick',e=>{const [x,y]=toWorld(e.clientX,e.clientY);const it=top(x,y);if(it&&(it.t==='note'||it.t==='text'))edit(it)});
 /* buttons */
 function zoom(f){const z=Math.max(.15,Math.min(6,st.view.z*f)),cx=W/2,cy=H/2,wx=(cx-st.view.x)/st.view.z,wy=(cy-st.view.y)/st.view.z;st.view={z,x:cx-wx*z,y:cy-wy*z};draw()}
 function undo(){const u=st.undo.pop();if(!u)return;st.pg=u.pg;st.redo.push({pg:u.pg,s:snap()});page().items=JSON.parse(u.s);st.sel=[];pages();draw();changed()}
 function redo(){const r=st.redo.pop();if(!r)return;st.pg=r.pg;st.undo.push({pg:r.pg,s:snap()});page().items=JSON.parse(r.s);st.sel=[];pages();draw();changed()}
 function png(){const c=document.createElement('canvas');c.width=FW;c.height=FH;renderPage(c.getContext('2d'),page(),FW,FH,{x:0,y:0,z:1},null);const a=document.createElement('a');a.download=(board.title||'whiteboard').replace(/[^\w\- ]+/g,'')+' page '+(st.pg+1)+'.png';a.href=c.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove()}
 function closeB(){endEdit();persist();window.removeEventListener('resize',onRs);document.removeEventListener('keydown',key);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});root.remove();document.documentElement.style.overflow=''}
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!root.contains(b))return;const d=b.dataset;
  if(d.tool){st.tool=d.tool;if(d.tool==='hl'&&st.color===COLORS[0])st.color='#fee003';if(d.tool==='pen'&&st.color==='#fee003')st.color=COLORS[0];if(d.tool!=='select')st.sel=[];opts();draw();return}
  if(d.color){st.color=d.color;st.sel.forEach(it=>{if('c' in it)it.c=d.color});opts();draw();if(st.sel.length)changed();return}
  if(d.w){st.w=+d.w;opts();return}if(d.note){st.note=d.note;st.sel.forEach(it=>{if(it.t==='note')it.bg=d.note});opts();draw();return}
  if(d.stamp){st.stamp=d.stamp;opts();return}if(d.dash){st.dash=!st.dash;opts();return}
  if(d.del){push();page().items=page().items.filter(it=>!st.sel.includes(it));st.sel=[];opts();draw();changed();return}
  if(d.dup){push();const cp=st.sel.map(it=>{const c=JSON.parse(JSON.stringify(it));moveItem(c,24,24);return c});page().items.push(...cp);st.sel=cp;draw();changed();return}
  if(d.front){page().items=page().items.filter(it=>!st.sel.includes(it)).concat(st.sel);draw();changed();return}
  if(d.pg){endEdit();st.pg=+d.pg;st.sel=[];pages();draw();return}
  if(d.addpg){board.pages.push({bg:page().bg,items:[]});st.pg=board.pages.length-1;st.sel=[];pages();draw();changed();return}
  if(d.delpg){if(!confirm('Delete page '+(st.pg+1)+'?'))return;board.pages.splice(st.pg,1);st.pg=Math.max(0,st.pg-1);st.undo=[];pages();draw();changed();return}
  const a=d.b;if(a==='close')return closeB();if(a==='undo')return undo();if(a==='redo')return redo();if(a==='zin')return zoom(1.25);if(a==='zout')return zoom(.8);if(a==='fit')return fit();if(a==='png')return png();
  if(a==='clear'){if(!page().items.length||!confirm('Clear everything on this page?'))return;push();page().items=[];st.sel=[];draw();changed();return}
  if(a==='full'){if(document.fullscreenElement)document.exitFullscreen();else root.requestFullscreen&&root.requestFullscreen().catch(()=>{});setTimeout(size,250)}});
 root.querySelector('select[data-b=bg]').addEventListener('change',e=>{push();page().bg=e.target.value;draw();changed()});
 root.querySelector('.wb-title').addEventListener('change',changed);
 let spaceDown=false;
 function key(e){if(editing||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return}if((e.ctrlKey||e.metaKey)&&k==='y'){e.preventDefault();redo();return}
  if(k===' '){spaceDown=true;e.preventDefault();return}
  if((k==='delete'||k==='backspace')&&st.sel.length){push();page().items=page().items.filter(it=>!st.sel.includes(it));st.sel=[];opts();draw();changed();return}
  if(k==='escape'){if(st.sel.length){st.sel=[];opts();draw()}else closeB();return}
  const t=tools.find(x=>x[2].toLowerCase()===k);if(t&&!e.ctrlKey&&!e.metaKey){st.tool=t[0];opts();draw()}}
 document.addEventListener('keydown',key);document.addEventListener('keyup',e=>{if(e.key===' ')spaceDown=false});
 const onRs=()=>{size();fit()};window.addEventListener('resize',onRs);
 opts();pages();size();fit();setTimeout(()=>{const h=root.querySelector('.wb-hint');if(h)h.classList.add('gone')},7000);
 root._st=st;root._board=board; // for tests
 return root}};
})();
