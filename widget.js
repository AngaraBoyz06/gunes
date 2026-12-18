// GUNES_WIDGET v4 · Güneş widget + bildirimler + doktor kontrolü (Scriptable) · BK
// Besleme sayacı son beslemenin BİTİŞİNDEN sayılır; emzirirken bildirim kurulmaz; besleme bildirimi titreşim (sessiz mod) için ayarlı
const API = "AIzaSyCRyeThIj555vrNJu8yuC_BuKE69T1ztUQ";
const PROJE = "gunes-bebek";
const LINK = "https://angaraboyz06.github.io/gunes/#k=" + KOD;
const ANA = "https://firestore.googleapis.com/v1/projects/" + PROJE + "/databases/(default)/documents/aileler/" + KOD;

async function postJson(url, body, form) {
  const r = new Request(url); r.method = "POST";
  if (form) { r.headers = { "Content-Type": "application/x-www-form-urlencoded" }; r.body = form; }
  else { r.headers = { "Content-Type": "application/json" }; r.body = JSON.stringify(body); }
  return await r.loadJSON();
}
async function jeton() {
  const K = "gunes_rt";
  if (Keychain.contains(K)) {
    try {
      const j = await postJson("https://securetoken.googleapis.com/v1/token?key=" + API, null, "grant_type=refresh_token&refresh_token=" + encodeURIComponent(Keychain.get(K)));
      if (j.id_token) { Keychain.set(K, j.refresh_token); return j.id_token; }
    } catch (e) {}
  }
  const j = await postJson("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + API, { returnSecureToken: true });
  Keychain.set(K, j.refreshToken); return j.idToken;
}
function cevir(v) {
  if (!v) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("mapValue" in v) { const o = {}; const f = v.mapValue.fields || {}; for (const k in f) o[k] = cevir(f[k]); return o; }
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(cevir);
  return null;
}
async function getir(tk, yol) {
  const r = new Request(ANA + yol); r.headers = { Authorization: "Bearer " + tk };
  return await r.loadJSON();
}
const pad = n => String(n).padStart(2, "0");
const saat = d => pad(d.getHours()) + ":" + pad(d.getMinutes());
const TARAF = { sol: "Sol", sag: "Sağ" };

let veri = null, hata = null;
try {
  const tk = await jeton();
  const [g, ayar, emz] = await Promise.all([
    getir(tk, "/gunler?pageSize=3&orderBy=gun%20desc"),
    getir(tk, "/durum/ayar"),
    getir(tk, "/durum/emzirme")
  ]);
  const ol = [];
  for (const d of (g.documents || [])) {
    const o = cevir({ mapValue: { fields: d.fields || {} } }).olaylar || {};
    for (const id in o) { const e = o[id]; if (e && !e.sil && e.bas && e.tur) ol.push(e); }
  }
  ol.sort((a, b) => b.bas - a.bas);
  const aralik = (ayar.fields && cevir(ayar.fields.aralik)) || 120;
  const ea = emz.fields ? cevir({ mapValue: { fields: emz.fields } }) : {};
  let ref = null, besl = null;
  for (const e of ol) { if (e.tur !== "emz" && e.tur !== "mama" && e.tur !== "asut") continue; const t = e.bit || e.bas; if (!ref || t > ref) { ref = t; besl = e; } }
  const aktif = ea.aktif && ea.parcalar && ea.parcalar[0] ? ea.parcalar[0] : null;
  const durak = !!(aktif && ea.durak);
  const sut = ol.find(e => e.tur === "mama" || e.tur === "asut");
  veri = { ol, aralik, ref, aktif, durak, besl, mama: sut, emzSon: ol.find(e => e.tur === "emz") };
  // bildirimler
  try {
    const simdi = Date.now();
    if (ref && !aktif) {
      const t = ref + aralik * 60000;
      if (t > simdi + 30000) {
        const n = new Notification(); n.identifier = "gunes-besleme"; n.threadIdentifier = "gunes";
        n.title = "Güneş · besleme vakti"; n.body = "Son besleme bitişi " + saat(new Date(ref)) + " · aralık " + Math.round(aralik / 60 * 10) / 10 + " saat";
        n.sound = "default"; n.openURL = LINK; n.setTriggerDate(new Date(t)); await n.schedule();
      } else { Notification.removePending(["gunes-besleme"]); }
    } else { Notification.removePending(["gunes-besleme"]); }
    const [il, al] = await Promise.all([getir(tk, "/ilaclar?pageSize=50"), getir(tk, "/ilacAlim?pageSize=100&orderBy=ts%20desc")]);
    const alimlar = (al.documents || []).map(d => cevir({ mapValue: { fields: d.fields || {} } }));
    const bekleyen = (await Notification.allPending()).map(x => x.identifier).filter(x => x && x.startsWith("gunes-ilac-"));
    const yeni = [];
    for (const d of (il.documents || [])) {
      const id = d.name.split("/").pop(), x = cevir({ mapValue: { fields: d.fields || {} } });
      if (x.aktif === false || !(x.ar > 0)) continue;
      const son = alimlar.find(a => a.ilac === id); if (!son) continue;
      const t = son.ts + x.ar * 3600000; if (t < simdi + 30000) continue;
      const n = new Notification(); n.identifier = "gunes-ilac-" + id; n.threadIdentifier = "gunes";
      n.title = "İlaç vakti · " + x.ad; n.body = (x.doz ? x.doz + " · " : "") + "son alım " + saat(new Date(son.ts));
      n.sound = "alert"; n.openURL = LINK; n.setTriggerDate(new Date(t)); await n.schedule(); yeni.push(n.identifier);
    }
    const eski = bekleyen.filter(x => !yeni.includes(x)); if (eski.length) Notification.removePending(eski);
  } catch (e) {}
  // doktor kontrolü: önceki gece hatırlatma + alarm saatinde yedek bildirim
  try {
    const kd = await getir(tk, "/durum/kontrol");
    const k = kd && kd.fields ? cevir({ mapValue: { fields: kd.fields } }) : null;
    const simdi = Date.now();
    Notification.removePending(["gunes-kontrol-gece", "gunes-kontrol-alarm"]);
    if (k && k.tarih && /^\d{4}-\d\d-\d\d$/.test(k.tarih)) {
      const ks = k.saat || "09:00";
      const [gh, gm] = String(k.gece || "21:00").split(":").map(Number);
      const gece = new Date(k.tarih + "T00:00:00"); gece.setDate(gece.getDate() - 1); gece.setHours(gh, gm, 0, 0);
      const kisayol = k.alarm ? "shortcuts://run-shortcut?name=" + encodeURIComponent("Güneş Alarm") + "&input=text&text=" + encodeURIComponent(k.alarm) : null;
      if (gece.getTime() > simdi + 30000) {
        const n = new Notification(); n.identifier = "gunes-kontrol-gece"; n.threadIdentifier = "gunes";
        n.title = "Yarın doktor kontrolü · " + ks;
        n.body = (k.yer ? k.yer + " · " : "") + (kisayol ? "Dokun, " + k.alarm + " alarmı kurulsun." : "Uygulamada ayrıntılar.");
        n.sound = "alert"; n.openURL = kisayol || (LINK + "&dok=1"); n.setTriggerDate(gece); await n.schedule();
      }
      if (k.alarm) {
        const a = new Date(k.tarih + "T" + k.alarm + ":00");
        if (a.getTime() > simdi + 30000) {
          const n = new Notification(); n.identifier = "gunes-kontrol-alarm"; n.threadIdentifier = "gunes";
          n.title = "Doktor kontrolü bugün " + ks; n.body = (k.yer ? k.yer : "Hazırlanma vakti") + (k.sor ? " · Soracakların uygulamada" : "");
          n.sound = "alert"; n.openURL = LINK + "&dok=1"; n.setTriggerDate(a); await n.schedule();
        }
      }
    }
  } catch (e) {}
} catch (e) { hata = String(e); }

const w = new ListWidget();
w.url = LINK;
w.refreshAfterDate = new Date(Date.now() + 15 * 60000);
const fam = config.widgetFamily || "medium";
const kilit = fam.startsWith("accessory");
if (!kilit) { const gr = new LinearGradient(); gr.colors = [new Color("#ffb06e"), new Color("#f5744f")]; gr.locations = [0, 1]; w.backgroundGradient = gr; }
const yaz = (t, boy, kalin) => { const x = w.addText(t); x.font = kalin ? Font.boldSystemFont(boy) : Font.systemFont(boy); if (!kilit) x.textColor = Color.white(); x.lineLimit = 1; x.minimumScaleFactor = 0.7; return x; };

if (hata || !veri) {
  yaz("Güneş", 14, true); yaz("Veri alınamadı", 12);
} else if (!veri.ref && !veri.aktif) {
  yaz("Güneş", 14, true); yaz("Henüz besleme yok", 12);
} else {
  const sonraki = new Date((veri.ref || Date.now()) + veri.aralik * 60000);
  const emzT = veri.durak ? "ara verildi" : "emziriliyor";
  const gec = sonraki < new Date();
  if (fam === "accessoryInline") {
    yaz(veri.aktif ? "Güneş " + emzT : "Besleme " + saat(sonraki), 12);
  } else if (fam === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true;
    const a = yaz(veri.aktif ? "Emz." : (gec ? "Geçti" : "Sonra"), 10); a.centerAlignText();
    const b = yaz(saat(sonraki), 14, true); b.centerAlignText();
  } else {
    yaz(veri.aktif ? "Güneş · " + emzT : (gec ? "Güneş · besleme geçti" : "Güneş · sonraki " + saat(sonraki)), kilit ? 13 : 15, true);
    const st = w.addStack();
    const t = st.addDate(veri.aktif ? new Date(veri.aktif.b) : sonraki);
    t.applyTimerStyle(); t.font = Font.boldMonospacedDigitSystemFont(kilit ? 18 : 28); if (!kilit) t.textColor = Color.white();
    const s = [];
    if (veri.emzSon) s.push("Emz " + saat(new Date(veri.emzSon.bas)) + (veri.emzSon.son ? " · sıradaki " + (veri.emzSon.son === "sol" ? "Sağ" : "Sol") : ""));
    if (veri.mama) s.push((veri.mama.tur === "asut" ? "Anne sütü " : "Mama ") + saat(new Date(veri.mama.bas)) + " · " + (veri.mama.cc || 0) + " cc" + (veri.mama.anneSutu ? " +AS" : ""));
    for (const x of s.slice(0, kilit ? 1 : 2)) yaz(x, kilit ? 11 : 13);
  }
}

if (config.runsInWidget) Script.setWidget(w);
else await w.presentMedium();
Script.complete();
