'use strict';
const $=s=>document.querySelector(s),app=$('#app');
let S={lang:'id',players:[],turn:0,sc:{},snd:true,team:null};/* bahasa awal mengikuti bahasa HP; pilihan pemain yang tersimpan tetap dipakai */
{const l=(navigator.language||'id').slice(0,2);S.lang=l==='ja'?'ja':l==='id'||l==='ms'?'id':'en'}
try{Object.assign(S,JSON.parse(localStorage.bhinara8||'{}'))}catch(e){}
const save=()=>{try{localStorage.bhinara8=JSON.stringify(S)}catch(e){}};
const LI=()=>Math.max(0,['id','en','ja'].indexOf(S.lang)),t=(id,en,ja)=>[id,en??id,ja??en??id][LI()];
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pickOne=a=>a[Math.random()*a.length|0],shuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const items=i=>Object.entries(ISL[i][3]).flatMap(([p,s])=>s.split(';').map(x=>{const[c,n,d]=x.split(':');return{p,c,n,d}}));
/* ---------- latar bergerak tiap pulau ---------- */
let SCENE='';
function scene(col,h){const i=/class="(title|story)/.test(h)?-1:ISL.findIndex(x=>x[2]===col),key=i<0?'':ISL[i][0];app.className=key?'isl isl-'+key:'';
let b=$('#bg');if(!b){b=document.createElement('div');b.id='bg';document.body.prepend(b)}if(key===SCENE)return;SCENE=key;b.innerHTML=key?`<i data-k="${HERO[key]}"></i>`:''}
/* ---------- siklus layar ---------- */
let SID=0,raf=0,timers=[],cleanups=[];
function stop(){SID++;cancelAnimationFrame(raf);timers.forEach(clearInterval);timers=[];cleanups.forEach(f=>{try{f()}catch(e){}});cleanups=[]}
function view(h,c){stop();app.innerHTML=h;scene(c,h);document.body.style.setProperty('--c',c||'#17324d');scrollTo(0,0);setTimeout(fill)}
const on=(s,f)=>document.querySelectorAll(s).forEach((e,i)=>e.onclick=()=>f(e,i));
const tap=(id,f)=>{const e=$('#'+id);if(e)e.onclick=()=>{sfx('tap');f(e)}};
const btn=(id,tx,c='')=>`<button id="${id}" class="btn ${c}">${tx}</button>`;
const later=(f,ms)=>{const s=SID;setTimeout(()=>s===SID&&f(),ms)};
const every=(f,ms)=>timers.push(setInterval(f,ms));
function loop(f){const s=SID;let last=performance.now();const step=now=>{if(s!==SID)return;const dt=Math.min(.05,(now-last)/1000);last=now;raf=requestAnimationFrame(step);f(dt,now/1000)};raf=requestAnimationFrame(step)}
let popT;function pop(h,ms=2600){const p=$('#pop');p.innerHTML=h;p.classList.add('on');clearTimeout(popT);popT=setTimeout(()=>p.classList.remove('on'),ms)}
/* ---------- ikon 3D ---------- */
const IC={daging:'1f969',santan:'1f965',cabai:'1f336-fe0f',bawang:'1f9c5',putih:'1f9c4',jahe:'1fada',daun:'1f33f',daun2:'1f343',ikan:'1f41f',air:'1f4a7',garam:'1f9c2',telur:'1f95a',minyak:'1fad7',gula:'1f36c',asam:'1fad8',nasi:'1f35b',pempek:'1f95f',panci:'1f372',api:'1f525',sendok:'1f944',mangkuk:'1f963',kerang:'1f41a',penyu:'1f422',gurita:'1f419',ikanhias:'1f420',buntal:'1f421',hiu:'1f988',botol:'1f9f4',kaleng:'1f96b',sandal:'1fa74',ban:'1f6de',bom:'1f4a3',dinamit:'1f9e8',beliung:'26cf-fe0f',intan:'1f48e',koin:'1fa99',tiram:'1f9aa',koral:'1fab8',bunga:'1f33a',pala:'1f330',kayu:'1fab5',batu:'1faa8',kado:'1f381',moai:'1f5ff',jangkar:'2693',kompas:'1f9ed',perahu:'26f5',ombak:'1f30a',peta:'1f5fa-fe0f',topeng:'1f3ad',nada:'1f3b5',gendang:'1f941',benang:'1f9f5',rumah:'1f3e0',candi:'1f3db-fe0f',puzzle:'1f9e9',dadu:'1f3b2',piala:'1f3c6',bintang:'2b50',mahkota:'1f451',koki:'1f9d1-200d-1f373',selam:'1f93f',pilot:'1f9d1-200d-2708-fe0f',seni:'1f9d1-200d-1f3a8',dalang:'1f9d1-200d-1f3a4',gunung:'1f3d4-fe0f',pohon:'1f334',kapal:'1f6a2',boom:'1f4a5',hati:'2764-fe0f',pekerja:'1f477',buaya:'1f40a',gelembung:'1f4a8',tangan:'1f91d',bicara:'1f5e3-fe0f',tari:'1f483',jam:'23f1-fe0f',kunci:'1f512',suara:'1f50a',bisu:'1f507',kamera:'1f4f7',buku:'1f4d6',atur:'2699-fe0f',game:'1f3ae'};
const icu=k=>`ic/${IC[k]||k}.webp`,ic=()=>'';
const IMGS={};function spr(k){let i=IMGS[k];if(!i){i=IMGS[k]=new Image();i.src=k.includes('/')||k.includes('.')?k:icu(k)}return i}
const draw=(x,k,px,py,s,rot=0,flip=1)=>{const i=spr(k);if(!i.complete||!i.naturalWidth)return;x.save();x.translate(px,py);x.rotate(rot);x.scale(flip,1);x.drawImage(i,-s/2,-s/2,s,s);x.restore()};
/* ---------- foto (Wikimedia Commons, disimpan oleh service worker) ---------- */
const CU='https://upload.wikimedia.org/wikipedia/commons/';
function cmUrls(k){const[n,h,w]=CM[k],e=encodeURIComponent(n),o=CU+h+'/'+e,svg=n.endsWith('.svg'),th=CU+'thumb/'+h+'/'+e+'/500px-'+e+(svg?'.png':'');return svg||w>500?[th,o]:[o]}
const loadImg=u=>new Promise((ok,no)=>{const i=new Image();if(u.startsWith('http'))i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=u});
const PIC={},READY={};
function pic(k){return PIC[k]=PIC[k]||(async()=>{const list=CM[k]?cmUrls(k):IMG[k]?[IMG[k][0].replace('/1920px-','/960px-'),IMG[k][0]]:[];for(const u of list){try{return READY[k]=await loadImg(u)}catch(e){}}delete PIC[k];return null})()}
/* foto materi: berkas Commons tetap (photos.js), lalu foto bawaan */
function fotoUrls(p){if(p.startsWith('assets/'))return[p];const[a,b,n]=p.split('/'),e=encodeURIComponent(n),o=CU+a+'/'+b+'/'+e,tif=/\.tiff?$/i.test(n),th=w=>CU+'thumb/'+a+'/'+b+'/'+e+'/'+(tif?'lossy-page1-':'')+w+'px-'+e+(tif?'.jpg':'');return tif?[th(960),th(500)]:[th(960),th(500),o]}
const fileName=p=>p.split('/').pop().replace(/_/g,' '),filePage=f=>f?'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(f):'';
const PH={};
function photo(n){return PH[n]=PH[n]||(async()=>{const k=MINE[n],m=k&&IMG[k],list=m?[m[0].replace('/1920px-','/960px-'),m[0]]:FOTO[n]?fotoUrls(FOTO[n][0]):[];
for(const u of list){try{await loadImg(u);return[u,filePage(m?m[3]:FOTO[n][0].startsWith('assets/')?'':fileName(FOTO[n][0])),!m&&FOTO[n][1]]}catch(e){}}delete PH[n];return null})()}
async function paint(e){if(e.dataset.done)return;e.dataset.done=1;const r=e.dataset.k?await pic(e.dataset.k).then(i=>i&&[i.src]):await photo(e.dataset.ph);if(!r){delete e.dataset.done;e.classList.add('nofoto');return}e.style.backgroundImage=`url("${r[0]}")`;e.classList.add('has');const a=e.querySelector('a');if(a&&r[1])a.href=r[1];if(r[2])e.classList.add('ilus')}
function fill(){document.querySelectorAll('[data-ph]:not([data-lazy]),[data-k]:not(.ing)').forEach(paint)}
/* ---------- suara (disintesis, tanpa berkas) ---------- */
let AC,OUT,NZ,mus=0;
function ac(){if(!S.snd)return null;if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();OUT=AC.createGain();OUT.gain.value=.8;const cp=AC.createDynamicsCompressor();OUT.connect(cp);cp.connect(AC.destination);NZ=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NZ.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state==='suspended')AC.resume();return AC}
function osc(f,at,dur,vol,type='sine',to){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain(),tm=c.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,tm);if(to)o.frequency.exponentialRampToValueAtTime(to,tm+dur);g.gain.setValueAtTime(0,tm);g.gain.linearRampToValueAtTime(vol,tm+.005);g.gain.exponentialRampToValueAtTime(.0001,tm+dur);o.connect(g);g.connect(OUT);o.start(tm);o.stop(tm+dur+.05)}
const saron=(f,at=0,v=.25)=>[[1,1,1.5],[2.76,.4,.6],[5.4,.16,.25]].forEach(([r,a,d])=>osc(f*r,at,d,v*a));
const gong=(at=0,v=.3)=>{osc(73,at,3.2,v);osc(147.6,at,2.2,v*.45);osc(221,at,1.2,v*.2)};
function noise(dur,vol,freq,at=0){const c=ac();if(!c)return;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),tm=c.currentTime+at;s.buffer=NZ;f.type='bandpass';f.frequency.value=freq;g.gain.setValueAtTime(vol,tm);g.gain.exponentialRampToValueAtTime(.0001,tm+dur);s.connect(f);f.connect(g);g.connect(OUT);s.start(tm,Math.random()*.4,dur)}
function sfx(k){({tap:()=>osc(660,0,.07,.12,'triangle'),ok:()=>{saron(588);saron(784,.1)},no:()=>osc(220,0,.3,.2,'sawtooth',90),coin:()=>{osc(988,0,.1,.15,'square');osc(1319,.07,.2,.12,'square')},win:()=>{[392,494,588,784].forEach((f,i)=>saron(f,i*.13));gong(.55)},splash:()=>noise(.4,.35,900),sizzle:()=>noise(.6,.18,4200),dig:()=>noise(.12,.5,500),boom:()=>{noise(.6,.8,180);osc(90,0,.6,.5,'sine',35)},bubble:()=>osc(300,0,.18,.18,'sine',900),drop:()=>osc(180,0,.18,.4,'sine',60),gong:()=>gong()})[k]?.()}
const SL=[294,330,392,440,523,588,660,784];
/* ---------- lagu Jawa (not angka, disintesis) ---------- */
const NOTE={l6:440,1:523.25,2:587.33,3:659.25,4:698.46,5:783.99,6:880,7:987.77,h1:1046.5};
const TUNES={suwe:{n:'Suwe Ora Jamu',b:.5,m:'3 4 5 5 4 5- 3 4 4 5 3 4- 5 7 7 h1 h1 7- 7 6 6 4 4 3 3 1-'},
lir:{n:'Lir-ilir',b:.46,m:'l6 l6 3 4 3- l6 l6 3 4 3- l6 l6 3 3 5 6 7- 6 7 5 4 5 6 4- 3 4 3 4 6 5 4 3-'},
gundul:{n:'Gundul-gundul Pacul',b:.36,m:'1 3 1 3 4 5 5- 7 h1 7 h1 7 5- 1 3 1 3 4 5 5- 7 h1 7 h1 7 5- 1 3 5- 4 4 5 4 3 1 4 3 1- 1 3 5- 4 4 5 4 3 1 4 3 1-'}};
const parse=m=>m.split(' ').map(s=>({k:s.replace('-',''),long:s.endsWith('-')}));
let TUNE='';
function play(key,vol){if(TUNE===key&&mus)return;quiet();if(!S.snd)return;TUNE=key;const T=TUNES[key],N=parse(T.m);let i=0,wait=0,beat=0;
mus=setInterval(()=>{const c=ac();if(!c||c.state!=='running')return;if(beat%8===0)gong(0,vol*1.3);beat++;if(wait>0){wait--;return}const q=N[i++%N.length];saron(NOTE[q.k]/(key==='lir'?1:1),0,vol);saron(NOTE[q.k]/2,.01,vol*.35);wait=q.long?1:0},T.b*1000)}
const bgm=()=>playTheme(); /* tema menu ada di music.js */
const music=i=>playIsland(i);
function quiet(){clearInterval(mus);mus=0;TUNE=''}
document.addEventListener('pointerdown',()=>{ac()},true);
/* ---------- kanvas ---------- */
function canvas(extra=0){const c=$('#cv');const top=c.getBoundingClientRect().top+scrollY,w=c.clientWidth||360,h=clamp(innerHeight-top-18-extra,w*1.05,w*1.9);c.width=720;c.height=Math.round(720*h/w);const x=c.getContext('2d');x.scale(2,2);x.textAlign='center';x.textBaseline='middle';
const pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*360/r.width,(e.clientY-r.top)*360/r.width]};return[c,x,pos,c.height/2]}
const txt=(x,s,px,py,size=16,col='#fff',w=600)=>{x.font=`${w} ${size}px Fredoka,system-ui,sans-serif`;x.lineWidth=size/5;x.strokeStyle='#0009';x.lineJoin='round';x.strokeText(s,px,py);x.fillStyle=col;x.fillText(s,px,py)};
const rr=(x,px,py,w,h,r)=>{x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath()};
const grad=(x,y0,y1,...c)=>{const g=x.createLinearGradient(0,y0,0,y1);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g};
/* partikel sederhana */
function fxSys(){const L=[];return{add(px,py,col,n=12,g=220){for(let i=0;i<n;i++)L.push({x:px,y:py,vx:rnd(-90,90),vy:rnd(-140,40),l:rnd(.4,.9),c:col,g,r:rnd(2,5)})},text(px,py,s,col='#ffe08a'){L.push({x:px,y:py,vx:0,vy:-45,l:1,s,c:col,g:0})},draw(x,dt){for(let i=L.length;i--;){const p=L[i];p.l-=dt;if(p.l<=0){L.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;x.globalAlpha=Math.min(1,p.l*2);if(p.s)txt(x,p.s,p.x,p.y,18,p.c);else{x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()}x.globalAlpha=1}}}}
