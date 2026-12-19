/* =========================================================================
   UI LAYER
   ========================================================================= */
const ICON={
  dash:'<path d="M3 13h8V3H3zM13 21h8V8h-8zM13 3v3h8V3zM3 21h8v-6H3z"/>',
  users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  compare:'<path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
  cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  chart:'<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  alert:'<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  money:'<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  pct:'<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  car:'<path d="M5 17H3v-5l2-5h14l2 5v5h-2M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M5 17h10"/>',
  up:'<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
  scale:'<path d="M12 3v18M5 7l-3 6h6zM19 7l-3 6h6zM3 21h18"/>',
  down:'<path d="M23 18l-9.5-9.5-5 5L1 6"/><path d="M17 18h6v-6"/>',
  crown:'<path d="M2 20h20M3 17l2-9 5 5 2-8 2 8 5-5 2 9z"/>',
  trophy:'<path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4M6 5h12v6a6 6 0 0 1-12 0zM12 17v4M8 21h8"/>',
  imp:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  exp:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  print:'<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/>',
  img:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
  bulb:'<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  search:'<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
  back:'<path d="M19 12H5M12 19l-7-7 7-7"/>',
  check:'<path d="M20 6L9 17l-5-5"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  wifi:'<path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/>'
};
function svg(p,cls){ return `<svg class="${cls||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`; }

/* ---------- Toast ---------- */
const Toast={
  show(msg,type,ms){ const el=document.createElement('div'); el.className='tst '+(type||'');
    const ic=type==='ok'?ICON.check:type==='err'?ICON.alert:type==='warn'?ICON.alert:ICON.bulb;
    el.innerHTML=svg(ic)+`<span>${msg}</span>`;
    document.getElementById('toast').appendChild(el);
    setTimeout(()=>{el.style.transition='opacity .3s,transform .3s';el.style.opacity='0';el.style.transform='translateY(10px)';
      setTimeout(()=>el.remove(),300);},ms||3500);
  }
};

/* ---------- Chart helpers ---------- */
if(window.Chart){
  Chart.defaults.font.family="'Plus Jakarta Sans',system-ui,sans-serif";
  Chart.defaults.font.size=12; Chart.defaults.color='#7a8699';
  Chart.defaults.plugins.legend.labels.usePointStyle=true;
  Chart.defaults.plugins.legend.labels.boxWidth=8;
  Chart.defaults.plugins.legend.labels.padding=14;
  Chart.defaults.plugins.tooltip.backgroundColor='#141d38';
  Chart.defaults.plugins.tooltip.padding=11;
  Chart.defaults.plugins.tooltip.cornerRadius=9;
  Chart.defaults.plugins.tooltip.titleFont={weight:'700',size:12.5};
  Chart.defaults.plugins.tooltip.bodyFont={size:12};
  Chart.defaults.plugins.tooltip.boxPadding=5;
  Chart.defaults.maintainAspectRatio=false;
}
const Charts={ reg:{},
  make(id,cfg){ this.destroy(id); const c=document.getElementById(id); if(!c) return;
    this.reg[id]=new Chart(c.getContext('2d'),cfg); return this.reg[id]; },
  destroy(id){ if(this.reg[id]){ this.reg[id].destroy(); delete this.reg[id]; } },
  destroyAll(){ Object.keys(this.reg).forEach(id=>this.destroy(id)); }
};
const gridClr='#eef1f7';
function moneyAxis(){ return {grid:{color:gridClr,drawBorder:false},ticks:{callback:v=>F.rp(v,true).replace('Rp ','')}}; }

/* =========================================================================
   UI CONTROLLER
   ========================================================================= */
const UI={
  st:{page:'exec',year:null,basis:'murni',detail:null,kMode:'ytd',kMonth:0,dMonth:0},
  pages:[
    {id:'exec',t:'Executive Dashboard',s:'Ringkasan kinerja UPTD',ic:ICON.dash,grp:'Monitoring'},
    {id:'kasir',t:'Kinerja Kasir',s:'Tabel monitoring & ranking',ic:ICON.users,grp:'Monitoring'},
    {id:'daily',t:'Monitoring Harian',s:'Kondisi per hari berjalan',ic:ICON.cal,grp:'Monitoring'},
    {id:'esamsat',t:'Capaian e-Samsat',s:'Kanal daring · tahun ini vs lalu',ic:ICON.wifi,grp:'Monitoring'},
    {id:'uptd',t:'Perbandingan UPTD',s:'Realisasi PKB & BBNKB per UPTD',ic:ICON.scale,grp:'Monitoring'},
    {id:'compare',t:'Perbandingan Tahun',s:'2025 vs 2026 per kasir',ic:ICON.compare,grp:'Analisis'},
    {id:'analysis',t:'Analisis Kasir',s:'Top, bottom, pertumbuhan',ic:ICON.chart,grp:'Analisis'},
    {id:'warning',t:'Early Warning',s:'Peringatan otomatis',ic:ICON.alert,grp:'Analisis'}
  ],

  async init(){
    const live=await Live.detect();
    if(live){ const base=await Live.loadBase(); Store.bootLive(base); } else Store.boot();
    const ys=Model.years(); this.st.year=ys.includes(2026)?2026:ys[ys.length-1];
    if(!Model.hasBasis(this.st.year,'murni')){ const b=Model.basesFor(this.st.year); if(b.length) this.st.basis=b[0]; }
    this.st.kMonth=Model.lastMonth(this.st.year)||12;
    this.renderNav(); this.renderFilters(); this.render();
    setTimeout(()=>document.getElementById('loader').classList.add('hide'),350);
    if(live) Live.start();
  },
  toggleSide(){ document.getElementById('side').classList.toggle('open'); document.getElementById('scrim').classList.toggle('on'); },
  closeSide(){ document.getElementById('side').classList.remove('open'); document.getElementById('scrim').classList.remove('on'); },

  renderNav(){
    const grps={}; this.pages.forEach(p=>{(grps[p.grp]=grps[p.grp]||[]).push(p);});
    let h='';
    for(const g in grps){ h+=`<div class="nav-lbl">${g}</div>`;
      grps[g].forEach(p=>{ h+=`<a class="nav-item ${this.st.page===p.id?'on':''}" onclick="UI.go('${p.id}')">${svg(p.ic)}<span>${p.t}</span></a>`; }); }
    h+=`<div class="nav-lbl">Data</div>`;
    h+=`<a class="nav-item" onclick="Data.openImport()">${svg(ICON.imp)}<span>Impor Data</span></a>`;
    h+=`<a class="nav-item" onclick="Data.openExport()">${svg(ICON.exp)}<span>Ekspor & Cetak</span></a>`;
    if(!Live.on) h+=`<a class="nav-item" onclick="Data.openBackup()">${svg(ICON.save)}<span>Backup & Restore</span></a>`;
    if(!Live.on) h+=`<a class="nav-item" onclick="Data.openSettings()">${svg(ICON.gear)}<span>Pengaturan</span></a>`;
    document.getElementById('nav').innerHTML=h;
  },

  renderFilters(){
    const ys=Model.years();
    const bs=Model.basesFor(this.st.year);
    const hasMurni=bs.includes('murni'), hasPer=bs.includes('perubahan');
    let h='';
    h+=`<div class="fld"><label>Tahun</label><select onchange="UI.setYear(this.value)">`+
       ys.map(y=>`<option value="${y}" ${y==this.st.year?'selected':''}>${y}</option>`).join('')+`</select></div>`;
    h+=`<div class="fld"><label>Basis Target</label><div class="seg">`+
       `<button class="${this.st.basis==='murni'?'on':''}" ${hasMurni?'':'disabled'} onclick="UI.setBasis('murni')">Murni</button>`+
       `<button class="${this.st.basis==='perubahan'?'on':''}" ${hasPer?'':'disabled'} onclick="UI.setBasis('perubahan')">Perubahan</button>`+
       `</div></div>`;
    document.getElementById('filters').innerHTML=h;
  },
  ytdMonths(){ return Model.ytdMonths(this.st.year); },
  ytdLabel(){ return Model.ytdLabel(this.st.year); },

  setYear(y){ this.st.year=+y; const bs=Model.basesFor(this.st.year);
    if(!bs.includes(this.st.basis)) this.st.basis=bs[0]||'murni';
    this.st.kMonth=Model.lastMonth(this.st.year)||12; this.st.dMonth=0;
    this.renderFilters(); this.render(); },
  setBasis(b){ if(!Model.hasBasis(this.st.year,b)) return; this.st.basis=b; this.renderFilters(); this.render(); },
  setKMode(m){ this.st.kMode=m; if(m==='month'&&!this.st.kMonth) this.st.kMonth=Model.lastMonth(this.st.year)||12; this.render(); },
  go(id){ this.st.page=id; this.st.detail=null; this.closeSide(); this.renderNav(); this.renderFilters(); this.render(); },
  setEsView(x){ const el=document.getElementById('view'), t=el.scrollTop; this.st.esView=x; this.render(); el.scrollTop=t; },
  setEsMonth(m){ const el=document.getElementById('view'), t=el.scrollTop; this.st.esMonth=+m; this.st.esView='harian'; this.render(); el.scrollTop=t; },
  setPb(k,x){ const el=document.getElementById('view'), t=el.scrollTop; this.st[k]=(k==='pbJenis'||x==='prev'||x==='none')?x:+x; this.render(); el.scrollTop=t; },
  setEsMetric(k){ const el=document.getElementById('view'), t=el.scrollTop; this.st.esMetric=k; this.render(); el.scrollTop=t; },
  setDtMonth(m){ const v=document.getElementById('view'); const t=v.scrollTop; this.st.dtMonth=m; this.render(); v.scrollTop=t; },
  openDetail(code){ this.st.dtMonth=0; this.st.detail=code; this.st.page='detail'; this.renderNav(); this.renderFilters(); this.render(); },

  render(){
    Charts.destroyAll();
    const p=this.pages.find(x=>x.id===this.st.page);
    const meta = this.st.page==='detail'? {t:'Detail Kasir',s:Model.name(this.st.detail)} : (p||{t:'',s:''});
    document.getElementById('pageTitle').firstChild.textContent=meta.t;
    document.getElementById('pageSub').textContent=meta.s;
    const v=document.getElementById('view');
    if(!Model.years().length){ v.innerHTML=this.emptyState(); return; }
    const fn={exec:Pages.exec,kasir:Pages.kasir,daily:Pages.daily,esamsat:Pages.esamsat,uptd:Pages.uptd,compare:Pages.compare,
              analysis:Pages.analysis,warning:Pages.warning,detail:Pages.detail}[this.st.page];
    v.scrollTop=0;
    const fb=document.getElementById('filters'); if(fb) fb.style.display=(this.st.page==='uptd')?'none':'';
    fn.call(Pages,v);
  },
  emptyState(){ return `<div class="empty">${svg(ICON.file)}<b>Belum ada data</b><span>Impor file Excel realisasi & target untuk memulai.</span>
    <div style="margin-top:18px"><button class="btn btn-primary" onclick="Data.openImport()">${svg(ICON.imp)} Impor Data</button></div></div>`; }
};

/* =========================================================================
   TABEL INTERAKTIF (sortable + searchable) — pengganti DataTables, ringan
   ========================================================================= */
const Table={
  reg:{},
  render(id,cols,rows,opt){
    opt=opt||{};
    this.reg[id]={cols,rows,opt,sort:opt.sort||{i:null,dir:1},q:''};
    return `<div class="tbl-wrap" id="${id}_wrap">
      ${opt.search!==false?`<div class="tbl-tools"><div class="search">${svg(ICON.search)}
        <input placeholder="${opt.searchPlaceholder||'Cari kasir…'}" oninput="Table.search('${id}',this.value)"></div>
        ${opt.tools||''}</div>`:''}
      <div class="tbl-scroll"><table class="dt${opt.freeze===2?' freeze2':''}" id="${id}_t"><thead>${this._head(id)}</thead><tbody>${this._body(id)}</tbody></table></div></div>`;
  },
  _head(id){ const r=this.reg[id];
    return '<tr>'+r.cols.map((c,i)=>{
      const cls=(c.num?'num ':'')+(r.sort.i===i?(r.sort.dir>0?'sort-a':'sort-d'):'');
      const arr=r.sort.i===i?(r.sort.dir>0?'▲':'▼'):'▲▼';
      return `<th class="${cls}" onclick="Table.sort('${id}',${i})">${c.t}<span class="arr">${arr}</span></th>`;
    }).join('')+'</tr>'; },
  _body(id){ const r=this.reg[id]; let rows=r.rows;
    if(r.q){ const q=r.q.toLowerCase(); rows=rows.filter(row=>(r.opt.searchKey?r.opt.searchKey(row):'').toLowerCase().includes(q)); }
    if(r.sort.i!=null){ const c=r.cols[r.sort.i]; const key=c.sortVal||c.val;
      rows=[...rows].sort((a,b)=>{ let x=key(a),y=key(b);
        if(x==null)x=-Infinity; if(y==null)y=-Infinity;
        if(typeof x==='string')return r.sort.dir*x.localeCompare(y);
        return r.sort.dir*(x-y); }); }
    if(!rows.length) return `<tr><td colspan="${r.cols.length}" style="text-align:center;padding:30px;color:var(--muted)">Tidak ada data yang cocok.</td></tr>`;
    return rows.map(row=>{ const clk=r.opt.onClick?`class="clk" onclick="${r.opt.onClick}('${row.code}')"`:'';
      return `<tr ${clk}>`+r.cols.map(c=>`<td class="${c.num?'num':''}">${c.cell(row)}</td>`).join('')+'</tr>'; }).join('');
  },
  sort(id,i){ const r=this.reg[id]; if(r.sort.i===i)r.sort.dir*=-1; else{r.sort.i=i;r.sort.dir=r.cols[i].num?-1:1;}
    document.querySelector(`#${id}_t thead`).innerHTML=this._head(id);
    document.querySelector(`#${id}_t tbody`).innerHTML=this._body(id); },
  search(id,q){ this.reg[id].q=q; document.querySelector(`#${id}_t tbody`).innerHTML=this._body(id); }
};

/* helper cell renderers */
function kasirCell(row){ return `<div class="kasir-cell"><span class="kasir-dot" style="background:${row.color}"></span>
  <div><b>${row.name}</b> <span class="code">${row.code}</span></div></div>`; }
function statCell(s){ return `<span class="stat ${s.cls}"><span class="d"></span>${s.t}</span>`; }
function growthCell(g){ if(g==null)return '<span class="g-flat">–</span>';
  const c=g>0.001?'g-up':g<-0.001?'g-down':'g-flat'; const a=g>0.001?'▲':g<-0.001?'▼':'▬';
  return `<span class="${c}">${a} ${F.gpct(g)}</span>`; }
function ratioCell(r){ if(r.ratio==null)return '<span class="g-flat">–</span>';
  const clr=r.status.k==='ok'?'var(--ok)':r.status.k==='good'?'var(--warn)':r.status.k==='att'?'var(--att)':'var(--bad)';
  const w=Math.min(100,r.ratio*100);
  return `<span class="minibar"><span style="width:${w}%;background:${clr}"></span></span><b>${F.pct(r.ratio)}</b>`; }
function contribCell(r){ const w=Math.min(100,r.contrib*100*3);
  return `<span class="minibar"><span style="width:${w}%;background:var(--brand-2)"></span></span>${F.pct(r.contrib)}`; }
function ratioC(ratio,status){ if(ratio==null)return '<span class="g-flat">–</span>';
  const clr=status.k==='ok'?'var(--ok)':status.k==='good'?'var(--warn)':status.k==='att'?'var(--att)':'var(--bad)';
  return `<span class="minibar"><span style="width:${Math.min(100,ratio*100)}%;background:${clr}"></span></span><b>${F.pct(ratio)}</b>`; }
function gapC(gap){ if(gap==null)return '–';
  return `<span class="${gap>=0?'g-up':'g-down'}">${gap>=0?'+':'−'}${F.rp(Math.abs(gap),true).replace('Rp ','')}</span>`; }

/* KPI builder */
function kpi(o){ return `<div class="kpi">
  <div class="ic" style="background:${o.bg||'var(--brand)'}">${svg(o.ic)}</div>
  <div class="accent" style="background:${o.bg||'var(--brand)'}"></div>
  <div class="lbl">${o.lbl}</div>
  <div class="val">${o.val}</div>
  ${o.sub?`<div class="sub">${o.sub}</div>`:''}
  ${o.bar!=null?`<div class="pbar"><span style="width:${Math.min(100,o.bar)}%;background:${o.barClr||'var(--brand)'}"></span></div>`:''}
</div>`; }
function secHead(t,hint,mt){ return `<div class="sec-head ${mt?'mt':''}"><h2>${t}</h2>${hint?`<span class="hint">${hint}</span>`:''}</div>`; }
function chartCard(id,title,sub,h){ return `<div class="card"><div class="card-h"><h3>${title}</h3>${sub?`<span class="sub">· ${sub}</span>`:''}</div>
  <div class="chart-box"><div class="chart-canvas" style="height:${h||280}px"><canvas id="${id}"></canvas></div></div></div>`; }
