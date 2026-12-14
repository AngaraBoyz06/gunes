// Güneş · Doktor sekmesi: kontroller, ölçümler, sonraki kontrol, alarm (BK)
const G='https://www.gstatic.com/firebasejs/10.14.1/';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const gk=ms=>{const d=ms?new Date(ms):new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const trT=t=>t?t.split('-').reverse().join('.'):'';
const AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const GN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
const uzunT=t=>{if(!t)return'';const d=new Date(t+'T12:00');return d.getDate()+' '+AY[d.getMonth()]+' '+GN[d.getDay()]};
const yeniId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const LSg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const kodAl=()=>{const h=new URLSearchParams(location.hash.slice(1)).get('k');if(h&&/^[a-z0-9]{20,64}$/.test(h))return h;return LSg('gunes-kod')};
const sayi=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)&&n>0?n:null};
const kg=g=>(g/1000).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:3})+' kg';
const cm=v=>v.toLocaleString('tr-TR',{maximumFractionDigits:1})+' cm';
const GECE='21:00',KISAYOL='Güneş Alarm';
let KOD=kodAl(),f=null,db=null;
const S={K:null,kont:[],olc:[],kilo:[],dog:{},sek:LSg('gunes-dsek')||'kont',graf:'kilo'};
const yol=p=>'aileler/'+KOD+'/'+p;
const KIM=()=>LSg('gunes-kim')||'';
function toast(t){const e=$('#toast');if(!e)return;e.textContent=t;e.style.display='block';clearTimeout(toast.z);toast.z=setTimeout(()=>e.style.display='none',2800)}
function yaz(p,o,merge){if(!db){toast('Bağlantı yok');return false}f.setDoc(f.doc(db,yol(p)),o,merge?{merge:true}:{}).catch(()=>toast('Kaydedilemedi'));return true}
function sil(p){if(!db){toast('Bağlantı yok');return}f.deleteDoc(f.doc(db,yol(p))).catch(()=>toast('Silinemedi'))}
function iki(b,is){if(!b.classList.contains('emin')){const t=b.textContent;b.classList.add('emin');b.textContent='Emin?';setTimeout(()=>{if(b.isConnected){b.classList.remove('emin');b.textContent=t}},4000);return}is()}
function sheet(html){const sh=$('#sheet'),pn=$('#panel');pn.innerHTML=html;sh.classList.add('ac');pn.scrollTop=0;
  const kap=()=>{sh.classList.remove('ac');pn.innerHTML=''};pn.querySelectorAll('[data-kap]').forEach(b=>b.onclick=kap);return kap}
const pv=id=>{const e=$('#panel #'+id);return e?e.value.trim():''};
const altB=(t)=>'<div class="alt"><button type="button" data-kap>Vazgeç</button><button type="button" class="kaydet" id="xK">'+(t||'Kaydet')+'</button></div>';

/* ---------- stil ---------- */
const st=document.createElement('style');
st.textContent=`
.dh{position:relative;overflow:hidden;border-radius:26px;padding:20px 18px 16px;margin-top:8px;color:#fff;background:linear-gradient(135deg,#c94482 0%,#a6509f 55%,#7d5cc8 100%);box-shadow:0 10px 30px -12px rgba(150,60,130,.55)}
.dh::before{content:"";position:absolute;inset:0;background:var(--susler);opacity:.22;pointer-events:none}
.dh>*{position:relative}
.dh .lbl{font-size:13px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;opacity:.92}
.dh .tar{font-size:30px;font-weight:900;line-height:1.1;margin:4px 0 0}
.dh .sa{font-size:44px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
.dh .kal{display:inline-block;margin-top:8px;background:rgba(255,255,255,.22);border-radius:99px;padding:4px 12px;font-weight:800;font-size:15px}
.dh .yer{margin-top:6px;font-weight:700;opacity:.95}
.dh .cip{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.dh .cip span{background:rgba(0,0,0,.16);border-radius:12px;padding:6px 10px;font-size:13.5px;font-weight:700}
.dh .cip span.ok{background:rgba(255,255,255,.92);color:#7a2f63}
.dh .hb{display:flex;gap:8px;margin-top:14px}.dh .hb button{flex:1;background:rgba(255,255,255,.24);color:#fff}.dh .hb button.vur{background:#fff;color:#a23a76}
.dh.bos p{margin:8px 0 0;opacity:.95;font-size:15px}
.dh .sor{margin-top:12px;background:rgba(255,255,255,.16);border-radius:14px;padding:10px 12px;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere}.dh .sor b{display:block;font-size:12.5px;text-transform:uppercase;letter-spacing:.04em;opacity:.9}
.dsek{display:flex;gap:4px;margin-top:14px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:4px;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.dsek button{flex:1;background:transparent;min-height:42px;font-size:14.5px;padding:6px 4px;color:var(--mut)}.dsek button.on{background:var(--hero);color:#fff;box-shadow:0 4px 12px -6px rgba(160,50,110,.6)}
.dpan{margin-top:12px}
.dbas{display:flex;align-items:center;gap:10px;margin:4px 0 10px}.dbas h3{margin:0;flex:1;font-size:19px;font-weight:900}.dbas button{background:var(--hero);color:#fff}
.dkk{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;margin-top:10px;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.dkk .dku{display:flex;align-items:baseline;gap:8px;padding:0;margin:0;max-width:none}.dkk .dku b{font-size:17px;font-weight:900;flex:1}.dkk .dku span{color:var(--mut);font-size:13px;font-weight:700}
.dkk .yr{color:var(--mut);font-size:14px;font-weight:700;margin-top:2px}
.dkk .olc{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.dkk .olc span{background:var(--hero2);border-radius:10px;padding:4px 10px;font-size:13.5px;font-weight:800}
.dkk .nt{margin-top:10px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;border-left:4px solid var(--lav);padding:2px 0 2px 10px}
.dkk .nt small{display:block;font-size:12px;font-weight:800;color:var(--mut);text-transform:uppercase;letter-spacing:.04em}
.dkk .alt2{display:flex;gap:6px;justify-content:flex-end;margin-top:8px;align-items:center}.dkk .alt2 .kimE{flex:1}.dkk .alt2 button{background:none;color:var(--mut);font-size:13px;min-height:36px;padding:2px 10px}
.dkk .alt2 button.emin{background:var(--late);color:#fff}
.dbos{color:var(--mut);text-align:center;padding:22px 10px;background:var(--card);border:1px dashed var(--line);border-radius:18px}
.tile{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.tile div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:10px;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.tile span{display:block;font-size:12.5px;color:var(--mut);font-weight:700}.tile b{display:block;font-size:19px;font-weight:900;line-height:1.2}.tile small{display:block;font-size:12px;font-weight:800;color:var(--mama)}
.graf{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px;margin-top:10px}
.graf .seg button{min-height:38px;font-size:14px}
.graf svg{width:100%;height:auto;display:block;margin-top:8px}
.otab{width:100%;border-collapse:collapse;font-size:14.5px;margin-top:6px}.otab th{text-align:left;color:var(--mut);font-size:12.5px;font-weight:800;padding:6px 4px;border-bottom:1px solid var(--line)}
.otab td{padding:8px 4px;border-bottom:1px solid var(--line);font-variant-numeric:tabular-nums}.otab td small{display:block;color:var(--mut);font-size:11.5px;font-weight:700}
.otab button{background:none;color:var(--mut);font-size:12.5px;min-height:32px;padding:2px 6px}.otab button.emin{background:var(--late);color:#fff}
.sform label{display:block;font-weight:800;font-size:14px;margin:12px 0 6px}
.sform input,.sform textarea{width:100%;font-size:16px;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);min-height:46px}
.sform textarea{min-height:90px;resize:vertical}
.sform .kaydet{width:100%;margin-top:14px}
.adim{margin:8px 0 0;padding-left:22px}.adim li{margin:6px 0}
.cips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.cips button{min-height:38px;font-size:14px;background:var(--card);border:1px solid var(--line)}.cips button.on{background:var(--ink);color:var(--bg)}
.uyar{background:var(--hero2);border-radius:14px;padding:10px 12px;font-size:14px;margin-top:12px}
.dkk .kald{background:none;color:var(--late);font-size:14px;min-height:40px;width:100%;margin-top:6px}.dkk .kald.emin{background:var(--late);color:#fff}
`;
document.head.appendChild(st);

/* ---------- yerleşim ---------- */
const nav=$('#sek');const nb=document.createElement('button');nb.type='button';nb.dataset.s='tDok';nb.textContent='Doktor';
const dg=nav&&nav.querySelector('[data-s=tDog]');if(dg)dg.after(nb);else nav&&nav.appendChild(nb);
const sec=document.createElement('section');sec.id='tDok';sec.hidden=true;
sec.innerHTML='<div id="dHero"></div><div class="dsek" id="dSek"><button type="button" data-p="kont">Kontroller</button><button type="button" data-p="olc">Kilo · Boy</button><button type="button" data-p="son">Sonraki</button></div><div class="dpan" id="dPan"></div><button type="button" class="raporBtn" id="dRapor">Doktora rapor (PDF)</button>';
const td=$('#tDog');td&&td.after(sec);
nav&&nav.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;sec.hidden=b.dataset.s!=='tDok';if(!sec.hidden)ciz()});
$('#dRapor').onclick=()=>{const r=[...document.querySelectorAll('.raporBtn')].find(x=>x.id!=='dRapor');if(r)r.click();else toast('Rapor hazırlanıyor, birazdan tekrar dene')};
function sekGit(p){S.sek=p;LSs('gunes-dsek',p);ciz();const y=$('#dSek');y&&y.scrollIntoView({behavior:'smooth',block:'start'})}
$('#dSek').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)sekGit(b.dataset.p)});

/* ---------- kontrol zamanı / alarm ---------- */
const kMs=K=>K&&K.tarih?new Date(K.tarih+'T'+(K.saat||'09:00')).getTime():null;
const aMs=K=>K&&K.tarih&&K.alarm?new Date(K.tarih+'T'+K.alarm).getTime():null;
const kurAnahtar=K=>'gunes-alarm:'+K.tarih+' '+K.alarm;
const kuruldu=K=>!!(K&&K.alarm&&LSg(kurAnahtar(K)));
const kalanMetin=ms=>{const now=Date.now(),t=new Date(ms);const g=Math.round((new Date(gk(ms)+'T12:00')-new Date(gk()+'T12:00'))/864e5);
  if(g===0){const dk=Math.max(0,Math.round((ms-now)/6e4));return dk>=60?'Bugün · '+Math.floor(dk/60)+' sa '+(dk%60?dk%60+' dk ':'')+'sonra':dk>0?'Bugün · '+dk+' dk sonra':'Şimdi'}
  if(g===1)return'Yarın';if(g<14)return g+' gün sonra';const h=Math.floor(g/7);return h+' hafta'+(g%7?' '+g%7+' gün':'')+' sonra'};
const kisayolUrl=s=>'shortcuts://run-shortcut?name='+encodeURIComponent(KISAYOL)+'&input=text&text='+encodeURIComponent(s);
function kisayolAc(saat){location.href=kisayolUrl(saat)}
function alarmCalistir(K){if(!K||!K.alarm)return;
  if(!LSg('gunes-kisayol')){kisayolRehber(()=>alarmCalistir(K));return}
  LSs(kurAnahtar(K),'1');kisayolAc(K.alarm);setTimeout(ciz,800)}
function kisayolRehber(sonra){
  const kap=sheet('<h3>iPhone alarmı için tek seferlik kurulum</h3><p class="amut" style="margin:0">Alarmı iPhone\'un kendi Saat uygulaması kurar. Bunun için bir kez küçük bir kısayol eklenir:</p><ol class="adim">'+
  '<li><b>Kısayollar</b> uygulamasını aç, sağ üstteki <b>+</b>\'ya dokun.</li>'+
  '<li>Kısayolun adını tam olarak <b>'+KISAYOL+'</b> yap.</li>'+
  '<li><b>Eylem Ekle</b> → aramaya <b>Tarih</b> yaz → <b>Girdiden Tarihleri Al</b>\'ı ekle. Girdisi <b>Kısayol Girdisi</b> olsun.</li>'+
  '<li>Arama: <b>Alarm</b> → <b>Alarm Oluştur</b>\'u ekle. Saat alanına <b>Tarihler</b>\'i seç, etikete <b>Doktor kontrolü</b> yaz.</li>'+
  '<li><b>Bitti</b>\'ye dokun.</li></ol><div class="uyar">Deneme: aşağıdaki düğme 2 dakika sonrasına alarm kurar. Çalarsa kurulum tamam; denemeyi Saat uygulamasından silebilirsin.</div>'+
  '<div class="alt"><button type="button" id="kTest">Dene (2 dk)</button><button type="button" class="kaydet" id="kTam">Kurdum</button></div><div class="alt" style="margin-top:8px"><button type="button" data-kap>Vazgeç</button></div>');
  $('#kTest').onclick=()=>{const d=new Date(Date.now()+2*6e4);kisayolAc(pad(d.getHours())+':'+pad(d.getMinutes()))};
  $('#kTam').onclick=()=>{LSs('gunes-kisayol','1');kap();toast('Kısayol hazır');if(sonra)setTimeout(sonra,200)}}
function alarmSheet(){const K=S.K;if(!K||!K.tarih){toast('Önce kontrol tarihini gir');sekGit('son');return}
  const ks=K.saat||'09:00',[h,m]=ks.split(':').map(Number),once=dk=>{const t=h*60+m-dk;if(t<0)return null;return pad(Math.floor(t/60))+':'+pad(t%60)};
  const sec=[[30,'30 dk önce'],[60,'1 saat önce'],[90,'1,5 saat önce'],[120,'2 saat önce']].map(x=>[once(x[0]),x[1]]).filter(x=>x[0]);
  const vars=K.alarm||once(60)||'07:00';
  const kap=sheet('<h3>Alarm saat kaçta çalsın?</h3><p class="amut" style="margin:0">Kontrol: <b>'+esc(uzunT(K.tarih))+' · '+esc(ks)+'</b></p><div class="cips" id="aCips">'+sec.map(x=>'<button type="button" data-a="'+x[0]+'"'+(x[0]===vars?' class="on"':'')+'>'+x[0]+' <small>('+x[1]+')</small></button>').join('')+'</div>'+
  '<label for="aSaat">Alarm saati</label><input id="aSaat" type="time" value="'+esc(vars)+'"><div class="uyar">Önceki gece <b>'+GECE+'</b>\'de hatırlatma bildirimi gelir; bildirime dokununca alarm iPhone\'a kurulur. Kontrol 24 saatten yakınsa alarm hemen kurulur.</div>'+
  (K.alarm?'<button type="button" class="link2" id="aKald" style="margin-top:10px;background:none;color:var(--late)">Alarmı kaldır</button>':'')+altB('Alarmı kur'));
  $('#aCips').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;$('#aSaat').value=b.dataset.a;$('#aCips').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
  const ak=$('#aKald');ak&&(ak.onclick=()=>{yaz('durum/kontrol',{alarm:''},true);kap();toast('Alarm kaldırıldı · iPhone\'a kurulduysa Saat uygulamasından sil')});
  $('#xK').onclick=()=>{const a=pv('aSaat');if(!/^\d\d:\d\d$/.test(a)){toast('Saat seç');return}
    if(!yaz('durum/kontrol',{alarm:a,gece:GECE},true))return;kap();const N=Object.assign({},K,{alarm:a});S.K=N;
    const am=aMs(N),now=Date.now();
    if(am<=now){toast('Bu saat geçmiş, başka saat seç');return}
    if(am-now<24*36e5)alarmCalistir(N);else{toast('Alarm '+a+' · önceki gece '+GECE+' bildirimine dokununca kurulur');ciz()}}}

/* ---------- çizim ---------- */
function heroCiz(){const h=$('#dHero');if(!h)return;const K=S.K,km=kMs(K),now=Date.now();
  if(!km){h.innerHTML='<div class="dh bos"><div class="lbl">Sonraki doktor kontrolü</div><div class="tar">Henüz planlanmadı</div><p>Doktorun verdiği sonraki kontrol tarihini ekle; önceki gece '+GECE+'\'de bildirim gelsin, alarm da kurulsun.</p><div class="hb"><button type="button" class="vur" data-d="planla">Kontrol tarihi ekle</button></div></div>';return}
  if(now>km+3*36e5){h.innerHTML='<div class="dh"><div class="lbl">Kontrol zamanı geldi</div><div class="tar">'+esc(uzunT(K.tarih))+'</div><div class="yer">'+esc(K.saat||'')+(K.yer?' · '+esc(K.yer):'')+'</div><p style="margin:8px 0 0">Doktorun söylediklerini ve ölçümleri kaydetmeyi unutma.</p><div class="hb"><button type="button" class="vur" data-d="sonuc">Kontrolü kaydet</button><button type="button" data-d="planla">Yeni tarih</button></div></div>';return}
  const am=aMs(K),kur=kuruldu(K),yakin=am&&am>now&&am-now<24*36e5;
  let al='Alarm yok';if(K.alarm)al=kur?'Alarm '+K.alarm+' · bu telefonda kuruldu':(am<=now?'Alarm '+K.alarm+' · saati geçti':yakin?'Alarm '+K.alarm+' · şimdi kurulmalı':'Alarm '+K.alarm+' · önceki gece kurulacak');
  const gece=new Date(K.tarih+'T00:00');gece.setDate(gece.getDate()-1);const [gh,gm]=GECE.split(':').map(Number);gece.setHours(gh,gm,0,0);
  h.innerHTML='<div class="dh"><div class="lbl">Sonraki doktor kontrolü</div><div class="tar">'+esc(uzunT(K.tarih))+'</div><div class="sa">'+esc(K.saat||'09:00')+'</div>'+
  '<span class="kal">'+esc(kalanMetin(km))+'</span>'+(K.yer?'<div class="yer">'+esc(K.yer)+'</div>':'')+
  '<div class="cip"><span'+(gece.getTime()<now?' class="ok"':'')+'>'+(gece.getTime()<now?'Gece hatırlatması gönderildi':'Önceki gece '+GECE+' bildirim')+'</span><span'+(kur?' class="ok"':'')+'>'+esc(al)+'</span></div>'+
  (K.sor?'<div class="sor"><b>Doktora soracaklarım</b>'+esc(K.sor)+'</div>':'')+
  '<div class="hb"><button type="button" class="'+(yakin&&!kur?'vur':'')+'" data-d="alarm">'+(yakin&&!kur?'Alarmı şimdi kur':K.alarm?'Alarmı değiştir':'Alarm kur')+'</button><button type="button" data-d="duz">Düzenle</button></div></div>'}
$('#dHero').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;const d=b.dataset.d;
  if(d==='planla'||d==='duz')sekGit('son');
  else if(d==='sonuc')kontrolSheet(null,true);
  else if(d==='alarm'){const K=S.K,am=aMs(K),now=Date.now();if(K&&K.alarm&&am>now&&am-now<24*36e5&&!kuruldu(K))alarmCalistir(K);else alarmSheet()}});

function olcStr(x){return[x.kilo?kg(+x.kilo):'',sayi(x.boy)?'Boy '+cm(sayi(x.boy)):'',sayi(x.bas)?'Baş '+cm(sayi(x.bas)):''].filter(Boolean)}
function kontCiz(p){const L=S.kont;
  p.innerHTML='<div class="dbas"><h3>Doktor kontrolleri</h3><button type="button" data-k="ekle">Kontrol ekle</button></div>'+
  (L.length?L.map(x=>'<div class="dkk"><div class="dku"><b>'+esc(uzunT(x.tarih))+'</b><span>'+esc(trT(x.tarih))+'</span></div>'+(x.yer?'<div class="yr">'+esc(x.yer)+'</div>':'')+
    (olcStr(x).length?'<div class="olc">'+olcStr(x).map(s=>'<span>'+esc(s)+'</span>').join('')+'</div>':'')+
    (x.not?'<div class="nt"><small>Doktorun söyledikleri</small>'+esc(x.not)+'</div>':'')+
    (x.sonraki?'<div class="yr" style="margin-top:8px">Sonraki kontrol: '+esc(trT(x.sonraki))+(x.sonrakiSaat?' · '+esc(x.sonrakiSaat):'')+'</div>':'')+
    '<div class="alt2"><span class="kimE">'+esc(x.kim||'')+'</span><button type="button" data-k="duz" data-id="'+esc(x.id)+'">Düzenle</button><button type="button" data-k="sil" data-id="'+esc(x.id)+'">Sil</button></div></div>').join('')
  :'<div class="dbos">Henüz kontrol kaydı yok.<br>Kontrolden çıkınca doktorun söylediklerini, kilo ve boyu buraya yaz.</div>')}

function satirlar(){const m={};const ek=(t,k,v,ts,src,id)=>{if(!t||v==null)return;const r=m[t]=m[t]||{t,src:new Set(),olc:[]};if(!r[k]||(ts||0)>=(r[k+'ts']||0)){r[k]=v;r[k+'ts']=ts||0}r.src.add(src);if(id)r.olc.push(id)};
  for(const x of S.kilo)ek(x.tarih,'g',+x.gram||null,x.ts,'kilo');
  for(const x of S.kont){ek(x.tarih,'g',+x.kilo||null,x.ts,'kontrol');ek(x.tarih,'boy',sayi(x.boy),x.ts,'kontrol');ek(x.tarih,'bas',sayi(x.bas),x.ts,'kontrol')}
  for(const x of S.olc){ek(x.tarih,'g',+x.gram||null,x.ts,'ölçüm',x.id);ek(x.tarih,'boy',sayi(x.boy),x.ts,'ölçüm',x.id);ek(x.tarih,'bas',sayi(x.bas),x.ts,'ölçüm',x.id);if(!m[x.tarih]&&x.tarih){m[x.tarih]={t:x.tarih,src:new Set(['ölçüm']),olc:[x.id]}}}
  return Object.values(m).sort((a,b)=>b.t.localeCompare(a.t))}
function seri(R,k){const d=S.dog,s=R.filter(r=>r[k]!=null).map(r=>({t:r.t,v:r[k]})).reverse();const dv=k==='g'?sayi(d.kilo):sayi(d[k]);
  if(dv&&d.tarih&&!s.some(x=>x.t===d.tarih))s.unshift({t:d.tarih,v:dv,dog:true});return s.sort((a,b)=>a.t.localeCompare(b.t))}
function gfark(a,b){return Math.round((new Date(a+'T12:00')-new Date(b+'T12:00'))/864e5)}
function tile(ad,s,fmt,fark){const son=s[s.length-1],onc=s[s.length-2];
  return '<div><span>'+ad+'</span><b>'+(son?esc(fmt(son.v)):'—')+'</b><small>'+(son&&onc?esc(fark(son.v-onc.v)+' · '+gfark(son.t,onc.t)+' günde'):son?esc(trT(son.t)):'Ölçüm yok')+'</small></div>'}
function grafik(s,fmt){if(s.length<2)return'<p class="amut" style="margin:10px 0 2px">Grafik için en az 2 ölçüm gerekli.</p>';
  const W=320,H=150,P=26,t0=new Date(s[0].t+'T12:00').getTime(),t1=new Date(s[s.length-1].t+'T12:00').getTime()||t0+1,vs=s.map(x=>x.v),mn=Math.min(...vs),mx=Math.max(...vs),r=(mx-mn)||1;
  const X=t=>P+(new Date(t+'T12:00').getTime()-t0)/((t1-t0)||1)*(W-2*P),Y=v=>H-P-(v-mn)/r*(H-2*P);
  const pts=s.map(x=>[X(x.t),Y(x.v)]);const yol2=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Gelişim grafiği"><defs><linearGradient id="gGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c94482" stop-opacity=".35"/><stop offset="1" stop-color="#c94482" stop-opacity="0"/></linearGradient></defs>'+
  '<path d="'+yol2+' L'+pts[pts.length-1][0].toFixed(1)+' '+(H-P)+' L'+pts[0][0].toFixed(1)+' '+(H-P)+' Z" fill="url(#gGr)"/><path d="'+yol2+'" fill="none" stroke="#c94482" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'+
  pts.map((p,i)=>'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="4" fill="#fff" stroke="'+(s[i].dog?'#7d5cc8':'#c94482')+'" stroke-width="2.5"/>').join('')+
  '<text x="'+P+'" y="'+(H-6)+'" font-size="11" fill="currentColor" opacity=".7">'+esc(trT(s[0].t).slice(0,5))+(s[0].dog?' doğum':'')+'</text><text x="'+(W-P)+'" y="'+(H-6)+'" font-size="11" text-anchor="end" fill="currentColor" opacity=".7">'+esc(trT(s[s.length-1].t).slice(0,5))+'</text>'+
  '<text x="'+pts[0][0]+'" y="'+Math.max(12,pts[0][1]-9)+'" font-size="11.5" font-weight="800" fill="currentColor">'+esc(fmt(s[0].v))+'</text><text x="'+pts[pts.length-1][0]+'" y="'+Math.max(12,pts[pts.length-1][1]-9)+'" font-size="11.5" font-weight="800" text-anchor="end" fill="currentColor">'+esc(fmt(s[s.length-1].v))+'</text></svg>'}
function olcCiz(p){const R=satirlar(),sg=seri(R,'g'),sb=seri(R,'boy'),sc=seri(R,'bas');
  const fg=d=>(d>=0?'+':'−')+Math.abs(Math.round(d))+' g',fc=d=>(d>=0?'+':'−')+Math.abs(d).toLocaleString('tr-TR',{maximumFractionDigits:1})+' cm';
  const G2={kilo:[sg,kg],boy:[sb,cm],bas:[sc,cm]}[S.graf];
  p.innerHTML='<div class="dbas"><h3>Kilo · Boy · Baş çevresi</h3><button type="button" data-o="ekle">Ölçüm ekle</button></div>'+
  '<div class="tile">'+tile('Kilo',sg,kg,fg)+tile('Boy',sb,cm,fc)+tile('Baş çevresi',sc,cm,fc)+'</div>'+
  '<div class="graf"><div class="seg" id="gSeg">'+[['kilo','Kilo'],['boy','Boy'],['bas','Baş']].map(x=>'<button type="button" data-g="'+x[0]+'"'+(S.graf===x[0]?' class="on"':'')+'>'+x[1]+'</button>').join('')+'</div>'+grafik(G2[0],G2[1])+'</div>'+
  '<div class="dkk"><b style="font-size:16px">Ölçüm geçmişi</b>'+(R.length?'<table class="otab"><tr><th>Tarih</th><th>Kilo</th><th>Boy</th><th>Baş</th><th></th></tr>'+R.map(r=>'<tr><td>'+esc(trT(r.t))+'<small>'+esc([...r.src].join(', '))+'</small></td><td>'+(r.g?esc(kg(r.g)):'—')+'</td><td>'+(r.boy?esc(cm(r.boy)):'—')+'</td><td>'+(r.bas?esc(cm(r.bas)):'—')+'</td><td>'+(r.olc.length?'<button type="button" data-o="sil" data-t="'+esc(r.t)+'">Sil</button>':'')+'</td></tr>').join('')+'</table>':'<p class="amut">Henüz ölçüm yok.</p>')+'</div>'}
function sonCiz(p){const K=S.K||{};const son=S.kont[0];
  p.innerHTML='<div class="dkk sform"><div class="dbas" style="margin:0"><h3>Sonraki kontrol</h3></div><p class="amut" style="margin:2px 0 0">Doktorun verdiği tarihi gir. Önceki gece '+GECE+'\'de tüm telefonlara bildirim gider.</p>'+
  '<div class="iki"><div><label for="sT">Tarih</label><input id="sT" type="date" min="'+gk()+'" value="'+esc(K.tarih||'')+'"></div><div><label for="sS">Saat</label><input id="sS" type="time" value="'+esc(K.saat||'09:00')+'"></div></div>'+
  '<label for="sY">Doktor / hastane</label><input id="sY" maxlength="60" value="'+esc(K.yer||(son&&son.yer)||'')+'" placeholder="örn. Dr. Ayşe Yılmaz · Etlik Şehir">'+
  '<label for="sSor">Doktora soracaklarım</label><textarea id="sSor" maxlength="500" placeholder="örn. D vitamini dozu, gaz sancısı, uyku düzeni">'+esc(K.sor||'')+'</textarea>'+
  '<button type="button" class="kaydet" id="sK">Kontrolü kaydet</button>'+(K.tarih?'<button type="button" class="kald" id="sKald">Planlanan kontrolü kaldır</button>':'')+'</div>'+
  '<div class="dkk"><div class="dbas" style="margin:0"><h3>Alarm</h3></div><p class="amut" style="margin:2px 0 8px">'+(K.alarm?'Alarm saati: <b>'+esc(K.alarm)+'</b>'+(kuruldu(K)?' · bu telefonda kuruldu':''):'Kontrol sabahı iPhone alarmı çalsın.')+'</p><div class="row2"><button type="button" class="kaydet" style="flex:1" id="sAl">'+(K.alarm?'Alarm saatini değiştir':'Alarm kur')+'</button></div>'+
  '<button type="button" style="background:none;color:var(--mut);font-size:14px;width:100%;margin-top:6px" id="sKis">iPhone kısayol kurulumu</button></div>';
  $('#sK').onclick=()=>{const t=$('#sT').value,s=$('#sS').value||'09:00';if(!t){toast('Tarih seç');return}
    const o={tarih:t,saat:s,yer:$('#sY').value.trim().slice(0,60),sor:$('#sSor').value.trim().slice(0,500),alarm:(S.K&&S.K.tarih===t&&S.K.saat===s)?(S.K.alarm||''):(S.K&&S.K.alarm?S.K.alarm:''),gece:GECE,ts:Date.now()};if(KIM())o.kim=KIM();
    if(yaz('durum/kontrol',o)){S.K=o;toast('Kontrol kaydedildi · '+trT(t)+' '+s);ciz();if(!o.alarm)setTimeout(alarmSheet,350)}};
  const kl=$('#sKald');kl&&(kl.onclick=()=>iki(kl,()=>{sil('durum/kontrol');S.K=null;toast('Kontrol kaldırıldı');ciz()}));
  $('#sAl').onclick=alarmSheet;$('#sKis').onclick=()=>kisayolRehber()}
function ciz(){heroCiz();const p=$('#dPan');if(!p)return;$('#dSek').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.p===S.sek));
  if(S.sek==='olc')olcCiz(p);else if(S.sek==='son')sonCiz(p);else kontCiz(p)}

/* ---------- kontrol ekle / düzenle ---------- */
function kontrolSheet(x,sonuc){const K=S.K||{},yeni=!x;x=x||{};
  const t=x.tarih||(sonuc&&K.tarih)||gk(),yer=x.yer||(sonuc&&K.yer)||(S.kont[0]&&S.kont[0].yer)||'';
  const kap=sheet('<h3>'+(yeni?'Doktor kontrolü ekle':'Kontrolü düzenle')+'</h3><div class="iki"><div><label for="cT">Kontrol tarihi</label><input id="cT" type="date" value="'+esc(t)+'"></div><div><label for="cY">Doktor / hastane</label><input id="cY" maxlength="60" value="'+esc(yer)+'"></div></div>'+
  '<label>Doktorun ölçtükleri</label><div class="iki"><div><label for="cKg" style="margin-top:0">Kilo (gram)</label><input id="cKg" type="number" inputmode="numeric" placeholder="örn. 4250" value="'+esc(x.kilo||'')+'"></div><div><label for="cB" style="margin-top:0">Boy (cm)</label><input id="cB" inputmode="decimal" maxlength="6" placeholder="örn. 54,5" value="'+esc(x.boy||'')+'"></div><div><label for="cBc">Baş çevresi (cm)</label><input id="cBc" inputmode="decimal" maxlength="6" value="'+esc(x.bas||'')+'"></div></div>'+
  '<label for="cN">Doktorun söyledikleri</label><textarea id="cN" maxlength="1500" rows="6" placeholder="örn. Gelişimi iyi. D vitamini günde 3 damla. Gaz için karın masajı.">'+esc(x.not||'')+'</textarea>'+
  '<label>Sonraki kontrol (doktor verdiyse)</label><div class="iki"><div><input id="cS" type="date" aria-label="Sonraki kontrol tarihi" value="'+esc(x.sonraki||'')+'"></div><div><input id="cSs" type="time" aria-label="Sonraki kontrol saati" value="'+esc(x.sonrakiSaat||'09:00')+'"></div></div>'+altB());
  $('#xK').onclick=()=>{if(!db){toast('Bağlantı yok');return}const tt=pv('cT')||gk(),g=Math.round(+pv('cKg')||0);
    if(g&&(g<500||g>30000)){toast('Kiloyu gram olarak yaz (örn. 4250)');return}
    const o={kisi:'bebek',tarih:tt,yer:pv('cY').slice(0,60),not:$('#cN').value.trim().slice(0,1500),ts:x.ts||Date.now()};
    const B=pv('cB'),C=pv('cBc'),S2=pv('cS'),Ss=pv('cSs')||'09:00';if(B)o.boy=B.slice(0,6);if(C)o.bas=C.slice(0,6);if(S2){o.sonraki=S2;o.sonrakiSaat=Ss}
    const kim=x.kim||KIM();if(kim)o.kim=kim;
    if(g){o.kilo=g;const kid=x.kiloId||yeniId();o.kiloId=kid;yaz('kilolar/'+kid,{tarih:tt,gram:g,ts:Date.now(),not:'Doktor kontrolü'})}else if(x.kiloId)sil('kilolar/'+x.kiloId);
    const id=x.id||yeniId();yaz('kontroller/'+id,o);
    if(S2&&S2>=gk()){const N={tarih:S2,saat:Ss,yer:o.yer,sor:'',alarm:(S.K&&S.K.tarih===S2)?(S.K.alarm||''):(S.K&&S.K.alarm)||'',gece:GECE,ts:Date.now()};if(KIM())N.kim=KIM();yaz('durum/kontrol',N);S.K=N}
    else if(S.K&&S.K.tarih&&S.K.tarih<=tt){sil('durum/kontrol');S.K=null}
    kap();toast(yeni?'Kontrol kaydedildi':'Kontrol güncellendi');ciz();if(S2&&S2>=gk()&&!(S.K&&S.K.alarm))setTimeout(alarmSheet,400)}}
function olcSheet(){const s=S.kilo[0];
  const kap=sheet('<h3>Ölçüm ekle</h3><label for="oT">Tarih</label><input id="oT" type="date" value="'+gk()+'"><div class="iki"><div><label for="oG">Kilo (gram)</label><input id="oG" type="number" inputmode="numeric" placeholder="'+esc(s?s.gram:'örn. 4250')+'"></div><div><label for="oB">Boy (cm)</label><input id="oB" inputmode="decimal" maxlength="6" placeholder="örn. 54,5"></div><div><label for="oC">Baş çevresi (cm)</label><input id="oC" inputmode="decimal" maxlength="6"></div></div><label for="oN">Not (isteğe bağlı)</label><input id="oN" maxlength="100" placeholder="örn. evde tartıldı">'+altB());
  $('#xK').onclick=()=>{if(!db){toast('Bağlantı yok');return}const t=pv('oT')||gk(),g=Math.round(+pv('oG')||0),B=pv('oB'),C=pv('oC');
    if(!g&&!sayi(B)&&!sayi(C)){toast('En az bir ölçüm gir');return}if(g&&(g<500||g>30000)){toast('Kiloyu gram olarak yaz');return}
    const o={tarih:t,ts:Date.now()};if(g){o.gram=g;o.kiloId=yeniId();yaz('kilolar/'+o.kiloId,{tarih:t,gram:g,ts:Date.now(),not:pv('oN').slice(0,100)||'Ölçüm'})}
    if(sayi(B))o.boy=B.slice(0,6);if(sayi(C))o.bas=C.slice(0,6);const n=pv('oN');if(n)o.not=n.slice(0,100);if(KIM())o.kim=KIM();
    yaz('olcumler/'+yeniId(),o);kap();toast('Ölçüm kaydedildi')}}
$('#dPan').addEventListener('click',e=>{const b=e.target.closest('[data-k],[data-o],[data-g]');if(!b)return;
  if(b.dataset.g){S.graf=b.dataset.g;ciz();return}
  const k=b.dataset.k,o=b.dataset.o;
  if(k==='ekle')kontrolSheet(null,false);
  else if(k==='duz'){const x=S.kont.find(y=>y.id===b.dataset.id);x&&kontrolSheet(x)}
  else if(k==='sil')iki(b,()=>{const x=S.kont.find(y=>y.id===b.dataset.id);if(x&&x.kiloId)sil('kilolar/'+x.kiloId);sil('kontroller/'+b.dataset.id);toast('Kontrol silindi')});
  else if(o==='ekle')olcSheet();
  else if(o==='sil')iki(b,()=>{for(const x of S.olc.filter(y=>y.tarih===b.dataset.t)){if(x.kiloId)sil('kilolar/'+x.kiloId);sil('olcumler/'+x.id)}toast('Ölçüm silindi')})});

setInterval(()=>{if(!sec.hidden)heroCiz()},30000);
ciz();

/* ---------- bağlantı ---------- */
(async()=>{
  const [app,auth,fx]=await Promise.all([import(G+'firebase-app.js'),import(G+'firebase-auth.js'),import(G+'firebase-firestore.js')]);
  for(let i=0;i<120&&!app.getApps().length;i++)await new Promise(r=>setTimeout(r,250));
  if(!app.getApps().length)return;
  KOD=KOD||kodAl();if(!KOD)return;
  const fa=app.getApp(),au=auth.getAuth(fa);
  await new Promise(r=>{if(au.currentUser)return r();const u=auth.onAuthStateChanged(au,x=>{if(x){u();r()}})});
  f=fx;db=f.getFirestore(fa);
  const dinle=(c,o,n,cb)=>f.onSnapshot(f.query(f.collection(db,yol(c)),f.orderBy(o,'desc'),f.limit(n)),q=>cb(q.docs.map(d=>Object.assign({id:d.id},d.data()))),()=>{});
  const sr=(a,b)=>(b.tarih||'').localeCompare(a.tarih||'')||(b.ts||0)-(a.ts||0);
  dinle('kontroller','tarih',200,L=>{S.kont=L.filter(x=>x.kisi!=='anne').sort(sr);ciz()});
  dinle('olcumler','tarih',300,L=>{S.olc=L.sort(sr);ciz()});
  dinle('kilolar','tarih',300,L=>{S.kilo=L.filter(x=>x.gram>0).sort(sr);ciz()});
  f.onSnapshot(f.doc(db,yol('durum/kontrol')),s=>{const d=s.exists()?s.data():null;S.K=d&&d.tarih?d:null;ciz()},()=>{});
  f.onSnapshot(f.doc(db,yol('durum/dogum')),s=>{S.dog=s.exists()?s.data():{};ciz()},()=>{});
  if(/(^|&)dok=1/.test(location.hash.slice(1))){nb.click()}
})();
