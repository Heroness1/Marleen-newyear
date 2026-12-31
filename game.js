/* Kelkkamäki: Lure ja Marleen laskevat joulupukin reellä.
   Fysiikka 120 askelta sekunnissa, piirto näytön tahdissa ja askelten välistä interpoloituna. */
{
const K=window.KORTTI, {$,sfx,say,hush,HAND}=K, R=(a,b)=>a+Math.random()*(b-a), cl=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const root=$('#slope'), cv=$('#slopeCanvas'), g=cv.getContext('2d');
const LEN=25000, STEP=1/120, GRAV=2350, JUMP=-830, JUMP2=-690;

/* ---------- Kuvat: vektorit muutetaan kerran bittikartoiksi, jotta piirto on kevyttä ---------- */
const DEF={
  hg:$('#sg').outerHTML, ball:$('#ball').outerHTML, tr:$('#tr').outerHTML, rd:$('#rd').outerHTML, lamp:$('#lamp').outerHTML};
const inner=q=>{const n=$(q).cloneNode(true);n.querySelectorAll('.stick').forEach(e=>e.remove());return n.innerHTML};
const poro=inner('#poro>svg'), norppa=inner('#norppa>svg');
const BODY=`<defs><linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4525f"/><stop offset="1" stop-color="#b3213f"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#f2a71f"/></linearGradient></defs>
<path d="M14 112H196Q230 112 230 84Q229 64 212 68Q202 72 208 82" fill="none" stroke="url(#gold)" stroke-width="8" stroke-linecap="round"/><path d="M62 94V110M150 94V110" stroke="#d98e1b" stroke-width="7" stroke-linecap="round"/>
<path d="M16 30Q8 10 26 8Q44 8 48 34Q58 50 100 50H146Q166 48 176 30Q186 8 208 14Q226 22 216 46Q202 92 164 96H60Q24 92 16 30Z" fill="url(#red)"/><path d="M28 60Q38 88 64 88H160Q186 86 200 62" fill="none" stroke="#ffd45e" stroke-width="3.500" stroke-linecap="round" opacity=".9"/>
<path d="M12 28Q0 6 22 0Q46 -2 54 28Q62 42 100 42H144Q162 40 170 24Q182 2 208 6Q232 12 224 34Q218 44 208 40Q212 24 202 22Q190 20 182 36Q170 56 146 58H98Q54 58 44 38Q38 18 28 18Q22 20 26 32Q22 42 12 28Z" fill="#fff"/><path d="M54 28Q62 42 100 42H144Q162 40 170 24L176 32Q166 50 146 51H98Q62 51 50 34Z" fill="#dfeafa"/>`;
const GIFTS=`<g><rect x="16" y="4" width="38" height="44" rx="6" fill="#35c3a0"/><rect x="31" y="4" width="8" height="44" fill="#fff"/><path d="M35 4Q20 -14 16 -2Q18 6 35 4Q50 -14 54 -2Q52 6 35 4Z" fill="#fff"/><rect x="4" y="22" width="26" height="30" rx="5" fill="#8f7bea"/><rect x="14" y="22" width="6" height="30" fill="#ffe27a"/></g>`;
const seat=(s,x,y,w)=>`<svg x="${x}" y="${y}" width="${w}" height="${w*1.19}" viewBox="0 0 200 238" overflow="visible">${s}</svg>`;
// koko reki yhtenä kuvana korttisivulle
K.sleigh=()=>`<svg viewBox="-6 -84 250 204" aria-hidden="true">${GIFTS}${seat(poro,40,-66,100)}${seat(norppa,112,-60,98)}${BODY}<text x="112" y="77" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="17" fill="#fff">Lure &amp; Marleen</text></svg>`;
const snowmanSvg=K.SM.join('');
const ART={ // [svg, leveys, korkeus, viewBox]
  body:[GIFTS+'',250,130,'-6 -14 250 130'], front:[BODY,250,130,'-6 -14 250 130'],
  poro:[poro,100,119,'0 0 200 238'], norppa:[norppa,98,117,'0 0 200 238'],
  rock:[`<defs><linearGradient id="rk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a7b6d6"/><stop offset="1" stop-color="#5a6b96"/></linearGradient></defs><path d="M4 58Q2 36 18 26Q26 8 46 10Q66 10 72 28Q88 38 86 58Z" fill="url(#rk)"/><path d="M52 58L58 38L74 32Q88 40 86 58Z" fill="#4d5d87" opacity=".5"/><path d="M14 30Q22 6 46 8Q68 8 74 28Q66 36 58 28Q48 36 40 28Q30 38 14 30Z" fill="#fff"/><path d="M40 28Q48 36 58 28Q66 36 74 28L71 22Q62 28 56 22Q46 28 40 24Z" fill="#d5e4fa"/>`,90,60,'0 0 90 60'],
  log:[`<defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b57a50"/><stop offset="1" stop-color="#6d4229"/></linearGradient></defs><rect x="10" y="12" width="98" height="38" rx="19" fill="url(#lg)"/><path d="M28 36H70M46 44H92M60 28H98" stroke="#5a3520" stroke-width="2.500" stroke-linecap="round" opacity=".5"/><ellipse cx="22" cy="31" rx="15" ry="19" fill="#f0cf9f"/><ellipse cx="22" cy="31" rx="9.500" ry="12.500" fill="none" stroke="#c48f5c" stroke-width="2.500"/><ellipse cx="22" cy="31" rx="4" ry="5.500" fill="none" stroke="#c48f5c" stroke-width="2.500"/><path d="M20 12Q28 2 44 6Q60 -2 76 5Q94 0 104 14Q110 24 98 23Q90 16 82 22Q72 28 62 20Q50 28 40 19Q26 22 20 12Z" fill="#fff"/>`,116,52,'0 0 116 52'],
  snowman:[snowmanSvg,72,113,'0 0 150 236'],
  ball:[`<circle cx="50" cy="50" r="46" fill="url(#ball)" stroke="#7fa3da" stroke-width="5"/><g fill="none" stroke="#a9c2e6" stroke-width="4" stroke-linecap="round" opacity=".75"><path d="M26 34Q34 20 50 20M70 72Q80 62 80 48M30 66Q36 74 46 77"/></g><g fill="#c4d7f1"><circle cx="58" cy="40" r="5"/><circle cx="38" cy="50" r="3.500"/><circle cx="60" cy="62" r="4"/></g>`,72,72,'0 0 100 100'],
  tree:['<g transform="translate(66 152)">'+$('#tree').innerHTML+'</g>',132,160,'0 0 132 160'],
  star:[K.STAR.replace(/^<svg[^>]*>|<\/svg>$/g,''),46,46,'0 0 100 100'],
  mug:[`<defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8dba"/><stop offset="1" stop-color="#d6246e"/></linearGradient></defs><path d="M66 44Q92 40 90 62Q88 82 64 80" fill="none" stroke="#d6246e" stroke-width="9"/><path d="M12 36H72V74Q72 94 52 94H32Q12 94 12 74Z" fill="url(#mg)"/><ellipse cx="42" cy="36" rx="30" ry="9" fill="#6d3f2c"/><rect x="24" y="24" width="17" height="14" rx="5" fill="#fff"/><rect x="42" y="27" width="16" height="13" rx="5" fill="#ffeef5"/><path d="M32 16q-6-7 0-13M50 16q-6-7 0-13" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>${K.EYE(32,60,4.500)}${K.EYE(53,60,4.500)}<path d="M38 69Q42 74 47 69" fill="none" stroke="#2a1a33" stroke-width="3" stroke-linecap="round"/>`,50,50,'0 0 96 98'],
  ramp:[`<defs><linearGradient id="rp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#a9c8f0"/></linearGradient></defs><path d="M0 62Q70 58 128 12Q134 8 134 16V62Z" fill="url(#rp)"/><path d="M0 62Q70 58 128 12" fill="none" stroke="#ff5f9b" stroke-width="7" stroke-linecap="round"/><g fill="none" stroke="#ff8dba" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M70 54l10-8 2 12M96 44l12-9 1 14"/></g>`,136,64,'0 0 136 64'],
  house:['<g transform="translate(-470 -70)">'+$('#house').innerHTML+'</g>',170,184,'0 0 170 184'],
  gate:[`<defs><pattern id="cn" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#fff"/><rect width="8" height="16" fill="#e23a5c"/></pattern></defs><rect x="12" y="40" width="14" height="212" rx="7" fill="url(#cn)"/><rect x="194" y="40" width="14" height="212" rx="7" fill="url(#cn)"/><path d="M6 40Q110 4 214 40V86Q110 50 6 86Z" fill="#d6246e"/><path d="M6 86Q110 50 214 86V78Q110 42 6 78Z" fill="#a81453"/><path d="M0 40Q6 26 24 30Q60 10 110 12Q160 10 196 30Q214 26 220 40Q210 50 196 42Q160 26 110 26Q60 26 24 42Q10 50 0 40Z" fill="#fff"/><circle cx="19" cy="36" r="12" fill="#ffd84d"/><circle cx="201" cy="36" r="12" fill="#ffd84d"/>`,220,252,'0 0 220 252']};
const S={};let AT=.2,k=1,scale=1,VW=600,VH=900,dpr=1,maxD=2,imgs=null;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
async function load(){
  if(imgs)return;const o={};
  await Promise.all(Object.entries(ART).map(([n,[s,w,h,vb]])=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(o[n]=i);i.onerror=()=>ok();
    const used=Object.entries(DEF).filter(([id])=>s.includes(`url(#${id==='hg'?'sg':id})`)).map(e=>e[1]).join('');
    i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w*3}" height="${h*3}" viewBox="${vb}"><defs>${used}</defs>${s}</svg>`)})));
  imgs=o;
}
function raster(){
  for(const n in ART){const[,w,h]=ART[n],c=mk(w*k,h*k);if(imgs[n])c.getContext('2d').drawImage(imgs[n],0,0,c.width,c.height);S[n]={c,w,h}}
  const x=S.front.c.getContext('2d');x.scale(k,k);x.fillStyle='#fff';x.font='600 17px Fredoka,"Trebuchet MS",sans-serif';x.textAlign='center';x.fillText('Lure & Marleen',118,91);
  const y=S.gate.c.getContext('2d');y.scale(k,k);y.fillStyle='#fff';y.font='600 27px Fredoka,"Trebuchet MS",sans-serif';y.textAlign='center';y.fillText('MAALI',110,61);
  const d=mk(24*k,24*k),q=d.getContext('2d'),r=q.createRadialGradient(12*k,12*k,0,12*k,12*k,12*k);r.addColorStop(0,'#fff');r.addColorStop(.45,'#fffffff0');r.addColorStop(1,'#ffffff00');q.fillStyle=r;q.fillRect(0,0,d.width,d.height);S.dot={c:d,w:24,h:24};
  const e=mk(24*k,24*k),q2=e.getContext('2d'),r2=q2.createRadialGradient(12*k,12*k,0,12*k,12*k,12*k);r2.addColorStop(0,'#fff');r2.addColorStop(.35,'#ffd84d');r2.addColorStop(1,'#ffd84d00');q2.fillStyle=r2;q2.fillRect(0,0,e.width,e.height);S.spk={c:e,w:24,h:24};
  // kaukaiset vuoret ja metsä toistuvina laattoina
  const tile=(w,h,f)=>{const c=mk((w+4)*k,h*k),t=c.getContext('2d');t.scale(c.width/(w+4),c.height/h);f(t,w,h);return{c,w,h}};
  const P=(t,w,h,base,amps,f1,f2)=>{t.beginPath();t.moveTo(0,h);for(let i=0;i<=w+8;i+=8){let y=base;for(const[a,n,p]of amps)y+=a*Math.sin(i/w*6.28318*n+p);t.lineTo(i,y)}t.lineTo(w+8,h);t.closePath();const G=t.createLinearGradient(0,base-60,0,h);G.addColorStop(0,f1);G.addColorStop(1,f2);t.fillStyle=G;t.fill()};
  S.far=tile(900,420,(t,w,h)=>P(t,w,h,110,[[44,2,0],[24,5,1],[9,11,2]],'#dfe5fb','#a9b6e4'));
  S.wood=tile(1100,430,(t,w,h)=>{P(t,w,h,150,[[22,2,1],[12,5,0]],'#cfe0fa','#b4cbf0');let z=5;const r=()=>(z=z*16807%2147483647)/2147483647;
    for(let i=0;i<17;i++){const x=(i+.2+r()*.6)*w/17,s=.42+r()*.34,y=150+22*Math.sin(x/w*12.566+1)+12*Math.sin(x/w*31.416)+10;if(x>50&&x<w-50&&imgs.tree){t.globalAlpha=.86;t.drawImage(imgs.tree,x-66*s,y-152*s,132*s,160*s)}}t.globalAlpha=1;});
}
function size(){
  const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;
  VW=cl(w,640,1040);scale=w/VW;if(h/scale<540){scale=h/540;VW=w/scale}VH=h/scale;AT=VW<760?.25:.2;dpr=Math.min(devicePixelRatio||1,maxD);
  cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);k=scale*dpr;if(imgs)raster();makeFlakes();
}

/* ---------- Mäki ---------- */
const flat=x=>cl((LEN+500-x)/900,0,1);
const ground=x=>{const m=Math.min(x,LEN+500),e=flat(x);return .17*m+(27*Math.sin(x*.0042)+13*Math.sin(x*.0097+1.300))*cl(x/500,0,1)*e};
const incl=x=>(ground(x+4)-ground(x-4))/8;

/* ---------- Tila ---------- */
let st='off',p,prev,cam,pcam,objs,parts,nextX,lastKind,score,lives,inv,shake,held,buffer,coyote,jumps,time,endT,warn,best=0,track=null,raf=0,last=0,acc=0,slowN=0,frames=0,flakes=[],squash=0,bob=0,bobV=0,runT=0;
try{best=+localStorage.getItem('kelkka-paras')||0}catch(e){}
const pool=[];
function puff(x,y,n,s=1,kind='dot',vx=0){for(let i=0;i<n&&parts.length<170;i++){const o=pool.pop()||{};o.x=x+R(-8,8);o.y=y+R(-6,2);o.vx=vx+R(-150,150)*s;o.vy=R(-260,-20)*s;o.r=R(5,13)*s;o.l=o.m=R(.35,.8);o.k=kind;parts.push(o)}}
function makeFlakes(){flakes=[...Array(Math.round(cl(VW*VH/11000,34,80)))].map(()=>({x:R(0,VW),y:R(0,VH),z:R(.4,1.300)}))}
function reset(){
  p={x:0,y:ground(0),vx:0,vy:0,a:0,on:true};prev={...p};cam={x:-VW*AT,y:ground(0)-VH*.6};pcam={...cam};objs=[];parts=[];nextX=1150;lastKind='';score=0;lives=3;inv=0;shake=0;held=false;buffer=0;coyote=0;jumps=0;time=0;endT=0;warn=null;runT=0;
  for(let i=0;i<6;i++)star(560+i*62,40);
  objs.push({t:'gate',x:LEN,w:0,h:0},{t:'house',x:LEN+560,w:0,h:0});hud();
}
const star=(x,h)=>objs.push({t:'star',x,h,ph:Math.random()*6});
const arc=(x,w,top,n)=>{for(let i=0;i<n;i++){const u=i/(n-1)*2-1;star(x+u*w,top*(1-u*u)+52)}};
const ob=(t,x)=>{const d={rock:[90,46],log:[104,40],snowman:[56,96]}[t];objs.push({t,x,w:d[0],h:d[1]})};
function spawn(){
  while(nextX<cam.x+VW+260&&nextX<LEN-1000){
    const q=p.x/LEN,v=Math.max(p.vx,330),air=v*.72;let len=0,kinds=['rock','log','snowman','ramp','roll','stars'];
    if(q>.12)kinds.push('chase','pair');if(q>.26)kinds.push('lob','roll','chase');if(q>.55)kinds.push('pair','lob');
    let c;do c=kinds[Math.random()*kinds.length|0];while(c===lastKind);lastKind=c;const x=nextX;
    if(c==='rock'||c==='log'||c==='snowman'){ob(c,x);arc(x,air*.5,118,5);len=90}
    if(c==='pair'){ob('rock',x);ob('rock',x+60);arc(x+30,air*.5,128,6);len=150}
    if(c==='stars'){const n=5+Math.random()*3|0;for(let i=0;i<n;i++)star(x+i*62,40);len=n*62-120;if(Math.random()<.22&&lives<3){objs.push({t:'mug',x:x+n*62+50,h:120,ph:0});len+=120}}
    if(c==='ramp'){objs.push({t:'ramp',x,w:136,h:60});arc(x+v*.62+60,v*.46,200,7);ob('log',x+v*.5+40);ob('rock',x+v*.5+150);len=v*1.150}
    if(c==='roll'){objs.push({t:'roll',x:x+140,w:58,h:50,r:30,v:-70-90*q,rot:0});len=150}
    if(c==='chase'){objs.push({t:'cue',x:x-VW*.8,go:'chase'});len=v*1.900}
    if(c==='lob'){objs.push({t:'cue',x:x-VW*.8,go:'lob'});len=v*1.500}
    nextX+=len+v*R(1.450,1.900)*(1-.24*q);
  }
}
function cue(o){
  warn={k:o.go,t:1};sfx('warn');
  if(o.go==='chase')objs.push({t:'roll',x:p.x-VW*AT-150,w:52,h:56,r:34,chase:true,wait:.6,v:0,rot:0});
  else for(let i=0;i<2;i++)objs.push({t:'lob',x:p.x+VW*1.100+i*250,h:206,w:34,r:24,v:-130,rot:0});
}
function jump(){
  if(p.on||coyote>0){p.vy=JUMP+Math.min(0,p.vy)*.4;p.on=false;coyote=0;jumps=1;squash=-.16;sfx('hop',1.050,.7);sfx('jingle',R(.96,1.080));puff(p.x-20,p.y,7,.8,'dot',p.vx*.4);return true}
  if(jumps===1){p.vy=JUMP2;jumps=2;squash=-.12;sfx('hop',1.350,.6);puff(p.x,p.y+6,8,.7,'spk',p.vx*.7);return true}
  return false;
}
function hit(o){
  if(inv>0)return;o.dead=true;lives--;inv=1.700;shake=.34;p.vx*=.52;sfx('bump');buzz(60);puff(o.x,ground(o.x)-(o.t==='lob'?o.h:24),20,1.250);hud();
  if(lives<=0){st='over';endT=0;say('v5c')}
}
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
function step(dt){
  time+=dt;prev.x=p.x;prev.y=p.y;prev.a=p.a;pcam.x=cam.x;pcam.y=cam.y;
  const q=cl(p.x/LEN,0,1),run=st==='run',done=st==='done';if(run)runT+=dt;
  const sl=incl(p.x),want=run?345+165*q+(sl-.17)*280:done?Math.max(0,(LEN+330-p.x)*1.500):0;
  p.vx+=(want-p.vx)*dt*(run?1.700:st==='over'?2.600:3);p.x+=p.vx*dt;
  if(buffer>0){buffer-=dt;if(run&&jump())buffer=0}
  if(coyote>0)coyote-=dt;
  const gy=ground(p.x);
  if(p.on){
    const f=p.y+p.vy*dt+.5*GRAV*dt*dt;
    if(gy-f>1.800){p.on=false;coyote=.09;p.y=f;p.vy+=GRAV*dt}
    else{p.y=gy;p.vy=incl(p.x)*p.vx;jumps=0}
  }else{
    if(!held&&p.vy<-360)p.vy=-360;
    p.vy+=GRAV*dt;p.y+=p.vy*dt;
    if(p.y>=gy){const v=p.vy-incl(p.x)*p.vx;p.y=gy;p.on=true;p.vy=incl(p.x)*p.vx;jumps=0;if(v>240){squash=cl(v/4200,.06,.2);bobV+=v*.16;puff(p.x,gy,cl(v/70|0,4,14),.8,'dot',p.vx*.5);sfx('plop',.7,cl(v/1600,.15,.5))}}
  }
  const ta=p.on?Math.atan(incl(p.x+10)):cl(Math.atan2(p.vy,Math.max(p.vx,200))*.42,-.42,.42);p.a+=(ta-p.a)*Math.min(1,dt*(p.on?16:7));
  squash+=(0-squash)*Math.min(1,dt*11);bobV+=(-bob*420-bobV*15)*dt;bob+=bobV*dt;bob=cl(bob,-9,13);
  cam.x=p.x-VW*AT-(done?cl((p.x-LEN+300)/600,0,1)*VW*.22:0);const lift=Math.min(0,p.y-gy)*.22;cam.y+=(lerp(ground(p.x+110),gy,.35)+lift-VH*.6-cam.y)*Math.min(1,dt*6.500);
  if(inv>0)inv-=dt;if(shake>0)shake-=dt;if(warn&&(warn.t-=dt)<=0)warn=null;
  if(p.on&&p.vx>120&&Math.random()<dt*46)puff(p.x-88,ground(p.x-88)+2,1,.55,'dot',p.vx*.35);
  const above=x=>ground(x)-p.y;
  for(let i=objs.length-1;i>=0;i--){const o=objs[i];
    if(o.dead||o.x<cam.x-420&&!o.chase){objs[i]=objs[objs.length-1];objs.pop();continue}
    if(o.t==='cue'){if(run&&p.x>o.x-VW*.02){o.dead=true;cue(o)}continue}
    if(o.t==='roll'){if(o.wait>0){o.wait-=dt;o.x+=p.vx*dt;continue}if(o.chase)o.v=Math.max(p.vx,300)+320;if(run||o.chase)o.x+=o.v*dt;o.rot+=o.v*dt/o.r;if(o.x>cam.x+VW+300){o.dead=true;continue}}
    if(o.t==='lob'&&run){o.x+=o.v*dt;o.rot-=dt*7}
    if(!run||o.x>p.x+260)continue;
    const dx=o.x-p.x;
    if(o.t==='star'||o.t==='mug'){const dy=o.h-(above(o.x)+48);if(Math.abs(dx)<70&&Math.abs(dy)<64){o.dead=true;if(o.t==='star'){score++;sfx('catch',1+(score%8)*.06,.8)}else{lives=Math.min(3,lives+1);sfx('chime')}puff(o.x,ground(o.x)-o.h,6,.7,'spk',p.vx*.5);hud()}continue}
    if(o.t==='ramp'){if(!o.used&&p.on&&dx<-18&&dx>-90){o.used=true;p.on=false;p.vy=-860;held=true;jumps=1;squash=-.18;sfx('whoosh',1.250,.8);sfx('jingle')}continue}
    if(o.t==='lob'){const a=above(o.x);if(Math.abs(dx)<o.w/2+44&&o.h-o.r*.7<a+96&&o.h+o.r*.7>a)hit(o);continue}
    if(o.w&&Math.abs(dx)<o.w*.36+44&&above(o.x)<o.h*.74)hit(o);
  }
  for(let i=parts.length-1;i>=0;i--){const o=parts[i];o.l-=dt;if(o.l<=0){pool.push(o);parts[i]=parts[parts.length-1];parts.pop();continue}o.vy+=700*dt;o.x+=o.vx*dt;o.y+=o.vy*dt}
  const fx=p.vx*.5;for(const f of flakes){f.x-=(fx*f.z+20)*dt;f.y+=(70+60*f.z)*dt;if(f.x<-14)f.x+=VW+28;if(f.y>VH+14){f.y-=VH+28;f.x=R(0,VW)}}
  if(run){spawn();if(p.x>=LEN){st='done';endT=0;finish()}}
  if((st==='over'||done)&&endT>=0){endT+=dt;if(endT>(done?2.600:1.300)){endT=-1;panel(done?'done':'over')}}
}
function finish(){
  sfx('win');sfx('firework',1,.8);setTimeout(()=>st==='done'&&sfx('firework',1.120,.6),700);setTimeout(()=>st==='done'&&say('v5b'),900);buzz(30);
  for(let i=0;i<4;i++)setTimeout(()=>{if(st!=='done')return;const x=cam.x+VW*R(.15,.85),y=cam.y+VH*R(.12,.4);for(let a=0;a<30;a++){const o=pool.pop()||{},t=a/30*6.283,s=a%2?40/92:1;o.x=x;o.y=y;o.vx=Math.cos(t)*260*s;o.vy=Math.sin(t)*260*s-120;o.r=11;o.l=o.m=1.200;o.k='spk';parts.push(o)}},i*430);
}

/* ---------- Piirto ---------- */
const spr=(s,x,y,sx=1,sy=sx)=>g.drawImage(s.c,x,y,s.w*sx,s.h*sy);
function layer(s,f,x,y){let o=-((x*f)%s.w);if(o>0)o-=s.w;for(;o<VW;o+=s.w)g.drawImage(s.c,o,y,s.w+4,s.h)}
const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
function draw(al){
  const px=lerp(prev.x,p.x,al),py=lerp(prev.y,p.y,al),pa=lerp(prev.a,p.a,al);let cx=lerp(pcam.x,cam.x,al),cy=lerp(pcam.y,cam.y,al);
  if(shake>0&&!K.calm){cx+=Math.sin(time*91)*shake*16;cy+=Math.cos(time*77)*shake*14}
  g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,VW,VH);
  const hz=VH*.6;layer(S.far,.08,cx,hz-250);layer(S.wood,.28,cx,hz-190);
  // puut mäen takana
  const T0=Math.floor((cx-150)/230);for(let i=T0;i*230<cx+VW+150;i++){const h=hash(i);if(h<.26)continue;const x=i*230+h*110,s=.72+hash(i+9)*.5;if(x>LEN+380&&x<LEN+760)continue;spr(S.tree,x-cx-66*s,ground(x)-cy-146*s+5,s)}
  // mäki
  const y0=ground(cx)-cy;g.beginPath();g.moveTo(0,VH);g.lineTo(0,y0);for(let x=0;x<=VW+14;x+=14)g.lineTo(x,ground(cx+x)-cy);g.lineTo(VW+14,VH);g.closePath();g.fillStyle=G1;g.fill();
  g.lineWidth=5;g.strokeStyle='#fff';g.stroke();
  // kerrokset lumessa
  for(let j=0;j<2;j++){const off=64+j*92;g.beginPath();g.moveTo(0,VH);for(let x=0;x<=VW+28;x+=28)g.lineTo(x,ground(cx+x)-cy+off+12*Math.sin((cx+x)*.006+j*2));g.lineTo(VW+28,VH);g.closePath();g.fillStyle=j?'#c9ddf7':'#dfebfc';g.fill()}
  // esteet
  for(const o of objs){if(o.dead)continue;const x=o.x-cx;if(x<-260||x>VW+260)continue;const y=ground(o.x)-cy;
    if(o.t==='star'){const b=Math.sin(time*4+o.ph)*5;spr(S.star,x-23,y-o.h-23+b);continue}
    if(o.t==='mug'){spr(S.mug,x-25,y-o.h-25+Math.sin(time*4)*6);continue}
    if(o.t==='gate'){spr(S.gate,x-110,y-238);continue}
    if(o.t==='house'){spr(S.house,x-116,y-236,1.350);continue}
    if(o.t==='roll'||o.t==='lob'){if(o.wait>0)continue;const c=o.t==='roll'?y-o.r+4:y-o.h;if(o.t==='lob')shadow(x,y,22,.2);else shadow(x,y+2,o.r*.9,.3);g.save();g.translate(x,c);g.rotate(o.rot);g.drawImage(S.ball.c,-o.r,-o.r,o.r*2,o.r*2);g.restore();continue}
    const s=S[o.t];if(!s)continue;g.save();g.translate(x,y);g.rotate(Math.atan(incl(o.x)));if(o.t!=='ramp')shadow(0,1,s.w*.46,.24);spr(s,-s.w/2,-s.h+(o.t==='ramp'?6:7));g.restore()}
  // hiutaleet ja lumipöly takana
  for(const o of parts)if(o.k==='dot'){const r=o.r*(.6+o.l/o.m*.6);g.globalAlpha=cl(o.l/o.m*1.400,0,1);g.drawImage(S.dot.c,o.x-cx-r,o.y-cy-r,r*2,r*2)}g.globalAlpha=1;
  // reki
  const sx=px-cx,gy=ground(px)-cy,h=gy-(py-cy);shadow(sx,gy+3,92*cl(1-h/420,.4,1),.3*cl(1-h/360,.25,1),Math.atan(incl(px)));
  if(!(inv>0&&st==='run'&&Math.sin(time*34)>.35)){
    g.save();g.translate(sx,py-cy+3);g.rotate(pa);g.scale(1+squash*.7,1-squash);const jig=p.on?Math.sin(time*31)*cl(p.vx/500,0,1)*1.100:0;g.translate(0,jig);
    g.translate(-118,-116);spr(S.body,-6,-14);const b=bob,b2=bob*.75+Math.sin(time*7)*1.300;
    spr(S.poro,40,-66+b);spr(S.norppa,112,-60+b2);spr(S.front,-6,-14);g.restore()}
  for(const o of parts)if(o.k==='spk'){const r=o.r*(.5+o.l/o.m*.8);g.globalAlpha=cl(o.l/o.m*1.600,0,1);g.drawImage(S.spk.c,o.x-cx-r,o.y-cy-r,r*2,r*2)}g.globalAlpha=1;
  // etuala
  if(VH>640){const f=1.350,fx=cx*f;g.beginPath();g.moveTo(0,VH);for(let x=0;x<=VW+28;x+=28)g.lineTo(x,VH-VH*.075+16*Math.sin((fx+x)*.0061)+8*Math.sin((fx+x)*.0133));g.lineTo(VW+28,VH);g.closePath();
    for(let i=Math.floor((fx-220)/390);i*390<fx+VW+220;i++){const q=hash(i+40);if(q<.4)continue;spr(S.tree,i*390+q*150-fx-86,VH-VH*.03-190,1.300)}g.fillStyle='#b6cff1';g.fill()}
  for(const f of flakes){const r=5*f.z;g.globalAlpha=.55+.35*(f.z-.4);g.drawImage(S.dot.c,f.x-r,f.y-r,r*2,r*2)}g.globalAlpha=1;
  if(warn)sign(warn.k);
}
function shadow(x,y,r,a,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=a;g.fillStyle='#4a6cb0';g.beginPath();g.ellipse(0,0,r,r*.12+2,0,0,6.2832);g.fill();g.restore();g.globalAlpha=1}
function sign(kind){
  const x=kind==='chase'?46:VW-46,y=kind==='chase'?ground(p.x-60)-cam.y-70:ground(cam.x+VW)-cam.y-230;
  const z=1+.13*Math.sin(time*16);g.save();g.translate(x,y);g.scale(z,z);g.fillStyle='#ffd84d';g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(0,0,29,0,6.2832);g.fill();g.stroke();g.drawImage(S.ball.c,-19,-19,38,38);g.fillStyle='#d6246e';const d=kind==='chase'?1:-1;g.beginPath();g.moveTo(d*36,-10);g.lineTo(d*50,0);g.lineTo(d*36,10);g.closePath();g.fill();g.restore();
}
let G1=null;
function grads(){G1=g.createLinearGradient(0,VH*.4,0,VH);G1.addColorStop(0,'#ffffff');G1.addColorStop(1,'#e6f0fd')}

/* ---------- Silmukka ---------- */
let work=0,hist=[];
function loop(t){
  raf=requestAnimationFrame(loop);const dt=Math.min((t-last)/1000,.1);last=t;if(st==='pause')return;
  const w0=performance.now();acc+=dt;let n=0;while(acc>=STEP&&n++<12){step(STEP);acc-=STEP}if(n>=12)acc=0;
  draw(acc/STEP);work=performance.now()-w0;
  if(track&&track.g){const v=st==='run'&&p.on?.16*cl(p.vx/420,0,1.300):st==='done'?.06*cl(p.vx/420,0,1):0;track.g.gain.value+=(v-track.g.gain.value)*.2}
  // jos laite ei pysy tahdissa, tarkkuutta lasketaan portaittain
  hist.push(dt);if(hist.length===90){hist.sort((a,b)=>a-b);const m=hist[45];hist=[];if(m>.0195&&maxD>1){maxD=Math.max(1,Math.min(maxD,devicePixelRatio||1)-.5);size();grads()}}
  if(st==='run'&&(frames=(frames+1)%6)===0)$('#slopeBar i').style.transform=`scaleX(${cl(p.x/LEN,0,1)})`,$('#slopeBar b').style.left=cl(p.x/LEN,0,1)*100+'%';
}
function hud(){$('#slopeStars').textContent=score;const m=$('#slopeMugs');m.setAttribute('aria-label','Kaakaot: '+lives);[...m.children].forEach((e,i)=>e.style.opacity=i<lives?1:.25)}
function panel(kind){
  const e=$('#slopePanel'),d=kind==='done';let rec=false;
  if(d&&score>best){rec=best>0;best=score;try{localStorage.setItem('kelkka-paras',best)}catch(x){}}
  $('#slopeH').textContent=d?'Perillä!':kind==='pause'?'Tauko':'Hups!';
  $('#slopeP').textContent=d?'Lure ja Marleen pääsivät maaliin. Kiitos kyydistä, paras ystävä!':kind==='pause'?'Kaakaotauko! Jatketaan, kun olet valmis.':'Ei se mitään, uudestaan vaan!';
  $('#slopeS').textContent=d?`Tähtiä ${score}${rec?', uusi ennätys!':best?` · Paras ${best}`:''}`:kind==='pause'?'':`Tähtiä ${score} · Matkaa jäi ${Math.max(0,Math.ceil((LEN-p.x)/12.5/10)*10)} m`;
  $('#slopeGo').textContent=kind==='pause'?'Jatka':'Uudestaan';$('#slopeGo').dataset.k=kind;e.hidden=false;e.style.pointerEvents='none';setTimeout(()=>e.style.pointerEvents='',420);$('#slopeGo').focus({preventScroll:true});
}
function press(e){if(e&&e.cancelable)e.preventDefault();if(st==='ready'){st='run';$('#slopeTip').hidden=true;p.vx=220;sfx('jingle');held=true;return}held=true;buffer=.13}
const release=()=>{held=false};
function begin(){$('#slopePanel').hidden=true;$('#slopeTip').hidden=false;reset();st='ready';prev={...p};hist=[];last=performance.now()}
async function open(){
  root.hidden=false;K.freeze(true);K.music('ride');hush();await load();try{await Promise.race([document.fonts.load('600 20px Fredoka'),new Promise(r=>setTimeout(r,1200))])}catch(e){}
  size();grads();begin();cancelAnimationFrame(raf);acc=0;raf=requestAnimationFrame(loop);if(!track)sfx('slide',1,.001,true).then(s=>{if(st==='off'&&s)s.stop();else track=s});$('#slopeTap').focus({preventScroll:true});
}
function close(){st='off';cancelAnimationFrame(raf);if(track){try{track.stop()}catch(e){}track=null}hush();root.hidden=true;K.freeze(false);K.music('song')}
const pause=()=>{if(st==='run'||st==='ready'){root.dataset.was=st;st='pause';if(track&&track.g)track.g.gain.value=0;panel('pause')}};
const tap=$('#slopeTap');tap.addEventListener('pointerdown',press);addEventListener('pointerup',release);addEventListener('pointercancel',release);
tap.addEventListener('contextmenu',e=>e.preventDefault());root.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{if(st==='off')return;if(e.key==='Escape'){e.preventDefault();close();return}if([' ','ArrowUp','w','W'].includes(e.key)&&$('#slopePanel').hidden){e.preventDefault();if(!e.repeat)press()}});
addEventListener('keyup',e=>{if([' ','ArrowUp','w','W'].includes(e.key))release()});
$('#slopeGo').onclick=()=>{sfx('click');if($('#slopeGo').dataset.k==='pause'){$('#slopePanel').hidden=true;st=root.dataset.was||'run';last=performance.now();hist=[]}else begin()};
$('#slopeBack').onclick=$('#slopeX').onclick=()=>{sfx('click');close()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
let rt=0;new ResizeObserver(()=>{if(st==='off')return;clearTimeout(rt);rt=setTimeout(()=>{size();grads()},120)}).observe(root);
$('#slopeMugs').innerHTML=(`<svg viewBox="0 0 96 98" width="28" height="28" aria-hidden="true">${ART.mug[0]}</svg>`).repeat(3);
$('#slopeIco').innerHTML=K.STAR;$('#slopeTip').innerHTML=`<span>${HAND}Napauta ja hyppää!</span><small>Napauta ilmassa uudestaan: tuplahyppy</small>`;
$('#ride').innerHTML=K.sleigh()+`<span class="hint" aria-hidden="true">${HAND}Pelaa!</span>`;$('#ride').onclick=$('#play').onclick=()=>{sfx('click');open()};
K.game={open,close,get s(){return{st,p,score,lives,objs,work,VW,VH,k,maxD}},press,release,cue:go=>cue({go}),warp(x){p.x=x;p.y=ground(x);cam.x=x-VW*AT;cam.y=p.y-VH*.6;prev={...p};pcam={...cam};nextX=x+700}};
}
