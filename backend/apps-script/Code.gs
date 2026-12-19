/**
 * Monitoring PKB — Backend Google Apps Script (Web App, BACA-SAJA)
 *
 * Peran: membaca file realisasi bulanan (Google Sheets) dari satu folder Drive,
 * lalu mengirimkannya sebagai JSON ke dashboard. Dashboard tidak pernah
 * menyentuh Drive secara langsung, dan tidak ada endpoint untuk menulis data.
 *
 * Konfigurasi (Project Settings -> Script Properties), TIDAK ditulis di kode:
 *   FOLDER_ID   : ID folder Drive berisi file realisasi bulanan
 *   ES_FOLDER_ID: ID folder file harian e-Samsat (opsional)
 *   PB_FILE_ID  : ID file "Perbandingan Realisasi UPTD" (opsional)
 *   API_TOKEN   : token akses dashboard (acak, panjang; ganti berkala)
 *
 * Kontrak API (GET):
 *   ?t=TOKEN               -> { months:[{key,year,month,name}], generated }
 *   ?t=TOKEN&m=<key>       -> { files:[{name, sheets:[{name, values:[[...]]}]}], generated }
 *   ?t=TOKEN&es=1          -> { rows:[{y,m,d,...}], generated }
 *   ?t=TOKEN&pb=1          -> { snaps:[{y,m,d,...}], generated }
 *   kesalahan              -> { error:"..." }
 */

const PROPS = PropertiesService.getScriptProperties();
const BULAN = ['januari','februari','maret','april','mei','juni','juli','agustus','september','oktober','november','desember'];
const CACHE_DETIK = 300;          // hasil dibaca ulang dari Drive paling cepat tiap 5 menit
const BATAS_PER_MENIT = 60;       // pembatas laju sederhana per token

function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    cekToken_(p.t);
    batasiLaju_();
    if (p.es) return json_(cached_('es', () => bacaEsamsat_()));
    if (p.pb) return json_(cached_('pb', () => bacaPerbandingan_()));
    if (p.m)  return json_(cached_('m:' + p.m, () => bacaBulan_(String(p.m))));
    return json_(cached_('daftar', () => daftarBulan_()));
  } catch (err) {
    return json_({ error: String(err && err.message || err) });
  }
}

/* ---------- keamanan ---------- */
function cekToken_(t) {
  const benar = PROPS.getProperty('API_TOKEN');
  if (!benar) throw new Error('API_TOKEN belum diatur di Script Properties');
  // perbandingan panjang-tetap agar tidak bocor lewat waktu respons
  const a = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(t || ''));
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, benar);
  let beda = 0; for (let i = 0; i < a.length; i++) beda |= a[i] ^ b[i];
  if (beda !== 0) throw new Error('akses ditolak');
}
function batasiLaju_() {
  const c = CacheService.getScriptCache(), k = 'rl:' + Math.floor(Date.now() / 60000);
  const n = Number(c.get(k) || 0) + 1; c.put(k, String(n), 120);
  if (n > BATAS_PER_MENIT) throw new Error('terlalu banyak permintaan, coba lagi sebentar');
}

/* ---------- pembacaan data ---------- */
function daftarBulan_() {
  const it = DriveApp.getFolderById(PROPS.getProperty('FOLDER_ID')).getFilesByType(MimeType.GOOGLE_SHEETS);
  const months = [];
  while (it.hasNext()) {
    const f = it.next(), nm = f.getName().toLowerCase();
    const bi = BULAN.findIndex(b => nm.indexOf(b) >= 0), y = (nm.match(/20\d\d/) || [])[0];
    if (bi >= 0 && y) months.push({ key: f.getId(), year: Number(y), month: bi + 1, name: f.getName() });
  }
  return { months: months, generated: new Date().toISOString() };
}
function bacaBulan_(fileId) {
  // hanya file di dalam folder yang diizinkan yang boleh dibaca
  const f = DriveApp.getFileById(fileId), folder = PROPS.getProperty('FOLDER_ID');
  let ok = false; const ps = f.getParents(); while (ps.hasNext()) if (ps.next().getId() === folder) ok = true;
  if (!ok) throw new Error('file di luar folder yang diizinkan');
  return { files: [bacaSpreadsheet_(f)], generated: new Date().toISOString() };
}
function bacaSpreadsheet_(f) {
  const ss = SpreadsheetApp.openById(f.getId());
  return { name: f.getName(), sheets: ss.getSheets().map(sh => ({ name: sh.getName(), values: sh.getDataRange().getValues() })) };
}
function bacaEsamsat_() {
  const id = PROPS.getProperty('ES_FOLDER_ID'); if (!id) return { rows: [], generated: new Date().toISOString() };
  const rows = [], it = DriveApp.getFolderById(id).getFilesByType(MimeType.GOOGLE_SHEETS);
  while (it.hasNext()) {
    const v = SpreadsheetApp.openById(it.next().getId()).getSheets()[0].getDataRange().getValues();
    const h = v.shift().map(x => String(x).trim().toLowerCase());
    v.forEach(r => { const o = {}; h.forEach((k, i) => o[k] = r[i]); if (o.tanggal instanceof Date) {
      o.y = o.tanggal.getFullYear(); o.m = o.tanggal.getMonth() + 1; o.d = o.tanggal.getDate(); delete o.tanggal; rows.push(o); } });
  }
  return { rows: rows, generated: new Date().toISOString() };
}
function bacaPerbandingan_() {
  const id = PROPS.getProperty('PB_FILE_ID'); if (!id) return { snaps: [], generated: new Date().toISOString() };
  const f = bacaSpreadsheet_(DriveApp.getFileById(id));
  return { snaps: f.sheets.map(s => ({ name: s.name, values: s.values })), generated: new Date().toISOString() };
}

/* ---------- util ---------- */
function cached_(key, fn) {
  const c = CacheService.getScriptCache(), hit = c.get(key);
  if (hit) return JSON.parse(hit);
  const v = fn(); const s = JSON.stringify(v);
  if (s.length < 95000) c.put(key, s, CACHE_DETIK);   // batas ukuran CacheService ~100 KB
  return v;
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
