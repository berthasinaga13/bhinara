'use strict';
/* ================= 1. WAYANG (kamera, dua tangan) ================= */
const WY=[['arjuna','Arjuna'],['gatot','Gatotkaca'],['semar','Semar'],['srikandi','Srikandi'],['bima','Bima'],['buta','Buta (raksasa)']];
const CUT={};
function removeBg(src){const s=Math.min(1,640/Math.max(src.width,src.height)),c=document.createElement('canvas');c.width=Math.round(src.width*s);c.height=Math.round(src.height*s);const x=c.getContext('2d');x.drawImage(src,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),p=d.data,W=c.width,H=c.height;
const edge=[[],[],[]];for(let i=0;i<W;i+=3)[i,(H-1)*W+i].forEach(n=>[0,1,2].forEach(k=>edge[k].push(p[n*4+k])));for(let j=0;j<H;j+=3)[j*W,j*W+W-1].forEach(n=>[0,1,2].forEach(k=>edge[k].push(p[n*4+k])));
const bg=edge.map(a=>a.sort((u,v)=>u-v)[a.length>>1]),diff=n=>Math.abs(p[n*4]-bg[0])+Math.abs(p[n*4+1]-bg[1])+Math.abs(p[n*4+2]-bg[2]),seen=new Uint8Array(W*H),st=[];
for(let i=0;i<W;i++)st.push(i,(H-1)*W+i);for(let j=0;j<H;j++)st.push(j*W,j*W+W-1);
while(st.length){const n=st.pop();if(seen[n])continue;seen[n]=1;if(diff(n)>60)continue;p[n*4+3]=0;if(n%W)st.push(n-1);if(n%W<W-1)st.push(n+1);if(n>=W)st.push(n-W);if(n<W*(H-1))st.push(n+W)}
let x0=W,y0=H,x1=0,y1=0;for(let n=0;n<W*H;n++){if(!p[n*4+3])continue;if(diff(n)<12){p[n*4+3]=0;continue}const i=n%W,j=n/W|0;if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}
x.putImageData(d,0,0);if(x1<=x0||y1<=y0)return c;const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o}
async function puppet(k){if(CUT[k])return CUT[k];const i=await pic(k);if(!i)return null;try{return CUT[k]=removeBg(i)}catch(e){return null}}
/* siluet cadangan bila foto belum terunduh */
function shadowPuppet(x,h){const k=h/250;x.save();x.scale(k,k);x.fillStyle='#3b1f10';x.strokeStyle='#c8902f';x.lineWidth=2;const P=pts=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill();x.stroke()};
x.beginPath();x.arc(0,-78,20,0,7);x.fill();x.stroke();P([[14,-84],[46,-74],[14,-68]]);P([[-18,-92],[-6,-128],[2,-102],[18,-118],[14,-94]]);P([[-22,-58],[22,-58],[14,-8],[30,82],[8,84],[0,30],[-14,86],[-34,84],[-14,-8]]);P([[16,-52],[62,-20],[92,-48],[96,-42],[64,-8],[12,-36]]);x.fillStyle='#f2c14e';for(let i=0;i<14;i++){x.beginPath();x.arc(rnd(-8,8),-50+i*6,1.6,0,7);x.fill()}x.restore()}
let HANDS;
const loadScript=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
async function getHands(){if(!HANDS){if(!window.Hands)await loadScript('mp/hands.js');const h=new window.Hands({locateFile:f=>'mp/'+f});h.setOptions({maxNumHands:2,modelComplexity:0,minDetectionConfidence:.6,minTrackingConfidence:.5});await h.initialize();HANDS=h}return HANDS}
const d2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function fingers(l){let n=0;[[8,6],[12,10],[16,14],[20,18]].forEach(([a,b])=>{if(d2(l[a],l[0])>d2(l[b],l[0])*1.12)n++});if(d2(l[4],l[17])>d2(l[2],l[17])*1.25)n++;return n}
const GEST=()=>[t('Sembunyi','Hide','隠れる'),t('Sapa','Greet','あいさつ'),t('Bicara','Talk','話す'),t('Menari','Dance','舞'),t('Serang','Attack','攻撃'),t('Bertahan','Defend','防御')];
PLAY.wayang=done=>{stage('wayang',`<div class="row" id="sel"></div><div class="row" id="ges">${[1,2,3,4,5,0].map(n=>`<button class="chip" data-n="${n}">${n} · ${GEST()[n]}</button>`).join('')}</div><div class="row">${btn('cam',t('Buka kamera','Open camera','カメラ起動'))}${btn('st',t('Mulai lakon','Start story','物語を始める'),'alt')}</div><p id="msg"></p><small id="cr"></small><video id="v" playsinline muted style="display:none"></video>`);
const[c,x,pos,H]=canvas(170),fx=fxSys(),video=$('#v'),sid=SID;music(1);
const P=[0,1].map(i=>({i,k:i?5:0,x:i?262:98,y:H*.58,tx:i?262:98,ty:H*.58,a:0,ta:0,g:1,raw:1,rawN:0,flip:i?-1:1,img:null,an:0,seen:0}));
let sel=0,size=1,camOn=false,lm=[null,null],story=null;
const setChar=async(i,k)=>{P[i].k=k;P[i].img=null;const im=await puppet(WY[k][0]);if(sid!==SID)return;if(P[i].k===k){P[i].img=im;if(!im)$('#msg').textContent=t('Foto wayang belum terunduh (butuh internet sekali). Memakai siluet.','Puppet photo not downloaded yet; using silhouette.','写真未取得のため影を表示中。')}const v=CM[WY[k][0]];$('#cr').textContent=t('Foto','Photo','写真')+': '+v[3]+' · '+v[4]+t(' (latar dihapus)',' (background removed)','（背景を除去）')};
const ui=()=>{$('#sel').innerHTML=`<button class="chip sel" id="sd">${sel?t('Kanan','Right','右'):t('Kiri','Left','左')} ⇄</button><button class="chip" id="ch">${tr(WY[P[sel].k][1])} ▸</button><button class="chip" id="fl">⇋ ${t('Balik','Flip','反転')}</button><input type="range" id="sz" min="60" max="140" value="${size*100}" style="width:110px">`;
tap('sd',()=>{sel^=1;ui()});tap('ch',()=>{setChar(sel,(P[sel].k+1)%WY.length);setTimeout(ui)});tap('fl',()=>{P[sel].flip*=-1});$('#sz').oninput=e=>size=e.target.value/100};
ui();setChar(0,0);setChar(1,5);
const gesture=(p,n)=>{if(p.g===n)return;p.g=n;p.an=0;if(n===4){saron(196);noise(.25,.3,1500)}else if(n===3){[392,440,523].forEach((f,i)=>saron(f,i*.12,.15))}else if(n===5)gong(0,.2);else if(n)saron(294+n*60,0,.15)};
on('[data-n]',e=>gesture(P[sel],+e.dataset.n));
let drag=null;c.onpointerdown=e=>{const[px,py]=pos(e);drag=Math.abs(px-P[0].x)<Math.abs(px-P[1].x)?P[0]:P[1];sel=drag.i;ui();drag.tx=px;drag.ty=py;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(drag){const[px,py]=pos(e);drag.ta=clamp((px-drag.tx)*.04,-.4,.4);drag.tx=px;drag.ty=py}};c.onpointerup=()=>{if(drag)drag.ta=0;drag=null};
tap('cam',async b=>{b.disabled=true;const msg=$('#msg');msg.textContent=t('Menyiapkan kamera dan pelacak tangan…','Starting camera and hand tracking…','カメラを準備中…');
try{const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480}});if(sid!==SID)return st.getTracks().forEach(q=>q.stop());cleanups.push(()=>st.getTracks().forEach(q=>q.stop()));video.srcObject=st;await video.play();
const h=await getHands();if(sid!==SID)return;h.onResults(r=>{if(sid!==SID)return;lm=[null,null];const L=(r.multiHandLandmarks||[]).map(l=>l.map(q=>({x:1-q.x,y:q.y})));L.sort((a,b)=>a[9].x-b[9].x);if(L.length===1)lm[L[0][9].x<.5?0:1]=L[0];else if(L.length)lm=[L[0],L[L.length-1]];
lm.forEach((l,i)=>{if(!l)return;const p=P[i];p.seen=.6;p.tx=clamp((l[9].x-.5)*1.35*360+180,30,330);p.ty=clamp(l[9].y*H*1.05,90,H-90);p.ta=clamp(Math.atan2(l[9].x-l[0].x,l[0].y-l[9].y),-.7,.7);const n=fingers(l);if(n===p.raw)p.rawN++;else{p.raw=n;p.rawN=0}if(p.rawN>=3)gesture(p,n)})});
camOn=true;msg.textContent=t('Angkat kedua tangan di depan kamera.','Raise both hands in front of the camera.','両手をカメラに見せて。');let busy=false;every(async()=>{if(busy||sid!==SID||video.readyState<2)return;busy=true;try{await h.send({image:video})}catch(e){}busy=false},60)}
catch(e){if(sid!==SID)return;b.disabled=false;msg.textContent=t('Kamera tidak bisa dibuka (perlu izin & alamat https). Geser wayang dengan jari dan pakai tombol gerak.','Camera unavailable (needs permission and https). Drag puppets and use the gesture buttons.','カメラを使えません。指で動かし、下のボタンを使ってください。')}});
const startStory=()=>{const names=[t('Arjuna membuka pertunjukan','The hero enters','主人公が登場'),t('Balas sapaan','Return the greeting','あいさつを返す'),t('Berbincang di pendapa','They talk','会話する'),t('Menari menyambut tamu','Dance for the guests','舞で歓迎'),t('Raksasa menyerang!','The giant attacks!','巨人の攻撃！'),t('Tahan serangannya!','Block it!','防げ！'),t('Balas serang!','Strike back!','反撃！'),t('Menari kemenangan','Victory dance','勝利の舞')],side=[0,1,0,0,1,0,0,0],g=[1,1,2,3,4,5,4,3];
P.forEach(p=>p.g=0);story={n:0,names,side,g,hold:0,time:90,pts:0};sfx('gong');pop(t('Ikuti perintah dalang di layar!','Follow the prompts!','指示に合わせて！'))};
tap('st',startStory);
loop((dt,now)=>{const g=x.createRadialGradient(180,H*.42,20,180,H*.45,H*.75);g.addColorStop(0,'#fff6d8');g.addColorStop(.55,'#f0d490');g.addColorStop(1,'#7a4a1c');x.fillStyle=g;x.fillRect(0,0,360,H);
const flick=Math.sin(now*9)*.015+Math.sin(now*23)*.01;x.fillStyle=`rgba(255,190,80,${.06+flick})`;x.fillRect(0,0,360,H);
/* hiasan kelir */x.fillStyle='#5a1d14';x.fillRect(0,0,360,26);x.fillRect(0,H-46,360,46);x.fillStyle='#e7b84a';for(let i=0;i<=360;i+=30){x.beginPath();x.moveTo(i,26);x.lineTo(i+15,40);x.lineTo(i+30,26);x.fill();x.beginPath();x.arc(i+15,13,5,0,7);x.fill();x.beginPath();x.arc(i+15,H-23,7,0,7);x.fill()}
x.fillStyle='#4a2a12';x.fillRect(0,H-58,360,14);
for(const p of P){p.seen-=dt;p.an+=dt;p.x+=(p.tx-p.x)*Math.min(1,dt*14);p.y+=(p.ty-p.y)*Math.min(1,dt*14);p.a+=(p.ta-p.a)*Math.min(1,dt*10);
let ox=0,oy=Math.sin(now*2+p.i*2)*3,a=p.a,sc=size;const dir=p.i?-1:1;
if(p.g===2)a+=Math.sin(p.an*11)*.07;if(p.g===3){ox=Math.sin(p.an*5)*26;oy=-Math.abs(Math.sin(p.an*10))*22;a+=Math.sin(p.an*5)*.22}if(p.g===4){const q=(p.an%.7)/.7;ox=dir*Math.sin(q*Math.PI)*70;a+=dir*Math.sin(q*Math.PI)*.5;if(q<.06)fx.add(p.x+dir*80,p.y-30,'#ffcf4d',8)}if(p.g===5){a-=dir*.18;sc*=.93}
const h=Math.min(H*.56,270)*sc;x.save();x.translate(p.x+ox,p.y+oy);x.globalAlpha=p.g===0?.12:1;x.strokeStyle='#3a2410';x.lineWidth=5;x.beginPath();x.moveTo(0,0);x.lineTo(-a*60,H);x.stroke();x.rotate(a);
x.shadowColor='rgba(60,30,5,.55)';x.shadowBlur=22;x.shadowOffsetX=10;x.shadowOffsetY=8;x.scale(p.flip,1);if(p.img){const w=h*p.img.width/p.img.height;x.drawImage(p.img,-w/2,-h/2,w,h)}else shadowPuppet(x,h);x.restore();
if(p.g===5){x.strokeStyle='rgba(120,200,255,.9)';x.lineWidth=4;x.beginPath();x.arc(p.x,p.y,h*.44,0,7);x.stroke()}
txt(x,`${tr(WY[p.k][1])} · ${GEST()[p.g]}`,p.i?270:90,H-23,13,p.i?'#aee1ff':'#ffe08a')}
if(camOn&&video.readyState>1){const w=108,h=81,px=360-w-8,py=46;x.save();x.translate(px+w,py);x.scale(-1,1);x.drawImage(video,0,0,w,h);x.restore();x.strokeStyle='#e7b84a';x.lineWidth=3;x.strokeRect(px,py,w,h);lm.forEach((l,i)=>l&&l.forEach(q=>{x.fillStyle=i?'#4db8ff':'#ffd23f';x.fillRect(px+q.x*w-1.5,py+q.y*h-1.5,3,3)}))}
if(story){story.time-=dt;const s=story,p=P[s.side[s.n]];txt(x,`${s.n+1}/8 · ${s.names[s.n]}`,180,H*.16,17);txt(x,`${s.side[s.n]?t('Tangan KANAN','RIGHT hand','右手'):t('Tangan KIRI','LEFT hand','左手')}: ${s.g[s.n]} ${t('jari','fingers','本')}`,180,H*.16+26,15,'#ffe08a');
s.hold=p.g===s.g[s.n]?s.hold+dt:0;x.fillStyle='#0006';rr(x,80,H*.16+42,200,9,4);x.fill();x.fillStyle='#4ee07a';rr(x,80,H*.16+42,Math.max(8,200*Math.min(1,s.hold)),9,4);x.fill();
if(s.hold>=1){s.pts+=5;s.n++;s.hold=0;sfx('ok');fx.add(180,H*.3,'#ffd23f',24);if(s.n<8)P.forEach(q=>q.g=1)}
$('#hud2').textContent=`${Math.ceil(s.time)}s · ${s.pts}`;if(s.n>=8||s.time<=0){const v=s.pts;story=null;later(()=>done(v),700)}}
fx.draw(x,dt)})};
/* ================= 2. GAMELAN TILES ================= */
const SONGS=[TUNES.suwe,TUNES.lir,TUNES.gundul];
PLAY.gamelan=done=>{quiet();view(`${topbar()}<h2>${t('Pilih lagu Jawa','Choose a Javanese song','ジャワの歌を選ぶ')}</h2>${SONGS.map((s,i)=>`<button class="opt" data-s="${i}"><b>${tr(s.n)}</b><br><small>${[t('santai','easy','やさしい'),t('sedang','medium','ふつう'),t('cepat','fast','はやい')][i]}</small></button>`).join('')}<button class="opt" id="fr"><b>${t('Saron & Gong bebas','Free saron & gong','自由演奏')}</b><br><small>${t('kenali nadanya dulu','learn the tones first','音を覚えよう')}</small></button>`,ISL[1][2]);
wireBack();on('[data-s]',(e,i)=>tiles(SONGS[i],done));tap('fr',()=>freeSaron(()=>PLAY.gamelan(done)))};
function tiles(song,done){stage('gamelan');BACK2=()=>PLAY.gamelan(done);const[c,x,pos,H]=canvas(),fx=fxSys(),line=H-92,speed=200;
const LANE={l6:0,1:0,2:0,3:1,4:1,5:2,6:3,7:3,h1:3};let at=2.4;const seq=[...parse(song.m),...parse(song.m)],notes=seq.map(q=>{const n={l:LANE[q.k],k:q.k,f:NOTE[q.k],t:at,d:q.long?song.b*.9:0,s:0};at+=song.b*(q.long?2:1);return n});
let T0=0,combo=0,best=0,score=0,flash=[0,0,0,0],held={},end=at+1.2,over=false;const max=notes.reduce((a,n)=>a+(n.d?2:1),0);
const judge=(p)=>{combo++;best=Math.max(best,combo);score+=p;};
c.onpointerdown=e=>{const[px]=pos(e),l=clamp(px/90|0,0,3);flash[l]=.18;const n=notes.find(n=>!n.s&&n.l===l&&Math.abs(n.t-T0)<.24);
if(n){const perf=Math.abs(n.t-T0)<.1;n.s=n.d?2:1;saron(n.f,0,.3);saron(n.f/2,.01,.1);judge(perf?1:.7);fx.add(l*90+45,line,perf?'#ffe08a':'#9fe8ff',14);fx.text(l*90+45,line-40,perf?t('PAS!','PERFECT!','最高！'):t('Bagus','Good','いいね'));if(n.d)held[e.pointerId]=n;if(combo&&combo%10===0)gong(0,.25)}else{combo=0;osc(120,0,.15,.2,'square')}};
c.onpointerup=c.onpointercancel=e=>{const n=held[e.pointerId];if(n){delete held[e.pointerId];if(n.s===2){n.s=1;if(T0>n.t+n.d*.6){judge(1);fx.text(n.l*90+45,line-40,t('Tahan OK','Hold OK','ホールド'))}else combo=0}}};
loop((dt,now)=>{T0+=dt;x.fillStyle=grad(x,0,H,'#2a1206','#5a2a10','#8a4a18');x.fillRect(0,0,360,H);
x.strokeStyle='#e7b84a22';x.lineWidth=2;for(let i=0;i<9;i++)for(let j=0;j<12;j++){x.beginPath();x.arc(i*45,j*70+(T0*20%70),14,0,7);x.stroke()}
for(let l=0;l<4;l++){x.fillStyle=l%2?'#0003':'#0001';x.fillRect(l*90,0,90,H);if(flash[l]>0){flash[l]-=dt;x.fillStyle=grad(x,line-200,line,'#ffe08a00','#ffe08a88');x.fillRect(l*90,line-200,90,200)}
x.fillStyle=grad(x,line-12,line+40,'#f6d57a','#8a5a12');rr(x,l*90+7,line-10,76,46,12);x.fill();x.fillStyle='#6b430c';x.beginPath();x.arc(l*90+45,line+13,9,0,7);x.fill();}
x.fillStyle='#fff6';x.fillRect(0,line+12,360,2);
for(const n of notes){const y=line+13-(n.t-T0)*speed,len=n.d*speed;if(n.s===1||y<-60||y-len>H+40)continue;
if(!n.s&&T0-n.t>.24){n.s=3;saron(n.f,0,.06);combo=0;fx.text(n.l*90+45,line-30,t('Lewat','Miss','ミス'),'#ff9d8a')}
if(n.s===2&&T0>=n.t+n.d){n.s=1;judge(1);for(const k in held)if(held[k]===n)delete held[k];saron(n.f*2,0,.08);continue}
const yy=n.s===2?line+13:y,ln=n.s===2?Math.max(0,(n.t+n.d-T0)*speed):len;
if(ln){x.fillStyle=n.s===2?'#9fe8ffcc':'#e7b84a88';rr(x,n.l*90+28,yy-ln,34,ln,16);x.fill()}
x.globalAlpha=n.s===3?.35:1;x.fillStyle=grad(x,yy-30,yy+30,'#fff0b8','#e0a52e','#9a6410');rr(x,n.l*90+10,yy-28,70,56,14);x.fill();x.strokeStyle='#fff8';x.lineWidth=2;x.stroke();x.fillStyle='#7a4b0c';x.beginPath();x.arc(n.l*90+45,yy,11,0,7);x.fill();txt(x,{l6:'6̣',h1:'1̇'}[n.k]||n.k,n.l*90+45,yy,18,'#ffe9a8');x.globalAlpha=1}
txt(x,song.n,180,20,15,'#ffe08a');if(combo>1)txt(x,combo+'x',180,70,34);x.fillStyle='#0006';x.fillRect(0,0,360,6);x.fillStyle='#ffd23f';x.fillRect(0,0,360*Math.min(1,T0/end),6);
if(T0<2)txt(x,t('Siap…','Ready…','よーい…'),180,H*.4,30);$('#hud2').textContent=Math.round(score/max*100)+'%';fx.draw(x,dt);
if(Math.floor((T0-dt)/(song.b*8))!==Math.floor(T0/(song.b*8))&&T0>2.4)gong(0,.16);if(T0>end&&!over){over=true;gong();later(()=>done(score/max*40),900)}})}
function freeSaron(back){view(`<div class="hud"><button class="chip" id="qt">← ${t('Kembali','Back','戻る')}</button><b>${t('Saron & Gong','Saron & Gong','サロン')}</b><span></span></div><canvas id="cv"></canvas>`,ISL[1][2]);tap('qt',back);
const[c,x,pos,H]=canvas(),F=[294,330,392,440,523,588,660],fx=fxSys(),lit=[0,0,0,0,0,0,0];let g=0;const bh=(H-150)/7;
c.onpointerdown=e=>{const[px,py]=pos(e);if(py>H-130){gong();g=1;return}const i=clamp((py-8)/bh|0,0,6);saron(F[i]);lit[i]=1;fx.add(px,py,'#ffe08a',10)};
loop(dt=>{x.fillStyle=grad(x,0,H,'#3a1a08','#7a3a14');x.fillRect(0,0,360,H);for(let i=0;i<7;i++){const w=330-i*24,y=8+i*bh;lit[i]=Math.max(0,lit[i]-dt*3);x.fillStyle=grad(x,y,y+bh,'#fff0b8',lit[i]>0?'#ffd23f':'#d79a28','#8a5a12');rr(x,180-w/2,y+4,w,bh-10,10);x.fill();x.fillStyle='#6b430c';[24,w-24].forEach(u=>{x.beginPath();x.arc(180-w/2+u,y+bh/2-1,5,0,7);x.fill()});txt(x,['1','2','3','5','6','1̇','2̇'][i],180,y+bh/2-1,18)}
g=Math.max(0,g-dt);x.fillStyle='#b07a1c';x.beginPath();x.arc(180,H-66,58+Math.sin(g*30)*g*5,0,7);x.fill();x.strokeStyle='#f6d57a';x.lineWidth=5;x.stroke();x.fillStyle='#e7b84a';x.beginPath();x.arc(180,H-66,18,0,7);x.fill();txt(x,tr('GONG'),180,H-28,13);fx.draw(x,dt)})}
/* ================= 3. DAPUR PASAR MALAM ================= */
const ING={daging:['Daging sapi','daging'],santan:['Santan','santan'],cabai:['Cabai merah','cabai'],bawangmerah:['Bawang merah','bawang'],bawangputih:['Bawang putih','putih'],jahe:['Jahe','jahe'],lengkuas:['Lengkuas','jahe'],kunyit:['Kunyit','jahe'],serai:['Serai','daun'],daunjeruk:['Daun jeruk','daun2'],tenggiri:['Ikan tenggiri','ikan'],air:['Air','air'],garam:['Garam','garam'],sagu:['Sagu','mangkuk'],telur:['Telur','telur'],minyak:['Minyak','minyak'],gula:['Gula aren','gula'],asam:['Asam jawa','asam'],jeruk:['Jeruk','ikanhias'],pisang:['Pisang','daun2']};
delete ING.jeruk;delete ING.pisang;
const LOOSE=['air','sagu','garam'];
const RECIPE={rendang:[
{k:'pick',need:['cabai','bawangmerah','bawangputih','jahe','lengkuas','kunyit'],bad:['gula','sagu'],s:'Masukkan bahan bumbu halus ke cobek',where:'cobek'},
{k:'tap',n:22,s:'Ulek! Ketuk cobek berkali-kali',where:'cobek'},
{k:'pick',need:['serai','daunjeruk','santan'],bad:['air','telur'],s:'Tumis bumbu: masukkan serai, daun jeruk, dan santan',where:'wok'},
{k:'pick',need:['daging','garam'],bad:['tenggiri','sagu'],s:'Masukkan daging dan garam',where:'wok'},
{k:'stir',n:6,s:'Aduk memutar supaya santan tidak pecah',where:'wok'},
{k:'time',n:3,fire:1,s:'Masak lama! Ketuk saat api di zona hijau: dari gulai, kalio, sampai rendang',where:'wok'}],
pempek:[
{k:'pick',need:['tenggiri','air','garam'],bad:['daging','santan'],s:'Giling ikan dengan air dan garam',where:'bowl'},
{k:'pick',need:['sagu'],bad:['gula','kunyit','santan'],s:'Tambahkan tepung sagu',where:'bowl'},
{k:'tap',n:18,s:'Uleni pelan-pelan sampai kalis',where:'bowl'},
{k:'pick',need:['telur'],bad:['cabai','asam','serai'],s:'Bentuk kapal selam dan isi telur',where:'bowl'},
{k:'time',n:2,fire:1,s:'Rebus. Jaga api: ketuk saat penunjuk di zona hijau',where:'boil'},
{k:'time',n:2,fire:1,s:'Goreng. Jaga api: ketuk saat penunjuk di zona hijau',where:'fry'},
{k:'pick',need:['gula','asam','bawangputih','cabai','air'],bad:['santan','kunyit','telur'],s:'Buat kuah cuko',where:'cuko'},
{k:'stir',n:4,s:'Aduk cuko sampai gula aren larut',where:'cuko'}]};
PLAY.masak=done=>{view(`${topbar()}<h2>${t('Mau masak apa?','What will you cook?','何を作る？')}</h2>${[['rendang','Rendang','Sumatera Barat'],['pempek','Pempek + Cuko','Sumatera Selatan']].map(([k,n,p])=>[k,tr(n),tr(p)]).map(([k,n,p])=>`<button class="tile" data-k="${k}" data-r="${k}" style="width:100%;min-height:180px;margin:8px 0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;font-size:1.3rem">${n}<small>${p}</small></button>`).join('')}`,ISL[0][2]);
wireBack();on('[data-r]',e=>cook(e.dataset.r,done))};
function cook(kind,done){const R=RECIPE[kind];stage('masak','<div class="tray" id="tray"></div>');BACK2=()=>PLAY.masak(done);const[c,x,pos,H]=canvas(250),fx=fxSys();
let n=0,miss=0,put=[],prog=0,heat=.5,cursor=0,dir=1,shake=0,last=null,ang=0,cooked=0,inZone=0,total=0,cakes=[],over=false,sizzle=0;
const step=()=>R[n];
[...new Set(R.flatMap(s=>[...(s.need||[]),...(s.bad||[])]))].forEach(pic);
/* bahan di cobek/panci: bentuk utuh tanpa latar (assets/ing) */
const ART={},born={};[...new Set(R.flatMap(s=>[...(s.need||[]),...(s.bad||[])]))].forEach(k=>{const im=new Image();im.src=`assets/ing/${k}.png`;ART[k]=im});
const ingd=(p,px,py,s,rot=0)=>{const im=ART[p];if(!im.complete||!im.width)return;const d=s*1.3,fall=Math.max(0,1-(performance.now()-(born[p]||0))/350);x.save();x.translate(px,py-fall*fall*90);x.rotate(Math.sin(rot)*.25);x.shadowColor='#0007';x.shadowBlur=6;x.shadowOffsetY=5;x.drawImage(im,-d/2,-d/2,d,d);x.restore()};
/* seret bahan dari nampan ke masakan; ketuk tetap bisa */
const dragIng=(b,use)=>{let g,st,moved=false;const clear=()=>{g&&g.remove();g=st=null;b.classList.remove('drag')};
b.onpointerdown=e=>{moved=false;if(b.classList.contains('used'))return;st=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)};
b.onpointermove=e=>{if(!st)return;if(!g&&Math.hypot(e.clientX-st[0],e.clientY-st[1])>8){moved=true;g=document.createElement('img');g.src=ART[b.dataset.g].src;g.className='dragghost';document.body.appendChild(g);b.classList.add('drag')}if(g){g.style.left=e.clientX+'px';g.style.top=e.clientY+'px'}};
b.onpointerup=e=>{if(g){const r=c.getBoundingClientRect();if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom)use()}clear()};b.onpointercancel=clear;
b.onclick=()=>{if(!moved)use();moved=false}};
const ingName=k=>tr(ING[k][0]);
/* daftar bahan yang harus dimasukkan pada langkah ini */
const needList=s=>`<div class="need"><b>${t('Bahan yang dimasukkan','Ingredients to add','入れる材料')}:</b>${s.need.map(k=>`<span data-need="${k}">${ingName(k)}</span>`).join('')}</div>`;
const setTray=()=>{const s=step(),box=$('#tray');if(!s)return box.innerHTML='';
if(s.k==='pick'){box.innerHTML=needList(s)+shuf([...s.need,...s.bad]).map(k=>`<button class="ing" data-k="${k}" data-g="${k}"><img src="${LOOSE.includes(k)?`assets/ing/${k}.png`:icu(ING[k][1])}" style="width:${LOOSE.includes(k)?72:55}%;margin-top:-12px" alt=""><b>${ingName(k)}</b></button>`).join('');fill();
document.querySelectorAll('.ing').forEach(b=>{if(!LOOSE.includes(b.dataset.g))pic(b.dataset.g).then(i=>{if(!i)return;b.style.backgroundImage=`url("${i.src}")`;b.classList.add('ph');const m=b.querySelector('img');m&&m.remove()});dragIng(b,()=>{const k=b.dataset.g;if(b.classList.contains('used')||step()!==s)return;if(s.need.includes(k)){b.classList.add('used');document.querySelector(`[data-need="${k}"]`)?.classList.add('ok');born[k]=performance.now();put.push(k);sfx(s.where==='wok'?'sizzle':'drop');fx.add(180,H*.45,'#ffcf6b',10);if(s.need.every(q=>b.parentNode.querySelector(`[data-g="${q}"].used`)))later(next,k==='telur'?1900:600);if(k==='telur')later(()=>sfx('splash'),420)}else{miss++;b.classList.add('no');sfx('no');pop(t('Bukan itu bahannya!','Not that one!','それは違うよ！'),1200)}})})}
else if(s.k==='time')box.innerHTML=`<button class="btn" id="lift" style="grid-column:1/-1">${s.fire?t('🔥 KETUK di zona hijau!','🔥 TAP in the green zone!','🔥 緑でタップ！'):t('ANGKAT!','LIFT!','引き上げる！')}</button>`,tap('lift',()=>{if(prog>=s.n)return;const good=Math.abs(cursor-.66)<.11;if(good){sfx('ok');prog++;fx.text(180,H*.35,t('Pas!','Perfect!','ばっちり！'))}else{miss++;sfx('no');fx.text(180,H*.35,s.fire?(cursor<.66?t('Api terlalu kecil','Fire too low','火が弱い'):t('Api terlalu besar','Fire too high','火が強い')):(cursor<.66?t('Masih mentah','Too raw','まだ早い'):t('Kelamaan','Overdone','やりすぎ')),'#ff9d8a')}if(prog>=s.n)later(next,500)});
else box.innerHTML=`<p style="grid-column:1/-1">${s.k==='tap'?t('Ketuk gambar masakannya','Tap the pot','鍋をタップ'):t('Geser jari memutar di gambar','Circle your finger on the pot','指でくるくる混ぜて')}</p>`};
const next=()=>{n++;prog=0;cursor=0;put=step()?.k==='pick'?[]:put;sfx('ok');if(n>=R.length){over=true;return plate()}setTray()};
c.onpointerdown=e=>{const s=step();last=pos(e);ang=null;if(s?.k==='tap'){prog++;shake=.18;sfx('dig');const[px,py]=last;fx.add(px,py,kind==='rendang'?'#d9481f':'#f4e9d4',8);if(prog>=s.n)next()}c.setPointerCapture(e.pointerId)};
c.onpointerup=()=>last=null;c.onpointermove=e=>{const s=step();if(!last||s?.k!=='stir')return;const[px,py]=pos(e),a=Math.atan2(py-H*.55,px-180);if(ang!==null){let d=a-ang;d=Math.atan2(Math.sin(d),Math.cos(d));prog+=Math.abs(d)/(Math.PI*2);cursor+=d;sizzle+=Math.abs(d);if(sizzle>2){sizzle=0;sfx('sizzle')}if(prog>=s.n)next()}ang=a};
const meat=Array.from({length:14},(_,i)=>({a:i*2.4,r:18+(i*37%80),s:rnd(16,24),j:Array.from({length:7},()=>rnd(.7,1.15))}));
const mix=(a,b,k)=>{const h=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),A=h(a),B=h(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*k))})`};
const chunk=(px,py,s,j,col)=>{x.beginPath();j.forEach((v,i)=>{const a=i/j.length*6.283;x[i?'lineTo':'moveTo'](px+Math.cos(a)*s*v,py+Math.sin(a)*s*v*.72)});x.closePath();x.fillStyle=col;x.fill();x.strokeStyle='#0004';x.lineWidth=2;x.stroke();x.fillStyle='#fff3';x.beginPath();x.ellipse(px-s*.25,py-s*.2,s*.3,s*.13,-.4,0,7);x.fill()};
const flame=(cy,pow,now)=>{for(let i=0;i<13;i++){const px=90+i*15,h=(18+pow*46)*(.7+.3*Math.sin(now*17+i*2.1));x.fillStyle=grad(x,cy,cy-h,'#2c7bff','#6fd0ff00');x.beginPath();x.moveTo(px-9,cy);x.quadraticCurveTo(px,cy-h*1.5,px+9,cy);x.fill();if(pow>.6){x.fillStyle='#ffae3acc';x.beginPath();x.moveTo(px-5,cy);x.quadraticCurveTo(px+Math.sin(now*9+i)*6,cy-h*1.7,px+5,cy);x.fill()}}};
/* kompor dengan api yang besarnya mengikuti penunjuk */
const stove=(base,pow,now)=>{const zone=Math.abs(pow-.66)<.11;x.fillStyle='#1b1b20';rr(x,58,base,244,13,6);x.fill();x.fillStyle=zone?'#3ad06a':'#55555e';rr(x,58,base+9,244,4,2);x.fill();
for(let i=0;i<13;i++){const px=78+i*17,h=(10+pow*pow*78)*(.75+.25*Math.sin(now*17+i*2.1)),w=6+pow*6,tongue=(k,c0,c1)=>{x.fillStyle=grad(x,base,base-h*k,c0,c1);x.beginPath();x.moveTo(px-w*k,base);x.quadraticCurveTo(px-w*k*.9,base-h*k*.45,px+Math.sin(now*11+i)*4,base-h*k);x.quadraticCurveTo(px+w*k*.9,base-h*k*.45,px+w*k,base);x.fill()};
tongue(1,pow<.3?'#2c7bff':'#ff5a1f',pow<.3?'#6fd0ff00':pow>.8?'#e8231f22':'#ffb52a22');if(pow>=.3)tongue(.6,'#ffd23f','#fff3a022');tongue(.25,'#4a9dff','#4a9dff33')}};
const egg=(px,py)=>{x.fillStyle='#fff8ec';x.beginPath();x.ellipse(px,py,15,11,0,0,7);x.fill();x.fillStyle='#ffb21f';x.beginPath();x.arc(px,py,6,0,7);x.fill()};
/* telur jatuh, cangkang pecah dua, isinya masuk ke adonan */
const crack=(px,py,tm)=>{const shell=(u,v,a,top)=>{x.save();x.translate(u,v);x.rotate(a);x.beginPath();x.moveTo(-24,0);x.lineTo(-15,top*7);x.lineTo(-6,-top*3);x.lineTo(3,top*8);x.lineTo(13,-top*2);x.lineTo(24,0);x.bezierCurveTo(22,-top*38,-22,-top*38,-24,0);x.fillStyle='#e7b98c';x.fill();x.strokeStyle='#8a5a30';x.lineWidth=2;x.stroke();x.restore()};
if(tm<.42){const y=py-110+(tm/.42)*(tm/.42)*55;x.fillStyle='#e7b98c';x.beginPath();x.ellipse(px,y,24,31,0,0,7);x.fill();x.strokeStyle='#8a5a30';x.lineWidth=2;x.stroke();return}
const k=Math.min(1,(tm-.42)/.7),yy=py-55+k*k*60;
x.fillStyle='#fffdf4';x.globalAlpha=.92;x.beginPath();x.ellipse(px,yy+2,18+k*30,13+k*3,0,0,7);x.fill();if(k<1){x.beginPath();x.moveTo(px-9,py-52);x.quadraticCurveTo(px,yy-20,px+9,py-52);x.lineTo(px+4,yy);x.lineTo(px-4,yy);x.fill()}x.globalAlpha=1;
x.fillStyle='#ffab12';x.beginPath();x.arc(px,yy,13,0,7);x.fill();x.fillStyle='#ffe08a';x.beginPath();x.arc(px-4,yy-4,4,0,7);x.fill();
const fly=Math.max(0,tm-.9);x.globalAlpha=Math.max(0,1-fly);shell(px-24-k*34,py-62+fly*40,-.5-k*.9,1);shell(px+24+k*34,py-52+fly*40,.5+k*.9,-1);x.globalAlpha=1;
if(tm>.5&&tm<1.4)txt(x,t('KREK!','CRACK!','パカッ！'),px+92,py-78,22,'#ffe08a')};
const pempekShape=(px,py,s,gold)=>{x.save();x.translate(px,py);x.beginPath();x.moveTo(-s,0);x.bezierCurveTo(-s*.8,-s*.75,s*.8,-s*.75,s,0);x.bezierCurveTo(s*.6,s*.5,-s*.6,s*.5,-s,0);x.fillStyle=mix('#efe4cf','#d9952f',gold);x.fill();x.strokeStyle=mix('#c9b894','#8a5314',gold);x.lineWidth=3;x.stroke();x.setLineDash([3,5]);x.beginPath();x.moveTo(-s*.75,-s*.18);x.quadraticCurveTo(0,-s*.75,s*.75,-s*.18);x.stroke();x.setLineDash([]);x.restore()};
function plate(){const k=kind==='rendang'?'rendang':'pempek',score=40-miss*3;
view(`<h2>${t('Masakanmu jadi!','Dish ready!','完成！')}</h2><canvas id="cv"></canvas><p>${kind==='rendang'?t('Rendang: santan dan bumbu dimasak lama dari gulai, lalu kalio, sampai kering kehitaman.','Rendang: coconut milk and spices cook slowly from gulai to kalio until dark and dry.','ルンダン：ココナッツミルクと香辛料をグライ、カリオを経て黒く乾くまで煮込みます。'):t('Pempek disajikan dengan cuko: gula aren, asam, bawang putih, dan cabai.','Pempek is served with cuko: palm sugar, tamarind, garlic and chilli.','ペンペッはヤシ砂糖、タマリンド、にんにく、唐辛子のチュコソースでいただきます。')}</p><small id="cr"></small>${btn('nx',t('Sajikan!','Serve!','めしあがれ！'))}`,ISL[0][2]);
const[cv,y,,h2]=canvas(150);tap('nx',()=>done(score));sfx('win');
pic(k).then(img=>{if(!cv.isConnected)return;y.fillStyle=grad(y,0,h2,'#4a2a14','#2a1508');y.fillRect(0,0,360,h2);
/* daun pisang */y.save();y.translate(180,h2/2);y.rotate(-.12);y.fillStyle='#2f7d32';y.beginPath();y.ellipse(0,0,178,h2*.4,0,0,7);y.fill();y.strokeStyle='#7fc46a88';y.lineWidth=2;for(let i=-160;i<170;i+=18){y.beginPath();y.moveTo(i,0);y.lineTo(i+22,-h2*.34);y.moveTo(i,0);y.lineTo(i+22,h2*.34);y.stroke()}y.restore();
const r=Math.min(138,h2*.42),cy=h2/2;y.fillStyle='#f7f3ea';y.shadowColor='#0008';y.shadowBlur=20;y.beginPath();y.arc(180,cy,r,0,7);y.fill();y.shadowBlur=0;y.strokeStyle='#1f4e79';y.lineWidth=4;y.beginPath();y.arc(180,cy,r-9,0,7);y.stroke();
y.save();y.beginPath();y.arc(180,cy,r-18,0,7);y.clip();if(img){const s=Math.max((r-18)*2/img.width,(r-18)*2/img.height);y.drawImage(img,180-img.width*s/2,cy-img.height*s/2,img.width*s,img.height*s);const v=CM[k];$('#cr').textContent=t('Foto','Photo','写真')+': '+v[3]+' · '+v[4]}
else{y.fillStyle='#f3e7cf';y.fillRect(0,0,360,h2);if(k==='rendang')meat.forEach(m=>{const ox=Math.cos(m.a)*m.r,oy=Math.sin(m.a)*m.r*.8;y.beginPath();m.j.forEach((v,i)=>{const a=i/7*6.283;y[i?'lineTo':'moveTo'](180+ox+Math.cos(a)*m.s*v,cy+oy+Math.sin(a)*m.s*v)});y.closePath();y.fillStyle='#3d1a0a';y.fill()});else[[-40,-25],[35,-10],[-10,40]].forEach(([u,v])=>{const o=x;y.save();y.translate(180+u,cy+v);y.fillStyle='#d9952f';y.beginPath();y.ellipse(0,0,52,28,0,0,7);y.fill();y.restore()})}y.restore();
if(kind==='pempek'){y.fillStyle='#fff';y.beginPath();y.arc(300,cy+r*.75,40,0,7);y.fill();y.fillStyle='#3a1606';y.beginPath();y.arc(300,cy+r*.75,32,0,7);y.fill();txt(y,tr('cuko'),300,cy+r*.75,14)}})}
loop((dt,now)=>{if(over)return;const s=step();shake=Math.max(0,shake-dt);
x.fillStyle=grad(x,0,H,'#0d1330','#3a1f3d','#5a2d14');x.fillRect(0,0,360,H);
for(let i=0;i<22;i++){x.fillStyle=['#ffcf6b33','#ff7a4a2a','#7ad7ff1f'][i%3];x.beginPath();x.arc((i*83)%360,60+(i*47)%(H*.32)+Math.sin(now+i)*3,6+i%5*4,0,7);x.fill()}
x.strokeStyle='#0008';x.lineWidth=2;x.beginPath();x.moveTo(0,48);x.quadraticCurveTo(180,86,360,48);x.stroke();for(let i=1;i<9;i++){const px=i*40,py=48+Math.sin(i/9*Math.PI)*19+8;x.fillStyle=i%2?'#ffd76a':'#ff8a5a';x.shadowColor=x.fillStyle;x.shadowBlur=14;x.beginPath();x.arc(px,py,7,0,7);x.fill();x.shadowBlur=0}
x.fillStyle=grad(x,H*.74,H,'#7a4a22','#3b220f');x.fillRect(0,H*.74,360,H*.26);
const fire=s?.k==='time',cy=H*(fire?.44:.55),sx=shake?rnd(-5,5):0,w=s?.where||'wok';
if(w!=='cobek'&&w!=='bowl'&&!fire)flame(cy+92,.45,now);
x.save();x.translate(sx,0);
if(w==='cobek'){x.fillStyle='#4d4a46';x.beginPath();x.ellipse(180,cy+20,140,96,0,0,Math.PI);x.fill();x.fillStyle='#6b6660';x.beginPath();x.ellipse(180,cy+20,140,46,0,0,7);x.fill();x.fillStyle='#57524d';x.beginPath();x.ellipse(180,cy+22,116,34,0,0,7);x.fill();
const k=s.k==='tap'?prog/s.n:0;if(k>0){x.fillStyle=`rgba(196,62,22,${k})`;x.beginPath();x.ellipse(180,cy+24,104,29,0,0,7);x.fill()}put.forEach((p,i)=>ingd(p,120+(i%4)*40,cy+8+(i>3?22:0),54*(1-k*.7)));
x.save();x.translate(235,cy-30-(shake?-22:0));x.rotate(.6);x.fillStyle='#77716a';rr(x,-18,-60,36,100,18);x.fill();x.restore()}
else{const steel=w==='bowl'?['#e9eef2','#9aa7b2']:['#4a4a52','#17171b'];x.fillStyle=grad(x,cy,cy+95,steel[0],steel[1]);x.beginPath();x.ellipse(180,cy,158,100,0,0,Math.PI);x.fill();x.fillStyle=steel[1];x.beginPath();x.ellipse(180,cy,158,56,0,0,7);x.fill();x.strokeStyle=steel[0];x.lineWidth=6;x.stroke();
if(w!=='bowl'){x.fillStyle='#2a2a30';rr(x,6,cy-8,30,16,8);x.fill();rr(x,324,cy-8,30,16,8);x.fill()}
let liquid=null;if(w==='wok'){if(fire)liquid=cooked<.5?mix('#e8a94a','#a8481a',cooked*2):mix('#a8481a','#33140a',(cooked-.5)*2);else if(put.includes('santan')||n>2)liquid='#e8a94a';else if(n>=2)liquid='#c4421a'}
if(w==='boil')liquid='#9ccfe8';if(w==='fry')liquid='#e0a92a';if(w==='cuko')liquid=put.includes('gula')||s.k==='stir'?mix('#8a4a20','#2e1004',s.k==='stir'?prog/s.n:0):'#9ccfe8';
if(liquid){x.fillStyle=liquid;x.beginPath();x.ellipse(180,cy+4,w==='wok'&&fire?140-cooked*26:140,46,0,0,7);x.fill();x.fillStyle='#ffffff55';for(let i=0;i<14;i++){const q=(now*(.6+heat)+i*.37)%1;x.beginPath();x.arc(180+Math.cos(i*2.3)*(20+i*8),cy+Math.sin(i*1.7)*30,q*5,0,7);x.fill()}}
if(w==='wok'&&(put.includes('daging')||n>3))meat.forEach(m=>{const a=m.a+cursor*.5;chunk(180+Math.cos(a)*m.r*1.25,cy+Math.sin(a)*m.r*.42,m.s*(1-cooked*.15),m.j,mix('#c9404a','#2c0f06',fire?cooked:.15))});
if(w==='wok')put.filter(p=>p!=='daging'&&p!=='santan').forEach((p,i)=>ingd(p,120+i*62,cy-14,58,cursor));
if(w==='bowl'){const k=s.k==='tap'?prog/s.n:put.includes('sagu')||n>1?.3:0;if(n>0||put.includes('tenggiri')){if(n>=3){pempekShape(180,cy+10,92,0);if(put.includes('telur')&&s.need?.[0]==='telur')crack(180,cy,(performance.now()-born.telur)/1000)}else{x.fillStyle='#e9dcc6';x.beginPath();x.ellipse(180,cy+4,60+k*30,26+k*10+(shake?-6:0),0,0,7);x.fill()}}put.forEach((p,i)=>{if(p!=='telur'&&!(p==='tenggiri'&&n>0))ingd(p,100+i*66,cy-30,66)})}
if(w==='boil'||w==='fry')[[-72,0],[0,14],[70,-2]].forEach(([u,v],i)=>pempekShape(180+u,cy+v+Math.sin(now*3+i)*4+(w==='boil'?(1-cursor)*14:0),38,w==='fry'?clamp(cursor*1.2,0,1):0));
if(w==='cuko')put.forEach((p,i)=>ingd(p,92+i*44,cy-10+Math.sin(now*2+i)*3,52,cursor+i));
if(s.k==='stir'){const a=cursor;x.strokeStyle='#8a5a2b';x.lineWidth=11;x.lineCap='round';x.beginPath();x.moveTo(180+Math.cos(a)*85,cy+Math.sin(a)*30);x.lineTo(250+Math.cos(a)*40,cy-110);x.stroke();x.fillStyle='#a8713a';x.beginPath();x.ellipse(180+Math.cos(a)*85,cy+Math.sin(a)*30,20,12,0,0,7);x.fill()}
x.fillStyle='#ffffff22';for(let i=0;i<8;i++){const q=(now*.5+i/8)%1;if(liquid){x.beginPath();x.arc(120+i*18+Math.sin(now*2+i)*8,cy-30-q*110,8+q*16,0,7);x.fill()}}}
x.restore();
if(fire)stove(cy+142,cursor,now);
x.fillStyle='#000a';rr(x,10,8,340,30,14);x.fill();txt(x,`${n+1}/${R.length}`,34,23,13,'#ffd76a');
const msg=tr(s.s);x.font='600 14px Fredoka,system-ui,sans-serif';let lines=[''];(LI()===2?[...msg]:msg.split(/(?<= )/)).forEach(wd=>{if(lines.at(-1)&&x.measureText(lines.at(-1)+wd).width>312)lines.push('');lines[lines.length-1]+=wd});x.fillStyle='#000a';rr(x,10,H*.74+6,340,lines.length*20+10,12);x.fill();lines.forEach((l,i)=>txt(x,l.trim(),180,H*.74+21+i*20,14));
let pr=null;if(s.k==='tap'||s.k==='stir')pr=prog/s.n;
if(s.k==='time'){cursor+=dt*dir*.55;if(cursor>1){cursor=1;dir=-1}if(cursor<0){cursor=0;dir=1}x.fillStyle='#0009';rr(x,40,H-26,280,14,7);x.fill();x.fillStyle='#3ad06a';x.fillRect(40+280*.55,H-26,280*.22,14);x.fillStyle='#fff';x.fillRect(40+280*cursor-3,H-30,6,22);txt(x,'🔥',40+280*cursor,H-42,13+cursor*14);if(w==='wok')cooked+=(prog/s.n-cooked)*Math.min(1,dt*4);txt(x,w==='wok'?`${tr(['Gulai','Kalio','Rendang'][Math.min(2,prog)])} ${prog}/${s.n}`:`${prog}/${s.n}`,180,cy-96,22,'#ffd76a')}
if(pr!==null){x.fillStyle='#0008';rr(x,60,44,240,10,5);x.fill();x.fillStyle='#ffd23f';rr(x,60,44,Math.max(10,240*Math.min(1,pr)),10,5);x.fill()}
fx.draw(x,dt)});setTray()}
