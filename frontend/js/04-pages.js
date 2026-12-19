/* =========================================================================
   PAGES
   ========================================================================= */
const Pages={

/* ---------------- HALAMAN 1: EXECUTIVE ---------------- */
exec(v){
  const {year,basis}=UI.st; const ytd=UI.ytdMonths();
  const S=Model.summary(year,basis);
  const tot=Model.sum(year,ytd);
  const headline=Model.headline(year,basis);                 // target UPTD (semua kanal)
  const tKasir=Model.targetKasir(year,basis);                // di luar e-Samsat
  const tEsamsat=Model.esamsatTarget(year,basis);
  const capaian=tKasir?tot.pkb/tKasir:null;                  // vs target kasir
  const tgtToDate=Model.targetToDate(year,basis,null);       // proporsional s/d kini (angka)
  const selisih=tgtToDate!=null?tot.pkb-tgtToDate:null;
  const pace=tgtToDate?tot.pkb/tgtToDate:null;
  const paceSt=Model.status(pace);
  const es=Model.esamsatSum(year,Model.esamsatMonths(year)); // realisasi e-Samsat (bila ada)
  const esCap=tEsamsat?es.pkb/tEsamsat:null;
  const lbl=UI.ytdLabel();

  let h=`<div class="page">`;
  const esLbl=Model.esamsatLabel(year), hasEs=Model.hasEsamsat();
  const realAll=tot.pkb+(hasEs?es.pkb:0);
  const capAll=headline?realAll/headline:null, capK=tKasir?tot.pkb/tKasir:null;
  const sumCard=(title,clr,per,tgt,real,cap,note)=>`<div class="sumcard" style="--c:${clr}">
    <div class="sc-h"><span class="sc-dot"></span><b>${title}</b><span class="sc-per">${per||''}</span></div>
    <div class="sc-row"><div><div class="sc-l">Target ${year}</div><div class="sc-v">${F.rp(tgt,true)}</div></div>
      <div><div class="sc-l">Realisasi</div><div class="sc-v r">${real==null?'–':F.rp(real,true)}</div></div></div>
    <div class="pbar"><span style="width:${Math.min(100,(cap||0)*100)}%;background:${clr}"></span></div>
    <div class="sc-f">${cap==null?'–':'<b>'+F.pct(cap)+'</b> dari target'}${note?' · '+note:''}</div></div>`;
  h+=`<div class="sumgrid">`
    +sumCard('Semua','var(--brand)','',headline,realAll,capAll,hasEs?'kasir '+lbl+' + e-Samsat '+esLbl:'baru kasir, e-Samsat belum ada data')
    +sumCard('Kasir','var(--teal)',lbl,tKasir,tot.pkb,capK,'di luar e-Samsat')
    +sumCard('e-Samsat','var(--amber)',hasEs?esLbl:'',tEsamsat,hasEs?es.pkb:null,hasEs?esCap:null,hasEs?'':'data realisasi belum ada')
    +`</div>`;
  h+=`<div class="kpis">`;
  h+=kpi({ic:ICON.clock,bg:'var(--cyan)',lbl:'Target Seharusnya s/d Kini',val:F.rp(tgtToDate,true),sub:`<span class="pill flat">${F.pct(Model.paceFrac(year))} tahun berjalan (hari kerja)</span>`});
  h+=kpi({ic:ICON.scale,bg:selisih>=0?'var(--ok)':'var(--bad)',lbl:'Realisasi vs Target s/d Kini',val:(selisih>=0?'+':'−')+F.rp(Math.abs(selisih),true).replace('Rp ',''),
    sub:`<span class="stat ${paceSt.cls}" style="padding:2px 8px"><span class="d"></span>${selisih>=0?'di atas laju':'di bawah laju'}</span>`});
  h+=kpi({ic:ICON.car,bg:'var(--violet)',lbl:`Total Unit Terbayar (${lbl})`,val:F.int(tot.unit),sub:`<span class="pill flat">akumulasi s/d data terakhir</span>`});
  h+=kpi({ic:ICON.chart,bg:'var(--pink)',lbl:'Rata-rata Capaian Kasir',val:F.pct(S.avg),sub:`<span class="pill flat">thd target tahunan · ${S.nTarget} kasir</span>`});
  h+=kpi({ic:ICON.up,bg:'var(--ok)',lbl:'Kasir di Atas Rata-rata',val:S.above,sub:`<span class="pill up">≥ ${F.pct(S.avg)}</span>`});
  h+=kpi({ic:ICON.down,bg:'var(--rose)',lbl:'Kasir di Bawah Rata-rata',val:S.below,sub:`<span class="pill down">&lt; ${F.pct(S.avg)}</span>`});
  h+=`</div>`;

  const ins=Model.insight(year,basis);
  h+=`<div style="margin-top:20px"><div class="insight"><h3>${svg(ICON.bulb)} Ringkasan Analisis Otomatis</h3>${ins.map(l=>`<p>${l}</p>`).join('')}</div></div>`;

  // strip proyeksi akhir tahun
  const fc=Model.forecast(year,basis,null);
  if(fc && fc.ratio!=null){
    const fst=Model.status(fc.ratio); const fclr=fst.k==='ok'?'var(--ok)':fst.k==='good'?'var(--warn)':fst.k==='att'?'var(--att)':'var(--bad)';
    h+=`<div class="card pad" style="margin-top:16px;display:flex;gap:26px;flex-wrap:wrap;align-items:center;border-left:4px solid ${fclr}">
      <div style="display:flex;align-items:center;gap:10px"><div class="ic" style="width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:${fclr}">${svg(ICON.up,'')}</div>
        <div><div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.5px">Proyeksi Akhir Tahun</div>
        <div style="font-size:12.5px;font-weight:650;color:var(--ink-2)">Metode: <b>${fc.method==='seasonal'?'Pola musiman (tren bulanan tahun lalu)':'Linear (rata-rata hari kerja)'}</b></div></div></div>
      <div><div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.5px">Estimasi Realisasi</div><div style="font-size:20px;font-weight:800;letter-spacing:-.4px">${F.rp(fc.projected,true)}</div></div>
      <div><div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.5px">Capaian thd Target Kasir</div><div style="font-size:20px;font-weight:800;letter-spacing:-.4px;color:${fclr}">${F.pct(fc.ratio)}</div></div>
      <div><div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.5px">${fc.surplus>=0?'Surplus':'Defisit'} Proyeksi</div><div style="font-size:20px;font-weight:800;letter-spacing:-.4px" class="${fc.surplus>=0?'g-up':'g-down'}">${(fc.surplus>=0?'+':'−')+F.rp(Math.abs(fc.surplus),true).replace('Rp ','')}</div></div>
      <div style="font-size:11.5px;color:var(--muted);max-width:230px;line-height:1.5">${fc.method==='seasonal'?'Proyeksi memakai distribusi bulanan tahun lalu; bulan berjalan yang masih parsial tidak dijadikan dasar.':'Data tahun lalu belum lengkap 12 bulan — proyeksi sementara memakai laju hari kerja.'}</div>
    </div>`;
  }

  h+=secHead('Tren Realisasi',`${year} vs ${year-1} · per bulan`,true);
  h+=`<div class="two-col">`;
  h+=chartCard('c_trendPkb','Realisasi PKB Bulanan',`${year} vs ${year-1}`);
  h+=chartCard('c_trendUnit','Unit Terbayar Bulanan',`${year} vs ${year-1}`);
  h+=`</div>`;
  h+=`<div class="two-col" style="margin-top:16px">`;
  h+=chartCard('c_ach','Realisasi vs Target Bulanan',`${year} · target = bagian bulanan dari target tahunan`);
  h+=chartCard('c_pie','Kontribusi Tiap Kasir',`total PKB ${lbl}`,320);
  h+=`</div></div>`;
  v.innerHTML=h;

  const cur=Model.monthly(year,null), prev=Model.monthly(year-1,null); const labels=MON3.slice(1);
  Charts.make('c_trendPkb',{type:'line',data:{labels,datasets:[
    {label:''+year,data:cur.pkb.slice(1),borderColor:'#3b5bdb',backgroundColor:'rgba(59,91,219,.08)',fill:true,tension:.35,borderWidth:2.5,pointRadius:3,pointHoverRadius:5},
    {label:''+(year-1),data:prev.pkb.slice(1),borderColor:'#adb5bd',borderDash:[5,4],fill:false,tension:.35,borderWidth:2,pointRadius:2}
  ]},options:{plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.rp(c.parsed.y,true)}}},scales:{y:moneyAxis(),x:{grid:{display:false}}}}});
  Charts.make('c_trendUnit',{type:'bar',data:{labels,datasets:[
    {label:''+year,data:cur.unit.slice(1),backgroundColor:'#0ca678',borderRadius:5,maxBarThickness:18},
    {label:''+(year-1),data:prev.unit.slice(1),backgroundColor:'#c3e6d4',borderRadius:5,maxBarThickness:18}
  ]},options:{plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.int(c.parsed.y)+' unit'}}},scales:{y:{grid:{color:gridClr,drawBorder:false},ticks:{callback:v=>F.int(v)}},x:{grid:{display:false}}}}});
  const tgtM=[]; for(let m=1;m<=12;m++) tgtM.push(tKasir*Model.workingDaysInMonth(year,m)/Model.workingDaysYear(year));
  Charts.make('c_ach',{type:'bar',data:{labels,datasets:[
    {type:'bar',label:'Realisasi',data:cur.pkb.slice(1),backgroundColor:cur.pkb.slice(1).map((val,i)=>val>=tgtM[i]?'#2f9e44':val>=tgtM[i]*.85?'#f08c00':'#e03131'),borderRadius:5,maxBarThickness:22,order:2},
    {type:'line',label:'Target bulanan',data:tgtM,borderColor:'#141d38',borderWidth:2,pointRadius:0,tension:.2,order:1}
  ]},options:{plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+F.rp(c.parsed.y,true)}}},scales:{y:moneyAxis(),x:{grid:{display:false}}}}});
  const sorted=[...S.rows].filter(r=>r.pkb>0).sort((a,b)=>b.pkb-a.pkb);
  Charts.make('c_pie',{type:'doughnut',data:{labels:sorted.map(r=>r.name),datasets:[{data:sorted.map(r=>r.pkb),backgroundColor:sorted.map(r=>r.color),borderWidth:2,borderColor:'#fff',hoverOffset:6}]},
    options:{cutout:'58%',plugins:{legend:{position:'right',labels:{boxWidth:8,font:{size:10.5},padding:7}},tooltip:{callbacks:{label:c=>c.label+': '+F.rp(c.parsed,true)+' ('+F.pct(c.parsed/sorted.reduce((a,r)=>a+r.pkb,0))+')'}}}}});
},

/* ---------------- HALAMAN 2: KINERJA KASIR ---------------- */
kasir(v){
  const {year,basis}=UI.st; const mode=UI.st.kMode||'ytd';
  const headline=Model.headline(year,basis); const tKasir=Model.targetKasir(year,basis); const tEsamsat=Model.esamsatTarget(year,basis);
  if(mode==='month' && !UI.st.kMonth) UI.st.kMonth=Model.lastMonth(year)||12;
  const month=UI.st.kMonth;
  const kt=Model.kasirTable(year,basis, mode==='month'?{mode:'month',month}:{mode:'ytd'});
  const sorted=[...kt.rows].filter(r=>r.annual!=null).sort((a,b)=>(a.rank||999)-(b.rank||999));
  const lbl=UI.ytdLabel();

  let h=`<div class="page">`;
  // header target tahunan
  h+=`<div class="card pad" style="display:flex;gap:26px;flex-wrap:wrap;align-items:center;margin-bottom:16px">
      <div><div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.5px">Target Kasir (di luar e-Samsat)</div>
      <div style="font-size:22px;font-weight:800;letter-spacing:-.5px">${F.rp(tKasir,true)}</div></div>
      <div><div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.5px">Target UPTD Total (${BASIS[basis]})</div>
      <div style="font-size:22px;font-weight:800;letter-spacing:-.5px">${F.rp(headline,true)}</div></div>
      <div><div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.5px">Porsi e-Samsat</div>
      <div style="font-size:22px;font-weight:800;letter-spacing:-.5px;color:var(--amber)">${F.rp(tEsamsat,true)}</div></div>
      <div style="padding-left:26px;border-left:2px solid var(--line,#e5e9f2)"><div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.5px">Total Realisasi Kasir — ${mode==='month'?MONTHS[month]+' '+year:lbl}</div>
      <div style="font-size:22px;font-weight:800;letter-spacing:-.5px;color:var(--brand)">${F.rp(kt.totalPkb,true)}</div>
      ${tKasir>0?`<div style="font-size:11.5px;color:var(--muted);font-weight:600;margin-top:1px">${F.pct(kt.totalPkb/(tKasir*kt.frac))} dari target ${mode==='month'?'bulan':'s/d kini'} (${F.rp(tKasir*kt.frac,true)})</div>`:''}</div>
      <div style="margin-left:auto"><div class="fld" style="align-items:flex-end"><label>Tampilan</label>
        <div class="seg"><button class="${mode==='ytd'?'on':''}" onclick="UI.setKMode('ytd')">Kumulatif (s/d kini)</button>
        <button class="${mode==='month'?'on':''}" onclick="UI.setKMode('month')">Per Bulan</button></div></div></div>
      ${mode==='month'?`<div class="fld"><label>Bulan</label><select onchange="UI.st.kMonth=+this.value;UI.render()">${(()=>{let o='';for(let m=1;m<=12;m++)o+=`<option value="${m}" ${m==month?'selected':''}>${MONTHS[m]}</option>`;return o;})()}</select></div>`:''}
    </div>`;

  let cols;
  if(mode==='month'){
    h+=secHead(`Kinerja Kasir — ${MONTHS[month]} ${year}`,`Realisasi bulan ${MONTHS[month]} vs target bulan tersebut (bagian bulanan dari target tahunan). Growth dibanding ${MONTHS[month]} ${year-1}.`);
    cols=[
      {t:'#',num:true,val:r=>r.rank||999,cell:r=>r.rank==null?'<span class="rank">–</span>':`<span class="rank ${r.rank<=3?'r'+r.rank:''}">${r.rank}</span>`},
      {t:'Kasir',val:r=>r.name,cell:kasirCell},
      {t:'Target Bulan',num:true,val:r=>r.periodTarget||0,cell:r=>r.periodTarget!=null?F.rp(r.periodTarget,true):'<span class="g-flat">–</span>'},
      {t:'Realisasi Bulan',num:true,val:r=>r.pkb,cell:r=>'<b>'+F.rp(r.pkb,true)+'</b>'},
      {t:'Capaian Bulan',num:true,val:r=>r.capaianPeriod==null?-1:r.capaianPeriod,cell:r=>ratioC(r.capaianPeriod,r.status)},
      {t:'Selisih',num:true,val:r=>r.gap==null?0:r.gap,cell:r=>gapC(r.gap)},
      {t:'Kontribusi',num:true,val:r=>r.contrib,cell:contribCell},
      {t:'Growth PKB',num:true,val:r=>r.gPkb==null?-999:r.gPkb,cell:r=>growthCell(r.gPkb)},
      {t:'Growth Unit',num:true,val:r=>r.gUnit==null?-999:r.gUnit,cell:r=>growthCell(r.gUnit)},
      {t:'Status',val:r=>r.status.k,cell:r=>statCell(r.status)}
    ];
  }else{
    h+=secHead(`Kinerja Kasir — Kumulatif ${lbl}`,`Target = target tahunan APBD; Realisasi & Capaian = akumulasi s/d data terakhir. Status = posisi thd target seharusnya s/d kini (laju hari kerja).`);
    cols=[
      {t:'#',num:true,val:r=>r.rank||999,cell:r=>r.rank==null?'<span class="rank">–</span>':`<span class="rank ${r.rank<=3?'r'+r.rank:''}">${r.rank}</span>`},
      {t:'Kasir',val:r=>r.name,cell:kasirCell},
      {t:'Target Tahunan',num:true,val:r=>r.annual||0,cell:r=>r.annual!=null?F.rp(r.annual,true):'<span class="g-flat">tanpa target</span>'},
      {t:'Realisasi (s/d kini)',num:true,val:r=>r.pkb,cell:r=>'<b>'+F.rp(r.pkb,true)+'</b>'},
      {t:'Capaian Tahunan',num:true,val:r=>r.capaianAnnual==null?-1:r.capaianAnnual,cell:r=>ratioC(r.capaianAnnual,r.status)},
      {t:'Target s/d Kini',num:true,val:r=>r.periodTarget||0,cell:r=>r.periodTarget!=null?F.rp(r.periodTarget,true):'–'},
      {t:'Selisih vs s/d Kini',num:true,val:r=>r.gap==null?0:r.gap,cell:r=>gapC(r.gap)},
      {t:'Kontribusi',num:true,val:r=>r.contrib,cell:contribCell},
      {t:'Growth PKB',num:true,val:r=>r.gPkb==null?-999:r.gPkb,cell:r=>growthCell(r.gPkb)},
      {t:'Growth Unit',num:true,val:r=>r.gUnit==null?-999:r.gUnit,cell:r=>growthCell(r.gUnit)},
      {t:'Status',val:r=>r.status.k,cell:r=>statCell(r.status)}
    ];
  }
  const tools=`<span style="margin-left:auto;font-size:12px;color:var(--muted);font-weight:600">Klik baris untuk detail kasir</span>`;
  h+=Table.render('tblKasir',cols,sorted,{search:true,searchKey:r=>r.name+' '+r.code,onClick:'UI.openDetail',sort:{i:0,dir:1},tools,freeze:2});
  h+=`<div class="card pad" style="margin-top:16px;display:flex;gap:22px;flex-wrap:wrap;align-items:center;font-size:12.5px">
    <b style="font-weight:750">Status (thd target ${mode==='month'?'bulan':'s/d kini'}):</b>
    ${statCell({cls:'st-ok',t:'Sesuai Laju ≥ 100%'})}${statCell({cls:'st-good',t:'Sedikit di Bawah 85–99%'})}
    ${statCell({cls:'st-att',t:'Perlu Perhatian 70–84%'})}${statCell({cls:'st-bad',t:'Perlu Pembinaan < 70%'})}</div>`;
  h+=`</div>`; v.innerHTML=h;
}

};
