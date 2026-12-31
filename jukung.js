'use strict';
/* ================= 5. JUKUNG BANUA: balap jukung di sungai, kumpulkan koin ================= */
const loadJS=s=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${s}"]`))return ok();const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=()=>{e.remove();no()};document.body.append(e)});
PLAY.jukung=done=>{stage('jukung',`<div class="row">${btn('cm',t('📷 Main pakai gerak badan','📷 Play with body moves','📷 体を動かして遊ぶ'),'ghost')}</div><video id="v" playsinline muted style="display:none;position:fixed;right:18px;bottom:96px;width:92px;border-radius:12px;border:2px solid #ffe08a;transform:scaleX(-1);z-index:5"></video>`);
const[c,x,pos,H]=canvas(64),fx=fxSys(),sid=SID,hy=H*.3,py=H-92,DUR=60;
let lane=0,cx=0,jump=0,duck=0,hp=3,coin=0,time=DUR,dist=0,gap=.6,obj=[],hurt=0,magnet=0,word='',wt=0,state='count',count=3.2,go=null,base=null,last=-1,mile=0;
let note='',nt=0;const say=(m,sec=2.4)=>{note=m;nt=sec};
const JD=.8,move=d=>{if(state!=='play')return;const n=clamp(lane+d,-1,1);if(n!==lane){lane=n;sfx('tap')}},up=()=>{if(state==='play'&&jump<=0){duck=0;jump=JD;sfx('drop')}},down=()=>{if(state==='play'){jump=0;duck=.75;sfx('bubble')}};
c.style.touchAction='none';
c.onpointerdown=e=>{go=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{if(!go)return;const dx=e.clientX-go[0],dy=e.clientY-go[1];if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;Math.abs(dx)>Math.abs(dy)?move(Math.sign(dx)):dy<0?up():down();go=null};
c.onpointerup=e=>{if(!go)return;const[px]=pos(e);move(px<120?-1:px>240?1:0);go=null};c.onpointercancel=()=>go=null;
const key=e=>{const k={ArrowLeft:()=>move(-1),ArrowRight:()=>move(1),ArrowUp:up,ArrowDown:down}[e.key];if(k){e.preventDefault();k()}};addEventListener('keydown',key);cleanups.push(()=>removeEventListener('keydown',key));
tap('cm',async b=>{b.disabled=true;b.textContent=t('Menyiapkan kamera…','Starting camera…','カメラを準備中…');const v=$('#v');
try{const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:480,height:360}});if(sid!==SID)return st.getTracks().forEach(q=>q.stop());cleanups.push(()=>st.getTracks().forEach(q=>q.stop()));v.srcObject=st;v.style.display='block';await v.play();
await loadJS('mp/pose/pose.js');if(sid!==SID)return;const m=new Pose({locateFile:f=>'mp/pose/'+f});m.setOptions({modelComplexity:0,smoothLandmarks:true,minDetectionConfidence:.5,minTrackingConfidence:.5});
m.onResults(r=>{const l=r.poseLandmarks;if(!l||sid!==SID)return;const sx=1-(l[11].x+l[12].x)/2,sy=(l[11].y+l[12].y)/2;base=base??sy;if(state!=='play'){base=sy;return}const n=sx<.4?-1:sx>.6?1:0;move(n-lane);if(sy<base-.07)up();else if(sy>base+.1){if(duck<.3)down();else duck=.75}else base+=(sy-base)*.02});
await m.initialize();if(sid!==SID)return m.close();cleanups.push(()=>m.close());b.textContent=t('Kamera aktif: geser badan, lompat, jongkok','Camera on: lean, jump, crouch','カメラ起動：移動・ジャンプ・しゃがむ');let busy=false;every(async()=>{if(busy||sid!==SID||v.readyState<2)return;busy=true;try{await m.send({image:v})}catch(e){}busy=false},70)}
catch(e){if(sid!==SID)return;v.style.display='none';b.disabled=false;b.textContent=t('Kamera tidak aktif. Geser layar saja, atau coba lagi','Camera off. Swipe instead, or retry','カメラ不可。スワイプで操作')}});
/* ---- benda di sungai ---- */
const add=(k,l,z,o={})=>obj.push({k,l,z,...o});
const spawn=()=>{const l=(Math.random()*3|0)-1,r=Math.random(),other=()=>pickOne([-1,0,1].filter(v=>v!==l));
if(r<.34){for(let i=0;i<5;i++)add('koin',l,1+i*.055)}
else if(r<.5){add('kayu',l,1.11);for(let i=0;i<5;i++)add('koin',l,1.01+i*.05,{h:[20,55,72,55,20][i]});const o=other();for(let i=0;i<3;i++)add('koin',o,1.04+i*.06)}
else if(r<.64){add('jembatan',0,1.1);for(let i=0;i<4;i++)add('koin',l,1.03+i*.05)}
else if(r<.8){add('perahu',l,1.08);const o=other();for(let i=0;i<4;i++)add('koin',o,1+i*.055)}
else if(r<.93){add('sampah',l,1.06,{s:pickOne(Object.keys(SAMPAH))});add('koin',other(),1.06)}
else{add('magnet',l,1.04)}};
const hit=()=>{if(hurt>0)return;hp--;hurt=1.3;sfx('boom');navigator.vibrate?.(200);fx.add(180+cx*105,py-20,'#ff6a4a',18)};
const P=(col,pts)=>{x.fillStyle=col;x.beginPath();pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill()},
O=(col,a,b,rx,ry)=>{x.fillStyle=col;x.beginPath();x.ellipse(a,b,Math.max(.1,rx),Math.max(.1,ry),0,0,7);x.fill()},R=(col,a,b,w,h,r=0)=>{x.fillStyle=col;if(r){rr(x,a,b,w,h,r);x.fill()}else x.fillRect(a,b,w,h)};
const coinArt=(a,b,r,ph)=>{const w=Math.max(.15,Math.abs(Math.cos(ph)));O('#8a5a00',a,b,r*w+r*.1,r*1.1);O('#ffc928',a,b,r*w,r);O('#ffe27a',a,b,r*w*.68,r*.68);x.fillStyle='#a86d00';x.beginPath();for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,d=r*(i%2?.2:.46);x[i?'lineTo':'moveTo'](a+Math.cos(q)*d*w,b+Math.sin(q)*d)}x.fill()};
/* jukung: badan kayu meruncing + pendayung bertanggui */
const boat=(a,b,s,shirt,hatCol,low,paddle,me)=>{x.save();x.translate(a,b);x.scale(s,s);
O('#0b2430aa',0,30,44,14);P('#3a1f0e',[[0,-74],[27,-30],[34,20],[18,42],[-18,42],[-34,20],[-27,-30]]);P('#8a5128',[[0,-68],[23,-29],[29,18],[15,36],[-15,36],[-29,18],[-23,-29]]);P('#5b3216',[[0,-52],[16,-22],[20,14],[10,28],[-10,28],[-20,14],[-16,-22]]);R('#c99b5b',-18,-18,36,5);R('#c99b5b',-20,18,40,5);
if(me){O('#2f8f3a',-9,-28,7,6);O('#3fa847',4,-33,7,6);O('#f7941d',9,-24,6,6);O('#d9362c',-2,-22,5,5)}
const d=low?20:0;x.lineCap='round';P(shirt,[[-19,14],[-14,-20+d],[14,-20+d],[19,14]]);x.strokeStyle='#ffffff66';x.lineWidth=2;x.beginPath();x.moveTo(-15,-6+d*.6);x.lineTo(-5,0+d*.5);x.lineTo(5,-6+d*.6);x.lineTo(15,0+d*.5);x.stroke();
x.strokeStyle='#d9a06a';x.lineWidth=6;x.beginPath();x.moveTo(-12,-12+d);x.lineTo(-22+paddle*8,2+d*.5);x.moveTo(12,-12+d);x.lineTo(22+paddle*8,2+d*.5);x.stroke();
x.strokeStyle='#6b4423';x.lineWidth=5;x.beginPath();x.moveTo(-paddle*16,-20+d);x.lineTo(paddle*44,30);x.stroke();O('#8a5a2e',paddle*46,33,7,12);
O('#c58a52',0,-27+d,10,10);O('#7a5a1a',0,-33+d,31,13);O(hatCol,0,-35+d,29,12);P(hatCol,[[-18,-38+d],[0,-55+d],[18,-38+d]]);x.strokeStyle='#8a5a12aa';x.lineWidth=1.5;x.beginPath();for(let i=-3;i<=3;i++){x.moveTo(0,-54+d);x.lineTo(i*9,-28+d)}x.stroke();O('#c0392b',0,-54+d,3,3);x.restore()};
const house=(d,s,i)=>{const X=180+d*262*s,Y=hy+(py-hy+40)*s,w=104*s,h=66*s,col=['#a5432f','#2f7a6b','#c8892b','#4d5a9a'][i%4];x.fillStyle='#3b2616';for(let k=0;k<4;k++)x.fillRect(X-w/2+k*w/3-2*s,Y-6*s,4*s,34*s);R('#6e4a2b',X-w*.62,Y-8*s,w*1.24,9*s);R(col,X-w/2,Y-h,w,h);
P('#4a2c1a',[[X-w*.66,Y-h+4*s],[X-w*.28,Y-h*1.22],[X,Y-h*1.85],[X+w*.28,Y-h*1.22],[X+w*.66,Y-h+4*s]]);x.strokeStyle='#e8c56a';x.lineWidth=Math.max(.5,2.4*s);x.beginPath();x.moveTo(X-w*.66,Y-h+4*s);x.lineTo(X-w*.28,Y-h*1.22);x.lineTo(X,Y-h*1.85);x.lineTo(X+w*.28,Y-h*1.22);x.lineTo(X+w*.66,Y-h+4*s);x.stroke();
R('#ffd27a',X-w*.33,Y-h*.72,w*.19,h*.34);R('#ffd27a',X+w*.14,Y-h*.72,w*.19,h*.34);R('#3b2616',X-w*.08,Y-h*.55,w*.16,h*.55)};
const FACT=[[120,t('Jukung: perahu kayu khas Banjar','Jukung: the Banjar wooden canoe','ジュクン：バンジャールの木舟')],[330,t('Pasar Terapung Lok Baintan: jual beli di atas jukung','Lok Baintan floating market','ロク・バインタンの水上市場')],[560,t('Tanggui: caping lebar pedagang sungai Banjar','Tanggui: the wide Banjar river hat','タングイ：幅広の笠')],[800,t('Banua: sebutan orang Banjar untuk kampung halaman','Banua means homeland in Banjar','バヌアは「ふるさと」')]];
const fin=win=>{state='end';const v=Math.min(30,coin/90*30)+hp*2+(win?4:0);pop(`<b>${win?t('Sampai di dermaga!','You reached the pier!','船着き場に到着！'):t('Jukung karam!','The canoe sank!','舟が沈んだ！')}</b><br>🪙 ${coin} · ${Math.floor(dist)} m · ${t('Skor','Score','スコア')} ${coin*10+Math.floor(dist)}`,2200);sfx(win?'win':'no');later(()=>done(v),2300)};
let roll=0,flow=0;
loop((dt,now)=>{const run=state==='play';let spd=0;
if(state==='count'){count-=dt;const n=Math.ceil(count);if(n!==last&&n>0){last=n;sfx('tap')}if(count<=0){state='play';sfx('gong');say(t('◀ ▶ pindah jalur · ▲ lompat · ▼ nunduk','◀ ▶ lanes · ▲ jump · ▼ duck','◀▶移動 ▲ジャンプ ▼しゃがむ'),3.2)}}
if(run){spd=.46+.26*(1-time/DUR);time-=dt;dist+=spd*30*dt;hurt-=dt;wt-=dt;magnet-=dt;jump=Math.max(0,jump-dt);duck=Math.max(0,duck-dt);gap-=dt*spd;if(gap<=0&&time>3){gap=.46;spawn()}
if(FACT[mile]&&dist>FACT[mile][0])say(FACT[mile++][1],2.8)}
flow+=dt*(state==='end'?.15:spd||.2);roll+=dt;cx+=(lane-cx)*Math.min(1,dt*13);
/* langit senja + hutan + sungai */
x.fillStyle=grad(x,0,hy,'#35407a','#e9716b','#ffd596');x.fillRect(0,0,360,hy+1);O('#fff0bd',278,hy-34,24,24);for(let i=0;i<9;i++)O('#3c6b52',i*46,hy+4,34,16+i*13%17);for(let i=0;i<12;i++)O('#24503f',i*33+8,hy+10,24,12);
x.fillStyle=grad(x,hy+8,H,'#b9895a','#6d6a52','#1d4650');x.fillRect(0,hy+8,360,H);
for(let i=0;i<46;i++){const z=((i/46-flow*.7)%1+1)%1,s=1/(1+z*7);R('#ffffff2e',180+Math.sin(i*12.7)*210*s-22*s,hy+(py-hy+90)*s,44*s,1+2.4*s)}
x.setLineDash([3,13]);x.strokeStyle='#fff3';x.lineWidth=2;[-.5,.5].forEach(l=>{x.beginPath();x.moveTo(180+l*105*.14,hy+(py-hy)*.14);x.lineTo(180+l*105*1.45,hy+(py-hy)*1.45);x.stroke()});x.setLineDash([]);
for(let i=9;i>=0;i--){const z=((i/10-flow*.5)%1+1)%1,s=1/(1+z*6.5);house(-1,s,i);house(1,s,i+2)}
/* gerak & tabrakan */
for(const o of obj){if(run){o.z-=dt*spd;const want=o.k==='koin'&&magnet>0&&o.z<.45;if(want){o.l+=(lane-o.l)*Math.min(1,dt*9);o.h=(o.h||0)*(1-Math.min(1,dt*8))}
if(!o.done&&o.z<=.045){o.done=1;const same=o.k==='jembatan'||Math.abs(o.l-cx)<.5||o.l===lane;
if(same){if(o.k==='koin'){const high=(o.h||0)>40;if(!high||jump>0||magnet>0){coin++;o.dead=1;sfx('coin');fx.add(180+cx*105,py-30,'#ffe08a',7)}}
else if(o.k==='magnet'){magnet=7;o.dead=1;sfx('win');fx.text(180,py-90,t('MAGNET KOIN!','COIN MAGNET!','コイン磁石！'))}
else if(o.k==='kayu'){if(!(jump>.08&&jump<JD-.06))hit()}else if(o.k==='jembatan'){if(duck<=0)hit()}else if(o.k==='perahu')hit();
else{coin=Math.max(0,coin-5);o.dead=1;sfx('no');fx.text(180+cx*105,py-70,'-5 🪙','#ff9d8a');say(`${tr(SAMPAH[o.s][0])}! ${t('Koin berkurang','Coins lost','コイン減少')}`,1.6)}}}
if(!o.warn&&o.z<.42&&(o.k==='jembatan'||((o.k==='kayu'||o.k==='perahu')&&o.l===lane))){o.warn=1;word=o.k==='jembatan'?t('MENUNDUK ▼','DUCK ▼','しゃがむ ▼'):o.k==='kayu'?t('LOMPAT ▲','JUMP ▲','ジャンプ ▲'):t('PINDAH ◀ ▶','SWITCH ◀ ▶','よける ◀▶');wt=.8}}}
obj=obj.filter(o=>!o.dead&&o.z>-.05);
for(const o of [...obj].sort((a,b)=>b.z-a.z)){if(o.z>1.02)continue;const s=1/(1+Math.max(-.04,o.z)*7),X=180+o.l*105*s,Y=hy+(py-hy)*s;x.globalAlpha=clamp((1.02-o.z)*8,0,1);
if(o.k==='koin')coinArt(X,Y-(22+(o.h||0))*s,15*s,now*5+o.z*9);
else if(o.k==='kayu'){O('#0b243066',X,Y+4*s,56*s,9*s);R('#6b3f1f',X-52*s,Y-24*s,104*s,28*s,14*s);for(let i=-2;i<2;i++)R('#4a2a12',X+i*22*s,Y-20*s,3*s,20*s);O('#d5a667',X+44*s,Y-10*s,9*s,13*s);O('#8a5a2e',X+44*s,Y-10*s,4*s,6*s)}
else if(o.k==='perahu')boat(X,Y-26*s,s*1.02,'#2f6fbf','#e5c46a',false,Math.sin(now*3),false);
else if(o.k==='sampah'){O('#ffffff55',X,Y,28*s,8*s);sampah(x,o.s,X,Y-16*s+Math.sin(now*4)*3*s,48*s)}
else if(o.k==='magnet'){const r=20*s,my=Y-30*s+Math.sin(now*5)*4*s;O('#ffffffaa',X,my,r*1.5,r*1.5);x.lineCap='butt';x.strokeStyle='#e8413a';x.lineWidth=11*s;x.beginPath();x.arc(X,my,r*.7,Math.PI,0,true);x.stroke();R('#eee',X-r*.7-5.5*s,my-9*s,11*s,9*s);R('#eee',X+r*.7-5.5*s,my-9*s,11*s,9*s)}
else{const top=Y-158*s,hh=38*s;R('#5a3a25',180-200*s,top,20*s,162*s);R('#5a3a25',180+180*s,top,20*s,162*s);R('#8c2f22',180-205*s,top+34*s,410*s,hh);for(let i=-5;i<=5;i++)P('#f2c14e',[[180+i*36*s-14*s,top+34*s],[180+i*36*s,top+34*s+hh*.6],[180+i*36*s+14*s,top+34*s]]);R('#e8c56a',180-205*s,top+34*s+hh-5*s,410*s,5*s);R('#6e4a2b',180-205*s,top+22*s,410*s,8*s)}
x.globalAlpha=1}
/* jukung pemain */
const bx=180+cx*105,air=jump>0?Math.sin((1-jump/JD)*Math.PI):0,by=py-air*86+Math.sin(roll*6)*2;
if(air){O('#0b243055',bx,py+28,38*(1-air*.4),12*(1-air*.4))}else[-1,1].forEach(d=>P('#ffffff55',[[bx+d*24,py+30],[bx+d*74,H],[bx+d*44,H]]));
if(magnet>0){x.strokeStyle='#ffe08aaa';x.lineWidth=3;x.beginPath();x.arc(bx,by-14,66+Math.sin(now*9)*5,0,7);x.stroke()}
x.globalAlpha=hurt>0&&(hurt*10|0)%2?.35:1;boat(bx,by,1+air*.1,'#c2245a','#e8c56a',duck>0,run?Math.sin(roll*7):.4,true);x.globalAlpha=1;
/* papan skor */
R('#000a',8,8,344,54,14);coinArt(28,27,11,0);txt(x,String(coin),58,28,21,'#ffe08a');txt(x,`${t('Skor','Score','スコア')} ${coin*10+Math.floor(dist)}`,180,28,18);txt(x,'♥'.repeat(Math.max(0,hp))+'♡'.repeat(3-Math.max(0,hp)),312,28,19,'#ff7a6a');
R('#fff3',20,46,320,7,4);const k=clamp(1-time/DUR,0,1);R('#7ee0a0',20,46,Math.max(7,320*k),7,4);txt(x,'⛵',20+320*k,49,13);
if(magnet>0)txt(x,`🧲 ${Math.ceil(magnet)}`,32,80,16,'#ffe08a');
nt-=dt;if(nt>0&&state!=='count'){x.font='600 14px Fredoka,system-ui,sans-serif';const w=Math.min(344,x.measureText(note).width+28);R('#000b',180-w/2,H-40,w,28,14);x.fillStyle='#fff';x.fillText(note,180,H-25,w-20)}
if(wt>0&&run){txt(x,word,180,100,28,'#ffd84a',700)}
if(state==='count'){R('#0006',0,0,360,H);txt(x,String(Math.max(1,Math.ceil(count))),180,H*.42,90,'#ffe08a',700);txt(x,t('Kumpulkan koin sebanyak-banyaknya!','Grab as many coins as you can!','コインを集めよう！'),180,H*.55,17);txt(x,t('Geser layar untuk bergerak','Swipe to move','スワイプで操作'),180,H*.6,14)}
fx.draw(x,dt);
if(run&&(time<=0||hp<=0))fin(hp>0)})};
