/* VAJRA ARENA — data layer.
   LIVE mode  : config.js-এ Supabase URL + key থাকলে আসল ডেটাবেস ব্যবহার করে।
   DEMO mode  : config.js খালি থাকলে ব্রাউজারে (localStorage) নকল ডেটা দিয়ে চলে — ডিজাইন দেখার জন্য।
   UI কোড (app.js / admin.js) দুই মোডেই একই API ডাকে। */
(function(){
'use strict';
const {MODE,MODES,MAPS,NOTES,NAMES,MIN}=V;
const CFG=window.VAJRA_CONFIG||{};
const LIVE=!!(CFG.url&&CFG.anonKey&&window.supabase&&!/YOUR_|xxxx/i.test(CFG.url+CFG.anonKey));
V.LIVE=LIVE;
const fail=m=>{throw new Error(m)};

/* ======================================================================
   DEMO ADAPTER
   ====================================================================== */
function demo(){
  const KEY='vajra-demo-v4';
  let D=null;
  const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
  const wr=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
  const nid=p=>p+(++D.seq);
  const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  function mk(modeId,start,r,id,done){
    const md=MODE[modeId],fee=md.fees[Math.floor(r()*md.fees.length)];
    const prize=modeId==='bonus'?100:Math.round(fee*md.pf/5)*5,perKill=modeId==='bonus'?2:Math.round(fee*md.kf);
    const cap=md.cap,filled=done?cap:Math.max(0,Math.min(cap-1,Math.floor(r()*cap*.8)));
    const m={id,mode:modeId,map:MAPS[Math.floor(r()*MAPS.length)],version:'MOBILE',fee,prize,perKill,cap,filled,start,status:done?'done':'open',
      note:NOTES[Math.floor(r()*NOTES.length)],image:'',room:{id:String(100000000+Math.floor(r()*899999999)),pass:String(1000+Math.floor(r()*8999))},result:null};
    if(done)m.result={winner:NAMES[Math.floor(r()*NAMES.length)],kills:3+Math.floor(r()*12),payout:prize};
    return m;
  }
  function seedUp(now,seq){
    const r=rng(now%100000+seq),plan=['solo','duo','squad','lone','lone2','cs','zone','bonus','solo','solo','duo','lone','cs','lone2','zone','squad'];
    return plan.map((k,i)=>mk(k,now+(6+i*17+Math.floor(r()*8))*MIN,r,'m'+(seq+i+1)));
  }
  function fresh(){
    const now=Date.now(),r=rng(77);
    const d={session:false,me:null,joined:{},tx:[],deposits:[],withdraws:[],seq:100,pay:{bkash:'01XXXXXXXXX',nagad:'01XXXXXXXXX',rocket:'01XXXXXXXXX'},site:{},
      players:NAMES.map((n,i)=>({username:n.toLowerCase(),ign:n,dep:Math.floor(r()*300),win:Math.floor(r()*500),wins:40-i*3+Math.floor(r()*4),kills:0,earned:0,played:60-i*3,banned:false}))};
    d.players.forEach(p=>{p.kills=p.wins*6+Math.floor(r()*40);p.earned=p.wins*210+Math.floor(r()*500)});
    d.matches=seedUp(now,100);d.seq+=40;
    ['solo','duo','squad','lone','cs','zone'].forEach((k,i)=>d.matches.push(mk(k,now-(2+i*3)*60*MIN,r,'h'+i,true)));
    d.deposits.push({id:'d1',user:'rahim_77',method:'bkash',amount:200,from:'01712345678',trx:'9K4L2M8Q1P',status:'pending',at:now-6*MIN});
    d.withdraws.push({id:'w1',user:'sabbir_x',method:'nagad',amount:150,to:'01822334455',status:'pending',at:now-12*MIN});
    return d;
  }
  function boot(){
    D=rd()||fresh();
    if(D.matches.filter(m=>V.status(m)==='up').length<5){D.matches.push(...seedUp(Date.now(),D.seq));D.seq+=40}
    wr();
  }
  boot();
  const addTx=(t,a,n)=>D.tx.unshift({id:nid('t'),type:t,amt:a,note:n,at:Date.now()});
  const needMe=()=>{if(!D.me)fail('আগে লগইন করুন')};
  const view=m=>{
    const j=D.joined[m.id],show=j&&(Date.now()>=m.start-10*MIN);
    return{...m,cancelled:m.status==='cancelled',room:show?m.room:null};
  };
  const full=m=>({...m,cancelled:m.status==='cancelled'});
  const reg=(rx,m)=>rx.test(m);

  const API={
    mode:'demo',
    async init(){boot();return !!D.session},
    async site(){return {...(D.site||{})}},
    async signUp({username,email,phone,password}){
      if(!/^[A-Za-z0-9_.]{3,20}$/.test(username))fail('ইউজারনেমে শুধু ইংরেজি অক্ষর, সংখ্যা, _ ও . চলবে (৩–২০ অক্ষর)');
      D=fresh();D.me={id:'u1',username,email,phone,password,ign:username,uid:'',isAdmin:true,dep:0,win:0,played:0,wins:0,kills:0,earned:0};D.session=true;wr();
    },
    async signIn(u,p){
      if(D.me&&D.me.username.toLowerCase()===u.toLowerCase()&&D.me.password===p){D.session=true;wr();return}
      fail(D.me?'ইউজারনেম বা পাসওয়ার্ড ভুল':'এই ডিভাইসে কোনো অ্যাকাউন্ট নেই। আগে সাইন আপ করুন');
    },
    async demoLogin(){
      D=fresh();D.me={id:'u1',username:'demo_player',email:'demo@vajra.gg',phone:'01700000000',password:'demo123',ign:'DemoPlayer',uid:'123456789',isAdmin:true,dep:500,win:0,played:0,wins:0,kills:0,earned:0};
      D.session=true;addTx('deposit',500,'ডেমো স্টার্টার ব্যালেন্স');wr();
    },
    async signOut(){D.session=false;wr()},
    async load(){
      needMe();const me=D.me;
      const board=D.players.map(p=>({name:p.ign,wins:p.wins,kills:p.kills,earn:p.earned}));
      board.push({name:me.ign,wins:me.wins,kills:me.kills,earn:me.earned,me:true});board.sort((a,b)=>b.wins-a.wins||b.earn-a.earn);board.length=Math.min(board.length,10);
      const week=D.players.slice(0,8).map((p,i)=>({user:p.username,name:p.ign,wins:Math.max(1,9-i-(i>4?1:0)),kills:(9-i)*5,earn:(9-i)*210})).sort((a,b)=>b.wins-a.wins||b.earn-a.earn).slice(0,10);
      return{
        user:{id:me.id,username:me.username,ign:me.ign,uid:me.uid,phone:me.phone,email:me.email,isAdmin:me.isAdmin},
        wallet:{dep:me.dep,win:me.win},stats:{played:me.played,wins:me.wins,kills:me.kills,earned:me.earned},
        matches:D.matches.filter(m=>m.status!=='cancelled').map(view),joined:D.joined,tx:D.tx.slice(0,50),
        deposits:D.deposits.filter(d=>d.user===me.username),withdraws:D.withdraws.filter(d=>d.user===me.username),pay:D.pay,site:{...(D.site||{})},board,week
      };
    },
    async join(id,names){
      needMe();const m=D.matches.find(x=>x.id===id),me=D.me,md=m&&MODE[m.mode];
      if(!m||m.status!=='open')fail('ম্যাচটি পাওয়া যায়নি');
      if(Date.now()>=m.start)fail('ম্যাচ শুরু হয়ে গেছে');
      if(m.filled>=m.cap)fail('স্লট শেষ হয়ে গেছে');
      if(D.joined[id])fail('আপনি এই ম্যাচে আগেই জয়েন করেছেন');
      if(names.length!==md.team||names.some(n=>n.trim().length<2))fail('সব প্লেয়ারের IGN দিন');
      if(new Set(names.map(n=>n.trim().toLowerCase())).size!==names.length)fail('একই IGN দুইবার দেওয়া যাবে না');
      if(me.dep+me.win<m.fee)fail('ব্যালেন্স যথেষ্ট নয়');
      const fd=Math.min(me.dep,m.fee);me.dep-=fd;me.win-=m.fee-fd;me.played++;me.ign=names[0].trim();
      D.joined[id]={names:names.map(n=>n.trim()),paid:m.fee};m.filled++;
      if(m.fee)addTx('join',m.fee,md.name+' · '+m.map);wr();
    },
    async deposit({method,amount,from,trx}){
      needMe();
      if(!(amount>=20))fail('কমপক্ষে ৳২০ দিন');
      if(!/^01[3-9]\d{8}$/.test(from))fail('সঠিক মোবাইল নম্বর দিন');
      if(trx.trim().length<6)fail('সঠিক TrxID দিন');
      if(D.deposits.some(d=>d.trx.toLowerCase()===trx.trim().toLowerCase()))fail('এই TrxID আগেই জমা দেওয়া হয়েছে');
      D.deposits.push({id:nid('d'),user:D.me.username,method,amount,from,trx:trx.trim().toUpperCase(),status:'pending',at:Date.now()});wr();
    },
    async withdraw({method,amount,to}){
      needMe();
      if(!(amount>=50))fail('মিনিমাম উইথড্র ৳৫০');
      if(!/^01[3-9]\d{8}$/.test(to))fail('সঠিক মোবাইল নম্বর দিন');
      if(amount>D.me.win)fail('উইনিং ব্যালেন্স যথেষ্ট নয়');
      D.me.win-=amount;addTx('withdraw',amount,method);D.withdraws.push({id:nid('w'),user:D.me.username,method,amount,to,status:'pending',at:Date.now()});wr();
    },
    async updateProfile({ign,uid}){
      needMe();if(ign.trim().length<2)fail('IGN দিন');
      if(uid&&!/^\d{9,12}$/.test(uid))fail('UID ৯–১২ ডিজিটের হতে হবে');
      D.me.ign=ign.trim();D.me.uid=uid;wr();
    },
  };

  const ADM={
    mode:'demo',
    async check(){return D.session?{ok:true,username:D.me.username}:null},
    async signIn(u,p){return API.signIn(u,p)},
    async demoLogin(){return API.demoLogin()},
    async signOut(){return API.signOut()},
    async load(){
      const me=D.me,pl=[{username:me.username,ign:me.ign,phone:me.phone,dep:me.dep,win:me.win,played:me.played,wins:me.wins,banned:false,at:Date.now()},
        ...D.players.map(p=>({username:p.username,ign:p.ign,phone:'01XXXXXXXXX',dep:p.dep,win:p.win,played:p.played,wins:p.wins,banned:p.banned,at:Date.now()-864e5}))];
      const week=D.players.slice(0,8).map((p,i)=>({user:p.username,name:p.ign,wins:Math.max(1,9-i-(i>4?1:0)),kills:(9-i)*5,earn:(9-i)*210})).sort((a,b)=>b.wins-a.wins||b.earn-a.earn);
      const fk=m=>{const md=MODE[m.mode],out=[];for(let i=0;i<Math.min(m.filled,6);i++){const p=D.players[i%D.players.length];out.push({user:p.username,names:Array.from({length:md.team},(_,k)=>k?p.ign+'_'+k:p.ign)})}return out};
      return{week,matches:D.matches.map(m=>({...full(m),regs:fk(m)})).sort((a,b)=>b.start-a.start),deposits:D.deposits.slice().sort((a,b)=>b.at-a.at),withdraws:D.withdraws.slice().sort((a,b)=>b.at-a.at),players:pl,pay:D.pay,site:{...(D.site||{})}};
    },
    async createMatch(x){
      const md=MODE[x.mode];
      D.matches.push({id:nid('m'),mode:x.mode,map:x.map,version:'MOBILE',fee:x.fee,prize:x.prize,perKill:x.perKill,cap:md.cap,filled:0,start:x.start,status:'open',note:x.note||NOTES[0],title:x.title||'',image:x.image||'',room:{id:x.roomId||'',pass:x.roomPass||''},result:null});wr();
    },
    async updateMatch(id,x){
      const m=D.matches.find(v=>v.id===id);if(!m)fail('ম্যাচ পাওয়া যায়নি');
      if(m.status!=='open')fail('শেষ হওয়া ম্যাচ এডিট করা যাবে না');
      const locked=m.filled>0;
      if(locked&&(x.fee!==m.fee||x.mode!==m.mode))fail('জয়েন হয়ে যাওয়া ম্যাচের ফি বা মোড বদলানো যাবে না');
      Object.assign(m,{map:x.map,prize:x.prize,perKill:x.perKill,start:x.start,note:x.note||'',title:x.title||'',image:x.image||''});
      if(!locked){m.fee=x.fee;m.mode=x.mode;m.cap=MODE[x.mode].cap}
      wr();
    },
    async deleteMatch(id){
      const m=D.matches.find(v=>v.id===id);if(!m)return;
      if(m.filled>0&&m.status==='open')fail('এই ম্যাচে প্লেয়ার জয়েন করেছে। আগে বাতিল ও রিফান্ড করুন');
      D.matches=D.matches.filter(v=>v.id!==id);wr();
    },
    async uploadImage(c){return V.toDataURL(c.blob)},
    async saveSettings(o){D.site={...(D.site||{}),...o};wr()},
    async setRoom(id,rid,pass){D.matches.find(m=>m.id===id).room={id:rid,pass};wr()},
    async publish(id,winner,kills,map){
      if(map&&!kills)kills=map[winner]||0;
      const m=D.matches.find(x=>x.id===id);if(!m||m.status!=='open')fail('এই ম্যাচের রেজাল্ট দেওয়া যাবে না');
      if(winner.trim().length<2)fail('বিজয়ীর IGN দিন');
      const pay=m.prize+kills*m.perKill,j=D.joined[id];
      m.status='done';m.result={winner:winner.trim(),kills,payout:0};
      if(j&&j.names.some(n=>n.toLowerCase()===winner.trim().toLowerCase())){
        D.me.win+=pay;D.me.wins++;D.me.kills+=kills;D.me.earned+=pay;m.result.payout=pay;addTx('win',pay,MODE[m.mode].name+' · '+m.map);wr();return 'পেইড';
      }
      wr();return 'বিজয়ীকে রেজিস্ট্রেশনে পাওয়া যায়নি, টাকা দেওয়া হয়নি';
    },
    async cancelMatch(id){
      const m=D.matches.find(x=>x.id===id);if(!m||m.status!=='open')fail('এই ম্যাচ বাতিল করা যাবে না');
      if(D.joined[id]&&D.joined[id].paid>0){D.me.dep+=D.joined[id].paid;D.me.played=Math.max(0,D.me.played-1);addTx('refund',D.joined[id].paid,'ম্যাচ বাতিল')}
      m.status='cancelled';wr();
    },
    async reviewDeposit(id,ok){
      const d=D.deposits.find(x=>x.id===id);if(!d||d.status!=='pending')fail('রিকোয়েস্টটি পেন্ডিং নেই');
      d.status=ok?'approved':'rejected';
      if(ok&&d.user===D.me.username){D.me.dep+=d.amount;addTx('deposit',d.amount,d.method)}wr();
    },
    async reviewWithdraw(id,paid){
      const d=D.withdraws.find(x=>x.id===id);if(!d||d.status!=='pending')fail('রিকোয়েস্টটি পেন্ডিং নেই');
      d.status=paid?'paid':'rejected';
      if(!paid&&d.user===D.me.username){D.me.win+=d.amount;addTx('refund',d.amount,'উইথড্র রিজেক্ট')}wr();
    },
    async credit(username,amount,note){
      if(!(amount>0))fail('পরিমাণ দিন');
      if(username.toLowerCase()===D.me.username.toLowerCase()){D.me.win+=amount;D.me.earned+=amount;addTx('win',amount,note||'অ্যাডমিন বোনাস');wr();return}
      const p=D.players.find(x=>x.username===username.toLowerCase());if(!p)fail('এই ইউজারনেম পাওয়া যায়নি');p.win+=amount;p.earned+=amount;wr();
    },
    async setBan(username,ban){const p=D.players.find(x=>x.username===username.toLowerCase());if(p){p.banned=ban;wr()}},
    async savePay(o){D.pay={...D.pay,...o};wr()},
  };
  return{API,ADM};
}

/* ======================================================================
   LIVE ADAPTER (Supabase)
   ====================================================================== */
function live(){
  const sb=window.supabase.createClient(CFG.url,CFG.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  const DOMAIN='@players.vajra-arena.gg';      // ইউজারনেমকে ইমেইলের মতো করে Supabase-এ রাখা হয়
  const emailOf=u=>u.trim().toLowerCase()+DOMAIN;
  const bn=m=>{
    m=String(m||'');
    if(/Invalid login credentials/i.test(m))return'ইউজারনেম বা পাসওয়ার্ড ভুল';
    if(/already registered|already been registered/i.test(m))return'এই ইউজারনেম আগে থেকেই আছে';
    if(/Password should be at least/i.test(m))return'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে';
    if(/rate limit|too many/i.test(m))return'অনেকবার চেষ্টা হয়েছে, কিছুক্ষণ পর আবার চেষ্টা করুন';
    if(/Failed to fetch|NetworkError|network/i.test(m))return'ইন্টারনেট সংযোগ চেক করুন';
    if(/JWT|expired/i.test(m))return'সেশন শেষ হয়েছে, আবার লগইন করুন';
    return m||'কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন';
  };
  const ok=r=>{if(r.error)throw new Error(bn(r.error.message));return r.data};
  const one=x=>Array.isArray(x)?x[0]:x;
  const mapMatch=(r,rooms)=>{
    const res=one(r.match_results),rm=rooms&&rooms[r.id];
    return{id:r.id,mode:r.mode,map:r.map,version:r.version,fee:+r.fee,prize:+r.prize,perKill:+r.per_kill,cap:r.cap,filled:r.filled,start:Date.parse(r.start_at),note:r.note||'',title:r.title||'',image:r.image_url||'',
      status:r.status,cancelled:r.status==='cancelled',room:rm?{id:rm.room_id||'',pass:rm.room_pass||''}:null,
      result:res?{winner:res.winner,kills:res.kills,payout:+res.payout}:null};
  };
  const roomsMap=rows=>Object.fromEntries((rows||[]).map(x=>[x.match_id,x]));
  const setMap=rows=>Object.fromEntries((rows||[]).map(s=>[s.key,s.value]));
  const payMap=rows=>({bkash:(rows.find(s=>s.key==='pay_bkash')||{}).value||'',nagad:(rows.find(s=>s.key==='pay_nagad')||{}).value||'',rocket:(rows.find(s=>s.key==='pay_rocket')||{}).value||''});
  const uidNow=async()=>{const{data}=await sb.auth.getSession();const u=data.session&&data.session.user;if(!u)throw new Error('সেশন শেষ হয়েছে, আবার লগইন করুন');return u.id};

  const API={
    mode:'live',
    async init(){const{data}=await sb.auth.getSession();return !!data.session},
    async site(){const r=await sb.from('settings').select('*');if(r.error)return {};return setMap(r.data)},
    async signUp({username,email,phone,password}){
      if(!/^[A-Za-z0-9_.]{3,20}$/.test(username))fail('ইউজারনেমে শুধু ইংরেজি অক্ষর, সংখ্যা, _ ও . চলবে (৩–২০ অক্ষর)');
      const t=ok(await sb.rpc('username_taken',{p:username}));if(t)fail('এই ইউজারনেম আগে থেকেই আছে');
      const r=await sb.auth.signUp({email:emailOf(username),password,options:{data:{username,email,phone}}});
      if(r.error)throw new Error(bn(r.error.message));
      if(!r.data.session)fail('সাইন আপ হয়েছে কিন্তু Supabase-এ "Confirm email" চালু আছে। গাইডের ধাপ ৪ দেখে সেটা বন্ধ করুন।');
    },
    async signIn(u,p){const r=await sb.auth.signInWithPassword({email:emailOf(u),password:p});if(r.error)throw new Error(bn(r.error.message))},
    async demoLogin(){fail('ডেমো মোড বন্ধ আছে')},
    async signOut(){await sb.auth.signOut()},
    async load(){
      const uid=await uidNow(),since=new Date(Date.now()-24*36e5).toISOString();
      const [pr,mt,old,rm,rg,tx,dp,wd,st,lb,wk]=await Promise.all([
        sb.from('profiles').select('*').eq('id',uid).single(),
        sb.from('matches').select('*, match_results(*)').neq('status','cancelled').gte('start_at',since).order('start_at'),
        sb.from('matches').select('*, match_results!inner(*)').order('start_at',{ascending:false}).limit(30),
        sb.from('match_rooms').select('*'),
        sb.from('registrations').select('*').eq('user_id',uid),
        sb.from('transactions').select('*').eq('user_id',uid).order('created_at',{ascending:false}).limit(50),
        sb.from('deposits').select('*').eq('user_id',uid).order('created_at',{ascending:false}).limit(20),
        sb.from('withdrawals').select('*').eq('user_id',uid).order('created_at',{ascending:false}).limit(20),
        sb.from('settings').select('*'),
        sb.from('leaderboard').select('*').limit(10),
        sb.from('weekly_leaders').select('*').limit(10),
      ]);
      const p=ok(pr),rooms=roomsMap(ok(rm)),seen=new Set(),matches=[];
      [...ok(mt),...ok(old)].forEach(r=>{if(!seen.has(r.id)){seen.add(r.id);matches.push(mapMatch(r,rooms))}});
      matches.sort((a,b)=>a.start-b.start);
      const joined={};ok(rg).forEach(r=>joined[r.match_id]={names:r.names,paid:+r.paid});
      const board=ok(lb).map(x=>({name:x.ign||x.username,wins:x.wins,kills:x.kills,earn:+x.earned,me:x.username.toLowerCase()===p.username.toLowerCase()}));
      const week=(wk&&wk.data?wk.data:[]).map(x=>({user:x.username,name:x.ign||x.username,wins:+x.wins,kills:+x.kills,earn:+x.earned}));
      return{
        user:{id:p.id,username:p.username,ign:p.ign,uid:p.uid||'',phone:p.phone,email:p.email,isAdmin:p.is_admin},
        wallet:{dep:+p.dep_balance,win:+p.win_balance},stats:{played:p.played,wins:p.wins,kills:p.kills,earned:+p.earned},
        matches,joined,
        tx:ok(tx).map(t=>({id:t.id,type:t.type,amt:+t.amount,note:t.note,at:Date.parse(t.created_at)})),
        deposits:ok(dp).map(d=>({id:d.id,method:d.method,amount:+d.amount,status:d.status,at:Date.parse(d.created_at)})),
        withdraws:ok(wd).map(d=>({id:d.id,method:d.method,amount:+d.amount,status:d.status,at:Date.parse(d.created_at)})),
        pay:payMap(ok(st)),site:setMap(ok(st)),board,week,
      };
    },
    async join(id,names){ok(await sb.rpc('join_match',{p_match:id,p_names:names}))},
    async deposit({method,amount,from,trx}){ok(await sb.rpc('request_deposit',{p_method:method,p_amount:amount,p_from:from,p_trx:trx}))},
    async withdraw({method,amount,to}){ok(await sb.rpc('request_withdraw',{p_method:method,p_amount:amount,p_to:to}))},
    async updateProfile({ign,uid}){
      if(ign.trim().length<2)fail('IGN দিন');if(uid&&!/^\d{9,12}$/.test(uid))fail('UID ৯–১২ ডিজিটের হতে হবে');
      const id=await uidNow();ok(await sb.from('profiles').update({ign:ign.trim(),uid:uid||null}).eq('id',id));
    },
  };

  const ADM={
    mode:'live',
    async check(){
      const{data}=await sb.auth.getSession();if(!data.session)return null;
      const r=await sb.from('profiles').select('username,is_admin').eq('id',data.session.user.id).single();
      if(r.error)return null;return{ok:!!r.data.is_admin,username:r.data.username};
    },
    async signIn(u,p){return API.signIn(u,p)},
    async demoLogin(){fail('ডেমো মোড বন্ধ আছে')},
    async signOut(){await sb.auth.signOut()},
    async load(){
      const [mt,rm,dp,wd,pl,st,wk,rg]=await Promise.all([
        sb.from('matches').select('*, match_results(*)').order('start_at',{ascending:false}).limit(60),
        sb.from('match_rooms').select('*'),
        sb.from('deposits').select('*, profiles(username)').order('created_at',{ascending:false}).limit(100),
        sb.from('withdrawals').select('*, profiles(username)').order('created_at',{ascending:false}).limit(100),
        sb.from('profiles').select('*').order('created_at',{ascending:false}).limit(300),
        sb.from('settings').select('*'),
        sb.from('weekly_leaders').select('*').limit(10),
        sb.from('registrations').select('match_id,names,profiles(username)').limit(2000),
      ]);
      const rooms=roomsMap(ok(rm)),regs={};
      ((rg&&rg.data)||[]).forEach(x=>{(regs[x.match_id]=regs[x.match_id]||[]).push({user:(one(x.profiles)||{}).username||'',names:x.names||[]})});
      return{
        matches:ok(mt).map(r=>({...mapMatch(r,rooms),regs:regs[r.id]||[]})),
        deposits:ok(dp).map(d=>({id:d.id,user:(one(d.profiles)||{}).username,method:d.method,amount:+d.amount,from:d.from_number,trx:d.trx_id,status:d.status,at:Date.parse(d.created_at)})),
        withdraws:ok(wd).map(d=>({id:d.id,user:(one(d.profiles)||{}).username,method:d.method,amount:+d.amount,to:d.to_number,status:d.status,at:Date.parse(d.created_at)})),
        week:(wk&&wk.data?wk.data:[]).map(x=>({user:x.username,name:x.ign||x.username,wins:+x.wins,kills:+x.kills,earn:+x.earned})),
        players:ok(pl).map(p=>({username:p.username,ign:p.ign,phone:p.phone,dep:+p.dep_balance,win:+p.win_balance,played:p.played,wins:p.wins,banned:p.banned,at:Date.parse(p.created_at)})),
        pay:payMap(ok(st)),site:setMap(ok(st)),
      };
    },
    async createMatch(x){
      const md=MODE[x.mode];
      const r=ok(await sb.from('matches').insert({mode:x.mode,map:x.map,fee:x.fee,prize:x.prize,per_kill:x.perKill,cap:md.cap,start_at:new Date(x.start).toISOString(),note:x.note||null,title:x.title||null,image_url:x.image||null}).select('id').single());
      if(x.roomId||x.roomPass)ok(await sb.from('match_rooms').upsert({match_id:r.id,room_id:x.roomId||'',room_pass:x.roomPass||''}));
    },
    async updateMatch(id,x){
      const md=MODE[x.mode];
      ok(await sb.from('matches').update({mode:x.mode,map:x.map,fee:x.fee,prize:x.prize,per_kill:x.perKill,cap:md.cap,start_at:new Date(x.start).toISOString(),note:x.note||null,title:x.title||null,image_url:x.image||null}).eq('id',id));
    },
    async deleteMatch(id){ok(await sb.from('matches').delete().eq('id',id))},
    async uploadImage(c,folder){
      const path=(folder||'misc')+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+c.ext;
      const r=await sb.storage.from('media').upload(path,c.blob,{contentType:c.type,cacheControl:'31536000',upsert:false});
      if(r.error){const m=String(r.error.message||'');throw new Error(/bucket not found/i.test(m)?'ছবি রাখার জায়গা (media) তৈরি হয়নি। vajra-update.sql চালান।':/row-level|policy|not allowed|unauthorized/i.test(m)?'ছবি আপলোডের অনুমতি নেই। অ্যাডমিন অ্যাকাউন্টে লগইন আছে কিনা দেখুন।':bn(m))}
      return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
    },
    async saveSettings(o){ok(await sb.from('settings').upsert(Object.keys(o).map(k=>({key:k,value:String(o[k]==null?'':o[k])}))))},
    async setRoom(id,rid,pass){ok(await sb.from('match_rooms').upsert({match_id:id,room_id:rid,room_pass:pass}))},
    async publish(id,winner,kills,map){return ok(await sb.rpc('admin_publish_result_v2',{p_match:id,p_winner:winner,p_kills:map||{[winner]:kills}}))},
    async cancelMatch(id){ok(await sb.rpc('admin_cancel_match',{p_match:id}))},
    async reviewDeposit(id,okk){ok(await sb.rpc('admin_review_deposit',{p_id:id,p_approve:okk}))},
    async reviewWithdraw(id,paid){ok(await sb.rpc('admin_review_withdraw',{p_id:id,p_paid:paid}))},
    async credit(u,a,n){ok(await sb.rpc('admin_credit',{p_username:u,p_amount:a,p_note:n||''}))},
    async setBan(u,b){ok(await sb.rpc('admin_set_ban',{p_username:u,p_ban:b}))},
    async savePay(o){
      const rows=Object.keys(o).map(k=>({key:'pay_'+k,value:o[k]}));
      ok(await sb.from('settings').upsert(rows));
    },
  };
  return{API,ADM};
}

const impl=LIVE?live():demo();
V.API=impl.API;V.ADM=impl.ADM;
})();
