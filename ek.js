// Güneş · kilo takibi eklentisi (BK)
const G='https://www.gstatic.com/firebasejs/10.14.1/';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const bugun=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const trT=t=>t?t.split('-').reverse().join('.'):'';
const kg=g=>(g/1000).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:3})+' kg';
const kodAl=()=>{const h=new URLSearchParams(location.hash.slice(1)).get('k');if(h&&/^[a-z0-9]{20,64}$/.test(h))return h;try{return localStorage.getItem('gunes-kod')}catch(e){return null}};let KOD=kodAl();
let L=[],dogKilo=0,db=null,fs=null;

const st=document.createElement('style');
st.textContent='#kilo{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;margin-top:14px}#kilo .ust2{display:flex;align-items:center;gap:10px}#kilo .ust2 div{flex:1}#kilo .ust2 span{display:block;font-size:13px;color:var(--mut)}#kilo .ust2 b{font-size:26px;font-weight:900;line-height:1.1}#kilo .fark{font-size:14px;font-weight:800;color:var(--mama)}#kEkle{background:var(--hero);color:#fff}#kilo ul{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}#kilo li{display:flex;align-items:center;gap:10px;border-top:1px solid var(--line);padding-top:6px;font-size:15px}#kilo li span{flex:1;color:var(--mut)}#kilo li button{background:none;color:var(--mut);font-size:13px;min-height:36px;padding:2px 8px}#kilo li button.emin{background:var(--late);color:#fff}#kilo .kbar{display:flex;align-items:flex-end;gap:4px;height:60px;margin-top:10px}#kilo .kbar i{flex:1;background:var(--hero);border-radius:4px 4px 0 0;min-height:4px}';
document.head.appendChild(st);
const kart=document.createElement('div');kart.id='kilo';
kart.innerHTML='<div class="ust2"><div><span>Güncel kilo</span><b id="kSon">—</b><div class="fark" id="kFark"></div></div><button type="button" id="kEkle">Kilo ekle</button></div><div class="kbar" id="kBar"></div><ul id="kListe"></ul>';
const dl=$('#dListe');dl&&dl.after(kart);

function dogKiloOku(){const b=[...document.querySelectorAll('#dListe div')].find(d=>d.firstChild&&/^(Kilo|Doğum kilosu)$/.test(d.firstChild.textContent));
  if(b){if(b.firstChild.textContent==='Kilo')b.firstChild.textContent='Doğum kilosu';const v=parseInt((b.lastChild.textContent||'').replace(/\D/g,''));if(v>0&&v!==dogKilo){dogKilo=v;ciz()}}}
dl&&new MutationObserver(dogKiloOku).observe(dl,{childList:true,subtree:true});dogKiloOku();

function ciz(){
  const son=L[0];
  $('#kSon').textContent=son?kg(son.gram):(dogKilo?kg(dogKilo):'—');
  let f='';if(son&&dogKilo){const d=son.gram-dogKilo;f=(d>=0?'+':'−')+Math.abs(d)+' g doğumdan beri · '+trT(son.tarih)}else if(son)f=trT(son.tarih);else f='Henüz ölçüm yok';
  $('#kFark').textContent=f;
  const seri=[...L].reverse().slice(-12);if(dogKilo)seri.unshift({gram:dogKilo});
  const mx=Math.max(...seri.map(x=>x.gram),1),mn=Math.min(...seri.map(x=>x.gram),mx)*0.9;
  $('#kBar').innerHTML=seri.length>1?seri.map(x=>'<i style="height:'+Math.max(6,(x.gram-mn)/(mx-mn||1)*100)+'%"></i>').join(''):'';
  $('#kListe').innerHTML=L.slice(0,30).map(x=>'<li><b>'+esc(kg(x.gram))+'</b><span>'+esc(trT(x.tarih))+(x.not?' · '+esc(x.not):'')+'</span><button type="button" data-ks="'+esc(x.id)+'">Sil</button></li>').join('');
}
ciz();

function sheet(){const sh=$('#sheet'),pn=$('#panel');
  pn.innerHTML='<h3>Kilo ekle</h3><label for="kG">Kilo (gram)</label><input id="kG" type="number" inputmode="numeric" min="500" max="30000" placeholder="örn. 3620" value="'+(L[0]?L[0].gram:(dogKilo||''))+'"><label for="kT">Tarih</label><input id="kT" type="date" value="'+bugun()+'"><label for="kN">Not (isteğe bağlı)</label><input id="kN" maxlength="100" placeholder="örn. doktor kontrolü"><div class="alt"><button type="button" id="kV">Vazgeç</button><button type="button" class="kaydet" id="kK">Kaydet</button></div>';
  sh.classList.add('ac');
  const kap=()=>{sh.classList.remove('ac');pn.innerHTML=''};
  $('#kV').onclick=kap;
  $('#kK').onclick=()=>{const g=Math.round(+$('#kG').value||0);if(g<500||g>30000){alertT('Gram olarak gir (örn. 3620)');return}
    if(!db){alertT('Bağlantı yok');return}
    const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),not=$('#kN').value.trim().slice(0,100);
    const o={tarih:$('#kT').value||bugun(),gram:g,ts:Date.now()};if(not)o.not=not;
    fs.setDoc(fs.doc(db,'aileler/'+KOD+'/kilolar/'+id),o).catch(()=>alertT('Kaydedilemedi'));kap();alertT('Kilo kaydedildi')};}
function alertT(t){const e=$('#toast');if(!e)return;e.textContent=t;e.style.display='block';clearTimeout(alertT.z);alertT.z=setTimeout(()=>e.style.display='none',2600)}
$('#kEkle').onclick=sheet;
$('#kListe').addEventListener('click',e=>{const b=e.target.closest('[data-ks]');if(!b||!db)return;
  if(!b.classList.contains('emin')){b.classList.add('emin');b.textContent='Emin?';setTimeout(()=>{if(b.isConnected){b.classList.remove('emin');b.textContent='Sil'}},4000);return}
  fs.deleteDoc(fs.doc(db,'aileler/'+KOD+'/kilolar/'+b.dataset.ks)).catch(()=>alertT('Silinemedi'));alertT('Ölçüm silindi')});

(async()=>{
  const [app,auth,f]=await Promise.all([import(G+'firebase-app.js'),import(G+'firebase-auth.js'),import(G+'firebase-firestore.js')]);
  for(let i=0;i<120&&!app.getApps().length;i++)await new Promise(r=>setTimeout(r,250));
  if(!app.getApps().length)return;
  KOD=KOD||kodAl();if(!KOD)return;
  const fa=app.getApp(),au=auth.getAuth(fa);
  await new Promise(r=>{if(au.currentUser)return r();const u=auth.onAuthStateChanged(au,x=>{if(x){u();r()}})});
  fs=f;db=f.getFirestore(fa);
  f.onSnapshot(f.query(f.collection(db,'aileler/'+KOD+'/kilolar'),f.orderBy('tarih','desc'),f.limit(200)),q=>{
    L=q.docs.map(d=>Object.assign({id:d.id},d.data())).filter(x=>x.gram>0).sort((a,b)=>(b.tarih||'').localeCompare(a.tarih||'')||(b.ts||0)-(a.ts||0));ciz()},()=>{});
})();
