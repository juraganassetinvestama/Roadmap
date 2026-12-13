const KEY='bizplanner.v2',OLD='bizplanner.v1';
const BMC=[['kp','Mitra Kunci','Siapa partner & pemasok utama?'],['ka','Aktivitas Kunci','Kegiatan terpenting agar bisnis jalan'],['kr','Sumber Daya Kunci','Aset utama: orang, alat, modal, merek'],['vp','Proposisi Nilai','Masalah apa yang kamu selesaikan? Kenapa memilihmu?'],['cr','Hubungan Pelanggan','Cara mendapatkan & menjaga pelanggan'],['ch','Saluran','Cara menjangkau & menjual'],['cs','Segmen Pelanggan','Untuk siapa nilai ini diciptakan?'],['cost','Struktur Biaya','Biaya terbesar'],['rev','Arus Pendapatan','Dari mana uang masuk?']];
const STATUS={jalan:'Berjalan',ide:'Rencana',tunda:'Ditunda',selesai:'Selesai'};
const ORDER={jalan:0,ide:1,tunda:2,selesai:3};
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmt=d=>d?new Date(d+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:d.slice(0,4)===today().slice(0,4)?undefined:'numeric'}):'';
const late=m=>m.date&&!m.done&&m.date<today();
const rp=n=>{n=+n||0;if(!n)return'';const f=(v,u)=>'Rp'+(Math.round(v*10)/10).toLocaleString('id-ID')+' '+u;return n>=1e12?f(n/1e12,'T'):n>=1e9?f(n/1e9,'M'):n>=1e6?f(n/1e6,'jt'):'Rp'+n.toLocaleString('id-ID')};
const toNum=v=>+String(v||'').replace(/[^\d]/g,'')||0;
const emptyBmc=()=>Object.fromEntries(BMC.map(([k])=>[k,[]]));

/* ---------- data ---------- */
function norm(d){d=d||{};d.name=d.name||'Bisnis Saya';d.units=Array.isArray(d.units)?d.units:[];d.ideas=Array.isArray(d.ideas)?d.ideas:[];d.bmc=d.bmc||{};
  // old flat canvas -> its own idea
  if(BMC.some(([k])=>Array.isArray(d.bmc[k]))){const flat={};BMC.forEach(([k])=>{flat[k]=d.bmc[k]||[];delete d.bmc[k]});
    if(BMC.some(([k])=>flat[k].length)){const i={id:uid(),title:'Canvas bisnis utama',why:'',status:'jalan',steps:[],ms:[],created:0};d.ideas.unshift(i);d.bmc[i.id]=flat}}
  d.units.forEach(u=>{u.id=u.id||uid();u.name=u.name||'Tanpa nama'});
  const ids=new Set(d.units.map(u=>u.id)),bmc={};
  d.ideas.forEach(i=>{i.id=i.id||uid();i.steps=i.steps||[];i.ms=i.ms||[];i.status=STATUS[i.status]?i.status:'ide';i.title=i.title||'';i.why=i.why||'';if(!ids.has(i.unit))i.unit='';
    const b=d.bmc[i.id]||{};bmc[i.id]=Object.fromEntries(BMC.map(([k])=>[k,(Array.isArray(b[k])?b[k]:[]).map(x=>typeof x==='string'?{id:uid(),t:x}:x).filter(x=>x&&x.t)]))});
  d.bmc=bmc;d.years=d.years&&typeof d.years==='object'?d.years:{};Object.values(d.years).forEach(y=>{y.t=y.t||{};y.r=y.r||{}});return d}
function migrate(o){const u={id:uid(),name:'Umum'},d={name:o.name,units:[u],bmc:Object.fromEntries(BMC.map(([k])=>[k,((o.bmc||{})[k]||[]).map(n=>({id:uid(),t:n.t}))])),ideas:[]};
  const g={};(o.milestones||[]).forEach(m=>(g[m.cat||'Umum']=g[m.cat||'Umum']||[]).push(m));
  d.ideas=Object.entries(g).map(([c,ms])=>({id:uid(),unit:u.id,title:c,why:'',status:ms.every(m=>m.status==='done')?'selesai':'jalan',steps:[],ms:ms.map(m=>({id:uid(),t:m.title,date:m.due||m.start||'',done:m.status==='done'})),created:Date.now()}));return norm(d)}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d)return norm(d)}catch(e){}
  try{const o=JSON.parse(localStorage.getItem(OLD));if(o&&(o.milestones||[]).length)return migrate(o)}catch(e){}
  return norm(typeof SEED!=='undefined'?JSON.parse(JSON.stringify(SEED)):{})}
function upgrade(d){if(typeof SEED!=='undefined'&&d.ideas&&d.ideas.length&&!d.ideas.some(i=>i.capital)){
    const by=Object.fromEntries(SEED.ideas.map(i=>[i.title,i]));let ch=0;
    d.ideas.forEach(i=>{const s=by[i.title]||(i.title==='Build brand Coffee — kopiBRU'?by['Build brand Coffee']:null);if(!s)return;i.capital=s.capital;const md=Object.fromEntries(s.ms.map(m=>[m.t,m.date]));i.ms.forEach(m=>{if(md[m.t]){m.date=md[m.t];ch++}})});
    Object.entries(SEED.years).forEach(([k,v])=>{d.years=d.years||{};if(!d.years[k])d.years[k]={t:{...v.t},r:{}}});if(ch)localStorage.setItem(KEY,JSON.stringify(d))}
// replace untouched first-draft yearly targets with the realistic ones
  const y=d.years||{};if(typeof SEED!=='undefined'&&(y['2027']||{}).t&&y['2027'].t.omzet===1.5e9&&(y['2050']||{}).t&&y['2050'].t.omzet===2.5e12){Object.entries(SEED.years).forEach(([k,v])=>{y[k]=y[k]||{t:{},r:{}};y[k].t={...v.t}});localStorage.setItem(KEY,JSON.stringify(d))}return d}
let S=upgrade(load()),view='ide',statusF='all',unitF='all',bmcIdea=null,openId=null;
function save(){S.updated=new Date().toISOString();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Gagal menyimpan otomatis — simpan cadangan!')}}
const idea=id=>S.ideas.find(i=>i.id===id);
const unit=id=>S.units.find(u=>u.id===id);
function prog(i){const all=[...i.steps,...i.ms],d=all.filter(x=>x.done).length;return{d,n:all.length,p:all.length?Math.round(d/all.length*100):(i.status==='selesai'?100:0)}}
const sortMs=a=>a.slice().sort((x,y)=>(x.date||'9999').localeCompare(y.date||'9999'));
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2600)}
const uname=id=>{const u=unit(id);return u?u.name.split(' — ')[0]:''};
const bmcFill=id=>{const b=S.bmc[id]||{};return BMC.filter(([k])=>(b[k]||[]).length).length};
const startOf=i=>i.ms.reduce((a,m)=>m.date&&(!a||m.date<a)?m.date:a,'');
const ideaSeq=()=>S.ideas.slice().sort((x,y)=>(startOf(x)||'9999').localeCompare(startOf(y)||'9999')||(+x.capital||0)-(+y.capital||0));
const seqNo=()=>Object.fromEntries(ideaSeq().map((i,n)=>[i.id,n+1]));
const ideaSorted=()=>{const uo=Object.fromEntries(S.units.map((u,n)=>[u.id,n]));return S.ideas.slice().sort((x,y)=>(uo[x.unit]??99)-(uo[y.unit]??99)||(x.created||0)-(y.created||0))};
const ideaOptions=cur=>[...S.units.map(u=>[u.id,u.name]),['','Lainnya']].map(([id,n])=>{const l=ideaSorted().filter(i=>i.unit===id);return l.length?`<optgroup label="${esc(n)}">${l.map(i=>`<option value="${i.id}" ${i.id===cur?'selected':''}>${esc(i.title||'Tanpa judul')} · ${bmcFill(i.id)}/9</option>`).join('')}</optgroup>`:''}).join('');

/* ---------- nav ---------- */
$('#nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;view=b.dataset.v;document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+view));render();scrollTo(0,0)};
$('#bizName').oninput=e=>{S.name=e.target.value;document.title=(S.name||'BizPlanner')+' · BizPlanner';save()};
function render(){$('#bizName').value=S.name;document.title=(S.name||'BizPlanner')+' · BizPlanner';({ide:rIdeas,ms:rMs,bmc:rBmc})[view]()}

/* ---------- ideas ---------- */
function card(i){const no=(card.no||{})[i.id];const st=i.steps.filter(s=>s.done).length,md=i.ms.filter(m=>m.done).length,pp=i.ms.length?Math.round(md/i.ms.length*100):0;
  return `<div class="idea" data-id="${i.id}"><button class="ihead" data-open="${i.id}"><div class="r1"><span class="st st-${i.status}">${STATUS[i.status]}</span><span class="ulab">${esc(uname(i.unit))}</span></div>
  <div class="seqcap"><b>#${no||'–'}</b>${i.capital?`<span>Modal ${rp(i.capital)}</span>`:''}${startOf(i)?`<span>Mulai ${fmt(startOf(i))}</span>`:''}</div><h3>${esc(i.title)||'<span style="color:var(--faint)">Tanpa judul</span>'}</h3>${i.why?`<p>${esc(i.why.split('\n')[0])}</p>`:''}</button>
  <div class="tgt-h"><span>Milestone / target</span><b>${md}/${i.ms.length}</b></div>
  ${i.ms.length?`<div class="pr"><div class="bar"><i style="width:${pp}%"></i></div><span>${pp}%</span></div>`:''}
  <ul class="tgt">${sortMs(i.ms).map(m=>`<li class="${m.done?'done':''} ${late(m)?'late':''}"><label><input type="checkbox" class="ck" data-m="${m.id}" ${m.done?'checked':''}><span>${esc(m.t)}</span></label>${m.date?`<small>${fmt(m.date)}</small>`:''}</li>`).join('')}</ul>
  <form class="tgt-add" data-add="${i.id}"><span>+</span><input name="t" placeholder="Tambah target" autocomplete="off" enterkeyhint="done"></form>
  <div class="ifoot"><span>${st}/${i.steps.length} langkah · BMC ${bmcFill(i.id)}/9</span><button data-open="${i.id}">Detail →</button></div></div>`}
const sortIdeas=a=>{const o=seqNo();return a.slice().sort((x,y)=>o[x.id]-o[y.id])};
function rIdeas(){if(unitF!=='all'&&unitF!==''&&!unit(unitF))unitF='all';
  const inU=i=>unitF==='all'||i.unit===unitF,cnt=k=>S.ideas.filter(i=>inU(i)&&(k==='all'||i.status===k)).length;
  $('#chips').innerHTML=[['all','Semua'],...Object.entries(STATUS)].map(([k,l])=>`<button class="chip ${statusF===k?'on':''}" data-f="${k}">${l}<b>${cnt(k)}</b></button>`).join('')
    +`<select class="chip usel" id="unitSel" aria-label="Filter unit"><option value="all">Semua unit</option>${S.units.map(u=>`<option value="${u.id}" ${unitF===u.id?'selected':''}>${esc(uname(u.id))}</option>`).join('')}${S.ideas.some(i=>!i.unit)?`<option value="" ${unitF===''?'selected':''}>Lainnya</option>`:''}</select>`;
  const act=S.ideas.filter(i=>i.status==='jalan').length,ms=S.ideas.flatMap(i=>i.ms),lt=ms.filter(late).length;
  $('#ideSub').textContent=S.ideas.length?`${S.ideas.length} roadmap · ${act} berjalan · ${ms.filter(m=>m.done).length}/${ms.length} milestone tercapai${lt?' · '+lt+' terlambat':''}`:'Pecah tiap roadmap menjadi langkah & milestone.';
  if(!S.ideas.length){$('#ideas').innerHTML=`<div class="empty"><h3>Belum ada roadmap</h3><p>Tulis satu rencana, lalu pecah menjadi langkah kecil dan milestone bertanggal.</p><button class="btn" data-new>+ Tambah roadmap pertama</button></div>`;return}
  const list=sortIdeas(S.ideas.filter(i=>inU(i)&&(statusF==='all'||i.status===statusF)));
  card.no=seqNo();$('#ideas').innerHTML=list.length?list.map(card).join(''):`<div class="empty"><p style="margin:0">Tidak ada roadmap untuk filter ini.</p></div>`}
$('#chips').onclick=e=>{const c=e.target.closest('[data-f]');if(c){statusF=c.dataset.f;rIdeas()}};
$('#chips').onchange=e=>{if(e.target.id==='unitSel'){unitF=e.target.value;rIdeas()}};
$('#ideas').onclick=e=>{const o=e.target.closest('[data-open]');if(o)return openIdea(o.dataset.open);if(e.target.closest('[data-new]'))newIdea()};
$('#ideas').onchange=e=>{const c=e.target.closest('[data-m]');if(!c)return;const i=idea(c.closest('.idea').dataset.id),m=i.ms.find(x=>x.id===c.dataset.m);m.done=c.checked;
  if(m.done&&i.status==='ide')i.status='jalan';if(i.ms.length&&i.ms.every(x=>x.done)&&m.done){i.status='selesai';toast('Semua target tercapai — roadmap ditandai Selesai 🎉')}else if(m.done)toast('Target tercapai ✓');
  if(!m.done&&i.status==='selesai')i.status='jalan';save();const y=scrollY;rIdeas();scrollTo(0,y)};
$('#ideas').addEventListener('submit',e=>{e.preventDefault();const f=e.target,i=idea(f.dataset.add),t=f.t.value.trim();if(!t)return;i.ms.push({id:uid(),t,date:'',done:false});save();const y=scrollY;rIdeas();scrollTo(0,y);
  document.querySelector(`form[data-add="${i.id}"] input`).focus()});
function newIdea(){const i={id:uid(),unit:unitF!=='all'?unitF:'',title:'',why:'',status:'ide',steps:[],ms:[],created:Date.now()};S.ideas.push(i);S.bmc[i.id]=emptyBmc();save();openIdea(i.id,true)}
$('#newIdea').onclick=newIdea;

/* ---------- unit dialog ---------- */
const ud=$('#unitDlg'),uf=$('#unitForm');
function editUnit(id,after){const u=unit(id)||{};ud._id=id;ud._after=after;$('#unitTitle').textContent=id?'Ubah unit bisnis':'Unit bisnis baru';
  uf.name.value=u.name||'';uf.entity.value=u.entity||'';uf.capital.value=u.capital?(+u.capital).toLocaleString('id-ID'):'';uf.alloc.value=u.alloc?(+u.alloc).toLocaleString('id-ID'):'';uf.tag.value=u.tag||'';
  $('#unitDel').hidden=!id;ud.showModal();uf.name.focus()}
uf.onsubmit=e=>{e.preventDefault();const v={name:uf.name.value.trim(),entity:uf.entity.value.trim(),capital:toNum(uf.capital.value),alloc:toNum(uf.alloc.value),tag:uf.tag.value.trim()};if(!v.name)return;
  let u=unit(ud._id);if(u)Object.assign(u,v);else{u={id:uid(),...v};S.units.push(u);S.bmc[u.id]=emptyBmc()}
  save();ud.close();if(ud._after)ud._after(u.id);render()};
['capital','alloc'].forEach(k=>uf[k].addEventListener('input',e=>{const n=toNum(e.target.value);e.target.value=n?n.toLocaleString('id-ID'):''}));
$('#unitCancel').onclick=()=>ud.close();
$('#unitDel').onclick=()=>{const u=unit(ud._id),n=S.ideas.filter(i=>i.unit===u.id).length;
  if(!confirm(`Hapus unit "${u.name}"?${n?` ${n} roadmap di dalamnya pindah ke "Lainnya".`:''} `))return;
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
  $('#sheet').innerHTML=`<div class="sh-top"><button class="back" data-a="close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>Kembali</button><span style="font-size:12.5px;color:var(--faint)">Tersimpan otomatis</span></div>
  <textarea class="t-title" data-f="title" rows="1" placeholder="Nama roadmap, mis. Buka cabang kedua">${esc(i.title)}</textarea>
  <div class="seg">${Object.entries(STATUS).map(([k,l])=>`<button data-s="${k}" class="${i.status===k?'on':''}">${l}</button>`).join('')}</div>
  <label class="lbl">Modal yang dibutuhkan (Rp)</label>
  <input class="sel" data-cap value="${i.capital?(+i.capital).toLocaleString('id-ID'):''}" inputmode="numeric" placeholder="0">
  <label class="lbl">Unit / departemen</label>
  <select class="sel" data-unit>${S.units.map(u=>`<option value="${u.id}" ${i.unit===u.id?'selected':''}>${esc(u.name)}</option>`).join('')}<option value="" ${!i.unit?'selected':''}>— Lainnya —</option><option value="__new">+ Unit baru…</option></select>
  <label class="lbl">Tujuan & catatan</label>
  <textarea class="t-why" data-f="why" rows="2" placeholder="Kenapa ini penting? Mis. menambah omzet 30% tanpa menambah sewa tempat">${esc(i.why)}</textarea>
  <div class="sec"><div class="sec-h"><h4>Langkah</h4><span>${i.steps.length?sp+' dari '+i.steps.length+' selesai':'Apa saja yang harus dikerjakan?'}</span></div>
    <div class="box"><ul class="chk">${i.steps.map(s=>`<li data-k="steps" data-id="${s.id}" class="${s.done?'done':''}"><input type="checkbox" class="ck" ${s.done?'checked':''} aria-label="Selesai"><textarea class="txt" rows="1">${esc(s.t)}</textarea><button class="x" data-a="del" aria-label="Hapus">×</button></li>`).join('')}</ul>
    <form class="add" data-k="steps"><span class="plus">+</span><input name="t" placeholder="Tambah langkah, tekan Enter" enterkeyhint="done" autocomplete="off"></form></div></div>
  <div class="sec"><div class="sec-h"><h4>Milestone</h4><span>${i.ms.length?md+' dari '+i.ms.length+' tercapai':'Titik pencapaian bertanggal'}</span></div>
    <div class="box"><ul class="chk">${sortMs(i.ms).map(m=>`<li data-k="ms" data-id="${m.id}" class="${m.done?'done':''} ${late(m)?'late':''}"><input type="checkbox" class="ck" ${m.done?'checked':''} aria-label="Tercapai"><textarea class="txt" rows="1">${esc(m.t)}</textarea><input type="date" class="dt" value="${m.date||''}" aria-label="Tanggal target"><button class="x" data-a="del" aria-label="Hapus">×</button></li>`).join('')}</ul>
    <form class="add" data-k="ms"><span class="plus">+</span><input name="t" placeholder="Milestone baru" autocomplete="off"><input type="date" name="date" aria-label="Tanggal target"><button class="go">Tambah</button></form></div></div>
  <div class="sec"><div class="sec-h"><h4>Business Model Canvas</h4><span>${bmcFill(i.id)} dari 9 blok terisi</span></div>
    ${bmcTable(i.id,true)}</div>
  <button class="del-idea" data-a="delidea">Hapus roadmap ini</button>`;
  document.querySelectorAll('#sheet textarea').forEach(grow)}

const sh=$('#sheet');
sh.addEventListener('input',e=>{if(onCell(e))return;const i=idea(openId),t=e.target;if(!i)return;
  if(t.hasAttribute('data-cap')){const n=toNum(t.value);t.value=n?n.toLocaleString('id-ID'):'';i.capital=n;save();return}
  if(t.dataset.f){i[t.dataset.f]=t.dataset.f==='title'?t.value.replace(/\n/g,''):t.value;if(t.tagName==='TEXTAREA')grow(t);save();return}
  const li=t.closest('li[data-id]');if(li&&t.classList.contains('txt')){i[li.dataset.k].find(x=>x.id===li.dataset.id).t=t.value.replace(/\n/g,' ');grow(t);save()}});
sh.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f==='title'){e.preventDefault();$('.t-why').focus()}
  if(e.key==='Enter'&&e.target.classList.contains('txt')){e.preventDefault();e.target.blur()}});
sh.addEventListener('change',e=>{const i=idea(openId),t=e.target;if(!i)return;
  if(t.hasAttribute('data-unit')){if(t.value==='__new'){t.value=i.unit;editUnit(null,id=>{i.unit=id;save();rSheet()})}else{i.unit=t.value;save()}return}
  const li=t.closest('li[data-id]');if(!li)return;const it=i[li.dataset.k].find(x=>x.id===li.dataset.id);
  if(t.classList.contains('ck')){it.done=t.checked;if(t.checked&&i.status==='ide')i.status='jalan';const p=prog(i);if(p.n&&p.d===p.n&&t.checked){i.status='selesai';toast('Semua beres — roadmap ditandai Selesai 🎉')}save();rSheet()}
  else if(t.classList.contains('dt')){it.date=t.value;save();rSheet()}
  else if(t.classList.contains('txt')&&!t.value.trim()){i[li.dataset.k]=i[li.dataset.k].filter(x=>x!==it);save();rSheet()}});
sh.addEventListener('click',e=>{const i=idea(openId);if(!i)return;const a=e.target.closest('[data-a]'),s=e.target.closest('[data-s]');
  if(s){i.status=s.dataset.s;save();rSheet();return}if(!a)return;
  if(a.dataset.a==='close')requestClose();
  else if(a.dataset.a==='del'){const li=a.closest('li');i[li.dataset.k]=i[li.dataset.k].filter(x=>x.id!==li.dataset.id);save();rSheet()}
  else if(a.dataset.a==='delidea'&&confirm('Hapus roadmap "'+(i.title||'tanpa judul')+'" beserta semua langkah & milestone-nya?')){S.ideas=S.ideas.filter(x=>x!==i);delete S.bmc[i.id];save();requestClose()}});
sh.addEventListener('submit',e=>{e.preventDefault();const i=idea(openId),f=e.target,k=f.dataset.k,t=f.t.value.trim();if(!t){f.t.focus();return}
  i[k].push(k==='ms'?{id:uid(),t,date:f.date.value,done:false}:{id:uid(),t,done:false});save();rSheet();const nf=sh.querySelector(`form[data-k="${k}"]`);if(k==='ms')nf.date.value='';nf.t.focus()});

/* ---------- milestones ---------- */
const YK=[['omzet','Omzet','Rp'],['laba','Laba bersih','Rp'],['aset','Total aset','Rp'],['emp','Karyawan','orang']];
const nf=n=>n||n===0?(+n).toLocaleString('id-ID'):'';
const fmtDM=d=>new Date(d+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short'});
function yearsList(){const ys=new Set(Object.keys(S.years));S.ideas.forEach(i=>i.ms.forEach(m=>m.date&&ys.add(m.date.slice(0,4))));return[...ys].sort()}
const Y=y=>S.years[y]=S.years[y]||{t:{},r:{}};
function bars(yrs,k,short){const W=720,H=170,pl=6,pr=6,pt=22,pb=22,n=yrs.length,bw=(W-pl-pr)/n,v=yrs.map(y=>[+((S.years[y]||{}).t||{})[k]||0,+((S.years[y]||{}).r||{})[k]||0]);
  const mx=Math.max(1,...v.flat()),h=x=>x/mx*(H-pt-pb),cy=today().slice(0,4);
  return `<svg viewBox="0 0 ${W} ${H}" role="img">`+yrs.map((y,j)=>{const x=pl+j*bw,[t,r]=v[j],w=Math.max(4,bw*.62),xo=x+(bw-w)/2;
    return `<g><title>${y}: target ${short(t)}${r?' · realisasi '+short(r):''}</title><rect x="${xo}" y="${H-pb-h(t)}" width="${w}" height="${Math.max(h(t),t?1:0)}" rx="3" fill="${y===cy?'#9fcfbe':'#d5e9e1'}"/>${r?`<rect x="${xo+w*.22}" y="${H-pb-h(r)}" width="${w*.56}" height="${h(r)}" rx="2" fill="#1f6f5c"/>`:''}
    ${(j===n-1||j%Math.ceil(n/6)===0)&&t?`<text x="${x+bw/2}" y="${H-pb-h(t)-6}" text-anchor="middle" font-size="11" fill="#76756f">${short(t)}</text>`:''}
    <text x="${x+bw/2}" y="${H-6}" text-anchor="middle" font-size="10.5" fill="${y===cy?'#1d1d1b':'#a9a8a1'}" font-weight="${y===cy?700:400}">'${y.slice(2)}</text></g>`}).join('')+'</svg>'}
const shortRp=n=>n>=1e12?(Math.round(n/1e11)/10).toLocaleString('id-ID')+' T':n>=1e9?(Math.round(n/1e8)/10).toLocaleString('id-ID')+' M':n>=1e6?Math.round(n/1e6)+' jt':nf(n);
/* ---------- flywheel ---------- */
let fwStep=0,fwTimer=null,fwPaused=false;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function fwData(){return ideaSeq().map(i=>({i,yr:startOf(i).slice(0,4)}))}
function flywheel(){const D=fwData(),n=D.length;if(n<2)return'';const C=300,R=228,ang=k=>-Math.PI/2+k*2*Math.PI/n,gap=Math.min(.07,Math.PI/n*.6);
  const arc=k=>{const a1=ang(k)+gap,a2=ang(k+1)-gap;return`M${C+R*Math.cos(a1)} ${C+R*Math.sin(a1)} A${R} ${R} 0 0 1 ${C+R*Math.cos(a2)} ${C+R*Math.sin(a2)}`};
  let g=`<svg viewBox="0 0 600 600" class="fw-svg" role="img" aria-label="Flywheel roadmap"><defs><radialGradient id="fwCoin"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#e0a100"/></radialGradient></defs>
    <circle cx="${C}" cy="${C}" r="${R+30}" class="fw-ring"/><circle cx="${C}" cy="${C}" r="${R-30}" class="fw-ring in"/>`;
  D.forEach((d,k)=>{g+=`<path id="fwA${k}" d="${arc(k)}" class="fw-arc" data-k="${k}"/>`});
  if(!reduceMotion)D.forEach((d,k)=>{g+=`<circle r="5" fill="url(#fwCoin)" stroke="#b98500" stroke-width=".8"><animateMotion dur="1.3s" begin="${(k*0.07).toFixed(2)}s" repeatCount="indefinite"><mpath href="#fwA${k}"/></animateMotion></circle>`});
  D.forEach((d,k)=>{const a=ang(k),x=C+R*Math.cos(a),y=C+R*Math.sin(a);
    g+=`<g class="fw-node" data-k="${k}" tabindex="0" role="button" aria-label="${esc(d.i.title)}"><title>${k+1}. ${esc(d.i.title)}</title><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y+4.5}" text-anchor="middle" class="fw-num">${k+1}</text></g>`});
  g+=`<foreignObject x="${C-165}" y="${C-140}" width="330" height="280"><div xmlns="http://www.w3.org/1999/xhtml" class="fw-center" id="fwCenter"></div></foreignObject></svg>`;
  return `<div class="card fw"><div class="ch-h"><b>Flywheel: laba roadmap sebelumnya jadi modal roadmap berikutnya</b><button class="fw-play" id="fwPlay">${fwPaused?'▶ Putar':'❚❚ Jeda'}</button></div>${g}
    <ol class="fw-list" id="fwList">${D.map((d,k)=>`<li><button data-fw="${k}" title="${esc(d.i.title)}"><i>${k+1}</i>${esc(d.i.title.length>28?d.i.title.slice(0,26)+'…':d.i.title)}</button></li>`).join('')}</ol></div>`}
function fwShow(k){const D=fwData(),n=D.length;if(!n||!$('#fwCenter'))return;k=(k+n)%n;fwStep=k;const d=D[k],nx=D[(k+1)%n],pv=D[(k-1+n)%n];
  document.querySelectorAll('.fw-node').forEach(e=>e.classList.toggle('on',+e.dataset.k===k));
  document.querySelectorAll('.fw-arc').forEach(e=>e.classList.toggle('on',+e.dataset.k===k||+e.dataset.k===(k-1+n)%n));
  document.querySelectorAll('.fw-list button').forEach(e=>e.classList.toggle('on',+e.dataset.fw===k));
  const L=$('#fwList'),B=L&&L.querySelector(`[data-fw="${k}"]`);if(B)L.scrollTo({left:B.parentNode.offsetLeft-L.clientWidth/2+B.offsetWidth/2,behavior:'smooth'});
  const fund=k===0?'Modal awal dari alokasi yang sudah ada':`Didanai laba <b>#${k}</b> ${esc(pv.i.title)} & sebelumnya`;
  const out=k===n-1?`Arus kas & fee kembali memutar roda dari <b>#1</b>`:`Labanya ikut mendanai <b>#${k+2}</b> ${esc(nx.i.title)}${nx.i.capital?' ('+rp(nx.i.capital)+')':''}`;
  $('#fwCenter').innerHTML=`<small>#${k+1} dari ${n}${d.yr?' · mulai '+d.yr:''}${d.i.unit?' · '+esc(uname(d.i.unit)):''}</small><h3 data-open="${d.i.id}">${esc(d.i.title)}</h3><em>${d.i.capital?'Modal '+rp(d.i.capital):'Modal belum diisi'}</em><p>${fund}</p><p class="out">→ ${out}</p>`}
function fwStart(){clearInterval(fwTimer);fwShow(fwStep);if(!fwPaused&&!reduceMotion)fwTimer=setInterval(()=>{if(!$('#fwCenter')||view!=='ms'){clearInterval(fwTimer);return}fwShow(fwStep+1)},2600)}
function rMs(){const yrs=yearsList(),all=S.ideas.flatMap(i=>i.ms.map(m=>({m,i}))),cy=today().slice(0,4);
  $('#msSub').textContent=yrs.length?`${yrs[0]} → ${yrs[yrs.length-1]} · ${all.filter(x=>x.m.done).length}/${all.length} milestone tercapai`:'Isi target tahunan & tanggal milestone untuk melihat perjalananmu.';
  const first={};S.ideas.forEach(i=>i.ms.forEach(m=>{if(m.date){const k=i.unit||'';if(!first[k]||m.date<first[k])first[k]=m.date}}));
  const nodate=all.filter(x=>!x.m.date);
  const row=({m,i})=>`<li class="${m.done?'done':''} ${late(m)?'late':''}"><label><input type="checkbox" class="ck" data-i="${i.id}" data-m="${m.id}" ${m.done?'checked':''}><span>${esc(m.t)}<button class="rt" data-open="${i.id}">${esc(i.title)}</button></span></label>${m.date?`<small>${fmtDM(m.date)}</small>`:''}</li>`;
  $('#msBody').innerHTML=flywheel()+(yrs.length?`<div class="charts"><div class="card"><div class="ch-h"><b>Omzet</b><span><i class="lg t"></i>Target <i class="lg r"></i>Realisasi</span></div>${bars(yrs,'omzet',shortRp)}</div>
    <div class="card"><div class="ch-h"><b>Karyawan</b><span>orang</span></div>${bars(yrs,'emp',nf)}</div></div>
    <div class="chips ynav">${yrs.map(y=>`<a class="chip ${y===cy?'on':''}" href="#y${y}">${y}</a>`).join('')}</div>`:'')
  +yrs.map((y,n)=>{const yd=Y(y),list=all.filter(x=>x.m.date&&x.m.date.slice(0,4)===y).sort((a,b)=>a.m.date.localeCompare(b.m.date)),dn=list.filter(x=>x.m.done).length;
    const starts=ideaSeq().filter(i=>startOf(i).slice(0,4)===y),need=starts.reduce((a,i)=>a+(+i.capital||0),0),no=seqNo();
    return `<section class="yr ${y===cy?'now':''} ${y<cy?'past':''}" id="y${y}"><div class="yr-h"><h2>${y}</h2><span>${y===cy?'Tahun ini · ':''}${list.length?dn+'/'+list.length+' milestone':'Visi'}</span></div>
    ${starts.length?`<div class="yr-start"><span>Roadmap baru${need?` · butuh modal <b>${rp(need)}</b>`:''}</span>${starts.map(i=>`<button data-open="${i.id}"><i>#${no[i.id]}</i>${esc(i.title)}${i.capital?`<small>${rp(i.capital)}</small>`:''}</button>`).join('')}</div>`:''}
    <table class="ytbl"><thead><tr><th></th><th>Target</th><th>Realisasi</th></tr></thead><tbody>${YK.map(([k,l,u])=>{const t=yd.t[k],r=yd.r[k],pc=t&&r?Math.round(r/t*100):null;
      return `<tr><th>${l}<small>${u}</small></th><td><input class="num" data-y="${y}" data-s="t" data-k="${k}" value="${nf(t)}" inputmode="numeric" placeholder="–"></td><td><input class="num" data-y="${y}" data-s="r" data-k="${k}" value="${nf(r)}" inputmode="numeric" placeholder="–">${pc!==null?`<em class="${pc>=100?'ok':''}">${pc}%</em>`:''}</td></tr>`}).join('')}</tbody></table>
    ${list.length?`<ul class="tgt">${list.map(row).join('')}</ul>`:''}</section>`}).join('')
  +`<button class="btn soft addyr" data-addyr>+ Tambah tahun</button>`
  +(nodate.length?`<section class="yr"><div class="yr-h"><h2>Belum bertanggal</h2><span>${nodate.length} milestone</span></div><ul class="tgt">${nodate.map(row).join('')}</ul></section>`:'');fwStart()}
const mb=$('#msBody');
mb.addEventListener('click',e=>{const fn=e.target.closest('.fw-node,[data-fw]');if(e.target.closest('#fwCenter [data-open]'))return openIdea(e.target.closest('[data-open]').dataset.open);if(fn){fwPaused=true;clearInterval(fwTimer);fwShow(+(fn.dataset.k??fn.dataset.fw));$('#fwPlay').textContent='▶ Putar';return}
  if(e.target.id==='fwPlay'){fwPaused=!fwPaused;e.target.textContent=fwPaused?'▶ Putar':'❚❚ Jeda';fwStart();return}
  const o=e.target.closest('[data-open]');if(o){e.preventDefault();return openIdea(o.dataset.open)}
  if(e.target.closest('[data-addyr]')){const ys=yearsList(),n=String(ys.length?+ys[ys.length-1]+1:+today().slice(0,4));Y(n);save();rMs();document.getElementById('y'+n).scrollIntoView({behavior:'smooth'})}
  const a=e.target.closest('.ynav a');if(a){e.preventDefault();document.querySelector(a.getAttribute('href')).scrollIntoView({behavior:'smooth',block:'start'})}});
mb.addEventListener('input',e=>{const t=e.target;if(!t.classList.contains('num'))return;const n=toNum(t.value);t.value=n?n.toLocaleString('id-ID'):'';const o=Y(t.dataset.y)[t.dataset.s];if(n)o[t.dataset.k]=n;else delete o[t.dataset.k];save()});
mb.addEventListener('change',e=>{const t=e.target,y=scrollY;
  if(t.classList.contains('num')){rMs();scrollTo(0,y);return}
  if(!t.dataset.m)return;const i=idea(t.dataset.i),m=i.ms.find(x=>x.id===t.dataset.m);m.done=t.checked;if(m.done&&i.status==='ide')i.status='jalan';if(!m.done&&i.status==='selesai')i.status='jalan';
  if(m.done&&i.ms.every(x=>x.done)){i.status='selesai';toast('Semua target tercapai — roadmap ditandai Selesai 🎉')}else if(m.done)toast('Milestone tercapai ✓');save();rMs();scrollTo(0,y)});

/* ---------- canvas ---------- */
const narrow=matchMedia('(max-width:720px)');
const cellTa=(id,k)=>`<textarea class="cell" data-i="${id}" data-k="${k}" rows="2" placeholder="Satu poin per baris">${esc(((S.bmc[id]||{})[k]||[]).map(x=>x.t).join('\n'))}</textarea>`;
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
  if(!bmcIdea){$('#bmcChips').innerHTML='';$('#bmc').innerHTML=`<div class="empty"><h3>Belum ada roadmap</h3><p>Buat roadmap dulu, lalu isi BMC-nya.</p></div>`;return}
  const i=idea(bmcIdea),u=unit(i.unit);
  $('#bmcChips').innerHTML=`<div class="pick"><select class="sel" id="bmcSel" aria-label="Pilih roadmap">${ideaOptions(bmcIdea)}</select><button class="btn soft" data-open="${i.id}">Langkah & milestone</button></div>`;
  $('#bmc').innerHTML=`<div class="bmc-title"><h2>${esc(i.title||'Tanpa judul')}</h2>${u?`<span>${esc(u.name)}${u.entity?' · '+esc(u.entity):''}</span>`:''}</div>`+bmcTable(i.id,narrow.matches);growCells($('#bmc'))}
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
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800)}
async function copy(t){try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}}
const slug=()=>(S.name||'bisnis').replace(/[^\w-]+/g,'_')+'_'+today();
function planRows(){const r=[['Unit','Entitas','Roadmap','Status','Jenis','Item','Tanggal target','Selesai']];
  S.ideas.forEach(i=>{const u=unit(i.unit)||{},base=[u.name||'Lainnya',u.entity||'',i.title,STATUS[i.status]];if(!i.steps.length&&!i.ms.length)r.push([...base,'','','','']);
    i.steps.forEach(s=>r.push([...base,'Langkah',s.t,'',s.done?'Ya':'Belum']));sortMs(i.ms).forEach(m=>r.push([...base,'Milestone',m.t,m.date||'',m.done?'Ya':'Belum']))});return r}
const tsv=r=>r.map(x=>x.map(v=>String(v??'').replace(/[\t\n\r]+/g,' ')).join('\t')).join('\n');
const csv=r=>'﻿'+r.map(x=>x.map(v=>{v=String(v??'');return/[",\n\r;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\r\n');
let deferred;
const M={
  install:async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice;deferred=null;menu.querySelector('[data-m=install]').hidden=true},
  backup:()=>{dl('BizPlanner_'+slug()+'.json',JSON.stringify(S,null,2),'application/json');toast('Cadangan diunduh')},
  restore:()=>$('#file').click(),
  copyPlan:async()=>{await copy(tsv(planRows()));toast('Tersalin. Tempel di sel A1 Google Sheets')},
  copyBmc:async()=>{await copy(tsv([['Roadmap','Unit',...BMC.map(b=>b[1])],...ideaSorted().map(i=>[i.title,uname(i.unit),...BMC.map(([k])=>((S.bmc[i.id]||{})[k]||[]).map(x=>'• '+x.t).join('  '))])]));toast('Canvas tersalin. Tempel di Google Sheets')},
  copyYears:async()=>{await copy(tsv([['Tahun',...YK.flatMap(([,l])=>[l+' target',l+' realisasi'])],...yearsList().map(y=>[y,...YK.flatMap(([k])=>[(Y(y).t[k]||''),(Y(y).r[k]||'')])])]));toast('Target tahunan tersalin. Tempel di Google Sheets')},
  csv:()=>dl('Rencana_'+slug()+'.csv',csv(planRows()),'text/csv'),
  print:()=>setTimeout(print,100),
  seed:()=>{if(typeof SEED!=='undefined'&&confirm('Ganti semua data dengan data awal dari Roadmap.xlsx? Perubahanmu akan hilang.')){S=norm(JSON.parse(JSON.stringify(SEED)));save();render();toast('Data awal dimuat')}},
  reset:()=>{if(confirm('Hapus SEMUA roadmap, milestone, dan canvas? Sebaiknya simpan cadangan dulu.')){S=norm({});save();render();toast('Data dihapus')}}};
menu.onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;menu.hidden=true;M[b.dataset.m]()};
$('#file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const d=JSON.parse(await f.text());const n=d.ideas?norm(d):d.milestones||d.bmc?migrate(d):null;if(!n)throw 0;
    if(!confirm('Ganti data sekarang dengan isi "'+f.name+'"?'))return;S=n;save();render();toast('Data dipulihkan')}catch(err){toast('File tidak dikenali')}};

/* ---------- PWA ---------- */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;menu.querySelector('[data-m=install]').hidden=false});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
render();
