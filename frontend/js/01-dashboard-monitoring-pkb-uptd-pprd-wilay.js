/* =========================================================================
   DASHBOARD MONITORING PKB — UPTD PPRD WILAYAH SAMARINDA
   Single-file, offline. Data: localStorage + backup file.
   ========================================================================= */
'use strict';

/* ---------- konstanta ---------- */
const MONTHS = ['','Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const MON3 = ['','Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const STORE_KEY = 'pkb_dashboard_v1';
const LIVE_KEY = 'pkb_live_overlay_v1';
const LIVE_ES_KEY = 'pkb_live_es_v1';
const LIVE_PB_KEY = 'pkb_live_pb_v1';
const LIVE_CACHE_KEY = 'pkb_live_cache_v2';   // v2: membuang cache lama yang berisi baris TOTAL ganda
const SEED_VERSION = 4; // dinaikkan tiap data bawaan diperbarui (memicu penggabungan otomatis)
const BASIS = {murni:'APBD Murni', perubahan:'APBD Perubahan'};

/* Status ambang (thd target proporsional periode berjalan) */
const THR = {ok:1.00, good:0.85, att:0.70}; // >=100 ok, 85-99 baik, 70-84 perhatian, <70 pembinaan

/* Hari libur nasional + cuti bersama (bisa diedit via Pengaturan).
   Format 'YYYY-MM-DD'. Dipakai untuk menghitung hari kerja (Sen-Sab minus libur). */
const DEFAULT_HOLIDAYS = {
  2025:['2025-01-01','2025-01-27','2025-01-28','2025-01-29','2025-03-28','2025-03-29','2025-03-31',
        '2025-04-01','2025-04-02','2025-04-03','2025-04-04','2025-04-07','2025-04-18','2025-05-01',
        '2025-05-12','2025-05-13','2025-05-29','2025-05-30','2025-06-01','2025-06-06','2025-06-09',
        '2025-06-27','2025-08-17','2025-09-05','2025-12-25','2025-12-26'],
  2026:['2026-01-01','2026-02-17','2026-03-19','2026-03-20','2026-03-21','2026-03-23','2026-03-24',
        '2026-05-01','2026-05-14','2026-05-27','2026-05-31','2026-06-01','2026-06-16','2026-08-17',
        '2026-08-25','2026-12-25']
};

/* palet kategori 24 kasir — vibrant tapi teratur */
const PALETTE = ['#3b5bdb','#0ca678','#f08c00','#7048e8','#e64980','#1098ad','#e8590c','#2f9e44',
  '#4263eb','#0c8599','#d6336c','#5f3dc4','#f59f00','#37b24d','#1c7ed6','#c2255c','#9c36b5',
  '#66a80f','#e67700','#0b7285','#a61e4d','#5c940d','#862e9c','#495057'];

/* kategori layanan (berdasarkan KODE, sesuai keterangan Kepala UPTD) */
const SERVICE_CAT = {
  AJ:'mobile', AN:'mobile', AR:'mobile', AV:'mobile', AW:'mobile',  // bis + Samsat Expo (cepat, mobile, luar jam kerja)
  AZ:'khusus', M1:'khusus', M2:'khusus',                            // insidental/musiman: Razia, Ramadhan
  A2:'pp', AF:'pp', AG:'pp', AH:'pp', AU:'pp',                       // Payment Point (tahunan, hari kerja)
  A1:'bbn',                                                          // BBN I & mutasi masuk
  AA:'induk',                                                        // Induk tahunan
  A3:'lima',                                                         // Lima tahunan
  A5:'t5', AD:'t5'                                                  // tahunan + lima tahunan (Sambutan/AX = tahunan saja)
  // sisanya: 'tahunan'
};
const CAT_ORDER = ['mobile','khusus','pp','induk','bbn','lima','t5','tahunan'];
const CAT_INFO = {
  mobile:{label:'Mobile & Luar Jam Kerja', clr:'#e8590c', desc:'Bus keliling & Samsat Expo — cepat, mobile, buka malam & hari Minggu.'},
  khusus:{label:'Khusus / Insidental', clr:'#f59f00', desc:'Layanan temporer/musiman: Samsat Razia & Samsat Ramadhan (tanpa target).'},
  pp:{label:'Payment Point (PP)', clr:'#3b5bdb', desc:'Pembayaran tahunan, hari kerja Senin–Sabtu.'},
  induk:{label:'Induk Tahunan', clr:'#0ca678', desc:'Kantor induk, pembayaran tahunan.'},
  bbn:{label:'BBN I & Mutasi Masuk', clr:'#7048e8', desc:'Bea Balik Nama pertama & mutasi kendaraan masuk.'},
  lima:{label:'Lima Tahunan', clr:'#1098ad', desc:'Registrasi/pengesahan lima tahunan.'},
  t5:{label:'Tahunan + Lima Tahunan', clr:'#e64980', desc:'Melayani pembayaran tahunan sekaligus lima tahunan.'},
  tahunan:{label:'Tahunan (lainnya)', clr:'#868e96', desc:'Layanan pembayaran tahunan reguler.'}
};

/* ---------- util angka/format ---------- */
const F = {
  rp(v,short){ v=+v||0;
    if(short){ const a=Math.abs(v);
      if(a>=1e12) return 'Rp '+(v/1e12).toFixed(2).replace('.',',')+' T';
      if(a>=1e9)  return 'Rp '+(v/1e9).toFixed(2).replace('.',',')+' M';
      if(a>=1e6)  return 'Rp '+(v/1e6).toFixed(1).replace('.',',')+' Jt';
      return 'Rp '+F.n(v); }
    return 'Rp '+F.n(Math.round(v)); },
  n(v){ v=Math.round(+v||0); return v.toLocaleString('id-ID'); },
  pct(v,d){ if(v==null||!isFinite(v)) return '–'; return (v*100).toFixed(d==null?1:d).replace('.',',')+'%'; },
  gpct(v,d){ if(v==null||!isFinite(v)) return '–'; const s=v>=0?'+':''; return s+(v*100).toFixed(d==null?1:d).replace('.',',')+'%'; },
  int(v){ return (Math.round(+v||0)).toLocaleString('id-ID'); }
};

/* =========================================================================
   STORE — localStorage defensif + proteksi kuota
   ========================================================================= */
const Store = {
  db:null,
  readOnly:false,
  /* mode LIVE (baca-saja): data dari data.json bila ada, selain itu seed bawaan; tidak menyentuh localStorage */
  bootLive(base){
    this.readOnly=true;
    this.db = (base&&base.realisasi) ? base : this.fromSeed(window.__SEED__);
    if(!this.db.names) this.db.names={};
    if(!this.db.targets) this.db.targets=[];
    if(!this.db.holidays) this.db.holidays=JSON.parse(JSON.stringify(DEFAULT_HOLIDAYS));
    if(!this.db.uptdHeadline) this.db.uptdHeadline={};
    if(!this.db.esamsat) this.db.esamsat={realisasi:[],targets:{}};
    // target & e-Samsat yang diimpor di perangkat ini; dibuang bila file data bawaan sudah diganti yang baru
    this._sig=this._liveSig(this.db);
    try{ const o=JSON.parse(localStorage.getItem(LIVE_KEY)||'null');
      if(o&&o.sig===this._sig){ if(o.targets) this.db.targets=o.targets; if(o.uptdHeadline) this.db.uptdHeadline=o.uptdHeadline; if(o.esamsat) this.db.esamsat=o.esamsat; this._overlay=true; } }catch(e){}
    return this.db;
  },
  _liveSig(db){ const t=JSON.stringify([db.targets,db.uptdHeadline,db.esamsat]); let h=0; for(let i=0;i<t.length;i++){ h=(h*31+t.charCodeAt(i))|0; } return t.length+':'+h; },
  boot(){
    // 1) coba baca localStorage
    let loaded=null;
    try{
      const raw=localStorage.getItem(STORE_KEY);
      if(raw) loaded=JSON.parse(raw);
    }catch(e){ console.warn('localStorage tidak terbaca, pakai data awal.',e); loaded=null; }
    if(loaded && loaded.realisasi){
      this.db=loaded;
      // data bawaan lebih baru? gabungkan (tanpa menghapus impor pengguna)
      if((loaded.seedVersion||0) < SEED_VERSION){
        this.mergeSeed(window.__SEED__);
        this.db.seedVersion=SEED_VERSION;
        this.persist(true);
      }
    }else{
      // 2) fallback ke seed bawaan
      this.db=this.fromSeed(window.__SEED__);
      this.db.seedVersion=SEED_VERSION;
      this.persist(true); // simpan diam-diam (kalau gagal, tetap jalan di memori)
    }
    if(!this.db.holidays) this.db.holidays=JSON.parse(JSON.stringify(DEFAULT_HOLIDAYS));
    if(!this.db.uptdHeadline) this.db.uptdHeadline={};
    if(!this.db.esamsat) this.db.esamsat={realisasi:[],targets:{}};
    return this.db;
  },
  /* gabungkan seed bawaan ke data tersimpan (upsert; nama & data bawaan jadi acuan terbaru) */
  mergeSeed(seedObj){
    if(!seedObj) return;
    const s=this.fromSeed(seedObj);
    Object.assign(this.db.names, s.names);
    this.upsertRealisasi(s.realisasi.map(r=>({y:r.y,m:r.m,d:r.d,code:r.code,unit:r.unit,pkb:r.pkb,denda:r.denda})));
    const grp={};
    s.targets.forEach(t=>{ (grp[t.y+'|'+t.basis]=grp[t.y+'|'+t.basis]||[]).push(t); });
    for(const k in grp){ const parts=k.split('|'); const yr=+parts[0], b=parts[1];
      const hl=s.uptdHeadline[yr]&&s.uptdHeadline[yr][b];
      this.upsertTargets(yr,b,grp[k],hl); }
  },
  fromSeed(seed){
    const db={ names:{}, realisasi:[], targets:[], uptdHeadline:{}, esamsat:{realisasi:[],targets:{}}, holidays:JSON.parse(JSON.stringify(DEFAULT_HOLIDAYS)) };
    if(seed){
      db.names=Object.assign({},seed.names);
      // realisasi bulanan: tanpa tanggal (d=null)
      seed.realisasi.forEach(r=>db.realisasi.push({y:r.y,m:r.m,d:r.d==null?null:r.d,code:r.code,unit:r.unit,pkb:r.pkb,denda:r.denda||0}));
      seed.targets.forEach(t=>db.targets.push({y:t.y,basis:t.basis,code:t.code,target:t.target}));
      db.uptdHeadline=seed.uptd_headline||{};
    }
    return db;
  },
  /* tulis ke localStorage dengan proteksi kuota; TIDAK PERNAH melempar error ke UI */
  persist(silent){
    if(this.readOnly){   // mode live: hanya target & e-Samsat yang disimpan di perangkat ini
      try{ localStorage.setItem(LIVE_KEY,JSON.stringify({sig:this._sig,targets:this.db.targets,uptdHeadline:this.db.uptdHeadline,esamsat:this.db.esamsat})); this._overlay=true; return {ok:true,kb:0}; }
      catch(e){ return {ok:false,kb:0}; } }
    try{
      const s=JSON.stringify(this.db);
      localStorage.setItem(STORE_KEY,s);
      this._sizeKB=Math.round(s.length/1024);
      return {ok:true,kb:this._sizeKB};
    }catch(e){
      const quota = e && (e.name==='QuotaExceededError'||e.code===22||e.code===1014||/quota/i.test(e.message||''));
      if(!silent){
        if(quota){
          Toast.show('Penyimpanan perangkat penuh. Data terbaru tetap aktif di sesi ini — segera <b>Backup ke file</b> agar tidak hilang.','warn',8000);
        }else{
          Toast.show('Gagal menyimpan ke perangkat. Data tetap aktif di sesi ini; silakan Backup ke file.','warn',7000);
        }
      }
      return {ok:false,quota:!!quota};
    }
  },
  sizeKB(){ try{ return Math.round((localStorage.getItem(STORE_KEY)||'').length/1024);}catch(e){return this._sizeKB||0;} },

  /* ---- import realisasi (upsert by y,m,d,code) ---- */
  upsertRealisasi(rows){
    const idx={}; // key -> index
    this.db.realisasi.forEach((r,i)=>{ idx[[r.y,r.m,r.d==null?'-':r.d,r.code].join('|')]=i; });
    let added=0,updated=0;
    rows.forEach(r=>{
      const key=[r.y,r.m,r.d==null?'-':r.d,r.code].join('|');
      if(idx[key]!=null){ this.db.realisasi[idx[key]]=r; updated++; }
      else{ this.db.realisasi.push(r); idx[key]=this.db.realisasi.length-1; added++; }
      if(r.name && !this.db.names[r.code]) this.db.names[r.code]=r.name;
      if(r.name) this.db.names[r.code]=this.db.names[r.code]||r.name;
    });
    return {added,updated};
  },
  /* ---- import target (upsert by y,basis,code) ---- */
  upsertTargets(year,basis,rows,headline){
    const idx={};
    this.db.targets.forEach((t,i)=>{ idx[[t.y,t.basis,t.code].join('|')]=i; });
    let added=0,updated=0;
    rows.forEach(r=>{
      const key=[year,basis,r.code].join('|');
      const rec={y:year,basis,code:r.code,target:r.target};
      if(idx[key]!=null){ this.db.targets[idx[key]]=rec; updated++; }
      else{ this.db.targets.push(rec); added++; }
    });
    if(headline!=null){ this.db.uptdHeadline[year]=this.db.uptdHeadline[year]||{}; this.db.uptdHeadline[year][basis]=headline; }
    return {added,updated};
  },
  export(){ return JSON.stringify(this.db); },
  /* ---- e-Samsat: realisasi (upsert by y,m,d) & target (y,basis) ---- */
  upsertEsamsat(rows){
    const E=this.db.esamsat; const idx={};
    const K=r=>[r.y,r.m,r.d==null?'-':r.d,r.channel||'-'].join('|');
    E.realisasi.forEach((r,i)=>{ idx[K(r)]=i; });
    let added=0,updated=0;
    /* impor bulanan menggantikan seluruh data e-Samsat bulan yang sama (cegah campur data lama tanpa channel dengan data baru per channel) */
    const mset=new Set(rows.filter(r=>r.d==null).map(r=>r.y+'|'+r.m));
    if(mset.size){ const before=E.realisasi.length; E.realisasi=E.realisasi.filter(r=>!(r.d==null&&mset.has(r.y+'|'+r.m))); updated+=before-E.realisasi.length;
      Object.keys(idx).forEach(k=>delete idx[k]); E.realisasi.forEach((r,i)=>{ idx[K(r)]=i; }); }
    rows.forEach(r=>{ const key=K(r);
      if(idx[key]!=null){ E.realisasi[idx[key]]=r; updated++; } else { E.realisasi.push(r); idx[key]=E.realisasi.length-1; added++; } });
    return {added,updated};
  },
  setEsamsatTarget(year,basis,val){ const E=this.db.esamsat; E.targets[year]=E.targets[year]||{}; E.targets[year][basis]=val; },
  import(json){ const d=JSON.parse(json); if(!d.realisasi) throw new Error('Format tidak dikenali'); this.db=d;
    if(!this.db.holidays) this.db.holidays=JSON.parse(JSON.stringify(DEFAULT_HOLIDAYS));
    if(!this.db.esamsat) this.db.esamsat={realisasi:[],targets:{}}; }
};
