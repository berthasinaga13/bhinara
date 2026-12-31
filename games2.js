'use strict';
/* ================= 4. PETUALANGAN SELAM ================= */
const LEVELS=()=>[{n:t('Sungai Kalimantan: bersihkan sampah','River cleanup','川のごみ拾い'),d:900,c:['#8a7a3a','#4a4018','#1d1a0a'],want:[['botol',3],['kaleng',3],['sandal',2],['ban',1]],bad:['buaya'],fact:t('Sungai adalah jalan hidup di Kalimantan: ada jukung, klotok, dan pasar terapung.','Rivers are lifelines in Kalimantan: boats and floating markets.','カリマンタンでは川が生活の道。水上市場もある。')},
{n:t('Laut Derawan: foto satwa (jangan diambil!)','Derawan: photograph wildlife','デラワン：生き物を撮影'),d:1150,c:['#2bb3d9','#0d6a9a','#08304f'],want:[['penyu',2],['tiram',2],['gurita',1],['koral',3]],bad:['ban','kaleng'],photo:1,fact:t('Kepulauan Derawan dikenal sebagai tempat penyu hijau bertelur. Satwanya dilindungi.','The Derawan Islands are a green turtle nesting area. Protect them.','デラワン諸島はアオウミガメの産卵地。大切に守ろう。')},
{n:t('Kapal karam: catat artefak seperti arkeolog','Wreck: record artefacts','沈没船の記録'),d:1400,c:['#14628a','#08233f','#020a16'],want:[['jangkar',1],['koin',4],['mangkuk',3],['kompas',1]],bad:['hiu','buntal'],photo:1,fact:t('Benda di kapal karam adalah cagar budaya. Arkeolog mencatatnya, bukan menjarahnya.','Wreck finds are heritage: record, do not loot.','沈没船の遺物は文化財。持ち帰らず記録しよう。')}];
PLAY.selam=done=>{stage('selam');const[c,x,pos,H]=canvas(),fx=fxSys();let lv=0,score=0,L,P,o2,obj,got,cam,goal=null,inv=0,state,wait;
const load=()=>{L=LEVELS()[lv];o2=100;got={};P={x:180,y:90,vx:0,vy:0,f:1};cam=0;goal=null;state='play';obj=[];const put=(k,type,i,n)=>obj.push({k,type,x:rnd(30,330),y:220+(L.d-300)*((i+Math.random()*.8)/n),s:type==='bad'?52:44,vx:type==='bad'&&(k==='hiu'||k==='buaya')?rnd(45,70):0,ph:rnd(0,7)});
L.want.forEach(([k,n])=>{for(let i=0;i<n;i++)put(k,'want',i,n)});for(let i=0;i<5+lv*3;i++)put(pickOne(L.bad),'bad',i,5+lv*3);for(let i=0;i<4;i++)put('gelembung','air',i,4);pop(`<b>${lv+1}/3 · ${L.n}</b><br>${L.fact}`,4200)};
load();c.onpointerdown=e=>{goal=pos(e);c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(goal)goal=pos(e)};c.onpointerup=()=>goal=null;
const all=()=>L.want.every(([k,n])=>(got[k]||0)>=n);
const fin=()=>{state='end';later(()=>done(score),900)};
loop((dt,now)=>{if(state==='play'){o2-=dt*(2.1+lv*.35);inv-=dt;
if(goal){const dx=goal[0]-P.x,dy=goal[1]+cam-P.y,d=Math.hypot(dx,dy);if(d>8){P.vx+=dx/d*520*dt;P.vy+=dy/d*520*dt;if(Math.abs(dx)>6)P.f=dx<0?-1:1}}P.vx*=Math.pow(.05,dt);P.vy=P.vy*Math.pow(.05,dt)+8*dt;P.x=clamp(P.x+P.vx*dt,22,338);P.y=clamp(P.y+P.vy*dt,70,L.d-40);
for(const q of obj){if(q.dead)continue;if(q.vx){q.x+=q.vx*dt;if(q.x<20||q.x>340)q.vx*=-1}if(q.type==='air')q.y-=14*dt,q.y<120&&(q.y=L.d-60);
if(Math.hypot(q.x-P.x,q.y-P.y)<q.s*.62){if(q.type==='air'){o2=Math.min(100,o2+28);sfx('bubble');fx.text(q.x,q.y-cam,'+O₂','#bff4ff');q.y=L.d-60;q.x=rnd(30,330)}
else if(q.type==='want'){q.dead=1;got[q.k]=(got[q.k]||0)+1;sfx(L.photo?'tap':'coin');fx.add(q.x,q.y-cam,'#fff',14);if(L.photo)fx.text(q.x,q.y-cam-20,'📸');if(all())pop(t('Misi lengkap! Berenang ke permukaan.','Mission complete! Surface now.','任務完了！浮上しよう。'))}
else if(inv<=0){inv=1.3;o2-=14;sfx('boom');fx.add(P.x,P.y-cam,'#ff6a4a',18);P.vx=(P.x-q.x)*6;P.vy=(P.y-q.y)*6}}}
if(all()&&P.y<95){score+=10+Math.round(o2/100*3.4);sfx('win');if(++lv>=3){lv=2;fin()}else load()}
if(o2<=0){o2=0;score+=Math.round(Object.values(got).reduce((a,b)=>a+b,0));pop(t('Oksigen habis!','Out of oxygen!','酸素切れ！'));fin()}}
cam=clamp(P.y-H*.45,0,Math.max(0,L.d-H));
const depth=cam/Math.max(1,L.d-H);x.fillStyle=grad(x,-cam*.6,L.d-cam,...L.c);x.fillRect(0,0,360,H);
x.save();x.globalAlpha=.12*(1-depth);x.fillStyle='#fff';for(let i=0;i<5;i++){const b=30+i*80+Math.sin(now*.6+i)*22;x.beginPath();x.moveTo(b,-cam);x.lineTo(b+26,-cam);x.lineTo(b+120,H);x.lineTo(b+50,H);x.fill()}x.restore();
for(let i=0;i<14;i++){const fy=140+i*97%L.d-cam*.8,fxp=((now*(18+i%5*7)*(i%2?1:-1)+i*71)%460+460)%460-50;x.globalAlpha=.55;draw(x,i%3?'ikanhias':'ikan',fxp,fy+Math.sin(now+i)*8,20+i%4*5,0,i%2?-1:1);x.globalAlpha=1}
if(-cam+60>-20){x.fillStyle='#cdf3ff99';x.beginPath();x.moveTo(0,-cam);for(let i=0;i<=360;i+=12)x.lineTo(i,56-cam+Math.sin(i/28+now*3)*5);x.lineTo(360,-cam);x.fill();draw(x,'perahu',290,44-cam,62)}
const by=L.d-cam;x.fillStyle=lv?'#c9b177':'#5a4a26';x.beginPath();x.moveTo(0,by+40);for(let i=0;i<=360;i+=30)x.lineTo(i,by-22+Math.sin(i)*9);x.lineTo(360,by+40);x.fill();
x.strokeStyle='#2f9e5a';x.lineWidth=7;x.lineCap='round';for(let i=0;i<11;i++){const b=14+i*34;x.beginPath();x.moveTo(b,by-12);x.quadraticCurveTo(b+Math.sin(now*1.6+i)*18,by-55,b+Math.sin(now*1.2+i)*12,by-70-i%3*22);x.stroke()}
if(lv===2){x.fillStyle='#3a2a1a';x.beginPath();x.moveTo(40,by-20);x.quadraticCurveTo(190,by+10,330,by-60);x.lineTo(296,by-10);x.lineTo(70,by);x.fill();x.fillRect(150,by-150,8,130);x.fillRect(230,by-120,7,95)}
for(const q of obj){if(q.dead)continue;const y=q.y-cam;if(y<-40||y>H+40)continue;const bob=Math.sin(now*2+q.ph)*4;if(q.type==='want'){x.fillStyle='#fff3';x.beginPath();x.arc(q.x,y+bob,q.s*.55+Math.sin(now*4+q.ph)*2,0,7);x.fill()}
if(q.type==='air'){x.strokeStyle='#e8fbff';x.lineWidth=2;[[0,0,16],[13,-17,8],[-12,13,6]].forEach(([u,v,r])=>{x.beginPath();x.arc(q.x+u,y+v,r,0,7);x.stroke()});txt(x,'O₂',q.x,y,11,'#e8fbff')}else draw(x,q.k,q.x,y+bob,q.s,0,q.vx>0?-1:1)}
/* penyelam */x.save();x.translate(P.x,P.y-cam);x.scale(P.f,1);x.rotate(clamp(P.vy*.004,-.6,.6));if(inv>0&&Math.sin(now*30)>0)x.globalAlpha=.4;const k=Math.sin(now*8)*6;
x.strokeStyle='#16212e';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(-14,2);x.lineTo(-34,4+k);x.moveTo(-14,5);x.lineTo(-33,8-k);x.stroke();x.fillStyle='#ffb02e';[[k],[-k+4]].forEach(([v])=>{x.beginPath();x.moveTo(-32,4+v);x.lineTo(-52,-4+v);x.lineTo(-50,14+v);x.fill()});
x.fillStyle='#d9d9e3';rr(x,-16,-17,26,11,5);x.fill();x.fillStyle='#e2503a';rr(x,-20,-8,36,19,9);x.fill();x.fillStyle='#f1c39a';x.beginPath();x.arc(21,-4,11,0,7);x.fill();x.fillStyle='#9fe6ff';rr(x,21,-11,13,11,4);x.fill();x.strokeStyle='#16212e';x.lineWidth=2;x.stroke();x.strokeStyle='#e2503a';x.lineWidth=6;x.beginPath();x.moveTo(2,4);x.lineTo(22,14+k*.4);x.stroke();x.restore();
if(Math.random()<dt*3)fx.add(P.x+P.f*24,P.y-cam-14,'#e8fbffaa',1,-260);
if(depth>.45&&lv===2){const g=x.createRadialGradient(P.x,P.y-cam,50,P.x,P.y-cam,230);g.addColorStop(0,'#0000');g.addColorStop(1,'#000b');x.fillStyle=g;x.fillRect(0,0,360,H)}
fx.draw(x,dt);x.fillStyle='#0009';rr(x,8,8,344,58,14);x.fill();x.fillStyle='#333';rr(x,44,16,230,11,5);x.fill();x.fillStyle=o2<28?'#ff5a4a':'#4ad6ff';rr(x,44,16,Math.max(10,2.3*o2),11,5);x.fill();txt(x,'O₂',26,22,13);txt(x,`${lv+1}/3`,316,22,14,'#ffd76a');
L.want.forEach(([k,n],i)=>{const px=45+i*85;draw(x,k,px,47,24);txt(x,`${got[k]||0}/${n}`,px+30,48,13,(got[k]||0)>=n?'#7dff9b':'#fff')});
if(all()&&state==='play')txt(x,'▲ '+t('NAIK','SURFACE','浮上'),180,84,20,'#7dff9b')})};
/* sampah sungai dipakai game Jukung Banua */
/* sampah sungai: digambar sendiri, kotak -20..20 */
const SAMPAH={botol:['Botol plastik',-30,.7],kaleng:['Kaleng bekas',-30,.6],kresek:['Kantong plastik',-35,.8],gelas:['Gelas plastik',-25,.8],sandal:['Sandal jepit putus',-30,.65],ban:['Ban bekas',-50,.42],baterai:['Baterai bekas (beracun)',-60,.6],kaca:['Pecahan kaca',-40,.7]};
function sampah(x,k,px,py,s){x.save();x.translate(px,py);x.scale(s/40,s/40);x.lineJoin=x.lineCap='round';
const P=(pts,f,st='#1d1208',w=1.6)=>{x.beginPath();pts.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.closePath();if(f){x.fillStyle=f;x.fill()}if(st){x.strokeStyle=st;x.lineWidth=w;x.stroke()}},L=(pts,st,w=1.6)=>{x.beginPath();pts.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.strokeStyle=st;x.lineWidth=w;x.stroke()},O=(u,v,a,b,f,st='#1d1208',w=1.6)=>{x.beginPath();x.ellipse(u,v,a,b,0,0,7);if(f){x.fillStyle=f;x.fill()}if(st){x.strokeStyle=st;x.lineWidth=w;x.stroke()}};
if(k==='botol'){x.rotate(.6);P([[-4,-19],[4,-19],[4,-14],[9,-8],[9,16],[6,19],[-6,19],[-9,16],[-9,-8],[-4,-14]],'#9fe0ef');P([[-9,-2],[9,-2],[9,8],[-9,8]],'#2f7fd0');P([[-4.5,-20],[4.5,-20],[4.5,-16],[-4.5,-16]],'#e8413a');L([[-5,-7],[-5,-4]],'#fff',2.5);L([[-5,11],[-5,15]],'#fff',2.5)}
else if(k==='kaleng'){x.rotate(-.5);P([[-11,-14],[11,-14],[11,4],[7,7],[11,10],[11,15],[-11,15],[-11,2],[-7,-1],[-11,-5]],'#d8362c');P([[-11,-4],[11,-7],[11,0],[-11,3]],'#f4f4f4',null);O(0,-14,11,3.5,'#cfd6dd');O(0,-14,4,1.4,'#7d8791',null)}
else if(k==='kresek'){P([[-13,-6],[-12,-18],[-6,-18],[-4,-7],[4,-7],[6,-18],[12,-18],[13,-6],[17,6],[12,18],[-3,16],[-13,19],[-17,7]],'#e9eef2','#56616c');L([[-6,-4],[-9,8],[-5,14]],'#9aa7b4');L([[5,-3],[9,5],[4,12]],'#9aa7b4');L([[-1,2],[2,9]],'#9aa7b4')}
else if(k==='gelas'){x.rotate(.35);L([[3,-8],[7,-20],[13,-20]],'#ff5f8f',3);P([[-11,-9],[11,-9],[7,18],[-7,18]],'#dff3f7','#4a6670');P([[-9,3],[9,3],[7,17],[-7,17]],'#b9824a',null);O(0,-9,12,3.5,'#f7fbfc','#4a6670')}
else if(k==='sandal'){x.rotate(-.7);x.beginPath();x.ellipse(0,0,10,19,0,0,7);x.fillStyle='#2f9e7a';x.fill();x.strokeStyle='#123d30';x.lineWidth=2;x.stroke();O(0,0,6.5,15,'#57c4a0',null);L([[-8,1],[0,-10],[5,-4]],'#f2c400',3.5);O(0,-10,2,2,'#f2c400');L([[6,-3],[9,3]],'#f2c400',3.5)}
else if(k==='ban'){O(0,0,19,19,'#26262b','#000',1.6);for(let i=0;i<14;i++){const a=i*.449;L([[Math.cos(a)*14,Math.sin(a)*14],[Math.cos(a+.2)*19,Math.sin(a+.2)*19]],'#55555e',2.6)}O(0,0,9,9,'#4a2a12','#77777f',2.5)}
else if(k==='baterai'){x.rotate(.45);P([[-4,-19],[4,-19],[4,-15],[-4,-15]],'#cfd6dd');P([[-10,-15],[10,-15],[10,18],[-10,18]],'#33363d');P([[-10,-15],[10,-15],[10,-3],[-10,-3]],'#f2a900');P([[2,0],[-5,9],[0,9],[-3,16],[6,6],[1,6]],'#ffe34d',null);L([[-4,-9],[4,-9]],'#1d1208',2.2);L([[0,-13],[0,-5]],'#1d1208',2.2);O(11,16,3,4,'#7ee04a',null);O(-11,19,4,2.5,'#7ee04a',null)}
else{P([[-16,10],[-7,-15],[-1,4]],'#bfeee0cc','#e8fff8');P([[1,-6],[15,-12],[9,8]],'#9fd9cbcc','#e8fff8');P([[-5,8],[11,11],[1,19],[-10,17]],'#cdf5e9cc','#e8fff8');L([[-9,-5],[-6,3]],'#fff',1.8);L([[10,-7],[8,-1]],'#fff',1.8)}
x.restore()}
/* ================= 6. MENARA TENUN ================= */
const TENUN=[{n:'Belah ketupat',c:['#7a1f2b','#f2d7a0','#1d1a2e']},{n:'Tumpal',c:['#14324a','#e8b84b','#f3e4c4']},{n:'Lurik',c:['#2f5d3a','#f3e4c4','#c0562b']},{n:'Bintang',c:['#3d2352','#ffd76a','#e2775a']},{n:'Silang',c:['#8a3b12','#f6ead2','#1f4e79']},{n:'Gerigi',c:['#111','#d9481f','#f6ead2']}];
function cloth(x,m,px,py,w,h,off){const[bg,a,b]=TENUN[m].c;x.save();x.beginPath();rr(x,px,py,w,h,6);x.clip();x.fillStyle=bg;x.fillRect(px,py,w,h);x.translate(off,py);const x0=px-off;
for(let u=Math.floor(x0/28)*28-28;u<x0+w+28;u+=28){const P=(pts,col)=>{x.fillStyle=col;x.beginPath();pts.forEach(([i,j],k)=>x[k?'lineTo':'moveTo'](u+i,j));x.fill()};
if(m===0){P([[14,7],[26,h/2],[14,h-7],[2,h/2]],a);P([[14,13],[20,h/2],[14,h-13],[8,h/2]],b)}else if(m===1){P([[0,h-6],[14,8],[28,h-6]],a);P([[7,h-6],[14,h/2],[21,h-6]],b)}else if(m===2){[[3,5,a],[11,2,b],[17,7,a],[26,2,b]].forEach(([i,wd,col])=>P([[i,0],[i+wd,0],[i+wd,h],[i,h]],col))}
else if(m===3){const s=[];for(let k=0;k<16;k++){const r=k%2?5:13,q=k*Math.PI/8;s.push([14+Math.cos(q)*r,h/2+Math.sin(q)*r])}P(s,a);P([[14,h/2-3],[17,h/2],[14,h/2+3],[11,h/2]],b)}else if(m===4){P([[2,8],[8,8],[26,h-8],[20,h-8]],a);P([[20,8],[26,8],[8,h-8],[2,h-8]],b)}else{P([[0,9],[7,17],[14,9],[21,17],[28,9],[28,15],[21,23],[14,15],[7,23],[0,15]],a);P([[0,h-16],[7,h-8],[14,h-16],[21,h-8],[28,h-16],[28,h-12],[21,h-4],[14,h-12],[7,h-4],[0,h-12]],b)}}
x.restore();x.fillStyle='#f2c14e';x.fillRect(px,py,w,4);x.fillRect(px,py+h-4,w,4);x.strokeStyle='#0006';x.lineWidth=2;rr(x,px,py,w,h,6);x.stroke()}
const FACTS=['Gringsing dari Tenganan, Bali, dibuat dengan teknik ikat ganda.','Kain hinggi Sumba sering menampilkan kuda dan motif lain yang sarat makna.','Di Lombok, perempuan Sasak di Sukarara dikenal dengan tenun songketnya.','Songke adalah kain tenun khas Manggarai, Flores.','Tenun Timor dikenal dengan teknik buna, sotis, dan ikat.'];
PLAY.tenun=done=>{stage('tenun');const[c,x,pos,H]=canvas(),fx=fxSys(),h=38,goal=14;let st=[{x:80,w:200,m:0}],cur,sw=0,lives=3,n=0,perfect=0,cam=0,state='play',falling=[];
const nxt=()=>cur={w:st.at(-1).w,x:80,y:0,m:st.length%6,drop:false,vy:0};nxt();
c.onpointerdown=()=>{if(state==='play'&&!cur.drop){cur.drop=true;sfx('tap')}};
const fin=()=>{state='end';later(()=>done(n/goal*34+Math.min(6,perfect)),1100)};
loop((dt,now)=>{const base=H-50,topY=base-st.length*h;cam+=(Math.max(0,H*.52-topY)-cam)*Math.min(1,dt*4);
if(state==='play'){const hangY=topY-150+cam*0;if(!cur.drop){sw+=dt*(1.5+n*.09);cur.x=180+Math.sin(sw)*(180-cur.w/2-8)-cur.w/2;cur.y=hangY}else{cur.vy+=1500*dt;cur.y+=cur.vy*dt;if(cur.y>=topY-h){const p=st.at(-1),l=Math.max(cur.x,p.x),r=Math.min(cur.x+cur.w,p.x+p.w),ov=r-l;
if(ov<14){lives--;falling.push({...cur,y:topY-h,vy:0,r:0});sfx('no');if(lives<=0)fin();nxt()}else{const perf=Math.abs(cur.x-p.x)<6;if(perf){perfect++;sfx('ok');fx.text(180,topY-h+cam-20,t('PAS!','PERFECT!','ぴったり！'))}else{sfx('drop');falling.push({x:cur.x<p.x?cur.x:r,w:cur.w-ov,m:cur.m,y:topY-h,vy:0,r:0})}
st.push({x:perf?p.x:l,w:perf?p.w:ov,m:cur.m});n++;fx.add(180,topY-h+cam,'#ffe08a',12);if(n%3===0)pop(tr(FACTS[(n/3-1)%FACTS.length]),3200);if(n>=goal){sfx('win');fin()}else nxt()}}}}
const k=clamp(n/goal,0,1);x.fillStyle=grad(x,0,H,k>.6?'#231a4d':'#3d7fc0',k>.6?'#c9577a':'#ffd9a0');x.fillRect(0,0,360,H);
x.fillStyle='#fff4c2';x.beginPath();x.arc(290,120+cam*.15,28,0,7);x.fill();for(let i=0;i<6;i++){x.fillStyle='#ffffff88';const px=((i*90+now*9)%460)-50,py=60+i*53%220+cam*.25;[[0,0,16],[18,-7,20],[38,0,15]].forEach(([u,v,r])=>{x.beginPath();x.arc(px+u,py+v,r,0,7);x.fill()})}
const g=H-30+cam;x.fillStyle='#3f7a52';x.beginPath();x.moveTo(0,g);x.quadraticCurveTo(70,g-190,160,g-60);x.quadraticCurveTo(250,g-160,360,g-20);x.lineTo(360,g+200);x.lineTo(0,g+200);x.fill();
/* candi bentar */x.fillStyle='#8a3b22';[[1,28],[-1,332]].forEach(([s,bx])=>{for(let i=0;i<7;i++)x.fillRect(s>0?bx-24:bx+24-(48-i*6),g-20-i*22,48-i*6,19)});x.fillStyle='#5a3a1a';x.fillRect(0,base+cam+2,360,200);
st.forEach((b,i)=>{const y=base-(i+1)*h+cam;if(y<H+40&&y>-60)cloth(x,b.m,b.x,y,b.w,h,b.x)});
falling.forEach(f=>{f.vy+=900*dt;f.y+=f.vy*dt;f.r+=dt*2;x.save();x.translate(f.x+f.w/2,f.y+cam+h/2);x.rotate(f.r);cloth(x,f.m,-f.w/2,-h/2,f.w,h,0);x.restore()});falling=falling.filter(f=>f.y+cam<H+80);
if(state==='play'){if(!cur.drop){x.strokeStyle='#3a2410';x.lineWidth=3;x.beginPath();x.moveTo(180,0);x.lineTo(cur.x+10,cur.y+cam);x.moveTo(180,0);x.lineTo(cur.x+cur.w-10,cur.y+cam);x.stroke()}cloth(x,cur.m,cur.x,cur.y+cam,cur.w,h,cur.x)}
x.fillStyle='#000a';rr(x,8,8,344,34,12);x.fill();txt(x,`${n}/${goal}`,44,25,17,'#ffe08a');txt(x,tr(TENUN[cur.m].n),180,25,15);txt(x,'♥'.repeat(Math.max(0,lives)),318,25,18,'#ff7a6a');if(n===0&&!cur.drop)txt(x,t('KETUK UNTUK MENJATUHKAN','TAP TO DROP','タップで落とす'),180,H*.4,18);fx.draw(x,dt)})};
/* ================= 7. BANGUN TONGKONAN ================= */
PLAY.rumah=done=>{stage('rumah');const[c,x,pos,H]=canvas(),fx=fxSys(),oy=clamp(H*.5-190,0,200);const motifs=['m_barreallo','m_tedong','m_sulan','m_limbongan'];const art={};motifs.forEach(k=>pic(k).then(i=>art[k]=i));
const wood=(a,b,w,h,col='#8a3b1c')=>{x.fillStyle=col;x.fillRect(a,b,w,h);x.strokeStyle='#2a1206';x.lineWidth=2;x.strokeRect(a,b,w,h)};
const PARTS=[{id:'batu',n:'Batu pondasi',f:'Tiang rumah berdiri di atas batu agar kayunya awet.',x:180,y:300,w:240,h:22,d(){for(let i=0;i<6;i++){x.fillStyle='#8d8d93';rr(x,-114+i*40,-10,30,20,8);x.fill();x.stroke()}}},
{id:'kolong',n:'Sulluk banua (kolong)',f:'Sulluk banua: bagian bawah rumah, di antara tiang-tiang.',x:180,y:262,w:236,h:58,d(){for(let i=0;i<6;i++)wood(-112+i*42,-29,12,58,'#5a2a12');wood(-118,-10,236,7,'#5a2a12')}},
{id:'badan',n:'Kale banua (badan rumah)',f:'Kale banua: ruang tempat tinggal keluarga.',x:180,y:202,w:200,h:66,d(){wood(-100,-33,200,66);for(let i=-90;i<100;i+=20)wood(i,-33,4,66,'#5a2a12')}},
{id:'ukir',n:"Passura' (ukiran)",f:"Passura': ukiran Toraja. Tiap motif punya nama dan makna.",x:180,y:202,w:184,h:44,d(){motifs.forEach((k,i)=>{const a=-92+i*46;wood(a,-22,44,44,'#1d0d05');if(art[k])x.drawImage(art[k],a+2,-20,40,40);else{x.fillStyle='#d9481f';x.beginPath();x.arc(a+22,0,15,0,7);x.fill();x.fillStyle='#f2c14e';x.beginPath();x.arc(a+22,0,6,0,7);x.fill()}})}},
{id:'atap',n:'Rattiang banua (atap)',f:'Atap melengkung seperti perahu, menghadap utara.',x:180,y:122,w:320,h:110,d(){x.fillStyle='#3b2a1c';x.beginPath();x.moveTo(-160,-55);x.quadraticCurveTo(0,45,160,-55);x.quadraticCurveTo(120,30,108,48);x.quadraticCurveTo(0,20,-108,48);x.quadraticCurveTo(-120,30,-160,-55);x.fill();x.stroke();x.strokeStyle='#b88a4a';for(let i=1;i<5;i++){x.beginPath();x.moveTo(-160+i*11,-55+i*21);x.quadraticCurveTo(0,45+i*3,160-i*11,-55+i*21);x.stroke()}x.strokeStyle='#2a1206'}},
{id:'tulak',n:"Tulak somba & tanduk",f:'Tulak somba menopang ujung atap; tanduk kerbau dipajang sebagai tanda upacara keluarga.',x:310,y:214,w:44,h:190,d(){wood(-6,-95,12,190,'#5a2a12');for(let i=0;i<5;i++){const y=-55+i*30;x.strokeStyle='#efe3c8';x.lineWidth=6;x.beginPath();x.moveTo(-22,y-10);x.quadraticCurveTo(-16,y+10,0,y+6);x.quadraticCurveTo(16,y+10,22,y-10);x.stroke()}x.strokeStyle='#2a1206';x.lineWidth=2}}];
const slots=shuf([0,1,2,3,4,5]);PARTS.forEach((p,i)=>{p.ty=p.y+oy;const s=slots[i];p.hx=62+(s%3)*118;p.hy=oy+370+(s/3|0)*((H-oy-390)/1.6);p.cx=p.hx;p.cy=p.hy;p.done=false;p.sc=Math.min(.46,100/p.w,70/p.h)});
let drag=null,mistakes=0,placed=0,state='build',t0=0,endT=false;
c.onpointerdown=e=>{const[px,py]=pos(e);if(state!=='build')return;drag=PARTS.filter(p=>!p.done).find(p=>Math.abs(px-p.cx)<56&&Math.abs(py-p.cy)<44)||null;if(drag){c.setPointerCapture(e.pointerId);sfx('tap')}};
c.onpointermove=e=>{if(drag)[drag.cx,drag.cy]=pos(e)};
c.onpointerup=()=>{const p=drag;drag=null;if(!p)return;if(Math.hypot(p.cx-p.x,p.cy-p.ty)<55){p.done=true;placed++;sfx('ok');fx.add(p.x,p.ty,'#ffe08a',22);pop(`<b>${tr(p.n)}</b><br>${tr(p.f)}`,2600);if(placed===6){state='show';sfx('win');later(()=>jigsaw(mistakes,done),3200)}}else{if(p.cy<oy+340){mistakes++;sfx('no')}p.cx=p.hx;p.cy=p.hy}};
const order=[0,1,2,3,5,4];
loop((dt,now)=>{t0+=dt;x.fillStyle=grad(x,0,H,'#7fc4ea','#d9efd0','#5f9a4a');x.fillRect(0,0,360,H);x.fillStyle='#4f8a5a';x.beginPath();x.moveTo(0,oy+300);x.lineTo(90,oy+80);x.lineTo(190,oy+260);x.lineTo(270,oy+130);x.lineTo(360,oy+300);x.fill();x.fillStyle='#7a9a3c';x.fillRect(0,oy+300,360,40);
x.strokeStyle='#2a1206';x.lineWidth=2;
for(const i of order){const p=PARTS[i];x.save();x.translate(p.x,p.ty);if(p.done)p.d();else{x.setLineDash([7,6]);x.strokeStyle=drag===p?'#fff':'#ffffff99';x.lineWidth=drag===p?3:2;x.strokeRect(-p.w/2,-p.h/2,p.w,p.h);x.setLineDash([])}x.restore()}
if(state==='build'){x.fillStyle='#3a220fdd';rr(x,6,oy+338,348,H-oy-344,18);x.fill();for(const p of PARTS){if(p.done)continue;x.save();x.translate(p.cx,p.cy);const s=drag===p?1:p.sc;if(drag!==p){x.fillStyle='#fbf3e2';rr(x,-54,-42,108,84,12);x.fill()}x.save();x.scale(s,s);x.strokeStyle='#2a1206';x.lineWidth=2;p.d();x.restore();if(drag!==p)txt(x,tr(p.n).split(/ [(（]|（/)[0],0,32,11);x.restore()}}
else txt(x,t('Tongkonan!','Tongkonan!','トンコナン！'),180,oy+380,30,'#ffe08a');
txt(x,`${placed}/6`,324,22,18);if(t0<5&&!placed)txt(x,t('Seret bagian ke garis putus-putus','Drag parts to the outlines','点線にはめよう'),180,22,14);fx.draw(x,dt)})};
function jigsaw(mistakes,done){stage('rumah');const[c,x,pos]=canvas(),n=3+0,W=360,fx=fxSys();let img=null,order=shuf([...Array(n*n).keys()]),sel=null,moves=0,over=false,t0=0,ih=360;if(order.every((v,i)=>v===i))order.reverse();
pic('tongkonan').then(i=>{img=i;if(!i)pop(t('Foto belum terunduh. Pakai motif ukiran.','Photo not downloaded; using carving motif.','写真未取得です。'))});
const piece=(id,px,py,s)=>{const sx=id%n,sy=id/n|0;if(img){const m=Math.min(img.width,img.height),ox=(img.width-m)/2,oy=(img.height-m)/2;x.drawImage(img,ox+sx*m/n,oy+sy*m/n,m/n,m/n,px,py,s,s)}else{x.save();x.beginPath();x.rect(px,py,s,s);x.clip();x.translate(px-sx*s,py-sy*s);x.fillStyle='#5a1d14';x.fillRect(0,0,W,W);for(let k=6;k>0;k--){x.fillStyle=k%2?'#d9481f':'#f2c14e';x.beginPath();x.arc(180,180,k*28,0,7);x.fill()}x.fillStyle='#111';x.beginPath();x.moveTo(20,20);x.lineTo(150,60);x.lineTo(60,150);x.fill();x.restore()}};
c.onpointerdown=e=>{if(over)return;const[px,py]=pos(e),i=(py-50)/120|0,j=px/120|0,k=i*n+j;if(py<50||k<0||k>=n*n)return;if(sel===null){sel=k;sfx('tap')}else{if(sel!==k){[order[sel],order[k]]=[order[k],order[sel]];moves++;sfx('drop')}sel=null;if(order.every((v,i)=>v===i)){over=true;sfx('win');fx.add(180,230,'#ffe08a',60);later(()=>done(40-mistakes*2-Math.max(0,moves-9)-(t0>60?4:0)),2200)}}};
loop(dt=>{if(!over)t0+=dt;const H=c.height/2;x.fillStyle=grad(x,0,H,'#2b1a4a','#5d4a8a');x.fillRect(0,0,360,H);txt(x,t('Ketuk dua kotak untuk menukar','Tap two tiles to swap','2枚タップで入れ替え'),180,26,16);
order.forEach((id,k)=>{const px=(k%n)*120,py=50+(k/n|0)*120;piece(id,px+(over?0:2),py+(over?0:2),over?120:116);if(sel===k){x.strokeStyle='#ffe08a';x.lineWidth=6;x.strokeRect(px+4,py+4,112,112)}else if(id===k&&!over){x.strokeStyle='#4ee07a';x.lineWidth=2;x.strokeRect(px+3,py+3,114,114)}});
txt(x,`${t('Langkah','Moves','手数')}: ${moves}`,90,432,16,'#ffe08a');txt(x,`⏱ ${Math.floor(t0)}`,280,432,16);if(over)txt(x,t('Rumah adat Toraja ✓','Toraja traditional house ✓','トラジャの伝統家屋 ✓'),180,H-30,18,'#7dff9b');else{x.save();x.translate(150,452);x.scale(.17,.17);for(let k=0;k<n*n;k++)piece(k,(k%n)*120,(k/n|0)*120,120);x.restore()}fx.draw(x,dt)})}
/* ================= 8. TAMBANG TIMUR (Maluku–Papua): kail berayun ================= */
/* v = poin, w = berat (makin besar makin lambat ditarik), s = ukuran */
const DIG={
emas:{v:120,w:2,s:54,n:'Bongkah emas',i:'Di Mimika, Papua, ada tambang emas dan tembaga Grasberg.'},
emasK:{v:60,w:1,s:34,n:'Butir emas',ic:'emas',i:'Menambang harus diikuti pemulihan lahan agar hutan dan sungai tidak rusak.'},
nikel:{v:80,w:1.4,s:46,n:'Nikel',i:'Halmahera (Maluku Utara) dikenal sebagai salah satu daerah tambang nikel.'},
tembaga:{v:60,w:1.4,s:44,n:'Tembaga',i:'Tembaga Papua dipakai untuk membuat kabel dan alat listrik.'},
mutiara:{v:150,w:.9,s:48,n:'Mutiara',i:'Maluku dan Papua dikenal dengan budidaya mutiara laut selatan.'},
batu:{v:10,w:3.2,s:52,n:'Batu kali',i:''},
karang:{v:-50,w:1.2,s:46,n:'Terumbu karang',i:'Karang adalah rumah ikan. Jangan diambil!'},
gerabah:{v:-60,w:1,s:42,n:'Benda cagar budaya',i:'Benda bersejarah harus dilaporkan, bukan diambil.'},
limbah:{v:-80,w:2.2,s:46,n:'Drum limbah',i:'Limbah bocor meracuni tanah dan sungai. Waktu berkurang!'},
tnt:{v:0,w:1,s:42,n:'Peti TNT',i:'Meledak! Benda di sekitarnya ikut hancur.'}};
function digIcon(x,k,cx,cy,s){x.save();x.translate(cx,cy);x.scale(s/60,s/60);x.lineJoin=x.lineCap='round';x.lineWidth=2.5;x.strokeStyle='#1c0f06';
const P=(pts,f)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=f;x.fill();x.stroke()},C=(u,v,r,f)=>{x.beginPath();x.arc(u,v,r,0,7);x.fillStyle=f;x.fill();x.stroke()};
if(k==='nikel'||k==='tembaga'||k==='emas'){const[a,b]={nikel:['#cfe8da','#7fae97'],tembaga:['#f0a066','#a8521f'],emas:['#ffe36a','#d59a12']}[k];P([[-22,14],[-17,-8],[-4,-2],[-8,18]],b);P([[-8,18],[-5,-20],[9,-24],[16,-2],[8,20]],a);P([[8,20],[16,-2],[24,8],[20,18]],b);x.strokeStyle='#ffffffaa';x.beginPath();x.moveTo(-1,-14);x.lineTo(2,8);x.stroke()}
else if(k==='pala'||k==='cengkih'){P([[-22,-4],[22,-4],[19,20],[-19,20]],'#8a5426');P([[-24,-14],[24,-14],[22,-4],[-22,-4]],'#b4742f');x.fillStyle='#ffd23f';x.fillRect(-4,-9,8,11);x.strokeRect(-4,-9,8,11);
if(k==='pala'){C(-10,9,8,'#c98b4a');C(11,9,8,'#c98b4a');x.strokeStyle='#d5312c';x.beginPath();x.moveTo(-16,7);x.quadraticCurveTo(-10,14,-4,6);x.moveTo(5,7);x.quadraticCurveTo(11,14,17,6);x.stroke()}else[-11,0,11].forEach(u=>{x.fillStyle='#4a1f12';x.fillRect(u-2,6,4,12);C(u,5,4,'#8a3a1c')})}
else if(k==='karang'){x.strokeStyle='#1c0f06';x.lineWidth=11;const br=()=>{x.beginPath();x.moveTo(0,22);x.lineTo(0,-4);x.lineTo(-4,-22);x.moveTo(0,8);x.lineTo(-18,-4);x.lineTo(-20,-16);x.moveTo(0,0);x.lineTo(17,-10);x.lineTo(16,-22);x.stroke()};br();x.strokeStyle='#ff6f7d';x.lineWidth=7;br()}
else if(k==='gerabah'){P([[-9,-22],[9,-22],[7,-13],[19,0],[16,16],[7,22],[-7,22],[-16,16],[-19,0],[-7,-13]],'#c4663a');x.strokeStyle='#ffe2b8';x.beginPath();x.moveTo(-17,3);for(let i=-17;i<=17;i+=7)x.lineTo(i+3.5,(i/7&1)?9:-3);x.stroke()}
else if(k==='sagu'){x.strokeStyle='#1c0f06';x.lineWidth=9;const r=()=>{x.beginPath();x.moveTo(0,-22);x.quadraticCurveTo(-4,0,-20,22);x.moveTo(-1,-8);x.quadraticCurveTo(10,6,20,20);x.moveTo(-4,2);x.quadraticCurveTo(2,12,0,24);x.stroke()};r();x.strokeStyle='#d9b77a';x.lineWidth=5;r();x.lineWidth=2;x.strokeStyle='#1c0f06';P([[0,-22],[-16,-26],[-6,-16]],'#57b04a');P([[0,-22],[16,-27],[8,-15]],'#57b04a')}
else if(k==='pipa'){x.fillStyle='#4aa9e8';x.fillRect(-28,-9,56,18);x.strokeRect(-28,-9,56,18);x.fillStyle='#2b6f9e';[-16,12].forEach(u=>{x.fillRect(u,-13,6,26);x.strokeRect(u,-13,6,26)});C(0,19,4,'#bfeaff')}
else{P([[-17,-20],[17,-20],[17,20],[-17,20]],'#6d7a3a');x.strokeRect(-17,-8,34,16);P([[0,-10],[11,9],[-11,9]],'#ffd23f');x.fillStyle='#1c0f06';x.fillRect(-1.5,-3,3,6);x.fillRect(-1.5,5,3,2)}
x.restore()}
/* ikon tambahan: batu, peti TNT, kerang mutiara, tikus tanah */
function extraIcon(x,k,cx,cy,s,open=1){x.save();x.translate(cx,cy);x.scale(s/60,s/60);x.lineJoin=x.lineCap='round';x.lineWidth=2.5;x.strokeStyle='#1c0f06';
const P=(pts,f)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=f;x.fill();x.stroke()},C=(u,v,a,b,f,st=1)=>{x.beginPath();x.ellipse(u,v,a,b,0,0,7);x.fillStyle=f;x.fill();if(st)x.stroke()};
if(k==='batu'){P([[-26,8],[-20,-14],[-2,-23],[19,-17],[27,2],[18,20],[-10,23]],'#8d8d99');P([[-20,-14],[-2,-23],[19,-17],[4,-6],[-12,-4]],'#b3b3bf')}
else if(k==='tnt'){P([[-22,-18],[22,-18],[22,22],[-22,22]],'#c8362b');x.fillStyle='#f4d9a0';x.fillRect(-22,-6,44,16);x.strokeRect(-22,-6,44,16);x.fillStyle='#1c0f06';x.font='900 15px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('TNT',0,3);x.beginPath();x.moveTo(6,-18);x.quadraticCurveTo(10,-30,20,-27);x.stroke();C(21,-27,4,4,'#ffd23f',0)}
else if(k==='tikus'){C(0,4,24,15,'#6b4a3a');C(17,-2,11,10,'#7d5a48');C(28,0,4,3,'#ff9aa2');C(20,-6,2.4,2.4,'#111',0);C(10,-11,5,5,'#a5766a');C(-10,18,6,4,'#ff9aa2');C(10,18,6,4,'#ff9aa2');x.strokeStyle='#ff9aa2';x.beginPath();x.moveTo(-24,4);x.quadraticCurveTo(-36,-2,-31,-12);x.stroke()}
else{const g=open*16;/* kerang */const shell=(dy,dir,f)=>{x.beginPath();x.moveTo(-27,dy);x.quadraticCurveTo(-20,dy+dir*24,0,dy+dir*23);x.quadraticCurveTo(20,dy+dir*24,27,dy);x.closePath();x.fillStyle=f;x.fill();x.stroke();x.beginPath();for(const u of[-16,-6,6,16]){x.moveTo(u*.2,dy+dir*22);x.lineTo(u,dy+dir*2)}x.stroke()};
shell(-g*.6,-1,'#d9a7c7');shell(g*.3,1,'#b77aa6');if(open>.5){C(0,-1,11,11,'#fbf7ff');C(-4,-5,3.5,3.5,'#fff',0)}}
x.restore()}
const digDraw=(x,k,cx,cy,s,open)=>{if(SAMPAH[k])sampah(x,k,cx,cy,s);else if(['batu','tnt','tikus','mutiara'].includes(k))extraIcon(x,k,cx,cy,s,open);else digIcon(x,DIG[k]&&DIG[k].ic||k,cx,cy,s)};
const DIGURL={};const digUrl=k=>DIGURL[k]||(DIGURL[k]=(()=>{const c=document.createElement('canvas');c.width=c.height=96;digDraw(c.getContext('2d'),k,48,48,SAMPAH[k]?80:84,1);return c.toDataURL()})());
const mineRules=()=>{const cell=(k,n,v)=>`<div><img src="${digUrl(k)}" alt="">${n} <b>${v>0?'+':''}${v}</b></div>`;
return`<div class="rules"><section class="yes"><h3>✓ ${t('AMBIL','TAKE','取る')}</h3>${['mutiara','emas','nikel','emasK','tembaga','batu'].map(k=>cell(k,tr(DIG[k].n),DIG[k].v)).join('')}</section><section class="nope"><h3>✕ ${t('HINDARI','AVOID','避ける')}</h3>${['limbah','gerabah','karang'].map(k=>cell(k,tr(DIG[k].n),DIG[k].v)).join('')}${['ban','baterai','botol'].map(k=>cell(k,tr(k==='botol'?'Sampah lain':SAMPAH[k][0]),SAMPAH[k][1])).join('')}${cell('tnt','TNT','💥')}${cell('tikus',tr('Tikus tanah'),t('curi','steals','盗む'))}</section></div><p><b>${t('Mutiara hanya bernilai penuh saat kerang terbuka. Capai target tiap level, lalu belanja di toko tambang.','Pearls only count when the shell is open. Reach each target, then visit the shop.','貝が開いた時だけ真珠は満点。目標を達成して店へ。')}</b></p>`};
function miner(x,cx,cy,s,face,swing){x.save();x.translate(cx,cy);x.scale(face*s/60,s/60);x.lineCap='round';x.strokeStyle='#1c0f06';x.lineWidth=2.5;const R=(u,v,w,h,f)=>{x.fillStyle=f;rr(x,u,v,w,h,4);x.fill();x.stroke()};
R(-10,8,8,18,'#33506b');R(2,8,8,18,'#33506b');R(-13,-7,26,19,'#e9822c');x.fillStyle='#fff6';x.fillRect(-13,0,26,4);x.fillStyle='#c98d62';x.beginPath();x.arc(0,-14,10,0,7);x.fill();x.stroke();x.fillStyle='#ffd23f';x.beginPath();x.arc(0,-18,12,Math.PI,0);x.closePath();x.fill();x.stroke();R(-13,-19,26,4,'#ffd23f');x.fillStyle='#fff';x.beginPath();x.arc(8,-23,3,0,7);x.fill();x.fillStyle='#1c0f06';x.fillRect(4,-13,3,3);
x.translate(10,-2);x.rotate(-.5+swing);x.strokeStyle='#7a4a22';x.lineWidth=4;x.beginPath();x.moveTo(0,0);x.lineTo(17,-12);x.stroke();x.strokeStyle='#cfd8e3';x.beginPath();x.moveTo(9,-21);x.quadraticCurveTo(21,-17,23,-3);x.stroke();x.restore()}
PLAY.tambang=done=>{stage('tambang','<div class="row">'+btn('dy','','ghost')+'</div><div id="shop" style="display:none;position:fixed;inset:0;z-index:30;background:#000c;overflow:auto;padding:24px 16px"></div>');
const[c,x,pos,H]=canvas(64),fx=fxSys(),top=132,ax=180,ay=top,TIME=45,GOALS=[350,500,650];
let lv=0,money=0,earn=0,total=0,time,it,moles,hook,sw=0,state,dyn=1,power=1,bonus=0,shake=0,note='',nt=0;
const say=(m,s=2.2)=>{note=m;nt=s};
const label=()=>{const b=$('#dy');b.textContent=`🧨 ${t('Ledakkan tarikan','Blow up the catch','かかった物を爆破')} (${dyn})`};
const load=()=>{earn=0;time=TIME+bonus;bonus=0;it=[];hook={a:0,len:40,m:0,c:null};state='play';label();
const add=(k,n,deep=0)=>{for(let i=0;i<n;i++){let px,py,n2=0;do{px=rnd(30,330);py=rnd(top+90+deep*(H-top-140),H-32)}while(n2++<80&&it.some(q=>Math.hypot(q.x-px,q.y-py)<(DIG[k]?DIG[k].s:40)*.5+q.s*.5));it.push({k,x:px,y:py,s:DIG[k]?DIG[k].s:(k==='ban'?46:40),ph:rnd(0,6)})}};
add('emas',2,.55);add('mutiara',2,.35);add('nikel',3);add('tembaga',2);add('emasK',3);add('batu',3+lv);
shuf(Object.keys(SAMPAH)).slice(0,4+lv).forEach(k=>add(k,1));add('limbah',1+(lv>0));add('gerabah',1);add('karang',1+(lv>1));if(lv>0)add('tnt',lv);
moles=[];for(let i=0;i<lv;i++)moles.push({x:rnd(40,320),y:top+110+i*(H-top-200)*.55,v:(i?-1:1)*(45+lv*18)});
say(`Level ${lv+1} · ${t('target','target','目標')} ${GOALS[lv]}`+(lv===1?' · '+t('awas tikus & TNT!','moles & TNT!','モグラとTNT！'):lv===2?' · '+t('makin ramai!','even busier!','もっと大変！'):''),3)};
const shellOpen=(q,now)=>Math.sin(now*2.1+q.ph)>-.1;
const shoot=()=>{if(state==='play'&&hook.m===0){hook.m=1;sfx('tap')}};c.onpointerdown=shoot;
tap('dy',()=>{if(state!=='play')return;if(!hook.c){say(t('Dinamit dipakai saat kail sedang menarik benda.','Use it while the hook is carrying something.','引き上げ中に使ってね。'));return}if(dyn<=0)return;dyn--;label();const h=tip();fx.add(h[0],h[1],'#ffb347',24);shake=.3;sfx('boom');hook.c=null});
const tip=()=>[ax+Math.sin(hook.a)*hook.len,ay+Math.cos(hook.a)*hook.len];
const collect=()=>{const q=hook.c;hook.c=null;if(!q)return;let v,name;if(SAMPAH[q.k]){v=SAMPAH[q.k][1];name=tr(SAMPAH[q.k][0])}else{v=DIG[q.k].v;name=tr(DIG[q.k].n);if(q.k==='mutiara'&&!q.open){v=10;name=t('Kerang tertutup','Closed shell','閉じた貝')}}
earn=Math.max(0,earn+v);money=Math.max(0,money+v);sfx(v>0?'coin':'no');fx.text(ax+60,ay-10,(v>0?'+':'')+v,v>0?'#9dffab':'#ff8a7a');
if(q.k==='limbah')time-=5;if(v<0)shake=.25;say(v<0?`✕ ${name}! ${v}`+(q.k==='limbah'?t(' dan −5 detik',' and −5 s','、−5秒'):''):`✓ ${name} +${v}`+(DIG[q.k]&&DIG[q.k].i&&v>100?' · '+t('mantap!','great!','すごい！'):''),1.8);
if(DIG[q.k]&&DIG[q.k].i&&!SEEN[q.k]){SEEN[q.k]=1;pop(`<b>${tr(DIG[q.k].n)}</b><br>${tr(DIG[q.k].i)}`,2400)}};const SEEN={};
const shop=win=>{state='shop';$('#pop').classList.remove('on');const box=$('#shop');const goods=[['dy',t('Dinamit +1','Dynamite +1','ダイナマイト+1'),t('Buang tarikan yang jelek atau berat','Destroy a bad or heavy catch','悪い獲物を壊す'),80],['pw',t('Mesin tarik lebih kuat','Stronger winch','強いウインチ'),t('Tarikan 35% lebih cepat','Pull 35% faster','35%速く'),150],['tm',t('Bekal tambahan','Extra supplies','追加の食料'),t('+10 detik di level depan','+10 s next level','次のレベル+10秒'),100]];
const draw=()=>{box.style.display='block';box.innerHTML=`<div class="card" style="max-width:420px;margin:0 auto;text-align:center"><h2>${win?t('Target tercapai!','Target reached!','目標達成！'):t('Waktu habis','Time up','時間切れ')}</h2><p>${t('Level ini','This level','このレベル')}: <b>${earn}</b> / ${GOALS[lv]}</p><h3>🏪 ${t('Toko Tambang','Mine Shop','鉱山の店')} · 🪙 ${money}</h3>${goods.map(([id,n,d,p])=>`<button class="opt" data-buy="${id}" ${money<p||(id==='pw'&&power>1)?'disabled style="opacity:.45"':''}><b>${n}</b> · 🪙 ${p}<br><small>${d}</small></button>`).join('')}${btn('nxl',t('Lanjut ke level ','Go to level ','次のレベル ')+(lv+2))}</div>`;
box.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const g=goods.find(q=>q[0]===b.dataset.buy);if(money<g[3])return;money-=g[3];sfx('coin');g[0]==='dy'?dyn++:g[0]==='pw'?power=1.35:bonus+=10;draw()});
box.querySelector('#nxl').onclick=()=>{box.style.display='none';lv++;load()}};draw()};
const endLevel=()=>{const win=earn>=GOALS[lv];total+=clamp(earn/GOALS[lv],0,1)*(40/3);sfx(win?'win':'no');
if(win&&lv<2){state='wait';later(()=>shop(true),700)}else{state='end';pop(`<b>${win?t('Semua level tuntas!','All levels cleared!','全クリア！'):t('Target belum tercapai','Target missed','目標未達')}</b><br>Level ${lv+1} · ${earn}/${GOALS[lv]}`,2200);later(()=>done(total),2300)}};
load();
loop((dt,now)=>{shake=Math.max(0,shake-dt);nt-=dt;
if(state==='play'){time-=dt;for(const m of moles){m.x+=m.v*dt;if(m.x<24||m.x>336){m.v*=-1;m.x=clamp(m.x,24,336)}}
if(hook.m===0){sw+=dt*(1.35+lv*.3);hook.a=Math.sin(sw)*1.28}
else{const[hx,hy]=tip(),mole=moles.find(m=>Math.hypot(m.x-hx,m.y-hy)<22);
if(hook.m===1){hook.len+=470*dt;const[nx,ny]=tip();const i=it.findIndex(q=>Math.hypot(q.x-nx,q.y-ny)<q.s*.46);
if(mole){hook.m=2;sfx('no');say(t('Kail ditendang tikus!','The mole kicked your hook!','モグラに蹴られた！'),1.4)}
else if(i>=0){const q=it.splice(i,1)[0];if(q.k==='tnt'){sfx('boom');shake=.5;fx.add(q.x,q.y,'#ffb347',40);const n=it.length;it=it.filter(o=>Math.hypot(o.x-q.x,o.y-q.y)>90);say(t(`BOOM! ${n-it.length} benda hancur`,`BOOM! ${n-it.length} items destroyed`,`ドカン！${n-it.length}個こわれた`),2);hook.m=2}else{q.open=shellOpen(q,now);hook.c=q;hook.m=2;sfx('dig')}}
else if(nx<6||nx>354||ny>H-6)hook.m=2}
else{if(mole&&hook.c){say(t('Tikus mencuri hasil tarikanmu!','A mole stole your catch!','モグラに取られた！'),1.6);sfx('no');hook.c=null}
const w=hook.c?(SAMPAH[hook.c.k]?SAMPAH[hook.c.k][2]+.3:DIG[hook.c.k].w):0;hook.len-=(hook.c?340/w:600)*power*dt;if(hook.len<=40){hook.len=40;hook.m=0;collect()}}}
if(time<=0||(earn>=GOALS[lv]&&hook.m===0)||(hook.m===0&&!it.some(q=>DIG[q.k]&&DIG[q.k].v>0)))endLevel()}
/* gambar */
x.save();if(shake)x.translate(rnd(-4,4),rnd(-4,4));
x.fillStyle=grad(x,0,top,'#5fc3ea','#ffe3b0');x.fillRect(-6,-6,372,top+6);
x.fillStyle='#2f7d55';for(let i=0;i<9;i++){x.beginPath();x.arc(i*46,top-6,22+i*7%3*10,Math.PI,0);x.fill()}
x.fillStyle=grad(x,top,H,['#8a5a2b','#6e4a35','#4b3a4e'][lv],'#2a1710','#120a08');x.fillRect(-6,top,372,H-top+6);x.fillStyle='#ffffff12';for(let i=0;i<46;i++){x.beginPath();x.arc((i*97)%360,top+16+(i*61)%(H-top-24),2+i%4,0,7);x.fill()}
x.fillStyle='#6b3f1d';x.fillRect(98,top-12,164,13);miner(x,134,top-32,52,1,hook.m?Math.sin(now*14)*.5:0);
x.strokeStyle='#3a2410';x.lineWidth=6;x.beginPath();x.arc(ax+28,top-30,14,0,7);x.stroke();x.beginPath();x.moveTo(ax+28,top-30);x.lineTo(ax+28+Math.cos(hook.len/14)*14,top-30+Math.sin(hook.len/14)*14);x.stroke();
for(const q of it){const open=q.k==='mutiara'&&shellOpen(q,now);if(open){x.fillStyle='#ffffff2e';x.beginPath();x.arc(q.x,q.y,q.s*.62,0,7);x.fill()}digDraw(x,q.k,q.x,q.y,q.s,open?1:0);if((q.k==='emas'||q.k==='emasK'||open)&&Math.sin(now*3+q.x)>.8)txt(x,'✦',q.x+q.s*.32,q.y-q.s*.32,14)}
for(const m of moles){x.save();x.translate(m.x,m.y);if(m.v<0)x.scale(-1,1);extraIcon(x,'tikus',0,Math.sin(now*12)*1.5,46);x.restore()}
const[hx,hy]=tip();x.strokeStyle='#e8e8e8';x.lineWidth=2;x.beginPath();x.moveTo(ax+28,top-30);x.lineTo(ax,ay);x.lineTo(hx,hy);x.stroke();
x.save();x.translate(hx,hy);x.rotate(-hook.a);x.strokeStyle='#dfe7f0';x.lineWidth=4;x.beginPath();x.arc(-7,8,8,-1.6,1.4);x.stroke();x.beginPath();x.arc(7,8,8,1.7,4.7);x.stroke();x.restore();
if(hook.c)digDraw(x,hook.c.k,hx,hy+hook.c.s*.42,hook.c.s,hook.c.open?1:0);x.restore();
x.fillStyle='#000b';rr(x,8,8,344,58,14);x.fill();txt(x,`🪙 ${earn} / ${GOALS[lv]}`,92,25,17,'#ffe08a');txt(x,`Lv ${lv+1}/3`,216,25,15);txt(x,`⏱ ${Math.max(0,Math.ceil(time))}`,310,25,17,time<10?'#ff8a7a':'#fff');
x.fillStyle='#fff3';rr(x,20,44,320,9,5);x.fill();x.fillStyle=earn>=GOALS[lv]?'#3fd96a':'#ffc928';rr(x,20,44,Math.max(9,320*clamp(earn/GOALS[lv],0,1)),9,5);x.fill();
if(nt>0){x.font='600 14px Fredoka,system-ui,sans-serif';const w=Math.min(344,x.measureText(note).width+28);x.fillStyle='#000c';rr(x,180-w/2,H-32,w,26,13);x.fill();x.fillStyle='#fff';x.fillText(note,180,H-18,w-20)}
fx.draw(x,dt)})};
