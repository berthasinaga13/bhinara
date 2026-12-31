'use strict';
/* Gambar motif batik. Tiap motif: bg (latar), S (garis yang dicanting, f = warna contoh), d (cecek/titik), l (sawut/garis isen). */
const MCR='#f3e2bd',MSG='#9a551f',MDK='#2a150a',MIN='#14213f';
function motifArt(id){const S=[],d=[],l=[],A=(p,f,w)=>S.push({p,f,w}),D=(x,y,r=2)=>d.push([x,y,r]),Ln=p=>l.push(p);
const rot=(p,cx,cy,a)=>{const c=Math.cos(a),s=Math.sin(a);return p.map(([u,v])=>[cx+u*c-v*s,cy+u*s+v*c])};
const line=(a,b,n=16)=>Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);
const poly=(pts,n=12)=>pts.flatMap((p,i)=>line(p,pts[(i+1)%pts.length],n));
const lens=(r0,r1,w)=>[...bz([r0,0],[r0+(r1-r0)*.25,-w],[r0+(r1-r0)*.75,-w],[r1,0],18),...bz([r1,0],[r0+(r1-r0)*.75,w],[r0+(r1-r0)*.25,w],[r0,0],18)];
const grid=(off,f,step=90)=>{for(let x=off[0]-step;x<=360+step;x+=step)for(let y=off[1]-step;y<=360+step;y+=step)f(x,y)};
let bg=MDK,ink=MCR;
if(id==='kawung'){bg=MDK;
grid([45,45],(x,y)=>{for(let q=0;q<4;q++){const a=Math.PI/4+q*Math.PI/2;A(el(x+Math.cos(a)*34,y+Math.sin(a)*34,29,18,a,36),MCR);A(el(x+Math.cos(a)*34,y+Math.sin(a)*34,17,7,a,26),MSG);
for(const k of[24,34,44])D(x+Math.cos(a)*k,y+Math.sin(a)*k,1.7)}A(el(x,y,6,6,0,14),MSG);D(x,y,2.2)});
grid([0,0],(x,y)=>{[[45,0],[0,45]].forEach(([u,v])=>{for(let q=0;q<4;q++){const a=q*Math.PI/2;D(x+u+Math.cos(a)*7,y+v+Math.sin(a)*7,2.6)}D(x+u,y+v,1.6)})})}
else if(id==='parang'){bg=MSG;const Q=(a,b)=>[(a+b)*.7071,(b-a)*.7071],M=p=>p.map(q=>Q(...q));
for(let k=-4;k<=3;k++){const a0=k*92;A(M(poly([[a0+66,-40],[a0+92,-40],[a0+92,560],[a0+66,560]],40)),MDK);
for(let j=-1;j<=13;j++){const b=j*40,p=(u,v)=>[a0+u,b+v];
A(M([...bz(p(4,14),p(2,-8),p(30,-8),p(30,8),18),...bz(p(30,8),p(30,30),p(46,10),p(60,24),18),...bz(p(60,24),p(74,40),p(52,56),p(44,44),18),...bz(p(44,44),p(30,24),p(8,44),p(4,14),18)]),MCR);
A(M(el(a0+16,b+9,6.5,5,.5,20)),MSG);D(...Q(a0+16,b+9),2);
Ln(M(bz(p(11,20),p(24,22),p(30,38),p(52,38),16)));
A(M(poly([p(79,9),p(87,20),p(79,31),p(71,20)],6)),MCR);D(...Q(a0+79,b+20),2.4)}}}
else if(id==='mega'){bg='#8d1f1a';ink='#fdf6e6';
const cloud=[...bz([-84,14],[-58,12],[-66,-20],[-38,-15]),...bz([-38,-15],[-40,-46],[4,-52],[11,-25]),...bz([11,-25],[30,-48],[64,-30],[50,-6]),...bz([50,-6],[70,-12],[74,8],[88,2]),...bz([88,2],[72,30],[46,32],[34,17]),...bz([34,17],[24,37],[-14,37],[-21,20]),...bz([-21,20],[-36,36],[-66,32],[-84,14])];
const lay=['#14285c','#2b55a0','#6f9fd6','#c6def2'];
for(let r=-1;r<6;r++)for(let c=-1;c<4;c++){const x=c*176+(r&1?88:0),y=r*72+22;lay.forEach((f,i)=>{const s=[1,.76,.53,.31][i];A(cloud.map(([u,v])=>[x+u*s+i*1.5,y+v*s+i*1.5]),f)});
Ln(Array.from({length:30},(_,n)=>{const t=n/29*8.4,q=9-t*.95;return[x+6+Math.cos(t)*q,y+4+Math.sin(t)*q*.8]}))}}
else if(id==='truntum'){bg=MIN;
const fl=(x,y,R,c)=>{for(let k=0;k<8;k++){const a=k*Math.PI/4,tip=[R,0],n=[R*.34,0];A(rot([...bz(tip,[R*.7,R*.02],[R*.56,R*.19],[R*.34,R*.15],16),...bz([R*.34,R*.15],[R*.14,R*.1],[R*.14,-R*.1],[R*.34,-R*.15],16),...bz([R*.34,-R*.15],[R*.56,-R*.19],[R*.7,-R*.02],tip,16)],x,y,a),c);D(...rot([n],x,y,a)[0],R*.045)}
A(el(x,y,R*.17,R*.17,0,24),c);A(el(x,y,R*.08,R*.08,0,14),MIN);D(x,y,R*.045)};
grid([45,45],(x,y)=>fl(x,y,40,'#e9b949'));
grid([0,0],(x,y)=>{fl(x,y,17,'#f6ecd2')});
grid([45,45],(x,y)=>{for(let q=0;q<4;q++){const a=q*Math.PI/2+Math.PI/8;D(x+Math.cos(a)*41,y+Math.sin(a)*41,2.4);D(x+Math.cos(a+.78)*44,y+Math.sin(a+.78)*44,1.8)}});
grid([45,0],(x,y)=>{for(let k=0;k<6;k++){const a=k*Math.PI/3;D(x+Math.cos(a)*7,y+Math.sin(a)*7,2.2)}D(x,y,2.6)});grid([0,45],(x,y)=>{for(let k=0;k<6;k++){const a=k*Math.PI/3;D(x+Math.cos(a)*7,y+Math.sin(a)*7,2.2)}D(x,y,2.6)})}
else if(id==='ceplok'){bg=MDK;
grid([45,45],(x,y)=>{for(let k=0;k<8;k++){const a=k*Math.PI/4;A(rot(lens(11,43,13),x,y,a),k%2?MSG:MCR);Ln(rot(line([19,0],[34,0],8),x,y,a))}A(el(x,y,11,11,0,24),MCR);A(el(x,y,5,5,0,14),MDK);for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.PI/8;D(x+Math.cos(a)*34,y+Math.sin(a)*34,2.4)}});
grid([0,0],(x,y)=>{for(let q=0;q<4;q++)A(rot(lens(3,23,9),x,y,q*Math.PI/2+Math.PI/4),'#2c4170');A(el(x,y,5,5,0,12),MCR)})}
else if(id==='tambal'){bg=MCR;ink=MDK;
for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*90,y=j*90,c=[x+45,y+45],P=[[x,y],[x+90,y],[x+90,y+90],[x,y+90]];
for(let q=0;q<4;q++){const kind=(q+i+j*2)%4,a=-Math.PI/2+q*Math.PI/2,R=(u,v)=>rot([[u,v]],c[0],c[1],a)[0];
A(poly([c,P[q],P[(q+1)%4]],20),[MDK,MCR,MSG,'#2c4170'][kind]);
if(kind===0){for(let u=14;u<42;u+=8)for(let v=-u+8;v<=u-8;v+=8)D(...R(u,v),1.6)}
else if(kind===1){A(rot(lens(10,39,9),c[0],c[1],a),MSG);Ln([R(14,0),R(35,0)]);[-1,1].forEach(s=>A(el(...R(33,s*17),5,5,0,14),MDK))}
else if(kind===2){for(let u=14;u<43;u+=7)Ln([R(u,-u+4),R(u,u-4)])}
else{for(const[u,v]of[[20,0],[34,-14],[34,14]]){A(el(...R(u,v),6.5,6.5,0,16),MCR);D(...R(u,v),2)}}}}}
else if(id==='sekar'){bg=MDK;
for(let x=8;x<360;x+=13)for(let y=8;y<360;y+=13)D(x+(y%26?6:0),y,1.5);
const isle=(cx,cy,r,ph,kind)=>{const shape=k=>Array.from({length:91},(_,i)=>{const a=i/90*6.2832,q=r*k*(1+.14*Math.sin(a*3+ph)+.09*Math.sin(a*5+ph*2)+.035*Math.abs(Math.sin(a*9)));return[cx+Math.cos(a)*q,cy+Math.sin(a)*q]});
A(shape(1.13),MCR);A(shape(1),[MSG,'#2c4170','#7b2418','#4a2a12'][kind]);const s=r*.5;
if(kind===0)for(let q=0;q<4;q++){const a=q*Math.PI/2+Math.PI/4;A(el(cx+Math.cos(a)*s*.66,cy+Math.sin(a)*s*.66,s*.62,s*.37,a,28),MCR);D(cx+Math.cos(a)*s*.66,cy+Math.sin(a)*s*.66,2.4)}
if(kind===1){for(let k=0;k<8;k++)A(rot(lens(4,s*1.15,s*.3),cx,cy,k*Math.PI/4),MCR);A(el(cx,cy,6,6,0,14),MSG)}
if(kind===2){for(let k=0;k<6;k++)A(el(cx+Math.cos(k*1.047)*s*.7,cy+Math.sin(k*1.047)*s*.7,s*.25,s*.25,0,18),MCR);A(el(cx,cy,s*.3,s*.3,0,18),MSG);for(let k=0;k<6;k++)D(cx+Math.cos(k*1.047+.52)*s*1.15,cy+Math.sin(k*1.047+.52)*s*1.15,2.2)}
if(kind===3)for(let u=-r*.6;u<=r*.6;u+=r*.3){const h=Math.sqrt(Math.max(0,r*r*.5-u*u));A(bz([cx+u-h*.5,cy-h*.6],[cx+u,cy-h*.2],[cx+u-6,cy+h*.2],[cx+u+h*.45,cy+h*.6],18));D(cx+u+7,cy-4,2)}};
[[62,62,50,.4,0],[188,48,40,2,3],[302,74,52,1,1],[118,168,46,3,2],[250,176,56,5,0],[46,272,44,1.7,1],[166,292,52,4.2,3],[306,292,48,.9,2],[352,186,30,2.6,3],[2,176,30,4,2],[240,358,30,1,1],[92,362,28,3,0],[128,8,28,5,2],[248,0,30,.2,0]].forEach(a=>isle(...a))}
else if(id==='sidomukti'){bg=MSG;
for(let k=-4;k<=8;k++){const c=k*90;[-4,4].forEach(o=>{A(line([c-360+o,-360],[c+720+o,720],80));A(line([c+720+o,-360],[c-360+o,720],80))})}
for(let x=-45;x<=405;x+=45)for(let y=-45;y<=405;y+=45)if((x/45+y/45)&1)continue;else D(x,y,3);
for(let x=0;x<=360;x+=45)for(let y=0;y<=360;y+=45){const odd=((x/45)+(y/45))&1;if(!odd)continue;
if((x/45)&1){for(const s of[-1,1]){A([...bz([x,y-3],[x+s*14,y-27],[x+s*31,y-16],[x+s*16,y-1],18),...bz([x+s*16,y-1],[x+s*26,y+16],[x+s*7,y+24],[x,y+6],18)],MCR);A(el(x+s*16,y-11,5,4,s*.5,14),'#2c4170');D(x+s*11,y+10,2.4);Ln(bz([x,y-12],[x+s*3,y-22],[x+s*7,y-26],[x+s*11,y-27],10))}A(el(x,y+2,3.5,14,0,20),MDK)}
else{for(let q=0;q<4;q++){A(rot(lens(4,27,10),x,y,q*Math.PI/2),MCR);Ln(rot(line([9,0],[21,0],6),x,y,q*Math.PI/2));D(...rot([[15,0]],x,y,q*Math.PI/2+Math.PI/4)[0],2.6)}A(el(x,y,6,6,0,14),MDK)}}}
else if(id==='udanliris'){bg=MDK;const M=p=>p.map(([a,b])=>[(a+b)*.7071,(b-a)*.7071]);
for(let k=-7;k<=7;k++){const a=k*40,t=((k%4)+4)%4;A(M(poly([[a,-40],[a+30,-40],[a+30,560],[a,560]],40)),[MCR,MSG,MCR,'#2c4170'][t]);
for(let b=-20;b<540;b+=20){const Q=(u,v)=>M([[a+u,b+v]])[0];
if(t===0){A(M(el(a+15,b,9,6.5,0,18)),MSG);D(...Q(15,0),2)}else if(t===1){Ln([Q(3,-8),Q(27,8)]);D(...Q(8,9),2)}else if(t===2){A(M(poly([[a+15,b-9],[a+24,b],[a+15,b+9],[a+6,b]],6)),MDK);D(...Q(15,0),1.8)}else{D(...Q(9,0),2.6);D(...Q(21,10),2.6);D(...Q(15,-6),1.6)}}}}
else if(id==='nitik'){bg=MDK;const sq=(x,y,s,f)=>A(poly([[x,y-s],[x+s,y],[x,y+s],[x-s,y]],5),f);
grid([45,45],(x,y)=>{sq(x,y,7,MCR);for(let k=0;k<8;k++){const a=k*Math.PI/4;sq(x+Math.cos(a)*16,y+Math.sin(a)*16,6,MCR);sq(x+Math.cos(a)*29,y+Math.sin(a)*29,6,k%2?MSG:MCR);if(k%2===0)sq(x+Math.cos(a)*42,y+Math.sin(a)*42,5.5,MCR)}for(let q=0;q<4;q++){const a=q*Math.PI/2+Math.PI/4;D(x+Math.cos(a)*42,y+Math.sin(a)*42,2.4)}});
grid([0,0],(x,y)=>{sq(x,y,19,MSG);sq(x,y,8,MCR);for(let q=0;q<4;q++){const a=q*Math.PI/2+Math.PI/4;D(x+Math.cos(a)*19,y+Math.sin(a)*19,3)}})}
else{/* pring sedapur */bg=MDK;
grid([0,0],(x,y)=>{for(let s=0;s<3;s++){const t=y+s*40;A([...bz([x-8,t+3],[x-5,t+14],[x-5,t+28],[x-8,t+38],14),...line([x-8,t+38],[x+8,t+38],6),...bz([x+8,t+38],[x+5,t+28],[x+5,t+14],[x+8,t+3],14),...line([x+8,t+3],[x-8,t+3],6)],'#c99b3f');Ln([[x-2,t+9],[x-2,t+32]])}
[[1,18,-.55],[1,26,.25],[-1,66,-.3],[-1,74,.55],[1,104,-.15]].forEach(([s,h,r])=>{const a=[x+s*8,y+h],e=[a[0]+s*Math.cos(r)*42,a[1]+Math.sin(r)*42],n=[-Math.sin(r)*11*s,Math.cos(r)*11];A([...bz(a,[a[0]+s*12+n[0],a[1]+n[1]],[e[0]-s*14+n[0],e[1]+n[1]],e,18),...bz(e,[e[0]-s*14-n[0],e[1]-n[1]],[a[0]+s*12-n[0],a[1]-n[1]],a,18)],'#e8d9ad');Ln([a,[a[0]+(e[0]-a[0])*.82,a[1]+(e[1]-a[1])*.82]])})},120);
for(let x=12;x<360;x+=24)for(let y=12;y<360;y+=24)if(Math.abs(((x+60)%120)-60)>52)D(x,y,1.8)}
return{bg,ink,S,d,l}}
/* contoh kain jadi: warna klasik + garis canting + isen */
function paintMotif(x,a,w=1.8){x.fillStyle=a.bg;x.fillRect(0,0,360,360);x.lineCap=x.lineJoin='round';
const path=p=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]))};
a.S.forEach(s=>{path(s.p);if(s.f){x.fillStyle=s.f;x.fill()}x.strokeStyle=s.f?MDK:a.ink;x.lineWidth=s.f?w:w*1.5;x.stroke()});
a.l.forEach(p=>{path(p);x.strokeStyle=a.ink;x.lineWidth=w*1.1;x.stroke()});
a.d.forEach(([u,v,r])=>{x.fillStyle=a.ink;x.beginPath();x.arc(u,v,r,0,7);x.fill();if(a.ink===MDK){x.strokeStyle=MCR;x.lineWidth=.8;x.stroke()}})}
/* foto kain asli (Wikimedia Commons) untuk pembanding */
Object.assign(CM,{"bk_kawung": ["Collectie_NMvWereldculturen,_RV-847-76,_Batikpatroon,_'Kawung_kemplung',_voor_1891.jpg", "3/32", 2000, "Wereldculturen", "lisensi di halaman sumber"], "bk_parang": ["Collectie_NMvWereldculturen,_RV-847-77,_Batikpatroon,_'Parang_rusak_barong',_voor_1891.jpg", "0/04", 2000, "Wereldculturen", "lisensi di halaman sumber"], "bk_mega": ["Batik_Mega_Mendung.jpg", "8/83", 2000, "Wikimedia Commons", "lisensi di halaman sumber"], "bk_truntum": ["Batik_Truntum.jpg", "a/a8", 2000, "Wikimedia Commons", "lisensi di halaman sumber"], "bk_sekar": ["Kain_batik_motif_sekar_jagad.jpg", "6/67", 2000, "Wikimedia Commons", "lisensi di halaman sumber"], "bk_ceplok": ["Collectie_NMvWereldculturen,_RV-847-70,_Batikpatroon,_'Ceplok_danureja',_voor_1891.jpg", "c/ce", 2000, "Wereldculturen", "lisensi di halaman sumber"], "bk_tambal": ["Collectie_NMvWereldculturen,_RV-847-113,_Batikpatroon,_'Tambal_kanoman',_voor_1891.jpg", "b/bf", 2000, "Wereldculturen", "lisensi di halaman sumber"], "bk_udanliris": ["Collectie_NMvWereldculturen,_RV-847-2,_Batikpatroon,_'Udan_iris',_voor_1891.jpg", "c/c9", 2000, "Wereldculturen", "lisensi di halaman sumber"]});
