/* BDL Purchases - Sub & Save and Risk. Moved in from A2AOA v8.45 as they were. Jack only.
   They live in their own box: their colours never reach the rest of the app, and a fault in here shows a message here and nowhere else. */
window.BUY=(()=>{
let R=null,on='',at='',ui={snsSort:'due'},settings={snsCutoffOffset:2,snsDispatchLead:2},fetchedAt=0;
let snsData={},SNS_ACCOUNTS=[],snsHandled={},feeds={};
const $=id=>R.getElementById(id),gv=id=>$(id)?.value||'',sv=(id,v)=>{if($(id))$(id).value=v};
const openM=id=>{const m=$(id);m.classList.add('open');setTimeout(()=>m.querySelector('input:not([type=hidden])')?.focus(),60)},closeM=id=>$(id).classList.remove('open');
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d;};
const isoOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pd=s=>{if(!s)return null;if(s instanceof Date)return s;
  let m=String(s).match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return new Date(+m[1],+m[2]-1,+m[3]);
  m=String(s).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(m)return new Date(+m[3],+m[2]-1,+m[1]);
  return null;};
const diff=(a,b)=>Math.round((b-a)/86400000);
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x;};
const fmt=d=>d?d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'—';
const plur=(n,w)=>n+' '+w+(n===1?'':'s');
const dmToISO=(v,dir)=>{const m=String(v||'').trim().match(/^(\d{1,2})\/(\d{1,2})$/);if(!m)return null;
  const now=today();let d=new Date(now.getFullYear(),+m[2]-1,+m[1]);
  if(+m[2]<1||+m[2]>12||+m[1]<1||+m[1]>new Date(2028,+m[2],0).getDate())return null;   // 31/02 is a typo, not 3 March
  if(dir==='future'&&d<now)d.setFullYear(d.getFullYear()+1);
  if(dir==='past'&&d>now)d.setFullYear(d.getFullYear()-1);
  return isoOf(d);};
const isoToDM=s=>{const d=pd(s);return d?`${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`:'';};
const inD=d=>{const n=diff(today(),d);return n<0?Math.abs(n)+'d over':n===0?'today':n===1?'tomorrow':'in '+n+'d';};
/* ---------- saved in the database, one row each: sns, risk_feeds, risk_sorted ---------- */
const row=k=>(BUY_ROWS||[]).find(r=>r.key===k),copy=x=>JSON.parse(JSON.stringify(x)),NAMES=['EU1','EU2','EU3','BIZ01','BIZ02','BIZ03-WM','BIZ04'];
const blank=k=>k==='sns'?{accounts:[...NAMES],dates:{},handled:{}}:{};
function take(){const s=copy(row('sns')?.data||blank('sns'));SNS_ACCOUNTS=s.accounts;snsData=s.dates;snsHandled=s.handled;feeds=row('risk_feeds')?.data||{};riskSorted=copy(row('risk_sorted')?.data||{});snsRoll();riskRebuild()}
let line=Promise.resolve();
function save(k,change,said,undo){const job=async()=>{
    for(let go=0;go<3;go++){const d=copy(row(k)?.data||blank(k));change(d);
      try{const r=await rpc('buying_put',{p_key:k,p_rev:row(k)?.rev||0,p_data:d});BUY_ROWS=[...(BUY_ROWS||[]).filter(x=>x.key!==k),Array.isArray(r)?r[0]:r];take();show();badge();if(said)undo?undoable(said,()=>save(k,undo,'Put back')):toast(said);return true}
      catch(e){if(!/changed somewhere else/.test(e.message)||go===2){toast('Not saved. '+e.message);take();show();return false}
        try{BUY_ROWS=await all('buying','select=*&order=key')}catch(z){toast('Not saved. '+z.message);return false}}}};
  return line=line.then(job,job)}
let ut,undoFn=null;function undoable(m,f){const u=$('undo');undoFn=f;u.innerHTML=`<span>${esc(m)}</span><button class="btn sm" data-do="doUndo">Undo</button>`;u.hidden=false;clearTimeout(ut);ut=setTimeout(()=>{u.hidden=true;undoFn=null},7000)}
function doUndo(){const f=undoFn;undoFn=null;$('undo').hidden=true;f&&f()}
const monthDate=(y,m,day)=>{const dim=new Date(y,m+1,0).getDate();return new Date(y,m,Math.min(day,dim));};
/* v8.35: eDay/dDay remember the real day of the month. A 30th became 28 Feb and then STAYED the
   28th for good, because each roll copied the day from the last (shortened) date. */
const snsDays=d=>({e:Math.max(+d.eDay||0,pd(d.editDay).getDate()),d:Math.max(+d.dDay||0,pd(d.deliveryDay).getDate())});
function snsNext(d,from){const n=snsDays(d),b=from||pd(d.editDay);
  const ed=monthDate(b.getFullYear(),b.getMonth()+1,n.e);
  return{ed,dl:monthDate(ed.getFullYear(),ed.getMonth()+(n.d>=n.e?0:1),n.d),n};}
/* a finished month moves on by itself. It is worked out each time, so opening the page never saves anything */
function snsRoll(){
  for(const acc of Object.keys(snsData)){const d=snsData[acc];if(!d||!d.editDay||!d.deliveryDay)continue;
    for(let g=0;g<60&&diff(today(),pd(d.deliveryDay))< -1;g++){
      const x=snsNext(d);d.eDay=x.n.e;d.dDay=x.n.d;d.editDay=isoOf(x.ed);d.deliveryDay=isoOf(x.dl);}}}
function calcSns(acc){
  const d=snsData[acc];if(!d||!d.editDay)return{status:'nodata'};
  const now=today(),lda=pd(d.editDay),deliv=pd(d.deliveryDay);
  const cutoff=addD(lda,settings.snsCutoffOffset||2);
  let revEnd=deliv?addD(deliv,-(settings.snsDispatchLead||2)):cutoff;
  if(revEnd<cutoff)revEnd=cutoff;
  const inFlight=diff(now,lda)<0&&diff(now,deliv)>=0;
  const h=snsHandled[acc]||{};
  const revDone=h.review===d.editDay;
  const daysToLDA=diff(now,lda),daysToCut=diff(now,cutoff),daysToRevEnd=diff(now,revEnd);
  let status;
  if(inFlight&&!revDone&&daysToCut<=0&&daysToRevEnd>=0)status='review';
  else if(inFlight&&!revDone&&daysToRevEnd<0)status='locked';
  else if(daysToLDA===0)status='lda-today';
  else if(daysToLDA>0&&daysToLDA<=3)status='lda-soon';
  else if(inFlight&&revDone)status='reviewed';
  else if(inFlight)status='inflight';
  else status='idle';
  return{status,lda,deliv,cutoff,revEnd,daysToLDA,daysToCut,daysToRevEnd,revDone,cycle:d.editDay};
}
// If you put an item in an account TODAY: which cycle does it join, and when does it land?
// Past this cycle's add day → your items ride the NEXT month's order.
function addTodayPlan(acc){
  const c=calcSns(acc);if(c.status==='nodata'||!c.lda||!c.deliv)return null;
  const d=snsData[acc];
  let joinLda=c.lda,joinDeliv=c.deliv,thisCycle=true;
  if(diff(today(),c.lda)<0){
    thisCycle=false;
    const nx=snsNext(d);joinLda=nx.ed;joinDeliv=nx.dl;
  }
  return{joinLda,joinDeliv,thisCycle,days:diff(today(),joinDeliv),addBy:diff(today(),joinLda)};
}
function setSnsSort(k){ui.snsSort=k;renderSns();}
// "23–25 Sept" inside one month, "30 Sept – 2 Oct" across two — never two full dates wrapping
const fmtR=(a,b)=>{if(!a||!b)return fmt(a||b);if(isoOf(a)===isoOf(b))return fmt(a);
  const mo=d=>d.toLocaleDateString('en-GB',{month:'short'});
  return (a.getMonth()===b.getMonth()&&a.getFullYear()===b.getFullYear())?`${a.getDate()}–${b.getDate()} ${mo(b)}`:`${fmt(a)} – ${fmt(b)}`;};
const SNS_STX={review:['review open','cv-purple'],locked:['shipped unreviewed','cv-red'],'lda-today':['add today','cv-red'],
  'lda-soon':['add soon','cv-amber'],reviewed:['reviewed ✓','cv-green'],inflight:['in flight','cv-teal'],idle:['on track','cv-blue']};
/* S&S CARD PHASES — 7 Nov 2026. Jack: "I don't like how these read … give them a coloured box,
   in transit to be delivered etc." On 7 Nov BIZ02 (landed 6 Nov) still showed the finished cycle
   as "ON TRACK · 8d ago / 6d ago / 1d ago" — the roll to next month only happens two days after
   delivery. Each card now leads with one coloured box saying where the order IS, and a landed
   order says Delivered and shows the next order's dates. */
const wdt=d=>d?d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}):'—';
const relW=d=>{const n=diff(today(),d);return n===0?'today':n===1?'tomorrow':n===-1?'yesterday':n>1?'in '+n+' days':Math.abs(n)+' days ago';};
const SNS_IC={add:'<path d="M12 5v14M5 12h14"/>',closed:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  review:'<path d="M10 6h10M10 12h10M10 18h10"/><path d="M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5 2.5-2.5M3.5 18l1.5 1.5 2.5-2.5"/>',
  reviewed:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',transit:'<path d="M2.5 6.5h11v9h-11z"/><path d="M13.5 9.5h4l3 3.2v2.8h-7z"/><circle cx="6.5" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/>',
  lands:'<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>'};
function snsPhase(c){
  const t=today(),dDel=diff(t,c.deliv),dLda=diff(t,c.lda),dCut=diff(t,c.cutoff),dRev=diff(t,c.revEnd),L=wdt(c.deliv);
  if(dDel<0)return{k:'delivered',ic:'lands',cv:'cv-green',p:1,sh:'delivered '+relW(c.deliv),
    t:'Delivered '+relW(c.deliv),d:'Landed '+L+' — check it all came in'};
  if(dDel===0)return{k:'lands',ic:'lands',cv:'cv-green',p:1,sh:'lands today',t:'Lands today',d:L+' — check it all comes in'};
  if(dLda===0)return{k:'add',ic:'add',cv:'cv-red',p:0,sh:'last day to add',t:'Last day to add — today',d:'Then review '+fmtR(c.cutoff,c.revEnd)+' · lands '+L};
  if(dLda>0){const soon=dLda<=3;
    return{k:'add',ic:'add',cv:soon?'cv-amber':'cv-blue',p:0,sh:soon?'add by '+relW(c.lda):'add window open',
      t:soon?'Add by '+wdt(c.lda)+' · '+relW(c.lda):'Add window open · '+dLda+' days left',
      d:soon?'Then review '+fmtR(c.cutoff,c.revEnd)+' · lands '+L:'Add by '+wdt(c.lda)+' · lands '+L};}
  if(dCut>0)return{k:'closed',ic:'closed',cv:'cv-blue',p:.25,sh:'review '+relW(c.cutoff),
    t:'Adding closed · review opens '+wdt(c.cutoff),d:'Lands '+L+' · '+relW(c.deliv)};
  if(dRev>=0){
    if(c.revDone)return{k:'reviewed',ic:'reviewed',cv:'cv-green',p:.5,sh:'reviewed ✓',t:'Reviewed ✓ · waiting to dispatch',d:'Lands '+L+' · '+relW(c.deliv)};
    return{k:'review',ic:'review',cv:'cv-purple',p:.5,sh:'review open',
      t:dRev===0?'Review open · last day':'Review open until '+wdt(c.revEnd),d:'Skip or cancel items before it dispatches · lands '+L};}
  return{k:'transit',ic:'transit',cv:'cv-teal',p:.75,sh:'in transit',unrev:!c.revDone,
    t:'In transit · lands '+L,d:c.revDone?'Arrives '+relW(c.deliv)+' · dispatched around '+wdt(c.revEnd)
      :'Arrives '+relW(c.deliv)+' · it shipped without a check — make sure it\'s expected'};
}
// which lane an order sits in, and the order after it (same days of the month, one month on)
const SNS_GRP={delivered:'del',lands:'del',transit:'del',closed:'rev',review:'rev',reviewed:'rev',add:'add'};
function snsNextCyc(p){const cutoff=addD(p.joinLda,settings.snsCutoffOffset||2);
  let revEnd=addD(p.joinDeliv,-(settings.snsDispatchLead||2));if(revEnd<cutoff)revEnd=cutoff;
  return{status:'idle',lda:p.joinLda,deliv:p.joinDeliv,cutoff,revEnd,revDone:false};}
function snsSteps(lda,cut,rev,del,ph,revDone){
  const t=today(),st=(a,b)=>diff(t,b)<0?'done':diff(t,a)<=0?'cur':'';
  const add=diff(t,lda)<0?'done':'cur';
  const revS=diff(t,rev)<0?'done':diff(t,cut)<=0?'cur':'';
  const lan=diff(t,del)<0?'done':diff(t,rev)<0?'cur':'';
  // weekday in its own span: a narrow card (4 across at 1280) stacks it above the date instead of colliding
  const wk=d=>d.toLocaleDateString('en-GB',{weekday:'short'}),nb=x=>String(x).replace(/(\d) ([A-Za-z])/g,'$1\u00a0$2').replace(/(\d)–(\d)/g,'$1–\u2060$2');
  const dv=d=>`<span class="wd">${wk(d)}</span> ${nb(fmt(d))}`;
  const rv=`<span class="wd r">${isoOf(cut)===isoOf(rev)?wk(cut):wk(cut)+'–'+wk(rev)}</span> ${nb(fmtR(cut,rev))}`;
  return `<div class="sst" style="--p:${ph.next?0:ph.p}">
    <div class="${add}"><i class="dot"></i><div class="k">Add by</div><div class="v">${dv(lda)}</div><div class="s">${add==='done'?'closed':relW(lda)}</div></div>
    <div class="${revS}"><i class="dot"></i><div class="k">Review</div><div class="v">${rv}</div><div class="s">${revS==='done'?(revDone?'✓ checked':'passed'):revS==='cur'?'open now':relW(cut)}</div></div>
    <div class="${lan}"><i class="dot"></i><div class="k">Lands</div><div class="v">${dv(del)}</div><div class="s">${relW(del)}</div></div>
  </div>`;
}
// Every account's cycle on one date axis: last day to add → review window → lands, plus the
// next cycle (faded) when today's adds would ride next month's order. Rows follow the card sort.
function snsTimeline(rows,plans,fast,sortK){
  const live=rows.filter(x=>x.c.status!=='nodata');if(!live.length)return'';
  const t0=addD(today(),-4);let last=addD(today(),24);
  live.forEach(({a,c})=>{const p=plans[a];[c.deliv,p&&p.joinDeliv].forEach(d=>{if(d&&d>last)last=d;});});
  if(diff(t0,last)>52)last=addD(t0,52);
  const t1=addD(last,3),span=diff(t0,t1)+1;
  const colL=d=>diff(t0,d)/span*100,mid=d=>colL(d)+50/span;
  const inWin=d=>d&&diff(t0,d)>=0&&diff(d,t1)>=0;
  const pc=v=>Math.max(0,Math.min(100,v)).toFixed(2)+'%';
  const lbl=(d,cls)=>{const p=mid(d);return `<span class="sct-l ${cls} ${p<4?'l':p>96?'r':''}" style="left:${pc(p)}">${fmt(d)}</span>`;};
  const cyc=(lda,cut,rev,del,nx,st)=>{
    let h='';const n=nx?' nx':'';
    const a=mid(lda),b=mid(del);
    if(b>0&&a<100&&b>a)h+=`<span class="sct-span${n}" style="left:${pc(a)};width:${(Math.min(100,b)-Math.max(0,a)).toFixed(2)}%"></span>`;
    const ra=colL(cut),rb=colL(addD(rev,1));
    if(rb>0&&ra<100&&rb>ra)h+=`<span class="sct-rev${n} ${st}" style="left:${pc(ra)};width:${(Math.min(100,rb)-Math.max(0,ra)).toFixed(2)}%" title="Review ${fmtR(cut,rev)} — skip / cancel until it dispatches"></span>`;
    if(inWin(lda))h+=`<span class="sct-add${n}" style="left:${pc(mid(lda))}" title="Last day to add ${fmt(lda)}"></span>`+lbl(lda,'add'+n);
    if(inWin(del))h+=`<span class="sct-land${n}" style="left:${pc(mid(del))}" title="Lands ${fmt(del)}"></span>`+lbl(del,'land'+n);
    return h;
  };
  const off=settings.snsCutoffOffset||2,lead=settings.snsDispatchLead||2;
  const rowsH=live.map(({a,c})=>{
    const p=plans[a];
    let h=cyc(c.lda,c.cutoff,c.revEnd,c.deliv,false,c.status==='review'?'open':c.revDone?'done':c.status==='locked'?'miss':'');
    if(p&&!p.thisCycle){const cut2=addD(p.joinLda,off);let rev2=addD(p.joinDeliv,-lead);if(rev2<cut2)rev2=cut2;h+=cyc(p.joinLda,cut2,rev2,p.joinDeliv,true,'');}
    const php=snsPhase(c),sx=[php.sh,php.cv];
    const stx=sx[0];
    return `<div class="sct-row" data-do="snsJump" data-v="${esc(a)}" title="${esc(a)} — jump to its card">
      <div class="sct-nm ${sx[1]}"><b>${esc(a)}</b><span>${stx}${a===fast?' · <em>fastest</em>':''}</span></div>
      <div class="sct-tr">${h}</div></div>`;
  }).join('');
  const ticks=[];for(let d=new Date(t0);d<=t1;d=addD(d,1))if(d.getDay()===1)ticks.push(new Date(d));
  const tday=mid(today());
  return `<div class="pan sns-tl">
    <div class="pan-hd"><b>Cycle timeline</b>
      <span class="sct-key"><i class="k-add"></i>last day to add<i class="k-rev"></i>review<i class="k-land"></i>lands<i class="k-nx"></i>next cycle, if you add today</span>
      <div class="seg sm">${[['due','Due next'],['fast','Fastest stock'],['lands','Landing next'],['acc','Account']]
        .map(([k,l])=>`<button class="${sortK===k?'on':''}" data-do="setSnsSort" data-v="${k}">${l}</button>`).join('')}</div></div>
    <div class="sct">
      <div class="sct-ax"><div></div><div class="sct-tr">${ticks.map((d,i)=>{const g=Math.abs(diff(today(),d));return g<=2?'':`<span class="sct-tick${g<=5?' n':''}${i%2?' odd':''}" style="left:${pc(colL(d))}">${fmt(d)}</span>`;}).join('')}<span class="sct-today" style="left:${pc(tday)}">Today</span></div></div>
      <div class="sct-body"><div class="sct-grid">${ticks.map(d=>`<i style="left:${pc(colL(d))}"></i>`).join('')}<b style="left:${pc(tday)}"></b></div>${rowsH}</div>
    </div></div>`;
}
function snsJump(acc,next){const e=R.getElementById('sns-'+acc+(next?'-next':''));if(!e)return;
  e.scrollIntoView({behavior:'smooth',block:'center'});e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash');
  setTimeout(()=>e.classList.remove('flash'),3200);}
/* one change to one account. It is made on the newest saved copy, so two open screens never undo each other */
function snsReviewed(acc){const c=calcSns(acc);if(c.status==='nodata')return;
  save('sns',d=>{d.handled[acc]={...(d.handled[acc]||{}),review:c.cycle}},acc+' checked, quiet until next month');}
function snsArrived(acc){const d=snsData[acc];if(!d||!d.editDay||!d.deliveryDay)return;
  const k=snsPhase(calcSns(acc)).k;if(k!=='delivered'&&k!=='lands')return;
  const was={...d},{ed,dl,n}=snsNext(d);
  save('sns',x=>{x.dates[acc]={...was,eDay:n.e,dDay:n.d,editDay:isoOf(ed),deliveryDay:isoOf(dl)}},acc+' all arrived. Next order: add by '+wdt(ed),x=>{if(x.dates[acc])x.dates[acc]=was});}
function renderSns(){
  snsRoll();
  const rows=SNS_ACCOUNTS.map(a=>({a,c:calcSns(a)}));
  const due=rows.filter(x=>['review','locked'].includes(x.c.status))
    .sort((p,q)=>(p.c.status==='review'?0:1)-(q.c.status==='review'?0:1)||p.c.revEnd-q.c.revEnd);
  const hero=due[0];
  $('sns-hero').innerHTML=hero?`<div class="hero ${hero.c.daysToRevEnd<=0?'urgent':''} cv-purple">
    <div><div class="hero-kick">${hero.c.status==='locked'?'Shipped unreviewed — check what went':'Review before it dispatches'}</div><div class="hero-t">${esc(hero.a)}</div>
    <div class="hero-s">${hero.c.status==='locked'?'It has already dispatched — nothing can be changed now. Just make sure the delivery is expected.':'Skip / cancel items until it ships — then it goes as-is.'}</div></div>
    <div class="hero-facts">
      <div class="hf ${hero.c.daysToRevEnd<=0?'hot':''}"><div class="k">Can change until</div><div class="v">${fmt(hero.c.revEnd)}${hero.c.daysToRevEnd===0?' · today':hero.c.daysToRevEnd<0?' · '+Math.abs(hero.c.daysToRevEnd)+'d ago':' · '+hero.c.daysToRevEnd+'d left'}</div></div>
      <div class="hf"><div class="k">Lands</div><div class="v">${fmt(hero.c.deliv)}</div></div>
      <div class="hf"><div class="k">Next add-by</div><div class="v">${fmt(snsNext(snsData[hero.a]).ed)}</div></div></div>
    <div class="hero-act"><button class="btn go" data-do="snsReviewed" data-v="${esc(hero.a)}">✓ Checked</button></div></div>`
   :`<div class="hero cv-purple"><div><div class="hero-kick">Sub &amp; Save</div><div class="hero-t dm">Nothing needs you</div>
    <div class="hero-s">${(()=>{const nx=rows.filter(x=>x.c.status!=='nodata').sort((p,q)=>p.c.daysToCut-q.c.daysToCut)[0];
      return nx?`Next review: <b>${esc(nx.a)}</b> from ${fmt(nx.c.cutoff)}`:'Set account dates to start.';})()}</div></div></div>`;
  const ord={'review':0,'locked':1,'lda-today':2,'lda-soon':3,'inflight':4,'reviewed':5,'idle':6,'nodata':7};
  const plans={};rows.forEach(({a})=>{plans[a]=addTodayPlan(a);});
  const sortK=ui.snsSort||'due';
  rows.sort((p,q)=>{
    if(sortK==='acc')return p.a.localeCompare(q.a);
    if(sortK==='fast'){const x=plans[p.a],y=plans[q.a];return (x?x.days:9999)-(y?y.days:9999);}
    if(sortK==='lands'){const x=p.c.deliv?diff(today(),p.c.deliv):9999,y=q.c.deliv?diff(today(),q.c.deliv):9999;return x-y;}
    return (ord[p.c.status]-ord[q.c.status])||((p.c.daysToLDA??999)-(q.c.daysToLDA??999));
  });
  let fast=null,slow=null;
  rows.forEach(({a})=>{const pl=plans[a];if(!pl)return;
    if(!fast||pl.days<plans[fast].days)fast=a;
    if(!slow||pl.days>plans[slow].days)slow=a;});
  const fp=fast?plans[fast]:null,sp=(slow&&slow!==fast)?plans[slow]:null;
  const nextRev=rows.filter(x=>['review','locked'].includes(x.c.status)).sort((p,q)=>p.c.revEnd-q.c.revEnd)[0];
  const nextAdd=rows.filter(x=>x.c.status!=='nodata'&&x.c.daysToLDA>=0).sort((p,q)=>p.c.daysToLDA-q.c.daysToLDA)[0];
  const ins=(cv,k,v,sub)=>`<div class="si ${cv}"><i>${k}</i><b>${v}</b><span>${sub}</span></div>`;
  // the big card above already says what needs you — the first tile answers "what arrives next?"
  const landNext=rows.filter(x=>x.c.status!=='nodata'&&x.c.deliv&&diff(today(),x.c.deliv)>=0).sort((p,q)=>p.c.deliv-q.c.deliv)[0];
  $('sns-sort').innerHTML=`<div class="sns-ins">
      ${landNext?ins('cv-teal','Landing next',esc(landNext.a),`<b>${fmt(landNext.c.deliv)}</b> · ${inD(landNext.c.deliv)}${landNext.c.status==='review'?' · review open':''}`)
               :ins('cv-teal','Landing next','—','nothing in flight')}
      ${fp?ins('cv-green','Fastest stock',esc(fast),`add by <b>${fmt(fp.joinLda)}</b>${fp.addBy===0?' (today)':''} → lands <b>${fmt(fp.joinDeliv)}</b> · ${fp.days}d`):''}
      ${sp?ins('cv-blue','Latest stock',esc(slow),`add by <b>${fmt(sp.joinLda)}</b> → lands <b>${fmt(sp.joinDeliv)}</b> · ${sp.days}d`):''}
      ${nextAdd?ins('cv-amber','Next add-by',esc(nextAdd.a),`<b>${fmt(nextAdd.c.lda)}</b> · ${inD(nextAdd.c.lda)}`):''}
    </div>${snsTimeline(rows,plans,fast,sortK)}`;
  const nAcc=rows.length,cols=nAcc<=4?Math.max(1,nAcc):[3,4].map(c=>({c,gap:(c-nAcc%c)%c})).sort((a,b)=>a.gap-b.gap||a.c-b.c)[0].c;
  /* v8.2 (16 Nov 2026) — Jack: "split this so it shows those in delivery, in review, not added yet —
     then not added yet will show those in delivery and in review as the next sub and save".
     Three lanes. An account whose order is locked or on its way appears twice: once in its lane
     for this month's order, and once under Not added yet for the NEXT order it can still add to. */
  const lane={del:[],rev:[],add:[]},none=[];
  rows.forEach(({a,c})=>{
    if(c.status==='nodata'){none.push(a);return;}
    const ph=snsPhase(c),g=SNS_GRP[ph.k]||'add',p=plans[a];
    lane[g].push({a,c,ph,p,g});
    if(g!=='add'&&p&&!p.thisCycle){const nc=snsNextCyc(p);lane.add.push({a,c:nc,ph:snsPhase(nc),p,g:'add',next:g});}
  });
  const gkey={del:x=>x.c.deliv,rev:x=>x.c.revEnd,add:x=>x.c.lda};
  for(const g of ['del','rev','add'])lane[g].sort((x,y)=>sortK==='acc'?x.a.localeCompare(y.a)
    :sortK==='fast'?(x.p?x.p.days:9999)-(y.p?y.p.days:9999):sortK==='lands'?x.c.deliv-y.c.deliv:gkey[g](x)-gkey[g](y));
  const card=({a,c,ph,p,g,next})=>{
    const canArrive=!next&&(ph.k==='delivered'||ph.k==='lands'),canCheck=!canArrive&&!next&&(c.status==='review'||c.status==='locked'),isFast=a===fast&&g==='add',ea=esc(a);
    const line=!p?'':g==='add'
      ?`Add today → lands <b>${wdt(c.deliv)}</b> · ${p.days} days${next?`<span class="s">This month's order is ${next==='del'?'in delivery':'in review'} · <a data-do="snsJump" data-v="${ea}">show it ↑</a></span>`:''}`
      :p.thisCycle?'':`Next order: add by <b>${wdt(p.joinLda)}</b> · <a data-do="snsJump" data-v="${ea}" data-n="1" title="Its card is under Not added yet">show it ↓</a>`;
    return`<div class="sacc ${ph.cv}" id="sns-${ea}${next?'-next':''}">
      <div class="sacc-hd"><b class="mono">${ea}</b><span class="sacc-tags">${next?'<span class="chip cv-blue" title="This month\'s order is already locked — anything you add now rides this next one">Next order</span>':''}${isFast?'<span class="chip cv-green" title="Of all your accounts, items added today land here first">FASTEST</span>':''}</span></div>
      <div class="sph"><i class="sph-ic"><svg viewBox="0 0 24 24">${SNS_IC[ph.ic]}</svg></i><div><b>${ph.t}</b><span>${ph.d}</span></div></div>
      ${snsSteps(c.lda,c.cutoff,c.revEnd,c.deliv,ph,c.revDone)}
      ${line?`<div class="snx ${isFast?'fast':''}">${line}</div>`:''}
      ${(!next&&snsData[a]&&snsData[a].notes)?`<div class="snote">${esc(snsData[a].notes)}</div>`:''}
      <div class="sbtn">
        ${canArrive?`<button class="btn go sm" style="flex:1" data-do="snsArrived" data-v="${ea}" title="Everything came in — clears this card and moves ${ea} on to its next order">✓ All arrived</button>`:''}
        ${canCheck?`<button class="btn go sm" style="flex:1" data-do="snsReviewed" data-v="${ea}">✓ Checked</button>`:''}
        <button class="btn sm ${(canCheck||canArrive)?'':'xs'}" data-do="openSnsEdit" data-v="${ea}">Edit dates</button>
      </div></div>`;
  };
  const noneCard=a=>`<div class="sacc cv-blue" id="sns-${esc(a)}" style="padding:10px 16px">
      <div class="sacc-hd"><b class="mono">${esc(a)}</b><button class="btn pri sm" data-do="openSnsEdit" data-v="${esc(a)}">Set dates</button></div></div>`;
  const grp=(g,cv,title,cap,empty)=>{const list=lane[g],full=g==='add',n=full?cols:Math.max(1,Math.min(cols,list.length));
    const body=list.map(card).join('')+(full?none.map(noneCard).join(''):'');
    return `<section class="sgrp ${cv}${full?' full':''}" style="--n:${n}">
      <div class="sgh"><h3>${title}</h3><span class="sgn">${list.length}</span><span class="sgc">${cap}</span></div>
      ${body?`<div class="saccs" style="--cols:${n}">${body}</div>`:`<div class="sgempty">${empty}</div>`}</section>`;};
  const cur=[...lane.rev,...lane.add.filter(x=>!x.next)];
  const nextLand=[...cur].sort((x,y)=>x.c.deliv-y.c.deliv)[0];
  const nextRevw=lane.add.filter(x=>!x.next).sort((x,y)=>x.c.cutoff-y.c.cutoff)[0];
  $('sns-list').innerHTML=`<div class="sgrid" style="--cols:${cols}">
    ${grp('del','cv-teal','In delivery','on its way, or just landed',
      'Nothing on its way'+(nextLand?`<span>Next to land: <b>${esc(nextLand.a)}</b> · ${wdt(nextLand.c.deliv)}</span>`:''))}
    ${grp('rev','cv-purple','In review','locked · check before it ships',
      'Nothing in review'+(nextRevw?`<span>Next: <b>${esc(nextRevw.a)}</b> · review opens ${wdt(nextRevw.c.cutoff)}</span>`:''))}
    ${grp('add','cv-blue','Not added yet','still open · anything you add today rides these orders','No account dates set yet')}
  </div>`;
}
function snsPair(a,d){const A=dmToISO(a,'future'),D=dmToISO(d,'future');if(!A||!D)return null;
  let dl=pd(D);const back=new Date(dl);back.setFullYear(back.getFullYear()-1);
  if(Math.abs(diff(today(),back))<Math.abs(diff(today(),dl)))dl=back;
  let ed=pd(A);ed.setFullYear(dl.getFullYear());if(ed>dl)ed.setFullYear(dl.getFullYear()-1);
  return{a:isoOf(ed),d:isoOf(dl)};}
function openSnsEdit(acc){sv('snse-acc',acc);$('mSnsEdit-t').textContent=acc+' dates';
  const d=snsData[acc]||{};sv('snse-add',d.editDay?isoToDM(d.editDay):'');sv('snse-del',d.deliveryDay?isoToDM(d.deliveryDay):'');
  sv('snse-note',d.notes||'');snsPrev();openM('mSnsEdit');}
function snsPrev(){const {a,d}=snsPair(gv('snse-add'),gv('snse-del'))||{};
  const box=$('snse-prev');if(!a||!d){box.innerHTML='<div class="empty">Two dates — lock, review window and reminders are worked out.</div>';return;}
  const cut=addD(pd(a),settings.snsCutoffOffset||2);let re=addD(pd(d),-(settings.snsDispatchLead||2));if(re<cut)re=cut;
  box.innerHTML=`<div class="empty" style="border-style:solid">Locks <b>${fmt(cut)}</b> · review runs <b>${fmt(cut)} – ${fmt(re)}</b> · lands <b>${fmt(pd(d))}</b></div>`;}
function saveSnsEdit(){const acc=gv('snse-acc');
  const {a,d}=snsPair(gv('snse-add'),gv('snse-del'))||{};
  if(!a||!d){toast('Both dates, like 08/01');return;}
  const note=gv('snse-note').trim().slice(0,300);closeM('mSnsEdit');
  save('sns',x=>{const o=x.dates[acc]||{},n=snsData[acc]||{},same=n.editDay===a&&n.deliveryDay===d;   // a note-only change keeps the real days
    if(!x.accounts.includes(acc))x.accounts.push(acc);
    x.dates[acc]={editDay:a,deliveryDay:d,notes:note,...(same&&(n.eDay||o.eDay)?{eDay:n.eDay||o.eDay,dDay:n.dDay||o.dDay}:{})}},acc+' saved');}
const accRow=a=>`<div style="display:flex;gap:8px;margin-bottom:7px" class="accrow" data-orig="${esc(a)}"><input class="fld" style="max-width:170px" maxlength="24" value="${esc(a)}" placeholder="name">
   <button class="btn xs bad" data-do="accOff">Remove</button></div>`;
function openAcc(){$('snsacc-rows').innerHTML=SNS_ACCOUNTS.map(accRow).join('');openM('mSnsAcc');}
function snsAccAdd(){$('snsacc-rows').insertAdjacentHTML('beforeend',accRow(''));}
function accOff(v,z,b){b.closest('.accrow').remove();}
function saveSnsAccounts(){
  const L=[...R.querySelectorAll('#snsacc-rows .accrow')].map(r=>[r.dataset.orig,r.querySelector('input').value.trim()]).filter(x=>x[1]),names=L.map(x=>x[1]);
  if(!names.length)return toast('Keep at least one');if(new Set(names).size<names.length)return toast('Two accounts have the same name');
  closeM('mSnsAcc');save('sns',x=>{const nd={},nh={};L.forEach(([o,n])=>{const d=x.dates[o]||x.dates[n];if(d)nd[n]=d;const h=x.handled[o]||x.handled[n];if(h)nh[n]=h});x.accounts=names;x.dates=nd;x.handled=nh},'Accounts saved');}
const RISK_TINT={BIZ01:"#F97316",BIZ02:"#A3E635",BIZ03:"#F472B6",EU01:"#22D3EE",EU02:"#818CF8",EU03:"#E8EAED"};
const riskTint=a=>RISK_TINT[String(a||"").toUpperCase().replace(/\s+/g,"")]||"#94A3B8";
const riskOrderUrl=o=>"https://www.amazon.co.uk/gp/css/order-details?orderID="+o.order;

// One feed per Apps Script, NOT per account: BIZ03 is an Outlook mailbox that
// cannot run a script, so its mail redirects into BIZ02 and one watcher reports
// both. The feed's own `covers` list is what gets shown to the user.
const RISK_SLOTS=[
  {key:'feed1',label:'BIZ01',       get:()=>String(feeds.feed1||'')},
  {key:'feed2',label:'BIZ02 + BIZ03',get:()=>String(feeds.feed2||'')}];
const riskFeeds=()=>RISK_SLOTS.filter(s=>s.get());
const riskReady=()=>riskFeeds().length>0;

let riskOrders=[],riskResolved=[],riskReadAt=null,riskNote="",riskCapped=false;
let riskNeverLoaded=[],riskView="all",riskBusy=false,riskBusySince=0,riskLastErrAt=0;
/* SORTED BY YOU. Amazon sends nothing when a declined payment is fixed: the first sign is the dispatch email, a day or more later.
   So one press takes an order off the list, the totals and the badge. It comes back by itself if Amazon declines it again after that,
   or if it is the last day to pay and there is still no dispatch email. */
let riskSorted={},riskSortedList=[],riskShowSorted=false,riskShowDone=false,riskRecheckAt=null;
function riskSortState(o){
  const s=riskSorted[o.order];if(!s||!s.at)return null;
  if(o.last&&o.last>s.at)return 'again';
  const payBy=isoOf(addD(new Date(o.deadline+'T12:00:00'),-1));
  if(isoOf(today())>=payBy&&isoOf(new Date(s.at))<payBy)return 'check';
  return 'quiet';
}
function riskSort(order,un){
  const f=(on)=>d=>{for(const k in d)if(!d[k].at||Date.now()-new Date(d[k].at)>30*864e5)delete d[k];if(on)d[order]={at:new Date().toISOString()};else delete d[order]};
  save('risk_sorted',f(!un),un?'Back on the list':"Sorted. Off the list until Amazon's email confirms it",un?null:f(false));
}
const riskWhen=iso=>{try{return new Date(iso).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}};
const riskOpen=new Set();
/* the last good answer from each feed is kept on this computer, so one that does not answer never looks like "nothing at risk" */
const LAST='bdl_pur_risk_last';let riskLastGood={};try{riskLastGood=JSON.parse(localStorage.getItem(LAST)||'{}')||{}}catch(e){}
const riskAsinMemo={};
const saveRiskLastGood=()=>{try{localStorage.setItem(LAST,JSON.stringify(riskLastGood))}catch(e){}};
/* pictures and names come from the app's own saved ones */
const seen=a=>LK.get(String(a||'').toUpperCase()),asinImg=a=>{const u=seen(a)?.img;return picOk(u)?`<img src="${u}" alt="" loading="lazy" referrerpolicy="no-referrer">`:RK_PH};
const RK_NO_NAME=/name not found|^(paid and shipped|cancelled|deadline passed)$/i;
function riskTitle(o,asin){
  const n=String(o.name||'').trim();
  if(n&&!RK_NO_NAME.test(n))return n;
  const a=asin||o.asin;
  if(a){
    const sib=[...riskOrders,...riskSortedList,...riskResolved].find(x=>x!==o&&(x.asin||riskAsinMemo[x.order])===a&&x.name&&!RK_NO_NAME.test(String(x.name).trim()));
    if(sib)return String(sib.name).trim();
    const s=LN.find(l=>l.asin===a&&l.item);if(s)return s.item;
    const m=seen(a);if(m&&(m.title||m.name))return m.title||m.name;
  }
  return n;
}
// Name a feed by what it actually covers, never by our internal slot label.
const riskName=slot=>{const d=riskLastGood[slot.key];
  return (d&&Array.isArray(d.covers)&&d.covers.length)?d.covers.join(' + '):slot.label;};

const riskMoney=n=>"£"+(+n||0).toLocaleString("en-GB",{minimumFractionDigits:2,maximumFractionDigits:2});
const riskMoney0=n=>"£"+Math.round(+n||0).toLocaleString("en-GB");
const riskDmy=iso=>{try{return new Date(iso+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short"});}catch(e){return iso||"—";}};
const riskHhmm=iso=>{try{return new Date(iso).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});}catch(e){return "?";}};
// Normalised to noon so "today" is 0 whatever the clock says.
function riskDaysLeft(iso){const t=new Date();t.setHours(12,0,0,0);
  return Math.round((new Date(iso+"T12:00:00")-t)/86400000);}
function riskUrg(d){
  if(d<0)  return{c:'var(--red)',  n:'OVERDUE'};
  if(d===0)return{c:'var(--red)',  n:'TODAY'};
  if(d===1)return{c:'var(--amber)',n:'1 DAY'};
  if(d<=3) return{c:'var(--blue)', n:d+' DAYS'};
  return     {c:'var(--green)',n:d+' DAYS'};
}
const RISK_BANDS=[
  {id:'all',  label:'All orders',c:'var(--acc)', test:()=>true},
  {id:'today',label:'Today / overdue',c:'var(--red)',  test:d=>d<=0},
  {id:'tmrw', label:'Tomorrow',  c:'var(--amber)',test:d=>d===1},
  {id:'soon', label:'2–3 days',  c:'var(--blue)', test:d=>d===2||d===3},
  {id:'later',label:'4+ days',   c:'var(--green)',test:d=>d>=4}];
const RK_PH='<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M21 15l-5-5-6 6-3-2-4 4"/></svg>';
const RK_WARN='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>';
const RK_CHEV='<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';

/* ---------- fetching. It only ever reads: nothing goes back to Amazon or to the feeds ---------- */
async function riskLoadFeed(url){
  const r=await fetch(url+(url.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store',redirect:'follow',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25000)});
  if(!r.ok)throw new Error('feed said '+r.status);return r.json();
}
function riskRebuild(){
  const feeds=riskFeeds();
  const usable=feeds.map(f=>riskLastGood[f.key]).filter(Boolean);
  riskNeverLoaded=feeds.filter(f=>!riskLastGood[f.key]).map(f=>riskName(f));
  if(!usable.length)return false;
  // Keyed by order number so the same order in two feeds updates, never duplicates.
  const liveM=new Map(),doneM=new Map();
  for(const d of usable){
    for(const o of (d.orders||[]))liveM.set(o.order,o);
    for(const o of (d.resolved||[]))doneM.set(o.order,o);
  }
  const allLive=[...liveM.values()];
  // Sorted by you, and nothing has put it back: out of the list, the £ and the badges.
  riskSortedList=allLive.filter(o=>riskSortState(o)==='quiet');
  riskOrders=allLive.filter(o=>riskSortState(o)!=='quiet');
  riskResolved=[...doneM.values()];
  // watcher v2.0 re-checks on every read — the oldest re-check is how fresh "cleared" is
  const rc=usable.map(d=>d.recheckedAt).filter(Boolean).sort();
  riskRecheckAt=rc.length===usable.length?rc[0]:null;
  for(const o of riskOrders)if(o.asin)riskAsinMemo[o.order]=o.asin;
  // The OLDEST read, never the newest — a stale fallback copy counts, so the
  // sync time honestly shows how old the weakest part of the picture is.
  const reads=usable.map(d=>d.readAt).filter(Boolean).sort();
  riskReadAt=reads.length?reads[0]:riskReadAt;
  riskCapped=usable.some(d=>d.capped===true);
  return true;
}
async function riskRefresh(manual){
  const feeds=riskFeeds();
  if(!feeds.length){show();return;}
  // Watchdog: a check that never came back must not lock the tab for good.
  if(riskBusy&&Date.now()-riskBusySince<120000)return;
  riskBusy=true;riskBusySince=Date.now();
  if(manual){riskNote="checking the inboxes…";show();}
  try{
    // Every feed is always tried — one being down must never stop another.
    // THREE TRIES EACH: Google hands back a one-shot redirect per request and a
    // hiccup arrives as a 404 HTML page. Without retries a fine feed looks broken.
    const results=await Promise.all(feeds.map(async f=>{
      let lastErr;
      for(let attempt=1;attempt<=3;attempt++){
        try{
          const d=await riskLoadFeed(f.get());
          if(!d||d.ok===false)throw new Error(d&&d.error?d.error:"the watcher reported a problem");
          if(!Array.isArray(d.orders))throw new Error("sent no orders");
          return{slot:f,ok:true,d};
        }catch(err){lastErr=err;if(attempt<3)await new Promise(r=>setTimeout(r,1500*attempt));}
      }
      return{slot:f,ok:false,err:lastErr};
    }));
    const good=results.filter(r=>r.ok),bad=results.filter(r=>!r.ok);

    /* A FEED THAT FAILS KEEPS ITS LAST GOOD COPY — rule number one.
       v1.0 rebuilt the list from only the feeds that answered, so one Google
       hiccup WIPED that account's orders and the screen read "£0.00 at risk ·
       nothing here" with ~£9k genuinely at risk. A reassuring wrong number is
       the worst thing this screen can do. */
    for(const r of good)riskLastGood[r.slot.key]=r.d;
    saveRiskLastGood();
    riskRebuild();
    // A MISSING FEED MUST NEVER LOOK LIKE AN EMPTY ONE — name it.
    if(!bad.length){riskNote="";}
    else{
      riskLastErrAt=Date.now();
      riskNote=bad.map(r=>{
        const last=riskLastGood[r.slot.key];
        return last?riskName(r.slot)+" didn't answer — showing its last copy from "+riskHhmm(last.readAt)
                   :riskName(r.slot)+" didn't answer and has never loaded — its orders are NOT shown";
      }).join(" · ")+"  (press Refresh to retry)";
    }
  }catch(e){riskNote="couldn't read the feeds — "+(e.message||e);}
  finally{riskBusy=false;show();badge();}
}

/* ---------- rendering ---------- */
function riskRowHtml(o){
  const d=riskDaysLeft(o.deadline),u=riskUrg(d),isOpen=riskOpen.has(o.order);
  const qty=+o.qty||1,unit=o.unit!=null?+o.unit:(+o.total/qty);
  const each=qty>1?qty+" units · "+riskMoney(unit)+" each":"1 unit";
  const payBy=riskDmy(isoOf(addD(new Date(o.deadline+"T12:00:00"),-1)));
  const title=riskTitle(o);
  const ss=riskSortState(o),sAt=riskSorted[o.order]&&riskSorted[o.order].at;
  const flags=(ss==='again'?'<div class="rk-flag bad">'+RK_WARN+' Declined again '+riskWhen(o.last)+' — after you marked it sorted. The payment didn\'t go through.</div>'
      :ss==='check'?'<div class="rk-flag">'+RK_WARN+' You marked this sorted '+riskWhen(sAt)+' — still no dispatch email. Check it went through, then tap Sorted again.</div>':'')
    +(o.conflict?'<div class="rk-flag bad">'+RK_WARN+' Shipping address says '+esc(o.conflict)+' — the account shown may be wrong</div>':'')
    +(o.addsUp===false?'<div class="rk-flag">Part order — the item shown isn\'t everything on it. The total is still right.</div>':'');
  return '<div class="rk-row'+(isOpen?' open':'')+'" style="--rkc:'+u.c+'">'
   +'<div class="rk-head" data-rkorder="'+esc(o.order)+'">'
   +'<div class="rk-dl"><div class="n">'+u.n+'</div><div class="d">'+riskDmy(o.deadline)+'</div></div>'
   +'<div class="rk-thumb">'+asinImg(o.asin)+'</div>'
   +'<div class="rk-pi"><div class="rk-pn" title="'+esc(title)+'">'+(title?esc(title):'<span style="color:var(--text2)">Name not on the email yet</span>')+'</div>'
     +'<div class="rk-chips">'
       +'<button class="rk-cp" type="button" data-rkcopy="'+esc(o.order)+'" title="Copy the order number"><span class="lb">Order</span>'+esc(o.order)+'</button>'
       +(o.asin?'<button class="rk-cp" type="button" data-rkcopy="'+esc(o.asin)+'" title="Copy the ASIN"><span class="lb">ASIN</span>'+esc(o.asin)+'</button>':'')
       +'<button class="rk-cp" type="button" data-rkcopy="'+esc(riskOrderUrl(o))+'" title="Copy the Amazon link — switch to the right account first, then paste"><span class="lb">Link</span>Amazon</button>'
       +'<span class="rk-cp acct" style="--rkt:'+riskTint(o.account)+'"><span class="lb">Acct</span>'+esc(o.account||'?')+'</span>'
     +'</div>'+flags+'</div>'
   +'<div class="rk-val"><div class="v">'+riskMoney(o.total)+'</div><div class="u">'+each+'</div>'
     +'<button class="btn rk-sort" type="button" data-rksort="'+esc(o.order)+'" title="Switched the payment, or cancelled it? Tap — it leaves this list and the totals. It comes back by itself if Amazon declines it again, or if there\'s still no dispatch email on the pay-by day.">✓ Sorted</button></div>'
   +'<div class="rk-acts">'
     +'<a class="btn rk-go" href="'+riskOrderUrl(o)+'" target="_blank" rel="noopener" title="Open the order on Amazon — switch to '+esc(o.account||'the right account')+' first">Order ↗</a>'
     +(o.asin?'<a class="btn" href="https://www.amazon.co.uk/dp/'+esc(o.asin)+'" target="_blank" rel="noopener">Listing ↗</a>':'')
     +(o.asin?'<a class="btn" href="https://sas.selleramp.com/sas/lookup?src=web&search_term='+esc(o.asin)+'&asin='+esc(o.asin)+'" target="_blank" rel="noopener">SellerAmp ↗</a>':'')
     +(o.asin?'<a class="btn" href="https://keepa.com/#!product/2-'+esc(o.asin)+'" target="_blank" rel="noopener">Keepa ↗</a>':'')
   +'</div>'
   +'<button class="rk-chev" type="button" aria-label="Show order detail">'+RK_CHEV+'</button>'
   +'</div>'
   +'<div class="rk-detail"><div class="rk-dgrid">'
     +'<div class="rk-dv"><div class="rk-dk">Deadline</div><b style="color:'+u.c+'">'+riskDmy(o.deadline)+'</b> · pay by '+payBy+'</div>'
     +'<div class="rk-dv"><div class="rk-dk">Unit breakdown</div>'+qty+' × '+riskMoney(unit)+' = <b>'+riskMoney(o.total)+'</b></div>'
     +(o.items!=null?'<div class="rk-dv"><div class="rk-dk">Items on the order</div>'+o.items+'</div>':'')
     +'<div class="rk-dv"><div class="rk-dk">Order number</div><span class="mono">'+esc(o.order)+'</span></div>'
     +(o.asin?'<div class="rk-dv"><div class="rk-dk">ASIN</div><span class="mono">'+esc(o.asin)+'</span></div>':'')
     +'<div class="rk-dv"><div class="rk-dk">Account</div><span style="color:'+riskTint(o.account)+';font-weight:700">'+esc(o.account||'?')+'</span></div>'
     +(o.emails?'<div class="rk-dv"><div class="rk-dk">Amazon\'s decline emails</div>'+o.emails+(o.last?' · newest '+riskWhen(o.last):'')+'</div>':'')
   +'</div></div></div>';
}
// A sorted order, waiting for Amazon's email to clear it for good. Quiet, not counted.
function riskSortedHtml(o){
  const s=riskSorted[o.order]||{},title=riskTitle(o);
  return '<div class="rk-row rk-quiet" style="--rkc:var(--green)"><div class="rk-head" style="cursor:default">'
   +'<div class="rk-dl"><div class="n">SORTED</div><div class="d">'+(s.at?riskDmy(isoOf(new Date(s.at))):'')+'</div></div>'
   +'<div class="rk-thumb">'+asinImg(o.asin)+'</div>'
   +'<div class="rk-pi"><div class="rk-pn" title="'+esc(title)+'">'+esc(title||'—')+'</div>'
     +'<div class="rk-chips">'
       +'<button class="rk-cp" type="button" data-rkcopy="'+esc(o.order)+'" title="Copy the order number"><span class="lb">Order</span>'+esc(o.order)+'</button>'
       +'<span class="rk-cp acct" style="--rkt:'+riskTint(o.account)+'"><span class="lb">Acct</span>'+esc(o.account||'?')+'</span>'
     +'</div>'
     +'<div class="rk-note">Deadline '+riskDmy(o.deadline)+' — clears for good when Amazon\'s dispatch or cancel email lands. Back on the list if Amazon declines it again.</div></div>'
   +'<div class="rk-val"><div class="v" style="color:var(--text2)">'+riskMoney(o.total)+'</div><div class="u">not counted</div></div>'
   +'<div class="rk-acts rk-acts1">'
     +'<a class="btn" href="'+riskOrderUrl(o)+'" target="_blank" rel="noopener" title="Switch to '+esc(o.account||'the right account')+' first">Order ↗</a>'
     +'<button class="btn" type="button" data-rksort="'+esc(o.order)+'" data-un="1" title="Not sorted after all — put it back on the list">Put back</button>'
   +'</div></div></div>';
}
function riskDoneHtml(r){
  // "expired" = the deadline passed and no email ever said which way it went.
  // That is the majority case — show it honestly, not as "cancelled".
  const c=r.how==='paid'?'var(--green)':r.how==='cancelled'?'var(--red)':'var(--amber)';
  const w=r.how==='paid'?'PAID':r.how==='cancelled'?'CANCELLED':'EXPIRED';
  const asin=r.asin||riskAsinMemo[r.order]||null;
  const title=riskTitle(r,asin);
  const search='https://www.amazon.co.uk/s?k='+encodeURIComponent(String(title||'').slice(0,120));
  return '<div class="rk-row" style="--rkc:'+c+'"><div class="rk-head" style="cursor:default">'
   +'<div class="rk-dl"><div class="n">'+w+'</div><div class="d">'+riskDmy(r.on)+'</div></div>'
   +'<div class="rk-thumb">'+asinImg(asin)+'</div>'
   +'<div class="rk-pi"><div class="rk-pn" title="'+esc(title)+'">'+esc(title||'—')+'</div>'
     +'<div class="rk-chips">'
       +'<button class="rk-cp" type="button" data-rkcopy="'+esc(r.order)+'" title="Copy the order number"><span class="lb">Order</span>'+esc(r.order)+'</button>'
       +(asin?'<button class="rk-cp" type="button" data-rkcopy="'+esc(asin)+'" title="Copy the ASIN"><span class="lb">ASIN</span>'+esc(asin)+'</button>':'')
       +'<button class="rk-cp" type="button" data-rkcopy="'+esc(riskOrderUrl(r))+'" title="Copy the Amazon link — switch to the right account first, then paste"><span class="lb">Link</span>Amazon</button>'
       +(r.account?'<span class="rk-cp acct" style="--rkt:'+riskTint(r.account)+'"><span class="lb">Acct</span>'+esc(r.account)+'</span>':'')
     +'</div></div>'
   +'<div class="rk-val"><div class="v" style="color:var(--text2)">'+riskMoney(r.total)+'</div>'
     +'<div class="u">'+(r.how==='paid'?'paid':r.how==='cancelled'?'cancelled':'never confirmed')+'</div></div>'
   +'<div class="rk-acts">'
     +'<a class="btn" href="'+riskOrderUrl(r)+'" target="_blank" rel="noopener">Order ↗</a>'
     +(asin?'<a class="btn" href="https://www.amazon.co.uk/dp/'+esc(asin)+'" target="_blank" rel="noopener">Listing ↗</a>'
            +'<a class="btn" href="https://sas.selleramp.com/sas/lookup?src=web&search_term='+esc(asin)+'&asin='+esc(asin)+'" target="_blank" rel="noopener">SellerAmp ↗</a>'
            +'<a class="btn" href="https://keepa.com/#!product/2-'+esc(asin)+'" target="_blank" rel="noopener">Keepa ↗</a>'
       :'<a class="btn" href="'+search+'" target="_blank" rel="noopener" title="Resolved orders arrive without an ASIN — search Amazon by name">Find on Amazon ↗</a>')
   +'</div></div></div>';
}
function renderRisk(){
  const head='<div class="pagehead"><div class="ph-l"><div class="sub">Amazon declined payment on these orders and will cancel them. This page only looks. It never touches Amazon.</div></div>'
    +'<div class="ph-r">'+(riskReady()?'<button class="btn sm" data-do="riskRefresh" data-v="1">↻ Refresh</button>':'')
    +'<button class="btn sm" data-do="openFeeds">Feeds</button></div></div>';
  if(!riskReady()){
    $('risk-body').innerHTML=head+'<div class="hero cv-amber"><div>'
      +'<div class="hero-kick">Not connected yet</div><div class="hero-t dm">Add your two feed addresses</div>'
      +'<div class="hero-s">They are kept in the database where only you can read them, never in the app file.</div></div>'
      +'<div class="hero-act"><button class="btn pri" data-do="openFeeds">Add them</button></div></div>';
    return;
  }
  const L=riskOrders.slice();
  const exposed=L.reduce((s,o)=>s+(+o.total||0),0);
  const due=L.filter(o=>riskDaysLeft(o.deadline)<=0);
  const dueSum=due.reduce((s,o)=>s+(+o.total||0),0);
  const hrs=riskReadAt?Math.round((Date.now()-new Date(riskReadAt).getTime())/3600000):null;
  const stale=hrs!=null&&hrs>=12;
  const ageTxt=hrs==null?'never':hrs<1?'just now':hrs<24?hrs+'h ago':Math.round(hrs/24)+' day'+(Math.round(hrs/24)===1?'':'s')+' ago';
  const kpis='<div class="rk-kpis">'
   +'<div class="rk-kpi" style="--rkc:var(--amber)"><b>'+riskMoney0(exposed)+'</b><span>At risk</span><small>across '+L.length+' order'+(L.length===1?'':'s')+'</small></div>'
   +'<div class="rk-kpi" style="--rkc:var(--blue)"><b>'+L.length+'</b><span>Orders waiting</span><small>'+(riskSortedList.length?'+'+riskSortedList.length+' sorted by you':'unpaid, not yet cancelled')+'</small></div>'
   +'<div class="rk-kpi" style="--rkc:'+(due.length?'var(--red)':'var(--green)')+'"><b>'+(due.length||'None')+'</b><span>Due today</span>'
     +(due.length?'<small>'+riskMoney0(dueSum)+' · pay this morning</small>':'<small>nothing dies today</small>')+'</div>'
   +'<div class="rk-kpi" style="--rkc:'+(stale?'var(--amber)':'var(--green)')+'"><b style="font-size:17px">'+ageTxt+'</b><span>Last sync</span>'
     +'<small>'+(riskReadAt?new Date(riskReadAt).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'—')
     +(riskRecheckAt&&riskRecheckAt>riskReadAt?' · cleared '+riskHhmm(riskRecheckAt):'')+'</small></div>'
   +'</div>';
  let warn='';
  if(riskNote)warn+='<div class="rk-warn'+(riskNeverLoaded.length?' bad':'')+'"><span class="rk-wi">'+RK_WARN+'</span><span>'+esc(riskNote)+'</span>'
    +'<button class="btn xs" data-do="riskRefresh" data-v="1">↻ Retry</button></div>';
  if(riskCapped)warn+='<div class="rk-warn"><span class="rk-wi">'+RK_WARN+'</span><span><b>A watcher hit its search limit</b> — some orders may be missing from this list.</span></div>';
  if(stale&&!riskNote)warn+='<div class="rk-warn"><span class="rk-wi">'+RK_WARN+'</span><span><b>Data '+ageTxt+'</b> · refresh before making payment decisions.</span>'
    +'<button class="btn xs" data-do="riskRefresh" data-v="1">↻ Refresh</button></div>';
  if(!RISK_BANDS.some(x=>x.id===riskView))riskView='all';
  const rail='<div class="rk-rail">'+RISK_BANDS.map(bd=>{
    const rows=L.filter(o=>bd.test(riskDaysLeft(o.deadline)));
    const sum=rows.reduce((t,o)=>t+(+o.total||0),0);
    return '<button class="rk-band" type="button" data-rknav="'+bd.id+'" aria-pressed="'+(riskView===bd.id)+'" style="--rkc:'+bd.c+'">'
      +'<i></i><span class="rk-bn">'+bd.label+'</span><span class="rk-bc">'+rows.length+'</span>'
      +'<span class="rk-bv">'+(rows.length?riskMoney0(sum):'clear')+'</span></button>';
  }).join('')+'</div>';
  const bd=RISK_BANDS.find(x=>x.id===riskView)||RISK_BANDS[0];
  const shown=L.filter(o=>bd.test(riskDaysLeft(o.deadline)));
  const list=shown.length
    ?shown.sort((a,b)=>a.deadline===b.deadline?(+b.total||0)-(+a.total||0):(a.deadline<b.deadline?-1:1)).map(riskRowHtml).join('')
    :(riskBusy&&!riskReadAt
      ?'<div class="empty">Reading the inboxes…</div>'
      :riskNeverLoaded.length
      ?'<div class="empty"><b>Can\'t show the full picture</b> — '+esc(riskNeverLoaded.join(' and '))+' hasn\'t loaded yet, so orders could be missing. Press Refresh.</div>'
      :riskSortedList.length&&riskView==='all'
      ?'<div class="empty">Nothing waiting on you — '+riskSortedList.length+' sorted by you, below.</div>'
      :'<div class="empty">Nothing here — no orders are waiting on you.</div>');
  // Below the live list, quiet and collapsed: what you've sorted, then what's resolved.
  let more='';
  if(riskView==='all'){
    if(riskSortedList.length){
      const ss=riskSortedList.reduce((t,o)=>t+(+o.total||0),0);
      more+='<button class="rk-more" type="button" data-rkmore="sorted" style="--rkc:var(--green)"><i></i><span><b>Sorted by you · '+riskSortedList.length+'</b> · '+riskMoney0(ss)
        +' — off the list until Amazon\'s dispatch or cancel email clears it</span><span class="sp">'+(riskShowSorted?'Hide':'Show')+'</span></button>'
        +(riskShowSorted?riskSortedList.slice().sort((a,b)=>a.deadline<b.deadline?-1:1).map(riskSortedHtml).join(''):'');
    }
    if(riskResolved.length){
      const nP=riskResolved.filter(r=>r.how==='paid').length,nC=riskResolved.filter(r=>r.how==='cancelled').length;
      more+='<button class="rk-more" type="button" data-rkmore="done" style="--rkc:var(--blue)"><i></i><span><b>Resolved · '+riskResolved.length+'</b> in the last 3 weeks — '
        +nP+' paid · '+nC+' cancelled · '+(riskResolved.length-nP-nC)+' lapsed</span><span class="sp">'+(riskShowDone?'Hide':'Show')+'</span></button>'
        +(riskShowDone?riskResolved.slice().sort((a,b)=>String(b.on||'').localeCompare(String(a.on||''))).map(riskDoneHtml).join(''):'');
    }
  }
  const foot='<div class="rk-foot">Measured on 137 real orders: Amazon has <b>never once cancelled late</b>, but 40 of 48 died on exactly the day it said — one at 08:52 in the morning. '
    +'Re-measured 8 Sept on 20 live orders, the window is now <b>5–10 days</b> (most often 5). <b>Pay the day before the deadline.</b></div>';
  $('risk-body').innerHTML=head+kpis+warn+'<div class="rk-wrap">'+rail+'<div class="rk-list">'+list+more+'</div></div>'+foot;
}

/* ---------- the feed addresses. Never shown back, never in the app file ---------- */
function openFeeds(){sv('fd1','');sv('fd2','');$('fd1s').textContent=feeds.feed1?'Saved':'Not added';$('fd2s').textContent=feeds.feed2?'Saved':'Not added';openM('mFeeds')}
const feedOk=u=>/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec(\?[\w=&%.-]*)?$/.test(u);
async function saveFeeds(){const a=gv('fd1').trim(),b=gv('fd2').trim();if(!a&&!b)return closeM('mFeeds');if(a&&!feedOk(a)||b&&!feedOk(b))return toast('That is not a feed address. It starts with https://script.google.com/macros/s/ and ends in /exec');
  closeM('mFeeds');if(await save('risk_feeds',d=>{if(a)d.feed1=a;if(b)d.feed2=b},'Feeds saved'))riskRefresh(true)}
/* ---------- bring it all over from A2AOA. Both apps are on the same web address, so this computer can read what A2AOA saved. It only reads it ---------- */
const old=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const canBring=()=>!row('sns')&&!!old('a2a_sns_v5')||!row('risk_feeds')&&!!(old('a2a_settings_v6')||{}).riskFeed1;
async function bring(){const S=old('a2a_settings_v6')||{},D=old('a2a_sns_v5')||{},did=[];
  if(!row('sns')&&Object.keys(D).length){const acc=(old('a2a_sns_accts_v5')||NAMES).map(String),H=old('a2a_sns_handled_v5')||{};
    if(!await save('sns',x=>{x.accounts=acc;x.dates={};x.handled={};for(const a of acc){const d=D[a];if(d&&pd(d.editDay)&&pd(d.deliveryDay))x.dates[a]={editDay:isoOf(pd(d.editDay)),deliveryDay:isoOf(pd(d.deliveryDay)),notes:String(d.notes||'').slice(0,300),...(+d.eDay?{eDay:+d.eDay,dDay:+d.dDay}:{})};if(H[a]?.review)x.handled[a]={review:String(H[a].review)}}}))return;did.push(Object.keys(snsData).length+' accounts\' dates')}
  const f1=String(S.riskFeed1||'').trim(),f2=String(S.riskFeed2||'').trim();
  if(!row('risk_feeds')&&(feedOk(f1)||feedOk(f2))){if(!await save('risk_feeds',d=>{if(feedOk(f1))d.feed1=f1;if(feedOk(f2))d.feed2=f2}))return;did.push('the Risk feeds')}
  const so=old('a2a_risk_sorted_v1')||{};if(!row('risk_sorted')&&Object.keys(so).length){if(!await save('risk_sorted',d=>{for(const k in so)if(so[k]?.at)d[k]={at:so[k].at}}))return;did.push('orders you marked sorted')}
  toast(did.length?'Brought over: '+did.join(', '):'Nothing to bring over on this computer');show();riskRefresh(false)}
const bringBox=()=>canBring()?'<div class="hero cv-green" style="margin-bottom:12px"><div><div class="hero-kick">One press</div><div class="hero-t dm">Bring your dates and Risk over from A2AOA</div><div class="hero-s">It copies them into Purchases. Nothing in A2AOA is changed or deleted.</div></div><div class="hero-act"><button class="btn go" data-do="bring">Bring it over</button></div></div>':'';
/* ---------- drawing ---------- */
const POP=(id,t,b)=>`<div class="mbg" id="${id}"><div class="modal" role="dialog" aria-label="${t}"><div class="mhd"><b id="${id}-t">${t}</b><button class="mx" data-do="closeM" data-v="${id}" aria-label="Close">×</button></div><div class="mbody">${b}</div></div></div>`;
const foot=(f,id)=>`<div style="display:flex;gap:8px;margin-top:14px"><button class="btn go" style="flex:1" data-do="${f}" data-ok>Save</button><button class="btn" data-do="closeM" data-v="${id}">Cancel</button></div>`;
function build(){const h=document.createElement('div');R=h.attachShadow({mode:'open'});
  R.innerHTML=`<style>${BUYLOOK}
.mbg:not(.open){display:none}[hidden]{display:none!important}.fld{font-size:16px}
#undo{position:fixed;right:20px;bottom:24px;z-index:900;display:flex;gap:12px;align-items:center;background:var(--green-d);color:#fff;font-weight:700;padding:10px 12px 10px 16px;border-radius:12px;box-shadow:var(--shadow2)}#undo .btn{background:#fff;color:#0a0b0d}</style>
<div class="wrap"><div id="bring"></div>
<div id="p-sns" hidden><div class="pagehead"><div class="ph-l"><div class="sub">Two dates for each account. Everything else is worked out.</div></div><div class="ph-r"><button class="btn sm" data-do="openAcc">Accounts</button></div></div>
<div id="sns-hero"></div><div id="sns-sort" class="snsbar"></div><div id="sns-list"></div></div>
<div id="p-risk" hidden><div id="risk-body"></div></div><div id="oops"></div></div>
${POP('mSnsAcc','Sub &amp; Save accounts','<div id="snsacc-rows"></div><button class="btn sm" style="margin-top:8px" data-do="snsAccAdd">+ Add account</button>'+foot('saveSnsAccounts','mSnsAcc'))}
${POP('mSnsEdit','Dates',`<input type="hidden" id="snse-acc"><div class="g2"><div><label class="lbl" for="snse-add">Last add day</label><input class="fld" id="snse-add" placeholder="dd/mm" maxlength="5" inputmode="numeric"></div><div><label class="lbl" for="snse-del">Delivery day</label><input class="fld" id="snse-del" placeholder="dd/mm" maxlength="5" inputmode="numeric"></div></div><div id="snse-prev" style="margin-top:12px"></div><div style="margin-top:12px"><label class="lbl" for="snse-note">Note</label><input class="fld" id="snse-note" maxlength="300"></div>`+foot('saveSnsEdit','mSnsEdit'))}
${POP('mFeeds','Risk feeds',`<div class="empty" style="margin-bottom:12px">Leave a box empty to keep the one that is saved.</div><label class="lbl" for="fd1">BIZ01 <span id="fd1s"></span></label><input class="fld" id="fd1" type="password" autocomplete="off" placeholder="paste a new address"><label class="lbl" for="fd2" style="margin-top:12px">BIZ02 + BIZ03 <span id="fd2s"></span></label><input class="fld" id="fd2" type="password" autocomplete="off" placeholder="paste a new address">`+foot('saveFeeds','mFeeds'))}
<div id="undo" role="status" hidden></div>`;
  const DO={snsJump,setSnsSort,snsReviewed,snsArrived,openSnsEdit,saveSnsEdit,openAcc,snsAccAdd,accOff,saveSnsAccounts,riskRefresh,openFeeds,saveFeeds,bring,doUndo,closeM};
  R.addEventListener('click',e=>{const t=e.target;if(t.classList?.contains('mbg'))return t.classList.remove('open');
    const c=t.closest('[data-rkcopy]');if(c)return void navigator.clipboard.writeText(c.dataset.rkcopy).then(()=>{toast('Copied '+c.dataset.rkcopy);c.classList.add('done');setTimeout(()=>c.classList.remove('done'),1200)},()=>toast('It would not copy. Select it by hand'));
    const s=t.closest('[data-rksort]');if(s)return riskSort(s.dataset.rksort,s.dataset.un==='1');
    const m=t.closest('[data-rkmore]');if(m){if(m.dataset.rkmore==='sorted')riskShowSorted=!riskShowSorted;else riskShowDone=!riskShowDone;return show()}
    const n=t.closest('[data-rknav]');if(n){riskView=n.dataset.rknav;return show()}
    const b=t.closest('[data-do]');if(b)return void DO[b.dataset.do]?.(b.dataset.v,b.dataset.n,b);
    if(t.closest('a'))return;const o=t.closest('.rk-head')?.dataset.rkorder;if(o){riskOpen.has(o)?riskOpen.delete(o):riskOpen.add(o);show()}});
  R.addEventListener('input',e=>{if(/^snse-(add|del)$/.test(e.target.id))snsPrev()});
  R.addEventListener('keydown',e=>{const m=R.querySelector('.mbg.open');if(!m)return;if(e.key==='Escape')m.classList.remove('open');else if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();m.querySelector('[data-ok]').click()}});
  R.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.replaceWith(document.createRange().createContextualFragment(RK_PH))},true);
  return h}
/* a fault in here is written on this page. The rest of the app carries on */
function safe(f){try{f()}catch(e){console.error(e);if(R){$('p-sns').hidden=$('p-risk').hidden=true;$('oops').innerHTML='<div class="hero cv-red"><div><div class="hero-t dm">This page has a fault</div><div class="hero-s">The rest of the app still works. Send Claude a screenshot: '+esc(e.message)+'</div></div></div>'}}}
function show(){if(!R||!on)return;safe(()=>{$('oops').innerHTML='';$('bring').innerHTML=bringBox();$('p-sns').hidden=on!=='sns';$('p-risk').hidden=on!=='risk';
  if(BUY_ROWS===null){$('p-sns').hidden=$('p-risk').hidden=true;$('bring').innerHTML='';$('oops').innerHTML='<div class="hero cv-amber"><div><div class="hero-t dm">One step left</div><div class="hero-s">The database update for this page has not been run yet.</div></div></div>';return}
  if(on==='sns')renderSns();else renderRisk()})}
let bg='';function badge(){const n=count(),k=JSON.stringify(n);if(k!==bg&&loaded&&!typing()){bg=k;draw(true)}bg=k}
const count=()=>{try{return me?.is_owner&&BUY_ROWS?{sns:SNS_ACCOUNTS.filter(a=>['review','locked','lda-today'].includes(calcSns(a).status)).length,risk:riskOrders.filter(o=>riskDaysLeft(o.deadline)<=0).length}:{}}catch(e){return{}}};
/* new rows came from the database */
function loadedNow(){if(!me?.is_owner)return;try{take();if(riskReady()&&Date.now()-fetchedAt>15*6e4){fetchedAt=Date.now();riskRefresh(false)}}catch(e){console.error(e)}}
setInterval(()=>{if(loaded&&!document.hidden&&me?.is_owner&&riskReady()&&Date.now()-fetchedAt>15*6e4){fetchedAt=Date.now();riskRefresh(false)}},6e4);
return{page(k,sec){on=k;head(k==='sns'?'Sub & Save':'Risk','');if(typeof BUYLOOK==='undefined'){sec.innerHTML='<p class="note">This page did not load fully. Refresh the app. Everything else still works.</p>';return}safe(()=>{const h=R?R.host:build();if(h.parentNode!==sec)sec.replaceChildren(h)});if(at!==k){at=k;R.querySelectorAll('.mbg.open').forEach(m=>m.classList.remove('open'))}show()},loaded:loadedNow,count}})();
