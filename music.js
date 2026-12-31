'use strict';
/* ===== Musik latar khas tiap pulau, disintesis (tanpa berkas rekaman) ===== */
const wood=(f,at,v)=>{osc(f,at,.45,v);osc(f*3.93,at,.09,v*.35);osc(f*9.2,at,.03,v*.12)};                 /* bilah kayu */
const pluck=(f,at,v,d=1.1)=>{osc(f,at,d,v,'triangle');osc(f*2,at,d*.55,v*.35);osc(f*3,at,d*.25,v*.18,'sawtooth')}; /* dawai */
const bronze=(f,at,v,d=.7)=>{osc(f,at,d,v);osc(f*1.012,at,d,v*.8);osc(f*2.76,at,d*.35,v*.3);osc(f*5.4,at,d*.14,v*.12)}; /* bilah perunggu berombak */
const drum=(f,at,v,d=.22)=>{osc(f*1.5,at,d,v,'sine',f*.7);noise(.04,v*.5,f*9,at)};
const tok=(at,v,f=2600)=>noise(.035,v,f,at);
const reed=(f,at,d,v)=>{const c=ac();if(!c)return;const o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),fl=c.createBiquadFilter(),g=c.createGain(),tm=c.currentTime+at;o.type='sawtooth';o.frequency.value=f;l.frequency.value=6.5;lg.gain.value=f*.018;l.connect(lg);lg.connect(o.frequency);fl.type='bandpass';fl.frequency.value=1500;fl.Q.value=1.4;g.gain.setValueAtTime(0,tm);g.gain.linearRampToValueAtTime(v,tm+.04);g.gain.setValueAtTime(v,tm+d*.7);g.gain.linearRampToValueAtTime(0,tm+d);o.connect(fl);fl.connect(g);g.connect(OUT);o.start(tm);l.start(tm);o.stop(tm+d+.05);l.stop(tm+d+.05)};
const rest=-1;
const ISLMUS=[
/* 0 Sumatra: gondang Batak — taganing bernada, ogung, hesek, sarune */
{n:'Gondang (Sumatra)',dt:.16,f(s,at,v){const T=[196,233,262,311,349],mel=[587,rest,659,698,784,rest,698,659,587,rest,523,587,659,rest,rest,rest,784,rest,880,784,698,rest,659,587,523,rest,587,659,587,rest,rest,rest];
 const pat=[0,2,1,rest,3,2,4,rest,0,1,2,3,4,rest,2,1][s%16];if(pat!==rest)drum(T[pat],at,v*2.2,.18);if(s%2===0)tok(at,v*1.1,5200);if(s%8===0)osc(98,at,1.1,v*2);if(s%8===4)osc(131,at,.8,v*1.5);if(s%8===6)osc(117,at,.5,v*1.1);
 const m=mel[s%32];if(m!==rest)reed(m,at,.3,v*1.1)}},
/* 1 Jawa: gamelan slendro pelan — saron, bonang, kendang, gong ageng */
{n:'Gamelan (Jawa)',dt:.34,f(s,at,v){const S_=[294,338,388,446,512,588,676],bal=[2,1,2,0, 2,1,0,1, 3,3,2,1, 0,1,2,1, 4,5,4,3, 2,1,2,0];
 if(s%2===0){const k=bal[(s/2)%bal.length];saron(S_[k],at,v*1.5);saron(S_[k]/2,at+.01,v*.6)}saron(S_[bal[((s>>1)+(s&1))%bal.length]]*2,at+.02,v*.45);
 if(s%16===0)gong(at,v*3);if(s%8===4)osc(196,at,1.4,v*1.2);if(s%4===2)drum(110,at,v*1.6,.3);if(s%8===7)drum(220,at,v,.12)}},
/* 2 Kalimantan: sape' Dayak — petikan mengalir dan dengung */
{n:'Sape’ (Kalimantan)',dt:.24,f(s,at,v){const mel=[523,587,659,784,659,587,523,440,523,rest,587,523,440,392,440,rest, 659,784,880,784,659,784,659,587,523,587,659,587,523,rest,rest,rest];
 if(s%16===0){pluck(131,at,v*1.6,3);pluck(196,at+.03,v,3)}if(s%4===0)pluck(262,at,v*.9,.8);if(s%4===2)pluck(330,at,v*.6,.6);
 const m=mel[s%32];if(m!==rest){pluck(m,at,v*1.7);if(s%4===0)pluck(m*1.122,at-.0+.055,v*.6,.12),pluck(m,at+.11,v*.9,.5)}if(s%8===4)drum(90,at,v*1.2,.35)}},
/* 3 Bali–NT: gong kebyar — kotekan cepat, ceng-ceng */
{n:'Gong Kebyar (Bali)',dt:.115,f(s,at,v){const P=[554,587,659,831,880,1109,1175],core=[0,1,3,2,4,3,1,2],k=core[(s>>3)%8];
 const polos=[1,0,1,0,0,1,0,1][s%8],sang=[0,1,0,1,1,0,1,0][s%8];if(polos)bronze(P[k],at,v*1.2,.22);if(sang)bronze(P[(k+1)%7],at,v*1.1,.22);
 if(s%4===0)bronze(P[k]/2,at,v*1.3,.9);if(s%2===0)noise(.05,v*.7,7800,at);if(s%64>=56){noise(.09,v*1.8,6500,at);bronze(P[s%7],at,v,.15)}if(s%32===0)gong(at,v*2.8);if(s%8===3||s%8===6)drum(150,at,v*1.6,.14)}},
/* 4 Sulawesi: kolintang — bilah kayu riang dengan tremolo */
{n:'Kolintang (Sulawesi)',dt:.19,f(s,at,v){const ch=[[131,330,392,523],[175,349,440,523],[196,294,392,494],[131,330,392,523]][(s>>3)%4],mel=[659,784,880,784,659,rest,523,659,698,880,1047,880,698,rest,rest,rest,587,784,988,784,587,rest,587,659,523,659,784,1047,784,rest,rest,rest];
 if(s%4===0)wood(ch[0],at,v*2.2);if(s%4===2)wood(ch[0]*1.5,at,v*1.6);if(s%2===1){wood(ch[1],at,v*.8);wood(ch[2],at,v*.8)}
 const m=mel[s%32];if(m!==rest){wood(m,at,v*1.7);if(s%8===4)for(let i=1;i<4;i++)wood(m,at+i*.047,v*(1.1-i*.2))}}},
/* 5 Maluku–Papua: tifa, totobuang, tiupan kerang */
{n:'Tifa & Totobuang (Maluku–Papua)',dt:.15,f(s,at,v){const lo=[1,0,0,1,0,0,1,0, 0,0,1,0,1,0,0,0],hi=[0,0,1,0,1,0,0,1, 0,1,0,1,0,0,1,1],mel=[440,rest,523,rest,659,587,rest,523,440,rest,rest,392,440,rest,rest,rest];
 if(lo[s%16])drum(82,at,v*3,.34);if(hi[s%16])drum(172,at,v*2,.14);if(s%4===2)tok(at,v*1.2,1800);if(s%2===0){const m=mel[(s>>1)%16];if(m!==rest)bronze(m,at,v*1.3,.55)}
 if(s%128===0){reed(196,at,1.6,v*.9);osc(196,at+.02,1.6,v*.8,'triangle',233)}}}];
let mstep=0,mnext=0;
function playIsland(i,vol=.07){const M=ISLMUS[i];if(!M)return;const key='isl'+i;if(TUNE===key&&mus)return;quiet();if(!S.snd)return;TUNE=key;mstep=0;mnext=0;
mus=setInterval(()=>{const c=ac();if(!c||c.state!=='running'||document.hidden)return;if(mnext<c.currentTime)mnext=c.currentTime+.06;while(mnext<c.currentTime+.3){M.f(mstep++,mnext-c.currentTime,vol);mnext+=M.dt}},90)}
/* ===== Tema menu "Nusantara Bersatu": karya asli untuk BHINARA (suling, angklung, kolintang, saron, kendang, gong) ===== */
const pad=(f,at,d,v)=>{const c=ac();if(!c)return;const g=c.createGain(),fl=c.createBiquadFilter(),tm=c.currentTime+at;fl.type='lowpass';fl.frequency.value=1100;g.gain.setValueAtTime(0,tm);g.gain.linearRampToValueAtTime(v,tm+d*.35);g.gain.linearRampToValueAtTime(v*.7,tm+d*.8);g.gain.linearRampToValueAtTime(0,tm+d+.25);fl.connect(g);g.connect(OUT);[.996,1.004].forEach(k=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f*k;o.connect(fl);o.start(tm);o.stop(tm+d+.3)})};
const suling=(f,at,d,v)=>{const c=ac();if(!c)return;const o=c.createOscillator(),h=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),g=c.createGain(),hg=c.createGain(),tm=c.currentTime+at;o.type='sine';h.type='triangle';o.frequency.setValueAtTime(f*.96,tm);o.frequency.exponentialRampToValueAtTime(f,tm+.07);h.frequency.value=f*2;l.frequency.value=5.6;lg.gain.setValueAtTime(0,tm);lg.gain.linearRampToValueAtTime(f*.012,tm+Math.min(.5,d*.6));l.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(0,tm);g.gain.linearRampToValueAtTime(v,tm+.06);g.gain.setValueAtTime(v*.85,tm+d*.85);g.gain.linearRampToValueAtTime(0,tm+d+.08);hg.gain.value=.12;o.connect(g);h.connect(hg);hg.connect(g);g.connect(OUT);[o,h,l].forEach(q=>{q.start(tm);q.stop(tm+d+.12)})};
const angklung=(f,at,d,v)=>{for(let t=0;t<d;t+=.075){osc(f,at+t,.11,v,'triangle');osc(f*2,at+t+.012,.08,v*.45)}};
const THEME=(()=>{const N={G4:392,A4:440,B4:494,C5:523,D5:587,E5:659,F5:698,G5:784,A5:880,B5:988,C6:1047,x:0};
const mel=('G4:2 C5:2 E5:3 D5:1 D5:2 B4:2 G4:4 A4:2 C5:2 E5:3 G5:1 F5:2 E5:2 C5:4 E5:2 G5:2 A5:3 G5:1 G5:2 E5:1 D5:1 D5:4 C5:2 D5:2 F5:2 E5:1 D5:1 C5:8 '+
'A5:3 G5:1 F5:2 A5:2 G5:3 D5:1 G5:4 G5:2 E5:2 B4:2 E5:2 A5:6 G5:2 F5:2 G5:2 A5:2 C6:2 B5:3 A5:1 G5:4 C6:4 G5:2 E5:2 C5:6 x:2').split(' ');
const at_={};let p=0;mel.forEach(m=>{const[n,l]=m.split(':');at_[p]=[N[n],+l];p+=+l});
const C={C:[131,262,330,392],G:[98,247,294,392],Am:[110,262,330,440],F:[87,262,349,440],Em:[82,247,330,392]};
const prog='C G Am F C G F C F G Em Am F G C C'.split(' ').map(k=>C[k]);
return{n:'Nusantara Bersatu (menu)',dt:.27,len:p,f(s,at,v){const i=s%128,st=i%8,ch=prog[i>>3],B=i>=64,d=this.dt;
if(st===0){ch.slice(1).forEach(f=>pad(f,at,d*8,v*.16));drum(ch[0],at,v*1.7,.7)}
if(st===4)drum(ch[0]*1.5,at,v*1.1,.45);
wood(ch[1+[0,1,2,1,0,2,1,2][st]]*2,at,v*(B?.55:.42));
const m=at_[i];if(m&&m[0]){suling(m[0],at,m[1]*d*.95,v*1.55);if(B)angklung(m[0]/2,at,m[1]*d*.85,v*.55);else if(i>=32)saron(m[0]/2,at,v*.5)}
if(st===0||st===3||st===6)drum(96,at,v*1.5,.24);if(st===2||st===5||st===7)tok(at,v*(B?.9:.55),st===7?3200:1900);if(B&&st%2===0)noise(.04,v*.45,7600,at);
if(i===0||i===64)gong(at,v*3.2);if(i>=124)drum(200-(i-124)*22,at+d*.5,v*1.6,.16)}}})();
const playTheme=(vol=.062)=>{if(TUNE==='tema'&&mus)return;quiet();if(!S.snd)return;TUNE='tema';let step=0,next=0;
mus=setInterval(()=>{const c=ac();if(!c||c.state!=='running'||document.hidden)return;if(next<c.currentTime)next=c.currentTime+.06;while(next<c.currentTime+.3){THEME.f(step++,next-c.currentTime,vol);next+=THEME.dt}},90)};
