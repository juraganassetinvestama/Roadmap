const KEY='bizplanner.v2',OLD='bizplanner.v1';
const BMC=[['kp','Mitra Kunci','Siapa partner & pemasok utama?'],['ka','Aktivitas Kunci','Kegiatan terpenting agar bisnis jalan'],['kr','Sumber Daya Kunci','Aset utama: orang, alat, modal, merek'],['vp','Proposisi Nilai','Masalah apa yang kamu selesaikan? Kenapa memilihmu?'],['cr','Hubungan Pelanggan','Cara mendapatkan & menjaga pelanggan'],['ch','Saluran','Cara menjangkau & menjual'],['cs','Segmen Pelanggan','Untuk siapa nilai ini diciptakan?'],['cost','Struktur Biaya','Biaya terbesar'],['rev','Arus Pendapatan','Dari mana uang masuk?']];
const STATUS={jalan:'Berjalan',ide:'Ide',tunda:'Ditunda',selesai:'Selesai'};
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
  d.bmc=bmc;return d}
function migrate(o){const u={id:uid(),name:'Umum'},d={name:o.name,units:[u],bmc:Object.fromEntries(BMC.map(([k])=>[k,((o.bmc||{})[k]||[]).map(n=>({id:uid(),t:n.t}))])),ideas:[]};
  const g={};(o.milestones||[]).forEach(m=>(g[m.cat||'Umum']=g[m.cat||'Umum']||[]).push(m));
  d.ideas=Object.entries(g).map(([c,ms])=>({id:uid(),unit:u.id,title:c,why:'',status:ms.every(m=>m.status==='done')?'selesai':'jalan',steps:[],ms:ms.map(m=>({id:uid(),t:m.title,date:m.due||m.start||'',done:m.status==='done'})),created:Date.now()}));return norm(d)}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d)return norm(d)}catch(e){}
  try{const o=JSON.parse(localStorage.getItem(OLD));if(o&&(o.milestones||[]).length)return migrate(o)}catch(e){}
  return norm(typeof SEED!=='undefined'?JSON.parse(JSON.stringify(SEED)):{})}
let S=load(),view='ide',statusF='all',unitF='all',bmcIdea=null,openId=null;
function save(){S.updated=new Date().toISOString();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Gagal menyimpan otomatis — simpan cadangan!')}}
const idea=id=>S.ideas.find(i=>i.id===id);
const unit=id=>S.units.find(u=>u.id===id);
function prog(i){const all=[...i.steps,...i.ms],d=all.filter(x=>x.done).length;return{d,n:all.length,p:all.length?Math.round(d/all.length*100):(i.status==='selesai'?100:0)}}
const sortMs=a=>a.slice().sort((x,y)=>(x.date||'9999').localeCompare(y.date||'9999'));
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2600)}
const uname=id=>{const u=unit(id);return u?u.name.split(' — ')[0]:''};
const bmcFill=id=>{const b=S.bmc[id]||{};return BMC.filter(([k])=>(b[k]||[]).length).length};
const ideaSorted=()=>{const uo=Object.fromEntries(S.units.map((u,n)=>[u.id,n]));return S.ideas.slice().sort((x,y)=>(uo[x.unit]??99)-(uo[y.unit]??99)||(x.created||0)-(y.created||0))};
const ideaOptions=cur=>[...S.units.map(u=>[u.id,u.name]),['','Lainnya']].map(([id,n])=>{const l=ideaSorted().filter(i=>i.unit===id);return l.length?`<optgroup label="${esc(n)}">${l.map(i=>`<option value="${i.id}" ${i.id===cur?'selected':''}>${esc(i.title||'Tanpa judul')} · ${bmcFill(i.id)}/9</option>`).join('')}</optgroup>`:''}).join('');

/* ---------- nav ---------- */
$('#nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;view=b.dataset.v;document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+view));render();scrollTo(0,0)};
$('#bizName').oninput=e=>{S.name=e.target.value;document.title=(S.name||'BizPlanner')+' · BizPlanner';save()};
function render(){$('#bizName').value=S.name;document.title=(S.name||'BizPlanner')+' · BizPlanner';({ide:rIdeas,ms:rMs,bmc:rBmc})[view]()}

/* ---------- ideas ---------- */
function card(i){const st=i.steps.filter(s=>s.done).length,md=i.ms.filter(m=>m.done).length,pp=i.ms.length?Math.round(md/i.ms.length*100):0;
  return `<div class="idea" data-id="${i.id}"><button class="ihead" data-open="${i.id}"><div class="r1"><span class="st st-${i.status}">${STATUS[i.status]}</span><span class="ulab">${esc(uname(i.unit))}</span></div>
  <h3>${esc(i.title)||'<span style="color:var(--faint)">Tanpa judul</span>'}</h3>${i.why?`<p>${esc(i.why.split('\n')[0])}</p>`:''}</button>
  <div class="tgt-h"><span>Milestone / target</span><b>${md}/${i.ms.length}</b></div>
  ${i.ms.length?`<div class="pr"><div class="bar"><i style="width:${pp}%"></i></div><span>${pp}%</span></div>`:''}
  <ul class="tgt">${sortMs(i.ms).map(m=>`<li class="${m.done?'done':''} ${late(m)?'late':''}"><label><input type="checkbox" class="ck" data-m="${m.id}" ${m.done?'checked':''}><span>${esc(m.t)}</span></label>${m.date?`<small>${fmt(m.date)}</small>`:''}</li>`).join('')}</ul>
  <form class="tgt-add" data-add="${i.id}"><span>+</span><input name="t" placeholder="Tambah target" autocomplete="off" enterkeyhint="done"></form>
  <div class="ifoot"><span>${st}/${i.steps.length} langkah · BMC ${bmcFill(i.id)}/9</span><button data-open="${i.id}">Detail →</button></div></div>`}
const sortIdeas=a=>a.slice().sort((x,y)=>ORDER[x.status]-ORDER[y.status]||(x.created||0)-(y.created||0));
function rIdeas(){if(unitF!=='all'&&unitF!==''&&!unit(unitF))unitF='all';
  const inU=i=>unitF==='all'||i.unit===unitF,cnt=k=>S.ideas.filter(i=>inU(i)&&(k==='all'||i.status===k)).length;
  $('#chips').innerHTML=[['all','Semua'],...Object.entries(STATUS)].map(([k,l])=>`<button class="chip ${statusF===k?'on':''}" data-f="${k}">${l}<b>${cnt(k)}</b></button>`).join('')
    +`<select class="chip usel" id="unitSel" aria-label="Filter unit"><option value="all">Semua unit</option>${S.units.map(u=>`<option value="${u.id}" ${unitF===u.id?'selected':''}>${esc(uname(u.id))}</option>`).join('')}${S.ideas.some(i=>!i.unit)?`<option value="" ${unitF===''?'selected':''}>Lainnya</option>`:''}</select>`;
  const act=S.ideas.filter(i=>i.status==='jalan').length,ms=S.ideas.flatMap(i=>i.ms),lt=ms.filter(late).length;
  $('#ideSub').textContent=S.ideas.length?`${S.ideas.length} ide · ${act} berjalan · ${ms.filter(m=>m.done).length}/${ms.length} milestone tercapai${lt?' · '+lt+' terlambat':''}`:'Pecah tiap ide menjadi langkah & milestone.';
  if(!S.ideas.length){$('#ideas').innerHTML=`<div class="empty"><h3>Belum ada ide</h3><p>Tulis satu ide, lalu pecah menjadi langkah kecil dan milestone bertanggal.</p><button class="btn" data-new>+ Tambah ide pertama</button></div>`;return}
  const list=sortIdeas(S.ideas.filter(i=>inU(i)&&(statusF==='all'||i.status===statusF)));
  $('#ideas').innerHTML=list.length?list.map(card).join(''):`<div class="empty"><p style="margin:0">Tidak ada ide untuk filter ini.</p></div>`}
$('#chips').onclick=e=>{const c=e.target.closest('[data-f]');if(c){statusF=c.dataset.f;rIdeas()}};
$('#chips').onchange=e=>{if(e.target.id==='unitSel'){unitF=e.target.value;rIdeas()}};
$('#ideas').onclick=e=>{const o=e.target.closest('[data-open]');if(o)return openIdea(o.dataset.open);if(e.target.closest('[data-new]'))newIdea()};
$('#ideas').onchange=e=>{const c=e.target.closest('[data-m]');if(!c)return;const i=idea(c.closest('.idea').dataset.id),m=i.ms.find(x=>x.id===c.dataset.m);m.done=c.checked;
  if(m.done&&i.status==='ide')i.status='jalan';if(i.ms.length&&i.ms.every(x=>x.done)&&m.done){i.status='selesai';toast('Semua target tercapai — ide ditandai Selesai 🎉')}else if(m.done)toast('Target tercapai ✓');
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
  if(!confirm(`Hapus unit "${u.name}"?${n?` ${n} ide di dalamnya pindah ke "Lainnya".`:''} `))return;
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
  <textarea class="t-title" data-f="title" rows="1" placeholder="Nama ide, mis. Buka cabang kedua">${esc(i.title)}</textarea>
  <div class="seg">${Object.entries(STATUS).map(([k,l])=>`<button data-s="${k}" class="${i.status===k?'on':''}">${l}</button>`).join('')}</div>
  <label class="lbl">Unit bisnis</label>
  <select class="sel" data-unit>${S.units.map(u=>`<option value="${u.id}" ${i.unit===u.id?'selected':''}>${esc(u.name)}</option>`).join('')}<option value="" ${!i.unit?'selected':''}>— Lainnya —</option><option value="__new">+ Unit baru…</option></select>
  <label class="lbl">Tujuan & catatan</label>
  <textarea class="t-why" data-f="why" rows="2" placeholder="Kenapa ide ini penting? Mis. menambah omzet 30% tanpa menambah sewa tempat">${esc(i.why)}</textarea>
  <div class="sec"><div class="sec-h"><h4>Langkah</h4><span>${i.steps.length?sp+' dari '+i.steps.length+' selesai':'Apa saja yang harus dikerjakan?'}</span></div>
    <div class="box"><ul class="chk">${i.steps.map(s=>`<li data-k="steps" data-id="${s.id}" class="${s.done?'done':''}"><input type="checkbox" class="ck" ${s.done?'checked':''} aria-label="Selesai"><textarea class="txt" rows="1">${esc(s.t)}</textarea><button class="x" data-a="del" aria-label="Hapus">×</button></li>`).join('')}</ul>
    <form class="add" data-k="steps"><span class="plus">+</span><input name="t" placeholder="Tambah langkah, tekan Enter" enterkeyhint="done" autocomplete="off"></form></div></div>
  <div class="sec"><div class="sec-h"><h4>Milestone</h4><span>${i.ms.length?md+' dari '+i.ms.length+' tercapai':'Titik pencapaian bertanggal'}</span></div>
    <div class="box"><ul class="chk">${sortMs(i.ms).map(m=>`<li data-k="ms" data-id="${m.id}" class="${m.done?'done':''} ${late(m)?'late':''}"><input type="checkbox" class="ck" ${m.done?'checked':''} aria-label="Tercapai"><textarea class="txt" rows="1">${esc(m.t)}</textarea><input type="date" class="dt" value="${m.date||''}" aria-label="Tanggal target"><button class="x" data-a="del" aria-label="Hapus">×</button></li>`).join('')}</ul>
    <form class="add" data-k="ms"><span class="plus">+</span><input name="t" placeholder="Milestone baru" autocomplete="off"><input type="date" name="date" aria-label="Tanggal target"><button class="go">Tambah</button></form></div></div>
  <div class="sec"><div class="sec-h"><h4>Business Model Canvas</h4><span>${bmcFill(i.id)} dari 9 blok terisi</span></div>
    ${bmcTable(i.id,true)}</div>
  <button class="del-idea" data-a="delidea">Hapus ide ini</button>`;
  document.querySelectorAll('#sheet textarea').forEach(grow)}

const sh=$('#sheet');
sh.addEventListener('input',e=>{if(onCell(e))return;const i=idea(openId),t=e.target;if(!i)return;
  if(t.dataset.f){i[t.dataset.f]=t.dataset.f==='title'?t.value.replace(/\n/g,''):t.value;if(t.tagName==='TEXTAREA')grow(t);save();return}
  const li=t.closest('li[data-id]');if(li&&t.classList.contains('txt')){i[li.dataset.k].find(x=>x.id===li.dataset.id).t=t.value.replace(/\n/g,' ');grow(t);save()}});
sh.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f==='title'){e.preventDefault();$('.t-why').focus()}
  if(e.key==='Enter'&&e.target.classList.contains('txt')){e.preventDefault();e.target.blur()}});
sh.addEventListener('change',e=>{const i=idea(openId),t=e.target;if(!i)return;
  if(t.hasAttribute('data-unit')){if(t.value==='__new'){t.value=i.unit;editUnit(null,id=>{i.unit=id;save();rSheet()})}else{i.unit=t.value;save()}return}
  const li=t.closest('li[data-id]');if(!li)return;const it=i[li.dataset.k].find(x=>x.id===li.dataset.id);
  if(t.classList.contains('ck')){it.done=t.checked;if(t.checked&&i.status==='ide')i.status='jalan';const p=prog(i);if(p.n&&p.d===p.n&&t.checked){i.status='selesai';toast('Semua beres — ide ditandai Selesai 🎉')}save();rSheet()}
  else if(t.classList.contains('dt')){it.date=t.value;save();rSheet()}
  else if(t.classList.contains('txt')&&!t.value.trim()){i[li.dataset.k]=i[li.dataset.k].filter(x=>x!==it);save();rSheet()}});
sh.addEventListener('click',e=>{const i=idea(openId);if(!i)return;const a=e.target.closest('[data-a]'),s=e.target.closest('[data-s]');
  if(s){i.status=s.dataset.s;save();rSheet();return}if(!a)return;
  if(a.dataset.a==='close')requestClose();
  else if(a.dataset.a==='del'){const li=a.closest('li');i[li.dataset.k]=i[li.dataset.k].filter(x=>x.id!==li.dataset.id);save();rSheet()}
  else if(a.dataset.a==='delidea'&&confirm('Hapus ide "'+(i.title||'tanpa judul')+'" beserta semua langkah & milestone-nya?')){S.ideas=S.ideas.filter(x=>x!==i);delete S.bmc[i.id];save();requestClose()}});
sh.addEventListener('submit',e=>{e.preventDefault();const i=idea(openId),f=e.target,k=f.dataset.k,t=f.t.value.trim();if(!t){f.t.focus();return}
  i[k].push(k==='ms'?{id:uid(),t,date:f.date.value,done:false}:{id:uid(),t,done:false});save();rSheet();const nf=sh.querySelector(`form[data-k="${k}"]`);if(k==='ms')nf.date.value='';nf.t.focus()});

/* ---------- milestones ---------- */
function rMs(){const all=S.ideas.flatMap(i=>i.ms.map(m=>({m,i}))),t=today(),mo=t.slice(0,7);
  if(!all.length){$('#msSub').textContent='Semua milestone dari setiap ide, urut waktu.';$('#msBody').innerHTML=`<div class="empty"><h3>Belum ada milestone</h3><p>Buka sebuah ide, lalu tambahkan milestone bertanggal.</p><button class="btn soft" onclick="document.querySelector('#nav [data-v=ide]').click()">Ke daftar ide</button></div>`;return}
  const by=f=>all.filter(f).sort((a,b)=>(a.m.date||'9999').localeCompare(b.m.date||'9999'));
  const G=[['Terlambat',by(x=>late(x.m)),'warn'],['Bulan ini',by(x=>!x.m.done&&x.m.date&&x.m.date>=t&&x.m.date.slice(0,7)===mo)],['Berikutnya',by(x=>!x.m.done&&x.m.date&&x.m.date.slice(0,7)>mo)]];
  const nodate=all.filter(x=>!x.m.done&&!x.m.date),done=by(x=>x.m.done).reverse();
  $('#msSub').textContent=`${done.length} dari ${all.length} tercapai`+(G[0][1].length?` · ${G[0][1].length} terlambat`:'')+(nodate.length?` · ${nodate.length} belum dijadwalkan`:'');
  const row=({m,i})=>{const u=unit(i.unit);return `<li class="${late(m)?'late':''} ${m.done?'done':''}" data-i="${i.id}" data-id="${m.id}"><input type="checkbox" class="ck" ${m.done?'checked':''} aria-label="Tercapai"><div class="tx"><div>${esc(m.t)}</div><button data-open="${i.id}">${esc(i.title||'Tanpa judul')}${u?' · '+esc(uname(u.id)):''}</button></div><span class="d">${fmt(m.date)}</span></li>`};
  const sec=([h,l,c])=>`<div class="grp ${c||''}">${h}<span>${l.length}</span></div><ul class="list">${l.map(row).join('')}</ul>`;
  const nd=S.units.map(u=>[u,nodate.filter(x=>x.i.unit===u.id)]).concat([[null,nodate.filter(x=>!unit(x.i.unit))]]).filter(x=>x[1].length);
  $('#msBody').innerHTML=G.filter(g=>g[1].length).map(sec).join('')
    +(G.every(g=>!g[1].length)?`<div class="empty" style="margin-top:8px;padding:26px"><p style="margin:0">Belum ada milestone bertanggal. Buka ide dan isi tanggal targetnya.</p></div>`:'')
    +(nodate.length?`<details class="donegrp"><summary class="grp">Belum dijadwalkan <span>${nodate.length} · tampilkan</span></summary>${nd.map(([u,l])=>`<div class="grp" style="margin-top:14px;text-transform:none;letter-spacing:0">${u?esc(u.name):'Lainnya'}<span>${l.length}</span></div><ul class="list">${l.map(row).join('')}</ul>`).join('')}</details>`:'')
    +(done.length?`<details class="donegrp"><summary class="grp">Tercapai <span>${done.length} · tampilkan</span></summary><ul class="list">${done.map(row).join('')}</ul></details>`:'')}
$('#msBody').onclick=e=>{const o=e.target.closest('[data-open]');if(o)openIdea(o.dataset.open)};
$('#msBody').onchange=e=>{const li=e.target.closest('li[data-id]');if(!li)return;const i=idea(li.dataset.i),m=i.ms.find(x=>x.id===li.dataset.id);m.done=e.target.checked;if(m.done&&i.status==='ide')i.status='jalan';save();if(m.done)toast('Milestone tercapai ✓');setTimeout(rMs,250)};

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
  if(!bmcIdea){$('#bmcChips').innerHTML='';$('#bmc').innerHTML=`<div class="empty"><h3>Belum ada ide</h3><p>Buat ide dulu, lalu isi BMC-nya.</p></div>`;return}
  const i=idea(bmcIdea),u=unit(i.unit);
  $('#bmcChips').innerHTML=`<div class="pick"><select class="sel" id="bmcSel" aria-label="Pilih ide">${ideaOptions(bmcIdea)}</select><button class="btn soft" data-open="${i.id}">Langkah & milestone</button></div>`;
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
function planRows(){const r=[['Unit','Entitas','Ide','Status ide','Jenis','Item','Tanggal target','Selesai']];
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
  copyBmc:async()=>{await copy(tsv([['Ide','Unit',...BMC.map(b=>b[1])],...ideaSorted().map(i=>[i.title,uname(i.unit),...BMC.map(([k])=>((S.bmc[i.id]||{})[k]||[]).map(x=>'• '+x.t).join('  '))])]));toast('Canvas tersalin. Tempel di Google Sheets')},
  csv:()=>dl('Rencana_'+slug()+'.csv',csv(planRows()),'text/csv'),
  print:()=>setTimeout(print,100),
  seed:()=>{if(typeof SEED!=='undefined'&&confirm('Ganti semua data dengan data awal dari Roadmap.xlsx? Perubahanmu akan hilang.')){S=norm(JSON.parse(JSON.stringify(SEED)));save();render();toast('Data awal dimuat')}},
  reset:()=>{if(confirm('Hapus SEMUA ide, milestone, dan canvas? Sebaiknya simpan cadangan dulu.')){S=norm({});save();render();toast('Data dihapus')}}};
menu.onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;menu.hidden=true;M[b.dataset.m]()};
$('#file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const d=JSON.parse(await f.text());const n=d.ideas?norm(d):d.milestones||d.bmc?migrate(d):null;if(!n)throw 0;
    if(!confirm('Ganti data sekarang dengan isi "'+f.name+'"?'))return;S=n;save();render();toast('Data dipulihkan')}catch(err){toast('File tidak dikenali')}};

/* ---------- PWA ---------- */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;menu.querySelector('[data-m=install]').hidden=false});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
render();
