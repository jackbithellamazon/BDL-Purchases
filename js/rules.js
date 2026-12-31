/* BDL Purchases - the rules: matching orders, money, dates. No page code, so it can be tested on its own */
/* BDL Purchases - the rules, with no screen and no network, so they can be tested on their own. */
const PREFIX={'Amazon UK':'Amuk','Amazon Germany':'Amg','Amazon Spain':'Ams','Amazon France':'Amf','Amazon Italy':'Ami','Amazon Netherlands':'Amn','Bosch':'Bosch','Currys':'Currys','Joybuy':'Joyb','Philips':'Phil','Costco':'Cost','AO':'AO','Logitech':'Logg','Stanley':'Stan','Richer Sounds':'RiSo','Argos':'Arg','MyHenry':'Henry','Mifarma':'Mifa','Qogita':'Qog','Superdrug':'Supd','Smyths':'Smyths','Hoover':'Hoov','John Lewis':'JohnL','Iherb':'Iherb','Nespresso':'Nes','motorola':'Moto','Tesco':'Tesco','Huawei':'Huaw','EE':'EE'};
const PROV={'Jack':'Jac','VA-A':'VAA','VA-S':'VAS','FFB':'FFB','Replen':'Repl','PS':'PS','THC':'THC','TFTJ':'TFTJ'};
const MARKET={UK:'Amazon UK',DE:'Amazon Germany',IT:'Amazon Italy',FR:'Amazon France',ES:'Amazon Spain',NL:'Amazon Netherlands'};
/* buy price for one: gift card % off, then always UP to the next penny. The spend itself never changes */
const GIFT={'Currys':6,'Argos':6,'John Lewis':4},buyEach=(spend,qty,pct=0)=>Math.ceil(+(spend*(100-pct)/qty).toFixed(6)-1e-6)/100;
/* which tab an order starts on: what you did last time with that shop, then how the 2026 sheet had it. You can always change it */
const OA=/^(currys|argos|hoover|mifarma|shark|bosch|johnlewis|myhenry|iherb|ao|nespresso|henry|ninja|huawei|holland(and)?barrett|stanley|logitech|smyths|richersounds|philips|vax|tassimo|gillette|skinnyfoodco|oneplus|overclockers|jbl|motorola|boots|markselectrical|nintendo|tefal|sportsdirect|delonghi|appliancesdirect|samsung|sodastream|very|notino|joybuy|ee|costco|qogita)(uk|direct|business|couk|com)?$/,shopKey=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const startTab=(x,lines)=>{const k=shopKey(x.shop),was=k&&lines.filter(l=>!l.removed&&shopKey(l.bought_from)===k).sort((a,b)=>b.id-a.id)[0];return was?was.tab:OA.test(k)||!/^(Sales@|BDL Account)$/.test(x.inbox)?'oa':'plub'};
const r2=n=>Math.round((+n+Number.EPSILON)*100)/100;
const num=v=>{const n=parseFloat(String(v??'').replace(/[£€,\s]/g,''));return isFinite(n)?n:0};
const money=v=>{const s=String(v??'').trim();return /^£?\s*(\d{1,3}(,\d{3})+|\d+)?(\.\d{1,4})?$/.test(s)&&/\d/.test(s)?num(s):NaN};
/* 02/01/2027 10:15 or 2027-01-02 -> 2027-01-02, else '' */
function isoDay(s){s=String(s||'');let m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);let y,mo,d;if(m)[,d,mo,y]=m;else if((m=s.match(/^(\d{4})-(\d\d)-(\d\d)/)))[,y,mo,d]=m;else return '';
  const t=new Date(Date.UTC(+y,mo-1,+d));return +y>=2020&&+y<2100&&t.getUTCFullYear()===+y&&t.getUTCMonth()===mo-1&&t.getUTCDate()===+d?t.toISOString().slice(0,10):''}
const qOf=iso=>iso.slice(0,4)+'-Q'+Math.ceil(+iso.slice(5,7)/3);
/* Amuk_239.99_01106_350_TFTJ_01 = shop, price, day+month+last digit of the year, min, provider, units */
function skuFor(l,used=new Set()){const pre=PREFIX[String(l.bought_from||'').trim()]||String(l.bought_from||'').replace(/[^A-Za-z0-9]/g,'').slice(0,5),pv=PROV[l.provider]||'';
  if(!pre||!pv||!l.ordered_on||!(l.qty>0))return '';const[y,m,d]=l.ordered_on.split('-');
  for(let i=0;i<500;i++){const s=`${pre}_${r2(l.buy_price)}_${d}${m}${y.slice(-1)}_${r2(l.min_price)}_${pv}${i||''}_${String(l.qty).padStart(2,'0')}`;if(!used.has(s.toLowerCase()))return s}return ''}
/* what a line counts as spend, after cancels and refunds. Never below zero, never taken off twice. */
const counts=l=>l.removed?0:r2(Math.max(0,Math.min(+l.spend*(1-l.cancelled_qty/l.qty),+l.spend-l.refunded)));
const listPrice=min=>+min>0?r2(min*1.3):null;
const words=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
/* the same name, or one the shop cut short with dots. "Options Belgian" and "Options Mint" are two products, however alike they start */
const cutOff=s=>/(\.\.\.|…)\s*$/.test(String(s||''));
const alike=(a,b)=>{const x=words(a),y=words(b);if(!x||!y)return false;if(x===y)return true;const[s,l,raw]=x.length<y.length?[x,y,a]:[y,x,b];return cutOff(raw)&&s.length>=6&&l.startsWith(s)};
const same=(a,b)=>a.asin&&b.asin?a.asin.toUpperCase()===b.asin.toUpperCase():alike(a.item??a.name,b.item??b.name);
/* bot cards -> one entry per product per order, sorted into what a person has to do */
const daysTo=(a,b)=>a&&b?Math.round((Date.parse(b)-Date.parse(a))/864e5):0;
const LATE={normal:12,sns:38}; /* days. Real orders, Oct to Dec 2026: 95% of normal ones went within 11 days, S&S within 35 */
/* the £ really paid for an order in euros, typed by hand and kept by order number. "20 + 31.84" is fine when the card was charged twice */
const payKey=o=>String(o||'').toUpperCase().replace(/[\s#]/g,'');
const paidVal=v=>{const s=String(v??'').trim();if(!s)return null;const n=s.split('+').map(money);return n.some(isNaN)?NaN:r2(n.reduce((a,b)=>a+b,0))};
/* what one product of an order came to in the shop's own money */
const worth=g=>{const m=new Map();let d=0;for(const c of g.cards){const v=num(c.qty)*num(c.price);if(c.kind==='Dispatched')d+=v;else m.set(c.email_id||c.key,(m.get(c.email_id||c.key)||0)+v)}return Math.max(0,...m.values())||d};
/* one £ figure shared over the products by their euro prices, to the penny, so the shares always add up to it. null = the emails do not say enough */
function shares(paid,gs){if(gs.length===1)return[paid];const w=gs.map(worth),t=w.reduce((a,b)=>a+b,0);if(w.some(x=>!(x>0)))return gs.map(()=>null);const p=Math.round(paid*100);let run=0,done=0;return w.map(x=>{run+=x;const upto=Math.round(p*run/t),v=upto-done;done=upto;return v/100})}
/* a £ typed in before its order email has come */
const paidWaiting=(paid,cards,lines)=>paid.filter(p=>p.paid!=null&&!cards.some(c=>payKey(c.order_no)===p.order_no)&&!lines.some(l=>!l.removed&&payKey(l.order_no)===p.order_no));
/* Amazon sometimes packs two orders in one box, and the email only shows one of the two numbers. The other order: same account, same product, bought on or before that day and never sent by itself */
function boxMate(o,a,inbox,day,extra,by,live){const found=[];
  for(const[k,cs]of by){if(k===o||k[0]==='?')continue;const P=cs.filter(c=>c.inbox===inbox&&same(c,a)),ord=P.filter(c=>c.kind==='Order'||c.kind==='S&S');if(!ord.length||P.some(c=>c.kind==='Dispatched')||cs.some(c=>c.kind==='Cancelled'&&(!c.item||same(c,a))))continue;
    const d=isoDay(ord[0].email_date),ago=daysTo(d,day);if(!d||ago<0||ago>45)continue;const m=ord.reduce((m,c)=>m.set(c.email_id||c.key,(m.get(c.email_id||c.key)||0)+num(c.qty)),new Map());found.push({o:k,ago,exact:Math.max(...m.values())===extra})}
  for(const l of live)if(l.order_no&&l.order_no!==o&&l.account===inbox&&l.stage==='Ordered'&&!(l.cancelled_qty>=l.qty)&&same(l,a)&&!by.has(l.order_no)){const ago=daysTo(l.ordered_on,day);if(ago>=0&&ago<=45)found.push({o:l.order_no,ago,exact:l.qty/(l.pack||1)===extra})}
  return found.sort((p,q)=>q.exact-p.exact||p.ago-q.ago)[0]||null}
const bare=c=>!c.asin&&!num(c.qty)&&/^(Order .+ (sent|delivered)|Parcel from .+)$/.test(c.item||'');
/* Amazon gives a pound or two back when a parcel is late. The goods are still coming, so it is not a cancelled order. A big one is still shown to a person */
const lateGift=c=>c.kind==='Refund'&&/\((?:item )?shipped late\)/i.test(c.notes||'')&&num(c.order_total)>0&&num(c.order_total)<=20;
function queue(cards,lines,today='',paid=[]){cards=cards.filter(c=>!lateGift(c));const boxes=[];const PAID=new Map(paid.filter(p=>p.paid!=null).map(p=>[p.order_no,+p.paid]));const live=lines.filter(l=>!l.removed),by=new Map(),out={ready:[],waiting:[],failing:[],back:[],gone:[],odd:[],more:[]};
  for(const c of cards){const o=c.order_no||'?'+c.key;(by.get(o)||by.set(o,[]).get(o)).push(c)}
  /* a PayPal receipt whose shop email came later, under another number: say which order it is. It is never taken off by itself */
  const used=new Set(),paidFor=c=>{if(c.kind!=='PayPal receipt'||!num(c.order_total))return[];const near=cards.filter(x=>x.kind==='Order'&&x.order_no&&x.shop===c.shop&&num(x.order_total)===num(c.order_total)&&Math.abs(daysTo(isoDay(x.email_date),isoDay(c.email_date)))<=3&&!used.has(x.order_no)),m=near.find(x=>c.order_no&&(x.notes||'').includes('payment '+c.order_no))||near[0];if(!m)return[];used.add(m.order_no);return['This looks like the payment for order '+m.order_no+', which is already in. Do not add it again']};
  for(const[o,cs]of by){const prod=cs.filter(c=>c.kind==='Order'||c.kind==='Dispatched'||c.kind==='S&S'),neg=cs.filter(c=>(c.kind==='Cancelled'||c.kind==='Refund')&&c.status!=='ignored'),pay=cs.filter(c=>c.kind==='Payment problem'&&c.status!=='ignored'),on=live.filter(l=>l.order_no&&l.order_no===o||cs.some(c=>c.line_id&&c.line_id===l.id));
    const open=neg.filter(c=>!c.status);
    if(on.length&&open.length)out.back.push({order_no:o,lines:on,cards:open,inbox:open[0].inbox});
    const groups=[],asins=new Set(prod.filter(c=>c.asin).map(c=>c.asin.toUpperCase()));
    const apart=(g,c)=>g.cards.some(y=>y!==c&&y.email_id&&y.email_id===c.email_id&&y.kind===c.kind&&words(y.item)!==words(c.item)&&!(y.asin&&c.asin&&y.asin.toUpperCase()===c.asin.toUpperCase())); /* two names in one email are two products */
    /* "Order 123 sent" has no product in it. When the order's products are known it belongs to them, and is not another thing to buy */const better=prod.filter(c=>c.kind==='Order'&&/USE THIS ROW/.test(c.notes||'')).pop(),old=better?prod.filter(c=>c.kind==='Order'&&c.email_id!==better.email_id&&!cs.some(x=>x.key===c.key&&x.status==='added')):[]; /* the shop wrote twice about one order and the second email says more: the first one goes along with it */
    const real=prod.some(c=>!bare(c)),tail=real?prod.filter(c=>bare(c)||old.includes(c)):[];
    for(const c of prod.filter(c=>!tail.includes(c)).sort((a,b)=>(b.asin?1:0)-(a.asin?1:0))){const fit=groups.filter(x=>x.cards.some(y=>same(y,c))&&!apart(x,c));let g=asins.size===1&&groups[0]&&!prod.some(x=>!x.asin&&!prod.some(y=>y.asin&&alike(x.item,y.item)))&&!apart(groups[0],c)?groups[0]:fit[0];
      if(!g)groups.push(g={cards:[]});if(!c.asin&&fit.length>1)fit.forEach(x=>x.mixed=1);g.cards.push(c)}if(groups[0])groups[0].cards.push(...tail);
    for(const g of groups)g.cards.sort((a,b)=>prod.indexOf(a)-prod.indexOf(b));groups.sort((a,b)=>prod.indexOf(a.cards[0])-prod.indexOf(b.cards[0]));
    let shown=0;const pd=PAID.get(payKey(o)),sh=pd===undefined?null:shares(pd,groups);
    /* already on the sheet, and a later email says there are more units than the line has: another parcel. A person is asked, nothing is added by itself */
    for(const g of groups){const G=g.cards,op=G.filter(c=>!c.status);if(!op.length||G.some(c=>c.status==='ignored'))continue;const a=G.find(c=>c.asin)||G[0],mine=on.filter(l=>G.some(c=>c.status==='added'&&c.line_id===l.id)||same(l,{asin:a.asin,item:a.item}));if(!mine.length)continue;
      const per=G.filter(c=>c.kind!=='Dispatched').reduce((m,c)=>m.set(c.email_id||c.key,(m.get(c.email_id||c.key)||0)+num(c.qty)),new Map()),off=cs.filter(c=>c.kind==='Cancelled'&&(groups.length===1||!c.item||same(c,a))).reduce((n,c)=>n+num(c.qty),0),want=Math.max(0,Math.max(0,...per.values())-(on.some(x=>x.cancelled_qty)?0:off))||G.filter(c=>c.kind==='Dispatched').reduce((n,c)=>n+num(c.qty),0),l=mine.find(x=>!x.in_amz)||mine[0],pack=l.pack||1,extra=want-mine.reduce((n,x)=>n+x.qty,0)/pack;if(!(extra>0))continue;
      const src=op.find(c=>num(c.price)),gb=src&&(src.currency||'GBP')==='GBP';out.more.push({order_no:o.startsWith('?')?'':o,item:l.name,name:l.name,asin:l.asin,inbox:G[0].inbox||'',line:l,lines:mine,want:Math.round(want*pack),units:Math.max(1,Math.round(extra*pack)),spend:gb?r2(num(src.price)*extra):/^Amazon (?!UK)/.test(l.bought_from||'')?null:r2(l.spend/l.qty*extra*pack),keys:op.map(c=>c.key),only:op.some(c=>c.only_owner),checks:[]})}
    for(const g of groups){const G=g.cards;if(!G.some(c=>!c.status)||G.some(c=>c.status==='ignored'||c.status==='added'&&live.some(l=>l.id===c.line_id)))continue; /* already dealt with: a later email never brings it back */
      const a=G.find(c=>c.asin)||G.find(c=>!old.includes(c)&&!bare(c))||G[0],ord=G.filter(c=>c.kind!=='Dispatched'&&!old.includes(c)),dis=G.filter(c=>c.kind==='Dispatched');
      if(on.some(l=>same(l,{asin:a.asin,item:a.item})))continue;
      const f=G[0],uk=!f.shop||/^(UK|Amazon UK|\?|COM)$/i.test(f.shop),perMail=ord.reduce((m,c)=>m.set(c.email_id||c.key,(m.get(c.email_id||c.key)||0)+num(c.qty)),new Map()),asked=Math.max(0,...perMail.values()),sent=dis.reduce((n,c)=>n+num(c.qty),0);
      /* no order email (S&S, or ordered before the bots): a "payment declined" email has the whole order's total, and total / price each gives how many */
      const alone=groups.length===1,due=alone&&!ord.length?Math.max(0,...pay.map(c=>num(c.order_total))):0,one1=num((dis.find(c=>num(c.price))||{}).price),guess=due&&one1&&Math.abs(due/one1-Math.round(due/one1))<.02?Math.round(due/one1):0,qty=asked||Math.max(sent,guess)||0,done=cs.filter(c=>(c.kind==='Cancelled'||c.kind==='Refund')&&c.status==='ignored'&&(groups.length===1||!c.item||same(c,a)));
      const cx0=neg.filter(c=>groups.length===1||same(c,a)),p1=num((dis.find(c=>num(c.price))||ord.find(c=>num(c.price))||{}).price),all1=qty*p1||(groups.length===1?Math.max(0,...ord.map(c=>num(c.order_total)),...dis.map(c=>num(c.order_total))):0),bit=c=>{const v=num(c.order_total),n=num(c.qty),w=n&&p1?n*p1*.5:all1*.95;return c.kind==='Refund'&&v>0&&w>0&&v<w},bits=cx0.filter(bit),cx=cx0.filter(c=>!bit(c)),cq=cx.reduce((n,c)=>n+(num(c.qty)||0),0),part=cx.length&&qty&&cq&&cq<qty;
      const src=dis.find(c=>num(c.price))||ord.find(c=>num(c.price))||f,each=num(src.price),cur=src.currency||(/^(DE|FR|IT|ES|NL|Amazon (Germany|France|Italy|Spain|Netherlands))$/i.test(f.shop||'')?'EUR':'GBP'),parcels0=dis.length&&dis.every(c=>num(c.order_total))?r2(dis.reduce((n,c)=>n+num(c.order_total),0)):0,/* each email showing the whole order's total instead of its own parcel: more than the units could cost, so count it once */parcels=parcels0&&one1&&parcels0>one1*sent*1.03+5?Math.max(...dis.map(c=>num(c.order_total))):parcels0,ts=String(sent===qty&&parcels?parcels:ord.length?ord[0].order_total||'':due&&guess===qty?due:dis.length===1?dis[0].order_total||'':parcels||''),tot=num(ts);
      const od=ord.map(c=>isoDay(c.email_date)).filter(Boolean).sort()[0],any=G.map(c=>isoDay(c.email_date)).filter(Boolean).sort()[0]||'';
      const eur=cur!=='GBP',mine=eur&&sh?sh[groups.indexOf(g)]:undefined,one=groups.length===1&&!/2\+ ORDERS/.test(G.map(c=>c.notes).join()),free=one&&/\d/.test(ts)&&tot===0;
      const it={order_no:o.startsWith('?')?'':o,inbox:f.inbox||'',shop:MARKET[(f.shop||'UK').toUpperCase()]||f.shop,asin:a.asin||'',item:a.item||'',qty,sent,asked,each,currency:cur,spend:free?r2(qty*.01):eur?mine??null:r2(one&&tot?tot:each*qty)||null,ordered_on:od||any,sureDate:!!od,
        sns:G.some(c=>c.kind==='S&S'||/\bS&S\b/.test(c.notes||'')),keys:G.filter(c=>!c.status).map(c=>c.key),only:G.some(c=>c.only_owner&&!c.status),dispatched:dis.length>0,cancelled:cq,pics:[...new Set(G.flatMap(c=>String(c.notes||'').match(/https:\/\/[a-z0-9-]+\.file\.temu\.com\/[^\s"'<>]+/gi)||[]))].slice(0,6),payment:pay.some(c=>!c.status)&&!dis.length,
        eur,paid:eur&&pd!==undefined?pd:null,many:groups.length,checks:[]};
      if(/^(\?|COM)$/i.test(f.shop||''))it.checks.push('Not sure which Amazon site');if(!it.asin&&!it.pics.length)it.checks.push('No ASIN in the email');if(!qty&&!it.pics.length)it.checks.push('No quantity in the email');if(it.keys.length&&(od||any)<'2027-03-01'&&G.some(c=>!c.status&&c.seen_26===false))it.checks.push('Not checked against the 2026 sheet yet. That takes about 10 minutes');if(!od)it.checks.push('No order email, so the date is the dispatch date'+(guess===qty&&guess>sent?' and the quantity comes from the total':G.some(c=>/^DELIVERED/.test(c.notes||''))?', and the quantity is only what has come so far':sent&&!guess?', and the quantity is only what has been sent so far':''));
      const over=!dis.length?0:asked?sent-asked:prod.some(c=>c.kind==='Order')?sent:0;
      if(over>0){const mate=boxMate(o,{asin:a.asin,item:a.item},f.inbox,isoDay(dis[dis.length-1].email_date),over,by,live),n=over+(over===1?' is':' are');
        if(mate){it.box=mate.o;boxes.push([mate.o,a,o]);it.checks.push(asked?'Two orders in one box? '+sent+' were sent but you ordered '+asked+' on this number. The other '+n+' probably order '+mate.o+', so check it on Amazon':'Two orders in one box? This product was not on this order. It is probably order '+mate.o+', so check it on Amazon')}
        else if(asked)it.checks.push(sent+' were sent but you ordered '+asked+' on this number, so check it on Amazon')}
      if(sent&&sent<qty&&dis.length)it.checks.push(sent+' of '+qty+' dispatched so far');if(part)it.checks.push(cq+' cancelled');for(const c of bits)it.checks.push((/^[\u00A3\u20AC]/.test(c.order_total)?c.order_total:'\u00A3'+c.order_total)+' was refunded on this order. The rest still counts, so check what it was for');if(!it.pics.length&&!eur&&it.spend==null)it.checks.push('No price in the email');if(it.pics.length)it.checks.push('Temu shows what you bought as a picture, so type it in');else if(/CHECK/.test(G.filter(c=>!old.includes(c)).map(c=>c.notes).join()))it.checks.push('The bot was not sure about this one');
      if(g.mixed)it.checks.push('Two products here have nearly the same name, so check which one and how many');for(const k of new Set(done.map(c=>c.kind)))it.checks.push(k==='Refund'?'This order had a refund email':'This order had a cancelled email');
      if(G.some(c=>c.sib26&&!c.status))it.checks.push('This order number is already on your 2026 sheet, so check it there before you approve this');else if(/already on the 2026 sheet/.test(G.map(c=>c.notes).join()))it.checks.push('Part of this order is already on the 2026 sheet, so check this one is not');
      if(free)it.checks.push('Free order, so 1p each like your sheet');else if(eur&&pd===undefined)it.checks.push('In euros, so type the £ you paid'+(groups.length>1?' for the whole order':''));
      else if(eur&&mine==null)it.checks.push('You paid £'+pd.toFixed(2)+' for the whole order. The emails do not say how to share it, so type this one yourself');
      else if(eur&&groups.length>1)it.checks.push('Its share of the £'+pd.toFixed(2)+' you paid, split by the prices in the email');
      if(eur&&cur==='EUR'&&pd!==undefined&&!free){const t=one&&tot?tot:groups.reduce((n,x)=>n+worth(x),0),k=t?pd/t:0;if(t&&(k<.7||k>1.1))it.checks.push('£'+pd.toFixed(2)+' looks wrong for €'+t.toFixed(2)+', so check it')}
      const need=uk||it.sns,arr=G.map(c=>String(c.notes||'').match(/arrives (\d{1,2}) (\w{3})/i)).find(Boolean);it.sub=it.sns||!!arr;it.days=daysTo(it.ordered_on,today);it.late=need&&!dis.length&&!(cx.length&&!part)&&it.days>(it.sub?LATE.sns:LATE.normal);shown++;
      if(it.late)it.checks.push('Ordered '+it.days+' days ago and no dispatch email. '+(it.sub?'Late even for S&S, so check it on Amazon':'Fine if it is S&S, otherwise check it on Amazon'));
      if(/^Parcel from /.test(it.item)&&G.every(bare)){it.checks=['A parcel, not an order. '+(G.map(c=>c.notes).filter(Boolean)[0]||'The email does not say which order it is')];out.odd.push(it)}else if(cx.length&&!part)out.gone.push(it);else if(it.payment)out.failing.push(it);else if(need&&!dis.length)out.waiting.push(it);else out.ready.push(it)}
    if(!shown&&!on.length&&!prod.length)for(const c of cs)if(!c.status&&c.kind!=='Cancelled'&&c.kind!=='Refund'&&!(c.kind==='Payment problem'&&neg.length))(c.kind==='Payment problem'?out.failing:out.odd).push({order_no:o.startsWith('?')?'':o,inbox:c.inbox,shop:MARKET[(c.shop||'UK').toUpperCase()]||c.shop,asin:c.asin||'',item:c.item||c.kind,qty:num(c.qty),keys:[c.key],kind:c.kind,checks:paidFor(c),notes:c.notes||'',ordered_on:isoDay(c.email_date)})}
  for(const[b,a,o]of boxes)for(const x of[...out.waiting,...out.ready,...out.failing])if(x.order_no===b&&same(x,a)){x.box=o;x.checks.unshift('Probably came in the same box as order '+o+', so check it on Amazon')}
  for(const x of out.failing){const n=daysTo(x.ordered_on,today);x.old=!x.order_no||n>7;if(x.order_no&&n>7)x.checks.push('Ordered '+n+' days ago and nothing since, so check it on Amazon')}
  const nw=(a,b)=>b.ordered_on.localeCompare(a.ordered_on);out.ready.sort(nw);out.waiting.sort((a,b)=>b.late-a.late||nw(a,b));out.failing.sort(nw);return out}
/* the last line like this one: same ASIN, or the same product name from the same shop. Its case size and your name for it are used again */
function lastLike(x,cards,lines){const live=lines.filter(l=>!l.removed),top=a=>a.sort((p,q)=>q.id-p.id)[0]||null;if(x.asin)return top(live.filter(l=>l.asin===x.asin));if(!x.item)return null;
  const mk=s=>MARKET[String(s||'UK').toUpperCase()]||s,ids=new Set(cards.filter(c=>c.status==='added'&&c.line_id&&mk(c.shop)===x.shop&&words(c.item)===words(x.item)).map(c=>c.line_id));return top(live.filter(l=>ids.has(l.id)))}
/* order numbers. Copying from a page can bring hidden marks, spaces or long dashes with it, and then nothing matches */
const AMZNO=/^#?(\d{3}|[A-Z]\d{2})-\d{7}-\d{7}$/i,isAmz=s=>/^amazon/i.test(String(s||'').trim());
function cleanNo(v,shop){let s=String(v??'').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g,'').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/\s+/g,' ').trim();const t=s.replace(/ /g,'').replace(/-+/g,'-');if(AMZNO.test(t))return t;
  if(isAmz(shop)&&/^\d{17}$/.test(t))return t.slice(0,3)+'-'+t.slice(3,10)+'-'+t.slice(10);return s}
const oddNo=(no,shop)=>{const s=cleanNo(no,shop);return!!s&&!AMZNO.test(s)&&(isAmz(shop)||/^#?\d{3}-\d{5,9}-\d{5,9}$/.test(s))};
/* the same Amazon order cannot belong to two accounts. Shop numbers are left out, because a guest order is allowed to come to any inbox */
const byNo=new WeakMap(),noMap=lines=>{let m=byNo.get(lines);if(!m){m=new Map();for(const x of lines)if(!x.removed&&x.account&&AMZNO.test(x.order_no||'')){const k=payKey(x.order_no);(m.get(k)||m.set(k,[]).get(k)).push(x)}byNo.set(lines,m)}return m};
const otherAcc=(l,lines)=>AMZNO.test(l.order_no||'')&&l.account?(noMap(lines).get(payKey(l.order_no))||[]).find(x=>x.id!==l.id&&x.account!==l.account)||null:null;
/* an ASIN is B0 and 8 more, or a book number */
const badAsin=a=>!!a&&!/^(B0[A-Z0-9]{8}|\d{9}[\dX])$/i.test(String(a).trim());
/* the SKU says the shop, price, date, provider and units again. Profit by provider is read from it, so it must say the same as the line. Once it is on Amazon it cannot change, so it is left alone */
function skuOdd(l){const s=String(l.sku||'').trim();if(l.tab!=='oa'||!s||/^gated$/i.test(s)||l.in_amz)return '';const p=s.split('_'),pv=PROV[l.provider];if(p.length!==6||!/^\d+(\.\d+)?$/.test(p[1])||!/^\d{4,6}$/.test(p[2])||!/^\d+$/.test(p[5]))return 'The SKU looks wrong';
  const[,m,d]=String(l.ordered_on||'').split('-'),no=[];if(pv&&p[4].replace(/\d+$/,'').toLowerCase()!==pv.toLowerCase())no.push('provider');if(+p[5]!==+l.qty)no.push('units');if(Math.abs(+p[1]-l.buy_price)>.011)no.push('price');if(d&&p[2].slice(0,4)!==d+m)no.push('date');
  return no.length?'The SKU does not match the '+no.join(' and '):''}
/* more units on the lines than the shop's emails say were ordered: the same order has been counted twice */
const byCard=new WeakMap(),cardMap=cards=>{let m=byCard.get(cards);if(!m){m=new Map();for(const c of cards)if(c.order_no&&c.asin&&num(c.qty)&&c.status!=='ignored'&&/^(Order|Dispatched|S&S)$/.test(c.kind)){const k=payKey(c.order_no)+'|'+c.asin.toUpperCase();(m.get(k)||m.set(k,[]).get(k)).push(c)}byCard.set(cards,m)}return m};
const byOrd=new WeakMap(),ordMap=lines=>{let m=byOrd.get(lines);if(!m){m=new Map();for(const x of lines)if(!x.removed&&x.order_no&&x.asin){const k=payKey(x.order_no)+'|'+x.asin.toUpperCase();m.set(k,(m.get(k)||0)+x.qty/(x.pack||1))}byOrd.set(lines,m)}return m};
function tooMany(l,lines,cards){if(!cards||!l.order_no||!l.asin)return '';const k=payKey(l.order_no)+'|'+l.asin.toUpperCase(),cs=cardMap(cards).get(k);if(!cs)return '';const per=new Map();let d=0;for(const c of cs)if(c.kind==='Dispatched')d+=num(c.qty);else per.set(c.email_id||c.key,(per.get(c.email_id||c.key)||0)+num(c.qty));
  const n=Math.max(d,0,...per.values()),have=Math.round(ordMap(lines).get(k)||0);return n&&have>n?'The emails say '+n+(n===1?' unit':' units')+', the lines for this order have '+have:''}
/* the shop as it is always written, so "mifarma" and "Mifarma " are one shop. near: one or two letters out, like Gillete */
const shopAs=(v,known)=>{const s=String(v||'').replace(/\s+/g,' ').trim(),k=shopKey(s);return s&&known.find(x=>x===s)||known.find(x=>shopKey(x)===k&&k)||s};
const gap=(a,b)=>{let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(r[j]+1,q[j-1]+1,r[j-1]+(a[i-1]===b[j-1]?0:1));r=q}return r[b.length]};
const shopNear=(v,known)=>{const k=shopKey(v);if(k.length<5||known.some(x=>shopKey(x)===k))return '';return known.find(x=>{const y=shopKey(x);return y.length>4&&Math.abs(y.length-k.length)<3&&gap(k,y)<=(k.length>7?2:1)})||''};
/* units x price against the spend. A gift card makes the price smaller and not the spend, so its exact % is fine. A penny a unit is rounding */
const addsUp=l=>{const d=Math.abs(l.buy_price*l.qty-l.spend);return d<=Math.max(1,l.spend*.02,l.qty*.01)||l.tab==='oa'&&[4,5,6,7,8,10].some(g=>Math.abs(buyEach(l.spend,l.qty,g)-l.buy_price)<.0101)};
/* things wrong with a line, in plain words */
function faults(l,lines,cards){const f=[];if(l.removed)return f;if(l.cancelled_qty>=l.qty)return f;
  if(!l.sku&&l.tab!=='plub')f.push('No SKU');if(l.tab==='oa'&&!l.asin)f.push('No ASIN');if(!l.order_no)f.push('No order number');if(!l.account)f.push('No account');if(l.tab==='oa'&&!l.provider)f.push('No provider');
  if(!addsUp(l))f.push('Units and price do not add up to the spend');if(l.tab!=='plub'&&badAsin(l.asin))f.push('The ASIN looks wrong');const so=skuOdd(l),tm=tooMany(l,lines,cards);if(so)f.push(so);if(tm)f.push(tm);
  if(l.order_no&&l.asin&&lines.some(x=>x.id!==l.id&&!x.removed&&x.order_no===l.order_no&&x.asin===l.asin&&x.provider===l.provider)&&!tm)f.push('Same order is on twice');
  if(oddNo(l.order_no,l.bought_from))f.push('Order number looks wrong');const oa=otherAcc(l,lines);if(oa)f.push('Same order number is on '+oa.account+' too');return f}
/* ---- invoices ---- */
const HOWS={emailed:'Comes by email',download:'Download it',ask:'Email the shop',form:'Website form',chat:'Live chat',paper:'Paper receipt',unsure:'Not sure yet'},CHASE=10;
/* the ways a person can ask, and what to try if the first way fails */
const VIAS={email:'Email',form:'Website form',chat:'Live chat',phone:'Phone'},BACKUPS={ask:'Email the shop',form:'Website form',chat:'Live chat',phone:'Ring them',download:'Download it',emailed:'Look in the inbox',paper:'Paper receipt'};
const shopOf=(name,S)=>{const k=shopKey(name);return S.find(s=>s.key===k)||S.find(s=>(s.also||[]).includes(k))||null};
/* BDL and Sales@ send their own. Anything else (Guest, in person) goes from BDL */
const askFrom=l=>/^sales/i.test(l.account)?'Sales@':'BDL Account';
/* only Becki can open Sales@, so an order placed from there is Becki's to ask about. It goes by the order, never by the shop. Jack's shops stay Jack's */
const whoAsks=o=>o.sup?.who==='Jack'?'Jack':o.from==='Sales@'&&!/^amazon/.test(o.key)&&['ask','form','chat','emailed','unsure'].includes(o.how)?'Becki':'Sarah';
/* one entry per order with no invoice, and where it is up to: early, due, ready, sending, stuck, failed, asked, chase */
function missing(lines,S,asks,today,now=Date.now()){const by=new Map();
  for(const l of lines){if(l.removed||l.invoice_url||l.invoice_na||l.cancelled_qty>=l.qty)continue;const sup=shopOf(l.bought_from,S),k=(sup?sup.key:shopKey(l.bought_from))+'|'+(l.order_no?l.order_no+'|'+l.account:'#'+l.id);
    const o=by.get(k)||by.set(k,{k,shop:sup?sup.name:l.bought_from||'No shop',key:sup?sup.key:shopKey(l.bought_from),sup,order_no:l.order_no,account:l.account,from:askFrom(l),lines:[],spend:0,ordered_on:l.ordered_on}).get(k);
    o.lines.push(l);o.spend=r2(o.spend+counts(l));if(l.ordered_on<o.ordered_on)o.ordered_on=l.ordered_on}
  for(const o of by.values()){o.days=daysTo(o.ordered_on,today);o.how=o.sup?o.sup.how:'unsure';o.who=whoAsks(o);
    const ld=+(o.sup?.last_days||0);o.last=ld?new Date(Date.parse(o.ordered_on+'T12:00:00Z')+ld*864e5).toISOString().slice(0,10):'';o.left=ld?ld-o.days:null;
    const mine=asks.filter(x=>x.state!=='stopped'&&o.lines.some(l=>x.line_ids.map(Number).includes(+l.id))).sort((x,y)=>y.id-x.id),a=mine[0]||null;o.ask=a;o.asked=mine.filter(x=>x.state==='sent').length;
    const mins=t=>t?(now-Date.parse(t))/6e4:0;
    o.state=!a?(o.days>=(o.sup?o.sup.wait_days:7)?'due':'early'):a.state==='sent'?(mins(a.sent_at)>=CHASE*1440||o.left!==null&&o.left<=3&&mins(a.sent_at)>=2*1440?'chase':'asked'):a.state==='sending'?(mins(a.claimed_at)>15?'stuck':'sending'):a.state;
    /* asked, reminded, still nothing: it stops being Sarah's and goes to Jack */
    if(o.state==='chase'&&o.asked>+(o.sup?.chasers??1)){o.state='jack';o.who='Jack'}}
  return[...by.values()].sort((x,y)=>x.ordered_on.localeCompare(y.ordered_on)||x.k.localeCompare(y.k))}
/* a shop with a last day: the nearest one comes first, then the rest, then the ones already past it */
const dueRank=o=>o.left===null||o.left===undefined?1000:o.left>=0?o.left:2000-o.left;
const TODO=['due','chase','jack','failed','stuck'],ASKABLE=['due','chase','jack','failed'],WAITING=['ready','sending','asked'];
/* the words of a request. {shop} {orders} {dates} are filled in */
/* a reminder says so, and says when we asked before */
function askWords(words,list){const nos=[...new Set(list.map(o=>o.order_no).filter(Boolean))],day=d=>d.split('-').reverse().join('/');
  const orders=list.map(o=>'- '+(o.order_no||'no order number')+', ordered '+day(o.ordered_on)).join('\n');
  const again=list.every(o=>/^(chase|jack)$/.test(o.state)&&o.ask?.sent_at),was=again?[...new Set(list.map(o=>o.ask.sent_at))].sort()[0]:'',nudge=b=>{if(!again)return b;const say='We asked for this on '+day(was.slice(0,10))+' and it has not come yet.',i=b.indexOf('\n\n');return i>0&&i<60?b.slice(0,i)+'\n\n'+say+b.slice(i):say+'\n\n'+b};
  return{subject:(again?'Reminder: ':'')+'VAT invoice request, order '+(nos.slice(0,3).join(', ')||day(list[0].ordered_on))+(nos.length>3?' and '+(nos.length-3)+' more':''),body:nudge(String(words||'')).replace(/\{shop\}/g,()=>list[0].shop).replace(/\{orders\}/g,()=>orders)}}
/* minutes spent asking since a day. One box left open all afternoon counts as 20 minutes at most */
const askTime=(asks,from)=>{const L=asks.filter(a=>a.state==='sent'&&a.opened_at&&String(a.sent_at)>=from);return{n:L.length,mins:Math.round(L.reduce((n,a)=>n+Math.max(0,Math.min(20,(Date.parse(a.sent_at)-Date.parse(a.opened_at))/6e4)),0))}};
/* ---- order emails ---- */
/* rows of one order -> a short story. The same thing again with nothing new in between is one line with a count */
const TONE={Refund:'g',Delivered:'g',Cancelled:'y','Payment problem':'r','Delivery problem':'r','Not sure':'y'};
function storyOf(rows){const by=new Map();for(const r of rows){const k=r.email+'';(by.get(k)||by.set(k,[]).get(k)).push(r)}
  const out=[];for(const g of [...by.values()].sort((a,b)=>String(a[0].at).localeCompare(String(b[0].at)))){const r=g[0],q=g.reduce((n,x)=>n+(+x.qty||0),0),amt=[...new Set(g.filter(x=>x.amount!=null).map(x=>x.money+Number(x.amount).toFixed(2)))],
    say=[q&&!/Payment|Message/.test(r.what)?q+(q===1?' unit':' units'):'',amt.length===1?amt[0]:'',r.new_date?'now due '+r.new_date.slice(8)+'/'+r.new_date.slice(5,7):'',[...new Set(g.map(x=>x.note).filter(Boolean))].join('. ')].filter(Boolean).join(', '),p=out[out.length-1];
    if(p&&p.what===r.what&&(p.say===say||r.what==='Payment problem')){p.times++;p.last=r.at;if(r.what==='Payment problem')p.say=say||p.say;continue}
    out.push({what:r.what,at:r.at,last:r.at,times:1,say,tone:TONE[r.what]||(/ID before/.test(say)?'r':'')})}return out}
/* ---- Jack's action list ---- */
/* story rows that may need him -> one row per order and thing to do, newest first. It drops off by itself when the same order is sorted out later, or when he presses Done */
const DO={id:{t:'Amazon wants your ID',days:90},gone:{t:'Delivery problem',days:30},pick:{t:'Ready to collect',days:30},ask:{t:'They want something from you',days:30},read:{t:'Message',days:14},odd:{t:'The bot was not sure about this one',days:14}};
const doKind=r=>/wants ID before/.test(r.note||'')?'id':/Wants something from you/.test(r.note||'')?'ask':{'Delivery problem':'gone','Ready to collect':'pick',Message:'read','Not sure':'odd'}[r.what]||'';
/* the email cuts a name short. The order itself has the whole name, the picture, the units and the price. Two products on one order and no way to tell which: say nothing more */
function actFull(x,cards){const L=cards.filter(c=>x.order_no&&c.order_no===x.order_no&&/^(Order|Dispatched|S&S)$/.test(c.kind)&&c.item),key=c=>c.asin||c.item,cut=String(x.item||'').replace(/(\.\.\.|\u2026)\s*$/,'').trim().toLowerCase();
  let m=x.asin?L.filter(c=>c.asin===x.asin):[];if(!m.length&&cut.length>5)m=L.filter(c=>c.item.toLowerCase().startsWith(cut));if(!m.length&&!cut)m=L;if(new Set(m.map(key)).size!==1)return{name:x.item||'',asin:x.asin||'',qty:0,each:0,cur:''};
  const c=m.find(c=>num(c.qty)&&num(c.price))||m.find(c=>num(c.qty))||m[0],name=m.map(c=>c.item).sort((a,b)=>b.length-a.length)[0];return{name,asin:c.asin||x.asin||'',qty:num(c.qty),each:num(c.price),cur:c.currency||''}}
function actions(rows,done,now){const by=new Map();for(const r of rows){const k=doKind(r),age=(now-Date.parse(r.at))/864e5;if(!k||done.has(r.id)||!(age<=DO[k].days))continue;
    const fixed=k==='id'?/^(Refund|Replacement|Cancelled)$/:k==='gone'||k==='pick'?/^(Delivered|Refund|Replacement|Cancelled)$/:null;if(fixed&&(r.after||[]).some(a=>fixed.test(a.what)&&(!a.asin||!r.asin||a.asin===r.asin)))continue;
    /* the same email going back and forth, with a number in its title, is one job. Never when a name was blanked out of the title: those can be two different things */
    const th=k==='ask'&&!r.order_no&&/\d{5}/.test(r.subject||'')&&!/\[[a-z]+\]/i.test(r.subject)?'t'+[r.shop,r.inbox,r.subject.replace(/^((re|fw|fwd)\s*:\s*)+/i,'')].join('|').toLowerCase():'';
    const g=k+'|'+(r.order_no||th||'#'+r.id),x=by.get(g);if(!x)by.set(g,{k,ids:[r.id],title:DO[k].t,at:r.at,order_no:r.order_no||'',item:r.item||'',shop:r.shop||'',inbox:r.account||r.inbox||'',box:r.inbox||'',subject:r.subject||'',asin:r.asin||'',age:Math.max(0,Math.floor(age)),main:!/^(read|odd)$/.test(k)});
    else{if(!x.ids.includes(r.id))x.ids.push(r.id);if(!x.item)x.item=r.item||'';if(!x.asin)x.asin=r.asin||'';if(r.at>x.at)Object.assign(x,{at:r.at,age:Math.max(0,Math.floor(age)),subject:r.subject||x.subject})}}
  const o=['id','gone','pick','ask','read','odd'];return[...by.values()].sort((a,b)=>o.indexOf(a.k)-o.indexOf(b.k)||b.at.localeCompare(a.at))}
/* the link says what is wrong in one line. A stopped order bot comes first in it, and is shown on its own */
const linkSays=(p,off=[])=>{const m=String(p||'').match(/^ORDER BOT STOPPED: ([A-Za-z0-9@ ,]+?)(?:\. (.*))?$/s);return m?{bots:m[1].split(', ').filter(b=>(INBOXES.includes(b)||/^(Biz|EU) \d\d$/.test(b))&&!off.includes(b)),rest:m[2]||''}:{bots:[],rest:String(p||'')}};
/* an email script runs every 5 minutes, so three hours of nothing means it has stopped */
/* expenses, only ever for the owner. One order is one expense, however many emails it had */
function expenses(cards,paid=[]){const by=new Map();for(const c of cards)if(c.sorted_as==='expense'){const k=c.order_no||c.key,o=by.get(k)||by.set(k,{k,keys:[],order_no:c.order_no||'',shop:c.shop||'',inbox:c.inbox||'',item:'',group:'',day:'',total:0,cur:'GBP',parts:new Map()}).get(k);
    o.keys.push(c.key);if(!o.item||c.kind==='Order')o.item=c.item||o.item;o.group=c.exp_group||o.group;const d=isoDay(c.email_date);if(d&&(!o.day||d<o.day))o.day=d;if(c.currency)o.cur=c.currency;o.total=Math.max(o.total,num(c.order_total));if(num(c.price)&&num(c.qty))o.parts.set(c.asin||words(c.item),Math.max(o.parts.get(c.asin||words(c.item))||0,num(c.price)*num(c.qty)))}
  for(const o of by.values()){const mixed=o.order_no&&cards.some(c=>c.order_no===o.order_no&&c.sorted_as!=='expense'&&/^(Order|Dispatched|S&S)$/.test(c.kind)),parts=r2([...o.parts.values()].reduce((a,b)=>a+b,0));o.amount=mixed?parts:o.total||parts;o.mixed=!!mixed;delete o.parts;const p=mixed||!o.order_no?null:paid.find(p=>p.order_no===payKey(o.order_no)&&p.paid!=null);if(p){o.amount=+p.paid;o.cur='GBP';o.typed=true}}
  return[...by.values()].sort((a,b)=>b.day.localeCompare(a.day))}
/* an inbox needs looking at when its script has stopped, or when it says something is wrong */
const sickBots=(bots,now)=>bots.filter(b=>!b.last_run||now-Date.parse(b.last_run)>3*36e5||b.problem);
const INBOXES=['Biz 01','Biz 02','Biz 04','EU 01','EU 02','EU 03','BDL Account','Sales@'];
/* once the first inbox is connected, any that never has been is pointed out. all = the inboxes on the list in Settings */
const neverBots=(bots,all=INBOXES)=>bots.length?all.filter(n=>!bots.some(b=>b.inbox===n)):[];
/* approved more than an hour ago and still not written to the 2027 sheet */
const stuckLines=(lines,now)=>lines.filter(l=>l.sheet_rev<l.rev&&l.ordered_on>='2027-01-01'&&l.ordered_on<'2028-01-01'&&now-Date.parse(l.updated_at)>36e5);
/* pasted on the 2026 sheet, changed since */
const fix26s=lines=>lines.filter(l=>l.pasted&&l.fix26);
const quietBots=(bots,now)=>bots.filter(b=>!b.last_run||now-Date.parse(b.last_run)>3*36e5);
/* the list for PrepHub: every cancelled, refunded, returned and delivered email. skip = personal orders, open = shop orders anyone may see. Says how far back each inbox was read, so a gap is never taken for "nothing happened" */
function mailList(rows,skip,open,bots){
  const q=v=>{v=String(v??'').replace(/[\r\n]+/g,' ');if(/^[=+\-@\t]/.test(v))v="'"+v;return /[",]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},uk=t=>new Date(t).toLocaleString('sv-SE',{timeZone:'Europe/London'}).slice(0,16),out=[['Inbox','Email date','What','Order number','ASIN','Product','Units','Amount','Money','Shop','Note']];let left=0,n=0;
  for(const r of rows){if(!/^(Cancelled|Refund|Return|Delivery problem|Replacement|Delivered)$/.test(r.what))continue;const amz=/^amazon/i.test(r.shop||'');if(skip.has(r.order_no)||!amz&&!open.has(r.order_no)){left++;continue}
    out.push([r.account||r.inbox,uk(r.at),r.what,r.order_no,r.asin,r.item,r.qty??'',r.amount??'',r.money,r.shop,r.note]);n++}
  for(const b of bots)out.push([b.inbox,'','HOW FAR BACK','','','','','','','',(b.back_to?'emails read back to '+b.back_to:'not started')+(b.finished?', finished':', NOT FINISHED')+(b.problem?'. '+b.problem:'')]);
  return {csv:'\ufeff'+out.map(r=>r.map(q).join(',')).join('\r\n')+'\r\n',n,left,part:!bots.length||bots.some(b=>!b.finished)};
}
/* ---- China orders. Whole pennies, so the shares always add back up to what was paid. A cost is a number, 'none' (there was not one) or null (still to come). The database works it out again itself and refuses a total that is not the same ---- */
const CN=(()=>{const isIn=v=>v==='none'||v!=null&&/^\d{1,7}(\.\d{1,2})?$/.test(String(v)),val=v=>v==='none'||!isIn(v)?0:Math.round(+v*100);
  const share=(total,w)=>{const s=w.reduce((a,b)=>a+b,0),use=s>0?w:w.map(()=>1),sum=s>0?s:w.length,out=use.map(x=>Math.floor(total*x/sum));let left=total-out.reduce((a,b)=>a+b,0);use.map((x,i)=>[total*x%sum,i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).forEach(([,i])=>{if(left>0){out[i]++;left--}});return out};
  const same=s=>String(s||'').trim().toLowerCase();
  function work(o){const miss=[],P=o.prods,m=P.length>1,nm=(p,i)=>String(p.name||'').trim()||'product '+(i+1);if(!o.date)miss.push('the day you ordered');
    P.forEach((p,i)=>{const f=m?' for '+nm(p,i):'';if(!String(p.name||'').trim())miss.push('the name'+(m?' of product '+(i+1):' of the product'));else if(P.some((q,j)=>j<i&&same(q.name)===same(p.name)))miss.push('a different name for the second '+nm(p,i));if(!/^[1-9]\d{0,6}$/.test(p.units??''))miss.push('units'+f);if(!val(p.paid))miss.push('stock paid'+f);});
    if(!o.together)o.ships.forEach((s,i)=>{if(!isIn(s.paid))miss.push('shipping'+(o.ships.length>1?' '+(i+1):''))});P.forEach((p,i)=>{const f=m?' for '+nm(p,i):'';if(!isIn(p.duty))miss.push('duty'+f);if(!isIn(p.vat))miss.push('import VAT'+f)});if(!isIn(o.agent))miss.push('UK agent bill');if(!isIn(o.other))miss.push('anything else');
    const shared=(o.together?0:o.ships.reduce((n,s)=>n+val(s.paid),0))+val(o.agent)+val(o.other),sh=share(shared,P.map(p=>o.by==='units'?Math.max(0,+p.units||0):val(p.paid)));
    const lines=P.map((p,i)=>{const t=val(p.paid)+val(p.duty)+val(p.vat)+sh[i],u=+p.units||0;return{k:p.k,name:nm(p,i),units:u,stock:val(p.paid),duty:val(p.duty),vat:val(p.vat),shared:sh[i],total:t,each:u?Math.round(t/u):0}});
    return{miss,shared,lines,total:lines.reduce((n,l)=>n+l.total,0),ready:!miss.length}}
  /* the five things to fill in: stock, shipping, duty and VAT, UK agent, anything else */
  const five=o=>{const P=o.prods;return[P.every(p=>val(p.paid)>0&&+p.units>0),!!o.together||o.ships.every(s=>isIn(s.paid)),P.every(p=>isIn(p.duty)&&isIn(p.vat)),isIn(o.agent),isIn(o.other)]};
  /* what the same product cost before, in pennies each: the newest of the lines here and the 2026 sheet. skip = this order's own lines */
  const before=(name,lines,past,skip)=>{const k=same(name);if(!k)return null;const a=[...lines.filter(l=>!l.removed&&l.tab==='plub'&&l.qty>0&&same(l.name)===k&&!skip.has(l.id)&&/alibaba/i.test(l.bought_from)).map(l=>({p:Math.round(l.spend/l.qty*100),on:l.ordered_on})),...past.filter(x=>same(x.name)===k).map(x=>({p:Math.round(x.price*100),on:x.ordered_on||'',old:true}))].sort((a,b)=>a.on<b.on?1:-1);return a[0]||null};
  /* what you typed in a £ box: '' = still to come, NaN = not an amount. A comma only counts in thousands, so 12,50 is never read as 1250 */
  const typed=s=>{s=String(s).replace(/[£\s]/g,'');if(s==='')return null;if(/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(s))s=s.replace(/,/g,'');if(/^\.\d/.test(s))s='0'+s;s=s.replace(/\.$/,'').replace(/^0+(?=\d)/,'');return isIn(s)&&s!=='none'?s:NaN};
  return{isIn,val,share,work,five,before,typed}})();
/* ---- gated brands ---- */
const GT={have:b=>+(b.how==='codes'?b.codes:b.units)||0,
  stage:b=>b.stage==='open'?'Open to sell':b.stage==='sent'?'Sent to Amazon':b.goal&&GT.have(b)>=b.goal?'Ready to send':b.how==='codes'?'Waiting for codes':'Buying',
  /* the fewest orders that add up to what is needed, and among those the closest to it. The last 6 months first, and ones with their invoice first, whenever there are enough of those */
  pick:(orders,goal,day)=>{const go=L=>{const a=[...L].sort((x,y)=>y.qty-x.qty),out=[];let n=0;for(const o of a){if(n>=goal)break;out.push(o);n+=+o.qty}if(!goal||n<goal)return null;const last=out.pop(),need=goal-(n-last.qty),b=a.filter(o=>!out.includes(o)&&o.qty>=need).pop();out.push(b||last);return out};
    const from=new Date(Date.parse(day)-182*864e5).toISOString().slice(0,10),new6=o=>o.ordered_on&&o.ordered_on>=from,has=o=>!o.line||o.invoice;return go(orders.filter(o=>new6(o)&&has(o)))||go(orders.filter(new6))||go(orders.filter(has))||go(orders)||[]}};
/* ---- expense receipts. A bank writes HELIUM10.COM or PAYPAL *INSTANTPRIN, an email says Helium 10 or instantprint: the same name once the spaces and signs are gone ---- */
const RC=(()=>{const flat=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,''),DULL=/^(limited|company|group|payments?|billing|receipts?|invoices?|support|accounts?|orders?|online|london|dublin|manchester|https?|email|hello|info|team|business|amazon|service|services|subscription|noreply|donotreply|paypal|united|kingdom|store|sales|customer)$/;
  const once=f=>{const m=new Map();return s=>{let v=m.get(s);if(v===undefined){if(m.size>20000)m.clear();m.set(s,v=f(s))}return v}},flat1=once(flat);
  const names=once(s=>{s=String(s||'').toLowerCase().replace(/^(paypal|dojo|sumup|sq|zettle|klarna|stripe) ?\*\s*/,'');return[...new Set([flat(s.replace(/\b(ltd|limited|inc|llc|pbc|plc|co|uk|com)\b/g,'')),...s.split(/[^a-z0-9]+/)])].filter(w=>w.length>=4&&!DULL.test(w)&&!/^\d+$/.test(w))});
  const same=(a,b)=>{const A=flat1(a),B=flat1(b);const x=names(a),y=names(b),on=(p,q,Q)=>p.some(w=>w.length>5?Q.includes(w):q.includes(w));return!!A&&!!B&&(on(x,y,B)||on(y,x,A))};
  const days=(a,b)=>Math.abs(Date.parse(a)-Date.parse(b))/864e5,pen=r=>r.amount==null?null:Math.round(+r.amount*100);
  /* everything that needs a receipt: each payment, and each expense order that is not one of those payments. exact = same name, same pennies, within 7 days, and nothing else could be meant */
  function list(bills,recs,orders){const by=new Map(recs.map(r=>[r.id,r])),used=new Set(bills.map(b=>b.rec).filter(Boolean)),free=recs.filter(r=>r.state!=='no'&&!used.has(r.id)&&!r.order_no).map(r=>({...r,t0:Date.parse(r.day)})),rows=[];
    const pays=(b,o)=>o.cur==='GBP'&&Math.round(o.amount*100)===+b.pennies&&days(b.day,o.day)<=10&&same(b.who+' '+b.words,o.shop),oFor=new Map(),oGone=new Set();for(const b of bills){const m=orders.filter(o=>!oGone.has(o.k)&&pays(b,o));if(m.length===1&&bills.filter(x=>pays(x,m[0])).length===1){oFor.set(b.id,m[0]);oGone.add(m[0].k)}}
    const recO=o=>recs.filter(r=>r.state!=='no'&&r.order_no&&r.order_no===o.order_no).sort((a,b)=>!!b.link-!!a.link||b.id-a.id)[0]||null;
    const near=b=>free.filter(r=>r.t0-Date.parse(b.day)<13e8&&Date.parse(b.day)-r.t0<13e8&&days(b.day,r.day)<=(pen(r)===+b.pennies&&r.cur==='GBP'?15:7)&&(pen(r)===null||r.cur!=='GBP'||Math.abs(pen(r)-b.pennies)<=1)&&same(b.who+' '+b.words,r.who+' '+r.subject)).sort((x,y)=>(pen(y)===+b.pennies)-(pen(x)===+b.pennies)||days(b.day,x.day)-days(b.day,y.day));
    const hit=(b,r)=>r.cur==='GBP'&&pen(r)===+b.pennies&&days(b.day,r.day)<=7&&same(b.who+' '+b.words,r.who);
    for(const b of bills){const o=oFor.get(b.id),rec=by.get(b.rec)||o&&recO(o)||null,open=!rec&&b.state!=='none',maybe=open?near(b):[],h=open?maybe.filter(r=>hit(b,r)):[];
      rows.push({k:'b'+b.id,bill:b,day:b.day,who:b.who||b.words,words:b.words,amount:b.pennies/100,cur:'GBP',acc:b.acc,order_no:o?.order_no||'',item:o?.item||'',rec,state:rec?'got':b.state==='none'?'none':'missing',maybe:maybe.slice(0,3),exact:h.length===1&&bills.filter(x=>!x.rec&&x.state!=='none'&&hit(x,h[0])).length===1?h[0]:null})}
    for(const o of orders)if(!oGone.has(o.k)){const rec=recO(o);rows.push({k:'o'+o.k,order:o,day:o.day,who:o.shop||'Order',words:'',amount:o.amount||null,cur:o.cur,acc:o.inbox,order_no:o.order_no,item:o.item,rec,state:rec?'got':'missing',maybe:[],exact:null})}
    return rows.sort((a,b)=>b.day.localeCompare(a.day)||a.k.localeCompare(b.k))}
  /* what the bot found from people he has not sorted yet, one row for each sender */
  const senders=recs=>{const m=new Map();for(const r of recs)if(r.state==='new'){const k=flat(r.who)||'?';(m.get(k)||m.set(k,{who:r.who||'No name',recs:[]}).get(k)).recs.push(r)}return[...m.values()].map(g=>({...g,recs:g.recs.sort((a,b)=>b.day.localeCompare(a.day))})).sort((a,b)=>b.recs.length-a.recs.length||a.who.localeCompare(b.who))};
  /* the payments file. One a line: day, who, amount, card, the bank's own words. The same payment twice on one day stays two */
  function read(text){const rows=[],bad=[],n=new Map();String(text||'').replace(/^\uFEFF/,'').split(/\r?\n/).forEach((l,i)=>{if(!l.trim()||i===0&&/^\W*day\b/i.test(l))return;const c=[];l.replace(/("(?:[^"]|"")*"|[^,\t]*)(,|\t|$)/g,(m,v,e,at)=>{if(at<l.length||!c.length)c.push(/^"/.test(v)?v.slice(1,-1).replace(/""/g,'"'):v.trim());return''});
      const[day,who,amt,acc='',w='']=c,a=String(amt||'').replace(/[£\s]/g,'').replace(/^(\d{1,3}(?:,\d{3})+)(\.\d\d)?$/,(m,x,y)=>x.replace(/,/g,'')+(y||''));if(!/^20\d\d-\d\d-\d\d$/.test(day||'')||isNaN(Date.parse(day))||new Date(Date.parse(day)).toISOString().slice(0,10)!==day||!who||!/^\d{1,7}(\.\d{1,2})?$/.test(a)||!+a){bad.push(i+1);return}
      const r={day,who,words:w||who,pennies:Math.round(+a*100),acc},k=[day,r.words,r.pennies,acc].join('|');n.set(k,(n.get(k)||0)+1);rows.push({...r,nth:n.get(k)})});return{rows,bad}}
  /* one search box: a name, an order number, or an amount like 75.39 */
  const find=(r,q)=>{q=String(q||'').trim().toLowerCase();if(!q)return true;const a=q.replace(/[£,\s]/g,'');if(/^\d+(\.\d{1,2})?$/.test(a)&&r.amount!=null&&r.amount.toFixed(2).startsWith(a.includes('.')?a:a+'.'))return true;const all=[r.who,r.words,r.item,r.order_no,r.rec?.subject].join(' ').toLowerCase();return q.split(/\s+/).every(w=>all.includes(w))||flat(q).length>3&&flat(all).includes(flat(q))};
  return{same,list,senders,read,find}})();
/* ---- what still has to go on Amazon: 2027 lines on the AMZ - OA tab that are not ticked as added. Oldest first ---- */
const TL=(()=>{const wordsOf=s=>' '+String(s||'').toLowerCase().normalize('NFKD').replace(/['\u2019\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()+' ';
  const left=l=>l.qty-l.cancelled_qty,list=lines=>lines.filter(l=>!l.removed&&l.tab==='oa'&&l.ordered_on>='2027-01-01'&&!l.in_amz&&left(l)>0).sort((a,b)=>a.ordered_on.localeCompare(b.ordered_on)||a.id-b.id);
  /* what has to be on the line before anybody can list it */
  const need=l=>[/^[A-Z0-9]{10}$/i.test(l.asin||'')?'':'the ASIN',String(l.sku||'').trim()&&!/^gated$/i.test(String(l.sku).trim())?'':'the SKU'].filter(Boolean);
  const gated=(l,brands)=>brands.find(b=>b.stage!=='open'&&wordsOf(l.name).includes(' '+b.key+' '))||null;
  const row=l=>[l.sku,l.asin,listPrice(l.min_price)??'',+l.min_price||'',l.buy_price,left(l)];
  return{left,list,need,gated,row}})();
/* ---- the Amazon invoice tracker: one row for each account and country. Only 2027 lines, the 2026 ones live on the 2026 sheet ----
   get = sent, and no run since then has covered it. soon = not sent yet, so Amazon has not made an invoice. filing = run in the last 2 days, the bot files overnight. stuck = a run should have brought it and did not */
const AR=(()=>{const SITE=Object.fromEntries(Object.entries(MARKET).map(([k,v])=>[v.toLowerCase(),k])),LAND={UK:'UK',DE:'Germany',IT:'Italy',FR:'France',ES:'Spain',NL:'Netherlands'},add=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*864e5).toISOString().slice(0,10),site=s=>SITE[String(s||'').trim().toLowerCase()]||(/^amazon( business)?$/i.test(String(s||'').trim())?'UK':''),min=a=>a.filter(Boolean).sort()[0]||null,max=a=>a.filter(Boolean).sort().pop()||null;
  function rows(lines,cards,runs,today,old=[]){const sent=new Map();for(const c of cards)if(c.kind==='Dispatched'&&c.order_no){const d=isoDay(c.email_date),k=c.order_no;if(d)for(const x of[k,k+'|'+String(c.asin||'').toUpperCase()])if(!sent.has(x)||d<sent.get(x))sent.set(x,d)}
    /* the day it was sent. No dispatch email after 3 weeks: treat it as sent, so it can never be forgotten */
    const when=l=>{const o=l.order_no,d=o&&(sent.get(o+'|'+String(l.asin||'').toUpperCase())||sent.get(o+'|')||(lines.filter(x=>x.order_no===o&&!x.removed).length===1?sent.get(o):null));return d||(l.stage!=='Ordered'?l.ordered_on:add(l.ordered_on,21)<=today?add(l.ordered_on,21):null)};
    const by=new Map(),row=(a,s)=>by.get(a+'|'+s)||by.set(a+'|'+s,{k:a+'|'+s,account:a,site:s,land:LAND[s],got:0,newest:null,get:[],soon:[],filing:[],stuck:[],runs:[]}).get(a+'|'+s);
    for(const r of runs)if(!r.removed)row(r.account,r.site).runs.push({...r,day:isoDay2(r.at)});for(const g of old)if(g.done_on&&!by.has(g.account+'|UK'))row(g.account,'UK');for(const r of by.values())r.runs.sort((a,b)=>String(b.at).localeCompare(String(a.at)));
    for(const l of lines){const s=site(l.bought_from);if(!s||l.removed||l.invoice_na||l.cancelled_qty>=l.qty||l.ordered_on<'2027-01-01'||!l.account)continue;const r=row(l.account,s);if(l.invoice_url){r.got++;if(!r.newest||l.ordered_on>r.newest)r.newest=l.ordered_on;continue}
      const d=when(l),run=d&&r.runs.find(x=>l.ordered_on>=x.from_on&&l.ordered_on<=x.to_on&&x.day>=add(d,1));(d?run?r.runs.some(x=>x===run&&add(x.day,2)>today)?r.filing:r.stuck:r.get:r.soon).push(l)}
    for(const r of by.values()){const last=r.runs[0]||null,first=!r.runs.some(x=>x.to_on>='2027-01-01'),o=old.find(g=>g.account===r.account),to=max(r.runs.map(x=>x.to_on))||o?.done_on||null,days=a=>a.map(l=>l.ordered_on);for(const k of['get','soon','filing','stuck'])r[k].sort((a,b)=>a.ordered_on.localeCompare(b.ordered_on)||a.id-b.id);
      r.last=last;r.old=!last&&o?.done_on||null;r.missing=r.get.length+r.soon.length+r.filing.length+r.stuck.length;r.first=first;
      /* the next run starts at the oldest order that still needs one, and never after the day the last run stopped */
      r.from=min([min(days(r.get)),to&&to<=today?to:null,first?add(today,-60):null])||today;r.next=min([min(days([...r.get,...r.soon])),to&&to<=today?to:null])||today;
      if(last){const still=new Set([...r.get,...r.soon,...r.filing,...r.stuck].map(l=>l.id));r.was=last.lines.length;r.came=last.lines.filter(i=>!still.has(+i)).length}}
    return[...by.values()].sort((a,b)=>b.get.length-a.get.length||b.stuck.length-a.stuck.length||a.account.localeCompare(b.account)||a.site.localeCompare(b.site))}
  const isoDay2=t=>new Date(t).toLocaleDateString('en-CA',{timeZone:'Europe/London'});
  return{rows,site,LAND}})();
