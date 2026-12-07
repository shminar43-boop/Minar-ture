/* VAJRA ARENA — shared helpers, constants, icons, UI primitives */
(function(){
'use strict';
const V=window.V={};
V.MIN=60000;
V.$=(s,r=document)=>r.querySelector(s);
V.$$=(s,r=document)=>[...r.querySelectorAll(s)];
V.esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
V.BD='০১২৩৪৫৬৭৮৯';
V.bn=s=>String(s).replace(/\d/g,d=>V.BD[d]);
V.money=n=>'৳'+V.bn(Number(n||0).toLocaleString('en-IN'));
V.pad=n=>String(n).padStart(2,'0');
V.hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
V.sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- game constants (must match supabase.sql) ---------- */
V.MODE={
 solo:{id:'solo',name:'Solo Full Map',bn:'সোলো ফুল ম্যাপ',tag:'SOLO',team:1,cap:48,entry:'Solo',h:[265,320],fees:[20,30,50],pf:8,kf:.5},
 duo:{id:'duo',name:'Duo Full Map',bn:'ডুও ফুল ম্যাপ',tag:'DUO',team:2,cap:24,entry:'Duo',h:[200,255],fees:[40,60],pf:7,kf:.4},
 squad:{id:'squad',name:'Squad Full Map',bn:'স্কোয়াড ফুল ম্যাপ',tag:'SQUAD',team:4,cap:12,entry:'Squad',h:[150,195],fees:[80,120],pf:6.5,kf:.25},
 lone:{id:'lone',name:'Lone Wolf 1v1',bn:'লোন উলফ ১ ভি ১',tag:'1V1',team:1,cap:2,entry:'Solo',h:[18,350],fees:[10,20,50,100],pf:1.8,kf:0},
 lone2:{id:'lone2',name:'Lone Wolf 2v2',bn:'লোন উলফ ২ ভি ২',tag:'2V2',team:2,cap:2,entry:'Duo',h:[38,8],fees:[20,40,80],pf:3.6,kf:0},
 cs:{id:'cs',name:'Clash Squad 4v4',bn:'ক্ল্যাশ স্কোয়াড ৪ ভি ৪',tag:'4V4',team:4,cap:2,entry:'Squad',h:[350,300],fees:[40,80,150],pf:3.6,kf:0},
 zone:{id:'zone',name:'BR Zone Push',bn:'জোন পুশ সারভাইভাল',tag:'ZONE',team:1,cap:48,entry:'Solo',h:[95,160],fees:[10,20],pf:8,kf:.4},
 bonus:{id:'bonus',name:'Bonus Match',bn:'বোনাস ম্যাচ',tag:'BONUS',team:1,cap:48,entry:'Solo',h:[48,24],fees:[0],pf:0,kf:0},
};
V.MODES=Object.values(V.MODE);
V.MAPS=['Bermuda','Purgatory','Kalahari','Alpine','NeXTerra'];
V.NOTES=['কাস্টমে নিজের জায়গায় বসতে হবে • আইডি লেভেল ৫০+ বাধ্যতামূলক','নিয়ম না মানলে রিফান্ড বা উইনিং পাবেন না • ইমুলেটর অনুমোদিত নয়','রুম আইডি ম্যাচের ১০ মিনিট আগে দেখা যাবে • দেরিতে ঢুকলে কিক','শুধু মোবাইল প্লেয়ার • স্কোয়াড মেম্বারদের IGN সঠিক দিন'];
V.NAMES=['SHADOW_RIFAT','NafisX','Tanvir_FF','Sabbir_Sniper','Mahi_Queen','RoniBlaze','Jubayer77','HeadshotArif','MR_Sakib','TonmoyOP','Nayeem_Ace','Sumon_X'];
V.METHODS={bkash:'bKash',nagad:'Nagad',rocket:'Rocket'};
V.TIERS=[[0,'Rookie','#b0a595'],[3,'Fighter','#34d399'],[10,'Elite','#60a5fa'],[25,'Master','#f472b6'],[50,'Legend','#fbbf24']];
V.tierOf=w=>{let i=0;V.TIERS.forEach((t,k)=>{if(w>=t[0])i=k});return i};
V.prizeRows=m=>{
  if(m.cap<12)return[['১ম',m.prize]];
  const a=Math.round(m.prize*.55/5)*5,b=Math.round(m.prize*.25/5)*5;return[['১ম',a],['২য়',b],['৩য়',m.prize-a-b]];
};
V.status=m=>{
  if(m.cancelled)return'cancel';
  if(m.result)return'done';
  const t=Date.now();return t<m.start?'up':t<m.start+25*V.MIN?'live':'done';
};
V.when=ts=>{
  const d=new Date(ts),n=new Date(),tm=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  const dd=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);
  const day=dd===0?'আজ':dd===1?'আগামীকাল':dd===-1?'গতকাল':d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  return day+', '+tm;
};
V.parts=ms=>{const s=Math.max(0,Math.floor(ms/1000));return{h:Math.floor(s/3600),m:Math.floor(s%3600/60),s:s%60}};
V.dur=ms=>{const p=V.parts(ms);return(p.h?V.pad(p.h)+'h ':'')+V.pad(p.m)+'m '+V.pad(p.s)+'s'};
V.cdText=m=>{const s=V.status(m);return s==='up'?V.dur(m.start-Date.now()):s==='live'?'চলছে':s==='cancel'?'বাতিল':'শেষ'};

/* ---------- site settings (admin-editable) ---------- */
V.SITE_DEF={site_name:'Vajra Arena',tagline:'বাংলাদেশের Free Fire টুর্নামেন্ট প্ল্যাটফর্ম',announce_text:'',announce_link:'',logo_url:'',whatsapp:'',telegram:'',facebook:'',youtube:'',phone:'',hero:[],promos:[],mode_images:{},rules:'',awards:['','',''],awards_note:''};
V.SITE=JSON.parse(JSON.stringify(V.SITE_DEF));
const pj=(s,d)=>{if(s&&typeof s==='object')return s;try{const x=JSON.parse(s);return x==null?d:x}catch(e){return d}};
V.parseSite=map=>{
  const m=map||{},o=JSON.parse(JSON.stringify(V.SITE_DEF));
  ['site_name','tagline','announce_text','announce_link','logo_url','whatsapp','telegram','facebook','youtube','phone','rules'].forEach(k=>{if(typeof m[k]==='string'&&m[k].trim()!=='')o[k]=m[k].trim()});
  const h=pj(m.hero,[]);o.hero=Array.isArray(h)?h:[];
  const p=pj(m.promos,[]);o.promos=Array.isArray(p)?p:[];
  const mi=pj(m.mode_images,{});o.mode_images=mi&&typeof mi==='object'&&!Array.isArray(mi)?mi:{};
  const aw=pj(m.awards,[]);o.awards=[0,1,2].map(i=>String((Array.isArray(aw)&&aw[i])||'').trim());
  if(typeof m.awards_note==='string')o.awards_note=m.awards_note.trim();
  V.SITE=o;document.title=o.site_name;
  const fav=document.querySelector('link[rel=icon]');if(fav&&o.logo_url)fav.href=o.logo_url;
  return o;
};
V.href=l=>{l=String(l||'').trim();if(!l)return'#play';if(/^(https?:|tel:|mailto:)/i.test(l))return l;if(/^[a-z0-9.-]+\.[a-z]{2,}/i.test(l))return'https://'+l;return l.startsWith('#')?l:'#'+l};
V.ext=l=>/^(https?:|tel:|mailto:)/i.test(V.href(l));
V.contactLinks=()=>{
  const s=V.SITE,o=[];
  const dg=x=>String(x).replace(/[^\d+]/g,'');
  if(s.whatsapp)o.push({k:'whatsapp',t:'WhatsApp',c:'#25d366',u:/^https?:/i.test(s.whatsapp)?s.whatsapp:'https://wa.me/'+dg(s.whatsapp).replace(/^\+/,'').replace(/^0/,'880'),sub:'সরাসরি মেসেজ করুন'});
  if(s.telegram)o.push({k:'telegram',t:'Telegram',c:'#229ed9',u:/^https?:/i.test(s.telegram)?s.telegram:'https://t.me/'+s.telegram.replace(/^@/,''),sub:'কমিউনিটি ও সাপোর্ট'});
  if(s.facebook)o.push({k:'facebook',t:'Facebook',c:'#1877f2',u:V.href(s.facebook),sub:'পেজ ও আপডেট'});
  if(s.youtube)o.push({k:'youtube',t:'YouTube',c:'#ff0033',u:V.href(s.youtube),sub:'ম্যাচ ও হাইলাইটস'});
  if(s.phone)o.push({k:'phone',t:'ফোন',c:'#ff6a00',u:'tel:'+dg(s.phone),sub:s.phone});
  return o;
};
V.coverImg=(md,m)=>(m&&m.image)||V.SITE.mode_images[md.id]||'';

/* ---------- icons ---------- */
const IC={
home:'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
play:'M6 11h4M8 9v4M15 12h.01M18 10h.01M17.3 5H6.7a4 4 0 0 0-3.9 3.2L1.5 15a3 3 0 0 0 5.2 2.2L8 16h8l1.3 1.2A3 3 0 0 0 22.5 15l-1.3-6.8A4 4 0 0 0 17.3 5z',
list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
trophy:'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3',
user:'M20 21v-1a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v1M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
wallet:'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2zM16 14h.01',
plus:'M12 5v14M5 12h14',up:'M7 17L17 7M8 7h9v9',down:'M17 7L7 17M16 17H7V8',
clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
key:'M15 7a4 4 0 1 1-3.9 4.9L4 19v2h3v-2h2v-2h2l1.1-1.1A4 4 0 0 1 15 7zM16 9h.01',
chev:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',left:'M15 6l-6 6 6 6',back:'M15 18l-6-6 6-6',x:'M6 6l12 12M18 6L6 18',check:'M5 12l5 5 9-10',
shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',bolt:'M13 2L4 14h7l-1 8 9-12h-7z',
users:'M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM21 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
copy:'M9 9h10v10H9zM5 15V5h10',logout:'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
book:'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
chart:'M4 20V10M10 20V4M16 20v-8M22 20H2',sliders:'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
eye:'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
eyeoff:'M17.9 17.9A10.7 10.7 0 0 1 12 20C5 20 1 12 1 12a18 18 0 0 1 5.1-5.9M9.9 4.2A10 10 0 0 1 12 4c7 0 11 8 11 8a18 18 0 0 1-2.2 3.2M1 1l22 22',
lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16v-4M12 8h.01',
history:'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2',download:'M12 3v12M7 10l5 5 5-5M5 21h14',
crown:'M3 18h18M4 18L3 7l5 4 4-7 4 7 5-4-1 11',edit:'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
headset:'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19a4 4 0 0 1-4 3h-1',
trash:'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',refresh:'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
image:'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 16l-5-5-8 8',
upload:'M12 15V3M7 8l5-5 5 5M5 21h14',gift:'M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7a3 3 0 1 1 3-3c0 2-3 3-3 3zM12 7a3 3 0 1 0-3-3c0 2 3 3 3 3z',
megaphone:'M3 11v2a1 1 0 0 0 1 1h3l8 4V6L7 10H4a1 1 0 0 0-1 1zM19 8a5 5 0 0 1 0 8',
message:'M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6A8 8 0 1 1 21 12z',
send:'M22 2L11 13M22 2l-7 20-4-9-9-4z',
phone:'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
whatsapp:'M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3zM9 9c0 3 3 6 6 6l1-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z',
telegram:'M21 4L3 11l6 2 2 6 3-4 5 4zM9 13l8-6',
facebook:'M15 3h-2a4 4 0 0 0-4 4v3H6v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z',
youtube:'M2.5 8a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3zM10 9v6l5-3z',
star:'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z',
cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
help:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 17h.01',
};
V.ic=(n,s=20)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]||''}"/></svg>`;
let lg=0;
V.LOGO=(s=22)=>{const i='lg'+(++lg);return`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2L4.5 14h6.5l-1.5 8 9.5-12.5h-6.5z" fill="#fff"/></svg>`};
V.logoMark=(s=38)=>{const u=V.SITE.logo_url;return u?`<span class="lgm plain" style="width:${s}px;height:${s}px"><img src="${V.esc(u)}" alt="" width="${s}" height="${s}" style="object-fit:contain"></span>`:`<span class="lgm" style="width:${s}px;height:${s}px">${V.LOGO(Math.round(s*.58))}</span>`};
V.BOLT=(s=40)=>`<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#f472b6"/></linearGradient></defs><path d="M38 2L10 36h17l-5 26 32-38H36z" fill="url(#bg1)"/></svg>`;
V.av=(name,s=40)=>`<span class="avatar" style="--s:${s}px;--a:${V.hue(name)}">${V.esc(String(name||'?').slice(0,2))}</span>`;

const GL={
solo:'<circle cx="24" cy="24" r="11"/><path d="M24 4v9M24 35v9M4 24h9M35 24h9"/><circle cx="24" cy="24" r="2"/>',
duo:'<circle cx="17" cy="24" r="9"/><circle cx="31" cy="24" r="9"/>',
squad:'<circle cx="15" cy="15" r="7"/><circle cx="33" cy="15" r="7"/><circle cx="15" cy="33" r="7"/><circle cx="33" cy="33" r="7"/>',
lone:'<path d="M8 8l18 18M40 8L22 26M10 40l8-8M38 40l-8-8M8 8h7M8 8v7M40 8h-7M40 8v7"/>',
lone2:'<path d="M6 10l14 14M42 10L28 24"/><circle cx="14" cy="36" r="5"/><circle cx="34" cy="36" r="5"/>',
cs:'<path d="M24 4l16 6v12c0 10-7 18-16 22C15 40 8 32 8 22V10z"/><path d="M17 24l5 5 9-10"/>',
zone:'<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="5"/><path d="M24 24L40 8"/>',
bonus:'<path d="M24 4l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 19l14-2z"/>',
};
/* cover: uploaded image if available, otherwise generated art */
V.cover=(md,img,cls='')=>`<div class="cv ${img?'has':''} ${cls}" style="--h1:${md.h[0]};--h2:${md.h[1]}">${img?`<img class="ci" src="${V.esc(img)}" alt="" loading="lazy">`:''}<svg class="gp" viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GL[md.id]||''}</svg><b class="tg">${md.tag}</b></div>`;
V.art=(md,cls='')=>V.cover(md,V.coverImg(md),cls);
V.emblem=(tier,s=64)=>{
  const c=V.TIERS[tier][2];
  const chev=Array.from({length:tier+1},(_,i)=>`<path d="M22 ${42-i*5.5}l10-6 10 6" stroke="${c}" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return`<svg class="emblem" style="--c:${c}" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4l24 8v18c0 14-10 24-24 30C18 54 8 44 8 30V12z" fill="#0a0c20" stroke="${c}" stroke-width="2.5"/><path d="M32 10l18 6v14c0 10-7 18-18 23-11-5-18-13-18-23V16z" fill="${c}" opacity=".16"/>${chev}</svg>`;
};

/* ---------- UI primitives ---------- */
V.toast=(msg,type='good')=>{
  let box=V.$('#toasts');if(!box){box=document.createElement('div');box.id='toasts';box.setAttribute('aria-live','polite');document.body.appendChild(box)}
  const el=document.createElement('div');el.className='toast '+type;el.innerHTML=V.ic(type==='good'?'check':'info',18)+'<span>'+V.esc(msg)+'</span>';
  box.appendChild(el);setTimeout(()=>el.remove(),3600);
};
V.modal=(html,wide)=>{
  V.closeModal();
  const el=document.createElement('div');el.className='modal';el.innerHTML=`<div class="sheet${wide?' wide':''}" role="dialog" aria-modal="true">${html}</div>`;
  el.addEventListener('mousedown',e=>{if(e.target===el)V.closeModal()});
  document.body.appendChild(el);document.body.classList.add('lock');
  return el.firstElementChild;
};
V.closeModal=()=>{V.$$('.modal').forEach(m=>m.remove());document.body.classList.remove('lock')};
document.addEventListener('keydown',e=>{if(e.key==='Escape')V.closeModal()});
V.sheetHead=(t,sub)=>`<div class="sheet-h"><div><h3>${t}</h3>${sub?`<div class="muted" style="font-size:13px">${sub}</div>`:''}</div><button class="x" data-act="close" aria-label="বন্ধ করুন">${V.ic('x',18)}</button></div>`;
V.copyText=t=>{
  const done=()=>V.toast('কপি হয়েছে');
  const fb=()=>{const i=document.createElement('input');i.value=t;document.body.appendChild(i);i.select();try{document.execCommand('copy');done()}catch(e){V.toast('কপি করা যায়নি','bad')}i.remove()};
  try{navigator.clipboard.writeText(t).then(done,fb)}catch(e){fb()}
};
V.reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
V.countUp=()=>{
  V.$$('[data-count]').forEach(el=>{
    const to=+el.dataset.count,pre=el.dataset.pre||'',bn=el.dataset.bn==='1',f=n=>pre+(bn?V.bn(n.toLocaleString('en-IN')):n.toLocaleString('en-IN'));
    if(V.reduce()||!to){el.textContent=f(to);return}
    const t0=performance.now();
    (function s(t){const p=Math.min(1,(t-t0)/900),e=1-Math.pow(1-p,3);el.textContent=f(Math.round(to*e));if(p<1)requestAnimationFrame(s)})(t0);
  });
};
V.busy=async(btn,fn)=>{
  if(btn)btn.classList.add('busy');
  try{return await fn()}finally{if(btn)btn.classList.remove('busy')}
};

/* ---------- image helpers: compress in the browser before upload ---------- */
V.loadImg=file=>new Promise((res,rej)=>{
  const u=URL.createObjectURL(file),i=new Image();
  i.onload=()=>{URL.revokeObjectURL(u);res(i)};i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('ছবিটি পড়া যায়নি। PNG, JPG বা WebP ছবি দিন।'))};i.src=u;
});
/* returns {blob, ext, type}. keepAlpha → PNG (logo), otherwise JPEG */
V.compress=async(file,o={})=>{
  if(!file)throw new Error('কোনো ছবি বাছা হয়নি');
  if(!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type))throw new Error('শুধু PNG, JPG, WebP বা GIF ছবি দেওয়া যাবে');
  const max=o.max||1400,img=await V.loadImg(file);
  const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.max(1,Math.round(img.naturalWidth*k)),h=Math.max(1,Math.round(img.naturalHeight*k));
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const png=!!o.keepAlpha&&/png|webp|gif/i.test(file.type);
  if(!png){x.fillStyle='#14100d';x.fillRect(0,0,w,h)}
  x.drawImage(img,0,0,w,h);
  const type=png?'image/png':'image/jpeg';
  const blob=await new Promise(r=>c.toBlob(r,type,o.quality||.86));
  if(!blob)throw new Error('ছবি প্রসেস করা যায়নি');
  if(blob.size>5*1024*1024)throw new Error('ছবি অনেক বড়। ছোট ছবি দিন।');
  return{blob,ext:png?'png':'jpg',type};
};
V.toDataURL=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(new Error('ছবি পড়া যায়নি'));r.readAsDataURL(blob)});
})();

/* শেয়ার: ফোনে শেয়ার মেনু, না থাকলে WhatsApp লিংক */
V.share=async(title,text)=>{
  const url=location.href.split('#')[0];
  try{if(navigator.share){await navigator.share({title,text,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  window.open('https://wa.me/?text='+encodeURIComponent(text+' '+url),'_blank','noopener');
};
