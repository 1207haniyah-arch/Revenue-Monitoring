/* =========================================================================
   PAGES lanjutan (YTD & target tahunan)
   ========================================================================= */
Object.assign(Pages,{

/* ---------------- PERBANDINGAN TAHUN (YTD) ---------------- */
compare(v){
  const {year,basis}=UI.st; const prevY=year-1; const ytd=Model.matchedMonths(year);
  const cur=Model.byKasir(year,ytd), prev=Model.byKasir(prevY,ytd);
  const rows=Model.allCodes().map(code=>{ const c=cur[code]||{pkb:0,unit:0}, p=prev[code]||{pkb:0,unit:0};
    return {code,name:Model.name(code),color:Model.color(code),
      pkbCur:c.pkb,pkbPrev:p.pkb,pkbG:p.pkb>0?(c.pkb-p.pkb)/p.pkb:null,
      unitCur:c.unit,unitPrev:p.unit,unitG:p.unit>0?(c.unit-p.unit)/p.unit:null};
  }).sort((a,b)=>b.pkbCur-a.pkbCur);
  const totCur=Model.sum(year,ytd),totPrev=Model.sum(prevY,ytd);
  const gPkb=totPrev.pkb>0?(totCur.pkb-totPrev.pkb)/totPrev.pkb:null;
  const gUnit=totPrev.unit>0?(totCur.unit-totPrev.unit)/totPrev.unit:null;
  const lbl=Model.matchedLabel(year);

  let h=`<div class="page">`;
  h+=secHead(`Perbandingan ${prevY} vs ${year}`,`Periode setara ${lbl} (bulan yang sama & lengkap di kedua tahun) · perubahan PKB & unit per kasir`);
  h+=`<div class="kpis" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">`;
  h+=kpi({ic:ICON.money,bg:'var(--brand)',lbl:`PKB ${prevY} (${lbl})`,val:F.rp(totPrev.pkb,true)});
  h+=kpi({ic:ICON.money,bg:'var(--teal)',lbl:`PKB ${year} (${lbl})`,val:F.rp(totCur.pkb,true),sub:`<span class="pill ${gPkb>=0?'up':'down'}">${gPkb>=0?'▲':'▼'} ${F.gpct(gPkb)}</span>`});
  h+=kpi({ic:ICON.car,bg:'var(--violet)',lbl:`Unit ${prevY}`,val:F.int(totPrev.unit)});
  h+=kpi({ic:ICON.car,bg:'var(--cyan)',lbl:`Unit ${year}`,val:F.int(totCur.unit),sub:`<span class="pill ${gUnit>=0?'up':'down'}">${gUnit>=0?'▲':'▼'} ${F.gpct(gUnit)}</span>`});
  h+=`</div>`;
  h+=`<div class="two-col" style="margin-top:18px">`;
  h+=chartCard('c_cmpPkb',`PKB per Kasir — ${prevY} vs ${year}`,'',Math.max(340,rows.length*26));
  h+=chartCard('c_cmpUnit',`Unit per Kasir — ${prevY} vs ${year}`,'',Math.max(340,rows.length*26));
  h+=`</div>`;

  const ind=g=>g==null?'<span class="g-flat">▬ –</span>':g>0.001?`<span class="g-up">▲ ${F.gpct(g)}</span>`:g<-0.001?`<span class="g-down">▼ ${F.gpct(g)}</span>`:'<span class="g-flat">▬ 0%</span>';
  const cols=[
    {t:'Kasir',val:r=>r.name,cell:kasirCell},
    {t:`PKB ${prevY}`,num:true,val:r=>r.pkbPrev,cell:r=>F.rp(r.pkbPrev,true)},
    {t:`PKB ${year}`,num:true,val:r=>r.pkbCur,cell:r=>'<b>'+F.rp(r.pkbCur,true)+'</b>'},
    {t:'Growth PKB',num:true,val:r=>r.pkbG==null?-999:r.pkbG,cell:r=>ind(r.pkbG)},
    {t:`Unit ${prevY}`,num:true,val:r=>r.unitPrev,cell:r=>F.int(r.unitPrev)},
    {t:`Unit ${year}`,num:true,val:r=>r.unitCur,cell:r=>'<b>'+F.int(r.unitCur)+'</b>'},
    {t:'Growth Unit',num:true,val:r=>r.unitG==null?-999:r.unitG,cell:r=>ind(r.unitG)}
  ];
  h+=secHead('Rincian per Kasir',`PKB & unit ${prevY} vs ${year} dalam satu tabel`,true);
  h+=Table.render('tblCmp',cols,rows,{searchKey:r=>r.name+' '+r.code});
  h+=`</div>`; v.innerHTML=h;

  const labels=rows.map(r=>r.name);
  Charts.make('c_cmpPkb',{type:'bar',data:{labels,datasets:[
    {label:''+prevY,data:rows.map(r=>r.pkbPrev),backgroundColor:'#c5cae9',borderRadius:4,maxBarThickness:11},
    {label:''+year,data:rows.map(r=>r.pkbCur),backgroundColor:'#3b5bdb',borderRadius:4,maxBarThickness:11}
  ]},options:{indexAxis:'y',plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.rp(c.parsed.x,true)}}},scales:{x:moneyAxis(),y:{grid:{display:false},ticks:{font:{size:10.5}}}}}});
  Charts.make('c_cmpUnit',{type:'bar',data:{labels,datasets:[
    {label:''+prevY,data:rows.map(r=>r.unitPrev),backgroundColor:'#b2dfd0',borderRadius:4,maxBarThickness:11},
    {label:''+year,data:rows.map(r=>r.unitCur),backgroundColor:'#0ca678',borderRadius:4,maxBarThickness:11}
  ]},options:{indexAxis:'y',plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.int(c.parsed.x)+' unit'}}},scales:{x:{grid:{color:gridClr,drawBorder:false},ticks:{callback:v=>F.int(v)}},y:{grid:{display:false},ticks:{font:{size:10.5}}}}}});
},

/* ---------------- MONITORING HARIAN ---------------- */
daily(v){
  const {year,basis}=UI.st;
  let month=UI.st.dMonth;
  if(!month){ const wd=[]; for(let m=1;m<=12;m++) if(Model.hasDaily(year,m)) wd.push(m);
    month=wd.length?wd[wd.length-1]:Model.lastMonth(year)||new Date().getMonth()+1; UI.st.dMonth=month; }
  const hasDaily=Model.hasDaily(year,month);
  const headline=Model.headline(year,basis);
  const wdMonth=Model.workingDaysInMonth(year,month);
  const targetMonth=headline*wdMonth/Model.workingDaysYear(year);

  let h=`<div class="page">`;
  let mopts=''; for(let m=1;m<=12;m++){ const dd=Model.hasDaily(year,m)?' •':''; mopts+=`<option value="${m}" ${m==month?'selected':''}>${MONTHS[m]}${dd}</option>`; }
  h+=`<div class="sec-head"><h2>Monitoring Harian</h2><span class="hint">Realisasi per hari vs target harian (bagian dari target tahunan)</span>
    <div style="margin-left:auto" class="fld"><select onchange="UI.st.dMonth=+this.value;UI.render()">${mopts}</select></div></div>`;

  if(!hasDaily){
    const md=Model.monthly(year,null); const realMonth=md.pkb[month],unitMonth=md.unit[month];
    const prevMonthReal=Model.monthly(year-1,null).pkb[month];
    h+=`<div class="note" style="margin-bottom:18px">${svg(ICON.clock)} Bulan <b>${MONTHS[month]} ${year}</b> belum memiliki data <b>harian</b> — yang tersedia baru total bulanan. Grafik & pembanding harian aktif otomatis setelah data harian diimpor (mulai Juli 2026).</div>`;
    h+=`<div class="mini-kpis">
      <div class="mini-kpi"><div class="l">Realisasi Bulan Ini</div><div class="v">${F.rp(realMonth,true)}</div></div>
      <div class="mini-kpi"><div class="l">Target Bulan Ini</div><div class="v">${F.rp(targetMonth,true)}</div></div>
      <div class="mini-kpi"><div class="l">Capaian Bulan</div><div class="v">${F.pct(targetMonth?realMonth/targetMonth:null)}</div></div>
      <div class="mini-kpi"><div class="l">Unit Bulan Ini</div><div class="v">${F.int(unitMonth)}</div></div>
      <div class="mini-kpi"><div class="l">vs Bulan Sama ${year-1}</div><div class="v">${prevMonthReal>0?F.gpct((realMonth-prevMonthReal)/prevMonthReal):'–'}</div></div></div>`;
    h+=chartCard('c_monthCtx',`Realisasi PKB Bulanan ${year}`,'konteks bulan berjalan');
    h+=`</div>`; v.innerHTML=h;
    const cur=Model.monthly(year,null);
    Charts.make('c_monthCtx',{type:'bar',data:{labels:MON3.slice(1),datasets:[{label:'Realisasi',data:cur.pkb.slice(1),backgroundColor:cur.pkb.slice(1).map((_,i)=>i+1===month?'#3b5bdb':'#c5cae9'),borderRadius:5,maxBarThickness:26}]},
      options:{plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>F.rp(c.parsed.y,true)}}},scales:{y:moneyAxis(),x:{grid:{display:false}}}}});
    return;
  }

  const dw=Model.daysWithData(year,month); const today=dw[dw.length-1]; const d=Model.daily(year,month,null);
  let cumPkb=0,cumUnit=0; for(let i=1;i<=today;i++){cumPkb+=d.pkb[i];cumUnit+=d.unit[i];}
  const wdToDate=Model.workingDaysToDate(year,month,today);
  const targetMonthToDate=targetMonth*wdToDate/wdMonth;
  const capai=targetMonthToDate?cumPkb/targetMonthToDate:null; const gap=cumPkb-targetMonthToDate;
  const yesterday=today>1?d.pkb[today-1]:null; const todayVal=d.pkb[today]; const weekAgo=today>7?d.pkb[today-7]:null;
  const prevMonthTotal=Model.monthly(year-1,null).pkb[month];
  const prevAvgDay=prevMonthTotal>0?prevMonthTotal/Model.workingDaysInMonth(year-1,month):null;
  const st=Model.status(capai); const barClr=st.k==='ok'?'var(--ok)':st.k==='good'?'var(--warn)':st.k==='att'?'var(--att)':'var(--bad)';

  h+=`<div class="kpis" style="grid-template-columns:repeat(auto-fill,minmax(205px,1fr))">`;
  h+=kpi({ic:ICON.target,bg:'var(--brand)',lbl:`Target s/d ${today} ${MON3[month]}`,val:F.rp(targetMonthToDate,true),sub:`<span class="pill flat">${wdToDate} hari kerja</span>`});
  h+=kpi({ic:ICON.money,bg:'var(--teal)',lbl:`Realisasi s/d ${today} ${MON3[month]}`,val:F.rp(cumPkb,true)});
  h+=kpi({ic:ICON.pct,bg:barClr,lbl:'Capaian s/d Hari Ini',val:F.pct(capai),bar:capai*100,barClr});
  h+=kpi({ic:ICON.scale,bg:gap>=0?'var(--ok)':'var(--bad)',lbl:'Selisih vs Target s/d Kini',val:(gap>=0?'+':'−')+F.rp(Math.abs(gap),true).replace('Rp ',''),sub:`<span class="pill ${gap>=0?'up':'down'}">${gap>=0?'surplus':'defisit'}</span>`});
  h+=kpi({ic:ICON.car,bg:'var(--violet)',lbl:`Unit s/d ${today} ${MON3[month]}`,val:F.int(cumUnit)});
  h+=`</div>`;
  h+=`<div class="mini-kpis" style="margin-top:16px">
    <div class="mini-kpi"><div class="l">Hari Ini (${today} ${MON3[month]})</div><div class="v">${F.rp(todayVal,true)}</div></div>
    <div class="mini-kpi"><div class="l">vs Hari Sebelumnya</div><div class="v">${yesterday!=null?`<span class="${todayVal>=yesterday?'g-up':'g-down'}">${F.gpct(yesterday>0?(todayVal-yesterday)/yesterday:null)}</span>`:'–'}</div></div>
    <div class="mini-kpi"><div class="l">vs Minggu Sebelumnya</div><div class="v">${weekAgo!=null?`<span class="${todayVal>=weekAgo?'g-up':'g-down'}">${F.gpct(weekAgo>0?(todayVal-weekAgo)/weekAgo:null)}</span>`:'–'}</div></div>
    <div class="mini-kpi"><div class="l">Rata²/hari vs ${MON3[month]} ${year-1}</div><div class="v">${prevAvgDay!=null?`<span class="${(cumPkb/wdToDate)>=prevAvgDay?'g-up':'g-down'}">${F.gpct((cumPkb/wdToDate-prevAvgDay)/prevAvgDay)}</span>`:'–'}</div></div></div>`;
  h+=chartCard('c_daily',`Realisasi Harian — ${MONTHS[month]} ${year}`,'batang harian + garis kumulatif vs target',360);

  // ---- Rincian harian per kasir (matriks kasir × tanggal) ----
  const dk=Model.dailyByKasir(year,month);
  if(dk.codes.length){
    const stickyH='position:sticky;left:0;z-index:2;background:var(--card);text-align:left;padding:8px 10px;min-width:180px;box-shadow:1px 0 0 var(--line)';
    const stickyC='position:sticky;left:0;z-index:1;background:var(--card);text-align:left;padding:5px 10px;min-width:180px;box-shadow:1px 0 0 var(--line)';
    h+=`<div class="sec-head" style="margin-top:22px"><h2>Rincian Harian per Kasir</h2><span class="hint">${MONTHS[month]} ${year} · nilai PKB dalam <b>juta Rupiah</b> · kolom = tanggal · "·" = tidak ada setoran</span></div>`;
    h+=`<div style="overflow:auto;border:1px solid var(--line);border-radius:12px;max-height:560px">`;
    h+=`<table style="border-collapse:collapse;font-size:12px;white-space:nowrap;min-width:100%">`;
    h+=`<thead><tr><th style="${stickyH};top:0;z-index:3">Kasir</th>`;
    dk.days.forEach(d=>h+=`<th style="text-align:right;padding:8px 8px;position:sticky;top:0;background:var(--card);z-index:1">${d}</th>`);
    h+=`<th style="text-align:right;padding:8px 10px;position:sticky;top:0;background:var(--card);z-index:1;font-weight:800">Total</th></tr></thead><tbody>`;
    const jt=v=>v?(v/1e6).toFixed(1).replace('.',','):'<span style="color:var(--faint)">·</span>';
    dk.codes.forEach(c=>{ h+=`<tr><td style="${stickyC};border-top:1px solid var(--line)"><b>${c}</b> — ${Model.name(c)}</td>`;
      dk.days.forEach(d=>{ const vv=(dk.mat[c]&&dk.mat[c][d])||0; h+=`<td style="text-align:right;padding:5px 8px;border-top:1px solid var(--line)">${jt(vv)}</td>`; });
      h+=`<td style="text-align:right;padding:5px 10px;border-top:1px solid var(--line);font-weight:700">${F.rp(dk.totals[c],true).replace('Rp ','')}</td></tr>`; });
    // baris total
    let gTot=0; h+=`<tr style="font-weight:800"><td style="${stickyC};border-top:2px solid var(--line)">TOTAL HARIAN</td>`;
    dk.days.forEach(d=>{ let s=0; dk.codes.forEach(c=>s+=(dk.mat[c]&&dk.mat[c][d])||0); gTot+=s; h+=`<td style="text-align:right;padding:6px 8px;border-top:2px solid var(--line)">${jt(s)}</td>`; });
    h+=`<td style="text-align:right;padding:6px 10px;border-top:2px solid var(--line)">${F.rp(gTot,true).replace('Rp ','')}</td></tr>`;
    h+=`</tbody></table></div>`;
    h+=`<div class="note" style="margin-top:10px">Angka sel = PKB pokok harian per kasir (juta Rp). Kolom <b>Total</b> = akumulasi bulan berjalan per kasir. Ganti bulan lewat pemilih di kanan atas.</div>`;
  }

  h+=`</div>`; v.innerHTML=h;

  const labels=[]; const bar=[],cum=[],tgtLine=[]; let run=0,wdRun=0;
  for(let i=1;i<=d.dim;i++){ labels.push(i);
    const dt=new Date(year,month-1,i); const isWork=dt.getDay()!==0 && !(Model.holidaySet(year).has(`${year}-${String(month).padStart(2,'0')}-${String(i).padStart(2,'0')}`));
    bar.push(i<=today?d.pkb[i]:null); if(i<=today){run+=d.pkb[i]; cum.push(run);}else cum.push(null);
    if(isWork) wdRun++; tgtLine.push(targetMonth*wdRun/wdMonth); }
  Charts.make('c_daily',{data:{labels,datasets:[
    {type:'bar',label:'Realisasi harian',data:bar,backgroundColor:'#5c7cfa',borderRadius:4,maxBarThickness:16,yAxisID:'y',order:3},
    {type:'line',label:'Kumulatif',data:cum,borderColor:'#0ca678',borderWidth:2.5,pointRadius:0,tension:.25,yAxisID:'y1',order:1},
    {type:'line',label:'Target kumulatif',data:tgtLine,borderColor:'#e03131',borderDash:[5,4],borderWidth:2,pointRadius:0,yAxisID:'y1',order:2}
  ]},options:{interaction:{mode:'index',intersect:false},plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.rp(c.parsed.y,true)}}},
    scales:{y:{position:'left',grid:{color:gridClr,drawBorder:false},ticks:{callback:v=>F.rp(v,true).replace('Rp ','')},title:{display:true,text:'Harian'}},
      y1:{position:'right',grid:{display:false},ticks:{callback:v=>F.rp(v,true).replace('Rp ','')},title:{display:true,text:'Kumulatif'}},x:{grid:{display:false}}}}});
},

/* ---------------- ANALISIS KASIR (YTD, vs target tahunan) ---------------- */
analysis(v){
  const {year,basis}=UI.st;
  const {rows}=Model.kasirTable(year,basis,{mode:'ytd'});
  const withT=rows.filter(r=>r.capaianAnnual!=null);
  const withG=rows.filter(r=>r.gPkb!=null); const withGU=rows.filter(r=>r.gUnit!=null);
  const top5=[...withT].sort((a,b)=>b.capaianAnnual-a.capaianAnnual).slice(0,5);
  const bot5=[...withT].sort((a,b)=>a.capaianAnnual-b.capaianAnnual).slice(0,5);
  const grow=[...withG].sort((a,b)=>b.gPkb-a.gPkb).slice(0,5);
  const drop=[...withG].sort((a,b)=>a.gPkb-b.gPkb).slice(0,5);
  const growU=[...withGU].sort((a,b)=>b.gUnit-a.gUnit).slice(0,5);
  const dropU=[...withGU].sort((a,b)=>a.gUnit-b.gUnit).slice(0,5);
  const contrib=[...rows].sort((a,b)=>b.contrib-a.contrib).slice(0,5);
  function panel(title,sub,ic,bg,items,fmt){
    let h=`<div class="rank-card"><div class="rh"><div class="ric" style="background:${bg}">${svg(ic)}</div><div><b>${title}</b><small>${sub}</small></div></div>`;
    items.forEach((r,i)=>{ h+=`<div class="rank-row"><span class="n">${i+1}</span><span class="kasir-dot" style="background:${r.color}"></span><span class="nm">${r.name}</span><span class="vl">${fmt(r)}</span></div>`; });
    if(!items.length) h+=`<div class="rank-row" style="color:var(--muted)">Belum ada data.</div>`;
    return h+`</div>`;
  }
  let h=`<div class="page">`;
  h+=secHead('Analisis Kasir Otomatis',`${UI.ytdLabel()} · capaian dihitung thd target tahunan ${BASIS[basis]}`);
  h+=`<div class="three-col">`;
  h+=panel('Top 5 Capaian','Tertinggi thd target tahunan',ICON.trophy,'var(--ok)',top5,r=>`<span class="g-up">${F.pct(r.capaianAnnual)}</span>`);
  h+=panel('Bottom 5 Capaian','Terendah thd target tahunan',ICON.alert,'var(--bad)',bot5,r=>`<span class="g-down">${F.pct(r.capaianAnnual)}</span>`);
  h+=panel('Kontributor Terbesar','Kontribusi penerimaan',ICON.crown,'var(--violet)',contrib,r=>F.pct(r.contrib));
  h+=`</div>`;
  h+=`<div class="three-col" style="margin-top:16px">`;
  h+=panel('Pertumbuhan Unit Terbaik',`vs ${year-1} (YTD)`,ICON.up,'var(--teal)',growU,r=>`<span class="${r.gUnit>=0?'g-up':'g-down'}">${F.gpct(r.gUnit)}</span>`);
  h+=panel('Penurunan Unit Terbesar',`vs ${year-1} (YTD)`,ICON.down,'var(--rose)',dropU,r=>`<span class="${r.gUnit>=0?'g-up':'g-down'}">${F.gpct(r.gUnit)}</span>`);
  h+=panel('Penurunan PKB Terbesar',`vs ${year-1} · terpengaruh tarif`,ICON.down,'var(--amber)',drop,r=>`<span class="${r.gPkb>=0?'g-up':'g-down'}">${F.gpct(r.gPkb)}</span>`);
  h+=`</div>`;

  // ===== Analisis per Kategori Layanan (berbasis growth UNIT) =====
  const cats=Model.categoryAnalysis(year,basis);
  h+=secHead('Analisis per Kategori Layanan',`berdasarkan pertumbuhan jumlah unit (${year} vs ${year-1}, YTD)`,true);
  h+=`<div class="insight" style="border-left-color:var(--brand);margin-bottom:16px"><h3>${svg(ICON.bulb)} Interpretasi</h3>${Model.categoryInsight(year,basis).map(l=>`<p>${l}</p>`).join('')}</div>`;
  h+=`<div class="two-col">`;
  h+=chartCard('c_catUnit','Pertumbuhan Unit per Kategori',`${year} vs ${year-1}`,Math.max(300,cats.length*46));
  // tabel kategori
  const cols=[
    {t:'Kategori',val:r=>r.label,cell:r=>`<div class="kasir-cell"><span class="kasir-dot" style="background:${r.clr}"></span><div><b>${r.label}</b> <span class="code">${r.nKasir} layanan</span></div></div>`},
    {t:`Unit ${year-1}`,num:true,val:r=>r.unitPrev,cell:r=>F.int(r.unitPrev)},
    {t:`Unit ${year}`,num:true,val:r=>r.unitCur,cell:r=>'<b>'+F.int(r.unitCur)+'</b>'},
    {t:'Growth Unit',num:true,val:r=>r.unitG==null?-999:r.unitG,cell:r=>r.unitG==null?'–':`<span class="minibar"><span style="width:${Math.min(100,Math.max(0,(r.unitG+0.5)*100))}%;background:${r.unitG>=0?'var(--ok)':'var(--bad)'}"></span></span><b class="${r.unitG>=0?'g-up':'g-down'}">${F.gpct(r.unitG)}</b>`},
    {t:'Growth PKB',num:true,val:r=>r.pkbG==null?-999:r.pkbG,cell:r=>r.pkbG==null?'–':`<span style="color:var(--faint)" title="terpengaruh penurunan tarif">${F.gpct(r.pkbG)}</span>`}
  ];
  const catRows=cats.map((c,i)=>Object.assign({code:'cat'+i},c));
  h+=`<div>`+Table.render('tblCat',cols,catRows.sort((a,b)=>(b.unitG==null?-9:b.unitG)-(a.unitG==null?-9:a.unitG)),{search:false})+`</div>`;
  h+=`</div>`;

  // keterangan kategori
  h+=`<div class="card pad" style="margin-top:16px"><div style="font-size:12px;font-weight:750;margin-bottom:10px">Keterangan kategori</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px">`;
  cats.forEach(c=>{ h+=`<div style="display:flex;gap:9px;align-items:flex-start"><span class="kasir-dot" style="background:${c.clr};margin-top:5px"></span>
    <div style="font-size:12px"><b>${c.label}</b><div style="color:var(--muted);line-height:1.5">${c.desc}</div></div></div>`; });
  h+=`</div></div>`;

  h+=`</div>`; v.innerHTML=h;

  Charts.make('c_catUnit',{type:'bar',data:{labels:cats.map(c=>c.label),datasets:[{label:'Growth unit',
    data:cats.map(c=>c.unitG!=null?+(c.unitG*100).toFixed(1):0),
    backgroundColor:cats.map(c=>c.unitG>=0?'#2f9e44':'#e03131'),borderRadius:5,maxBarThickness:22}]},
    options:{indexAxis:'y',plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>'Growth unit: '+F.gpct(c.parsed.x/100)}}},
      scales:{x:{grid:{color:gridClr,drawBorder:false},ticks:{callback:v=>v+'%'}},y:{grid:{display:false},ticks:{font:{size:11}}}}}});
},

/* ---------------- EARLY WARNING (ramah, hanya yang penting) ---------------- */
warning(v){
  const {year,basis}=UI.st; const A=Model.attention(year,basis);
  const sehat=A.nKasir-A.nAttention; const pctSehat=A.nKasir?sehat/A.nKasir:1;
  let h=`<div class="page">`;
  h+=secHead('Perhatian Khusus',`${UI.ytdLabel()} · hanya kasir yang benar-benar perlu ditindaklanjuti`);
  // ringkasan sehat
  h+=`<div class="insight" style="border-left-color:${A.nBad?'var(--bad)':A.nAttention?'var(--att)':'var(--ok)'};margin-bottom:18px">
    <h3>${svg(A.nAttention?ICON.alert:ICON.check)} ${A.nAttention?`${A.nAttention} dari ${A.nKasir} kasir perlu perhatian`:'Semua kasir dalam kondisi baik'}</h3>
    <p style="padding-left:0">${A.nAttention?`Sebanyak <b>${sehat} kasir</b> berada dalam laju sehat. Fokuskan pendampingan pada <b>${A.nAttention} kasir</b> berikut${A.nBad?`, terutama <b>${A.nBad}</b> yang berstatus kritis`:''}.`:`Seluruh <b>${A.nKasir} kasir</b> berada pada atau di atas laju yang diharapkan. Tidak ada tindakan mendesak.`}</p>
    <div class="pbar" style="margin-left:0"><span style="width:${pctSehat*100}%;background:var(--ok)"></span></div></div>`;

  if(A.nAttention){
    h+=`<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))">`;
    A.items.forEach(it=>{
      const sevClr=it.sev==='bad'?'var(--bad)':'var(--att)';
      const sevBg=it.sev==='bad'?'var(--bad-bg)':'var(--att-bg)';
      h+=`<div class="card" style="border-left:4px solid ${sevClr};cursor:pointer" onclick="UI.openDetail('${it.code}')">
        <div style="padding:15px 17px">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
            <span class="kasir-dot" style="width:11px;height:11px;background:${it.color}"></span>
            <b style="font-size:14px;font-weight:750;flex:1">${it.name}</b>
            <span class="stat ${it.sev==='bad'?'st-bad':'st-att'}"><span class="d"></span>${it.sev==='bad'?'Kritis':'Perhatian'}</span>
          </div>
          <div style="display:flex;gap:16px;margin-bottom:10px">
            <div><div style="font-size:10.5px;color:var(--muted);font-weight:650">Capaian tahunan</div><div style="font-size:17px;font-weight:800;color:${sevClr}">${F.pct(it.capaianAnnual)}</div></div>
            <div><div style="font-size:10.5px;color:var(--muted);font-weight:650">Selisih vs s/d kini</div><div style="font-size:17px;font-weight:800">${it.gap!=null?(it.gap>=0?'+':'−')+F.rp(Math.abs(it.gap),true).replace('Rp ',''):'–'}</div></div>
          </div>
          <ul style="list-style:none;font-size:12.5px;color:var(--ink-2);line-height:1.7">
            ${it.issues.map(x=>`<li style="padding-left:16px;position:relative"><span style="position:absolute;left:0;color:${sevClr}">•</span>${x.charAt(0).toUpperCase()+x.slice(1)}</li>`).join('')}
          </ul>
        </div></div>`;
    });
    h+=`</div>`;
  }
  h+=`</div>`; v.innerHTML=h;
},

/* ---------------- CAPAIAN e-SAMSAT ---------------- */
esamsat(v){
  const {year,basis}=UI.st; const prevY=year-1;
  const tEsamsat=Model.esamsatTarget(year,basis);
  const has=Model.hasEsamsat(), hasD=Model.hasEsDaily();
  let h=`<div class="page">`;
  h+=secHead('Capaian e-Samsat',`Kanal pembayaran daring · ${year} vs ${prevY} · dalam rupiah & unit`);

  if(!has){
    h+=`<div class="kpis" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">`;
    h+=kpi({ic:ICON.target,bg:'var(--amber)',lbl:`Target e-Samsat ${year}`,val:F.rp(tEsamsat,true),sub:`<span class="pill flat">porsi dari target UPTD</span>`});
    h+=kpi({ic:ICON.money,bg:'var(--muted)',lbl:'Realisasi e-Samsat',val:'–',sub:`<span class="pill flat">belum ada data</span>`});
    h+=`</div>`;
    h+=`<div class="empty" style="margin-top:20px">${svg(ICON.wifi)}<b>Data realisasi e-Samsat belum tersedia</b>
      <span>Data harian R2/R4 dibaca otomatis dari Google Drive. Rincian channel dapat diimpor manual.</span>
      <div style="margin-top:18px"><button class="btn btn-primary" onclick="Data.openImport('esamsat')">${svg(ICON.imp)} Impor Data e-Samsat</button></div></div>`;
    h+=`</div>`; v.innerHTML=h; return;
  }

  const ytd=Model.esamsatMonths(year);
  const cur=Model.esamsatSum(year,ytd);
  const prev=Model.esamsatSum(prevY,ytd);
  const capaian=tEsamsat?cur.pkb/tEsamsat:null;
  const gPkb=prev.pkb>0?(cur.pkb-prev.pkb)/prev.pkb:null;
  const gUnit=prev.unit>0?(cur.unit-prev.unit)/prev.unit:null;
  const hasUnit=(cur.unit||prev.unit)>0;
  const lbl=Model.esamsatLabel(year);
  const view=UI.st.esView||(hasD?'harian':'channel');

  h+=`<div class="kpis" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">`;
  h+=kpi({ic:ICON.target,bg:'var(--amber)',lbl:`Target e-Samsat ${year}`,val:F.rp(tEsamsat,true)});
  h+=kpi({ic:ICON.money,bg:'var(--teal)',lbl:`Realisasi PKB (${lbl})`,val:F.rp(cur.pkb,true),sub:gPkb==null?`<span class="pill flat">belum ada data ${prevY}</span>`:`<span class="pill ${gPkb>=0?'up':'down'}">${(gPkb>=0?'▲':'▼')+' '+F.gpct(gPkb)} vs ${prevY}</span>`});
  h+=kpi({ic:ICON.pct,bg:'var(--indigo)',lbl:'Capaian thd Target',val:F.pct(capaian),bar:capaian*100,barClr:'var(--indigo)'});
  if(hasUnit) h+=kpi({ic:ICON.car,bg:'var(--violet)',lbl:`Unit (${lbl})`,val:F.int(cur.unit),
    sub:cur.r2||cur.r4?`<span class="pill flat">R2 ${F.int(cur.r2)} · R4 ${F.int(cur.r4)}</span>`:(gUnit==null?`<span class="pill flat">belum ada data ${prevY}</span>`:`<span class="pill ${gUnit>=0?'up':'down'}">${(gUnit>=0?'▲':'▼')+' '+F.gpct(gUnit)} vs ${prevY}</span>`)});
  h+=`</div>`;

  // pilihan tampilan
  let ctl=`<div class="card pad" style="margin:16px 0;display:flex;gap:18px;flex-wrap:wrap;align-items:flex-end">
    <div class="fld"><label>Tampilan</label><div class="seg">
      <button class="${view==='harian'?'on':''}" onclick="UI.setEsView('harian')">Tren Harian (R2 / R4)</button>
      <button class="${view==='channel'?'on':''}" onclick="UI.setEsView('channel')">Realisasi Channel</button></div></div>`;
  if(view==='harian'&&hasD){
    const sel=Pages._esSel(year), dm=Model.esDailyMonths(year);
    ctl+=`<div class="fld"><label>Periode</label><select onchange="UI.setEsMonth(this.value)">
        <option value="0" ${!sel.m?'selected':''}>Seluruh tahun ${year}</option>${dm.map(m=>`<option value="${m}" ${m==sel.m?'selected':''}>${MONTHS[m]} ${year}</option>`).join('')}</select></div>
      <div class="fld"><label>Ukuran</label><div class="seg">
        <button class="${sel.met==='pkb'?'on':''}" onclick="UI.setEsMetric('pkb')">Rupiah (PKB)</button>
        <button class="${sel.met==='unit'?'on':''}" onclick="UI.setEsMetric('unit')">Unit</button></div></div>`;
  }
  ctl+=`<div style="margin-left:auto;font-size:12px;color:var(--muted);max-width:360px;line-height:1.5">Total e-Samsat memakai data harian R2/R4 dari Google Drive. Rincian channel berasal dari impor manual.</div></div>`;
  h+=ctl;

  const r=(view==='harian')?Pages._esHarian(year):Pages._esChannel(year,prevY,hasUnit);
  h+=r.h; h+=`</div>`; v.innerHTML=h; if(r.draw) r.draw();
},

/* ---- Perbandingan Realisasi UPTD (PKB & BBNKB) — data dari file Drive "Perbandingan Realisasi UPTD" ---- */
_pbSel(){
  const snaps=Model.pbSnaps(); const keys=snaps.map(s=>Model.pbKey(s));
  let ci=keys.indexOf(+UI.st.pbDate); if(ci<0) ci=snaps.length-1;
  const jenis=UI.st.pbJenis==='bbnkb'?'bbnkb':'pkb';
  let cmpMode=UI.st.pbCmp===undefined?'prev':UI.st.pbCmp, cj=-1;
  if(cmpMode==='prev') cj=ci-1; else if(cmpMode!=='none'){ cj=keys.indexOf(+cmpMode); if(cj===ci) cj=-1; }
  return {snaps,ci,cj,jenis,cur:snaps[ci],cmp:cj>=0?snaps[cj]:null,cmpMode};
},
_pbLbl(s,jam){ return s.d+' '+MON3[s.m]+' '+s.y+(jam&&s.jam?' · '+s.jam+' WITA':''); },
_pbRows(s,j){ return ((s&&s[j])||[]).map(r=>{
  const pokok=+r.pokok||0, tg=(r.target>0)?+r.target:null;
  let pct=(r.pct==null||!isFinite(r.pct)||r.pct<0||r.pct>3)?null:+r.pct;      // persen harus pecahan (0,86 = 86%); nilai tak wajar diabaikan
  if(pct==null&&tg) pct=pokok/tg;
  return {w:r.w,pokok:pokok,denda:+r.denda||0,pct:pct,tgAsli:!!tg,target:tg||(pct>0?pokok/pct:null)}; }); },
_pbName(w){ return ({KUBAR:'Kutai Barat',BONTANG:'Bontang',BERAU:'Berau',PASER:'Paser',SAMARINDA:'Samarinda',BALIKPAPAN:'Balikpapan',KUKAR:'Kutai Kartanegara',PPU:'Penajam Paser Utara',KUTIM:'Kutai Timur',TOTAL:'Provinsi Kaltim'})[w]||w; },
_pbShort(w){ return ({KUBAR:'Kubar',BONTANG:'Bontang',BERAU:'Berau',PASER:'Paser',SAMARINDA:'Samarinda',BALIKPAPAN:'Balikpapan',KUKAR:'Kukar',PPU:'PPU',KUTIM:'Kutim',TOTAL:'Provinsi'})[w]||w; },

uptd(v){
  const snaps=Model.pbSnaps();
  let h=`<div class="page">`;
  h+=secHead('Perbandingan Realisasi UPTD','Realisasi PKB & BBNKB terhadap target · seluruh UPTD Provinsi Kaltim');
  if(!snaps.length){
    const why=Live.on?(Live.pbNote?String(Live.pbNote).replace(/</g,'&lt;'):'Menunggu data dari Google Drive…'):'Menu ini membaca file "Perbandingan Realisasi UPTD" langsung dari Google Drive (mode Live).';
    h+=`<div class="empty" style="margin-top:20px">${svg(ICON.scale)}<b>Data perbandingan UPTD belum tersedia</b><span>${why}</span></div></div>`;
    v.innerHTML=h; return;
  }
  const S=Pages._pbSel(), J=S.jenis, JN=J==='pkb'?'PKB':'BBNKB', clr=J==='pkb'?'#93a8d8':'#86c5b5';
  const ME='SAMARINDA';
  const all=Pages._pbRows(S.cur,J), tot=all.find(r=>r.w==='TOTAL'), hasTg=all.some(r=>r.tgAsli);
  const rows=all.filter(r=>r.w!=='TOTAL').sort((a,b)=>((b.pct==null?-1:b.pct)-(a.pct==null?-1:a.pct)));
  rows.forEach((r,i)=>r.rank=i+1);
  const cmpAll=Pages._pbRows(S.cmp,J), cmpMap={}; cmpAll.forEach(r=>cmpMap[r.w]=r);
  const me=rows.find(r=>r.w===ME);
  const dLbl=S.cmp?Pages._pbLbl(S.cmp):'';
  const dRp=(a,b)=>{ if(b==null) return null; const d=a-b; return d; };
  const dRpTxt=d=>d==null?'–':(d>=0?'+':'−')+F.rp(Math.abs(d),true).replace('Rp ','Rp ');
  const dPpTxt=d=>d==null?'–':(d>=0?'+':'−')+(Math.abs(d)*100).toFixed(2).replace('.',',')+' pp';
  const cT=cmpMap.TOTAL, cM=cmpMap[ME];
  const pill=(d,txt)=>d==null?`<span class="pill flat">${S.cmp?'tanpa data pembanding':'tanpa pembanding'}</span>`:`<span class="pill ${d>=0?'up':'down'}">${d>=0?'▲':'▼'} ${txt} vs ${dLbl}</span>`;

  h+=`<div class="kpis" style="grid-template-columns:repeat(auto-fill,minmax(225px,1fr))">`;
  if(tot){
    h+=kpi({ic:ICON.target,bg:'var(--amber)',lbl:`Target ${JN} Provinsi`,val:F.rp(tot.target,true),sub:`<span class="pill flat">${hasTg?'sesuai file Drive':'turunan: Pokok ÷ Capaian'}</span>`});
    h+=kpi({ic:ICON.money,bg:'var(--teal)',lbl:`Realisasi Pokok ${JN}`,val:F.rp(tot.pokok,true),sub:pill(cT?dRp(tot.pokok,cT.pokok):null,cT?dRpTxt(tot.pokok-cT.pokok):'')});
    h+=kpi({ic:ICON.pct,bg:'var(--indigo)',lbl:'Capaian Provinsi',val:F.pct(tot.pct,2),bar:tot.pct!=null?tot.pct*100:null,barClr:'var(--indigo)',
      sub:pill(cT&&cT.pct!=null&&tot.pct!=null?tot.pct-cT.pct:null,cT&&cT.pct!=null&&tot.pct!=null?dPpTxt(tot.pct-cT.pct):'')});
  }
  if(me) h+=kpi({ic:ICON.trophy,bg:'#e6a65d',lbl:`UPTD Samarinda · ${JN}`,val:F.pct(me.pct,2),bar:me.pct!=null?me.pct*100:null,barClr:'#e6a65d',
    sub:`<span class="pill flat">peringkat ${me.rank} dari ${rows.length}</span>`+(cM&&cM.pct!=null&&me.pct!=null?` ${pill(me.pct-cM.pct,dPpTxt(me.pct-cM.pct))}`:'')});
  if(tot) h+=kpi({ic:ICON.alert,bg:'var(--violet)',lbl:`Denda ${JN} Provinsi`,val:F.rp(tot.denda,true),sub:`<span class="pill flat">Pokok + Denda ${F.rp(tot.pokok+tot.denda,true)}</span>`});
  h+=`</div>`;

  const optD=S.snaps.map((s,i)=>({s,i})).reverse().map(o=>`<option value="${Model.pbKey(o.s)}" ${o.i===S.ci?'selected':''}>${Pages._pbLbl(o.s)}</option>`).join('');
  const optC=`<option value="prev" ${S.cmpMode==='prev'?'selected':''}>Tanggal data sebelumnya</option><option value="none" ${S.cmpMode==='none'?'selected':''}>Tanpa pembanding</option>`
    +S.snaps.map((s,i)=>({s,i})).filter(o=>o.i!==S.ci).reverse().map(o=>`<option value="${Model.pbKey(o.s)}" ${(S.cmpMode!=='prev'&&S.cmpMode!=='none'&&o.i===S.cj)?'selected':''}>${Pages._pbLbl(o.s)}</option>`).join('');
  h+=`<div class="card pad" style="margin:16px 0;display:flex;gap:18px;flex-wrap:wrap;align-items:flex-end">
    <div class="fld"><label>Jenis</label><div class="seg">
      <button class="${J==='pkb'?'on':''}" onclick="UI.setPb('pbJenis','pkb')">PKB</button>
      <button class="${J==='bbnkb'?'on':''}" onclick="UI.setPb('pbJenis','bbnkb')">BBNKB</button></div></div>
    <div class="fld"><label>Data per tanggal</label><select onchange="UI.setPb('pbDate',this.value)">${optD}</select></div>
    <div class="fld"><label>Bandingkan dengan</label><select onchange="UI.setPb('pbCmp',this.value)">${optC}</select></div>
    <div style="margin-left:auto;font-size:12px;color:var(--muted);max-width:380px;line-height:1.5">Sumber: SIMPATOR${S.cur.jam?`, diambil ${Pages._pbLbl(S.cur,true)}`:''}. Realisasi = total penerimaan termasuk e-Samsat. Capaian = Pokok terhadap target. ${hasTg?'Target = target penerimaan pokok dari file.':'Target dihitung dari Pokok ÷ Capaian (tab ini tidak memuat nominal target).'}</div></div>`;

  h+=`<div class="two-col">`
    +chartCard('c_pbPct',`Capaian ${JN} terhadap target`,Pages._pbLbl(S.cur),360)
    +chartCard('c_pbRp',`Realisasi vs sisa target ${JN}`,'Rupiah',360)+`</div>`;
  h+=`<div style="margin-top:16px">`+(S.snaps.length>1
    ?chartCard('c_pbTrend',`Tren capaian ${JN}`,'Samarinda vs Provinsi per tanggal data',260)
    :`<div class="card pad" style="font-size:13px;color:var(--muted)">Tren capaian akan tampil setelah ada lebih dari satu tanggal data di file Drive (tambah satu tab baru tiap hari).</div>`)+`</div>`;

  h+=secHead(`Tabel Perbandingan ${JN} per UPTD`,`${Pages._pbLbl(S.cur,true)}${S.cmp?' · selisih vs '+dLbl:''}`,true);
  const th=(t,n)=>`<th class="${n?'num':''}">${t}</th>`;
  const td=(r,me,isT)=>{ const c=cmpMap[r.w], dP=c?r.pokok-c.pokok:null, dQ=(c&&c.pct!=null&&r.pct!=null)?r.pct-c.pct:null;
    const st=isT?'background:var(--surface-2);font-weight:750;border-top:2px solid var(--line)':(me?'background:rgba(230,166,93,.14)':'');
    return `<tr style="${st}"><td>${isT?'':r.rank}</td><td><b>${isT?'PROVINSI KALTIM':'UPTD '+Pages._pbName(r.w).toUpperCase()}</b>${me?' <span class="pill up">UPTD Anda</span>':''}</td>`
      +`<td class="num">${r.target!=null?F.rp(r.target,true):'–'}</td><td class="num"><b>${F.rp(r.pokok)}</b></td><td class="num">${F.rp(r.denda)}</td><td class="num">${F.rp(r.pokok+r.denda,true)}</td>`
      +`<td class="num"><b>${F.pct(r.pct,2)}</b></td>`
      +`<td class="num ${dP==null?'':dP>=0?'g-up':'g-down'}">${dRpTxt(dP)}</td><td class="num ${dQ==null?'':dQ>=0?'g-up':'g-down'}">${dPpTxt(dQ)}</td></tr>`; };
  h+=`<div class="card"><div class="tbl-scroll"><table class="dt"><thead><tr><th>#</th><th>UPTD</th>${th(hasTg?'Target':'Target (turunan)',1)}${th('Realisasi Pokok',1)}${th('Denda',1)}${th('Pokok + Denda',1)}${th('Capaian',1)}${th('Δ Pokok',1)}${th('Δ Capaian',1)}</tr></thead><tbody>`
    +rows.map(r=>td(r,r.w===ME,false)).join('')+(tot?td(tot,false,true):'')+`</tbody></table></div></div>`;
  h+=`<div style="margin-top:10px;font-size:12px;color:var(--muted)">Urutan berdasarkan persentase capaian. Δ dibandingkan dengan ${S.cmp?dLbl:'— (tanpa pembanding)'}.</div>`;
  h+=`</div>`; v.innerHTML=h;

  /* ---- grafik ---- */
  const lab=rows.map(r=>Pages._pbShort(r.w));
  const pl=(tot?['Provinsi']:[]).concat(lab), pv=(tot?[tot.pct]:[]).concat(rows.map(r=>r.pct)).map(x=>x==null?null:x*100);
  const pc=(tot?['#5b6ea6']:[]).concat(rows.map(r=>r.w===ME?'#e6a65d':clr));
  Charts.make('c_pbPct',{type:'bar',data:{labels:pl,datasets:[{label:'Capaian',data:pv,backgroundColor:pc,borderRadius:5,maxBarThickness:24}]},
    options:{indexAxis:'y',plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>'Capaian: '+(c.parsed.x==null?'–':c.parsed.x.toFixed(2).replace('.',',')+'%')}}},
      scales:{x:{grid:{color:gridClr,drawBorder:false},min:0,ticks:{callback:x=>x+'%'}},y:{grid:{display:false},ticks:{font:{size:11}}}}}});
  Charts.make('c_pbRp',{type:'bar',data:{labels:lab,datasets:[
      {label:'Realisasi pokok',data:rows.map(r=>r.pokok),backgroundColor:rows.map(r=>r.w===ME?'#e6a65d':clr),borderRadius:4,maxBarThickness:24},
      {label:'Sisa target',data:rows.map(r=>r.target!=null?Math.max(0,r.target-r.pokok):0),backgroundColor:'#edf0f6',borderRadius:4,maxBarThickness:24}]},
    options:{indexAxis:'y',plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.rp(c.parsed.x,true)}}},
      scales:{x:Object.assign(moneyAxis(),{stacked:true}),y:{stacked:true,grid:{display:false},ticks:{font:{size:11}}}}}});
  if(S.snaps.length>1){
    const tl=S.snaps.map(s=>Pages._pbLbl(s)), pick=w=>S.snaps.map(s=>{ const r=Pages._pbRows(s,J).find(x=>x.w===w); return r&&r.pct!=null?r.pct*100:null; });
    Charts.make('c_pbTrend',{type:'line',data:{labels:tl,datasets:[
      {label:'Samarinda',data:pick(ME),borderColor:'#e6a65d',backgroundColor:'rgba(230,166,93,.12)',tension:.3,borderWidth:2.5,pointRadius:4},
      {label:'Provinsi Kaltim',data:pick('TOTAL'),borderColor:'#5b6ea6',tension:.3,borderWidth:2.5,pointRadius:4}]},
      options:{plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+(c.parsed.y==null?'–':c.parsed.y.toFixed(2).replace('.',',')+'%')}}},
        scales:{y:{grid:{color:gridClr,drawBorder:false},ticks:{callback:x=>x+'%'}},x:{grid:{display:false}}}}});
  }
},

_esSel(year){
  const dm=Model.esDailyMonths(year); let m=+UI.st.esMonth||0; if(m&&!dm.includes(m)) m=0;
  return {m,met:UI.st.esMetric==='unit'?'unit':'pkb'};
},

/* ---- tampilan: Realisasi Channel (impor manual) ---- */
_esChannel(year,prevY,hasUnit){
  const mc=Model.esamsatMonthly(year), mp=Model.esamsatMonthly(prevY);
  const chMs=Model.esamsatChannelMonths(year), lastCh=chMs[chMs.length-1];
  const chLbl=lastCh?`s/d ${MONTHS[lastCh]} ${year}`:'';
  const byCh=Model.esamsatByChannel(year,chMs);
  const chNames=Object.keys(byCh).sort((a,b)=>byCh[b].pkb-byCh[a].pkb);
  const totCh=chNames.reduce((a,c)=>a+byCh[c].pkb,0)||1;
  const A=Model._esMonthAgg(year);
  let h='';

  if(hasUnit){
    h+=`<div class="two-col">`;
    h+=chartCard('c_esPkb',`Realisasi PKB e-Samsat Bulanan — ${year} vs ${prevY}`);
    h+=chartCard('c_esUnit',`Unit e-Samsat Bulanan — ${year} vs ${prevY}`);
    h+=`</div>`;
  } else {
    h+=chartCard('c_esPkb',`Realisasi PKB e-Samsat Bulanan — ${year} vs ${prevY}`);
  }

  h+=secHead('Rincian per Channel',chNames.length?`${chLbl} · realisasi PKB & denda per kanal pembayaran (impor manual)`:'belum ada data channel',true);
  if(chNames.length){
    h+=chartCard('c_esCh',`PKB per Channel — ${chLbl}`);
    const chCols=[
      {t:'Channel',val:r=>r.name,cell:r=>r.name},
      {t:'PKB',num:true,val:r=>r.pkb,cell:r=>'<b>'+F.rp(r.pkb,true)+'</b>'},
      {t:'Denda',num:true,val:r=>r.denda,cell:r=>F.rp(r.denda,true)},
      {t:'Porsi PKB',num:true,val:r=>r.pkb,cell:r=>F.pct(r.pkb/totCh)}
    ];
    const chRows=chNames.map(c=>({code:c,name:c,pkb:byCh[c].pkb,denda:byCh[c].denda}));
    h+=Table.render('tblEsCh',chCols,chRows,{search:false});
  } else {
    h+=`<div class="card pad" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px;font-size:13px;color:var(--ink-2)">Data per channel belum diimpor. Total e-Samsat tetap terbaca dari data harian R2/R4.</div>
      <button class="btn btn-primary" onclick="Data.openImport('esamsat')">${svg(ICON.imp)} Impor Data Channel</button></div>`;
  }

  // kesesuaian total harian vs channel
  const cm=Model.esChannelMonthly(year), dd=Model.esDaily(year); const dmon=Array(13).fill(0); dd.forEach(r=>{ dmon[r.m]+=r.pkb||0; });
  const rec=[]; for(let m=1;m<=12;m++){ if(cm[m]>0&&dmon[m]>0) rec.push({m,h:dmon[m],c:cm[m]}); }
  if(rec.length){
    h+=secHead('Kesesuaian Total Harian vs Channel','PKB per bulan · selisih = total harian − jumlah channel',true);
    h+=`<div class="card"><div class="tbl-scroll"><table class="dt"><thead><tr><th>Bulan</th><th class="num">Total harian (R2+R4)</th><th class="num">Jumlah channel</th><th class="num">Selisih</th><th class="num">%</th></tr></thead><tbody>`
      +rec.map(x=>{ const sel=x.h-x.c; return `<tr><td>${MONTHS[x.m]}</td><td class="num">${F.rp(x.h)}</td><td class="num">${F.rp(x.c)}</td><td class="num ${sel>=0?'g-up':'g-down'}">${(sel>=0?'+':'−')+F.rp(Math.abs(sel))}</td><td class="num">${F.gpct(x.c?sel/x.c:null)}</td></tr>`; }).join('')
      +`</tbody></table></div></div>`;
  }

  const cols=[
    {t:'Bulan',val:r=>r.mi,cell:r=>MONTHS[r.mi]},
    {t:`PKB ${prevY}`,num:true,val:r=>r.pkbP,cell:r=>F.rp(r.pkbP,true)},
    {t:`PKB ${year}`,num:true,val:r=>r.pkbC,cell:r=>'<b>'+F.rp(r.pkbC,true)+'</b>'},
    {t:'Growth PKB',num:true,val:r=>r.pkbP>0?(r.pkbC-r.pkbP)/r.pkbP:-999,cell:r=>growthCell(r.pkbP>0?(r.pkbC-r.pkbP)/r.pkbP:null)}
  ];
  if(hasUnit){ cols.push(
    {t:`Unit ${prevY}`,num:true,val:r=>r.unitP,cell:r=>F.int(r.unitP)},
    {t:`Unit ${year}`,num:true,val:r=>r.unitC,cell:r=>'<b>'+F.int(r.unitC)+'</b>'},
    {t:'Growth Unit',num:true,val:r=>r.unitP>0?(r.unitC-r.unitP)/r.unitP:-999,cell:r=>growthCell(r.unitP>0?(r.unitC-r.unitP)/r.unitP:null)}
  ); }
  cols.push({t:'Sumber',val:r=>r.src||'',cell:r=>r.src?`<span class="pill flat">${r.src==='harian'?'harian R2/R4':'channel'}</span>`:''});
  const trows=[]; for(let m=1;m<=12;m++){ if(mc.pkb[m]||mp.pkb[m]||mc.unit[m]||mp.unit[m]) trows.push({code:'m'+m,mi:m,pkbC:mc.pkb[m],pkbP:mp.pkb[m],unitC:mc.unit[m],unitP:mp.unit[m],src:A[m]&&A[m].src}); }
  h+=secHead('Rincian Bulanan e-Samsat',`${year} vs ${prevY}`,true);
  h+=Table.render('tblEs',cols,trows,{search:false});

  const draw=()=>{
    const labels=MON3.slice(1);
    Charts.make('c_esPkb',{type:'bar',data:{labels,datasets:[
      {label:''+prevY,data:mp.pkb.slice(1),backgroundColor:'#ffd8a8',borderRadius:5,maxBarThickness:18},
      {label:''+year,data:mc.pkb.slice(1),backgroundColor:'#f08c00',borderRadius:5,maxBarThickness:18}
    ]},options:{plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.rp(c.parsed.y,true)}}},scales:{y:moneyAxis(),x:{grid:{display:false}}}}});
    if(hasUnit) Charts.make('c_esUnit',{type:'line',data:{labels,datasets:[
      {label:''+year,data:mc.unit.slice(1),borderColor:'#f08c00',backgroundColor:'rgba(240,140,0,.1)',fill:true,tension:.35,borderWidth:2.5,pointRadius:3},
      {label:''+prevY,data:mp.unit.slice(1),borderColor:'#adb5bd',borderDash:[5,4],fill:false,tension:.35,borderWidth:2,pointRadius:2}
    ]},options:{plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.int(c.parsed.y)+' unit'}}},scales:{y:{grid:{color:gridClr,drawBorder:false},ticks:{callback:v=>F.int(v)}},x:{grid:{display:false}}}}});
    if(chNames.length) Charts.make('c_esCh',{type:'bar',data:{labels:chNames,datasets:[
      {label:'PKB',data:chNames.map(c=>byCh[c].pkb),backgroundColor:'#f08c00',borderRadius:5,maxBarThickness:22}
    ]},options:{indexAxis:'y',plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>F.rp(c.parsed.x,true)}}},scales:{x:moneyAxis(),y:{grid:{display:false}}}}});
  };
  return {h,draw};
},

/* ---- tampilan: Tren Harian R2 / R4 (dari Google Drive) ---- */
_esHarian(year){
  const {m,met}=Pages._esSel(year);
  const all=Model.esDaily(year).slice().sort((a,b)=>(a.m-b.m)||(a.d-b.d));
  if(!all.length) return {h:`<div class="empty">${svg(ICON.wifi)}<b>Data harian R2/R4 belum terbaca</b><span>Pastikan skrip Apps Script sudah diperbarui (Deploy → New version) dan folder e-Samsat sudah diisi.</span></div>`};
  const P=m?all.filter(r=>r.m==m):all;
  const mv=r=>met==='unit'?r.unit:r.pkb;
  const fm=x=>met==='unit'?F.int(x)+' unit':F.rp(x,true);
  const DN=['Min','Sen','Sel','Rab','Kam','Jum','Sab'], DNF=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  const dow=r=>new Date(r.y,r.m-1,r.d).getDay();
  const sum=(a,k)=>a.reduce((s,r)=>s+(r[k]||0),0);
  const tPkb=sum(P,'pkb'), tUnit=sum(P,'unit'), tR2=sum(P,'r2'), tR4=sum(P,'r4'), tDen=sum(P,'denda'), n=P.length;
  const best=P.reduce((b,r)=>(!b||mv(r)>mv(b))?r:b,null);
  const per=m?`${MONTHS[m]} ${year}`:`Tahun ${year}`;
  // rata-rata per hari dalam seminggu
  const wd=[0,0,0,0,0,0,0], wn=[0,0,0,0,0,0,0]; P.forEach(r=>{ const d=dow(r); wd[d]+=mv(r); wn[d]++; });
  const wavg=wd.map((x,i)=>wn[i]?x/wn[i]:0), wOrder=[1,2,3,4,5,6,0];
  const bestW=wOrder.reduce((b,i)=>(wn[i]&&(b==null||wavg[i]>wavg[b]))?i:b,null);
  // ringkasan per bulan
  const byM={}; all.forEach(r=>{ const o=byM[r.m]=byM[r.m]||{m:r.m,n:0,pkb:0,unit:0,r2:0,r4:0,denda:0,best:null,last:0}; o.n++; o.last=Math.max(o.last,r.d); o.pkb+=r.pkb; o.unit+=r.unit; o.r2+=r.r2; o.r4+=r.r4; o.denda+=r.denda; if(!o.best||mv(r)>mv(o.best)) o.best=r; });
  const mList=Object.keys(byM).map(Number).sort((a,b)=>a-b).map(k=>byM[k]);
  const mvm=o=>met==='unit'?o.unit:o.pkb;
  const bestM=mList.reduce((b,o)=>(!b||mvm(o)>mvm(b))?o:b,null);
  const lastMo=mList.length?mList[mList.length-1].m:0;
  const partial=o=>o.m===lastMo&&o.last<new Date(year,o.m,0).getDate();
  const anyPartial=mList.some(partial);

  let h=`<div class="kpis" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr))">`;
  h+=kpi({ic:ICON.money,bg:'var(--teal)',lbl:`Realisasi PKB · ${per}`,val:F.rp(tPkb,true),sub:`<span class="pill flat">rata-rata ${F.rp(n?tPkb/n:0,true)}/hari</span>`});
  h+=kpi({ic:ICON.car,bg:'var(--violet)',lbl:`Total Unit · ${per}`,val:F.int(tUnit),sub:`<span class="pill flat">R2 ${F.int(tR2)} · R4 ${F.int(tR4)}</span>`});
  h+=kpi({ic:ICON.up,bg:'var(--amber)',lbl:'Hari Tertinggi',val:best?`${best.d} ${MON3[best.m]} · ${DN[dow(best)]}`:'–',sub:best?`<span class="pill flat">${fm(mv(best))}</span>`:''});
  if(bestW!=null) h+=kpi({ic:ICON.clock,bg:'var(--cyan)',lbl:'Hari-Minggu Tertinggi',val:DNF[bestW],sub:`<span class="pill flat">rata-rata ${fm(wavg[bestW])}</span>`});
  if(!m&&bestM) h+=kpi({ic:ICON.chart,bg:'var(--pink)',lbl:'Bulan Tertinggi',val:MONTHS[bestM.m],sub:`<span class="pill flat">${fm(mvm(bestM))}</span>`});
  h+=`</div>`;

  h+=`<div class="two-col" style="margin-top:16px">`
    +chartCard('c_esdU',m?`Unit Harian — R2 & R4 · ${MONTHS[m]}`:`Unit Bulanan — R2 & R4`,'garis = total'+(!m&&anyPartial?' · * bulan berjalan belum penuh':''),300)
    +chartCard('c_esdP',m?`Realisasi PKB Harian · ${MONTHS[m]}`:`Realisasi PKB Bulanan`,'garis putus = rata-rata',300)+`</div>`;

  const top=[...P].sort((a,b)=>mv(b)-mv(a)).slice(0,10);
  h+=`<div class="two-col" style="margin-top:16px">`
    +chartCard('c_esdW','Rata-rata per Hari dalam Seminggu',met==='unit'?'unit':'rupiah',300)
    +`<div class="card"><div class="card-h"><h3>10 Hari Tertinggi</h3><span class="sub">· ${per} · urut ${met==='unit'?'unit':'rupiah'}</span></div>
      <div class="tbl-scroll" style="max-height:520px"><table class="dt"><thead><tr><th>#</th><th>Tanggal</th><th>Hari</th><th class="num">R2</th><th class="num">R4</th><th class="num">Unit</th><th class="num">PKB</th></tr></thead><tbody>`
    +top.map((r,i)=>`<tr><td>${i+1}</td><td>${r.d} ${MON3[r.m]}</td><td>${DNF[dow(r)]}</td><td class="num">${F.int(r.r2)}</td><td class="num">${F.int(r.r4)}</td><td class="num">${met==='unit'?'<b>'+F.int(r.unit)+'</b>':F.int(r.unit)}</td><td class="num">${met==='pkb'?'<b>'+F.rp(r.pkb)+'</b>':F.rp(r.pkb)}</td></tr>`).join('')
    +`</tbody></table></div></div></div>`;

  if(!m){
    const vals=all.map(mv).filter(x=>x>0), mn=vals.length?Math.min(...vals):0, mx=vals.length?Math.max(...vals):0;
    const cell=r=>{ if(!r) return `<td class="hm0"></td>`; const x=mv(r), t=mx>mn?Math.max(0,(x-mn)/(mx-mn)):1, a=(.1+.9*t).toFixed(2);
      const lab=met==='unit'?F.int(x):Math.round(x/1e6);
      return `<td class="hm" style="background:rgba(240,140,0,${a});color:${a>.55?'#fff':'var(--ink-2)'}" title="${r.d} ${MONTHS[r.m]} ${year} (${DNF[dow(r)]}) · R2 ${F.int(r.r2)} · R4 ${F.int(r.r4)} · ${F.rp(r.pkb)}">${lab}</td>`; };
    let hm=`<table class="hmap"><thead><tr><th class="hm-l"></th>`; for(let d=1;d<=31;d++) hm+=`<th>${d}</th>`; hm+=`</tr></thead><tbody>`;
    mList.forEach(o=>{ const dim=new Date(year,o.m,0).getDate(), idx={}; all.filter(r=>r.m==o.m).forEach(r=>{ idx[r.d]=r; });
      hm+=`<tr><th class="hm-l">${MON3[o.m]}</th>`; for(let d=1;d<=31;d++) hm+=d>dim?`<td class="hm0"></td>`:cell(idx[d]); hm+=`</tr>`; });
    hm+=`</tbody></table>`;
    h+=secHead('Peta Panas Harian',`${year} · tiap kotak = satu hari · semakin gelap semakin tinggi`,true);
    h+=`<div class="card pad"><div style="display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--muted);margin-bottom:10px">rendah<span style="width:120px;height:8px;border-radius:6px;background:linear-gradient(90deg,rgba(240,140,0,.1),rgba(240,140,0,1))"></span>tinggi · angka = ${met==='unit'?'unit':'juta rupiah'} · arahkan kursor untuk rincian</div>
      <div class="tbl-scroll" style="max-height:none">${hm}</div></div>`;
  }

  if(m){
    let cum=0;
    const rowsH=P.map(r=>{ cum+=r.pkb; const isB=best&&r.d===best.d&&r.m===best.m, sun=dow(r)===0;
      return `<tr style="${isB?'background:rgba(240,140,0,.12)':''}"><td>${r.d} ${MON3[r.m]} ${r.y}${isB?' <span class="pill up">tertinggi</span>':''}</td><td style="${sun?'color:var(--bad);font-weight:700':''}">${DN[dow(r)]}</td>
        <td class="num">${F.int(r.r2)}</td><td class="num">${F.int(r.r4)}</td><td class="num"><b>${F.int(r.unit)}</b></td><td class="num"><b>${F.rp(r.pkb)}</b></td><td class="num">${F.rp(r.denda)}</td><td class="num">${F.rp(r.pkb+r.denda)}</td><td class="num">${F.rp(cum)}</td></tr>`; }).join('');
    h+=secHead(`Rincian Harian — ${MONTHS[m]} ${year}`,`${n} hari data`,true);
    h+=`<div class="card"><div class="tbl-scroll" style="max-height:520px"><table class="dt"><thead><tr><th>Tanggal</th><th>Hari</th><th class="num">R2</th><th class="num">R4</th><th class="num">Total Unit</th><th class="num">Realisasi PKB</th><th class="num">Denda PKB</th><th class="num">Total Realisasi</th><th class="num">Kumulatif PKB</th></tr></thead><tbody>${rowsH}</tbody>
      <tfoot><tr style="font-weight:800"><td colspan="2">Total ${MONTHS[m]}</td><td class="num">${F.int(tR2)}</td><td class="num">${F.int(tR4)}</td><td class="num">${F.int(tUnit)}</td><td class="num">${F.rp(tPkb)}</td><td class="num">${F.rp(tDen)}</td><td class="num">${F.rp(tPkb+tDen)}</td><td class="num">${F.rp(cum)}</td></tr></tfoot></table></div></div>`;
  } else {
    const rowsH=mList.map(o=>{ const isB=bestM&&o.m===bestM.m;
      return `<tr class="clk" onclick="UI.setEsMonth(${o.m})" style="${isB?'background:rgba(240,140,0,.12)':''}"><td><b>${MONTHS[o.m]}</b>${isB?' <span class="pill up">tertinggi</span>':''}${partial(o)?' <span class="pill flat">s/d tgl '+o.last+'</span>':''}</td><td class="num">${o.n}</td>
        <td class="num">${F.int(o.r2)}</td><td class="num">${F.int(o.r4)}</td><td class="num"><b>${F.int(o.unit)}</b></td><td class="num"><b>${F.rp(o.pkb)}</b></td><td class="num">${F.rp(o.denda)}</td><td class="num">${F.rp(o.n?o.pkb/o.n:0)}</td><td>${o.best.d} ${MON3[o.best.m]} · ${DN[dow(o.best)]}</td></tr>`; }).join('');
    h+=secHead('Rincian per Bulan',`${year} · klik baris untuk melihat harian`,true);
    h+=`<div class="card"><div class="tbl-scroll" style="max-height:none"><table class="dt"><thead><tr><th>Bulan</th><th class="num">Hari data</th><th class="num">R2</th><th class="num">R4</th><th class="num">Total Unit</th><th class="num">Realisasi PKB</th><th class="num">Denda PKB</th><th class="num">Rata-rata PKB/hari</th><th>Hari tertinggi</th></tr></thead><tbody>${rowsH}</tbody>
      <tfoot><tr style="font-weight:800"><td>Total</td><td class="num">${n}</td><td class="num">${F.int(tR2)}</td><td class="num">${F.int(tR4)}</td><td class="num">${F.int(tUnit)}</td><td class="num">${F.rp(tPkb)}</td><td class="num">${F.rp(tDen)}</td><td class="num">${F.rp(n?tPkb/n:0)}</td><td></td></tr></tfoot></table></div></div>`;
  }

  const draw=()=>{
    const clrR2='#f08c00', clrR4='#7048e8';
    const labels=m?P.map(r=>r.d):mList.map(o=>MON3[o.m]+(partial(o)?'*':''));
    const r2s=m?P.map(r=>r.r2):mList.map(o=>o.r2), r4s=m?P.map(r=>r.r4):mList.map(o=>o.r4), tots=r2s.map((x,i)=>x+r4s[i]);
    Charts.make('c_esdU',{type:'bar',data:{labels,datasets:[
      {label:'R2',data:r2s,backgroundColor:clrR2,borderRadius:3,stack:'u',maxBarThickness:28,order:2},
      {label:'R4',data:r4s,backgroundColor:clrR4,borderRadius:3,stack:'u',maxBarThickness:28,order:2},
      {type:'line',label:'Total',data:tots,borderColor:'#141d38',backgroundColor:'#141d38',borderWidth:2,pointRadius:m?2:3,tension:.25,order:1}
    ]},options:{interaction:{mode:'index',intersect:false},plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.int(c.parsed.y)+' unit'}}},
      scales:{x:{stacked:true,grid:{display:false}},y:{stacked:true,grid:{color:gridClr,drawBorder:false},ticks:{callback:v=>F.int(v)}}}}});
    const pk=m?P.map(r=>r.pkb):mList.map(o=>o.pkb), avg=pk.length?pk.reduce((a,b)=>a+b,0)/pk.length:0, mxI=pk.indexOf(Math.max(...pk));
    Charts.make('c_esdP',{type:'bar',data:{labels,datasets:[
      {label:'Realisasi PKB',data:pk,backgroundColor:pk.map((x,i)=>i===mxI?'#e8590c':'#f08c00'),borderRadius:4,maxBarThickness:28,order:2},
      {type:'line',label:'Rata-rata',data:pk.map(()=>avg),borderColor:'#141d38',borderDash:[5,4],borderWidth:1.5,pointRadius:0,order:1}
    ]},options:{plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.rp(c.parsed.y,true)}}},scales:{y:moneyAxis(),x:{grid:{display:false}}}}});
    const wv=wOrder.map(i=>wavg[i]), wmx=Math.max(...wv);
    Charts.make('c_esdW',{type:'bar',data:{labels:wOrder.map(i=>DNF[i]),datasets:[
      {label:met==='unit'?'Unit':'PKB',data:wv,backgroundColor:wv.map(x=>x===wmx?'#e8590c':'#f08c00'),borderRadius:5,maxBarThickness:36}
    ]},options:{plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>'rata-rata '+fm(c.parsed.y)}}},
      scales:{y:{grid:{color:gridClr,drawBorder:false},ticks:{callback:v=>met==='unit'?F.int(v):F.rp(v,true).replace('Rp ','')}},x:{grid:{display:false}}}}});
  };
  return {h,draw};
},

/* ---------------- DETAIL KASIR ---------------- */
detail(v){
  const code=UI.st.detail; const {year,basis}=UI.st;
  const {rows}=Model.kasirTable(year,basis,{mode:'ytd'});
  const r=rows.find(x=>x.code===code); if(!r){v.innerHTML=UI.emptyState();return;}
  const fc=Model.forecast(year,basis,code);
  const mCur=Model.monthly(year,code),mPrev=Model.monthly(year-1,code);
  const color=r.color; const st=r.status;
  const barClr=st.k==='ok'?'var(--ok)':st.k==='good'?'var(--warn)':st.k==='att'?'var(--att)':st.k==='na'?'var(--muted)':'var(--bad)';
  const lbl=UI.ytdLabel();

  let h=`<div class="page">`;
  h+=`<div class="detail-hero"><div class="bigdot" style="background:${color}">${r.name.charAt(0)}</div>
    <div><h1>${r.name}</h1><div class="meta">
      <span>${svg(ICON.file)} Kode ${r.code}</span><span>${svg(ICON.trophy)} Ranking ${r.rank||'–'}</span>
      <span>${statCell(st)}</span><span>${svg(ICON.pct)} Kontribusi ${F.pct(r.contrib)}</span></div></div>
    <a class="back no-print" onclick="UI.go('kasir')">${svg(ICON.back)} Kembali</a></div>`;
  h+=`<div class="mini-kpis">
    <div class="mini-kpi"><div class="l">Target Tahunan (${BASIS[basis]})</div><div class="v">${r.annual!=null?F.rp(r.annual,true):'tanpa target'}</div></div>
    <div class="mini-kpi"><div class="l">Realisasi PKB (${lbl})</div><div class="v">${F.rp(r.pkb,true)}</div></div>
    <div class="mini-kpi"><div class="l">Capaian Tahunan</div><div class="v" style="color:${barClr}">${F.pct(r.capaianAnnual)}</div></div>
    <div class="mini-kpi"><div class="l">Target s/d Kini</div><div class="v">${r.periodTarget!=null?F.rp(r.periodTarget,true):'–'}</div></div>
    <div class="mini-kpi"><div class="l">Selisih vs s/d Kini</div><div class="v">${r.gap==null?'–':(r.gap>=0?'+':'−')+F.rp(Math.abs(r.gap),true).replace('Rp ','')}</div></div>
    <div class="mini-kpi"><div class="l">Jumlah Unit</div><div class="v">${F.int(r.unit)}</div></div>
    <div class="mini-kpi"><div class="l">Growth PKB YoY</div><div class="v">${r.gPkb==null?'–':`<span class="${r.gPkb>=0?'g-up':'g-down'}">${F.gpct(r.gPkb)}</span>`}</div></div>
    <div class="mini-kpi"><div class="l">Growth Unit YoY</div><div class="v">${r.gUnit==null?'–':`<span class="${r.gUnit>=0?'g-up':'g-down'}">${F.gpct(r.gUnit)}</span>`}</div></div>
    <div class="mini-kpi"><div class="l">Denda (info)</div><div class="v">${F.rp(r.denda,true)}</div></div></div>`;

  if(fc && r.annual!=null){
    const fst=Model.status(fc.ratio); const fclr=fst.k==='ok'?'var(--ok)':fst.k==='good'?'var(--warn)':fst.k==='att'?'var(--att)':'var(--bad)';
    h+=`<div class="insight" style="border-left-color:${fclr};margin-bottom:20px"><h3>${svg(ICON.up)} Proyeksi Akhir Tahun ${year}</h3>
      <p>Metode: <b>${fc.method==='seasonal'?'pola musiman (tren bulanan tahun lalu)':'linear (rata-rata hari kerja berjalan)'}</b>. Realisasi s/d ${MONTHS[fc.lastMonth]}: <b>${F.rp(fc.realYTD,true)}</b>.</p>
      <p>Estimasi capaian akhir tahun: <b>${F.rp(fc.projected,true)}</b> — <b style="color:${fclr}">${F.pct(fc.ratio)}</b> dari target tahunan ${F.rp(fc.annual,true)}.</p>
      <p>${fc.surplus>=0?`Diproyeksikan <b class="g-up">surplus ${F.rp(fc.surplus,true)}</b>.`:`Diproyeksikan <b class="g-down">defisit ${F.rp(-fc.surplus,true)}</b> — perlu percepatan realisasi.`}</p></div>`;
  }
  h+=`<div class="two-col">`;
  h+=chartCard('c_dPkb',`PKB Bulanan — ${year} vs ${year-1}`);
  h+=chartCard('c_dUnit',`Unit Bulanan — ${year} vs ${year-1}`);
  h+=`</div>`;
  const dMonths=[]; for(let m=1;m<=12;m++) if(Model.hasDaily(year,m)) dMonths.push(m);
  let dailyMonth=dMonths.length?dMonths[dMonths.length-1]:0;
  if(UI.st.dtMonth&&dMonths.includes(UI.st.dtMonth)) dailyMonth=UI.st.dtMonth;
  if(dailyMonth){
    const dd0=Model.daily(year,dailyMonth,code), days=Model.daysWithData(year,dailyMonth);
    const dnd=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
    const byDay={}; for(const x of Model.db().realisasi){ if(x.y!=year||x.m!=dailyMonth||x.d==null||x.code!==code) continue;
      const o=byDay[x.d]=byDay[x.d]||{pkb:0,unit:0,denda:0}; o.pkb+=x.pkb; o.unit+=x.unit||0; o.denda+=x.denda||0; }
    let cum=0,sPkb=0,sUnit=0,sDen=0,best=null,rowsH='';
    days.forEach(d=>{ const o=byDay[d]||{pkb:0,unit:0,denda:0}; cum+=o.pkb; sPkb+=o.pkb; sUnit+=o.unit; sDen+=o.denda;
      if(!best||o.pkb>best.pkb) best={d,pkb:o.pkb};
      const dow=new Date(year,dailyMonth-1,d).getDay();
      rowsH+=`<tr><td>${d} ${MON3[dailyMonth]} ${year}</td><td>${dnd[dow]}</td><td class="num"><b>${F.rp(o.pkb)}</b></td><td class="num">${F.int(o.unit)}</td><td class="num">${F.rp(o.denda)}</td><td class="num">${F.rp(cum)}</td></tr>`; });
    const rata=days.length?sPkb/days.length:0;
    h+=`<div class="card pad" style="margin-top:16px"><div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-bottom:12px">
      <div><div style="font-weight:800;font-size:15px">Realisasi Harian — ${r.name}</div>
        <div style="font-size:12px;color:var(--muted)">${days.length} hari data · rata-rata ${F.rp(rata,true)}/hari${best?` · tertinggi tgl ${best.d} (${F.rp(best.pkb,true)})`:''}</div></div>
      <div class="fld" style="margin-left:auto"><label>Bulan</label><select onchange="UI.setDtMonth(+this.value)">${dMonths.map(m=>`<option value="${m}" ${m==dailyMonth?'selected':''}>${MONTHS[m]} ${year}</option>`).join('')}</select></div></div>
      <div class="tbl-scroll" style="max-height:420px"><table class="dt"><thead><tr><th>Tanggal</th><th>Hari</th><th class="num">PKB</th><th class="num">Unit</th><th class="num">Denda</th><th class="num">Kumulatif PKB</th></tr></thead>
      <tbody>${rowsH||'<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--muted)">Belum ada data harian.</td></tr>'}</tbody>
      <tfoot><tr style="font-weight:800"><td colspan="2">Total ${MONTHS[dailyMonth]}</td><td class="num">${F.rp(sPkb)}</td><td class="num">${F.int(sUnit)}</td><td class="num">${F.rp(sDen)}</td><td class="num">${F.rp(cum)}</td></tr></tfoot></table></div></div>`;
    h+=`<div style="margin-top:16px">`+chartCard('c_dDaily',`Grafik Harian — ${MONTHS[dailyMonth]} ${year}`,'',300)+`</div>`;
  }
  h+=`</div>`; v.innerHTML=h;

  const labels=MON3.slice(1);
  Charts.make('c_dPkb',{type:'bar',data:{labels,datasets:[
    {label:''+year,data:mCur.pkb.slice(1),backgroundColor:color,borderRadius:5,maxBarThickness:20},
    {label:''+(year-1),data:mPrev.pkb.slice(1),backgroundColor:'#dee2e6',borderRadius:5,maxBarThickness:20}
  ]},options:{plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.rp(c.parsed.y,true)}}},scales:{y:moneyAxis(),x:{grid:{display:false}}}}});
  Charts.make('c_dUnit',{type:'line',data:{labels,datasets:[
    {label:''+year,data:mCur.unit.slice(1),borderColor:color,backgroundColor:color+'22',fill:true,tension:.35,borderWidth:2.5,pointRadius:3},
    {label:''+(year-1),data:mPrev.unit.slice(1),borderColor:'#adb5bd',borderDash:[5,4],fill:false,tension:.35,borderWidth:2,pointRadius:2}
  ]},options:{plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.int(c.parsed.y)+' unit'}}},scales:{y:{grid:{color:gridClr,drawBorder:false},ticks:{callback:v=>F.int(v)}},x:{grid:{display:false}}}}});
  if(dailyMonth){ const dd=Model.daily(year,dailyMonth,code);
    Charts.make('c_dDaily',{type:'bar',data:{labels:Array.from({length:dd.dim},(_,i)=>i+1),datasets:[{label:'PKB harian',data:dd.pkb.slice(1),backgroundColor:color,borderRadius:3,maxBarThickness:14}]},
      options:{plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>F.rp(c.parsed.y,true)}}},scales:{y:moneyAxis(),x:{grid:{display:false}}}}});
  }
}

});
