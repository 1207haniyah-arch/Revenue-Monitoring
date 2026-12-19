/* =========================================================================
   MODEL — perhitungan turunan (semua otomatis)
   ========================================================================= */
/* =========================================================================
   MODEL — perhitungan turunan. Basis utama: YTD (s/d data terakhir)
   vs TARGET TAHUNAN. Target proporsional s/d kini disajikan sebagai angka.
   ========================================================================= */
const Model = {
  db(){ return Store.db; },

  years(){ return [...new Set(this.db().realisasi.map(r=>r.y))].sort(); },
  basesFor(year){ return [...new Set(this.db().targets.filter(t=>t.y==year).map(t=>t.basis))]; },
  hasBasis(year,basis){ return this.db().targets.some(t=>t.y==year&&t.basis==basis); },

  name(code){ return this.db().names[code]||code; },
  color(code){ const codes=Object.keys(this.db().names).sort(); const i=codes.indexOf(code); return PALETTE[(i<0?0:i)%PALETTE.length]; },
  allCodes(){ return Object.keys(this.db().names).sort(); },

  target(year,basis,code){ const t=this.db().targets.find(t=>t.y==year&&t.basis==basis&&t.code==code); return t?t.target:null; },
  headline(year,basis){
    const h=this.db().uptdHeadline[year]&&this.db().uptdHeadline[year][basis];
    if(h!=null) return h;
    return this.db().targets.filter(t=>t.y==year&&t.basis==basis).reduce((a,t)=>a+t.target,0);
  },
  sumTargets(year,basis){ return this.db().targets.filter(t=>t.y==year&&t.basis==basis).reduce((a,t)=>a+t.target,0); },
  /* target dasar untuk kinerja kasir = di luar e-Samsat = jumlah target per-kasir */
  targetKasir(year,basis){ return this.sumTargets(year,basis); },
  /* target e-Samsat: eksplisit bila di-set, else sisa headline - target kasir */
  esamsatTarget(year,basis){ const e=this.db().esamsat.targets[year]&&this.db().esamsat.targets[year][basis];
    if(e!=null) return e; return Math.max(0, this.headline(year,basis)-this.sumTargets(year,basis)); },
  /* realisasi e-Samsat */
  /* aturan MKM: bila sebuah bulan punya rincian MKM-*, baris total 'MKM' bulan itu diabaikan (cegah hitung ganda) */
  _esRows(){ const all=this.db().esamsat.realisasi; const det=new Set();
    all.forEach(r=>{ if(r.channel&&r.channel.indexOf('MKM-')===0) det.add(r.y+'|'+r.m); });
    return det.size?all.filter(r=>!(r.channel==='MKM'&&det.has(r.y+'|'+r.m))):all; },
  esamsatYears(){ return [...new Set([...this.db().esamsat.realisasi.map(r=>r.y),...(this.db().esamsatDaily||[]).map(r=>r.y)])].sort(); },
  /* e-Samsat harian (R2/R4) dari Google Drive: hanya di memori, tidak disimpan di perangkat */
  esDaily(year){ return (this.db().esamsatDaily||[]).filter(r=>r.y==year); },
  pbSnaps(){ return (this.db().pbSnaps||[]).slice().sort((a,b)=>this.pbKey(a)-this.pbKey(b)); },
  hasPb(){ return (this.db().pbSnaps||[]).length>0; },
  pbKey(s){ return s.y*10000+s.m*100+s.d; },
  hasEsDaily(){ return (this.db().esamsatDaily||[]).length>0; },
  esDailyMonths(year){ return [...new Set(this.esDaily(year).map(r=>r.m))].sort((a,b)=>a-b); },
  hasEsChannel(){ return this.db().esamsat.realisasi.length>0; },
  esamsatChannelMonths(year){ return [...new Set(this._esRows().filter(r=>r.y==year&&r.channel).map(r=>r.m))].sort((a,b)=>a-b); },
  esChannelMonthly(year){ const pkb=Array(13).fill(0); for(const r of this._esRows()){ if(r.y==year&&r.channel) pkb[r.m]+=r.pkb; } return pkb; },
  /* total e-Samsat per bulan: data harian R2/R4 bila ada untuk bulan itu, selain itu dari impor manual (channel) */
  _esMonthAgg(year){
    const o={};
    for(const r of this._esRows()){ if(r.y!=year) continue; const a=o[r.m]=o[r.m]||{pkb:0,unit:0,denda:0,r2:0,r4:0,days:0,src:'channel'}; a.pkb+=r.pkb; a.unit+=r.unit||0; a.denda+=r.denda||0; }
    const dm={};
    for(const r of this.esDaily(year)){ const a=dm[r.m]=dm[r.m]||{pkb:0,unit:0,denda:0,r2:0,r4:0,days:0,src:'harian'}; a.pkb+=r.pkb||0; a.unit+=r.unit||0; a.denda+=r.denda||0; a.r2+=r.r2||0; a.r4+=r.r4||0; a.days++; }
    Object.keys(dm).forEach(m=>{ o[m]=dm[m]; });
    return o; },
  esamsatMonths(year){ return Object.keys(this._esMonthAgg(year)).map(Number).sort((a,b)=>a-b); },
  esamsatSum(year,months){ const A=this._esMonthAgg(year), ms=months?new Set(months):null; let pkb=0,unit=0,denda=0,r2=0,r4=0;
    Object.keys(A).forEach(k=>{ if(ms&&!ms.has(+k)) return; const a=A[k]; pkb+=a.pkb; unit+=a.unit; denda+=a.denda; r2+=a.r2; r4+=a.r4; });
    return {pkb,unit,denda,r2,r4}; },
  esamsatMonthly(year){ const A=this._esMonthAgg(year); const pkb=Array(13).fill(0),unit=Array(13).fill(0),r2=Array(13).fill(0),r4=Array(13).fill(0);
    Object.keys(A).forEach(k=>{ pkb[k]=A[k].pkb; unit[k]=A[k].unit; r2[k]=A[k].r2; r4[k]=A[k].r4; }); return {pkb,unit,r2,r4}; },
  hasEsamsat(){ return this.db().esamsat.realisasi.length>0 || this.hasEsDaily(); },
  /* label periode e-Samsat: tanggal terakhir bila bulan terakhir berasal dari data harian */
  esamsatLabel(year){ const ms=this.esamsatMonths(year); if(!ms.length) return '–'; const last=ms[ms.length-1];
    const d=this.esDaily(year).filter(r=>r.m==last); if(d.length) return `s/d ${Math.max(...d.map(r=>r.d))} ${MON3[last]} ${year}`;
    return `s/d ${MONTHS[last]} ${year}`; },
  esamsatChannels(year){ const s=new Set(); for(const r of this._esRows()){ if(r.y==year&&r.channel) s.add(r.channel); } return [...s]; },
  esamsatByChannel(year,months){ const ms=months?new Set(months):null; const m={};
    for(const r of this._esRows()){ if(r.y!=year)continue; if(ms&&!ms.has(r.m))continue; const c=r.channel||'(lain)';
      (m[c]=m[c]||{pkb:0,denda:0}); m[c].pkb+=r.pkb; m[c].denda+=r.denda||0; } return m; },

  /* hari kerja Sen-Sab minus libur */
  holidaySet(year){ return new Set((this.db().holidays[year]||[])); },
  workingDaysInMonth(year,month){
    const hs=this.holidaySet(year); let n=0; const dim=new Date(year,month,0).getDate();
    for(let d=1;d<=dim;d++){ const dt=new Date(year,month-1,d); if(dt.getDay()===0) continue;
      const key=`${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      if(hs.has(key)) continue; n++; }
    return n;
  },
  workingDaysToDate(year,month,day){ const hs=this.holidaySet(year); let n=0;
    for(let d=1;d<=day;d++){ const dt=new Date(year,month-1,d); if(dt.getDay()===0) continue;
      const key=`${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      if(hs.has(key)) continue; n++; }
    return n;
  },
  workingDaysYear(year){ let n=0; for(let m=1;m<=12;m++) n+=this.workingDaysInMonth(year,m); return n; },

  /* ---- YTD & waktu berjalan ---- */
  monthsWithData(year){ return [...new Set(this.db().realisasi.filter(r=>r.y==year).map(r=>r.m))].sort((a,b)=>a-b); },
  lastMonth(year){ const m=this.monthsWithData(year); return m.length?m[m.length-1]:0; },
  hasDaily(year,month){ return this.db().realisasi.some(r=>r.y==year&&r.m==month&&r.d!=null); },
  daysWithData(year,month){ return [...new Set(this.db().realisasi.filter(r=>r.y==year&&r.m==month&&r.d!=null).map(r=>r.d))].sort((a,b)=>a-b); },
  ytdMonths(year){ return this.monthsWithData(year); },
  /* bulan yang sudah 'lengkap' (buang bulan berjalan yang masih harian/parsial) */
  completeYtdMonths(year){ const ms=this.ytdMonths(year); if(!ms.length) return ms;
    const last=ms[ms.length-1]; return this.hasDaily(year,last)? ms.slice(0,-1) : ms; },
  /* bulan yang setara utk perbandingan YoY (ada di kedua tahun & lengkap) */
  matchedMonths(year){ const cy=this.completeYtdMonths(year); const pv=new Set(this.monthsWithData(year-1));
    return cy.filter(m=>pv.has(m)); },
  matchedLabel(year){ const m=this.matchedMonths(year); if(!m.length) return '–';
    return m.length===1? MON3[m[0]] : `${MON3[m[0]]}–${MON3[m[m.length-1]]}`; },
  ytdLabel(year){ const ms=this.ytdMonths(year); if(!ms.length) return '–'; const last=ms[ms.length-1];
    if(this.hasDaily(year,last)){ const d=this.daysWithData(year,last); return `s/d ${d[d.length-1]} ${MON3[last]} ${year}`; }
    return `s/d ${MONTHS[last]} ${year}`; },
  /* hari kerja yang sudah berjalan s/d data terakhir (memperhitungkan bulan berjalan harian) */
  elapsedWorkingDays(year){ const ms=this.ytdMonths(year); if(!ms.length) return 0; const last=ms[ms.length-1];
    let wd=0; for(const m of ms){
      if(m===last && this.hasDaily(year,m)){ const days=this.daysWithData(year,m); wd+=this.workingDaysToDate(year,m,days[days.length-1]); }
      else wd+=this.workingDaysInMonth(year,m);
    } return wd; },
  paceFrac(year){ const wy=this.workingDaysYear(year); return wy? this.elapsedWorkingDays(year)/wy : 0; },

  /* agregasi */
  sum(year,months,code){ let pkb=0,unit=0,denda=0; const ms=months?new Set(months):null;
    for(const r of this.db().realisasi){ if(r.y!=year) continue; if(ms&&!ms.has(r.m)) continue; if(code&&r.code!=code) continue;
      pkb+=r.pkb; unit+=r.unit; denda+=r.denda||0; } return {pkb,unit,denda}; },
  byKasir(year,months){ const out={}; const ms=months?new Set(months):null;
    for(const code of this.allCodes()) out[code]={pkb:0,unit:0,denda:0};
    for(const r of this.db().realisasi){ if(r.y!=year) continue; if(ms&&!ms.has(r.m)) continue;
      if(!out[r.code]) out[r.code]={pkb:0,unit:0,denda:0};
      out[r.code].pkb+=r.pkb; out[r.code].unit+=r.unit; out[r.code].denda+=r.denda||0; } return out; },
  monthly(year,code){ const pkb=Array(13).fill(0),unit=Array(13).fill(0);
    for(const r of this.db().realisasi){ if(r.y!=year) continue; if(code&&r.code!=code) continue; pkb[r.m]+=r.pkb; unit[r.m]+=r.unit; }
    return {pkb,unit}; },
  daily(year,month,code){ const dim=new Date(year,month,0).getDate(); const pkb=Array(dim+1).fill(0),unit=Array(dim+1).fill(0);
    for(const r of this.db().realisasi){ if(r.y!=year||r.m!=month||r.d==null) continue; if(code&&r.code!=code) continue; pkb[r.d]+=r.pkb; unit[r.d]+=r.unit; }
    return {pkb,unit,dim}; },
  /* matriks realisasi harian per kasir untuk satu bulan: {days, codes(urut total desc), mat[code][day]=pkb, unit[code][day], totals[code]} */
  dailyByKasir(year,month){ const days=this.daysWithData(year,month); const mat={},un={},totals={}; const set=new Set();
    for(const r of this.db().realisasi){ if(r.y!=year||r.m!=month||r.d==null) continue; set.add(r.code);
      (mat[r.code]=mat[r.code]||{})[r.d]=(mat[r.code][r.d]||0)+r.pkb;
      (un[r.code]=un[r.code]||{})[r.d]=(un[r.code][r.d]||0)+(r.unit||0); }
    const codes=[...set]; codes.forEach(c=>{ totals[c]=days.reduce((a,d)=>a+((mat[c]&&mat[c][d])||0),0); });
    codes.sort((a,b)=>totals[b]-totals[a]);
    return {days,codes,mat,unit:un,totals}; },

  /* target bulan (proporsional hari kerja dari target tahunan) */
  monthTarget(year,basis,code,month){ const annual=code?this.target(year,basis,code):this.targetKasir(year,basis);
    if(annual==null) return null; return annual*this.workingDaysInMonth(year,month)/this.workingDaysYear(year); },
  /* target s/d kini (proporsional, berbasis hari kerja berjalan) */
  targetToDate(year,basis,code){ const annual=code?this.target(year,basis,code):this.targetKasir(year,basis);
    if(annual==null) return null; return annual*this.paceFrac(year); },

  /* status dari rasio realisasi terhadap target periode (laju) */
  status(ratio){ if(ratio==null) return {k:'na',t:'Tanpa Target',cls:'st-na'};
    if(ratio>=THR.ok) return {k:'ok',t:'Sesuai Laju',cls:'st-ok'};
    if(ratio>=THR.good) return {k:'good',t:'Sedikit di Bawah',cls:'st-good'};
    if(ratio>=THR.att) return {k:'att',t:'Perlu Perhatian',cls:'st-att'};
    return {k:'bad',t:'Perlu Pembinaan',cls:'st-bad'}; },

  /* =============== TABEL KASIR ===============
     opt.mode: 'ytd' (default) = realisasi s/d kini vs target tahunan (+ pace)
               'month'         = realisasi bulan vs target bulan
  */
  kasirTable(year,basis,opt){
    opt=opt||{mode:'ytd'}; const mode=opt.mode||'ytd';
    const months = mode==='month'? [opt.month] : this.ytdMonths(year);
    const gMonths = mode==='month'? [opt.month] : this.matchedMonths(year); // bulan utk growth YoY yg adil
    const real=this.byKasir(year,months);            // realisasi s/d kini (semua data)
    const realG=this.byKasir(year,gMonths);          // realisasi utk growth (bulan setara)
    const prevReal=this.byKasir(year-1,gMonths);     // tahun lalu, bulan setara
    const totalPkb=Object.values(real).reduce((a,v)=>a+v.pkb,0);
    const wdYear=this.workingDaysYear(year);
    const frac = mode==='month'? this.workingDaysInMonth(year,opt.month)/wdYear : this.paceFrac(year);
    const rows=[];
    for(const code of this.allCodes()){
      const r=real[code]||{pkb:0,unit:0,denda:0}; const rg=realG[code]||{pkb:0,unit:0}; const prev=prevReal[code]||{pkb:0,unit:0};
      const annual=this.target(year,basis,code);
      const periodTarget = annual!=null? annual*frac : null;      // target s/d kini / target bulan
      const capaianAnnual = annual? r.pkb/annual : null;          // vs target tahunan
      const capaianPeriod = periodTarget? r.pkb/periodTarget : null; // laju (vs target s/d kini) / vs target bulan
      const gPkb = prev.pkb>0? (rg.pkb-prev.pkb)/prev.pkb : null;
      const gUnit= prev.unit>0? (rg.unit-prev.unit)/prev.unit : null;
      rows.push({ code, name:this.name(code), color:this.color(code),
        pkb:r.pkb, unit:r.unit, denda:r.denda,
        annual, periodTarget, capaianAnnual, capaianPeriod,
        ratio: capaianPeriod, gap: periodTarget? r.pkb-periodTarget : null,
        contrib: totalPkb>0? r.pkb/totalPkb : 0,
        gPkb, gUnit, prevPkb:prev.pkb, prevUnit:prev.unit,
        status:this.status(capaianPeriod), hasTarget: annual!=null });
    }
    // ranking: berdasarkan capaian thd target tahunan (ytd) / capaian bulan (month)
    const rankKey = mode==='month'? 'capaianPeriod' : 'capaianAnnual';
    const rankable=rows.filter(r=>r[rankKey]!=null).sort((a,b)=>b[rankKey]-a[rankKey]);
    rankable.forEach((r,i)=>r.rank=i+1);
    rows.filter(r=>r[rankKey]==null).forEach(r=>r.rank=null);
    return {rows,totalPkb,frac};
  },

  /* ringkasan UPTD (ytd) — rata-rata capaian dihitung dari target tahunan */
  summary(year,basis){
    const {rows}=this.kasirTable(year,basis,{mode:'ytd'});
    const withT=rows.filter(r=>r.capaianAnnual!=null);
    const avg = withT.length? withT.reduce((a,r)=>a+r.capaianAnnual,0)/withT.length : 0;
    const above=withT.filter(r=>r.capaianAnnual>=avg).length;
    const below=withT.filter(r=>r.capaianAnnual<avg).length;
    return {rows,avg,above,below,nKasir:rows.length,nTarget:withT.length};
  },

  /* forecast akhir tahun (musiman bila tahun lalu lengkap, else linear) */
  forecast(year,basis,code){
    const annual = code? this.target(year,basis,code) : this.targetKasir(year,basis);
    const monthsData=this.completeYtdMonths(year); if(!monthsData.length) return null;
    const mm=code?this.monthly(year,code):this.monthly(year,null);
    const realYTD = monthsData.reduce((s,m)=>s+mm.pkb[m],0);
    const lastM=monthsData[monthsData.length-1];
    const prev=year-1; const prevFull=this.monthsWithData(prev).length===12;
    let method,projected;
    if(prevFull){ const pm=code?this.monthly(prev,code).pkb:this.monthly(prev,null).pkb; const pt=pm.reduce((a,b)=>a+b,0);
      let frac=0; for(const m of monthsData) frac+=pt>0?pm[m]/pt:0; method='seasonal'; projected=frac>0?realYTD/frac:realYTD;
    }else{ let wd=0; for(const m of monthsData) wd+=this.workingDaysInMonth(year,m); const wy=this.workingDaysYear(year);
      method='linear'; projected=wd>0?realYTD*wy/wd:realYTD; }
    const ratio=annual?projected/annual:null;
    return {method,realYTD,projected,annual,ratio,lastMonth:lastM,surplus:annual?projected-annual:null};
  },

  /* insight naratif (ytd, vs target tahunan; pace disebut sebagai angka) */
  insight(year,basis){
    const S=this.summary(year,basis); const rows=S.rows;
    const real=this.sum(year,this.ytdMonths(year)).pkb;
    const tKasir=this.targetKasir(year,basis);              // di luar e-Samsat
    const capaian = tKasir? real/tKasir : null;             // vs target kasir
    const tgtToDate=this.targetToDate(year,basis,null);     // pace (angka)
    const pace = tgtToDate? real/tgtToDate : null;
    const topContrib=[...rows].sort((a,b)=>b.contrib-a.contrib)[0];
    const withG=rows.filter(r=>r.gPkb!=null);
    const topGrow=withG.length?[...withG].sort((a,b)=>b.gPkb-a.gPkb)[0]:null;
    const worstGrow=withG.length?[...withG].sort((a,b)=>a.gPkb-b.gPkb)[0]:null;
    const fc=this.forecast(year,basis,null);
    const L=[];
    if(capaian!=null) L.push(`Realisasi PKB kasir ${this.ytdLabel(year)} sebesar <b>${F.rp(real,true)}</b> atau <b>${F.pct(capaian)}</b> dari target kasir di luar e-Samsat (${F.rp(tKasir,true)}).`);
    if(tgtToDate!=null) L.push(`Pada laju hari kerja berjalan, target yang seharusnya tercapai s/d kini adalah <b>${F.rp(tgtToDate,true)}</b> — realisasi saat ini <b>${pace>=1?'di atas':'di bawah'}</b> laju tersebut (${F.pct(pace)}).`);
    L.push(`Rata-rata capaian kasir terhadap target tahunan <b>${F.pct(S.avg)}</b>; <b>${S.above} kasir</b> di atas rata-rata dan <b>${S.below} kasir</b> di bawah rata-rata.`);
    if(topContrib) L.push(`Kontributor terbesar: <b>${topContrib.name}</b> (${F.pct(topContrib.contrib)} dari total, ${F.rp(topContrib.pkb,true)}).`);
    if(topGrow&&topGrow.gPkb>0) L.push(`Pertumbuhan tertinggi dibanding periode sama tahun lalu: <b>${topGrow.name}</b> (<b>${F.gpct(topGrow.gPkb)}</b>).`);
    if(worstGrow&&worstGrow.gPkb<0) L.push(`Penurunan terbesar: <b>${worstGrow.name}</b> (<b>${F.gpct(worstGrow.gPkb)}</b>) — perlu evaluasi.`);
    if(fc&&fc.ratio!=null) L.push(`Proyeksi akhir tahun (metode ${fc.method==='seasonal'?'pola musiman':'linear'}): <b>${F.pct(fc.ratio)}</b> dari target kasir${fc.surplus>=0?` (surplus ${F.rp(fc.surplus,true)})`:` (defisit ${F.rp(-fc.surplus,true)})`}.`);
    return L;
  },

  /* butuh perhatian khusus (ytd) — hanya kasir yang tertinggal RELATIF thd rata-rata
     UPTD atau menurun YoY, supaya fokus (bukan menandai hampir semua). */
  attention(year,basis){
    const {rows}=this.kasirTable(year,basis,{mode:'ytd'});
    const withP=rows.filter(r=>r.capaianPeriod!=null);
    const avgPace= withP.length? withP.reduce((a,r)=>a+r.capaianPeriod,0)/withP.length : 1;
    const items=[];
    rows.forEach(r=>{
      if(r.capaianPeriod==null) return;
      const rel = avgPace>0? r.capaianPeriod/avgPace : 1;   // 1 = setara rata-rata UPTD
      const issues=[]; let sev=null;
      // KRITIS: jauh tertinggal dari rekan-rekannya, atau penerimaan anjlok
      if(rel<0.62){ issues.push(`jauh tertinggal — capaian ${F.pct(r.capaianAnnual)} dari target tahunan, di bawah rata-rata UPTD`); sev='bad'; }
      if(r.gPkb!=null && r.gPkb<=-0.15){ issues.push(`penerimaan turun tajam ${F.gpct(r.gPkb)} dibanding tahun lalu`); sev='bad'; }
      // PERHATIAN: bukti gabungan (tertinggal DAN menurun)
      if(!sev && rel<0.80 && r.gPkb!=null && r.gPkb<=-0.07){ issues.push(`di bawah laju UPTD (${F.pct(r.capaianAnnual)}) dan turun ${F.gpct(r.gPkb)} YoY`); sev='att'; }
      if(!sev && r.gUnit!=null && r.gUnit<=-0.20){ issues.push(`jumlah unit turun ${F.gpct(r.gUnit)} — potensi pergeseran pelayanan`); sev='att'; }
      if(sev) items.push({ code:r.code, name:r.name, color:r.color, sev,
        capaianAnnual:r.capaianAnnual, gap:r.gap, issues });
    });
    items.sort((a,b)=>{ if(a.sev!==b.sev) return a.sev==='bad'?-1:1; return (a.capaianAnnual||0)-(b.capaianAnnual||0); });
    return { items, nKasir:rows.length, nAttention:items.length, nBad:items.filter(i=>i.sev==='bad').length, avgPace };
  },

  /* =============== KATEGORI LAYANAN (analisis berbasis growth unit) =============== */
  serviceCat(code){ return SERVICE_CAT[code]||'tahunan'; },
  categoryAnalysis(year,basis){
    const gM=this.matchedMonths(year); const prevY=year-1;
    const cur=this.byKasir(year,gM), prev=this.byKasir(prevY,gM);
    const acc={}; CAT_ORDER.forEach(c=>acc[c]={cat:c,label:CAT_INFO[c].label,desc:CAT_INFO[c].desc,clr:CAT_INFO[c].clr,
      codes:[],nKasir:0,unitCur:0,unitPrev:0,pkbCur:0,pkbPrev:0});
    for(const code of this.allCodes()){ const c=this.serviceCat(code); const a=acc[c];
      const rc=cur[code]||{pkb:0,unit:0}, rp=prev[code]||{pkb:0,unit:0};
      a.codes.push(code); a.nKasir++; a.unitCur+=rc.unit; a.unitPrev+=rp.unit; a.pkbCur+=rc.pkb; a.pkbPrev+=rp.pkb;
    }
    const out=CAT_ORDER.map(c=>{ const a=acc[c];
      a.unitG = a.unitPrev>0? (a.unitCur-a.unitPrev)/a.unitPrev : null;
      a.pkbG = a.pkbPrev>0? (a.pkbCur-a.pkbPrev)/a.pkbPrev : null;
      return a; }).filter(a=>a.nKasir>0);
    return out;
  },
  categoryInsight(year,basis){
    const cats=this.categoryAnalysis(year,basis);
    const withU=cats.filter(c=>c.unitG!=null);
    const totUcur=cats.reduce((a,c)=>a+c.unitCur,0), totUprev=cats.reduce((a,c)=>a+c.unitPrev,0);
    const gAll= totUprev>0? (totUcur-totUprev)/totUprev : null;
    const best=[...withU].sort((a,b)=>b.unitG-a.unitG)[0];
    const worst=[...withU].sort((a,b)=>a.unitG-b.unitG)[0];
    const mobile=cats.find(c=>c.cat==='mobile'), pp=cats.find(c=>c.cat==='pp');
    const prevY=year-1; const L=[];
    L.push(`Karena ada penyesuaian (penurunan) tarif tahun ini, pertumbuhan rupiah (PKB) kurang mewakili kinerja. Analisis di bawah menekankan <b>pertumbuhan jumlah unit kendaraan</b> yang dilayani.`);
    if(gAll!=null) L.push(`Secara keseluruhan, unit terlayani ${gAll>=0?'naik':'turun'} <b>${F.gpct(gAll)}</b> dibanding ${prevY} periode sama (${F.int(totUcur)} vs ${F.int(totUprev)} unit).`);
    if(best) L.push(`Kategori dengan pertumbuhan unit tertinggi: <b>${best.label}</b> (<b>${F.gpct(best.unitG)}</b>, ${F.int(best.unitCur)} unit).`);
    if(worst&&worst!==best) L.push(`Terendah: <b>${worst.label}</b> (<b>${F.gpct(worst.unitG)}</b>) — perlu perhatian pada kanal ini.`);
    if(mobile&&mobile.unitG!=null){ const rel = gAll!=null && mobile.unitG>gAll+0.03?'paling bertahan':(gAll!=null && mobile.unitG<gAll-0.03?'lebih rendah dari rata-rata':'setara rata-rata');
      L.push(`Layanan <b>mobile & luar jam kerja</b> (bus & Samsat Expo) mencatat pertumbuhan unit <b>${F.gpct(mobile.unitG)}</b> — ${rel} di antara kanal, menandakan pemanfaatan layanan fleksibel di luar jam kerja relatif ${mobile.unitG>=gAll?'kuat':'lemah'}.`); }
    if(pp&&pp.unitG!=null) L.push(`<b>Payment Point</b> (hari kerja) tumbuh <b>${F.gpct(pp.unitG)}</b> dalam unit.`);
    return L;
  }
};
