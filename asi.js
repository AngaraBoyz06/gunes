// Güneş · aşı takibi eklentisi (BK)
const G='https://www.gstatic.com/firebasejs/10.14.1/';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const bugun=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const trT=t=>t?t.split('-').reverse().join('.'):'';
const ADLAR=['Hepatit B','BCG (Verem)','DaBT-İPA-Hib (5\'li karma)','KPA (Pnömokok)','OPA (Ağızdan çocuk felci)','Rota','KKK (Kızamık-Kızamıkçık-Kabakulak)','Suçiçeği','Hepatit A','DaBT-İPA (4\'lü karma)','Td','Grip','Menenjit (Meningokok)'];
const kodAl=()=>{const h=new URLSearchParams(location.hash.slice(1)).get('k');if(h&&/^[a-z0-9]{20,64}$/.test(h))return h;try{return localStorage.getItem('gunes-kod')}catch(e){return null}};let KOD=kodAl();
let L=[],db=null,fs=null;

const st=document.createElement('style');
st.textContent='#asi{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;margin-top:14px}#asi .ust3{display:flex;align-items:center;gap:10px}#asi .ust3 div{flex:1}#asi .ust3 b{font-size:20px;font-weight:900;display:block}#asi .ust3 span{font-size:13px;color:var(--mut)}#aEkle{background:var(--uyku);color:#fff}#asi ul{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}#asi li{display:grid;grid-template-columns:86px minmax(0,1fr) auto;gap:10px;align-items:center;border-top:1px solid var(--line);padding-top:8px}#asi li .t{font-weight:900;font-variant-numeric:tabular-nums}#asi li .a{font-weight:800;overflow-wrap:anywhere}#asi li .n{display:block;font-size:13px;color:var(--mut);font-weight:500}#asi li button{background:none;color:var(--mut);font-size:13px;min-height:36px;padding:2px 8px}#asi li button.emin{background:var(--late);color:#fff}#asiHizli{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#asiHizli button{min-height:36px;padding:4px 10px;font-size:13px;background:var(--card);border:1px solid var(--line)}';
document.head.appendChild(st);
const kart=document.createElement('div');kart.id='asi';
kart.innerHTML='<div class="ust3"><div><b>Aşılar</b><span id="aOzet">Henüz aşı kaydı yok</span></div><button type="button" id="aEkle">Aşı ekle</button></div><ul id="aListe"></ul>';
function yerlestir(){const k=$('#kilo')||$('#dListe');if(k&&!kart.isConnected)k.after(kart)}
yerlestir();setTimeout(yerlestir,500);setTimeout(yerlestir,2000);

function ciz(){
  $('#aOzet').textContent=L.length?L.length+' aşı · son: '+trT(L[0].tarih):'Henüz aşı kaydı yok';
  $('#aListe').innerHTML=L.map(x=>'<li><span class="t">'+esc(trT(x.tarih))+'</span><span class="a">'+esc(x.ad)+(x.not?'<span class="n">'+esc(x.not)+'</span>':'')+'</span><button type="button" data-as="'+esc(x.id)+'">Sil</button></li>').join('');
}
ciz();
function toastA(t){const e=$('#toast');if(!e)return;e.textContent=t;e.style.display='block';clearTimeout(toastA.z);toastA.z=setTimeout(()=>e.style.display='none',2600)}
function sheet(){const sh=$('#sheet'),pn=$('#panel');
  pn.innerHTML='<h3>Aşı ekle</h3><label for="aT">Yapıldığı gün</label><input id="aT" type="date" value="'+bugun()+'"><label for="aA">Aşının adı</label><input id="aA" maxlength="80" list="aDl" placeholder="örn. Hepatit B 2. doz"><datalist id="aDl">'+ADLAR.map(a=>'<option value="'+esc(a)+'">').join('')+'</datalist><div id="asiHizli">'+ADLAR.slice(0,8).map(a=>'<button type="button" data-ad="'+esc(a)+'">'+esc(a.replace(/ \(.*\)$/,''))+'</button>').join('')+'</div><label for="aN">Not (isteğe bağlı)</label><input id="aN" maxlength="120" placeholder="örn. 2. doz, sağ bacak, hafif ateş"><div class="alt"><button type="button" id="aV">Vazgeç</button><button type="button" class="kaydet" id="aK">Kaydet</button></div>';
  sh.classList.add('ac');
  const kap=()=>{sh.classList.remove('ac');pn.innerHTML=''};
  pn.querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>{$('#aA').value=b.dataset.ad});
  $('#aV').onclick=kap;
  $('#aK').onclick=()=>{const ad=$('#aA').value.trim().slice(0,80);if(!ad){toastA('Aşının adını yaz');return}if(!db){toastA('Bağlantı yok');return}
    const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),not=$('#aN').value.trim().slice(0,120);
    const o={tarih:$('#aT').value||bugun(),ad,ts:Date.now()};if(not)o.not=not;
    fs.setDoc(fs.doc(db,'aileler/'+KOD+'/asilar/'+id),o).catch(()=>toastA('Kaydedilemedi'));kap();toastA('Aşı kaydedildi')};}
$('#aEkle').onclick=sheet;
$('#aListe').addEventListener('click',e=>{const b=e.target.closest('[data-as]');if(!b||!db)return;
  if(!b.classList.contains('emin')){b.classList.add('emin');b.textContent='Emin?';setTimeout(()=>{if(b.isConnected){b.classList.remove('emin');b.textContent='Sil'}},4000);return}
  fs.deleteDoc(fs.doc(db,'aileler/'+KOD+'/asilar/'+b.dataset.as)).catch(()=>toastA('Silinemedi'));toastA('Aşı kaydı silindi')});

(async()=>{
  const [app,auth,f]=await Promise.all([import(G+'firebase-app.js'),import(G+'firebase-auth.js'),import(G+'firebase-firestore.js')]);
  for(let i=0;i<120&&!app.getApps().length;i++)await new Promise(r=>setTimeout(r,250));
  if(!app.getApps().length)return;
  KOD=KOD||kodAl();if(!KOD)return;
  const fa=app.getApp(),au=auth.getAuth(fa);
  await new Promise(r=>{if(au.currentUser)return r();const u=auth.onAuthStateChanged(au,x=>{if(x){u();r()}})});
  fs=f;db=f.getFirestore(fa);
  f.onSnapshot(f.query(f.collection(db,'aileler/'+KOD+'/asilar'),f.orderBy('tarih','desc'),f.limit(300)),q=>{
    L=q.docs.map(d=>Object.assign({id:d.id},d.data())).filter(x=>x.ad).sort((a,b)=>(b.tarih||'').localeCompare(a.tarih||'')||(b.ts||0)-(a.ts||0));ciz()},()=>{});
})();
