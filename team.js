'use strict';
/* ===== MAIN TIM: bergiliran di papan, skor per tim ===== */
const TCOL=['#c0462f','#1f6f86','#3f7a3a','#7a4a9a'];
/* angka dadu 1-6 = pulau (urutan sama dengan papan cetak) */
const DICE=[1,0,2,3,4,5];
const player=tm=>tm.members[tm.n%tm.members.length];
function teamStart(){const T=S.team;if(T&&T.list&&!T.over){T.on=true;return view(`${topbar(t('Main Tim','Team Play','チーム戦'))}<h2>${t('Lanjutkan permainan?','Continue the game?','続けますか？')}</h2>${T.list.map(x=>`<div class="rank" style="--c:${x.col}"><i></i><b>${x.name}</b><span>${x.score}</span></div>`).join('')}${btn('ct',t('Lanjutkan','Continue','続ける'))}${btn('nw',t('Mulai baru','New game','新しく始める'),'ghost')}`),wireBack(title),tap('ct',teamHome),tap('nw',()=>{S.team=null;save();teamStart()})}
let n=2;const def=['Tim Garuda','Tim Cenderawasih','Tim Komodo','Tim Orangutan'],keep=def.map(d=>[tr(d),'']);
const draw_=()=>{view(`${topbar(t('Main Tim','Team Play','チーム戦'))}<h1>${t('Siapa saja yang main?','Who is playing?','参加者')}</h1><div class="row">${[2,3,4].map(k=>`<button class="chip ${k===n?'sel':''}" data-n="${k}">${k} ${t('tim','teams','チーム')}</button>`).join('')}</div>
${keep.slice(0,n).map((v,i)=>`<div class="tform" style="--c:${TCOL[i]}"><input id="tn${i}" value="${v[0]}" maxlength="24"><input id="tm${i}" value="${v[1]}" placeholder="${t('nama anggota, pisahkan dengan koma','members, comma separated','メンバー（カンマ区切り）')}"></div>`).join('')}
${btn('go',t('Mulai main','Start','始める'))}`);wireBack(title);
const read=()=>keep.slice(0,n).forEach((v,i)=>{v[0]=$('#tn'+i).value;v[1]=$('#tm'+i).value});
on('[data-n]',(e)=>{read();n=+e.dataset.n;draw_()});
tap('go',()=>{read();const clean=s=>s.replace(/[<>&"]/g,'').trim();S.team={on:true,turn:0,round:1,over:false,list:keep.slice(0,n).map((v,i)=>{const name=clean(v[0])||tr(def[i]),m=v[1].split(',').map(clean).filter(Boolean);return{name,members:m.length?m:[name],col:TCOL[i],score:0,n:0}})};keep.slice(0,n).forEach((v,i)=>delete S.sc[S.team.list[i].name]);save();teamHome()})};draw_()}
function teamHome(){bgm();const T=S.team;if(!T||!T.list)return teamStart();T.on=true;const cur=T.list[T.turn];
view(`${topbar(t('Ronde','Round','ラウンド')+' '+T.round)}
<div class="turn" style="--c:${cur.col}"><small>${t('SEKARANG GILIRAN','NOW PLAYING','いまの番')}</small><h1>${cur.name}</h1><p>${t('yang main','player','担当')}: <b>${player(cur)}</b></p></div>
<div class="teams">${T.list.map((x,i)=>`<div class="team ${i===T.turn?'now':''}" style="--c:${x.col}"><b>${x.name}</b><em>${x.score}</em><p>${x.members.map((m,j)=>`<span class="${i===T.turn&&j===x.n%x.members.length?'me':''}">${m}</span>`).join('')}</p></div>`).join('')}</div>
<div class="dice" id="dice">–</div>${btn('dd',t('Lempar dadu','Roll the die','サイコロを振る'))}
<p id="to">${t('Lempar dadu fisik atau pakai tombol di atas. Angka dadu = nomor pulau.','Roll the real die or use the button. The number is the island.','出た目が島の番号です。')}</p><div class="acts">${btn('sc',t('Pindai QR pulau','Scan island QR','島のQR'),'alt')}${btn('ms',t('Nilai kartu misi','Score mission card','ミッションの点'),'alt')}</div>
${btn('fin',t('Selesai, lihat juara','Finish game','結果を見る'),'ghost')}`,'#12355b');
wireBack(()=>{T.on=false;save();title()});
let busy=false;tap('dd',()=>{if(busy)return;busy=true;const d=$('#dice'),s=SID;let k=0;const iv=setInterval(()=>{if(s!==SID)return clearInterval(iv);const v=1+Math.random()*6|0;d.textContent=v;osc(300+v*60,0,.05,.08,'square');if(++k>10){clearInterval(iv);sfx('ok');busy=false;const isl=ISL[DICE[v-1]][1];$('#to').innerHTML=`<b>${v} = ${isl}</b>. ${t('Pindahkan pionmu ke petak','Move your pawn to square','コマを移動：')} ${v}, ${t('lalu pindai QR-nya.','then scan its QR.','QRを読み取ろう。')}`}},80)});
tap('sc',()=>scan(teamHome));tap('ms',teamMission);tap('fin',teamEnd)}
function teamAdd(n){S.team.list[S.team.turn].score+=n;save()}
function teamNext(){const T=S.team;T.list[T.turn].n++;T.turn=(T.turn+1)%T.list.length;if(!T.turn)T.round++;save();history.replaceState(0,'',location.pathname);teamHome()}
function teamMission(){const tm=S.team.list[S.team.turn];
view(`${topbar(t('Kartu Misi','Mission Card','ミッションカード'))}<h2>${tm.name}</h2><p>${t('Ambil kartu teratas, kerjakan misinya. Pemain lain yang menilai.','Draw the top card and do the mission. The other players judge.','一番上のカードを引いて挑戦。ほかの人が判定します。')}</p>${btn('p1','✓ '+t('Berhasil, kartu +10','Done, +10 card','成功 +10'))}${btn('p2','✓ '+t('Berhasil, kartu +20','Done, +20 card','成功 +20'),'alt')}${btn('p0',t('Gagal','Failed','失敗'),'ghost')}`,tm.col);
wireBack(teamHome);const give=n=>{if(n){teamAdd(n);sfx('coin');pop(`${tm.name} +${n}`)}teamNext()};tap('p1',()=>give(10));tap('p2',()=>give(20));tap('p0',()=>give(0))}
function teamEnd(){const T=S.team,rows=[...T.list].sort((a,b)=>b.score-a.score);T.over=true;T.on=false;save();quiet();sfx('win');
view(`<h2>${t('Juara','Winner','優勝')}</h2><h1>${rows.filter(x=>x.score===rows[0].score).map(x=>x.name).join(' & ')}</h1>${rows.map((x,i)=>`<div class="rank" style="--c:${x.col}"><i>${i+1}</i><b>${x.name}<small>${x.members.join(', ')}</small></b><span>${x.score}</span></div>`).join('')}<div class="card"><p>${t('Sebelum bubar: tiap orang ceritakan satu hal baru yang ia pelajari.','Before you leave: each shares one new thing learned.','学んだことを一つずつ話そう。')}</p></div>${btn('ag',t('Main lagi','Play again','もう一度'))}${btn('bk',t('Menu','Menu','メニュー'),'ghost')}`,'#12355b');tap('ag',()=>{S.team=null;save();teamStart()});tap('bk',title)}
