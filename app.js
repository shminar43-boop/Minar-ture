/* VAJRA ARENA — player app (v2, premium glass design) */
(function(){
'use strict';
const {$,$$,esc,money,pad,ic,av,toast,modal,closeModal,sheetHead,MODE,MODES,METHODS,TIERS,when,status,cdText,prizeRows,API,bn}=V;
let S=null,sig='';
const UI={tab:{my:'up'},sort:'time',auth:'login',pay:'bkash',deferred:null,slide:0,popI:0};
const ADMIN_URL=window.__PREVIEW__?'#a-over':'admin.html';
const msg=e=>(e&&e.message)||'কিছু একটা সমস্যা হয়েছে';
const PM={bkash:{c:'#e2136e',n:'bKash'},nagad:{c:'#f6921e',n:'Nagad'},rocket:{c:'#8c3494',n:'Rocket'}};
const col=c=>/^#[0-9a-f]{3,8}$/i.test(c||'')?c:'';
const sv=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const ld=k=>{try{return localStorage.getItem(k)}catch(e){return null}};

/* ================= data ================= */
const sigOf=s=>JSON.stringify([s.wallet,s.stats,s.matches.map(m=>[m.id,m.filled,m.status,m.cancelled,!!m.result,m.room&&m.room.id,m.room&&m.room.pass,m.image,m.prize,m.fee,m.start,m.map,m.note]),Object.keys(s.joined),s.tx.length,s.deposits.map(d=>d.status),s.withdraws.map(d=>d.status),s.site,s.pay,s.user.ign,s.user.uid,s.board,s.week]);
async function refresh(quiet){
  try{S=await API.load();V.parseSite(S.site);const n=sigOf(S),ch=n!==sig;sig=n;return ch?'changed':'same'}
  catch(e){
    if(/সেশন|লগইন/.test(msg(e))){S=null;await API.signOut().catch(()=>{});render();toast(msg(e),'bad');return false}
    if(!quiet)toast(msg(e),'bad');return false;
  }
}
const bal=()=>S.wallet.dep+S.wallet.win;
const joinedMatches=()=>Object.keys(S.joined).map(id=>S.matches.find(m=>m.id===id)).filter(Boolean);
const tierOf=()=>V.tierOf(S.stats.wins);
const open=()=>S.matches.filter(m=>{const s=status(m);return s==='up'||s==='live'}).sort((a,b)=>a.start-b.start);
const pool=()=>open().reduce((a,m)=>a+m.prize,0);
const emptyBox=(icn,t,sub,btn)=>`<div class="empty">${ic(icn,40)}<b>${t}</b>${sub?`<span>${sub}</span>`:''}${btn||''}</div>`;

/* ================= auth ================= */
function renderAuth(){
  const t=UI.auth,s=V.SITE;
  $('#app').innerHTML=`<div class="authwrap"><div class="auth">
   <section class="auth-l">
     <div style="display:flex;gap:12px;align-items:center" class="logo">${V.logoMark(46)}<span style="font-size:22px">${esc(s.site_name)}</span></div>
     <h2>লড়াই করুন, জিতুন, <em>উইথড্র</em> করুন</h2>
     <p>${esc(s.tagline)}। Solo, Duo, Squad, Lone Wolf ও Clash Squad, সবই এক জায়গায়।</p>
     <div class="perks">
      <div class="perk"><i>${ic('shield',22)}</i><div><b>ন্যায্য খেলা</b><span>হ্যাক ও টিমিং-এ জিরো টলারেন্স</span></div></div>
      <div class="perk"><i>${ic('wallet',22)}</i><div><b>সহজ পেমেন্ট</b><span>bKash, Nagad ও Rocket-এ ডিপোজিট ও উইথড্র</span></div></div>
      <div class="perk"><i>${ic('key',22)}</i><div><b>নিরাপদ রুম</b><span>Room ID ম্যাচের ১০ মিনিট আগে আসে</span></div></div>
     </div>
   </section>
   <section class="auth-r"><div class="acard">
     <div class="seg" role="tablist"><button data-act="authtab" data-v="login" class="${t==='login'?'on':''}">লগইন</button><button data-act="authtab" data-v="signup" class="${t==='signup'?'on':''}">সাইন আপ</button></div>
     ${t==='login'?`
     <h3>আবার স্বাগতম</h3><p>ইউজারনেম ও পাসওয়ার্ড দিয়ে ঢুকুন</p>
     <form data-form="login" novalidate>
       <div class="ip">${ic('user',18)}<input id="l-u" autocomplete="username" autocapitalize="none" placeholder="ইউজারনেম" aria-label="ইউজারনেম"></div>
       <div class="ip">${ic('lock',18)}<input id="l-p" type="password" autocomplete="current-password" placeholder="পাসওয়ার্ড" aria-label="পাসওয়ার্ড"><button type="button" class="eye" data-act="eye" aria-label="পাসওয়ার্ড দেখুন">${ic('eye',18)}</button></div>
       <div class="err" id="auth-err" role="alert"></div>
       <button class="btn b1 block" type="submit">লগইন করুন</button>
     </form>
     <div class="sw">অ্যাকাউন্ট নেই? <button data-act="authtab" data-v="signup">সাইন আপ করুন</button></div>`:`
     <h3>অ্যাকাউন্ট খুলুন</h3><p>৩০ সেকেন্ডে রেজিস্ট্রেশন</p>
     <form data-form="signup" novalidate>
       <div class="ip">${ic('user',18)}<input id="s-u" autocomplete="username" autocapitalize="none" placeholder="ইউজারনেম (ইংরেজি)" aria-label="ইউজারনেম"></div>
       <div class="ip">${ic('message',18)}<input id="s-e" type="email" autocomplete="email" placeholder="ইমেইল" aria-label="ইমেইল"></div>
       <div class="ip">${ic('phone',18)}<input id="s-m" inputmode="numeric" maxlength="11" autocomplete="tel" placeholder="মোবাইল নম্বর (01XXXXXXXXX)" aria-label="মোবাইল নম্বর"></div>
       <div class="ip">${ic('lock',18)}<input id="s-p" type="password" autocomplete="new-password" placeholder="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)" aria-label="পাসওয়ার্ড"><button type="button" class="eye" data-act="eye" aria-label="পাসওয়ার্ড দেখুন">${ic('eye',18)}</button></div>
       <label class="chk" style="background:none;border:0;padding:0"><input type="checkbox" id="s-t"> <span>আমি ম্যাচের নিয়ম ও শর্তে সম্মত</span></label>
       <div class="err" id="auth-err" role="alert"></div>
       <button class="btn b1 block" type="submit">অ্যাকাউন্ট খুলুন</button>
     </form>
     <div class="sw">আগে থেকেই অ্যাকাউন্ট আছে? <button data-act="authtab" data-v="login">লগইন করুন</button></div>`}
     
   </div></section></div></div>`;
}
async function doSignup(btn){
  const g=id=>$('#'+id).value,er=$('#auth-err');
  const u=g('s-u').trim(),e=g('s-e').trim(),m=g('s-m').trim(),p=g('s-p');
  if(!/^[A-Za-z0-9_.]{3,20}$/.test(u))return er.textContent='ইউজারনেমে শুধু ইংরেজি অক্ষর, সংখ্যা, _ ও . চলবে (৩–২০ অক্ষর)।';
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return er.textContent='সঠিক ইমেইল দিন।';
  if(!/^01[3-9]\d{8}$/.test(m))return er.textContent='সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)।';
  if(p.length<6)return er.textContent='পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।';
  if(!$('#s-t').checked)return er.textContent='শর্তে সম্মত হতে হবে।';
  await V.busy(btn,async()=>{
    try{await API.signUp({username:u,email:e,phone:m,password:p});await enter();toast('স্বাগতম, '+u+'!');welcome()}
    catch(x){er.textContent=msg(x)}
  });
}
async function doLogin(btn){
  const er=$('#auth-err');
  if(!$('#l-u').value.trim()||!$('#l-p').value)return er.textContent='ইউজারনেম ও পাসওয়ার্ড দিন।';
  await V.busy(btn,async()=>{
    try{await API.signIn($('#l-u').value,$('#l-p').value);await enter();toast('লগইন সফল')}
    catch(x){er.textContent=msg(x)}
  });
}
async function enter(){if(await refresh()){location.hash='home';render()}}
function welcome(){
  if(ld('vajra-wel'))return;sv('vajra-wel','1');
  setTimeout(()=>modal(`<div id="wel"><div class="big">${V.BOLT(60)}</div><h3>স্বাগতম ${esc(V.SITE.site_name)}-এ!</h3><p>চার ধাপে শুরু করুন</p>
   <div class="how" style="text-align:left">
    <div><i>1</i><p><b>টাকা অ্যাড করুন</b>ওয়ালেটে Add Money দিয়ে bKash/Nagad/Rocket-এ Send Money করুন।</p></div>
    <div><i>2</i><p><b>ম্যাচে জয়েন করুন</b>পছন্দের মোড বেছে IGN দিয়ে স্লট নিন।</p></div>
    <div><i>3</i><p><b>রুমে ঢুকুন</b>শুরুর ১০ মিনিট আগে Room ID আসবে।</p></div>
    <div><i>4</i><p><b>জিতুন ও উইথড্র করুন</b>প্রাইজ সরাসরি উইনিং ব্যালেন্সে।</p></div></div>
   <button class="btn b1 block" data-act="close">চলুন শুরু করি</button></div>`),900);
}

/* ================= shell ================= */
const NAV=[['home','হোম','home'],['play','ম্যাচ খুঁজুন','play'],['my','আমার ম্যাচ','list'],['results','রেজাল্ট','trophy'],['rank','লিডারবোর্ড','chart'],['wallet','ওয়ালেট','wallet'],['rules','নিয়মাবলী','book']];
function renderShell(){
  if($('#view'))return;
  $('#app').innerHTML=`<div id="ann" hidden></div>
   <header class="hd"><div class="wrap hrow">
     <a class="logo" href="#home" id="brand"></a>
     <div class="hr"><button class="inst" id="instbtn" data-act="install" aria-label="অ্যাপ ইন্সটল করুন" hidden>${ic('download',17)}<span>ইন্সটল</span></button><a class="wchip" href="#wallet" aria-label="ওয়ালেট">${ic('wallet',17)}<span class="num" id="wbal"></span><i>${ic('plus',14)}</i></a><a href="#me" aria-label="প্রোফাইল" id="topav" class="avl"></a></div>
   </div><div class="wrap"><nav id="nav" aria-label="মূল মেনু">${NAV.map(n=>`<a data-r="${n[0]}" href="#${n[0]}">${ic(n[2],17)}${n[1]}<span class="badge-n" id="nb-${n[0]}" hidden></span></a>`).join('')}${''}</nav></div></header>
   <main class="wrap" id="view"></main>
   <footer class="ft" id="ft"></footer>
   <nav id="bnav" aria-label="নিচের মেনু">
     <a data-r="home" href="#home">${ic('home',22)}<span>হোম</span></a>
     <a data-r="my" href="#my">${ic('list',22)}<span>আমার ম্যাচ</span></a>
     <a data-r="play" href="#play" class="pk" aria-label="ম্যাচ খুঁজুন"><i>${ic('play',28)}</i><span>ম্যাচ</span></a>
     <a data-r="wallet" href="#wallet">${ic('wallet',22)}<span>ওয়ালেট</span></a>
     <a data-r="me" href="#me">${ic('user',22)}<span>প্রোফাইল</span></a>
   </nav>
   <button id="supb" data-act="support" aria-label="সাপোর্ট">${ic('headset',26)}</button>
   <div id="pop" role="status"></div>`;
}
function chrome(){
  const s=V.SITE,a=$('#ann');
  a.hidden=!s.announce_text;
  if(s.announce_text)a.innerHTML=`${ic('megaphone',16)} ${esc(s.announce_text)}${s.announce_link?` <a href="${esc(V.href(s.announce_link))}" ${V.ext(s.announce_link)?'target="_blank" rel="noopener"':''}>বিস্তারিত</a>`:''}`;
  $('#brand').innerHTML=`${V.logoMark(38)}<span>${esc(s.site_name)}</span>`;
  const soc=V.contactLinks();
  $('#ft').innerHTML=`<div class="wrap"><div class="fg">
    <div><div class="logo" style="margin-bottom:12px">${V.logoMark(38)}<span>${esc(s.site_name)}</span></div><p>${esc(s.tagline)}। Free Fire কাস্টম রুম টুর্নামেন্ট, ন্যায্য খেলা আর দ্রুত পেমেন্ট।</p>
      ${soc.length?`<div class="soc">${soc.map(c=>`<a href="${esc(c.u)}" style="--c:${c.c}" target="_blank" rel="noopener" aria-label="${c.t}">${ic(c.k,19)}</a>`).join('')}</div>`:''}</div>
    <div><h4>দ্রুত লিংক</h4><a href="#play">ম্যাচ খুঁজুন</a><a href="#results">রেজাল্ট</a><a href="#rank">লিডারবোর্ড</a><a href="#rules">নিয়মাবলী</a></div>
    <div><h4>আপনার অ্যাকাউন্ট</h4><a href="#wallet">ওয়ালেট</a><a href="#my">আমার ম্যাচ</a><a href="#me">প্রোফাইল</a><a href="#" data-act="support">সাপোর্ট</a></div>
   </div><div class="fbot"><span>© ${new Date().getFullYear()} ${esc(s.site_name)}। Free Fire Garena-র ট্রেডমার্ক; এই সাইট Garena-র সাথে সম্পর্কিত নয়।</span><div class="payb">${Object.keys(PM).map(k=>`<span style="--c:${PM[k].c}">${PM[k].n}</span>`).join('')}</div></div></div>`;
}
function route(){const h=location.hash.slice(1)||'home';return h.startsWith('mode-')?['play',h.slice(5)]:[h,'']}
function renderView(){
  if(!S)return;
  chrome();
  const [k,arg]=route();
  const map={home:vHome,play:()=>vPlay(arg),my:vMy,results:vResults,rank:vRank,wallet:vWallet,rules:vRules,me:vMe};
  $('#view').innerHTML=(map[k]||vHome)();
  $$('[data-r]').forEach(a=>a.classList.toggle('on',a.dataset.r===k));
  $('#wbal').textContent=money(bal());
  $('#topav').innerHTML=av(S.user.ign||S.user.username,40);
  const up=joinedMatches().filter(m=>{const s=status(m);return s==='up'||s==='live'}).length,nb=$('#nb-my');
  if(nb){nb.hidden=!up;nb.textContent=bn(up)}
  V.countUp();
}
function render(){
  if(!S){renderAuth();return}
  renderShell();renderView();
}
function skeleton(){
  $('#app').innerHTML=`<div class="wrap" style="padding-top:20px"><div class="sk" style="height:62px;margin-bottom:18px"></div><div class="sk" style="height:340px;border-radius:30px"></div><div class="grid" style="margin-top:24px">${'<div class="sk" style="height:300px"></div>'.repeat(3)}</div></div>`;
}

/* ================= match card ================= */
function mCard(m){
  const md=MODE[m.mode],st=status(m),j=S.joined[m.id],left=m.cap-m.filled,pct=Math.round(m.filled/m.cap*100);
  const img=V.coverImg(md,m);
  let room='';
  if(j){
    room=!m.room?`<div class="panel"><div class="kv"><span>${ic('clock',16)} Room ID শুরুর ১০ মিনিট আগে আসবে</span></div></div>`
    :!m.room.id?`<div class="panel"><div class="kv"><span>${ic('clock',16)} অ্যাডমিন এখনো রুম ডিটেইলস দেননি</span></div></div>`
    :`<div class="panel"><div class="kv"><span>Room ID</span><b>${esc(m.room.id)} <button class="copy" data-act="copy" data-v="${esc(m.room.id)}">${ic('copy',13)}কপি</button></b></div><div class="kv"><span>Password</span><b>${esc(m.room.pass)} <button class="copy" data-act="copy" data-v="${esc(m.room.pass)}">${ic('copy',13)}কপি</button></b></div></div>`;
  }
  let btn;
  if(j)btn=`<button class="btn b4" disabled>${ic('check',16)} জয়েন করা হয়েছে</button>`;
  else if(st!=='up')btn=`<button class="btn b2" disabled>বন্ধ</button>`;
  else if(left<=0)btn=`<button class="btn b2" disabled>স্লট শেষ</button>`;
  else btn=`<button class="btn b1" data-act="join" data-id="${m.id}">জয়েন করুন</button>`;
  const cd=st==='up'?`${ic('clock',16)} শুরু হবে <b data-u="t">${cdText(m)}</b>`:st==='live'?`<b data-u="t">লাইভ চলছে</b>`:`<b data-u="t">${cdText(m)}</b>`;
  return`<article class="mc ${st==='live'?'live':''}" id="c-${m.id}">
   <div class="mc-top">${V.cover(md,img)}
     <div class="mc-badges"><span class="pill">${esc(md.entry)}</span>${st==='live'?'<span class="pill live">লাইভ</span>':j?'<span class="pill ok">জয়েন করা</span>':left>0&&left<=Math.ceil(m.cap*.15)?`<span class="pill gold">${bn(left)}টি স্লট বাকি</span>`:''}</div>
     <div class="mc-cap"><b>${esc(m.title||md.bn)}</b><span>${m.title?esc(md.bn)+' · ':''}${esc(m.map)} · ${esc(m.version||'MOBILE')}</span></div></div>
   <div class="mc-b">
     <div class="mc-when">${ic('cal',16)} ${when(m.start)}</div>
     ${m.note?`<div class="mc-note">${esc(m.note)}</div>`:''}
     <div class="mc-prize"><div><small>বিজয়ী প্রাইজ</small><b>${money(m.prize)}</b></div><div><small>এন্ট্রি ফি</small><b>${m.fee?money(m.fee):'ফ্রি'}</b></div><div><small>প্রতি কিল</small><b>${m.perKill?money(m.perKill):'—'}</b></div></div>
     <div class="slots"><span class="num">${bn(m.filled+'/'+m.cap)} জয়েন</span><small>${left>0?bn(left)+'টি স্লট বাকি':'স্লট শেষ'}</small><div class="bar ${pct>75?'hot':''}"><i style="width:${pct}%"></i></div></div>
     ${room}
     <div class="mc-tg">${btn}<button class="btn b2" data-act="details" data-id="${m.id}">${ic('info',16)} বিস্তারিত</button></div>
   </div>
   <div class="cd ${st}" data-cd="${m.id}" data-st="${st}">${cd}</div>
  </article>`;
}
function lbRow(p,i){
  const t=TIERS[V.tierOf(p.wins)];
  return`<div class="lbrow ${p.me?'me':''}"><span class="no">${bn(i+1)}</span>${av(p.name,40)}<div class="nm"><b>${esc(p.name)}${p.me?' (আপনি)':''}</b><small style="color:${t[2]}">${t[1]}</small> <small>· ${bn(p.wins)} জয় · ${bn(p.kills)} কিল</small></div><span class="em">${money(p.earn)}</span></div>`;
}
const MEDAL=['🥇','🥈','🥉'];
function wkRow(p,i){
  const aw=(V.SITE.awards||[])[i];
  return`<div class="lbrow wk ${i===0?'w1':''}"><span class="no">${i<3?MEDAL[i]:bn(i+1)}</span>${av(p.name,40)}<div class="nm"><b>${esc(p.name)}</b><small>${bn(p.wins)} জয় · ${bn(p.kills)} কিল · গত ৭ দিন</small>${i<3&&aw?`<span class="awd">${ic('gift',13)} ${esc(aw)}</span>`:''}</div><span class="em">${bn(p.wins)}</span></div>`;
}
function weekBox(n){
  const w=(S.week||[]).slice(0,n);
  return`<div class="sh"><h2>এই সপ্তাহের সেরা</h2><a href="#rank">সব দেখুন ${ic('right',14)}</a></div>${w.length?w.map(wkRow).join(''):emptyBox('trophy','এই সপ্তাহে এখনো কেউ জেতেনি','গত ৭ দিনে সবচেয়ে বেশি জেতা প্লেয়াররা এখানে আসবে')}${V.SITE.awards_note?`<p class="muted" style="font-size:13px;margin-top:4px">${esc(V.SITE.awards_note)}</p>`:''}`;
}
function resCard(m){
  const md=MODE[m.mode],j=S.joined[m.id],won=j&&j.names.some(n=>n.toLowerCase()===m.result.winner.toLowerCase());
  return`<article class="res"><div class="rr">${V.cover(md,V.coverImg(md,m),'ts')}<div style="min-width:0;flex:1"><b style="font-size:17px">${esc(md.bn)}</b><div class="muted" style="font-size:13px">${esc(m.map)} · ${when(m.start)}</div>${won?'<span class="pill gold" style="margin-top:6px">আপনি জিতেছেন</span>':j?'<span class="pill ok" style="margin-top:6px">জয়েন করা</span>':''}</div></div>
   <div class="win">${ic('crown',20)}<b>${esc(m.result.winner)}</b><span class="muted" style="font-size:13px">${bn(m.result.kills)} কিল</span><span class="pr">${money(m.result.payout||m.prize+m.result.kills*m.perKill)}</span></div></article>`;
}

/* ================= views ================= */
const SLIDES=[
 {badge:'লাইভ টুর্নামেন্ট · বাংলাদেশ',title:'লড়াই করুন, জিতুন আর',hl:'উইথড্র করুন',text:'Free Fire কাস্টম রুম ম্যাচ। bKash, Nagad ও Rocket-এ সহজ ডিপোজিট ও উইথড্র।',btn:'ম্যাচ খুঁজুন',link:'#play',c1:'#7c2d12',c2:'#9f1239',ac:'#fbbf24'},
 {badge:'ফ্রি বোনাস ম্যাচ',title:'এন্ট্রি ফি ছাড়াই',hl:'প্রাইজ জিতুন',text:'বোনাস ম্যাচে জয়েন করতে টাকা লাগে না। নতুনদের জন্য সেরা শুরু।',btn:'বোনাস ম্যাচ দেখুন',link:'#mode-bonus',c1:'#065f46',c2:'#0e7490',ac:'#fde68a'},
 {badge:'টিম ম্যাচ',title:'বন্ধুদের নিয়ে',hl:'টিম বানান',text:'Squad ও Clash Squad ৪ ভি ৪ ম্যাচে টিম নিয়ে নামুন।',btn:'Squad ম্যাচ',link:'#mode-squad',c1:'#1e3a8a',c2:'#0e7490',ac:'#fdba74'},
];
const PROMOS=[
 {style:'mega',tag:'প্রাইজ পুল',title:'এখন মোট প্রাইজ পুল',text:'{pool}',sub:'{matches}টি ম্যাচ ওপেন আছে',btn:'ম্যাচ দেখুন',link:'#play'},
 {style:'mint',tag:'ফ্রি এন্ট্রি',title:'বোনাস ম্যাচ',text:'ফ্রি',sub:'জয়েন করতে কোনো টাকা লাগে না',btn:'জয়েন করুন',link:'#mode-bonus'},
];
function heroSlide(s,i,cards){
  const c1=col(s.c1)||'#7c2d12',c2=col(s.c2)||'#9f1239',ac=col(s.ac)||'#fbbf24';
  const vis=s.img?`<div class="hv"><div class="himg"><img src="${esc(s.img)}" alt="" ${i?'loading="lazy"':''}></div></div>`
   :`<div class="hv">${cards.map((c,k)=>`<div class="gl g${k+1}">${c.cv}<span>${esc(c.t)}</span><b>${esc(c.b)}</b></div>`).join('')}<div class="bolt">${V.BOLT(54)}</div></div>`;
  const lk=V.href(s.link);
  return`<div class="slide" style="--c1:${c1};--c2:${c2};--ac:${ac}"><div class="hl">${s.badge?`<span class="hbadge"><i></i>${esc(s.badge)}</span>`:''}<h1>${esc(s.title||'')}${s.hl?` <em>${esc(s.hl)}</em>`:''}</h1>${s.text?`<p>${esc(s.text)}</p>`:''}${s.btn?`<a class="cta" href="${esc(lk)}" ${V.ext(s.link)?'target="_blank" rel="noopener"':''}>${esc(s.btn)} ${ic('right',18)}</a>`:''}</div>${vis}</div>`;
}
function vHome(){
  const act=open(),up=act.filter(m=>status(m)==='up');
  const base=(up.length?up:act).slice(0,3);
  const cards=(base.length?base.map(m=>({cv:V.cover(MODE[m.mode],V.coverImg(MODE[m.mode],m)),t:MODE[m.mode].bn,b:money(m.prize)})):[MODE.solo,MODE.duo,MODE.squad].map(md=>({cv:V.cover(md,V.coverImg(md)),t:md.bn,b:'খেলুন'})));
  while(cards.length<3)cards.push(cards[cards.length-1]);
  const sl=(V.SITE.hero&&V.SITE.hero.length?V.SITE.hero:SLIDES);
  UI.slide=Math.min(UI.slide,sl.length-1);
  const wins=S.matches.filter(m=>m.result&&m.result.payout>0).sort((a,b)=>b.start-a.start).slice(0,3);
  const promos=(V.SITE.promos&&V.SITE.promos.length?V.SITE.promos:PROMOS);
  const tok=t=>String(t||'').replace(/\{pool\}/g,money(pool())).replace(/\{matches\}/g,bn(act.length));
  const promo=p=>{
    const st=['flash','mega','neon','sunset','mint'].includes(p.style)?p.style:'mega',lk=V.href(p.link);
    return`<div class="pb s-${st}"><div>${p.tag?`<small>${esc(tok(p.tag))}</small>`:''}<h3>${esc(tok(p.title))}</h3>${p.text?`<div class="big">${esc(tok(p.text))}</div>`:''}${p.sub||p.desc?`<p>${esc(tok(p.sub||p.desc))}</p>`:''}${p.btn?`<a class="go" href="${esc(lk)}" ${V.ext(p.link)?'target="_blank" rel="noopener"':''}>${esc(p.btn)}</a>`:''}</div>${p.img?`<img class="pim" src="${esc(p.img)}" alt="" loading="lazy">`:`<div class="pgl">${ic(st==='mint'?'gift':st==='flash'?'bolt':'trophy',54)}</div>`}</div>`;
  };
  return`
  <section id="hero" aria-label="অফার"><div class="htrack" style="transform:translateX(-${UI.slide*100}%)">${sl.map((s,i)=>heroSlide(s,i,cards)).join('')}</div>
   ${sl.length>1?`<button class="har l" data-act="slide" data-v="-1" aria-label="আগের">${ic('left',20)}</button><button class="har r" data-act="slide" data-v="1" aria-label="পরের">${ic('right',20)}</button><div class="dots">${sl.map((_,i)=>`<button data-act="slide" data-i="${i}" class="${i===UI.slide?'on':''}" aria-label="স্লাইড ${i+1}"></button>`).join('')}</div>`:''}</section>
  <section class="sec"><div class="sh"><h2>গেম মোড</h2></div>
   <div class="modes">${MODES.map(md=>{const n=act.filter(m=>m.mode===md.id).length;return`<a class="mode" href="#mode-${md.id}">${V.cover(md,V.coverImg(md))}<div><div><b>${esc(md.bn)}</b><small>${n?bn(n)+'টি ম্যাচ':'এখন ম্যাচ নেই'}</small></div><span class="go">${ic('right',16)}</span></div></a>`}).join('')}</div></section>
  <section class="sec"><div class="sh"><h2>লাইভ ও আসছে</h2><a href="#play">সব দেখুন ${ic('right',14)}</a></div>
   ${act.length?`<div class="hs">${act.slice(0,10).map(mCard).join('')}</div>`:emptyBox('list','এখন কোনো ওপেন ম্যাচ নেই','নতুন ম্যাচ এলে এখানে দেখা যাবে')}</section>
  <section class="sec"><div class="pbs">${promos.slice(0,4).map(promo).join('')}</div></section>
  <section class="sec" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:26px">
   <div>${weekBox(5)}</div>
    <div><div class="sh"><h2>লিডারবোর্ড</h2><a href="#rank">সব দেখুন ${ic('right',14)}</a></div>${S.board.filter(x=>x.wins>0).slice(0,5).map(lbRow).join('')||emptyBox('trophy','এখনো কেউ ম্যাচ জেতেনি','প্রথম জয়ের পর এখানে আসবে')}</div>
   <div><div class="sh"><h2>সাম্প্রতিক বিজয়ী</h2><a href="#results">সব রেজাল্ট ${ic('right',14)}</a></div>${wins.length?`<div style="display:grid;gap:12px">${wins.map(resCard).join('')}</div>`:emptyBox('trophy','প্রথম রেজাল্টের অপেক্ষায়','ম্যাচ শেষ হলে বিজয়ীর নাম এখানে আসবে')}</div>
  </section>
  <section class="sec"><div class="sh"><h2>শুরু করবেন যেভাবে</h2></div>
   <div class="steps">
    <div class="stp"><i>1</i><h4>অ্যাকাউন্ট খুলুন</h4><p>ইউজারনেম, মোবাইল ও পাসওয়ার্ড দিয়ে ৩০ সেকেন্ডে সাইন আপ।</p></div>
    <div class="stp"><i>2</i><h4>টাকা অ্যাড করুন</h4><p>bKash, Nagad বা Rocket-এ Send Money করে TrxID জমা দিন।</p></div>
    <div class="stp"><i>3</i><h4>ম্যাচে জয়েন করুন</h4><p>পছন্দের মোড বেছে এন্ট্রি ফি দিয়ে স্লট নিন।</p></div>
    <div class="stp"><i>4</i><h4>খেলুন ও উইথড্র করুন</h4><p>Room ID দিয়ে ঢুকুন। জিতলে প্রাইজ সরাসরি ওয়ালেটে।</p></div>
   </div></section>`;
}
function vPlay(id){
  const md=id&&MODE[id]?MODE[id]:null;
  let l=open().filter(m=>!md||m.mode===md.id);
  l.sort(UI.sort==='fee'?(a,b)=>a.fee-b.fee:UI.sort==='prize'?(a,b)=>b.prize-a.prize:(a,b)=>a.start-b.start);
  return`<div class="ph"><div><h2>${md?esc(md.bn):'ম্যাচ খুঁজুন'}</h2><div class="sub">${bn(l.length)}টি ম্যাচ পাওয়া গেছে</div></div></div>
  <div class="chips"><a class="chip ${!md?'on':''}" href="#play">সব মোড</a>${MODES.map(m=>`<a class="chip ${md&&md.id===m.id?'on':''}" href="#mode-${m.id}">${esc(m.bn)}</a>`).join('')}</div>
  <div class="chips">${[['time','সবচেয়ে আগে'],['fee','কম ফি'],['prize','বেশি প্রাইজ']].map(([k,t])=>`<button class="chip ${UI.sort===k?'on':''}" data-act="sort" data-v="${k}">${t}</button>`).join('')}</div>
  ${l.length?`<div class="grid">${l.map(mCard).join('')}</div>`:emptyBox('list','এই মোডে এখন কোনো ম্যাচ নেই','কিছুক্ষণ পর আবার দেখুন')}`;
}
function vMy(){
  const tab=UI.tab.my,ms=joinedMatches();
  const f={up:ms.filter(m=>status(m)==='up'),live:ms.filter(m=>status(m)==='live'),done:ms.filter(m=>status(m)==='done')};
  const l=f[tab].sort((a,b)=>a.start-b.start);
  return`<div class="ph"><div><h2>আমার ম্যাচ</h2><div class="sub">আপনার জয়েন করা সব ম্যাচ</div></div></div>
  <div class="chips">${[['up','আসছে'],['live','লাইভ'],['done','শেষ']].map(([k,t])=>`<button class="chip ${tab===k?'on':''}" data-act="mytab" data-v="${k}">${t} (${bn(f[k].length)})</button>`).join('')}</div>
  ${l.length?`<div class="grid">${l.map(mCard).join('')}</div>`:emptyBox('list','এখানে কোনো ম্যাচ নেই','','<a class="btn b1 sm" href="#play">ম্যাচ খুঁজুন</a>')}`;
}
function vResults(){
  const l=S.matches.filter(m=>m.result).sort((a,b)=>b.start-a.start);
  return`<div class="ph"><div><h2>রেজাল্ট</h2><div class="sub">শেষ হওয়া ম্যাচের বিজয়ী</div></div></div>
  ${l.length?`<div class="grid">${l.map(resCard).join('')}</div>`:emptyBox('trophy','এখনো কোনো রেজাল্ট নেই')}`;
}
function vRank(){
  const b=S.board.filter(x=>x.wins>0),p=b.slice(0,3);
  const pod=(x,i)=>x?`<div class="pod ${i===0?'p1':''}"><span class="rk">${i===0?ic('crown',16):''}#${bn(i+1)}</span>${av(x.name,i===0?62:48)}<b>${esc(x.name)}</b><span class="e">${money(x.earn)}</span></div>`:'<div></div>';
  return`<div class="ph"><div><h2>লিডারবোর্ড</h2><div class="sub">সবচেয়ে বেশি জেতা টপ ১০ প্লেয়ার</div></div></div>
  <div class="narrow">${b.length?`<div class="podium">${pod(p[1],1)}${pod(p[0],0)}${pod(p[2],2)}</div>${b.slice(0,10).map(lbRow).join('')}`:emptyBox('trophy','এখনো কেউ ম্যাচ জেতেনি','প্রথম জয়ের পর লিডারবোর্ড এখানে দেখাবে')}</div>`;
}
const stTag=s=>`<span class="pill ${s==='pending'?'gold':s==='rejected'?'bad':'ok'}">${{pending:'পেন্ডিং',approved:'অনুমোদিত',rejected:'বাতিল',paid:'পেইড'}[s]||s}</span>`;
function vWallet(){
  const rows=S.tx.slice(0,30).map(t=>{
    const inn=t.type==='deposit'||t.type==='refund',win=t.type==='win',lbl={deposit:'ডিপোজিট',join:'ম্যাচ ফি',win:'প্রাইজ',withdraw:'উইথড্র',refund:'রিফান্ড'}[t.type]||t.type;
    return`<div class="txrow"><span class="ti ${win?'win':inn?'in':'out'}">${ic(win?'trophy':inn?'down':'up',18)}</span><div class="tt"><b>${lbl}</b><small>${esc(t.note||'')} · ${when(t.at)}</small></div><span class="ta" style="color:${inn||win?'#4ade80':'var(--tx)'}">${inn||win?'+':'−'}${money(t.amt)}</span></div>`}).join('');
  const reqs=[...S.deposits.map(d=>({...d,k:'ডিপোজিট'})),...S.withdraws.map(d=>({...d,k:'উইথড্র'}))].sort((a,b)=>b.at-a.at).slice(0,6);
  return`<div class="ph"><div><h2>ওয়ালেট</h2><div class="sub">আপনার ব্যালেন্স ও লেনদেন</div></div></div>
  <div class="narrow" style="display:grid;gap:14px">
   <div class="wcard"><i class="chipic"></i><div><div class="l">${esc(V.SITE.site_name)} ওয়ালেট</div><div class="amt num">${money(bal())}</div></div><div class="meta"><span>উপলব্ধ ব্যালেন্স</span><span>${esc(S.user.ign||S.user.username)}</span></div></div>
   <div class="two"><div class="bal"><small>ডিপোজিট ব্যালেন্স</small><b>${money(S.wallet.dep)}</b></div><div class="bal win"><small>উইনিং ব্যালেন্স</small><b>${money(S.wallet.win)}</b></div></div>
   <div class="two"><button class="btn b1" data-act="deposit">${ic('plus',16)} টাকা অ্যাড করুন</button><button class="btn b4" data-act="withdraw">${ic('up',16)} উইথড্র</button></div>
   ${reqs.length?`<div class="box"><h3 class="bt">আপনার রিকোয়েস্ট</h3>${reqs.map(r=>`<div class="txrow"><div class="tt"><b>${r.k} · ${money(r.amount)}</b><small>${PM[r.method]?PM[r.method].n:r.method} · ${when(r.at)}</small></div>${stTag(r.status)}</div>`).join('')}</div>`:''}
   <div class="box"><h3 class="bt">লেনদেনের ইতিহাস</h3>${rows||emptyBox('history','এখনো কোনো লেনদেন নেই')}</div>
  </div>`;
}
const RULES=[
 ['shield','সাধারণ নিয়ম',['প্রতিটি প্লেয়ারের Free Fire আইডি লেভেল ৫০ বা তার বেশি হতে হবে।','ম্যাচে ঢোকার সময় জয়েন করা IGN-ই ব্যবহার করতে হবে।','অ্যাডমিনের সিদ্ধান্তই চূড়ান্ত।']],
 ['key','রুম ও ম্যাচ',['একটি এন্ট্রি শুধু একজনের (ডুও/স্কোয়াডে পুরো টিমের)। বন্ধুকে আলাদা অ্যাকাউন্টে জয়েন করতে হবে।','Room ID ও Password ম্যাচ শুরুর ১০ মিনিট আগে “আমার ম্যাচ”-এ দেখা যাবে।','রুম কাউকে শেয়ার করা যাবে না। জয়েন করা IGN ছাড়া অন্য কেউ রুমে ঢুকলে তাকে কিক করা হবে।','নির্ধারিত সময়ের ৫ মিনিটের মধ্যে রুমে না ঢুকলে স্লট বাতিল, রিফান্ড নেই।','কাস্টমে নিজের জায়গায় বসতে হবে।']],
 ['trophy','প্রাইজ ও কিল',['বিজয়ী প্রাইজ শুধু বিজয়ী পায়; প্রতি কিলের টাকা আলাদা যোগ হয়।','রেজাল্ট ম্যাচ শেষে ১৫–৩০ মিনিটের মধ্যে প্রকাশ হয়।','প্রাইজ সরাসরি উইনিং ব্যালেন্সে যোগ হয়।']],
 ['lock','নিষিদ্ধ কাজ',['হ্যাক, স্ক্রিপ্ট, ইমুলেটর বা টিমিং করা যাবে না।','একাধিক অ্যাকাউন্ট খোলা যাবে না।','ধরা পড়লে অ্যাকাউন্ট ব্যান ও ব্যালেন্স জব্দ হতে পারে।']],
 ['wallet','ডিপোজিট ও উইথড্র',['bKash, Nagad বা Rocket-এ Send Money করে TrxID জমা দিন।','ডিপোজিট ব্যালেন্স উইথড্র করা যায় না, শুধু উইনিং ব্যালেন্স যায়।','মিনিমাম উইথড্র ৳৫০।']],
];
const RICONS=['shield','key','trophy','lock','wallet','book'];
function parseRules(t){
  const out=[];let cur=null;
  String(t||'').split(/\r?\n/).forEach(l=>{
    l=l.trim();if(!l)return;
    if(l.startsWith('##')){cur=[RICONS[out.length%RICONS.length],l.replace(/^#+\s*/,''),[]];out.push(cur)}
    else{if(!cur){cur=[RICONS[0],'নিয়মাবলী',[]];out.push(cur)}cur[2].push(l.replace(/^[-•*]\s*/,''))}
  });
  return out.filter(r=>r[2].length);
}
function vRules(){
  const custom=parseRules(V.SITE.rules),R=custom.length?custom:RULES;
  return`<div class="ph"><div><h2>নিয়মাবলী</h2><div class="sub">খেলার আগে পড়ে নিন</div></div></div><div class="narrow">${R.map((r,i)=>`<details class="acc" ${i===0?'open':''}><summary>${ic(r[0],20)}${esc(r[1])}${ic('chev',18)}</summary><ul>${r[2].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}</div>`;
}
function vMe(){
  const st=S.stats,ti=tierOf(),nx=TIERS[ti+1],pct=nx?Math.min(100,Math.round((st.wins-TIERS[ti][0])/(nx[0]-TIERS[ti][0])*100)):100,tc=TIERS[ti][2];
  const item=(ico,t,a,v)=>`<button class="mi" data-act="${a}" ${v?`data-v="${v}"`:''}><span class="mic">${ic(ico,18)}</span>${t}${ic('right',16)}</button>`;
  return`<div class="narrow"><div class="prof">${V.emblem(ti,78)}<div style="min-width:0;flex:1"><div class="tier" style="color:${tc}">${TIERS[ti][1]}</div><h2>${esc(S.user.ign||S.user.username)}</h2><div class="muted" style="font-size:13px">@${esc(S.user.username)} · UID: ${esc(S.user.uid||'যোগ করা হয়নি')}</div><div class="xp"><i style="width:${pct}%"></i></div><div class="muted" style="font-size:12px;margin-top:4px">${nx?`পরের র‍্যাঙ্ক ${nx[1]}: আরও ${bn(nx[0]-st.wins)}টি জয়`:'সর্বোচ্চ র‍্যাঙ্ক'}</div></div></div>
  <div class="stats4"><div class="stat"><b>${bn(st.played)}</b><small>ম্যাচ</small></div><div class="stat"><b>${bn(st.wins)}</b><small>জয়</small></div><div class="stat"><b>${bn(st.kills)}</b><small>কিল</small></div><div class="stat"><b class="gold">${money(st.earned)}</b><small>উইনিং</small></div></div>
  <div class="menu">${item('edit','প্রোফাইল এডিট','editp')}${item('send','বন্ধুকে শেয়ার করুন','share')}${item('wallet','ওয়ালেট','go','wallet')}${item('up','উইথড্র','withdraw')}${item('trophy','রেজাল্ট','go','results')}${item('chart','লিডারবোর্ড','go','rank')}${item('book','নিয়মাবলী','go','rules')}${item('headset','সাপোর্ট','support')}${item('download','অ্যাপ ইন্সটল করুন','install')}${S.user.isAdmin?`<a class="mi" href="${ADMIN_URL}"><span class="mic">${ic('sliders',18)}</span>অ্যাডমিন প্যানেল${ic('right',16)}</a>`:''}${item('logout','লগআউট','logout')}</div></div>`;
}

/* ================= flows ================= */
function openDetails(id){
  const m=S.matches.find(x=>x.id===id);if(!m)return;
  const md=MODE[m.mode],rows=prizeRows(m);
  modal(`${sheetHead(esc(m.title||md.bn),esc(m.map)+' · '+when(m.start))}
   <div class="panel" style="margin-bottom:14px">${rows.map(([a,b])=>`<div class="kv"><span>${a} পুরস্কার</span><b style="color:var(--gold)">${money(b)}</b></div>`).join('')}${m.perKill?`<div class="kv"><span>প্রতি কিল</span><b>${money(m.perKill)}</b></div>`:''}<div class="kv"><span>এন্ট্রি ফি</span><b>${m.fee?money(m.fee):'ফ্রি'}</b></div><div class="kv"><span>টিম</span><b>${md.team>1?bn(md.team)+' জন':'১ জন (সোলো)'}</b></div><div class="kv"><span>ভার্সন</span><b>${esc(m.version||'MOBILE')}</b></div></div>
   ${m.note?`<p class="muted" style="margin-bottom:14px;font-size:14px">${esc(m.note)}</p>`:''}
   <button class="btn b2 block" data-act="go" data-v="rules">${ic('book',16)} পুরো নিয়মাবলী পড়ুন</button>
   <button class="btn b2 block" style="margin-top:10px" data-act="share" data-id="${m.id}">${ic('send',16)} বন্ধুকে শেয়ার করুন</button>`);
}
function openJoin(id){
  const m=S.matches.find(x=>x.id===id);if(!m)return;
  const md=MODE[m.mode],b=bal(),okb=b>=m.fee;
  const names=Array.from({length:md.team},(_,i)=>`<label class="fl"><span>${md.team>1?(i===0?'আপনার IGN (ক্যাপ্টেন)':'মেম্বার '+bn(i+1)+' IGN'):'আপনার Free Fire IGN'}</span><input id="jn${i}" value="${i===0?esc(S.user.ign||''):''}" placeholder="গেমের নাম"></label>`).join('');
  modal(`${sheetHead('ম্যাচে জয়েন করুন',esc(m.title||md.bn)+' · '+esc(m.map)+' · '+when(m.start))}
   <div class="panel" style="margin-bottom:14px"><div class="kv"><span>এন্ট্রি ফি</span><b>${m.fee?money(m.fee):'ফ্রি'}</b></div><div class="kv"><span>আপনার ব্যালেন্স</span><b>${money(b)}</b></div><div class="kv"><span>জয়েনের পর</span><b style="color:${okb?'#4ade80':'#fda4af'}">${money(b-m.fee)}</b></div></div>
   ${okb?`<p class="hint" style="margin:0 0 12px;color:var(--gold)">${md.team>1?'টিমের সবার IGN ঠিকভাবে দিন। রুমে শুধু এই নামের প্লেয়ারই খেলতে পারবে।':'এই এন্ট্রি শুধু আপনার একার জন্য। বন্ধু খেলতে চাইলে তাকে নিজের অ্যাকাউন্টে আলাদা জয়েন করতে হবে।'}</p>${names}<label class="chk"><input type="checkbox" id="j-ok"><span>আমি ম্যাচের নিয়ম পড়েছি ও মেনে চলব। নিয়ম ভাঙলে রিফান্ড পাব না।</span></label><div class="err" id="j-err" role="alert"></div><button class="btn b1 block" data-act="confirmjoin" data-id="${id}">${m.fee?money(m.fee)+' দিয়ে ':''}কনফার্ম করুন</button>`:`<div class="err" style="margin:0 0 12px">ব্যালেন্স কম। আরও ${money(m.fee-b)} দরকার।</div><button class="btn b1 block" data-act="deposit">${ic('plus',16)} টাকা অ্যাড করুন</button>`}`);
}
async function confirmJoin(btn,id){
  const m=S.matches.find(x=>x.id===id),md=MODE[m.mode],er=$('#j-err');
  const names=Array.from({length:md.team},(_,i)=>$('#jn'+i).value.trim());
  if(names.some(n=>n.length<2)){er.textContent='সবার IGN দিন (কমপক্ষে ২ অক্ষর)।';return}
  if(new Set(names.map(n=>n.toLowerCase())).size!==names.length){er.textContent='একই IGN দুইবার দেওয়া যাবে না।';return}
  if(!$('#j-ok').checked){er.textContent='নিয়ম মেনে চলার ঘরে টিক দিন।';return}
  await V.busy(btn,async()=>{
    try{await API.join(id,names);await refresh(true);closeModal();renderView();toast('জয়েন সফল! Room ID শুরুর ১০ মিনিট আগে আসবে।')}
    catch(e){er.textContent=msg(e);refresh(true).then(renderView)}
  });
}
const pmInfo=(k,w)=>{
  const n=(S.pay[k]||'').trim();
  return w?'':`<div class="pminfo" id="pminfo" style="--c:${PM[k].c}">${n?`<div class="pmnum"><span class="num">${esc(n)}</span><button type="button" data-act="copy" data-v="${esc(n)}">কপি</button></div><div class="muted">${PM[k].n} অ্যাপে <b style="color:var(--tx)">Send Money</b> করুন, তারপর নিচে TrxID দিন।</div>`:`<div class="muted">অ্যাডমিন এখনো ${PM[k].n} নম্বর দেননি। অন্য মেথড বেছে নিন।</div>`}</div>`;
};
const payBox=(w)=>`<div class="paybox">${Object.keys(PM).map(k=>`<label class="pmo" style="--c:${PM[k].c}"><input type="radio" name="pm" value="${k}" data-act="paym" data-w="${w?1:''}" ${UI.pay===k?'checked':''}><b>${PM[k].n}</b></label>`).join('')}</div>`;
function openDeposit(){
  modal(`${sheetHead('টাকা অ্যাড করুন','Send Money করে নিচের ফর্ম পূরণ করুন')}
   ${payBox(false)}${pmInfo(UI.pay)}
   <form data-form="deposit" novalidate>
    <label class="fl"><span>পরিমাণ (৳)</span><input id="d-a" type="number" min="20" inputmode="numeric" placeholder="কমপক্ষে ২০"></label>
    <div class="quick" style="margin:-6px 0 14px">${[50,100,200,500].map(v=>`<button type="button" class="chip" data-act="qamt" data-v="${v}">${money(v)}</button>`).join('')}</div>
    <label class="fl"><span>যে নম্বর থেকে পাঠিয়েছেন</span><input id="d-f" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX"></label>
    <label class="fl"><span>Transaction ID (TrxID)</span><input id="d-t" placeholder="যেমন: 9K4L2M8Q1P"></label>
    <div class="err" id="d-err" role="alert"></div><button class="btn b1 block" type="submit">রিকোয়েস্ট পাঠান</button></form>`);
}
function openWithdraw(){
  modal(`${sheetHead('উইথড্র','শুধু উইনিং ব্যালেন্স থেকে')}
   <div class="panel" style="margin-bottom:14px"><div class="kv"><span>উইথড্র করা যাবে</span><b style="color:var(--gold)">${money(S.wallet.win)}</b></div><div class="kv"><span>মিনিমাম</span><b>${money(50)}</b></div></div>
   ${payBox(true)}
   <form data-form="withdraw" novalidate>
    <label class="fl"><span>পরিমাণ (৳)</span><input id="w-a" type="number" min="50" inputmode="numeric"></label>
    <label class="fl"><span>যে নম্বরে নিতে চান</span><input id="w-n" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX" value="${esc(S.user.phone||'')}"></label>
    <div class="err" id="w-err" role="alert"></div><button class="btn b4 block" type="submit">উইথড্র রিকোয়েস্ট</button></form>`);
}
function openInstall(){
  if(UI.deferred){UI.deferred.prompt();UI.deferred=null;return}
  modal(`${sheetHead('অ্যাপ ইন্সটল করুন','ফোনের হোম স্ক্রিনে অ্যাপ হিসেবে চালান')}
   <div class="how"><div><i>A</i><p><b>Android (Chrome)</b>ব্রাউজারের ⋮ মেনু খুলে “Add to Home screen” বা “Install app” চাপুন।</p></div><div><i>i</i><p><b>iPhone (Safari)</b>Share বাটন চেপে “Add to Home Screen” বেছে নিন।</p></div><div><i>PC</i><p><b>Desktop</b>Chrome/Edge-এর অ্যাড্রেস বারে ইন্সটল আইকন চাপুন।</p></div></div>
   <button class="btn b1 block" data-act="close">ঠিক আছে</button>`);
}
function openEdit(){
  modal(`${sheetHead('প্রোফাইল এডিট')}<form data-form="edit" novalidate>
   <label class="fl"><span>Free Fire IGN</span><input id="e-i" value="${esc(S.user.ign||'')}"></label>
   <label class="fl"><span>Free Fire UID</span><input id="e-u" inputmode="numeric" maxlength="12" value="${esc(S.user.uid||'')}" placeholder="৯–১২ ডিজিট"></label>
   <div class="err" id="e-err" role="alert"></div><button class="btn b1 block" type="submit">সেভ করুন</button></form>`);
}
const FAQ=[
 ['টাকা অ্যাড করতে কতক্ষণ লাগে?','Send Money করে TrxID জমা দিলে অ্যাডমিন মিলিয়ে দেখে ব্যালেন্সে যোগ করেন। সাধারণত অল্প সময়ের মধ্যেই হয়ে যায়।'],
 ['Room ID কখন পাব?','ম্যাচ শুরুর ১০ মিনিট আগে “আমার ম্যাচ” পেজে Room ID ও Password দেখা যাবে।'],
 ['উইথড্র কীভাবে করব?','ওয়ালেটে গিয়ে “উইথড্র” চাপুন। শুধু উইনিং ব্যালেন্স থেকে, মিনিমাম ৳৫০ তুলতে পারবেন।'],
 ['ভুল TrxID দিয়ে ফেলেছি?','সাপোর্টে যোগাযোগ করুন। পেন্ডিং থাকলে অ্যাডমিন ঠিক করে দিতে পারবেন।'],
];
function openSupport(){
  const c=V.contactLinks();
  modal(`${sheetHead('সাপোর্ট','আমরা সাহায্য করতে প্রস্তুত')}
   ${c.length?c.map(x=>`<a class="ct" style="--c:${x.c}" href="${esc(x.u)}" target="_blank" rel="noopener"><i>${ic(x.k,20)}</i><div><b>${x.t}</b><small>${esc(x.sub)}</small></div>${ic('right',16)}</a>`).join(''):`<div class="panel" style="margin-bottom:12px">অ্যাডমিন এখনো যোগাযোগের লিংক দেননি। নিচের প্রশ্নোত্তর দেখুন।</div>`}
   <h4 style="margin:16px 0 10px">সাধারণ প্রশ্ন</h4>
   ${FAQ.map(f=>`<details class="acc"><summary>${ic('help',18)}${f[0]}${ic('chev',16)}</summary><ul style="padding-left:20px;list-style:none"><li>${f[1]}</li></ul></details>`).join('')}`);
}

/* ================= winners popup ================= */
function popNext(){
  if(!S||document.hidden||$('.modal')||route()[0]==='results')return;
  const w=S.matches.filter(m=>m.result&&m.result.payout>0).sort((a,b)=>b.start-a.start).slice(0,8);
  const el=$('#pop');if(!el||!w.length)return;
  const m=w[UI.popI++%w.length];
  el.innerHTML=`${av(m.result.winner,42)}<div><b>${esc(m.result.winner)}</b> জিতেছেন <b>${money(m.result.payout)}</b><small>${esc(MODE[m.mode].bn)} · ${when(m.start)}</small></div><button class="px" data-act="closepop" aria-label="বন্ধ">${ic('x',14)}</button>`;
  el.classList.add('on');setTimeout(()=>el.classList.remove('on'),6500);
}

/* ================= hero slider ================= */
function goSlide(i){
  const t=$('.htrack');if(!t)return;const n=t.children.length;
  UI.slide=((i%n)+n)%n;t.style.transform=`translateX(-${UI.slide*100}%)`;
  $$('.dots button').forEach((b,k)=>b.classList.toggle('on',k===UI.slide));
}
let tx0=null;
document.addEventListener('touchstart',e=>{tx0=e.target.closest&&e.target.closest('#hero')?e.touches[0].clientX:null},{passive:true});
document.addEventListener('touchend',e=>{if(tx0==null)return;const d=e.changedTouches[0].clientX-tx0;tx0=null;if(Math.abs(d)>45)goSlide(UI.slide+(d<0?1:-1))},{passive:true});
setInterval(()=>{if(!window.__PLAYER__||!S||document.hidden||V.reduce()||route()[0]!=='home'||$('.modal'))return;goSlide(UI.slide+1)},6500);

/* ================= events ================= */
document.addEventListener('click',async e=>{
  if(!window.__PLAYER__)return;
  const t=e.target.closest('[data-act]'),g=e.target.closest('[data-go]');
  if(!t&&g){location.hash=g.dataset.go;return}
  if(!t)return;
  const a=t.dataset.act,v=t.dataset.v,id=t.dataset.id;
  if(t.tagName==='A'&&a==='support')e.preventDefault();
  switch(a){
    case 'close':closeModal();break;
    case 'closepop':$('#pop').classList.remove('on');break;
    case 'authtab':UI.auth=v;renderAuth();break;
    case 'eye':{const i=t.parentElement.querySelector('input'),show=i.type==='password';i.type=show?'text':'password';t.innerHTML=ic(show?'eyeoff':'eye',18);break}
    case 'demo':await API.demoLogin();await enter();toast('ডেমো অ্যাকাউন্ট চালু হয়েছে');break;
    case 'logout':await API.signOut();S=null;sig='';closeModal();location.hash='';render();break;
    case 'go':closeModal();location.hash=v;break;
    case 'join':openJoin(id);break;
    case 'details':openDetails(id);break;
    case 'confirmjoin':confirmJoin(t,id);break;
    case 'copy':V.copyText(v);break;
    case 'sort':UI.sort=v;renderView();break;
    case 'mytab':UI.tab.my=v;renderView();break;
    case 'support':openSupport();break;
    case 'install':openInstall();break;
    case 'share':{const m=S.matches.find(x=>x.id===id),nm=(V.SITE&&V.SITE.name)||'MINAR TURE';
      V.share(nm,m?`${m.title||MODE[m.mode].bn} · ${m.map} · এন্ট্রি ${m.fee?'৳'+bn(m.fee):'ফ্রি'}, প্রাইজ ৳${bn(m.prize)}। ${nm}-এ জয়েন করুন!`:`${nm}-এ Free Fire ম্যাচ খেলুন ও টাকা জিতুন!`);break}
    case 'deposit':openDeposit();break;
    case 'withdraw':openWithdraw();break;
    case 'editp':openEdit();break;
    case 'paym':{UI.pay=t.value;const box=$('#pminfo');if(box)box.outerHTML=pmInfo(t.value,t.dataset.w);break}
    case 'qamt':$('#d-a').value=v;break;
    case 'slide':goSlide(t.dataset.i!=null?+t.dataset.i:UI.slide+(+v));break;
  }
});
document.addEventListener('submit',async e=>{
  if(!window.__PLAYER__)return;
  const f=e.target.dataset.form;if(!f)return;e.preventDefault();
  const btn=e.target.querySelector('[type=submit]');
  if(f==='login')return doLogin(btn);
  if(f==='signup')return doSignup(btn);
  if(f==='deposit'){
    const er=$('#d-err');
    await V.busy(btn,async()=>{
      try{await API.deposit({method:UI.pay,amount:+$('#d-a').value,from:$('#d-f').value.trim(),trx:$('#d-t').value.trim()});await refresh(true);closeModal();renderView();toast('রিকোয়েস্ট পাঠানো হয়েছে। ভেরিফাই হলে ব্যালেন্সে যোগ হবে।')}
      catch(x){er.textContent=msg(x)}
    });
  }
  if(f==='withdraw'){
    const er=$('#w-err');
    await V.busy(btn,async()=>{
      try{await API.withdraw({method:UI.pay,amount:+$('#w-a').value,to:$('#w-n').value.trim()});await refresh(true);closeModal();renderView();toast('উইথড্র রিকোয়েস্ট পাঠানো হয়েছে')}
      catch(x){er.textContent=msg(x)}
    });
  }
  if(f==='edit'){
    const er=$('#e-err');
    await V.busy(btn,async()=>{
      try{await API.updateProfile({ign:$('#e-i').value,uid:$('#e-u').value.trim()});await refresh(true);closeModal();renderView();toast('প্রোফাইল আপডেট হয়েছে')}
      catch(x){er.textContent=msg(x)}
    });
  }
});
window.addEventListener('hashchange',()=>{if(window.__PLAYER__&&S&&$('#view')){closeModal();renderView();window.scrollTo(0,0)}});
const isApp=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
const instVis=()=>{const b=$('#instbtn');if(b)b.hidden=isApp()};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();UI.deferred=e;instVis()});
setTimeout(instVis,50);
window.addEventListener('appinstalled',()=>{const b=$('#instbtn');if(b)b.hidden=true});
setInterval(instVis,1500);

/* tick countdowns; re-render when a match changes state */
setInterval(()=>{
  if(!window.__PLAYER__||!S)return;let ch=false;
  $$('[data-cd]').forEach(el=>{
    const m=S.matches.find(x=>x.id===el.dataset.cd);if(!m)return;
    if(status(m)!==el.dataset.st){ch=true;return}
    const b=el.querySelector('[data-u=t]');if(b&&el.dataset.st==='up')b.textContent=cdText(m);
  });
  if(ch)renderView();
},1000);
/* quietly pull fresh data every 25s; re-render only if something changed */
setInterval(async()=>{
  if(!window.__PLAYER__||!S||document.hidden||$('.modal'))return;
  if(await refresh(true)==='changed')renderView();
},25000);
setInterval(()=>{if(window.__PLAYER__)popNext()},22000);

window.startApp=async function(){
  window.__PLAYER__=true;
  skeleton();
  try{V.parseSite(await API.site())}catch(e){}
  let has=false;try{has=await API.init()}catch(e){}
  if(has&&await refresh(true)){render();setTimeout(popNext,5000)}else{S=null;renderAuth()}
};
if(!window.__PREVIEW__)window.startApp();
})();
