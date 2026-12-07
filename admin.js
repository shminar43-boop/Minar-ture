/* VAJRA ARENA — admin panel (v2): matches, money, players, logo / banners / pictures / rules */
(function(){
'use strict';
const {$,$$,esc,money,ic,toast,modal,closeModal,sheetHead,MODE,MODES,MAPS,NOTES,METHODS,when,status,ADM,bn,av}=V;
let A=null,ME=null,pendingConfirm=null,HERO=[],PROMO=[];
const UI={q:'',mf:'open'};
const IMG={};
const PRE=window.__PREVIEW__;
const PLAYER_URL=PRE?'#home':'index.html';
const msg=e=>(e&&e.message)||'কিছু একটা সমস্যা হয়েছে';
const TABS=[['a-over','ওভারভিউ','chart'],['a-matches','ম্যাচ','list'],['a-create','নতুন ম্যাচ','plus'],['a-dep','ডিপোজিট','down'],['a-wd','উইথড্র','up'],['a-players','প্লেয়ার','users'],['a-site','সাইট ও লোগো','sliders'],['a-ban','ব্যানার','image'],['a-modes','মোডের ছবি','play'],['a-awards','সাপ্তাহিক পুরস্কার','star'],['a-rules','নিয়মাবলী','book']];
const route=()=>{const h=location.hash.slice(1);return TABS.some(t=>t[0]===h)?h:'a-over'};
async function load(quiet){try{A=await ADM.load();V.parseSite(A.site);return true}catch(e){if(!quiet)toast(msg(e),'bad');return false}}
const pendDep=()=>A.deposits.filter(d=>d.status==='pending');
const pendWd=()=>A.withdraws.filter(d=>d.status==='pending');
const DEF_RULES=`## সাধারণ নিয়ম
- প্রতিটি প্লেয়ারের Free Fire আইডি লেভেল ৫০ বা তার বেশি হতে হবে।
- ম্যাচে ঢোকার সময় জয়েন করা IGN-ই ব্যবহার করতে হবে।
- একটি এন্ট্রি শুধু একজন প্লেয়ারের (ডুও/স্কোয়াডে পুরো টিমের)। বন্ধুকে আলাদা অ্যাকাউন্টে জয়েন করতে হবে।
- অ্যাডমিনের সিদ্ধান্তই চূড়ান্ত।

## রুম ও ম্যাচ
- Room ID ও Password ম্যাচ শুরুর ১০ মিনিট আগে দেখা যাবে।
- রুম কাউকে শেয়ার করা যাবে না।
- নির্ধারিত সময়ের ৫ মিনিটের মধ্যে রুমে না ঢুকলে স্লট বাতিল, রিফান্ড নেই।

## নিষিদ্ধ কাজ
- হ্যাক, স্ক্রিপ্ট, ইমুলেটর বা টিমিং করা যাবে না।
- একাধিক অ্যাকাউন্ট খোলা যাবে না।
- ধরা পড়লে অ্যাকাউন্ট ব্যান ও ব্যালেন্স জব্দ হতে পারে।`;

/* ---------- image uploader widget ---------- */
function upl(key,url,label,o={}){
  IMG[key]=url||'';
  return`<div class="up" data-up="${key}"><div class="up-pv ${o.sq?'sq':''}">${url?`<img src="${esc(url)}" alt="">`:ic('image',22)}</div>
   <div class="up-b"><label class="btn b2 sm">${ic('upload',15)} ${label||'ছবি বাছুন'}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden data-upk="${key}" data-folder="${o.folder||'misc'}" data-max="${o.max||1400}" data-alpha="${o.alpha?1:''}" ${o.mode?`data-mode="${o.mode}"`:''}></label>${url?`<button type="button" class="btn b5 sm" data-act="rmimg" data-k="${key}" ${o.mode?`data-mode="${o.mode}"`:''}>মুছুন</button>`:''}</div></div>`;
}
function refreshUp(key,o){
  const el=$(`[data-up="${key}"]`);if(!el)return;
  const inp=$('input[type=file]',el);
  el.outerHTML=upl(key,IMG[key],'ছবি বদলান',{sq:el.querySelector('.sq'),folder:inp.dataset.folder,max:+inp.dataset.max,alpha:inp.dataset.alpha,mode:inp.dataset.mode});
}

/* ---------- login ---------- */
function renderLogin(note){
  $('#app').innerHTML=`<div class="authwrap"><div class="box" style="width:100%;max-width:420px;padding:28px">
   <div class="logo" style="margin-bottom:18px">${V.logoMark(44)}<span>${esc(V.SITE.site_name)} অ্যাডমিন</span></div>
   <form data-form="alogin" novalidate>
   ${note?`<div class="chk" role="alert">${esc(note)}</div>`:''}
   <div class="ip">${ic('user',18)}<input id="a-u" autocapitalize="none" autocomplete="username" placeholder="অ্যাডমিন ইউজারনেম" aria-label="অ্যাডমিন ইউজারনেম"></div>
   <div class="ip">${ic('lock',18)}<input id="a-p" type="password" autocomplete="current-password" placeholder="পাসওয়ার্ড" aria-label="পাসওয়ার্ড"></div>
   <div class="err" id="a-err" role="alert"></div><button class="btn b1 block" type="submit">লগইন</button></form>
   
   <p class="demo-note"><a href="${PLAYER_URL}" style="text-decoration:underline">প্লেয়ার সাইটে ফিরুন</a></p></div></div>`;
}

/* ---------- shell ---------- */
function shell(){
  if($('#abody'))return;
  $('#app').innerHTML=`<header class="hd"><div class="wrap hrow"><a class="logo" href="${PLAYER_URL}" id="abrand"></a>
    <div class="hr"><button class="btn b2 sm" data-act="arefresh" aria-label="রিফ্রেশ">${ic('refresh',16)}</button><a class="btn b2 sm" href="${PLAYER_URL}">${ic('home',16)} সাইট</a><button class="btn b2 sm" data-act="alogout" aria-label="লগআউট">${ic('logout',16)}</button></div></div>
    <div class="wrap"><nav class="tabs" id="atabs"></nav></div></header>
    <main class="wrap" id="abody"></main>`;
}
function renderView(){
  if(!A)return;
  const k=route(),cnt={'a-dep':pendDep().length,'a-wd':pendWd().length};
  $('#abrand').innerHTML=`${V.logoMark(36)}<span>অ্যাডমিন</span>`;
  $('#atabs').innerHTML=TABS.map(t=>`<a class="${t[0]===k?'on':''}" href="#${t[0]}">${ic(t[2],16)}${t[1]}${cnt[t[0]]?`<span class="badge-n">${bn(cnt[t[0]])}</span>`:''}</a>`).join('');
  const views={'a-over':vOver,'a-matches':vMatches,'a-create':vCreate,'a-dep':vDep,'a-wd':vWd,'a-players':vPlayers,'a-site':vSite,'a-ban':vBan,'a-modes':vModes,'a-awards':vAwards,'a-rules':vRules};
  $('#abody').innerHTML=`<div style="padding-top:14px">${views[k]()}</div>`;
  V.countUp();
}
async function render(){
  const c=await ADM.check().catch(()=>null);
  if(!c){renderLogin();return}
  if(!c.ok){renderLogin('এই অ্যাকাউন্ট অ্যাডমিন নয় ('+c.username+')। সঠিক অ্যাডমিন দিয়ে লগইন করুন।');return}
  ME=c;shell();
  if(!A&&!(await load()))return;
  initEditors();renderView();
}
function initEditors(){HERO=JSON.parse(JSON.stringify(V.SITE.hero||[]));PROMO=JSON.parse(JSON.stringify(V.SITE.promos||[]))}

/* ---------- views ---------- */
const st2=s=>`<span class="pill ${s==='pending'?'gold':s==='rejected'||s==='cancelled'?'bad':'ok'}">${{pending:'পেন্ডিং',approved:'অনুমোদিত',rejected:'বাতিল',paid:'পেইড',open:'ওপেন',done:'শেষ',cancelled:'বাতিল'}[s]||s}</span>`;
const empty=(i,t)=>`<div class="empty">${ic(i,40)}<b>${t}</b></div>`;
function vOver(){
  const op=A.matches.filter(m=>m.status==='open'),dep=pendDep(),wd=pendWd();
  const depSum=A.deposits.filter(d=>d.status==='approved').reduce((a,d)=>a+d.amount,0);
  const bal=A.players.reduce((a,p)=>a+p.dep+p.win,0);
  return`<div class="kpis">
   <div class="kpi"><small>ওপেন ম্যাচ</small><b data-count="${op.length}" data-bn="1">0</b></div>
   <div class="kpi"><small>মোট প্লেয়ার</small><b data-count="${A.players.length}" data-bn="1">0</b></div>
   <div class="kpi"><small>পেন্ডিং ডিপোজিট</small><b class="gold" data-count="${dep.length}" data-bn="1">0</b></div>
   <div class="kpi"><small>পেন্ডিং উইথড্র</small><b class="gold" data-count="${wd.length}" data-bn="1">0</b></div>
   <div class="kpi"><small>অনুমোদিত ডিপোজিট</small><b data-count="${depSum}" data-pre="৳" data-bn="1">0</b></div>
   <div class="kpi"><small>প্লেয়ারদের মোট ব্যালেন্স (দায়)</small><b data-count="${bal}" data-pre="৳" data-bn="1">0</b></div></div>
  <div class="sh"><h2>অপেক্ষায় আছে</h2></div>
  <div class="narrow">${dep.length||wd.length?[...dep.slice(0,5).map(depRow),...wd.slice(0,5).map(wdRow)].join(''):empty('check','সব ঠিক আছে, কোনো পেন্ডিং রিকোয়েস্ট নেই')}</div>
  <div class="box narrow" style="margin-top:20px"><h3 class="bt">সাইট সাজাতে চান?</h3><p class="muted" style="margin-bottom:14px">লোগো, ব্যানার, গেম মোডের ছবি ও নিয়মাবলী উপরের ট্যাব থেকে বদলান।</p><div class="btns" style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn b1 sm" href="#a-site">সাইট ও লোগো</a><a class="btn b2 sm" href="#a-ban">ব্যানার</a><a class="btn b2 sm" href="#a-modes">মোডের ছবি</a></div></div>`;
}
function matchRow(m){
  const md=MODE[m.mode],s=m.status==='open'?status(m):m.status,ttl=m.title?esc(m.title)+' · ':'';
  const sp=s==='up'?'আসছে':s==='live'?'লাইভ':s==='done'?'শেষ':'বাতিল';
  let body='';
  if(m.status==='open'){
    body=`<div class="r"><input class="inp" style="flex:1;min-width:110px" id="rid-${m.id}" placeholder="Room ID" value="${esc(m.room?m.room.id:'')}"><input class="inp" style="width:110px" id="rpw-${m.id}" placeholder="Pass" value="${esc(m.room?m.room.pass:'')}"><button class="btn b2 sm" data-act="saveroom" data-id="${m.id}">রুম সেভ</button></div>
    <div class="btns"><button class="btn b2 sm" data-act="regs" data-id="${m.id}">${ic('users',14)} জয়েন করা প্লেয়ার (${bn(m.filled)})</button><button class="btn b3 sm" data-act="resmodal" data-id="${m.id}">${ic('trophy',14)} রেজাল্ট দিন</button></div>
    <div class="btns"><button class="btn b2 sm" data-act="editm" data-id="${m.id}">${ic('edit',14)} এডিট</button>${m.filled===0?`<button class="btn b5 sm" data-act="delm" data-id="${m.id}">${ic('trash',14)} ডিলিট</button>`:`<button class="btn b5 sm" data-act="askcancel" data-id="${m.id}">${ic('trash',14)} বাতিল ও রিফান্ড</button>`}</div>`;
  }else{
    if(m.result)body=`<div class="win">${ic('crown',20)}<b>${esc(m.result.winner)}</b><span class="muted" style="font-size:13px">${bn(m.result.kills)} কিল</span><span class="pr">${m.result.payout?money(m.result.payout):'টাকা দেওয়া হয়নি'}</span></div>`;
    body+=`<div class="btns"><button class="btn b5 sm" data-act="delm" data-id="${m.id}">${ic('trash',14)} তালিকা থেকে মুছুন</button></div>`;
  }
  return`<div class="arow"><div class="r"><div style="display:flex;gap:12px;align-items:center;min-width:0">${V.cover(md,V.coverImg(md,m),'sm')}<div style="min-width:0"><b>${ttl}${esc(md.bn)} · ${esc(m.map)}</b><div class="muted" style="font-size:13px">${when(m.start)} · ${bn(m.filled+'/'+m.cap)} · ${m.fee?money(m.fee):'ফ্রি'} → ${money(m.prize)}</div></div></div><span class="pill ${s==='live'?'live':''}">${sp}</span></div>${body}</div>`;
}
function vMatches(){
  const f=UI.mf,l=A.matches.filter(m=>f==='open'?m.status==='open':f==='done'?m.status==='done':m.status==='cancelled');
  return`<div class="chips">${[['open','ওপেন'],['done','শেষ'],['cancelled','বাতিল']].map(([k,t])=>`<button class="chip ${f===k?'on':''}" data-act="amf" data-v="${k}">${t}</button>`).join('')}</div>
  <div class="narrow">${l.map(matchRow).join('')||empty('list','কোনো ম্যাচ নেই')}</div>`;
}
const localDT=ms=>{const d=new Date(ms-new Date().getTimezoneOffset()*60000);return d.toISOString().slice(0,16)};
function matchForm(m,formId){
  const md=m?MODE[m.mode]:MODES[0],lock=m&&m.filled>0;
  const fee=m?m.fee:md.fees[0],prize=m?m.prize:Math.round(md.fees[0]*md.pf/5)*5,kill=m?m.perKill:Math.round(md.fees[0]*md.kf);
  return`<form data-form="${formId}" ${m?`data-id="${m.id}"`:''} novalidate>
   <div class="form2">
   <label class="fl"><span>মোড</span><select class="inp" id="c-mode" ${lock?'disabled':''}>${MODES.map(x=>`<option value="${x.id}" ${m&&m.mode===x.id?'selected':''}>${x.bn}</option>`).join('')}</select></label>
   <label class="fl"><span>ম্যাপ</span><select class="inp" id="c-map">${MAPS.map(x=>`<option ${m&&m.map===x?'selected':''}>${x}</option>`).join('')}</select></label>
   <label class="fl"><span>এন্ট্রি ফি (৳)</span><input class="inp" id="c-fee" type="number" min="0" value="${fee}" ${lock?'disabled':''}></label>
   <label class="fl"><span>বিজয়ী প্রাইজ (৳)</span><input class="inp" id="c-prize" type="number" min="0" value="${prize}"></label>
   <label class="fl"><span>প্রতি কিল (৳)</span><input class="inp" id="c-kill" type="number" min="0" value="${kill}"></label>
   <label class="fl"><span>শুরুর সময়</span><input class="inp" id="c-dt" type="datetime-local" value="${localDT(m?m.start:Date.now()+30*V.MIN)}"></label>
   ${m?'':`<label class="fl"><span>Room ID (পরেও দেওয়া যাবে)</span><input class="inp" id="c-rid"></label><label class="fl"><span>Room Password</span><input class="inp" id="c-rpw"></label>`}
   <label class="fl full"><span>ম্যাচের নাম (ঐচ্ছিক, যেমন: নাইট ব্যাটল #৫)</span><input class="inp" id="c-title" maxlength="40" value="${esc(m?m.title||'':'')}" placeholder="ফাঁকা রাখলে মোডের নাম দেখাবে"></label>
   <label class="fl full"><span>নোট / নিয়ম</span><input class="inp" id="c-note" value="${esc(m?m.note:NOTES[0])}"></label>
   <div class="fl full"><span>কভার ছবি (না দিলে মোডের ছবি বা ডিফল্ট আর্ট দেখাবে)</span>${upl(formId,m?m.image:'', 'কভার ছবি',{folder:'matches',max:1200})}</div>
   </div>
   ${lock?'<p class="hint">এই ম্যাচে প্লেয়ার জয়েন করেছে, তাই মোড ও ফি বদলানো যাবে না।</p>':''}
   <div class="err" id="c-err" role="alert"></div><button class="btn b1 block" type="submit">${m?'সেভ করুন':ic('plus',16)+' ম্যাচ তৈরি করুন'}</button></form>`;
}
const vCreate=()=>`<div class="box narrow">${matchForm(null,'create')}</div>`;
function depRow(d){
  return`<div class="arow"><div class="r"><b>${money(d.amount)} · ${METHODS[d.method]}</b>${st2(d.status)}</div><div class="muted" style="font-size:13px">@${esc(d.user)} · পাঠিয়েছে ${esc(d.from)} · TrxID <b style="color:var(--tx)">${esc(d.trx)}</b> · ${when(d.at)}</div>
   ${d.status==='pending'?`<div class="btns"><button class="btn b4 sm" data-act="depok" data-id="${d.id}">অনুমোদন</button><button class="btn b2 sm" data-act="depno" data-id="${d.id}">রিজেক্ট</button></div>`:''}</div>`;
}
function wdRow(d){
  return`<div class="arow"><div class="r"><b>উইথড্র ${money(d.amount)} · ${METHODS[d.method]}</b>${st2(d.status)}</div><div class="muted" style="font-size:13px">@${esc(d.user)} · পাঠাতে হবে <b style="color:var(--tx)">${esc(d.to)}</b> · ${when(d.at)}</div>
   ${d.status==='pending'?`<div class="btns"><button class="btn b4 sm" data-act="wdok" data-id="${d.id}">টাকা পাঠিয়েছি (পেইড)</button><button class="btn b2 sm" data-act="wdno" data-id="${d.id}">রিজেক্ট ও ফেরত</button></div>`:''}</div>`;
}
const vDep=()=>`<div class="narrow">${A.deposits.map(depRow).join('')||empty('down','কোনো ডিপোজিট রিকোয়েস্ট নেই')}</div>`;
const vWd=()=>`<div class="narrow">${A.withdraws.map(wdRow).join('')||empty('up','কোনো উইথড্র রিকোয়েস্ট নেই')}</div>`;
function vPlayers(){
  const q=UI.q.toLowerCase(),l=A.players.filter(p=>!q||p.username.toLowerCase().includes(q)||(p.ign||'').toLowerCase().includes(q)||(p.phone||'').includes(q));
  return`<label class="fl narrow"><span>খুঁজুন (ইউজারনেম / IGN / নম্বর)</span><input class="inp" id="pq" value="${esc(UI.q)}" placeholder="খুঁজুন..."></label>
  <div class="narrow">${l.map(p=>`<div class="arow"><div class="r"><div style="display:flex;gap:12px;align-items:center;min-width:0">${V.av(p.username,40)}<div style="min-width:0"><b>@${esc(p.username)}</b> <span class="muted">${esc(p.ign||'')}</span><div class="muted" style="font-size:13px">${esc(p.phone||'')} · ${bn(p.played)} ম্যাচ · ${bn(p.wins)} জয়</div></div></div>${p.banned?'<span class="pill bad">ব্যান</span>':''}</div>
   <div class="r"><span class="muted">ডিপোজিট <b style="color:var(--tx)">${money(p.dep)}</b> · উইনিং <b style="color:var(--gold)">${money(p.win)}</b></span><div class="btns"><button class="btn b2 sm" data-act="credit" data-u="${esc(p.username)}">বোনাস দিন</button><button class="btn b2 sm" data-act="ban" data-u="${esc(p.username)}" data-v="${p.banned?0:1}">${p.banned?'আনব্যান':'ব্যান'}</button></div></div></div>`).join('')||empty('users','কেউ নেই')}</div>`;
}
/* ----- site & logo ----- */
function vSite(){
  const s=V.SITE;
  const f=(id,l,v,ph)=>`<label class="fl"><span>${l}</span><input class="inp" id="${id}" value="${esc(v)}" placeholder="${esc(ph||'')}"></label>`;
  return`<form data-form="site" class="narrow" novalidate>
   <div class="box" style="margin-bottom:16px"><h3 class="bt">নাম ও লোগো</h3>
    <div class="fl"><span>লোগো (PNG দিলে স্বচ্ছ ব্যাকগ্রাউন্ড থাকবে। বর্গাকার ছবি সবচেয়ে ভালো)</span>${upl('logo',s.logo_url,'লোগো বাছুন',{sq:1,folder:'logo',max:512,alpha:1})}</div>
    ${f('st-name','সাইটের নাম',s.site_name)}${f('st-tag','ট্যাগলাইন',s.tagline)}</div>
   <div class="box" style="margin-bottom:16px"><h3 class="bt">ঘোষণা বার (সবার উপরে দেখাবে)</h3>
    ${f('st-ann','ঘোষণার লেখা',s.announce_text,'যেমন: আজ রাত ৯টায় বিশাল Squad টুর্নামেন্ট!')}${f('st-annl','ঘোষণার লিংক (ঐচ্ছিক)',s.announce_link,'#play অথবা পুরো লিংক')}<p class="hint">খালি রাখলে ঘোষণা বার দেখা যাবে না।</p></div>
   <div class="box" style="margin-bottom:16px"><h3 class="bt">যোগাযোগ ও সোশ্যাল</h3>
    ${f('st-wa','WhatsApp নম্বর বা লিংক',s.whatsapp,'01XXXXXXXXX')}${f('st-tg','Telegram ইউজারনেম বা লিংক',s.telegram,'@yourchannel')}${f('st-fb','Facebook পেজ লিংক',s.facebook,'https://facebook.com/...')}${f('st-yt','YouTube চ্যানেল লিংক',s.youtube,'https://youtube.com/...')}${f('st-ph','ফোন নম্বর',s.phone,'01XXXXXXXXX')}<p class="hint">যেগুলো দেবেন শুধু সেগুলোই সাপোর্ট বাটন ও ফুটারে দেখাবে।</p></div>
   <div class="box" style="margin-bottom:16px"><h3 class="bt">পেমেন্ট নম্বর</h3><p class="hint">প্লেয়াররা এই নম্বরে Send Money করবে।</p>${Object.keys(METHODS).map(k=>f('p-'+k,METHODS[k]+' নম্বর',A.pay[k]||'')).join('')}</div>
   <div class="err" id="st-err" role="alert"></div><button class="btn b1 block" type="submit">সব সেভ করুন</button></form>`;
}
/* ----- banners ----- */
const clrv=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#ff6a00';
function heroEd(h,i){
  return`<div class="ed" data-kind="hero" data-i="${i}"><div class="ed-h"><b>স্লাইড ${bn(i+1)}</b><button type="button" class="btn b5 sm" data-act="delhero" data-i="${i}">${ic('trash',14)} মুছুন</button></div>
   <div class="form2">
    <label class="fl"><span>ব্যাজ (ছোট লেখা)</span><input class="inp" data-f="badge" value="${esc(h.badge||'')}"></label>
    <label class="fl"><span>বাটনের লেখা</span><input class="inp" data-f="btn" value="${esc(h.btn||'')}"></label>
    <label class="fl"><span>বড় শিরোনাম</span><input class="inp" data-f="title" value="${esc(h.title||'')}"></label>
    <label class="fl"><span>রঙিন অংশ</span><input class="inp" data-f="hl" value="${esc(h.hl||'')}"></label>
    <label class="fl full"><span>বর্ণনা</span><input class="inp" data-f="text" value="${esc(h.text||'')}"></label>
    <label class="fl full"><span>বাটনের লিংক (#play, #mode-squad, #wallet বা পুরো লিংক)</span><input class="inp" data-f="link" value="${esc(h.link||'')}"></label>
   </div>
   <div class="cols3"><label class="fl"><span>রঙ ১</span><div class="clr"><input type="color" data-f="c1" value="${clrv(h.c1||'#7c2d12')}"></div></label><label class="fl"><span>রঙ ২</span><div class="clr"><input type="color" data-f="c2" value="${clrv(h.c2||'#9f1239')}"></div></label><label class="fl"><span>অ্যাকসেন্ট রঙ</span><div class="clr"><input type="color" data-f="ac" value="${clrv(h.ac||'#fbbf24')}"></div></label></div>
   <div class="fl"><span>ডান পাশের ছবি (না দিলে লাইভ ম্যাচ কার্ড দেখাবে)</span>${upl('hero'+i,h.img,'ছবি বাছুন',{folder:'banners',max:1200})}</div></div>`;
}
function promoEd(p,i){
  const sty=['flash','mega','neon','sunset','mint'],nm={flash:'ফ্ল্যাশ (লাল-কমলা)',mega:'মেগা (নীল)',neon:'নিয়ন (সবুজ-নীল)',sunset:'সানসেট (গোলাপি)',mint:'মিন্ট (সবুজ)'};
  return`<div class="ed" data-kind="promo" data-i="${i}"><div class="ed-h"><b>অফার ${bn(i+1)}</b><button type="button" class="btn b5 sm" data-act="delpromo" data-i="${i}">${ic('trash',14)} মুছুন</button></div>
   <div class="form2">
    <label class="fl"><span>স্টাইল</span><select class="inp" data-f="style">${sty.map(x=>`<option value="${x}" ${p.style===x?'selected':''}>${nm[x]}</option>`).join('')}</select></label>
    <label class="fl"><span>ট্যাগ</span><input class="inp" data-f="tag" value="${esc(p.tag||'')}"></label>
    <label class="fl full"><span>শিরোনাম</span><input class="inp" data-f="title" value="${esc(p.title||'')}"></label>
    <label class="fl"><span>বড় লেখা (যেমন: ৳৫০০ বা {pool})</span><input class="inp" data-f="text" value="${esc(p.text||'')}"></label>
    <label class="fl"><span>ছোট বর্ণনা</span><input class="inp" data-f="sub" value="${esc(p.sub||p.desc||'')}"></label>
    <label class="fl"><span>বাটনের লেখা</span><input class="inp" data-f="btn" value="${esc(p.btn||'')}"></label>
    <label class="fl"><span>বাটনের লিংক</span><input class="inp" data-f="link" value="${esc(p.link||'')}"></label></div>
   <div class="fl"><span>ছবি (ঐচ্ছিক)</span>${upl('promo'+i,p.img,'ছবি বাছুন',{folder:'banners',max:900})}</div></div>`;
}
function vBan(){
  return`<div class="narrow"><div class="box" style="margin-bottom:16px"><div class="sh" style="margin-bottom:8px"><h2 style="font-size:20px">হোমের বড় স্লাইডার</h2><button class="btn b2 sm" data-act="addhero">${ic('plus',14)} স্লাইড</button></div>
    <p class="hint">কিছু না যোগ করলে সাইট নিজের ডিফল্ট স্লাইড দেখাবে। শিরোনাম ছাড়া স্লাইড সেভ হবে না।</p>${HERO.map(heroEd).join('')||'<p class="muted">কোনো কাস্টম স্লাইড নেই (ডিফল্ট চলছে)</p>'}</div>
   <div class="box" style="margin-bottom:16px"><div class="sh" style="margin-bottom:8px"><h2 style="font-size:20px">অফার ব্যানার</h2><button class="btn b2 sm" data-act="addpromo">${ic('plus',14)} অফার</button></div>
    <p class="hint">লেখায় <code>{pool}</code> দিলে মোট প্রাইজ পুল, <code>{matches}</code> দিলে ওপেন ম্যাচ সংখ্যা নিজে বসবে।</p>${PROMO.map(promoEd).join('')||'<p class="muted">কোনো কাস্টম অফার নেই (ডিফল্ট চলছে)</p>'}</div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn b1" style="flex:1" data-act="saveban">${ic('check',16)} ব্যানার সেভ করুন</button><button class="btn b2" data-act="resetban">ডিফল্টে ফিরুন</button></div></div>`;
}
function vModes(){
  const mi=V.SITE.mode_images||{};
  return`<p class="hint">প্রতিটি গেম মোডের কভার ছবি দিন। ছবি বাছলেই সঙ্গে সঙ্গে সেভ হয়ে যাবে এবং ওই মোডের সব ম্যাচে দেখাবে (ম্যাচে আলাদা ছবি দিলে সেটাই দেখাবে)।</p>
  <div class="modeup">${MODES.map(md=>`<div class="ed">${V.cover(md,mi[md.id]||'')}<div class="ed-h" style="margin:12px 0 8px"><b>${md.bn}</b></div>${upl('mode-'+md.id,mi[md.id]||'','ছবি বাছুন',{folder:'modes',max:1000,mode:md.id})}</div>`).join('')}</div>`;
}
function vAwards(){
  const aw=V.SITE.awards||['','',''],wk=(A&&A.week)||[],medal=['🥇','🥈','🥉'];
  const who=wk.length?wk.slice(0,3).map((x,i)=>`<div class="lbrow"><span class="no">${bn(i+1)}</span>${av(x.name,36)}<div class="nm"><b>${esc(x.name)}</b><small>ইউজারনেম: ${esc(x.user||'')} · ${bn(x.wins)} জয় (গত ৭ দিন)</small></div></div>`).join(''):'<p class="muted">গত ৭ দিনে এখনো কেউ জেতেনি।</p>';
  return`<div class="box narrow"><h3 class="bt">এই সপ্তাহের সেরা ৩ জন</h3><p class="hint">গত ৭ দিনে সবচেয়ে বেশি ম্যাচ জেতা প্লেয়াররা। পুরস্কার দিতে "প্লেয়ার" ট্যাবে ইউজারনেম দিয়ে টাকা যোগ করতে পারেন।</p>${who}</div>
  <div class="box narrow" style="margin-top:18px"><h3 class="bt">পুরস্কার লিখুন</h3><p class="hint">এখানে যা লিখবেন সেটা সাইটের "সাপ্তাহিক সেরা" তালিকায় ১ম, ২য়, ৩য় প্লেয়ারের পাশে দেখাবে। ফাঁকা রাখলে কিছু দেখাবে না।</p>
   <form data-form="awards" novalidate>
    <label class="fl"><span>${medal[0]} ১ম পুরস্কার</span><input id="aw-0" value="${esc(aw[0])}" placeholder="যেমন: ৳৫০০ + ডায়মন্ড"></label>
    <label class="fl"><span>${medal[1]} ২য় পুরস্কার</span><input id="aw-1" value="${esc(aw[1])}" placeholder="যেমন: ৳৩০০"></label>
    <label class="fl"><span>${medal[2]} ৩য় পুরস্কার</span><input id="aw-2" value="${esc(aw[2])}" placeholder="যেমন: ৳২০০"></label>
    <label class="fl"><span>নিচের নোট (ঐচ্ছিক)</span><input id="aw-n" value="${esc(V.SITE.awards_note||'')}" placeholder="যেমন: প্রতি রবিবার রাতে পুরস্কার দেওয়া হবে"></label>
    <div class="err" id="aw-err"></div><button class="btn b1 block" type="submit">সেভ করুন</button></form></div>`;
}
function vRules(){
  return`<div class="box narrow"><h3 class="bt">নিয়মাবলী পেজ</h3><p class="hint">নতুন গ্রুপ শুরু করতে <code>## শিরোনাম</code> লিখুন, তার নিচে প্রতি লাইনে একটা নিয়ম। খালি রাখলে ডিফল্ট নিয়ম দেখাবে।</p>
   <form data-form="rules" novalidate><textarea class="inp" id="ru-t" style="min-height:340px">${esc(V.SITE.rules||DEF_RULES)}</textarea><div class="err" id="ru-err"></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn b1" style="flex:1" type="submit">সেভ করুন</button><button class="btn b2" type="button" data-act="resetrules">ডিফল্টে ফিরুন</button></div></form></div>`;
}

/* ---------- actions ---------- */
function confirmBox(text,fn){
  pendingConfirm=fn;
  modal(`${sheetHead('নিশ্চিত করুন')}<p style="margin-bottom:16px;color:#e6dccf">${text}</p><div class="two"><button class="btn b2" data-act="close">না</button><button class="btn b1" data-act="yes">হ্যাঁ</button></div>`);
}
async function run(btn,fn,ok){
  await V.busy(btn,async()=>{
    try{const r=await fn();await load(true);renderView();toast(typeof r==='string'&&r?r:ok)}
    catch(e){toast(msg(e),'bad')}
  });
}
function collect(kind){
  return $$(`.ed[data-kind=${kind}]`).map(ed=>{const o={};$$('[data-f]',ed).forEach(el=>o[el.dataset.f]=el.value.trim());o.img=IMG[kind+ed.dataset.i]||'';return o});
}
function syncEd(){if($('.ed[data-kind=hero]')||$('.ed[data-kind=promo]')){if($('.ed[data-kind=hero]')||!HERO.length)HERO=collect('hero');if($('.ed[data-kind=promo]')||!PROMO.length)PROMO=collect('promo')}}
function matchPayload(){
  return{mode:$('#c-mode').value,map:$('#c-map').value,fee:+$('#c-fee').value||0,prize:+$('#c-prize').value||0,perKill:+$('#c-kill').value||0,start:new Date($('#c-dt').value).getTime(),note:$('#c-note').value.trim(),title:$('#c-title').value.trim()};
}
document.addEventListener('click',async e=>{
  if(!window.__ADMIN__)return;
  const t=e.target.closest('[data-act]');if(!t)return;
  const a=t.dataset.act,id=t.dataset.id,v=t.dataset.v;
  switch(a){
    case 'close':closeModal();break;
    case 'ademo':await ADM.demoLogin();A=null;render();break;
    case 'alogout':await ADM.signOut();A=null;ME=null;render();break;
    case 'arefresh':await load();initEditors();renderView();toast('রিফ্রেশ হয়েছে');break;
    case 'amf':UI.mf=v;renderView();break;
    case 'saveroom':run(t,()=>ADM.setRoom(id,$('#rid-'+id).value.trim(),$('#rpw-'+id).value.trim()),'রুম ডিটেইলস সেভ হয়েছে');break;
    case 'publish':{
      const w=$('#rw-'+id).value.trim(),k=Math.max(0,+$('#rk-'+id).value||0);
      if(w.length<2){toast('বিজয়ীর IGN দিন','bad');break}
      confirmBox(`বিজয়ী <b>${esc(w)}</b> (${bn(k)} কিল)। রেজাল্ট দিলে আর বদলানো যাবে না এবং বিজয়ীর ওয়ালেটে প্রাইজ চলে যাবে।`,()=>run(null,()=>ADM.publish(id,w,k),'রেজাল্ট প্রকাশ হয়েছে'));break}
    case 'regs':{const m=A.matches.find(x=>x.id===id);if(!m)break;
      const R=m.regs||[];
      modal(`${sheetHead('জয়েন করা প্লেয়ার',esc(m.title||MODE[m.mode].bn)+' · '+bn(R.length)+'টি এন্ট্রি')}
       <p class="hint">রুমে ঢোকার পর লবিতে যাদের নাম এই তালিকায় নেই, তাদের কিক করে দিন। নাহলে ফ্রিতে খেলে যাবে।</p>
       ${R.length?R.map((x,i)=>`<div class="arow"><div class="r"><b>${bn(i+1)}. @${esc(x.user)}</b></div><div style="color:var(--gold);font-weight:600">${(x.names||[]).map(esc).join(' · ')}</div></div>`).join(''):'<p class="muted">এখনো কেউ জয়েন করেনি।</p>'}`,true);break}
    case 'resmodal':{const m=A.matches.find(x=>x.id===id);if(!m)break;
      const R=m.regs||[];
      if(!R.length){toast('এই ম্যাচে কেউ জয়েন করেনি','bad');break}
      modal(`${sheetHead('রেজাল্ট দিন',esc(m.title||MODE[m.mode].bn))}
       <p class="hint">১) যে টিম/প্লেয়ার জিতেছে তার পাশে টিক দিন। ২) প্রত্যেকের কিল লিখুন (প্রতি কিল ${money(m.perKill)})। বিজয়ীকে ${money(m.prize)} প্রাইজ যাবে, আর যার যত কিল তার ওয়ালেটে কিলের টাকা যাবে।</p>
       <div id="res-list">${R.map((x,ri)=>`<div class="arow"><label class="chk" style="margin:0 0 8px"><input type="radio" name="rwin" value="${ri}" ${ri===0?'checked':''}><span><b>@${esc(x.user)}</b> — বিজয়ী</span></label>
        ${(x.names||[]).map((n,ni)=>`<div class="r" style="margin-bottom:6px"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(n)}</span><input class="inp" style="width:84px" type="number" min="0" id="rk-${ri}-${ni}" value="0" aria-label="কিল"></div>`).join('')}</div>`).join('')}</div>
       <div class="err" id="res-err"></div><button class="btn b1 block" data-act="resgo" data-id="${m.id}">রেজাল্ট জমা দিন</button>`,true);break}
    case 'resgo':{const m=A.matches.find(x=>x.id===id);if(!m)break;
      const R=m.regs||[],wi=+(($('input[name=rwin]:checked')||{}).value||0),map={};let tk=0;
      R.forEach((x,ri)=>(x.names||[]).forEach((n,ni)=>{const k=Math.max(0,Math.floor(+$('#rk-'+ri+'-'+ni).value||0));if(k){map[n]=(map[n]||0)+k;tk+=k}}));
      const w=(R[wi].names||[])[0];
      const total=m.prize+tk*m.perKill;
      closeModal();
      confirmBox(`বিজয়ী: <b>${esc(w)}</b> (@${esc(R[wi].user)})। মোট কিল ${bn(tk)}টি। মোট ${money(total)} প্লেয়ারদের ওয়ালেটে চলে যাবে। রেজাল্ট দিলে আর বদলানো যাবে না।`,()=>run(null,()=>ADM.publish(id,w,0,map),'রেজাল্ট দেওয়া হয়েছে'));break}
    case 'askcancel':confirmBox('ম্যাচ বাতিল করলে সবাইকে এন্ট্রি ফি ফেরত দেওয়া হবে।',()=>run(null,()=>ADM.cancelMatch(id),'ম্যাচ বাতিল ও রিফান্ড হয়েছে'));break;
    case 'delm':confirmBox('এই ম্যাচটি স্থায়ীভাবে মুছে যাবে। নিশ্চিত?',()=>run(null,()=>ADM.deleteMatch(id),'ম্যাচ মুছে ফেলা হয়েছে'));break;
    case 'editm':{const m=A.matches.find(x=>x.id===id);if(!m)break;modal(`${sheetHead('ম্যাচ এডিট',esc(MODE[m.mode].bn))}${matchForm(m,'editm')}`,true);break}
    case 'depok':confirmBox('ডিপোজিট অনুমোদন করলে প্লেয়ারের ব্যালেন্সে টাকা যোগ হবে। bKash/Nagad অ্যাপে টাকা ও TrxID মিলিয়ে নিয়েছেন তো?',()=>run(null,()=>ADM.reviewDeposit(id,true),'ডিপোজিট অনুমোদিত'));break;
    case 'depno':confirmBox('এই ডিপোজিট রিজেক্ট করবেন?',()=>run(null,()=>ADM.reviewDeposit(id,false),'রিজেক্ট করা হয়েছে'));break;
    case 'wdok':confirmBox('আপনি কি প্লেয়ারকে টাকা পাঠিয়ে দিয়েছেন? এরপর “পেইড” মার্ক হবে।',()=>run(null,()=>ADM.reviewWithdraw(id,true),'পেইড হিসেবে মার্ক হয়েছে'));break;
    case 'wdno':confirmBox('রিজেক্ট করলে টাকা প্লেয়ারের উইনিং ব্যালেন্সে ফেরত যাবে।',()=>run(null,()=>ADM.reviewWithdraw(id,false),'রিজেক্ট করে ফেরত দেওয়া হয়েছে'));break;
    case 'yes':{const f=pendingConfirm;pendingConfirm=null;closeModal();if(f)f();break}
    case 'ban':run(t,()=>ADM.setBan(t.dataset.u,v==='1'),v==='1'?'ব্যান করা হয়েছে':'আনব্যান করা হয়েছে');break;
    case 'credit':{
      const u=t.dataset.u;
      modal(`${sheetHead('বোনাস / কিল-প্রাইজ','@'+esc(u)+'-এর উইনিং ব্যালেন্সে যোগ হবে')}<form data-form="credit" data-u="${esc(u)}" novalidate><label class="fl"><span>পরিমাণ (৳)</span><input id="cr-a" type="number" min="1"></label><label class="fl"><span>কারণ</span><input id="cr-n" placeholder="যেমন: Per kill bonus"></label><div class="err" id="cr-err"></div><button class="btn b1 block" type="submit">যোগ করুন</button></form>`);
      break}
    case 'rmimg':{
      const k=t.dataset.k;
      if(t.dataset.mode){const mm={...(V.SITE.mode_images||{})};delete mm[t.dataset.mode];await saveModes(mm)}
      else{IMG[k]='';syncEd();refreshUp(k)}
      break}
    case 'addhero':syncEd();HERO.push({badge:'',title:'',hl:'',text:'',btn:'',link:'#play',c1:'#7c2d12',c2:'#9f1239',ac:'#fbbf24',img:''});renderView();break;
    case 'addpromo':syncEd();PROMO.push({style:'flash',tag:'',title:'',text:'',sub:'',btn:'',link:'#play',img:''});renderView();break;
    case 'delhero':syncEd();HERO.splice(+t.dataset.i,1);renderView();break;
    case 'delpromo':syncEd();PROMO.splice(+t.dataset.i,1);renderView();break;
    case 'saveban':{
      syncEd();
      const h=HERO.filter(x=>x.title),p=PROMO.filter(x=>x.title);
      run(t,async()=>{await ADM.saveSettings({hero:h.length?JSON.stringify(h):'',promos:p.length?JSON.stringify(p):''});initEditors()},'ব্যানার সেভ হয়েছে। সাইট রিফ্রেশ করলে দেখা যাবে।');break}
    case 'resetban':confirmBox('কাস্টম ব্যানার মুছে সাইটের ডিফল্ট ব্যানার ফিরবে। নিশ্চিত?',()=>run(null,async()=>{await ADM.saveSettings({hero:'',promos:''});await load(true);initEditors()},'ডিফল্ট ব্যানার ফিরেছে'));break;
    case 'resetrules':confirmBox('কাস্টম নিয়ম মুছে ডিফল্ট নিয়ম ফিরবে। নিশ্চিত?',()=>run(null,()=>ADM.saveSettings({rules:''}),'ডিফল্ট নিয়ম ফিরেছে'));break;
  }
});
async function saveModes(mm){
  try{await ADM.saveSettings({mode_images:Object.keys(mm).length?JSON.stringify(mm):''});await load(true);renderView();toast('মোডের ছবি সেভ হয়েছে')}
  catch(x){toast(msg(x),'bad')}
}
document.addEventListener('submit',async e=>{
  if(!window.__ADMIN__)return;
  const f=e.target.dataset.form;if(!f)return;e.preventDefault();
  const btn=e.target.querySelector('[type=submit]');
  if(f==='alogin'){
    const er=$('#a-err');
    await V.busy(btn,async()=>{try{await ADM.signIn($('#a-u').value,$('#a-p').value);A=null;await render()}catch(x){er.textContent=msg(x)}});
  }
  if(f==='create'||f==='editm'){
    const er=$('#c-err'),p=matchPayload();p.image=IMG[f]||'';
    if(!(p.start>0))return er.textContent='শুরুর সময় দিন।';
    if(f==='create'&&!(p.start>Date.now()))return er.textContent='শুরুর সময় ভবিষ্যতের হতে হবে।';
    await V.busy(btn,async()=>{
      try{
        if(f==='create'){p.roomId=$('#c-rid').value.trim();p.roomPass=$('#c-rpw').value.trim();await ADM.createMatch(p);UI.mf='open';location.hash='a-matches';toast('ম্যাচ তৈরি হয়েছে')}
        else{const id=e.target.dataset.id,m=A.matches.find(x=>x.id===id);if(m&&m.filled>0){p.mode=m.mode;p.fee=m.fee}await ADM.updateMatch(id,p);closeModal();toast('ম্যাচ আপডেট হয়েছে')}
        await load(true);renderView();
      }catch(x){er.textContent=msg(x)}
    });
  }
  if(f==='site'){
    const er=$('#st-err'),g=id=>$('#'+id).value.trim();
    if(g('st-name').length<2)return er.textContent='সাইটের নাম দিন।';
    await V.busy(btn,async()=>{
      try{
        await ADM.saveSettings({site_name:g('st-name'),tagline:g('st-tag'),logo_url:IMG.logo||'',announce_text:g('st-ann'),announce_link:g('st-annl'),whatsapp:g('st-wa'),telegram:g('st-tg'),facebook:g('st-fb'),youtube:g('st-yt'),phone:g('st-ph')});
        const o={};Object.keys(METHODS).forEach(k=>o[k]=g('p-'+k));await ADM.savePay(o);
        await load(true);renderView();toast('সব সেভ হয়েছে। সাইটে নতুন তথ্য দেখা যাবে।');
      }catch(x){er.textContent=msg(x)}
    });
  }
  if(f==='awards'){
    const v=[0,1,2].map(i=>$('#aw-'+i).value.trim()),n=$('#aw-n').value.trim();
    run(btn,()=>ADM.saveSettings({awards:v.some(Boolean)?JSON.stringify(v):'',awards_note:n}),'পুরস্কার সেভ হয়েছে');
  }
  if(f==='rules'){
    const t=$('#ru-t').value.trim();
    run(btn,()=>ADM.saveSettings({rules:t===DEF_RULES.trim()?'':t}),'নিয়মাবলী সেভ হয়েছে');
  }
  if(f==='credit'){
    const er=$('#cr-err'),u=e.target.dataset.u,a=+$('#cr-a').value;
    if(!(a>0))return er.textContent='পরিমাণ দিন।';
    await V.busy(btn,async()=>{try{await ADM.credit(u,a,$('#cr-n').value.trim());closeModal();await load(true);renderView();toast('বোনাস যোগ হয়েছে')}catch(x){er.textContent=msg(x)}});
  }
});
document.addEventListener('input',e=>{
  if(!window.__ADMIN__)return;
  if(e.target.id==='pq'){UI.q=e.target.value;const pos=e.target.selectionStart;renderView();const i=$('#pq');if(i){i.focus();i.setSelectionRange(pos,pos)}}
});
document.addEventListener('change',async e=>{
  if(!window.__ADMIN__)return;
  const el=e.target;
  if(el.id==='c-mode'){
    const md=MODE[el.value],fee=md.fees[0];
    $('#c-fee').value=fee;$('#c-prize').value=el.value==='bonus'?100:Math.round(fee*md.pf/5)*5;$('#c-kill').value=el.value==='bonus'?2:Math.round(fee*md.kf);return;
  }
  if(el.dataset&&el.dataset.upk&&el.files&&el.files[0]){
    const k=el.dataset.upk,file=el.files[0];
    const box=el.closest('.up'),pv=box&&box.querySelector('.up-pv');
    if(pv)pv.innerHTML='<span style="font-size:12px">আপলোড হচ্ছে…</span>';
    try{
      const c=await V.compress(file,{max:+el.dataset.max||1400,keepAlpha:!!el.dataset.alpha});
      const url=await ADM.uploadImage(c,el.dataset.folder);
      IMG[k]=url;
      if(el.dataset.mode){const mm={...(V.SITE.mode_images||{})};mm[el.dataset.mode]=url;await saveModes(mm);return}
      syncEd();refreshUp(k);toast('ছবি আপলোড হয়েছে'+(/^(hero|promo|logo)/.test(k)?'। এখন নিচের সেভ বাটন চাপুন।':''));
    }catch(x){toast(msg(x),'bad');syncEd();refreshUp(k)}
  }
});
window.addEventListener('hashchange',()=>{if(window.__ADMIN__&&A&&$('#abody')){closeModal();syncEd();renderView();window.scrollTo(0,0)}});
setInterval(async()=>{if(!window.__ADMIN__||!A||document.hidden||$('.modal'))return;const k=route();if(!['a-over','a-matches','a-dep','a-wd'].includes(k))return;if(await load(true)&&!document.activeElement.matches('input,select,textarea'))renderView()},20000);

window.startAdmin=async function(){
  window.__ADMIN__=true;
  try{V.parseSite(await V.API.site())}catch(e){}
  await render();
};
if(!window.__PREVIEW__)window.startAdmin();
})();
