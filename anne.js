// Güneş · anne sekmesi, doktor kontrolleri, kim etiketi, gece modu, rapor (BK)
const G='https://www.gstatic.com/firebasejs/10.14.1/';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const gk=ms=>{const d=ms?new Date(ms):new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const trT=t=>t?t.split('-').reverse().join('.'):'';
const saat=ms=>{const d=new Date(ms);return pad(d.getHours())+':'+pad(d.getMinutes())};
const sure=dk=>{dk=Math.max(0,Math.round(dk));const h=Math.floor(dk/60),m=dk%60;return h?h+' sa'+(m?' '+m+' dk':''):m+' dk'};
const yeniId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const LSg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const kodAl=()=>{const h=new URLSearchParams(location.hash.slice(1)).get('k');if(h&&/^[a-z0-9]{20,64}$/.test(h))return h;return LSg('gunes-kod')};
let KOD=kodAl(),f=null,db=null,KIM=LSg('gunes-kim')||'';
const S={ilac:[],alim:[],kontrol:[],gunluk:[],su:{},kim:{}};
const yol=p=>'aileler/'+KOD+'/'+p;
function toast(t){const e=$('#toast');if(!e)return;e.textContent=t;e.style.display='block';clearTimeout(toast.z);toast.z=setTimeout(()=>e.style.display='none',2600)}
function yaz(p,o,merge){if(!db){toast('Bağlantı yok');return}f.setDoc(f.doc(db,yol(p)),o,merge?{merge:true}:{}).catch(()=>toast('Kaydedilemedi'))}
function sil(p){if(!db){toast('Bağlantı yok');return}f.deleteDoc(f.doc(db,yol(p))).catch(()=>toast('Silinemedi'))}
function iki(b,is){if(!b.classList.contains('emin')){const t=b.textContent;b.classList.add('emin');b.textContent='Emin?';setTimeout(()=>{if(b.isConnected){b.classList.remove('emin');b.textContent=t}},4000);return false}is();return true}
function sheet(html){const sh=$('#sheet'),pn=$('#panel');pn.innerHTML=html;sh.classList.add('ac');
  pn.querySelectorAll('.seg').forEach(sg=>sg.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;sg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}));
  const kap=()=>{sh.classList.remove('ac');pn.innerHTML=''};pn.querySelectorAll('[data-kap]').forEach(b=>b.onclick=kap);return kap}
const pv=id=>{const e=$('#panel #'+id);return e?e.value.trim():''};
const seg=(n,id)=>{const b=$((id||'#panel')+' .seg[data-n='+n+'] .on');return b?b.dataset.v:''};
const altB='<div class="alt"><button type="button" data-kap>Vazgeç</button><button type="button" class="kaydet" id="xK">Kaydet</button></div>';

/* ---------- stil ---------- */
const st=document.createElement('style');
st.textContent='.akart{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;margin-top:14px}.akart h3{margin:0;font-size:19px;font-weight:900;flex:1}.abas{display:flex;align-items:center;gap:10px}.abtn{background:var(--hero);color:#fff}.amut{color:var(--mut);font-size:13px}'+
'.ilac{border-top:1px solid var(--line);padding-top:10px;margin-top:10px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:center}.ilac b{font-size:17px}.ilac .d{font-size:14px;color:var(--mut)}.ilac .gec{color:var(--late);font-weight:800}.aldim{background:var(--mama);color:#fff}.ilac .link2{background:none;color:var(--mut);font-size:13px;min-height:34px;padding:2px 6px}.emin{background:var(--late)!important;color:#fff!important}'+
'.su{display:flex;align-items:center;gap:12px;margin-top:8px}.su b{font-size:34px;font-weight:900}.su span{flex:1;color:var(--mut)}.su button{width:56px;font-size:24px}.bardak{display:flex;gap:5px;flex-wrap:wrap;margin-top:8px}.bardak i{width:18px;height:22px;border-radius:3px 3px 7px 7px;border:2px solid var(--mama)}.bardak i.d{background:var(--mama)}'+
'.kl{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:8px}.kl li{border-top:1px solid var(--line);padding-top:8px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;align-items:start}.kl .n{font-size:13px;color:var(--mut);overflow-wrap:anywhere}.kl li>button{background:none;color:var(--mut);font-size:13px;min-height:34px;padding:2px 8px}'+
'.sonraki{background:var(--hero2);border-radius:12px;padding:8px 12px;margin-top:10px;font-weight:800}.gform label{display:block;font-weight:800;font-size:14px;margin:12px 0 6px}.gform input{width:100%;font-size:16px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);min-height:44px}.gform .kaydet{width:100%;margin-top:12px}'+
'.arac{display:flex;justify-content:flex-end;gap:6px;max-width:640px;margin:-4px auto 0;padding:0 14px}.sek button{padding:8px 4px;font-size:14px}.kimE{color:var(--mut);font-size:12px;font-weight:700}#kimBtn,#geceBtn{background:transparent;padding:6px 8px;color:var(--mut);font-size:13px;min-height:36px;font-weight:800}#geceBtn.on{color:var(--late)}'+
'html.gece{filter:brightness(.55) sepia(1) hue-rotate(-45deg) saturate(4)}.raporBtn{width:100%;margin-top:14px;background:var(--card);border:1px solid var(--line)}'+
'#rapor{position:fixed;inset:0;z-index:40;background:#fff;color:#111;overflow:auto;display:none;padding:16px;font:14px/1.45 Nunito,system-ui,sans-serif}#rapor.ac{display:block}#rapor table{width:100%;border-collapse:collapse;font-size:12.5px;margin:6px 0 12px}#rapor th,#rapor td{border:1px solid #ccc;padding:4px 6px;text-align:left}#rapor th{background:#f4f4f4}#rapor h1{font-size:22px;margin:0 0 2px}#rapor h2{font-size:16px;margin:14px 0 4px}#rapor .rb{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}#rapor .rb button{background:#eee;color:#111}#rapor .rb button.on{background:#111;color:#fff}#rapor p{margin:2px 0}'+
'@media print{body>*:not(#rapor){display:none!important}#rapor{position:static;display:block;padding:0}#rapor .rb{display:none!important}html.gece{filter:none}}';
document.head.appendChild(st);

/* ---------- başlık: kim + gece ---------- */
const cfg=$('#cfg');
const kimBtn=document.createElement('button');kimBtn.type='button';kimBtn.id='kimBtn';
const geceBtn=document.createElement('button');geceBtn.type='button';geceBtn.id='geceBtn';geceBtn.textContent='Gece';
const arac=document.createElement('div');arac.className='arac';arac.append(kimBtn,geceBtn);const ust=$('.ust');ust&&ust.after(arac);const fb=$('[data-s=tFoto]');if(fb)fb.textContent='Fotolar';
function kimCiz(){kimBtn.textContent=KIM?'Ben: '+KIM:'Kimsin?'}kimCiz();
kimBtn.onclick=()=>{const kap=sheet('<h3>Bu telefonu kim kullanıyor?</h3><p class="amut" style="margin:0">Girilen kayıtlarda bu isim görünür.</p><div class="seg" data-n="kim" style="margin-top:12px">'+['Anne','Baba','Burak'].map(k=>'<button type="button" data-v="'+k+'"'+(KIM===k?' class="on"':'')+'>'+k+'</button>').join('')+'</div><label for="kimD">Başka biri</label><input id="kimD" maxlength="20" placeholder="örn. Babaanne">'+altB);
  $('#xK').onclick=()=>{const v=(pv('kimD')||seg('kim')).slice(0,20);if(!v){toast('Bir isim seç');return}KIM=v;LSs('gunes-kim',v);kimCiz();kap();toast('Kaydedildi: '+v)}};
function geceUygula(on){document.documentElement.classList.toggle('gece',on);if(on)document.documentElement.dataset.theme='dark';else delete document.documentElement.dataset.theme;geceBtn.classList.toggle('on',on)}
geceUygula(LSg('gunes-gece')==='1');
geceBtn.onclick=()=>{const on=!document.documentElement.classList.contains('gece');LSs('gunes-gece',on?'1':'0');geceUygula(on)};

/* ---------- anne sekmesi ---------- */
const nav=$('#sek');const ab=document.createElement('button');ab.type='button';ab.dataset.s='tAnne';ab.textContent='Anne';nav&&nav.appendChild(ab);
const sec=document.createElement('section');sec.id='tAnne';sec.hidden=true;
sec.innerHTML='<div class="akart"><div class="abas"><h3>Su</h3><span class="amut" id="suT"></span></div><div class="su"><button type="button" id="suEksi">−</button><b id="suN">0</b><span>bardak bugün</span><button type="button" id="suArti" class="abtn">+</button></div><div class="bardak" id="suB"></div></div>'+
'<div class="akart"><div class="abas"><h3>İlaçlar</h3><button type="button" class="abtn" id="ilacEkle">İlaç ekle</button></div><div id="ilacL"><p class="amut">Henüz ilaç yok.</p></div></div>'+
'<div class="akart"><div class="abas"><h3>Bugün nasılsın?</h3><span class="amut" id="gT"></span></div><div class="gform" id="gF"><label>Genel</label><div class="seg" data-n="his">'+['Çok iyi','İyi','Orta','Kötü'].map(v=>'<button type="button" data-v="'+v+'">'+v+'</button>').join('')+'</div><label>Ağrı</label><div class="seg" data-n="agri">'+['Yok','Hafif','Orta','Şiddetli'].map(v=>'<button type="button" data-v="'+v+'">'+v+'</button>').join('')+'</div><label for="gUyku">Uyku (saat)</label><input id="gUyku" type="number" inputmode="decimal" min="0" max="24" step="0.5"><label for="gNot">Not</label><input id="gNot" maxlength="200" placeholder="örn. dikiş ağrısı azaldı"><button type="button" class="kaydet" id="gK">Kaydet</button></div><ul class="kl" id="gL"></ul></div>'+
'<div class="akart"><div class="abas"><h3>Doktor kontrolleri</h3><button type="button" class="abtn" data-kekle="anne">Ekle</button></div><div id="kS_anne"></div><ul class="kl" id="kL_anne"></ul></div>';
const tf=$('#tFoto');tf&&tf.after(sec);
nav&&nav.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b)sec.hidden=b.dataset.s!=='tAnne'});
$('#gF').querySelectorAll('.seg').forEach(sg=>sg.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;sg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));gKirli=true}));
let gKirli=false;['gUyku','gNot'].forEach(id=>$('#'+id).addEventListener('input',()=>gKirli=true));

/* ---------- bebek kontrolleri + rapor düğmeleri ---------- */
const bk=document.createElement('div');bk.className='akart';bk.id='kontrolBebek';
bk.innerHTML='<div class="abas"><h3>Doktor kontrolleri</h3><button type="button" class="abtn" data-kekle="bebek">Ekle</button></div><div id="kS_bebek"></div><ul class="kl" id="kL_bebek"></ul>';
const rb1=document.createElement('button');rb1.type='button';rb1.className='raporBtn';rb1.textContent='Doktora rapor (PDF)';
const rb2=rb1.cloneNode(true);
function yerlestir(){const a=$('#asi')||$('#kilo')||$('#dListe');if(a&&a.nextElementSibling!==rb1)a.after(rb1);const m=$('#mod');if(m&&!rb2.isConnected)m.before(rb2)}
yerlestir();setTimeout(yerlestir,600);setTimeout(yerlestir,2500);

/* ---------- su ---------- */
function suCiz(){const n=(S.su[gk()]||{}).bardak||0;$('#suN').textContent=n;$('#suB').innerHTML=Array.from({length:Math.max(10,n)},(_,i)=>'<i class="'+(i<n?'d':'')+'"></i>').join('');
  const dun=(S.su[gk(Date.now()-864e5)]||{}).bardak;$('#suT').textContent=dun!=null?'Dün: '+dun+' bardak':''}
$('#suArti').onclick=()=>{if(!db)return toast('Bağlantı yok');yaz('su/'+gk(),{gun:gk(),bardak:f.increment(1)},true)};
$('#suEksi').onclick=()=>{if(!db)return toast('Bağlantı yok');if(((S.su[gk()]||{}).bardak||0)>0)yaz('su/'+gk(),{gun:gk(),bardak:f.increment(-1)},true)};

/* ---------- ilaçlar ---------- */
function ilacCiz(){const L=S.ilac.filter(x=>x.aktif!==false);const now=Date.now();
  if(!L.length){$('#ilacL').innerHTML='<p class="amut">Henüz ilaç yok.</p>';return}
  $('#ilacL').innerHTML=L.map(x=>{const al=S.alim.filter(a=>a.ilac===x.id);const son=al[0];const bug=al.filter(a=>gk(a.ts)===gk()).map(a=>saat(a.ts));
    let d='';if(son){d='Son: '+saat(son.ts)+(gk(son.ts)!==gk()?' ('+trT(gk(son.ts)).slice(0,5)+')':'');if(x.ar>0){const nx=son.ts+x.ar*36e5;d+=' · sıradaki <span class="'+(nx<now?'gec':'')+'">'+saat(nx)+(nx<now?' (geçti)':'')+'</span>'}}else d='Henüz alınmadı';
    return '<div class="ilac"><div><b>'+esc(x.ad)+'</b>'+(x.doz?' <span class="d">· '+esc(x.doz)+'</span>':'')+'<div class="d">'+(x.ar>0?x.ar+' saatte bir':'Gerektiğinde')+' · '+d+'</div>'+(bug.length?'<div class="d">Bugün: '+bug.join(', ')+'</div>':'')+(x.not?'<div class="d">'+esc(x.not)+'</div>':'')+'</div><div style="display:grid;gap:4px"><button type="button" class="aldim" data-aldim="'+esc(x.id)+'">Aldım</button><button type="button" class="link2" data-bitir="'+esc(x.id)+'">Bitir</button></div></div>'}).join('')}
$('#ilacL').addEventListener('click',e=>{const a=e.target.closest('[data-aldim]');if(a){const o={ilac:a.dataset.aldim,ts:Date.now()};if(KIM)o.kim=KIM;yaz('ilacAlim/'+yeniId(),o);toast('Kaydedildi · '+saat(Date.now()));return}
  const b=e.target.closest('[data-bitir]');if(b)iki(b,()=>{yaz('ilaclar/'+b.dataset.bitir,{aktif:false},true);toast('İlaç bitirildi')})});
$('#ilacEkle').onclick=()=>{const kap=sheet('<h3>İlaç ekle</h3><label for="iAd">İlaç adı</label><input id="iAd" maxlength="60"><label for="iDoz">Doz</label><input id="iDoz" maxlength="40" placeholder="örn. 1 tablet, 500 mg"><label>Ne sıklıkla?</label><div class="seg" data-n="ar">'+[[4,'4 saatte'],[6,'6 saatte'],[8,'8 saatte'],[12,'12 saatte'],[24,'Günde 1'],[0,'Gerektiğinde']].map(v=>'<button type="button" data-v="'+v[0]+'"'+(v[0]===8?' class="on"':'')+'>'+v[1]+'</button>').join('')+'</div><label for="iNot">Not (isteğe bağlı)</label><input id="iNot" maxlength="100" placeholder="örn. tok karnına">'+altB);
  $('#xK').onclick=()=>{const ad=pv('iAd');if(!ad){toast('İlaç adını yaz');return}const o={ad:ad.slice(0,60),doz:pv('iDoz').slice(0,40),ar:+seg('ar')||0,aktif:true,ts:Date.now()};const n=pv('iNot');if(n)o.not=n.slice(0,100);if(KIM)o.kim=KIM;yaz('ilaclar/'+yeniId(),o);kap();toast('İlaç eklendi')}};

/* ---------- günlük ---------- */
function gunlukCiz(){const b=S.gunluk.find(x=>x.id===gk());
  if(b&&!gKirli){$('#gF').querySelectorAll('.seg').forEach(sg=>{const v=b[sg.dataset.n];sg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.v===v))});$('#gUyku').value=b.uyku??'';$('#gNot').value=b.not||''}
  $('#gT').textContent=b?'Bugün kaydedildi':'';
  $('#gL').innerHTML=S.gunluk.filter(x=>x.id!==gk()).slice(0,6).map(x=>'<li><div><b>'+esc(trT(x.id))+'</b> · '+esc([x.his,x.agri?'ağrı: '+x.agri.toLowerCase():'',x.uyku?x.uyku+' sa uyku':''].filter(Boolean).join(' · '))+(x.not?'<div class="n">'+esc(x.not)+'</div>':'')+'</div></li>').join('')}
$('#gK').onclick=()=>{const o={gun:gk(),his:seg('his','#gF'),agri:seg('agri','#gF'),ts:Date.now()};const u=$('#gUyku').value;if(u!=='')o.uyku=+u;o.not=$('#gNot').value.trim().slice(0,200);if(KIM)o.kim=KIM;yaz('gunluk/'+gk(),o);gKirli=false;toast('Günlük kaydedildi')};

/* ---------- doktor kontrolleri ---------- */
function kontrolCiz(){for(const k of['anne','bebek']){const L=S.kontrol.filter(x=>x.kisi===k);const ul=$('#kL_'+k),sb=$('#kS_'+k);if(!ul)continue;
  const ileri=L.map(x=>x.sonraki).filter(t=>t&&t>=gk()).sort()[0];
  sb.innerHTML=ileri?'<div class="sonraki">Sonraki kontrol: '+esc(trT(ileri))+' · '+Math.round((new Date(ileri+'T12:00')-new Date(gk()+'T12:00'))/864e5)+' gün sonra</div>':'';
  ul.innerHTML=L.length?L.map(x=>{const o=[x.boy?x.boy+' cm':'',x.kilo?x.kilo+' g':'',x.bas?'baş '+x.bas+' cm':''].filter(Boolean).join(' · ');
    return '<li><div><b>'+esc(trT(x.tarih))+'</b>'+(x.yer?' · '+esc(x.yer):'')+(o?'<div class="n">'+esc(o)+'</div>':'')+(x.not?'<div class="n">'+esc(x.not)+'</div>':'')+(x.kim?'<div class="kimE">'+esc(x.kim)+'</div>':'')+'</div><button type="button" data-ksil="'+esc(x.id)+'">Sil</button></li>'}).join(''):'<li class="amut" style="display:block;border:0">Henüz kontrol kaydı yok.</li>'}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ksil]');if(b)iki(b,()=>{sil('kontroller/'+b.dataset.ksil);toast('Silindi')});
  const k=e.target.closest('[data-kekle]');if(!k)return;const kisi=k.dataset.kekle,bb=kisi==='bebek';
  const kap=sheet('<h3>Doktor kontrolü · '+(bb?'Bebek':'Anne')+'</h3><label for="cT">Tarih</label><input id="cT" type="date" value="'+gk()+'"><label for="cY">Doktor / hastane</label><input id="cY" maxlength="60">'+(bb?'<div class="iki"><div><label for="cB">Boy (cm)</label><input id="cB" inputmode="decimal" maxlength="6"></div><div><label for="cKg">Kilo (g)</label><input id="cKg" type="number" inputmode="numeric"></div><div><label for="cBc">Baş çevresi (cm)</label><input id="cBc" inputmode="decimal" maxlength="6"></div></div>':'')+'<label for="cN">Doktorun söyledikleri / not</label><textarea id="cN" maxlength="400"></textarea><label for="cS">Sonraki kontrol (isteğe bağlı)</label><input id="cS" type="date">'+altB);
  $('#xK').onclick=()=>{const t=pv('cT')||gk(),o={kisi,tarih:t,yer:pv('cY').slice(0,60),not:pv('cN').slice(0,400),ts:Date.now()};const s=pv('cS');if(s)o.sonraki=s;if(KIM)o.kim=KIM;
    if(bb){const B=pv('cB'),K=Math.round(+pv('cKg')||0),C=pv('cBc');if(B)o.boy=B.slice(0,6);if(K)o.kilo=K;if(C)o.bas=C.slice(0,6);if(K>=500&&K<=30000)yaz('kilolar/'+yeniId(),{tarih:t,gram:K,ts:Date.now(),not:'Doktor kontrolü'})}
    yaz('kontroller/'+yeniId(),o);kap();toast('Kontrol kaydedildi')}});

/* ---------- kim etiketi (besleme kayıtları) ---------- */
function kimYaz(){document.querySelectorAll('#liste li [data-sil]').forEach(b=>{const id=b.dataset.sil.split('|')[1],k=S.kim[id],dt=b.parentNode.querySelector('.dt');if(k&&dt&&!dt.querySelector('.kimE')){const s=document.createElement('span');s.className='kimE';s.textContent=' · '+k;dt.appendChild(s)}})}
const li=$('#liste');li&&new MutationObserver(kimYaz).observe(li,{childList:true});

/* ---------- rapor ---------- */
let RG=7,Rveri=null;
const rap=document.createElement('div');rap.id='rapor';document.body.appendChild(rap);
async function raporAc(){if(!db){toast('Bağlantı yok');return}rap.classList.add('ac');rap.innerHTML='<p>Rapor hazırlanıyor…</p>';
  try{const q=(c,o,n)=>f.getDocs(f.query(f.collection(db,yol(c)),f.orderBy(o,'desc'),f.limit(n)));
    const [dg,gn,kl,as,kt]=await Promise.all([f.getDoc(f.doc(db,yol('durum/dogum'))),q('gunler','gun',31),q('kilolar','tarih',100),q('asilar','tarih',100),q('kontroller','tarih',100)]);
    const m=s=>s.docs.map(d=>Object.assign({id:d.id},d.data()));Rveri={dog:dg.exists()?dg.data():{},gun:m(gn),kilo:m(kl),asi:m(as),kont:m(kt).filter(x=>x.kisi==='bebek')};raporCiz()}
  catch(e){rap.innerHTML='<div class="rb"><button type="button" id="rKap">Kapat</button></div><p>Rapor alınamadı. İnternet bağlantısını kontrol et.</p>';$('#rKap').onclick=()=>rap.classList.remove('ac')}}
function raporCiz(){const R=Rveri,d=R.dog,gunler=[];for(let i=0;i<RG;i++)gunler.push(gk(Date.now()-i*864e5));
  const ol={};for(const g of R.gun){const o=g.olaylar||{};for(const id in o){const e=o[id];if(e&&!e.sil&&e.bas&&e.tur){const k=gk(e.bas);(ol[k]=ol[k]||[]).push(e)}}}
  const sat=gunler.map(g=>{const L=ol[g]||[],r={g,b:0,ed:0,cc:0,as:0,p:0,i:0,k:0,u:0};for(const e of L){if(e.tur==='emz'){r.b++;r.ed+=Math.round(((e.solSn||0)+(e.sagSn||0))/60)}else if(e.tur==='mama'){r.b++;r.cc+=+e.cc||0;if(e.anneSutu)r.as+=+e.asCc||0}else if(e.tur==='asut'){r.b++;r.as+=+e.cc||0}else if(e.tur==='pompa')r.p+=+e.cc||0;else if(e.tur==='bez'){if(e.bez!=='kirli')r.i++;if(e.bez!=='islak')r.k++}else if(e.tur==='uyku'&&e.bit)r.u+=(e.bit-e.bas)/6e4}return r});
  const n=sat.filter(r=>r.b||r.i||r.k||r.u).length||1,top=k=>sat.reduce((a,r)=>a+r[k],0),ort=k=>Math.round(top(k)/n*10)/10;
  const bm=d.tarih?new Date(d.tarih+'T'+(d.saat||'00:00')).getTime():null,yas=bm?Math.floor((Date.now()-bm)/864e5):null;
  const T=(bas,rows)=>'<table><tr>'+bas.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table>';
  const kilo=[...R.kilo].sort((a,b)=>(a.tarih||'').localeCompare(b.tarih||''));
  rap.innerHTML='<div class="rb"><button type="button" data-rg="7"'+(RG===7?' class="on"':'')+'>Son 7 gün</button><button type="button" data-rg="30"'+(RG===30?' class="on"':'')+'>Son 30 gün</button><button type="button" id="rYaz">PDF / Yazdır</button><button type="button" id="rKap">Kapat</button></div>'+
  '<h1>'+esc(d.ad||'Güneş')+' · bebek takip raporu</h1><p>Doğum: '+esc(trT(d.tarih))+' '+esc(d.saat||'')+(yas!=null?' · '+yas+' günlük':'')+' · Doğum kilosu '+esc(d.kilo||'—')+' g · Boy '+esc(d.boy||'—')+' cm · Baş çevresi '+esc(d.bas||'—')+' cm</p><p>Rapor tarihi: '+trT(gk())+' · Dönem: son '+RG+' gün</p>'+
  '<h2>Günlük ortalama</h2><p>Besleme '+ort('b')+' kez · emzirme '+ort('ed')+' dk · mama '+ort('cc')+' cc · anne sütü '+ort('as')+' cc · ıslak bez '+ort('i')+' · kirli bez '+ort('k')+' · uyku '+sure(top('u')/n)+'</p>'+
  '<h2>Günlere göre</h2>'+T(['Gün','Besleme','Emzirme','Mama','Anne sütü','Sağılan','Islak','Kirli','Uyku'],sat.map(r=>[trT(r.g).slice(0,5),r.b,r.ed+' dk',r.cc+' cc',r.as+' cc',r.p+' cc',r.i,r.k,sure(r.u)]))+
  '<h2>Kilo</h2>'+(kilo.length?T(['Tarih','Kilo','Fark'],kilo.map((x,i)=>[trT(x.tarih),x.gram+' g',i?((x.gram-kilo[i-1].gram>=0?'+':'')+(x.gram-kilo[i-1].gram)+' g'):(d.kilo?((x.gram-d.kilo>=0?'+':'')+(x.gram-d.kilo)+' g (doğuma göre)'):'')])):'<p>Ölçüm yok.</p>')+
  '<h2>Aşılar</h2>'+(R.asi.length?T(['Tarih','Aşı','Not'],R.asi.map(x=>[trT(x.tarih),x.ad,x.not||''])):'<p>Kayıt yok.</p>')+
  '<h2>Doktor kontrolleri</h2>'+(R.kont.length?T(['Tarih','Doktor','Ölçüm','Not'],R.kont.map(x=>[trT(x.tarih),x.yer||'',[x.boy?x.boy+' cm':'',x.kilo?x.kilo+' g':'',x.bas?'baş '+x.bas+' cm':''].filter(Boolean).join(', '),x.not||''])):'<p>Kayıt yok.</p>')+
  '<p style="margin-top:14px;color:#777;font-size:12px">BK · Güneş uygulaması</p>';
  rap.querySelectorAll('[data-rg]').forEach(b=>b.onclick=()=>{RG=+b.dataset.rg;raporCiz()});
  $('#rKap').onclick=()=>rap.classList.remove('ac');
  $('#rYaz').onclick=()=>{try{window.print()}catch(e){toast('Bu cihazda yazdırma açılamadı')}}}
rb1.onclick=raporAc;rb2.onclick=raporAc;

/* ---------- bağlantı ---------- */
setInterval(()=>{ilacCiz();suCiz()},60000);
suCiz();
(async()=>{
  const [app,auth,fx]=await Promise.all([import(G+'firebase-app.js'),import(G+'firebase-auth.js'),import(G+'firebase-firestore.js')]);
  for(let i=0;i<120&&!app.getApps().length;i++)await new Promise(r=>setTimeout(r,250));
  if(!app.getApps().length)return;
  KOD=KOD||kodAl();if(!KOD)return;
  const fa=app.getApp(),au=auth.getAuth(fa);
  await new Promise(r=>{if(au.currentUser)return r();const u=auth.onAuthStateChanged(au,x=>{if(x){u();r()}})});
  f=fx;db=f.getFirestore(fa);
  const dinle=(c,o,n,cb)=>f.onSnapshot(f.query(f.collection(db,yol(c)),f.orderBy(o,'desc'),f.limit(n)),q=>cb(q.docs.map(d=>Object.assign({id:d.id},d.data()))),()=>{});
  dinle('su','gun',7,L=>{S.su={};L.forEach(x=>S.su[x.id]=x);suCiz()});
  dinle('ilaclar','ts',50,L=>{S.ilac=L;ilacCiz()});
  dinle('ilacAlim','ts',300,L=>{S.alim=L;ilacCiz()});
  dinle('gunluk','gun',14,L=>{S.gunluk=L;gunlukCiz()});
  dinle('kontroller','tarih',200,L=>{S.kontrol=L;kontrolCiz()});
  let ilk=null;const etk=new Set();
  f.onSnapshot(f.query(f.collection(db,yol('gunler')),f.orderBy('gun','desc'),f.limit(10)),{includeMetadataChanges:true},q=>{const tum=new Set();
    q.docs.forEach(d=>{const o=(d.data()||{}).olaylar||{};for(const id in o){tum.add(id);const e=o[id];if(e&&e.kim)S.kim[id]=e.kim;
      if(ilk&&!ilk.has(id)&&d.metadata.hasPendingWrites&&KIM&&e&&!e.kim&&!etk.has(id)){etk.add(id);S.kim[id]=KIM;f.setDoc(d.ref,{olaylar:{[id]:{kim:KIM}}},{merge:true}).catch(()=>{})}}});
    ilk=tum;kimYaz()},()=>{});
  kontrolCiz();
})();
