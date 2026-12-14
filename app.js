const KEY='bizplanner.v2',OLD='bizplanner.v1';
const BMC=[['kp','Key Partners','Who are the key partners & suppliers?'],['ka','Key Activities','The most important things to do'],['kr','Key Resources','Main assets: people, tools, capital, brand'],['vp','Value Proposition','What problem do you solve? Why you?'],['cr','Customer Relationships','How to win & keep customers'],['ch','Channels','How you reach & sell'],['cs','Customer Segments','Who is this value for?'],['cost','Cost Structure','Biggest costs'],['rev','Revenue Streams','Where does the money come from?']];
const STATUS={jalan:'Running',ide:'Planned',tunda:'On hold',selesai:'Done'};
const PLAN0={from:'2027-01',cash:100e6,loan:50,ramp:9,lag:6,gap:2,prio:'modal',top:25};
const ORDER={jalan:0,ide:1,tunda:2,selesai:3};
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmt=d=>d?(+d.slice(8,10))+' '+MON[+d.slice(5,7)-1]+(d.slice(0,4)===today().slice(0,4)?'':' '+d.slice(0,4)):'';
const late=m=>m.date&&!m.done&&m.date<today();
// allocated/needed, e.g. Rp475/500 mn (unit written once when both share it)
const capAN=i=>{const c=rp(i.capital);if(!+i.alloc)return c;const a=rp(i.alloc),[av,au]=a.split(' '),[cv,cu]=c.split(' ');return au&&au===cu?av+'/'+cv.slice(2)+' '+cu:a+'/'+c.slice(2)};
const rp=n=>{n=+n||0;if(!n)return'';const f=(v,u)=>'Rp'+(Math.round(v*10)/10).toLocaleString('en-US')+' '+u;return n>=1e12?f(n/1e12,'tn'):n>=1e9?f(n/1e9,'bn'):n>=1e6?f(n/1e6,'mn'):'Rp'+n.toLocaleString('en-US')};
const toNum=v=>+String(v||'').replace(/[^\d]/g,'')||0;
const emptyBmc=()=>Object.fromEntries(BMC.map(([k])=>[k,[]]));

/* ---------- data ---------- */
function norm(d){d=d||{};d.name=d.name||'Bisnis Saya';d.units=Array.isArray(d.units)?d.units:[];d.ideas=Array.isArray(d.ideas)?d.ideas:[];d.bmc=d.bmc||{};
  // old flat canvas -> its own idea
  if(BMC.some(([k])=>Array.isArray(d.bmc[k]))){const flat={};BMC.forEach(([k])=>{flat[k]=d.bmc[k]||[];delete d.bmc[k]});
    if(BMC.some(([k])=>flat[k].length)){const i={id:uid(),title:'Main business canvas',why:'',status:'jalan',steps:[],ms:[],created:0};d.ideas.unshift(i);d.bmc[i.id]=flat}}
  d.units.forEach(u=>{u.id=u.id||uid();u.name=u.name||'Untitled'});
  const ids=new Set(d.units.map(u=>u.id)),bmc={};
  d.ideas.forEach(i=>{i.id=i.id||uid();i.steps=i.steps||[];i.ms=i.ms||[];i.status=STATUS[i.status]?i.status:'ide';i.title=i.title||'';i.why=i.why||'';if(!ids.has(i.unit))i.unit='';
    const b=d.bmc[i.id]||{};bmc[i.id]=Object.fromEntries(BMC.map(([k])=>[k,(Array.isArray(b[k])?b[k]:[]).map(x=>typeof x==='string'?{id:uid(),t:x}:x).filter(x=>x&&x.t)]))});
  d.plan={...PLAN0,...(d.plan||{})};d.ideas.forEach(i=>{i.capital=+i.capital||0;i.income=+i.income||0;i.after=i.after||'';i.alloc=+i.alloc||0;i.fit=Math.min(5,Math.max(1,+i.fit||3));i.fitWhy=i.fitWhy||'';i.pick=i.pick||'';delete i.top});
  const iids=new Set(d.ideas.map(i=>i.id)),used=new Set();d.paths=(Array.isArray(d.paths)?d.paths:[]).map(p=>({id:p.id||uid(),name:p.name||'Path',goal:p.goal||'',story:p.story||'',color:p.color||'#1f6f5c',parallel:!!p.parallel,stages:(p.stages||[]).filter(x=>iids.has(x)&&!used.has(x)&&used.add(x))}));
  d.bmc=bmc;d.years=d.years&&typeof d.years==='object'?d.years:{};Object.values(d.years).forEach(y=>{y.t=y.t||{};y.r=y.r||{}});return d}
function migrate(o){const u={id:uid(),name:'General'},d={name:o.name,units:[u],bmc:Object.fromEntries(BMC.map(([k])=>[k,((o.bmc||{})[k]||[]).map(n=>({id:uid(),t:n.t}))])),ideas:[]};
  const g={};(o.milestones||[]).forEach(m=>(g[m.cat||'General']=g[m.cat||'General']||[]).push(m));
  d.ideas=Object.entries(g).map(([c,ms])=>({id:uid(),unit:u.id,title:c,why:'',status:ms.every(m=>m.status==='done')?'selesai':'jalan',steps:[],ms:ms.map(m=>({id:uid(),t:m.title,date:m.due||m.start||'',done:m.status==='done'})),created:Date.now()}));return norm(d)}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d)return norm(d)}catch(e){}
  try{const o=JSON.parse(localStorage.getItem(OLD));if(o&&(o.milestones||[]).length)return migrate(o)}catch(e){}
  return norm(typeof SEED!=='undefined'?JSON.parse(JSON.stringify(SEED)):{})}
const SEP='␞';
// merge separate "steps" into the milestone list (steps & milestones are the same thing)
function mergeSteps(i){if(!i.steps||!i.steps.length){i.steps=[];return}
  const ds=i.ms.map(m=>m.date).filter(Boolean).sort(),first=ds[0],n=i.steps.length;
  const now=new Date(),t0=now.getFullYear()*12+now.getMonth()+1;const back=k=>{if(!first)return'';const[y,m]=first.split('-').map(Number),e=y*12+m-1,b=Math.min(e,Math.max(t0,e-6)),t=b+Math.floor((e-b)*k/n);return Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0')+'-01'};
  i.ms=[...i.steps.map((x,k)=>({id:x.id||uid(),t:x.t,date:back(k),done:!!x.done})),...i.ms];i.steps=[]}
// one-time migration of stored data to v3 (English + merged milestones), keeping every user edit
function toV3(d){if(d.v3)return d;const L=typeof LEGACY!=='undefined'?LEGACY:null,seed=typeof SEED!=='undefined'?SEED:null;
  if(L&&seed){const sid=Object.fromEntries(seed.ideas.map(i=>[i.id,i])),byOld=Object.fromEntries(Object.entries(L.ideas).map(([id,x])=>[x.t,id]));
    d.units.forEach(u=>{const su=seed.units.find(x=>x.id===u.id);if(su&&L.units[u.id]===u.name)u.name=su.name});
    d.ideas.forEach(i=>{const id=sid[i.id]?i.id:byOld[i.title],s=sid[id],o=L.ideas[id];if(!s){mergeSteps(i);return}
      if(i.title===o.t)i.title=s.title;if(i.why===o.w)i.why=s.why;
      if(!i.capital)i.capital=s.capital;if(!i.income)i.income=s.income;
      const untouched=![...i.steps,...i.ms].some(x=>x.done)&&i.steps.map(x=>x.t).join(SEP)===o.s&&i.ms.map(x=>x.t).join(SEP)===o.m;
      if(untouched){i.ms=s.ms.map(m=>({...m,id:uid()}));i.steps=[]}else mergeSteps(i);
      const b=d.bmc[i.id];if(b&&BMC.map(([k])=>(b[k]||[]).map(x=>x.t).join(SEP)).join(SEP)===o.b)d.bmc[i.id]=JSON.parse(JSON.stringify(seed.bmc[s.id]))});
    const y=d.years||{};if((y['2027']||{}).t&&y['2027'].t.omzet===1.5e9&&(y['2050']||{}).t&&y['2050'].t.omzet===2.5e12)Object.entries(seed.years).forEach(([k,v])=>{y[k]=y[k]||{t:{},r:{}};y[k].t={...v.t}});
    Object.entries(seed.years).forEach(([k,v])=>{d.years[k]=d.years[k]||{t:{...v.t},r:{}}})}
  else d.ideas.forEach(mergeSteps);
  d.v3=1;d.planned=1;return d}
const OLD_DEP={"i40":"i13","i80":"i50","i140":"i130","i151":"i130","i159":"i140","i199":"i208","i208":"i180","i236":"i229","i244":"i229","i273":"i93","i295":"i289","i350":"i342","i359":"i273","i365":"i359"};
// v4: allocation per business replaces "priority"; default prerequisites removed (strict smallest-capital order)
function toV4(d){if(d.v4)return d;const seed=typeof SEED!=='undefined'?SEED:null,sid=seed?Object.fromEntries(seed.ideas.map(i=>[i.id,i])):{};
  d.ideas.forEach(i=>{if(OLD_DEP[i.id]&&i.after===OLD_DEP[i.id])i.after='';const s=sid[i.id];if(!i.alloc&&s&&s.alloc)i.alloc=Math.min(s.alloc,i.capital||s.alloc)});
  if(d.plan&&(d.plan.cash===790e6||d.plan.cash==null))d.plan.cash=100e6;d.v4=1;d.planned=1;return d}
function toV5(d){if(d.v5)return d;d.ideas.forEach(i=>{if(i.title==='Build Coffee brand')i.title='kopiBRU';if(i.title==='Strategic land in Blora > 1,500 m² → housing cluster')i.title='Kavling Blora — strategic land > 1,500 m² → housing cluster';if(i.why==="Coffee brand as the group's cash-flow engine.")i.why="Coffee brand — the group's cash-flow engine."});d.v5=1;return d}
function toV6(d){if(d.v6)return d;const sid=typeof SEED!=='undefined'?Object.fromEntries(SEED.ideas.map(i=>[i.id,i])):{};
  d.ideas.forEach(i=>{const s=sid[i.id];if(s&&s.fit){i.fit=s.fit;i.fitWhy=i.fitWhy||s.fitWhy}});d.plan.top=d.plan.top??20;d.v6=1;d.planned=1;return d}
function toV7(d){if(d.v7)return d;if(!d.paths.length&&typeof SEED!=='undefined'){const ids=new Set(d.ideas.map(i=>i.id));d.paths=JSON.parse(JSON.stringify(SEED.paths)).map(p=>({...p,stages:p.stages.filter(x=>ids.has(x))}))}d.v7=1;d.planned=1;return d}
// v8: Blora-focused fit & numbers, faster milestone timing — only where the user has not edited them
function toV8(d){if(d.v8)return d;
  if(typeof SEED!=='undefined'&&typeof PREV8!=='undefined'){const N=Object.fromEntries(SEED.ideas.map(i=>[i.id,i])),J='\u241e',mi=s=>{const[y,m]=s.split('-');return +y*12+(+m-1)};
    d.ideas.forEach(i=>{const p=PREV8[i.id],n=N[i.id];if(!p||!n)return;
      if(i.title===p.t)i.title=n.title;if(i.fit===p.fit&&i.fitWhy===p.fw){i.fit=n.fit;i.fitWhy=n.fitWhy}
      if(i.capital===p.c)i.capital=n.capital;if(i.income===p.n)i.income=n.income;
      if(i.ms.map(m=>m.t).join(J)===p.m&&!i.ms.some(m=>m.done)){const ds=i.ms.map(m=>m.date).filter(Boolean).sort(),base=ds.length?mi(ds[0]):null,n0=mi(n.ms.map(m=>m.date).sort()[0]);
        i.ms=n.ms.map(m=>{let date='';if(base!=null){const t=base+mi(m.date)-n0,y=Math.floor(t/12),mo=t%12+1;date=`${y}-${String(mo).padStart(2,'0')}-${String(new Date(y,mo,0).getDate()).padStart(2,'0')}`}return{...m,date}})}});
    }
  const pl=d.plan;if(pl.ramp===18&&pl.lag===12&&pl.gap===3){pl.ramp=9;pl.lag=6;pl.gap=2}
  d.v8=1;d.planned=1;return d}
// v9: action items that are not businesses of their own become milestones of the business they grow
const MERGE9=[['i103','i93',0,'Konten: '],['i114','i93',0,'Tim: '],['i80','i50',6,'Franchise: '],['i365','i359',12,'Penjualan app: ']];
function toV9(d){if(d.v9)return d;const mi=s=>{const[y,m]=s.split('-');return +y*12+(+m-1)},st=i=>{const ds=i.ms.map(m=>m.date).filter(Boolean).sort();return ds.length?mi(ds[0]):i.start?mi(i.start):null};
  MERGE9.forEach(([c,p,base,pre])=>{const ch=d.ideas.find(i=>i.id===c),pa=d.ideas.find(i=>i.id===p);if(!ch||!pa)return;
    const cs=st(ch),ps=st(pa),k=cs!=null&&ps!=null?ps+base-cs:0;
    ch.ms.forEach(m=>pa.ms.push({...m,t:m.t.toLowerCase().includes(pre.slice(0,-2).toLowerCase())?m.t:pre+m.t,date:m.date&&!m.done&&k?addMonths(m.date,k):m.date}));
    if(ch.why&&!pa.why.includes(ch.why))pa.why=(pa.why?pa.why+'\n\n':'')+pre+ch.why;
    d.ideas=d.ideas.filter(i=>i!==ch);delete d.bmc[c];d.paths.forEach(x=>x.stages=x.stages.filter(id=>id!==c));d.ideas.forEach(i=>{if(i.after===c)i.after=p})});
  d.units.forEach(u=>{if(u.name==='Consumer Goods')u.name='FMCG'});
  d.v9=1;d.planned=1;return d}
// v10: a business = a growth path; stand-alone stages join the business they grow (only seed ideas, user customisations kept)
const ORDER10=[['i93',['i93','i273','i281','i264','i303','i359','i295','i289']],['i50',['i50','i60','i69']],['i130',['i130','i140','i151','i159']],
  ['i170',['i170','i190','i180','i199','i208']],['i13',['i13','i31','i22','i40']],['i236',['i236','i229','i244','i253']]];
function toV10(d){if(d.v10)return d;const has=new Set(d.ideas.map(i=>i.id));
  ORDER10.forEach(([root,ord])=>{const p=d.paths.find(x=>x.stages.includes(root));if(!p)return;const inAny=new Set(d.paths.flatMap(x=>x.stages));
    const add=ord.filter(id=>has.has(id)&&!inAny.has(id));if(!add.length)return;const cur=new Set([...p.stages,...add]);
    p.stages=[...ord.filter(id=>cur.has(id)),...p.stages.filter(id=>!ord.includes(id))]});
  const m=d.paths.find(x=>x.stages.includes('i13'));if(m&&m.name==='myKASIR'){m.name='Teknolog.ai';if(m.story==='A cashier app for our own outlets grows into a full ERP sold to other businesses.')m.story='A cashier app for our own outlets grows into more AI apps (BLAJARSkill, agendas) and a full ERP sold to other businesses.'}
  d.v10=1;d.planned=1;return d}
// v11: unlocking is paid by income only → re-plan once
function toV11(d){if(d.v11)return d;if(d.plan.top===20)d.plan.top=25;d.v11=1;d.planned=1;return d}
// v12: business content back in Indonesian (only text that still equals the English seed text; the app UI stays English)
function toV12(d){if(d.v12)return d;if(typeof ID12!=='undefined'){const T=ID12.tr,P=Object.entries(ID12.pre);
    const tr=x=>{if(!x)return x;if(T[x]!=null)return T[x];for(const[e,v]of P)if(x.startsWith(e)){const r=x.slice(e.length);return v+(T[r]??r)}return x};
    d.units.forEach(u=>{if(ID12.units[u.name])u.name=ID12.units[u.name]});
    d.ideas.forEach(i=>{i.title=tr(i.title);i.why=(i.why||'').split('\n\n').map(tr).join('\n\n');i.fitWhy=tr(i.fitWhy||'');i.ms.forEach(m=>{m.t=tr(m.t)})});
    Object.values(d.bmc).forEach(b=>Object.values(b||{}).forEach(l=>Array.isArray(l)&&l.forEach(x=>{if(ID12.bmc[x.t])x.t=ID12.bmc[x.t]})));
    d.paths.forEach(p=>{p.goal=tr(p.goal);p.story=tr(p.story)})}
  d.v12=1;d.planned=1;return d}
// v13: Teknolog.ai apps are built in parallel (only ERP waits for myKASIR)
function toV14(d){if(d.v14)return d;[['i50',65e6,65e6,100e6],['i130',475e6,475e6,500e6]].forEach(([id,c,a,n])=>{const i=d.ideas.find(x=>x.id===id);if(i&&+i.capital===c&&+i.alloc===a)i.capital=n});d.v14=1;d.planned=1;return d}
function toV13(d){if(d.v13)return d;const p=d.paths.find(x=>x.stages.includes('i13'));if(p){p.parallel=true;const e=d.ideas.find(i=>i.id==='i40');if(e&&!e.after&&p.stages.includes('i40'))e.after='i13'}d.v13=1;d.planned=1;return d}
let S=toV14(toV13(toV12(toV11(toV10(toV9(toV8(toV7(toV6(toV5(toV4(norm(toV3(load()))))))))))))),view='ide',statusF='top',unitF='all',bmcIdea=null,openId=null;
function save(){SL=null;S.updated=new Date().toISOString();try{gsAuto()}catch(e){}try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Auto-save failed — download a backup!')}}
const idea=id=>S.ideas.find(i=>i.id===id);
const unit=id=>S.units.find(u=>u.id===id);
function prog(i){const all=[...i.steps,...i.ms],d=all.filter(x=>x.done).length;return{d,n:all.length,p:all.length?Math.round(d/all.length*100):(i.status==='selesai'?100:0)}}
const sortMs=a=>a.slice().sort((x,y)=>(x.date||'9999').localeCompare(y.date||'9999'));
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2600)}
const uname=id=>{const u=unit(id);return u?u.name.split(' — ')[0]:''};
const bmcFill=id=>{const b=S.bmc[id]||{};return BMC.filter(([k])=>(b[k]||[]).length).length};
const startOf=i=>i.ms.reduce((a,m)=>m.date&&(!a||m.date<a)?m.date:a,'')||(i.start?i.start+'-01':'');
// starter businesses (capital already allocated, or already running) come first, then the rest by start month & capital
const starter=i=>(+i.alloc||0)>0||i.status==='jalan'||i.status==='selesai';
/* ---------- growth paths ---------- */
const pathOf=i=>{for(const p of S.paths){const k=p.stages.indexOf(i.id);if(k>=0)return{p,k}}return null};
const prereqs=i=>{const r=[];const a=i.after&&idea(i.after);if(a)r.push(a);const po=pathOf(i);if(po&&po.k>0&&!po.p.parallel){const pr=idea(po.p.stages[po.k-1]);if(pr&&pr!==a)r.push(pr)}return r};
const chainOf=i=>{const out=[],seen=new Set([i.id]);const go=x=>prereqs(x).forEach(y=>{if(!seen.has(y.id)){seen.add(y.id);go(y);out.push(y)}});go(i);return out};
/* ---------- shortlist: top N by ROI × ecosystem fit ---------- */
const roi=i=>(+i.income||0)*12/Math.max(1e6,+i.capital||0);
const score=i=>roi(i)*(i.fit||3)/5;
let SL=null;
function shortlistSet(){const N=+S.plan.top||0,live=S.ideas.filter(i=>i.status!=='tunda');if(!N)return new Set(live.map(i=>i.id));
  const forced=live.filter(i=>(starter(i)||i.pick==='in')&&i.pick!=='out'),rest=live.filter(i=>!forced.includes(i)&&i.pick!=='out').sort((a,b)=>((b.fit||3)>=3)-((a.fit||3)>=3)||score(b)-score(a));
  const set=new Set(),okk=y=>y&&y.status!=='tunda'&&y.pick!=='out',add=x=>{chainOf(x).filter(okk).forEach(y=>set.add(y.id));set.add(x.id)};forced.forEach(add);
  // a starter grows along its whole path, up to the end goal
  forced.filter(starter).forEach(x=>{const po=pathOf(x);if(po)po.p.stages.map(idea).filter(okk).forEach(add)});
  for(const x of rest){if(set.has(x.id))continue;const need=[...chainOf(x).filter(y=>y.status!=='tunda'&&y.pick!=='out'&&!set.has(y.id)),x];if(set.size+need.length<=N)need.forEach(y=>set.add(y.id));if(set.size>=N)break}
  return set}
const inPlan=i=>(SL||(SL=shortlistSet())).has(i.id);
// one order everywhere (#, cards, flywheel, planner): shortlist first, then status (Running → Planned → On hold → Done), then who starts first, then lowest capital
const SRANK={jalan:0,ide:1,tunda:2,selesai:3};
const ideaSeq=()=>S.ideas.slice().sort((x,y)=>(inPlan(y)-inPlan(x))||(SRANK[x.status]??1)-(SRANK[y.status]??1)||(startOf(x)||'9999').slice(0,7).localeCompare((startOf(y)||'9999').slice(0,7))||(+x.capital||0)-(+y.capital||0)||(x.created||0)-(y.created||0));
/* ---------- penjadwal otomatis: modal & income ---------- */
const mIdx=s=>{const[y,m]=s.split('-');return +y*12+(+m-1)},mStr=t=>Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0');
const blnTh=t=>MON[t%12]+' '+Math.floor(t/12);
function addMonths(d,k){const[y,m,dd]=d.split('-').map(Number),last=dd===new Date(y,m,0).getDate(),t=y*12+m-1+k,ny=Math.floor(t/12),nm=t%12+1,dim=new Date(ny,nm,0).getDate();
  return ny+'-'+String(nm).padStart(2,'0')+'-'+String(last?dim:Math.min(dd,dim)).padStart(2,'0')}
const pinned=i=>i.status==='jalan'||i.status==='selesai'||i.ms.some(m=>m.done);
// capital still to be paid from income (what is already allocated is paid)
const own=i=>Math.max(0,(+i.capital||0)-(+i.alloc||0));// gap between ideal (needed) and allocated
const cost=i=>starter(i)?0:own(i);// cash needed to start: a business with an allocation starts on it, the gap to ideal is topped up later
const funded=i=>(+i.alloc||0)>=(+i.capital||0);
const payback=i=>+i.income?(+i.capital||0)/+i.income:Infinity;
const startM=i=>{const s=startOf(i)||i.start||'';return s?mIdx(s.slice(0,7)):null};
const live=i=>i.status==='jalan'||i.status==='selesai';
const incAt=(i,t,st)=>live(i)?(+i.income||0):st==null||t<st?0:(+i.income||0)*Math.min(1,(t-st+1)/Math.max(1,+S.plan.ramp||1));
function simulate(){const P=S.plan,f=mIdx(P.from),st={},inc=[],ser=[];let last=-1e9;let cash=0;const fc0=Math.max(f,mIdx(today().slice(0,7)));// cash = free cash (entered, available now) + cash flow saved after; the only source that unlocks
  S.ideas.forEach(i=>{if(pinned(i)||i.status==='tunda'){const t=startM(i);if(t!=null){st[i.id]=t;if(i.status!=='tunda'&&!live(i)&&t>=f)last=Math.max(last,t)}}});
  const pr=P.prio==='payback'?(a,b)=>payback(a)-payback(b):(a,b)=>(+a.capital||0)-(+b.capital||0);
  const pend=S.ideas.filter(i=>!pinned(i)&&i.status!=='tunda'&&inPlan(i)).sort((a,b)=>(starter(b)-starter(a))||((cost(b)===0)-(cost(a)===0))||pr(a,b)||(a.created||0)-(b.created||0));
  const ok=(i,t)=>prereqs(i).every(d=>d.status==='tunda'||!(inPlan(d)||pinned(d))||(st[d.id]!=null&&!pend.includes(d)&&t>=st[d.id]+(+P.lag||0)));
  const run=S.ideas.filter(i=>i.status!=='tunda'&&(inPlan(i)||pinned(i)));
  for(let t=f;t<f+12*60;t++){if(t===fc0)cash+=+P.freeCash||0;cash+=run.reduce((a,i)=>a+incAt(i,t,st[i.id]),0);
    run.forEach(i=>{if(pinned(i)&&!live(i)&&st[i.id]===t&&t>f)cash-=cost(i)});
    while(pend.length){const c=pend.find(i=>ok(i,t)&&cost(i)===0)||pend.find(i=>ok(i,t)),go=c&&cost(c)===0;if(!c||(!go&&t<last+(+P.gap||0))||cash<cost(c))break;
      cash-=cost(c);st[c.id]=t;if(!go)last=t;pend.splice(pend.indexOf(c),1)}
    ser.push({t,cash,inc:run.reduce((a,i)=>a+incAt(i,t,st[i.id]),0)});
    if(t%12===11)inc.push({y:Math.floor(t/12),inc:run.reduce((a,i)=>a+incAt(i,t,st[i.id]),0),cash});
    if(!pend.length&&t%12===11&&Math.floor(t/12)>=2050)break}
  return{st,inc,ser,left:pend}}
function reschedule(){const before=seqNo(),r=simulate();
  S.ideas.forEach(i=>{const t=r.st[i.id];if(t==null||pinned(i)||i.status==='tunda'||!inPlan(i))return;const cur=startM(i);
    if(cur==null){i.start=mStr(t);return}const k=t-cur;if(k)i.ms.forEach(m=>{if(m.date)m.date=addMonths(m.date,k)});i.start=mStr(t)});
  const after=seqNo(),moved=S.ideas.filter(i=>before[i.id]!==after[i.id]);save();return{moved,before,after,left:r.left}}
function plannedToast(r,i){if(r.left.length)toast(r.left.length+' businesses never get funded — check capital/income');
  else if(i&&r.before[i.id]!==r.after[i.id])toast(`Order changed: ${i.title.slice(0,30)} #${r.before[i.id]} → #${r.after[i.id]}`);
  else if(r.moved.length)toast(r.moved.length+' businesses moved in the order');else toast('Schedule updated')}
const seqNo=()=>Object.fromEntries(ideaSeq().map((i,n)=>[i.id,inPlan(i)?n+1:0]));
if(S.planned!==2){S.planned=2;reschedule()}
const ideaSorted=()=>{const uo=Object.fromEntries(S.units.map((u,n)=>[u.id,n]));return S.ideas.slice().sort((x,y)=>(uo[x.unit]??99)-(uo[y.unit]??99)||(x.created||0)-(y.created||0))};
const ideaOptions=cur=>[...S.units.map(u=>[u.id,u.name]),['','Other']].map(([id,n])=>{const l=ideaSorted().filter(i=>i.unit===id);return l.length?`<optgroup label="${esc(n)}">${l.map(i=>`<option value="${i.id}" ${i.id===cur?'selected':''}>${esc(i.title||'Untitled')} · ${bmcFill(i.id)}/9</option>`).join('')}</optgroup>`:''}).join('');

/* ---------- nav ---------- */
$('#nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;view=b.dataset.v;document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+view));render();scrollTo(0,0)};
$('#bizName').oninput=e=>{S.name=e.target.value;document.title=(S.name||'BizPlanner')+' · BizPlanner';save()};
function render(){$('#bizName').value=S.name;document.title=(S.name||'BizPlanner')+' · BizPlanner';({ide:rIdeas,ms:rMs,bmc:rBmc})[view]()}

/* ---------- ideas ---------- */
const fitDots=f=>`<i class="dots">${[1,2,3,4,5].map(k=>`<s class="${k<=f?'on':''}"></s>`).join('')}</i>`;
function card(i){const no=(card.no||{})[i.id];const st=i.steps.filter(s=>s.done).length,md=i.ms.filter(m=>m.done).length,pp=i.ms.length?Math.round(md/i.ms.length*100):0;
  return `<div class="idea ${no?'':'is-later'}" data-id="${i.id}"><button class="ihead" data-open="${i.id}"><div class="r1"><span class="st st-${i.status}">${STATUS[i.status]}</span><span class="ulab">${esc(uname(i.unit))}</span></div>
  <div class="seqcap">${no?`<b>#${no}</b>`:'<em class="stag later">Later</em>'}${starter(i)?'<em class="stag">Starter</em>':''}${i.capital?`<span>Needed ${rp(i.capital)}${i.alloc?` · allocated ${rp(i.alloc)}${own(i)?` · short ${rp(own(i))}`:''}`:''}</span>`:''}${startOf(i)?`<span>${i.income?rp(i.income)+'/mo · ':''}${no?'Starts '+fmt(startOf(i)):''}</span>`:''}</div><div class="fitrow">${i.capital&&i.income?`<span>ROI <b>${Math.round(roi(i)*100)}%</b>/yr</span>`:''}<span title="${esc(i.fitWhy)}">Ecosystem fit ${fitDots(i.fit)}</span></div><h3>${esc(i.title)||'<span style="color:var(--faint)">Untitled</span>'}</h3>${i.why?`<p>${esc(i.why.split('\n')[0])}</p>`:''}</button>
  <div class="tgt-h"><span>Milestone / target</span><b>${md}/${i.ms.length}</b></div>
  ${i.ms.length?`<div class="pr"><div class="bar"><i style="width:${pp}%"></i></div><span>${pp}%</span></div>`:''}
  <ul class="tgt">${sortMs(i.ms).map(m=>`<li class="${m.done?'done':''} ${late(m)?'late':''}"><label><input type="checkbox" class="ck" data-m="${m.id}" ${m.done?'checked':''}><span>${esc(m.t)}</span></label>${m.date?`<small>${fmt(m.date)}</small>`:''}</li>`).join('')}</ul>
  <form class="tgt-add" data-add="${i.id}"><span>+</span><input name="t" placeholder="Add target" autocomplete="off" enterkeyhint="done"></form>
  <div class="ifoot"><span>BMC ${bmcFill(i.id)}/9</span><button data-open="${i.id}">Detail →</button></div></div>`}
const sortIdeas=a=>{const o=Object.fromEntries(ideaSeq().map((i,n)=>[i.id,n]));return a.slice().sort((x,y)=>o[x.id]-o[y.id])};
function stageState(i,p){if(!inPlan(i))return'later';if(unlocked(i))return'on';const firstLocked=p?p.stages.map(idea).find(x=>x&&inPlan(x)&&!unlocked(x)):null;return firstLocked===i?'next':'lock'}
function stageLi(i,k,n,p,no){const st=stageState(i,p),t=startM(i);
  return `<li class="st-${st} ${p&&k===n-1?'goal':''}"><button data-open="${i.id}"><span class="sdot">${st==='on'?'✓':st==='lock'?'🔒':k+1}</span><div><small>${p?`Stage ${k+1}${k===n-1?' · end goal':''}`:''}${no[i.id]?`${p?' · ':''}#${no[i.id]}`:''}</small><b>${esc(i.title||'Untitled')}</b>
    <em>${i.capital?rp(i.capital):'No capital needed'}${i.income?' · '+rp(i.income)+'/mo':''} · ${st==='later'?'Later — not in the shortlist':st==='on'?'Unlocked':t!=null?(st==='next'?'Next · ':'Locked until ')+blnTh(t):'—'}</em></div></button></li>`}
function pathsHtml(){const no=seqNo(),ord=Object.fromEntries(ideaSeq().map((i,n)=>[i.id,n]));
  const ps=S.paths.slice().sort((a,b)=>Math.min(...a.stages.map(x=>ord[x]??999))-Math.min(...b.stages.map(x=>ord[x]??999)));
  const inAny=new Set(S.paths.flatMap(p=>p.stages)),solo=ideaSeq().filter(i=>!inAny.has(i.id)&&inPlan(i));
  return ps.map(p=>{const st=p.stages.map(idea).filter(Boolean),u=st.filter(i=>unlocked(i)).length,cap=st.filter(inPlan).reduce((a,i)=>a+(+i.capital||0),0);
    return `<section class="path" style="--pc:${p.color}"><div class="path-h"><div><h3>${esc(p.name)}</h3><p class="goal">🏁 Goal: <b>${esc(p.goal||'—')}</b>${p.parallel?' · stages run in parallel':''}</p></div><button data-editpath="${p.id}">Edit</button></div>
    ${p.story?`<p class="pstory">${esc(p.story)}</p>`:''}
    <div class="pprog"><span>${u} of ${st.length} stages unlocked${cap?' · '+rp(cap)+' to the goal':''}</span><span class="bar"><i style="width:${st.length?u/st.length*100:0}%"></i></span></div>
    ${st.length?`<ol class="stages">${st.map((i,k)=>stageLi(i,k,st.length,p,no)).join('')}</ol>`:'<p class="pstory">No stages yet — open a business and choose this path under “Growth path”.</p>'}</section>`}).join('')
   +(solo.length?`<section class="solo"><h3>Standalone businesses</h3><p>In the shortlist but not part of a growth path.</p><ol class="stages">${solo.map((i,k)=>stageLi(i,k,solo.length,null,no)).join('')}</ol></section>`:'')
   +`<button class="btn soft paths-add" data-newpath>+ New growth path</button>`}
function newPath(cb){const name=prompt('Name of the growth path (e.g. the business it grows from):');if(!name||!name.trim())return;const goal=prompt('End goal — what should it become?','')||'';
  const cols=['#1f6f5c','#b7791f','#3b6ea8','#8a4fb0','#c0504d','#5f8a3a','#a0782c','#5d6470'];const p={id:uid(),name:name.trim(),goal:goal.trim(),story:'',color:cols[S.paths.length%cols.length],stages:[]};S.paths.push(p);save();if(cb)cb(p);render()}
function pathsClick(e){
  if(e.target.closest('[data-newpath]'))return newPath();
  const ed=e.target.closest('[data-editpath]');if(ed){const p=S.paths.find(x=>x.id===ed.dataset.editpath);const name=prompt('Path name (leave empty to delete the path — its businesses stay):',p.name);if(name===null)return;
    if(!name.trim()){if(confirm(`Delete the growth path "${p.name}"? Its businesses become standalone.`)){S.paths=S.paths.filter(x=>x!==p);reschedule();render()}return}
    const goal=prompt('End goal:',p.goal);const story=prompt('Short story — how it grows (optional):',p.story);p.name=name.trim();if(goal!==null)p.goal=goal.trim();if(story!==null)p.story=story.trim();
    p.parallel=confirm(`Can the stages of "${p.name}" start in parallel?\n\nOK = yes, each stage starts as soon as income allows (e.g. separate apps).\nCancel = no, each stage waits for the previous one.`);plannedToast(reschedule());render()}};
// business = growth path (+ any stage not in a path shows as its own business)
const bizGroups=()=>{const inAny=new Set(S.paths.flatMap(p=>p.stages)),ord=Object.fromEntries(ideaSeq().map((i,n)=>[i.id,n]));
  const g=[...S.paths.map(p=>({p,id:p.id,name:p.name,goal:p.goal,color:p.color,st:p.stages.map(idea).filter(Boolean)})),
    ...S.ideas.filter(i=>!inAny.has(i.id)).map(i=>({p:null,id:i.id,name:i.title||'Untitled',goal:'',color:'#9a978d',st:[i]}))].filter(x=>x.st.length);
  return g.sort((a,b)=>Math.min(...a.st.map(i=>ord[i.id]??999))-Math.min(...b.st.map(i=>ord[i.id]??999)))};
let bizOpen={};
const incNow=(i,sim,T)=>sim.st[i.id]!=null?incAt(i,T,sim.st[i.id]):0;
let laterOpen=false;
function bizCard(i,no){const po=pathOf(i),col=po?po.p.color:'#9a978d',st=unlocked(i)?'on':!inPlan(i)?'later':'lock',t=startM(i);
  const open=i.ms.filter(m=>!m.done).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')),done=i.ms.filter(m=>m.done),ex=bizOpen[i.id];
  const show=ex?[...open,...done]:open.slice(0,5),more=open.length-5;
  const row=m=>`<li class="${m.done?'done':''} ${late(m)?'late':''}"><label><input type="checkbox" class="ck" data-i="${i.id}" data-m="${m.id}" ${m.done?'checked':''}><span>${esc(m.t)}</span></label>${m.date?`<small>${fmt(m.date)}</small>`:''}</li>`;
  return `<div class="idea biz" data-id="${i.id}" style="--pc:${col}"><div class="biz-h"><div>
     <div class="bmeta">${no[i.id]?`<b>#${no[i.id]}</b>`:'<em class="stag later">Later</em>'}${starter(i)?'<em class="stag">Starter</em>':''}<span class="${st}">${st==='on'?'✓ Unlocked':st==='later'?'Not in the shortlist':t!=null?'🔒 Starts '+blnTh(t):'🔒 Locked'}</span></div>
     <h3>${esc(i.title)||'<span style="color:var(--faint)">Untitled</span>'}</h3>${po?`<p class="goal"><i style="background:${col}"></i>${esc(po.p.name)} · stage ${po.k+1} of ${po.p.stages.length}${po.k===po.p.stages.length-1&&po.p.goal?' · 🏁 '+esc(po.p.goal):''}</p>`:''}<p class="bsum">${[i.capital?capAN(i)+' capital':'No capital',i.income?rp(i.income)+'/mo':'',i.income?`<span class="nw">ROI <b>${+i.capital?Math.round(roi(i)*100)+'%':'∞'}</b></span>`:'',`<span class="rate" title="Rating = ecosystem fit ${i.fit||3}/5${i.fitWhy?': '+esc(i.fitWhy):''}">${'★'.repeat(i.fit||3)}<u>${'★'.repeat(5-(i.fit||3))}</u></span>`,STATUS[i.status]].filter(Boolean).map(x=>`<span class="nw">${x}</span>`).join(' · ')}</p></div>
     <button class="lnk" data-open="${i.id}">Detail →</button></div>
   <div class="tgt-h"><span>${ex?'All targets':'Next deadlines'}</span><b>${done.length}/${i.ms.length} done</b></div>
   ${show.length?`<ul class="tgt">${show.map(row).join('')}</ul>`:`<p class="none">${i.ms.length?'All targets done 🎉 — add the next one below.':'No targets yet — add one below.'}</p>`}
   ${more>0||done.length?`<button class="lnk more" data-more="${i.id}">${ex?'Show only the next 5':`${more>0?'+'+more+' more':''}${more>0&&done.length?' · ':''}${done.length?done.length+' done hidden':''} — show all`}</button>`:''}
   <form class="tgt-add" data-add="${i.id}"><span>+</span><input name="t" placeholder="Add target" autocomplete="off" enterkeyhint="done"></form></div>`}
function rIdeas(){$('#chips').innerHTML='';const ms=S.ideas.flatMap(i=>i.ms),lt=ms.filter(late).length,act=S.ideas.filter(i=>i.status==='jalan').length;
  $('#ideSub').textContent=S.ideas.length?`${S.ideas.length} businesses · running first, then by start date · ${act} running · ${ms.filter(m=>m.done).length}/${ms.length} targets hit${lt?' · '+lt+' late':''}`:'Break each business into dated targets.';
  if(!S.ideas.length){$('#ideas').innerHTML=`<div class="empty"><h3>No businesses yet</h3><p>Write down one plan, then break it into dated targets.</p><button class="btn" data-new>+ Add your first business</button></div>`;return}
  const no=seqNo(),L=ideaSeq(),top=L.filter(inPlan),later=L.filter(i=>!inPlan(i));
  $('#ideas').innerHTML=top.map(i=>bizCard(i,no)).join('')+(later.length?`<button class="later-h ${laterOpen?'open':''}" data-later>${laterOpen?'▾':'▸'} Later — ${later.length} businesses not in the shortlist yet</button>${laterOpen?later.map(i=>bizCard(i,no)).join(''):''}`:'')}
$('#chips').onclick=e=>{const c=e.target.closest('[data-f]');if(c){statusF=c.dataset.f;rIdeas()}};
$('#chips').onchange=e=>{if(e.target.id==='unitSel'){unitF=e.target.value;rIdeas()}};
$('#ideas').onclick=e=>{const o=e.target.closest('[data-open]');if(o){e.preventDefault();return openIdea(o.dataset.open)}if(e.target.closest('[data-new]'))return newIdea();
  if(e.target.closest('[data-later]')){laterOpen=!laterOpen;const y=scrollY;rIdeas();scrollTo(0,y);return}
  const mo=e.target.closest('[data-more]');if(mo){bizOpen[mo.dataset.more]=!bizOpen[mo.dataset.more];const y=scrollY;rIdeas();scrollTo(0,y);return}
  if(e.target.closest('[data-goplan]')){planOpen=true;view='ms';document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('on',x.dataset.v==='ms'));document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-ms'));render();const pl=document.querySelector('.card.plan');if(pl)pl.scrollIntoView({behavior:'smooth',block:'start'})}};
$('#ideas').onchange=e=>{
  const c=e.target.closest('[data-m]');if(!c)return;const i=idea(c.dataset.i||c.closest('.idea').dataset.id),m=i.ms.find(x=>x.id===c.dataset.m);m.done=c.checked;
  if(m.done&&i.status==='ide')i.status='jalan';if(i.ms.length&&i.ms.every(x=>x.done)&&m.done){i.status='selesai';toast('All targets hit — business marked Done 🎉')}else if(m.done)toast('Target hit ✓');
  if(!m.done&&i.status==='selesai')i.status='jalan';save();const y=scrollY;rIdeas();scrollTo(0,y)};
$('#ideas').addEventListener('submit',e=>{e.preventDefault();const f=e.target,i=idea(f.dataset.add),t=f.t.value.trim();if(!t)return;i.ms.push({id:uid(),t,date:'',done:false});save();const y=scrollY;rIdeas();scrollTo(0,y);
  document.querySelector(`form[data-add="${i.id}"] input`).focus()});
function newIdea(){const i={id:uid(),unit:'',title:'',why:'',status:'ide',steps:[],ms:[],created:Date.now()};S.ideas.push(i);S.bmc[i.id]=emptyBmc();save();openIdea(i.id,true)}
$('#newIdea').onclick=newIdea;

/* ---------- unit dialog ---------- */
const ud=$('#unitDlg'),uf=$('#unitForm');
function editUnit(id,after){const u=unit(id)||{};ud._id=id;ud._after=after;$('#unitTitle').textContent=id?'Edit unit':'New unit';
  uf.name.value=u.name||'';uf.entity.value=u.entity||'';uf.capital.value=u.capital?(+u.capital).toLocaleString('en-US'):'';uf.alloc.value=u.alloc?(+u.alloc).toLocaleString('en-US'):'';uf.tag.value=u.tag||'';
  $('#unitDel').hidden=!id;ud.showModal();uf.name.focus()}
uf.onsubmit=e=>{e.preventDefault();const v={name:uf.name.value.trim(),entity:uf.entity.value.trim(),capital:toNum(uf.capital.value),alloc:toNum(uf.alloc.value),tag:uf.tag.value.trim()};if(!v.name)return;
  let u=unit(ud._id);if(u)Object.assign(u,v);else{u={id:uid(),...v};S.units.push(u);S.bmc[u.id]=emptyBmc()}
  save();ud.close();if(ud._after)ud._after(u.id);render()};
['capital','alloc'].forEach(k=>uf[k].addEventListener('input',e=>{const n=toNum(e.target.value);e.target.value=n?n.toLocaleString('en-US'):''}));
$('#unitCancel').onclick=()=>ud.close();
$('#unitDel').onclick=()=>{const u=unit(ud._id),n=S.ideas.filter(i=>i.unit===u.id).length;
  if(!confirm(`Delete unit "${u.name}"?${n?` Its ${n} businesses move to "Other".`:''} `))return;
  S.ideas.forEach(i=>{if(i.unit===u.id)i.unit=''});S.units=S.units.filter(x=>x!==u);if(unitF===u.id)unitF='all';save();ud.close();render()};

/* ---------- sheet ---------- */
function openIdea(id,focus){openId=id;rSheet();$('#sheet').classList.add('on');$('#scrim').classList.add('on');document.body.style.overflow='hidden';$('#sheet').scrollTop=0;
  history.pushState({sheet:1},'');if(focus)setTimeout(()=>$('.t-title').focus(),260)}
function closeSheet(){if(!openId)return;const i=idea(openId);if(i&&!i.title.trim()&&!i.why.trim()&&!i.steps.length&&!i.ms.length&&!bmcFill(i.id)){S.ideas=S.ideas.filter(x=>x!==i);delete S.bmc[i.id];save()}
  openId=null;$('#sheet').classList.remove('on');$('#scrim').classList.remove('on');document.body.style.overflow='';render()}
const requestClose=()=>history.state&&history.state.sheet?history.back():closeSheet();
window.addEventListener('popstate',closeSheet);
$('#scrim').onclick=requestClose;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ud.open){if(!$('#menu').hidden)$('#menu').hidden=true;else if(openId)requestClose()}});
function grow(t){t.style.height='auto';t.style.height=t.scrollHeight+'px'}
function rSheet(){const i=idea(openId);if(!i)return;const sp=i.steps.filter(s=>s.done).length,md=i.ms.filter(m=>m.done).length;
  $('#sheet').innerHTML=`<div class="sh-top"><button class="back" data-a="close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>Back</button><span style="font-size:12.5px;color:var(--faint)">Saved automatically</span></div>
  <textarea class="t-title" data-f="title" rows="1" placeholder="Business name, e.g. Open a second branch">${esc(i.title)}</textarea>
  <div class="seg">${Object.entries(STATUS).map(([k,l])=>`<button data-s="${k}" class="${i.status===k?'on':''}">${l}</button>`).join('')}</div>
  <div class="money"><label><span class="lbl">Capital needed — ideal (Rp)</span><input class="sel" data-pf="capital" value="${nf(i.capital)}" inputmode="numeric" placeholder="0"></label>
  <label><span class="lbl">Allocated now (Rp)</span><input class="sel" data-pf="alloc" value="${nf(i.alloc)}" inputmode="numeric" placeholder="0"></label>
  <label><span class="lbl">Monthly net income (Rp)</span><input class="sel" data-pf="income" value="${nf(i.income)}" inputmode="numeric" placeholder="0"></label></div>
  <p class="hint">${pinned(i)?'🔒 Running — its dates stay fixed; capital & income still feed the plan.':`Starts <b>${startOf(i)?blnTh(mIdx(startOf(i).slice(0,7))):'—'}</b> as #${seqNo()[i.id]}${i.income&&i.capital?` · pays back in ~${Math.ceil(payback(i))} months`:''}. Change capital, allocation or income and the order updates.`}</p>
  ${(()=>{const po=pathOf(i);return `<label class="lbl">Growth path</label>
  <select class="sel" data-pf="path"><option value="">— Standalone —</option>${S.paths.map(p=>`<option value="${p.id}" ${po&&po.p===p?'selected':''}>${esc(p.name)}${p.goal?' → '+esc(p.goal):''}</option>`).join('')}<option value="__new">+ New growth path…</option></select>
  ${po?`<label class="lbl">Stage</label><select class="sel" data-pf="stage">${po.p.stages.map((x,k)=>`<option value="${k}" ${k===po.k?'selected':''}>Stage ${k+1}${k===po.k?'':' — currently '+esc((idea(x)||{}).title||'').slice(0,40)}</option>`).join('')}</select>
  <p class="hint">${po.k?`Starts after stage ${po.k}: <b>${esc((idea(po.p.stages[po.k-1])||{}).title||'')}</b>`:'First stage of this path'} · end goal: <b>${esc(po.p.goal||'—')}</b></p>`:''}`})()}
  <label class="lbl">Also start after <span class="lblh">(optional)</span></label>
  <select class="sel" data-pf="after"><option value="">— No prerequisite —</option>${ideaSeq().filter(x=>x!==i).map(x=>`<option value="${x.id}" ${i.after===x.id?'selected':''}>${esc(x.title||'Untitled')}</option>`).join('')}</select>
  <label class="lbl">Ecosystem fit <span class="lblh">— reuses kopiBRU, JURAGAN, Kavling, myKASIR and Blora’s strengths (teak, corn, cattle, Cepu Block)</span></label>
  <div class="seg fitseg">${[1,2,3,4,5].map(k=>`<button data-fit="${k}" class="${i.fit===k?'on':''}">${k}</button>`).join('')}</div>
  <textarea class="t-why fitwhy" data-f="fitWhy" rows="1" placeholder="Why does it fit (or not)?">${esc(i.fitWhy)}</textarea>
  <label class="lbl">Top ${S.plan.top||'N'} shortlist</label>
  <select class="sel" data-pf="pick"><option value="">Auto — by ROI × fit</option><option value="in" ${i.pick==='in'?'selected':''}>Always include</option><option value="out" ${i.pick==='out'?'selected':''}>Leave out</option></select>
  <p class="hint">${inPlan(i)?`In the plan as <b>#${seqNo()[i.id]}</b>${starter(i)?' (starter)':''}`:'<b>Later</b> — not in the shortlist'}${i.capital&&i.income?` · ROI ${Math.round(roi(i)*100)}%/yr`:''} · score ${(score(i)*100).toFixed(0)}</p>
  <label class="lbl">Unit / department</label>
  <select class="sel" data-unit>${S.units.map(u=>`<option value="${u.id}" ${i.unit===u.id?'selected':''}>${esc(u.name)}</option>`).join('')}<option value="" ${!i.unit?'selected':''}>— Other —</option><option value="__new">+ New unit…</option></select>
  <label class="lbl">Goal & notes</label>
  <textarea class="t-why" data-f="why" rows="2" placeholder="Why does this matter? E.g. +30% revenue without extra rent">${esc(i.why)}</textarea>
  <div class="sec"><div class="sec-h"><h4>Milestones</h4><span>${i.ms.length?md+' of '+i.ms.length+' hit':'Dated checkpoints'}</span></div>
    <div class="box"><ul class="chk">${sortMs(i.ms).map(m=>`<li data-k="ms" data-id="${m.id}" class="${m.done?'done':''} ${late(m)?'late':''}"><input type="checkbox" class="ck" ${m.done?'checked':''} aria-label="Hit"><textarea class="txt" rows="1">${esc(m.t)}</textarea><input type="date" class="dt" value="${m.date||''}" aria-label="Target date"><button class="x" data-a="del" aria-label="Delete">×</button></li>`).join('')}</ul>
    <form class="add" data-k="ms"><span class="plus">+</span><input name="t" placeholder="New milestone" autocomplete="off"><input type="date" name="date" aria-label="Target date"><button class="go">Add</button></form></div></div>
  <div class="sec"><div class="sec-h"><h4>Business Model Canvas</h4><span>${bmcFill(i.id)} of 9 blocks filled</span></div>
    ${bmcTable(i.id,true)}</div>
  <button class="del-idea" data-a="delidea">Delete this business</button>`;
  document.querySelectorAll('#sheet textarea').forEach(grow)}

const sh=$('#sheet');
sh.addEventListener('input',e=>{if(onCell(e))return;const i=idea(openId),t=e.target;if(!i)return;
  if(t.dataset.pf==='capital'||t.dataset.pf==='income'||t.dataset.pf==='alloc'){const n=toNum(t.value);t.value=nf(n);i[t.dataset.pf]=n;save();return}
  if(t.dataset.f){i[t.dataset.f]=t.dataset.f==='title'?t.value.replace(/\n/g,''):t.value;if(t.tagName==='TEXTAREA')grow(t);save();return}
  const li=t.closest('li[data-id]');if(li&&t.classList.contains('txt')){i[li.dataset.k].find(x=>x.id===li.dataset.id).t=t.value.replace(/\n/g,' ');grow(t);save()}});
sh.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f==='title'){e.preventDefault();$('.t-why').focus()}
  if(e.key==='Enter'&&e.target.classList.contains('txt')){e.preventDefault();e.target.blur()}});
sh.addEventListener('change',e=>{const i=idea(openId),t=e.target;if(!i)return;
  if(t.dataset.pf){if(t.dataset.pf==='after')i.after=t.value;if(t.dataset.pf==='pick')i.pick=t.value;
    if(t.dataset.pf==='path'){const put=p=>{S.paths.forEach(q=>q.stages=q.stages.filter(x=>x!==i.id));if(p)p.stages.push(i.id)};
      if(t.value==='__new'){newPath(p=>{put(p);plannedToast(reschedule(),i);rSheet()});return}put(S.paths.find(p=>p.id===t.value))}
    if(t.dataset.pf==='stage'){const po=pathOf(i);po.p.stages.splice(po.k,1);po.p.stages.splice(+t.value,0,i.id)}plannedToast(reschedule(),i);keepFocus(rSheet);return}
  if(t.hasAttribute('data-unit')){if(t.value==='__new'){t.value=i.unit;editUnit(null,id=>{i.unit=id;save();rSheet()})}else{i.unit=t.value;save()}return}
  const li=t.closest('li[data-id]');if(!li)return;const it=i[li.dataset.k].find(x=>x.id===li.dataset.id);
  if(t.classList.contains('ck')){it.done=t.checked;if(t.checked&&i.status==='ide')i.status='jalan';const p=prog(i);if(p.n&&p.d===p.n&&t.checked){i.status='selesai';toast('All done — business marked Done 🎉')}save();rSheet()}
  else if(t.classList.contains('dt')){it.date=t.value;save();rSheet()}
  else if(t.classList.contains('txt')&&!t.value.trim()){i[li.dataset.k]=i[li.dataset.k].filter(x=>x!==it);save();rSheet()}});
sh.addEventListener('click',e=>{const i=idea(openId);if(!i)return;const a=e.target.closest('[data-a]'),s=e.target.closest('[data-s]');
  const fb=e.target.closest('[data-fit]');if(fb){i.fit=+fb.dataset.fit;plannedToast(reschedule(),i);keepFocus(rSheet);return}
  if(s){i.status=s.dataset.s;reschedule();rSheet();return}if(!a)return;
  if(a.dataset.a==='close')requestClose();
  else if(a.dataset.a==='del'){const li=a.closest('li');i[li.dataset.k]=i[li.dataset.k].filter(x=>x.id!==li.dataset.id);save();rSheet()}
  else if(a.dataset.a==='delidea'&&confirm('Delete "'+(i.title||'untitled')+'" with all its milestones?')){S.ideas=S.ideas.filter(x=>x!==i);S.paths.forEach(p=>p.stages=p.stages.filter(x=>x!==i.id));delete S.bmc[i.id];save();requestClose()}});
sh.addEventListener('submit',e=>{e.preventDefault();const i=idea(openId),f=e.target,k=f.dataset.k,t=f.t.value.trim();if(!t){f.t.focus();return}
  i[k].push(k==='ms'?{id:uid(),t,date:f.date.value,done:false}:{id:uid(),t,done:false});save();rSheet();const nf=sh.querySelector(`form[data-k="${k}"]`);if(k==='ms')nf.date.value='';nf.t.focus()});

function keepFocus(fn){setTimeout(()=>{const a=document.activeElement,sel=a&&a.dataset&&(a.dataset.pf?`[data-pf="${a.dataset.pf}"]${a.dataset.pid?`[data-pid="${a.dataset.pid}"]`:''}`:a.dataset.pp?`[data-pp="${a.dataset.pp}"]`:null);
  const y=scrollY,st=$('#sheet').scrollTop;fn();scrollTo(0,y);$('#sheet').scrollTop=st;if(sel){const n=document.querySelector(sel);if(n){n.focus();if(n.select)n.select()}}})}
let planOpen=true;
const mn=n=>n?String(Math.round(n/1e4)/100):'';
const fromMn=v=>Math.round((parseFloat(String(v).replace(/[^\d.]/g,''))||0)*1e6);
function planner(){const P=S.plan,seq=ideaSeq(),r=simulate(),at=y=>(r.inc.find(x=>x.y===y)||{}).inc,last=seq.filter(i=>i.status!=='tunda'&&inPlan(i)).map(startM).filter(x=>x!=null).sort((a,b)=>b-a)[0];
  const set=(k,l,v)=>`<label><span>${l}</span><input data-pp="${k}" value="${v}" inputmode="numeric"></label>`;
  return `<details class="card plan" ${planOpen?'open':''}><summary><div><b>Capital & income planner</b><span>Edit capital, what's already allocated, or monthly income — the order and dates shift automatically.</span></div></summary>
  <div class="pset">${set('top','Shortlist size (0 = all)',P.top)}${set('ramp','Months to full income',P.ramp)}${set('gap','Months between new businesses',P.gap)}${set('lag','Months after prerequisite',P.lag)}
    <label><span>Fund first</span><select data-pp="prio"><option value="modal" ${P.prio==='modal'?'selected':''}>Smallest capital</option><option value="payback" ${P.prio==='payback'?'selected':''}>Fastest payback</option></select></label></div>
  <div class="pkpi"><div><small>Allocated now</small><b>${rp(S.ideas.reduce((a,i)=>a+(+i.alloc||0),0))||'Rp0'}</b></div><div><small>Monthly income 2030</small><b>${rp(at(2030))||'Rp0'}</b></div><div><small>Monthly income 2040</small><b>${rp(at(2040))||'Rp0'}</b></div><div><small>Last business starts</small><b>${last!=null?blnTh(last):'—'}</b></div>${r.left.length?`<div class="warn"><small>Not funded</small><b>${r.left.length} businesses</b></div>`:''}</div>
  <div class="ptbl-w"><table class="ptbl"><thead><tr><th>#</th><th>Business</th><th>Needed<small>ideal · Rp mn</small></th><th>Allocated<small>Rp mn</small></th><th>Income/mo<small>Rp mn</small></th></tr></thead><tbody>${seq.map((i,n)=>{const t=startM(i),lp=inPlan(i),div=!lp&&n>0&&inPlan(seq[n-1])?`<tr class="pdiv"><td colspan="5">Later — not in the top ${P.top} (lower ROI × ecosystem fit)</td></tr>`:'';
    return div+`<tr class="${pinned(i)?'pin':''} ${i.status==='tunda'||!lp?'hold':''}"><td>${lp?n+1:'–'}</td><td><button data-open="${i.id}">${esc(i.title||'Untitled')}</button><small>${pinned(i)?'🔒 ':''}${i.status==='tunda'?'On hold':!lp?'Later':t!=null?blnTh(t):'—'}${starter(i)?' · starter':''}${i.income&&i.capital?` · ROI ${Math.round(roi(i)*100)}%`:''} · fit ${i.fit}/5${(()=>{const po=pathOf(i);return po?` · ${esc(po.p.name)} stage ${po.k+1}`:''})()}</small></td>
    <td><input data-pf="capital" data-mn data-pid="${i.id}" value="${mn(i.capital)}" inputmode="decimal" placeholder="0" aria-label="Capital needed (ideal)"></td><td><input data-pf="alloc" data-mn data-pid="${i.id}" value="${mn(i.alloc)}" inputmode="decimal" placeholder="0" aria-label="Allocated now"></td><td><input data-pf="income" data-mn data-pid="${i.id}" value="${mn(i.income)}" inputmode="decimal" placeholder="0" aria-label="Monthly income"></td></tr>`}).join('')}</tbody></table></div>
  <p class="hint">Rule: starter businesses (capital already allocated, e.g. kopiBRU, JURAGAN, Kavling) go first and start on what is allocated — <b>Needed</b> is the ideal capital, <b>Allocated</b> is what is already set aside; the gap shows as “short”. The next businesses go strictly from smallest capital up: each month, cash flow is added to free cash, and the next business starts when cash covers its needed capital minus anything already allocated. Running businesses (🔒) keep their dates.</p></details>`}

/* ---------- milestones ---------- */
const YK=[['omzet','Revenue','Rp'],['laba','Net profit','Rp'],['aset','Total assets','Rp'],['emp','Employees','people']];
const nf=n=>n||n===0?(+n).toLocaleString('en-US'):'';
const fmtDM=d=>(+d.slice(8,10))+' '+MON[+d.slice(5,7)-1];
function yearsList(){const ys=new Set(Object.keys(S.years));S.ideas.filter(inPlan).forEach(i=>i.ms.forEach(m=>m.date&&ys.add(m.date.slice(0,4))));return[...ys].sort()}
const Y=y=>S.years[y]=S.years[y]||{t:{},r:{}};
function bars(yrs,k,short){const W=720,H=170,pl=6,pr=6,pt=22,pb=22,n=yrs.length,bw=(W-pl-pr)/n,v=yrs.map(y=>[+((S.years[y]||{}).t||{})[k]||0,+((S.years[y]||{}).r||{})[k]||0]);
  const mx=Math.max(1,...v.flat()),h=x=>x/mx*(H-pt-pb),cy=today().slice(0,4);
  return `<svg viewBox="0 0 ${W} ${H}" role="img">`+yrs.map((y,j)=>{const x=pl+j*bw,[t,r]=v[j],w=Math.max(4,bw*.62),xo=x+(bw-w)/2;
    return `<g><title>${y}: target ${short(t)}${r?' · realisasi '+short(r):''}</title><rect x="${xo}" y="${H-pb-h(t)}" width="${w}" height="${Math.max(h(t),t?1:0)}" rx="3" fill="${y===cy?'#9fcfbe':'#d5e9e1'}"/>${r?`<rect x="${xo+w*.22}" y="${H-pb-h(r)}" width="${w*.56}" height="${h(r)}" rx="2" fill="#1f6f5c"/>`:''}
    ${(j===n-1||j%Math.ceil(n/6)===0)&&t?`<text x="${x+bw/2}" y="${H-pb-h(t)-6}" text-anchor="middle" font-size="11" fill="#76756f">${short(t)}</text>`:''}
    <text x="${x+bw/2}" y="${H-6}" text-anchor="middle" font-size="10.5" fill="${y===cy?'#1d1d1b':'#a9a8a1'}" font-weight="${y===cy?700:400}">'${y.slice(2)}</text></g>`}).join('')+'</svg>'}
const shortRp=n=>n>=1e12?(Math.round(n/1e11)/10).toLocaleString('en-US')+' tn':n>=1e9?(Math.round(n/1e8)/10).toLocaleString('en-US')+' bn':n>=1e6?Math.round(n/1e6)+' mn':nf(n);
/* ---------- flywheel ---------- */
let fwStep=0,fwTimer=null,fwPaused=false;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const unlocked=i=>starter(i)||pinned(i)||(startOf(i)&&startOf(i)<=today());
let fwSim=null;
const nowM=()=>mIdx(today().slice(0,7));
const fwTime=()=>nowM();
function fwData(T){T=T??fwTime();const L=ideaSeq().filter(inPlan),now=T===nowM();
  const D=L.map(i=>{const s=startM(i);const on=starter(i)||(s!=null&&s<=T)||(now&&unlocked(i));return{i,st:on?'on':'lock',yr:startOf(i).slice(0,4)}});
  const nx=D.filter(d=>d.st==='lock').sort((a,b)=>(startM(a.i)??1e9)-(startM(b.i)??1e9))[0];if(nx)nx.st='next';return D}
function fwAt(T){if(!fwSim)fwSim=simulate();const f=mIdx(S.plan.from),r=fwSim.ser.find(x=>x.t===T);return r||(T<f?{t:T,cash:+S.plan.freeCash||0,inc:S.ideas.filter(live).reduce((a,i)=>a+(+i.income||0),0)}:fwSim.ser[fwSim.ser.length-1]||{t:T,cash:0,inc:0})}
document.addEventListener('change',e=>{const x=e.target.closest('[data-freecash]');if(!x)return;S.plan.freeCash=+String(x.value).replace(/\D/g,'')||0;fwSim=null;plannedToast(reschedule());render()});
function fwStats(){const T=fwTime(),D=fwData(T),a=fwAt(T),u=D.filter(d=>d.st==='on').length,nd=D.find(d=>d.st==='next');
  const fc=+S.plan.freeCash||0,need=nd?cost(nd.i):0,pc=nd?(need?Math.min(100,Math.round(fc/need*100)):100):100;
  const ring=$('#fwNR');if(ring)ring.setAttribute('stroke-dasharray',`${pc} 100`);
  const el=$('#fwStats');if(!el)return;
  const L=D.map(d=>d.i),on=D.filter(d=>d.st==='on').map(d=>d.i),capIn=on.reduce((s,i)=>s+(+i.capital||0),0),alloc=on.reduce((s,i)=>s+(+i.alloc||0),0),short=on.reduce((s,i)=>s+own(i),0),runRate=on.reduce((s,i)=>s+(+i.income||0),0);
  el.innerHTML=`<div class="fw-pos"><b>Financial position now · ${blnTh(T)}</b><button class="lnk" data-goplan>Edit numbers →</button></div>
   <div><small>Running</small><b>${u}<i>/${D.length}</i></b><em>stages unlocked</em></div>
   <div><small>Capital allocated</small><b>${shortRp(alloc)||'0'}</b><em>of ${shortRp(capIn)||'0'} needed (ideal)${short?` · short ${shortRp(short)}`:''}</em></div>
   <div><small>Cash flow</small><b>${a.inc?shortRp(a.inc):'0'}<i>/mo</i></b><em>${T<=nowM()?`${S.ideas.filter(live).length} running now · `:''}${shortRp(runRate)||'0'}/mo when ramped</em></div>
   <div class="fw-fc"><label for="fwFC"><small>Free cash</small></label><b><span>Rp</span><input id="fwFC" data-freecash value="${nf(fc)}" inputmode="numeric" placeholder="0" aria-label="Free cash now (Rp)"></b><em>your cash now · pays for the next unlock</em></div>
   <div class="fw-need">${nd?`<small>Next: <b>${esc(nd.i.title.length>40?nd.i.title.slice(0,38)+'…':nd.i.title)}</b></small><span class="bar"><i style="width:${pc}%"></i></span><em>${need?`free cash ${shortRp(Math.min(fc,need))||'0'} of ${shortRp(need)} capital · ${pc}%${pc>=100?' — enough to unlock':''}`:'no capital needed'}${startM(nd.i)!=null?' · unlocks '+blnTh(startM(nd.i)):''}</em>`:'<small>Every stage in the shortlist is unlocked 🎉</small>'}</div>`}
function flywheel(){fwSim=simulate();const D=fwData(),n=D.length;if(n<2)return'';const C=300,R=212,ang=k=>-Math.PI/2+k*2*Math.PI/n,pt=(a,r=R)=>[C+r*Math.cos(a),C+r*Math.sin(a)];
  const arcP=(a1,a2)=>{const[x1,y1]=pt(a1),[x2,y2]=pt(a2);return`M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 ${a2-a1>Math.PI?1:0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`};
  const u=D.filter(d=>d.st==='on').length,u0=(D.findIndex(d=>d.st!=='on')+1||n+1)-1,nk=D.findIndex(d=>d.st==='next'),all=u===n,nr=n>24?13:n>14?17:20;
  let g=`<svg viewBox="0 0 600 600" class="fw-svg" role="img" aria-label="Business flywheel"><defs>
    <radialGradient id="fwCoin"><stop offset="0" stop-color="#fff2b8"/><stop offset=".6" stop-color="#f5c542"/><stop offset="1" stop-color="#d99a00"/></radialGradient>
    <linearGradient id="fwOn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f9a7f"/><stop offset="1" stop-color="#17594a"/></linearGradient>
    <linearGradient id="fwProgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#58b89b"/><stop offset="1" stop-color="#1f6f5c"/></linearGradient>
    <filter id="fwSh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#1f3d35" flood-opacity=".22"/></filter>
    <symbol id="fwLock" viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><rect x="4.5" y="10.5" width="15" height="11" rx="2.5" fill="currentColor"/></symbol></defs>
    <circle cx="${C}" cy="${C}" r="${R+44}" class="fw-ring"/><circle cx="${C}" cy="${C}" r="${R}" class="fw-track"/>`;
  if(all)g+=`<circle id="fwProg" cx="${C}" cy="${C}" r="${R}" class="fw-prog"/>`;
  else if(u0>1)g+=`<path id="fwProg" d="${arcP(ang(0),ang(u0-1))}" class="fw-prog"/>`;
  if(nk>0)g+=`<path id="fwNext" d="${arcP(ang(nk-1),ang(nk))}" class="fw-nextarc"/>`;
  if(!reduceMotion){const pathId=all||u0>1?'fwProg':null,cn=Math.min(10,Math.max(3,u*2)),dur=all?8:Math.max(2.4,u*.9);
    if(pathId)for(let k=0;k<cn;k++)g+=`<circle r="6" fill="url(#fwCoin)" stroke="#c48a00" stroke-width=".8" class="fw-coin"><animateMotion dur="${dur}s" begin="${(-k*dur/cn).toFixed(2)}s" repeatCount="indefinite"><mpath href="#${pathId}"/></animateMotion></circle>`;
    if(nk>0)g+=`<circle r="5" fill="url(#fwCoin)" stroke="#c48a00" stroke-width=".8"><animateMotion dur="1.6s" repeatCount="indefinite"><mpath href="#fwNext"/></animateMotion><animate attributeName="opacity" values="0;1;1;0" dur="1.6s" repeatCount="indefinite"/></circle>`}
  D.forEach((d,k)=>{const[x,y]=pt(ang(k)),[lx,ly]=pt(ang(k),R+nr+16);
    g+=`<g class="fw-node ${d.st}" data-k="${k}" tabindex="0" role="button" aria-label="${k+1}. ${esc(d.i.title)} — ${d.st==='on'?'unlocked':d.st==='next'?'next to unlock':'locked'}"><title>${k+1}. ${esc(d.i.title)}</title>
      ${d.st==='next'?`<circle cx="${x}" cy="${y}" r="${nr}" class="fw-halo"/>`:''}<circle cx="${x}" cy="${y}" r="${nr}" class="fw-dot" ${d.st==='on'?'filter="url(#fwSh)"':''}/>
      ${d.st==='lock'?`<use href="#fwLock" x="${x-nr*.45}" y="${y-nr*.5}" width="${nr*.9}" height="${nr*.9}" class="fw-lk"/>`:`<text x="${x}" y="${y+nr*.3}" text-anchor="middle" class="fw-num" style="font-size:${nr*.82}px">${k+1}</text>`}
      ${d.st==='lock'?`<text x="${lx}" y="${ly+4}" text-anchor="middle" class="fw-out">${k+1}</text>`:''}${d.st==='next'?`<circle id="fwNR" cx="${x}" cy="${y}" r="${nr+7}" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 ${x} ${y})" class="fw-nr"/>`:(()=>{const po=pathOf(d.i);return po?`<circle cx="${x}" cy="${y}" r="${nr+5}" fill="none" stroke="${po.p.color}" stroke-width="2.5" opacity="${d.st==='on'?.9:.45}" class="fw-pd"/>`:''})()}</g>`});
  g+=`<foreignObject x="${C-160}" y="${C-152}" width="320" height="304"><div xmlns="http://www.w3.org/1999/xhtml" class="fw-center" id="fwCenter"></div></foreignObject></svg>`;
  const nd=D[nk];
  return `<div class="card fw"><div class="fw-head"><div><b>Flywheel</b><span>Profit from each business builds the cash that unlocks the next.</span></div><button class="fw-play" id="fwPlay" title="Cycle through the businesses">${fwPaused?'▶ Tour':'❚❚ Tour'}</button></div>
    <div class="fw-stats" id="fwStats"></div>${g}

    <div class="fw-legend"><span><i class="on"></i>Unlocked — running & funding the next</span><span><i class="next"></i>Next to unlock</span><span><i class="lock"></i>Locked until its capital is reached</span></div>${S.paths.length?`<div class="fw-legend paths">${S.paths.filter(p=>p.stages.some(x=>D.some(d=>d.i.id===x))).map(p=>`<span><i style="background:${p.color}"></i>${esc(p.name)}</span>`).join('')}</div>`:''}
    <ol class="fw-list" id="fwList">${D.map((d,k)=>`<li><button data-fw="${k}" class="${d.st}" title="${esc(d.i.title)}"><i>${d.st==='lock'?'🔒':k+1}</i>${esc(d.i.title.length>28?d.i.title.slice(0,26)+'…':d.i.title)}</button></li>`).join('')}</ol></div>`}
function fwShow(k){const D=fwData(),n=D.length;if(!n||!$('#fwCenter'))return;k=(k+n)%n;fwStep=k;const d=D[k],i=d.i,nx=D[(k+1)%n],t=startM(i);
  document.querySelectorAll('.fw-node').forEach(e=>e.classList.toggle('sel',+e.dataset.k===k));
  document.querySelectorAll('.fw-list button').forEach(e=>e.classList.toggle('sel',+e.dataset.fw===k));
  const L=$('#fwList'),B=L&&L.querySelector(`[data-fw="${k}"]`);if(B)L.scrollTo({left:B.parentNode.offsetLeft-L.clientWidth/2+B.offsetWidth/2,behavior:'smooth'});
  const need=cost(i),when=t!=null?blnTh(t):'—';
  const tag=d.st==='on'?(starter(i)?'<span class="fw-tag on">Starter · unlocked</span>':'<span class="fw-tag on">Unlocked</span>'):d.st==='next'?'<span class="fw-tag next">Next unlock</span>':'<span class="fw-tag lock">🔒 Locked</span>';
  const line=d.st==='on'?(k===n-1?'Its profit spins the wheel again from <b>#1</b>':`Its profit helps unlock <b>#${k+2}</b> ${esc(nx.i.title.length>40?nx.i.title.slice(0,38)+'…':nx.i.title)}`)
    :`Unlocks <b>${when}</b> — when free cash${k?` + cash flow from #1–#${k}`:''} covers its capital (<b>${rp(need)||'Rp0'}</b>)`;
  $('#fwCenter').innerHTML=`${tag}<small>#${k+1} of ${n}${i.unit?' · '+esc(uname(i.unit)):''}</small><h3 data-open="${i.id}">${esc(i.title)}</h3>
    <em>${i.capital?'Needed '+rp(i.capital)+(i.alloc?' · allocated '+rp(i.alloc):''):'No capital needed'}${i.income?' · '+rp(i.income)+'/mo':''}${i.income?' · ROI '+Math.round(roi(i)*100)+'%':''}</em>
    <p class="${d.st==='on'?'out':''}">${line}</p>${(()=>{const po=pathOf(i);return po?`<p class="pathl"><i style="background:${po.p.color}"></i>${esc(po.p.name)} path · stage ${po.k+1} of ${po.p.stages.length}${po.p.goal?' → '+esc(po.p.goal):''}</p>`:''})()}<p class="fitl">Ecosystem fit ${fitDots(i.fit)}</p>`}
function fwStart(){clearInterval(fwTimer);fwShow(fwStep);if(!fwPaused&&!reduceMotion)fwTimer=setInterval(()=>{if(!$('#fwCenter')||view!=='ms'){clearInterval(fwTimer);return}fwShow(fwStep+1)},2600)}
function rMs(){const yrs=yearsList(),all=S.ideas.filter(inPlan).flatMap(i=>i.ms.map(m=>({m,i}))),cy=today().slice(0,4);
  $('#msSub').textContent=yrs.length?`${yrs[0]} → ${yrs[yrs.length-1]} · ${all.filter(x=>x.m.done).length}/${all.length} milestones hit`:'Fill in yearly targets & milestone dates to see your roadmap.';
  const first={};S.ideas.forEach(i=>i.ms.forEach(m=>{if(m.date){const k=i.unit||'';if(!first[k]||m.date<first[k])first[k]=m.date}}));
  const nodate=all.filter(x=>!x.m.date);
  const row=({m,i})=>`<li class="${m.done?'done':''} ${late(m)?'late':''}"><label><input type="checkbox" class="ck" data-i="${i.id}" data-m="${m.id}" ${m.done?'checked':''}><span>${esc(m.t)}<button class="rt" data-open="${i.id}">${esc(i.title)}</button></span></label>${m.date?`<small>${fmtDM(m.date)}</small>`:''}</li>`;
  $('#msBody').innerHTML=flywheel()+`<section class="pathsec"><div class="sec-h"><h2>Growth paths</h2><span>${S.paths.length} paths · each stage unlocks when its capital is there</span></div><div id="paths">${pathsHtml()}</div></section>`+planner()+(yrs.length?`<div class="charts"><div class="card"><div class="ch-h"><b>Revenue</b><span><i class="lg t"></i>Target <i class="lg r"></i>Actual</span></div>${bars(yrs,'omzet',shortRp)}</div>
    <div class="card"><div class="ch-h"><b>Employees</b><span>people</span></div>${bars(yrs,'emp',nf)}</div></div>
    <div class="chips ynav">${yrs.map(y=>`<a class="chip ${y===cy?'on':''}" href="#y${y}">${y}</a>`).join('')}</div>`:'')
  +yrs.map((y,n)=>{const yd=Y(y),list=all.filter(x=>x.m.date&&x.m.date.slice(0,4)===y).sort((a,b)=>a.m.date.localeCompare(b.m.date)),dn=list.filter(x=>x.m.done).length;
    const starts=ideaSeq().filter(i=>inPlan(i)&&startOf(i).slice(0,4)===y),need=starts.reduce((a,i)=>a+(+i.capital||0),0),no=seqNo();
    return `<section class="yr ${y===cy?'now':''} ${y<cy?'past':''}" id="y${y}"><div class="yr-h"><h2>${y}</h2><span>${y===cy?'This year · ':''}${list.length?dn+'/'+list.length+' milestones':'Vision'}</span></div>
    ${starts.length?`<div class="yr-start"><span>New businesses${need?` · capital needed <b>${rp(need)}</b>`:''}</span>${starts.map(i=>`<button data-open="${i.id}"><i>#${no[i.id]}</i>${esc(i.title)}${i.capital?`<small>${rp(i.capital)}</small>`:''}</button>`).join('')}</div>`:''}
    <table class="ytbl"><thead><tr><th></th><th>Target</th><th>Actual</th></tr></thead><tbody>${YK.map(([k,l,u])=>{const t=yd.t[k],r=yd.r[k],pc=t&&r?Math.round(r/t*100):null;
      return `<tr><th>${l}<small>${u}</small></th><td><input class="num" data-y="${y}" data-s="t" data-k="${k}" value="${nf(t)}" inputmode="numeric" placeholder="–"></td><td><input class="num" data-y="${y}" data-s="r" data-k="${k}" value="${nf(r)}" inputmode="numeric" placeholder="–">${pc!==null?`<em class="${pc>=100?'ok':''}">${pc}%</em>`:''}</td></tr>`}).join('')}</tbody></table>
    ${list.length?`<ul class="tgt">${list.map(row).join('')}</ul>`:''}</section>`}).join('')
  +`<button class="btn soft addyr" data-addyr>+ Add year</button>`
  +(nodate.length?`<section class="yr"><div class="yr-h"><h2>No date yet</h2><span>${nodate.length} milestones</span></div><ul class="tgt">${nodate.map(row).join('')}</ul></section>`:'');fwStart();fwStats()}
const mb=$('#msBody');
mb.addEventListener('click',e=>{const fn=e.target.closest('.fw-node,[data-fw]');if(e.target.closest('#fwCenter [data-open]'))return openIdea(e.target.closest('[data-open]').dataset.open);if(fn){fwPaused=true;clearInterval(fwTimer);fwShow(+(fn.dataset.k??fn.dataset.fw));$('#fwPlay').textContent='▶ Tour';return}
  if(e.target.id==='fwPlay'){fwPaused=!fwPaused;e.target.textContent=fwPaused?'▶ Tour':'❚❚ Tour';fwStart();return}
  if(e.target.closest('[data-goplan]')){planOpen=true;rMs();const pl=document.querySelector('.card.plan');if(pl)pl.scrollIntoView({behavior:'smooth',block:'start'});return}

  if(e.target.closest('#paths [data-newpath],#paths [data-editpath]'))return pathsClick(e);
  const o=e.target.closest('[data-open]');if(o){e.preventDefault();return openIdea(o.dataset.open)}
  if(e.target.closest('[data-addyr]')){const ys=yearsList(),n=String(ys.length?+ys[ys.length-1]+1:+today().slice(0,4));Y(n);save();rMs();document.getElementById('y'+n).scrollIntoView({behavior:'smooth'})}
  const a=e.target.closest('.ynav a');if(a){e.preventDefault();document.querySelector(a.getAttribute('href')).scrollIntoView({behavior:'smooth',block:'start'})}});
mb.addEventListener('toggle',e=>{if(e.target.classList.contains('plan'))planOpen=e.target.open},true);
mb.addEventListener('input',e=>{const t=e.target;
  if(t.hasAttribute('data-mn')){idea(t.dataset.pid)[t.dataset.pf]=fromMn(t.value);save();return}
  if(t.dataset.pf||(t.dataset.pp&&t.dataset.pp!=='prio')){const n=toNum(t.value);t.value=t.dataset.pp&&t.dataset.pp!=='cash'?String(n):nf(n);if(t.dataset.pf)idea(t.dataset.pid)[t.dataset.pf]=n;else S.plan[t.dataset.pp]=n;save();return}if(!t.classList.contains('num'))return;const n=toNum(t.value);t.value=n?n.toLocaleString('id-ID'):'';const o=Y(t.dataset.y)[t.dataset.s];if(n)o[t.dataset.k]=n;else delete o[t.dataset.k];save()});
mb.addEventListener('change',e=>{const t=e.target,y=scrollY;
  if(t.dataset.pf||t.dataset.pp){if(t.dataset.pp==='prio')S.plan.prio=t.value;const i=t.dataset.pid&&idea(t.dataset.pid);plannedToast(reschedule(),i);fwStep=0;keepFocus(rMs);return}
  if(t.classList.contains('num')){rMs();scrollTo(0,y);return}
  if(!t.dataset.m)return;const i=idea(t.dataset.i),m=i.ms.find(x=>x.id===t.dataset.m);m.done=t.checked;if(m.done&&i.status==='ide')i.status='jalan';if(!m.done&&i.status==='selesai')i.status='jalan';
  if(m.done&&i.ms.every(x=>x.done)){i.status='selesai';toast('All targets hit — business marked Done 🎉')}else if(m.done)toast('Milestone hit ✓');save();rMs();scrollTo(0,y)});

/* ---------- canvas ---------- */
const narrow=matchMedia('(max-width:720px)');
const cellTa=(id,k)=>`<textarea class="cell" data-i="${id}" data-k="${k}" rows="2" placeholder="One point per line">${esc(((S.bmc[id]||{})[k]||[]).map(x=>x.t).join('\n'))}</textarea>`;
function bmcTable(id,compact){const B=Object.fromEntries(BMC.map(([k,t,h],n)=>[k,{t,h,n:n+1}]));
  const head=k=>`<div class="ch"><i>${B[k].n}</i>${B[k].t}</div><div class="hint">${B[k].h}</div>`;
  if(compact)return `<table class="bmct compact"><tbody>${BMC.map(([k])=>`<tr class="${k==='vp'?'vp':''}"><th>${head(k)}</th><td>${cellTa(id,k)}</td></tr>`).join('')}</tbody></table>`;
  const td=(k,a='')=>`<td ${a} class="${k==='vp'?'vp':''}">${head(k)}${cellTa(id,k)}</td>`;
  return `<table class="bmct"><colgroup>${'<col>'.repeat(10)}</colgroup><tbody>
  <tr>${td('kp','colspan="2" rowspan="2"')}${td('ka','colspan="2"')}${td('vp','colspan="2" rowspan="2"')}${td('cr','colspan="2"')}${td('cs','colspan="2" rowspan="2"')}</tr>
  <tr>${td('kr','colspan="2"')}${td('ch','colspan="2"')}</tr>
  <tr class="bottom">${td('cost','colspan="5"')}${td('rev','colspan="5"')}</tr></tbody></table>`}
function growCells(root){root.querySelectorAll('textarea.cell').forEach(grow)}
function rBmc(){if(!idea(bmcIdea))bmcIdea=(ideaSorted()[0]||{}).id||null;
  if(!bmcIdea){$('#bmcChips').innerHTML='';$('#bmc').innerHTML=`<div class="empty"><h3>No businesses yet</h3><p>Add a business first, then fill in its BMC.</p></div>`;return}
  const i=idea(bmcIdea),u=unit(i.unit);
  $('#bmcChips').innerHTML=`<div class="pick"><select class="sel" id="bmcSel" aria-label="Choose business">${ideaOptions(bmcIdea)}</select><button class="btn soft" data-open="${i.id}">Milestones</button></div>`;
  $('#bmc').innerHTML=`<div class="bmc-title"><h2>${esc(i.title||'Untitled')}</h2>${u?`<span>${esc(u.name)}${u.entity?' · '+esc(u.entity):''}</span>`:''}</div>`+bmcTable(i.id,narrow.matches);growCells($('#bmc'))}
narrow.addEventListener('change',()=>{if(view==='bmc')rBmc();if(openId)rSheet()});
$('#bmcChips').onchange=e=>{if(e.target.id==='bmcSel'){bmcIdea=e.target.value;rBmc()}};
$('#bmcChips').onclick=e=>{const o=e.target.closest('[data-open]');if(o)openIdea(o.dataset.open)};
function onCell(e){const t=e.target;if(!t.classList.contains('cell'))return false;const b=S.bmc[t.dataset.i]=S.bmc[t.dataset.i]||emptyBmc();
  b[t.dataset.k]=t.value.split('\n').map(x=>x.replace(/^\s*[•\-*]\s*/,'').trim()).filter(Boolean).map(x=>({id:uid(),t:x}));grow(t);save();return true}
$('#bmc').addEventListener('input',onCell);

/* ---------- menu & data ---------- */
const menu=$('#menu');
$('#menuBtn').onclick=e=>{e.stopPropagation();menu.hidden=!menu.hidden};
document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target))menu.hidden=true});
async function copy(t){try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}}
/* ---------- Google Sheets backup (via the user's own Apps Script web app) ---------- */
const GSK='bizplanner.gs';
const GS=Object.assign({url:'',key:'',last:'',auto:true},JSON.parse(localStorage.getItem(GSK)||'{}'));
if(!GS.key)GS.key=uid()+uid();const gsSave=()=>localStorage.setItem(GSK,JSON.stringify(GS));gsSave();
const gsCode=()=>`// BizPlanner backup — paste into Extensions → Apps Script, then Deploy → New deployment → Web app
const KEY='${GS.key}';
function doPost(e){const d=JSON.parse(e.postData.contents);if(d.key!==KEY)return out({ok:false,error:'wrong key'});
  const ss=SpreadsheetApp.getActive();Object.keys(d.tables).forEach(n=>put(ss,n,d.tables[n]));
  const raw=JSON.stringify(d.data),rows=[['Do not edit — the app restores from this sheet']];for(let i=0;i<raw.length;i+=40000)rows.push([raw.slice(i,i+40000)]);
  put(ss,'_backup',rows);return out({ok:true})}
function doGet(e){if(e.parameter.key!==KEY)return out({ok:false,error:'wrong key'});const sh=SpreadsheetApp.getActive().getSheetByName('_backup');
  if(!sh||sh.getLastRow()<2)return out({ok:false,error:'no backup yet'});
  return out({ok:true,data:JSON.parse(sh.getRange(2,1,sh.getLastRow()-1,1).getValues().map(r=>r[0]).join(''))})}
function put(ss,name,rows){const sh=ss.getSheetByName(name)||ss.insertSheet(name);sh.clear();if(!rows.length)return;
  const w=Math.max(...rows.map(r=>r.length));sh.getRange(1,1,rows.length,w).setNumberFormat('@').setValues(rows.map(r=>{r=r.map(v=>v==null?'':String(v));while(r.length<w)r.push('');return r}));
  sh.setFrozenRows(1);sh.getRange(1,1,1,w).setFontWeight('bold')}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}`;
function gsTables(){const no=seqNo(),seq=ideaSeq();
  return{'Businesses':[['#','Business','Unit','Status','Capital (Rp)','Income / month (Rp)','Starts','Milestones hit','Goal & notes'],...seq.map(i=>[no[i.id],i.title,uname(i.unit),STATUS[i.status],i.capital||'',i.income||'',startOf(i),i.ms.filter(m=>m.done).length+'/'+i.ms.length,i.why])],
    'Milestones':[['#','Business','Milestone','Target date','Done'],...seq.flatMap(i=>sortMs(i.ms).map(m=>[no[i.id],i.title,m.t,m.date||'',m.done?'Yes':'No']))],
    'BMC':[['#','Business',...BMC.map(b=>b[1])],...seq.map(i=>[no[i.id],i.title,...BMC.map(([k])=>((S.bmc[i.id]||{})[k]||[]).map(x=>'• '+x.t).join('\n'))])],
    'Yearly targets':[['Year',...YK.flatMap(([,l])=>[l+' target',l+' actual'])],...yearsList().map(y=>[y,...YK.flatMap(([k])=>[(Y(y).t[k]||''),(Y(y).r[k]||'')])])]}}
let gsBusy=false,gsTimer=null;
async function gsBackup(quiet){if(!GS.url||gsBusy)return;gsBusy=true;gsUI();
  try{const r=await fetch(GS.url,{method:'POST',body:JSON.stringify({key:GS.key,tables:gsTables(),data:S})});const j=await r.json();if(!j.ok)throw new Error(j.error||'failed');
    GS.last=new Date().toISOString();GS.dirty=false;gsSave();if(!quiet)toast('Backed up to Google Sheets ✓')}
  catch(e){if(!quiet)toast(navigator.onLine?'Backup failed — check the web app URL & access (Anyone)':'Offline — will back up when you are online')}
  gsBusy=false;gsUI()}
function gsAuto(){if(!GS.url||!GS.auto)return;GS.dirty=true;clearTimeout(gsTimer);gsTimer=setTimeout(()=>navigator.onLine&&gsBackup(true),20000)}
addEventListener('online',()=>{if(GS.url&&GS.auto&&GS.dirty)gsBackup(true)});
const ago=t=>{if(!t)return'never';const m=Math.round((Date.now()-new Date(t))/6e4);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})};
function gsUI(){$('#gsState').textContent=GS.url?`Last backup: ${ago(GS.last)}`:'Not connected yet';const b=$('#gsBody');if(!$('#gsDlg').open)return;
  b.innerHTML=GS.url?`<div class="stat">Connected · last backup <b>${ago(GS.last)}</b></div>
    <button class="btn big" id="gsNow" ${gsBusy?'disabled':''}>${gsBusy?'Backing up…':'Back up now'}</button>
    <label class="chk"><input type="checkbox" id="gsAuto" ${GS.auto?'checked':''}> Back up automatically after changes</label>
    <p>Your sheet gets tabs: Businesses, Milestones, BMC, Yearly targets — plus a hidden-style <code>_backup</code> tab used to restore.</p>
    <div class="links"><button id="gsRestore">Restore from Google Sheets</button><button id="gsOff">Disconnect</button><button id="gsSeed" class="warn">Reset to starting data</button></div>`
  :`<p>One-time setup (about 2 minutes). Your data goes only to your own Google Sheet.</p>
    <ol><li>Open <b>sheets.new</b> on a computer and name the sheet, e.g. “BizPlanner backup”.</li>
    <li>Go to <b>Extensions → Apps Script</b>, delete what is there and paste the code. <button class="btn soft" id="gsCopy" style="margin-top:6px">Copy code</button></li>
    <li>Click <b>Deploy → New deployment → Web app</b>. Execute as: <b>Me</b>. Who has access: <b>Anyone</b>. Deploy and allow access.</li>
    <li>Copy the <b>Web app URL</b> and paste it here:</li></ol>
    <input id="gsUrl" placeholder="https://script.google.com/macros/s/…/exec" inputmode="url" autocomplete="off">
    <button class="btn big" id="gsConnect">Connect & back up</button>
    <div class="links"><button id="gsSeed" class="warn">Reset to starting data</button></div>`}
const gd=$('#gsDlg');$('#gsClose').onclick=()=>gd.close();
gd.addEventListener('click',async e=>{const id=e.target.id;
  if(id==='gsCopy'){await copy(gsCode());toast('Code copied — paste it into Apps Script')}
  else if(id==='gsConnect'){const u=$('#gsUrl').value.trim();if(!/^https:\/\/script\.google(usercontent)?\.com\/.+/.test(u)){toast('Paste the Web app URL from Apps Script');return}GS.url=u;gsSave();await gsBackup();if(!GS.last){GS.url='';gsSave()}gsUI()}
  else if(id==='gsNow')gsBackup();
  else if(id==='gsOff'&&confirm('Disconnect this Google Sheet? Your sheet stays as it is.')){GS.url='';GS.last='';gsSave();gsUI()}
  else if(id==='gsRestore'){if(!confirm('Replace the data on this device with the last backup in Google Sheets?'))return;
    try{const j=await(await fetch(GS.url+(GS.url.includes('?')?'&':'?')+'key='+encodeURIComponent(GS.key))).json();if(!j.ok)throw new Error(j.error);S=toV3(norm(j.data));if(S.planned!==2){S.planned=2;reschedule()}save();render();toast('Restored from Google Sheets');gd.close()}
    catch(err){toast('Restore failed: '+(err.message||'check the connection'))}}
  else if(id==='gsSeed'){if(typeof SEED!=='undefined'&&confirm('Replace all data with the starting data from Roadmap.xlsx? Your changes on this device will be lost.')){S=norm(JSON.parse(JSON.stringify(SEED)));S.planned=2;reschedule();render();toast('Starting data loaded');gd.close()}}});
gd.addEventListener('change',e=>{if(e.target.id==='gsAuto'){GS.auto=e.target.checked;gsSave()}});
let deferred;
const M={install:async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice;deferred=null;menu.querySelector('[data-m=install]').hidden=true},
  gs:()=>{gd.showModal();gsUI()}};
menu.onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;menu.hidden=true;M[b.dataset.m]()};
gsUI();

/* ---------- PWA ---------- */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;menu.querySelector('[data-m=install]').hidden=false});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
render();
