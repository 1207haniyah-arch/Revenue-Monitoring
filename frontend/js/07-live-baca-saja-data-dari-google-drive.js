/* =============== LIVE (baca-saja, data dari Google Drive) =============== */
const Live={
  on:false, cfg:null, timer:null, busy:false,
  async detect(){
    if(window.__LIVE_CFG__&&window.__LIVE_CFG__.live&&window.__LIVE_CFG__.url){ this.cfg=window.__LIVE_CFG__; this.on=true; return true; }
    try{ const r=await fetch('config.json',{cache:'no-store'}); if(!r.ok) return false;
      const c=await r.json(); if(!c||!c.live||!c.url) return false; this.cfg=c; this.on=true; return true; }
    catch(e){ return false; } },
  async loadBase(){
    if(window.__LIVE_DATA__&&window.__LIVE_DATA__.realisasi) return window.__LIVE_DATA__;
    try{ const r=await fetch(this.cfg.data||'data.json',{cache:'no-store'}); if(!r.ok) return null;
      const d=await r.json(); return (d&&d.realisasi)?d:null; }catch(e){ return null; } },
  stamp(t){ this._base=t; this._paintStamp(); },
  _paintStamp(){ const el=document.getElementById('liveStamp'); if(el) el.innerHTML=(this._base||'')+[this.esNote,this.pbNote].filter(Boolean).map(n=>'<br><span style="opacity:.85;color:#ffb3b3">'+String(n).replace(/</g,'&lt;')+'</span>').join(''); },
  async _get(url,ms){
    const ac=new AbortController(), tm=setTimeout(()=>ac.abort(),ms);
    try{ const res=await fetch(url,{redirect:'follow',signal:ac.signal});
      const tx=await res.text(); let j; try{ j=JSON.parse(tx); }catch(e){ throw new Error('Google mengirim halaman, bukan data (cek akses "Anyone" & Deploy versi baru)'); }
      if(j.error) throw new Error(j.error); return j; }
    finally{ clearTimeout(tm); } },
  /* ---- cache di perangkat: dashboard langsung tampil dengan data terakhir, lalu diperbarui di latar ---- */
  _cacheLoad(){ try{ const o=JSON.parse(localStorage.getItem(LIVE_CACHE_KEY)||'null'); return (o&&o.months)?o:null; }catch(e){ return null; } },
  _cacheSave(c){ try{ localStorage.setItem(LIVE_CACHE_KEY,JSON.stringify(c)); }catch(e){ try{ localStorage.removeItem(LIVE_CACHE_KEY); }catch(_){} } },
  _applyRows(rows){
    const ms=new Set(rows.map(x=>x.y+'|'+x.m));    // bulan dari Drive menggantikan seluruh data bulan itu (cegah hitungan ganda)
    Store.db.realisasi=Store.db.realisasi.filter(x=>!ms.has(x.y+'|'+x.m));
    Store.upsertRealisasi(rows); },
  _initView(){
    const ys=Model.years(); if(!ys.includes(UI.st.year)) UI.st.year=ys[ys.length-1];
    if(!this._first){ this._first=true; UI.st.kMonth=Model.lastMonth(UI.st.year)||12; const dm=Model.hasDaily?(()=>{for(let m=12;m>=1;m--) if(Model.hasDaily(UI.st.year,m)) return m; return 0;})():0; if(dm) UI.st.dMonth=dm; } },
  _esCacheLoad(){ try{ const o=JSON.parse(localStorage.getItem(LIVE_ES_KEY)||'null'); return (o&&o.rows)?o:null; }catch(e){ return null; } },
  showCached(){
    const c=this._cacheLoad(), ec=this._esCacheLoad(), pc=this._pbCacheLoad();
    let n=0; if(c) Object.keys(c.months).forEach(k=>{ const m=c.months[k]; if(m&&m.rows&&m.rows.length){ this._applyRows(m.rows); n++; } });
    let ne=0; if(ec&&ec.rows.length){ Store.db.esamsatDaily=ec.rows; ne=1; }
    if(pc&&pc.snaps.length) Store.db.pbSnaps=pc.snaps;
    if(!n&&!ne) return false;
    this._initView(); UI.renderFilters(); UI.render();
    const ts=(c&&c.ts)||(ec&&ec.ts);
    this.stamp('Menampilkan data tersimpan'+(ts?'<br><span style="opacity:.7">'+new Date(ts).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' · memperbarui…</span>':''));
    return n>0; },
  async _get(url,ms){
    const ac=new AbortController(), tm=setTimeout(()=>ac.abort(),ms);
    try{ const res=await fetch(url,{redirect:'follow',signal:ac.signal});
      const tx=await res.text(); let j; try{ j=JSON.parse(tx); }catch(e){ throw new Error('Google mengirim halaman, bukan data (cek akses "Anyone" & Deploy versi baru)'); }
      if(j.error) throw new Error(j.error); return j; }
    finally{ clearTimeout(tm); } },
  _pbCacheLoad(){ try{ const o=JSON.parse(localStorage.getItem(LIVE_PB_KEY)||'null'); return (o&&o.snaps)?o:null; }catch(e){ return null; } },
  async pullPb(){
    if(this._pbBusy) return; this._pbBusy=true;
    const c=this.cfg, q=new URLSearchParams(); if(c.token) q.set('t',c.token); q.set('pb','1');
    const url=c.url+(c.url.includes('?')?'&':'?')+q.toString();
    try{
      const j=await this._get(url,150000);
      if(!Array.isArray(j.snaps)) throw new Error('skrip Apps Script belum diperbarui (Deploy → New version)');
      if(!j.snaps.length){ const g=(j.diag||[])[0]; throw new Error('file "Perbandingan Realisasi UPTD" tidak ditemukan'+(g&&g.error?' — '+g.error:'')); }
      const snaps=j.snaps.filter(s=>s&&s.y&&s.m&&s.d);
      const changed=JSON.stringify(snaps)!==JSON.stringify(Store.db.pbSnaps||[]);
      Store.db.pbSnaps=snaps;
      try{ localStorage.setItem(LIVE_PB_KEY,JSON.stringify({snaps:snaps,ts:Date.now()})); }catch(e){}
      this.pbNote=''; this._paintStamp();
      if(changed&&UI.st.page==='uptd'){ const el=document.getElementById('view'), t=el?el.scrollTop:0; UI.render(); if(el) el.scrollTop=t; }
    }catch(err){ console.warn('Live perbandingan UPTD gagal',err);
      const why=(err&&err.name==='AbortError')?'waktu habis':String((err&&err.message)||err).slice(0,80);
      this.pbNote='Perbandingan UPTD: '+why; this._paintStamp(); if(UI.st.page==='uptd'&&!Model.hasPb()) UI.render(); }
    finally{ this._pbBusy=false; }
  },
  async pullEs(){
    if(this._esBusy) return; this._esBusy=true;
    const c=this.cfg, q=new URLSearchParams(); if(c.token) q.set('t',c.token); q.set('es','1');
    const url=c.url+(c.url.includes('?')?'&':'?')+q.toString();
    try{
      const j=await this._get(url,150000);
      if(!Array.isArray(j.rows)) throw new Error('skrip Apps Script belum diperbarui (Deploy → New version)');
      if(!j.rows.length){ const g=(j.diag||[])[0]; throw new Error('tidak ada file e-Samsat di folder'+(g&&g.error?' — '+g.error:'')); }
      const rows=j.rows.filter(r=>r&&r.y&&r.m&&r.d);
      const changed=JSON.stringify(rows)!==JSON.stringify(Store.db.esamsatDaily||[]);
      Store.db.esamsatDaily=rows;
      try{ localStorage.setItem(LIVE_ES_KEY,JSON.stringify({rows:rows,ts:Date.now()})); }catch(e){}
      this.esNote=''; this._paintStamp();
      if(changed){ const el=document.getElementById('view'), t=el?el.scrollTop:0; this._initView(); UI.renderFilters(); UI.render(); if(el) el.scrollTop=t; }
    }catch(err){ console.warn('Live e-Samsat gagal',err);
      const why=(err&&err.name==='AbortError')?'waktu habis':String((err&&err.message)||err).slice(0,80);
      this.esNote='e-Samsat: '+why; this._paintStamp(); }
    finally{ this._esBusy=false; }
  },
  async pull(){
    if(this.busy) return; this.busy=true; this.pullEs(); this.pullPb();
    const c=this.cfg, q=new URLSearchParams(); if(c.token) q.set('t',c.token);
    const mk=(extra)=>{ const u=new URLSearchParams(q); Object.keys(extra||{}).forEach(k=>u.set(k,extra[k]));
      return c.url+(c.url.includes('?')?'&':'?')+u.toString(); };
    const hadCache=!!this._shown;       // data tersimpan sudah tampil -> cukup perbarui diam-diam
    let ok=0, gagal=0, last=null, changed=false;
    try{
      if(!hadCache) this.stamp('Memuat daftar bulan…');
      const dl=await this._get(mk(),150000);
      if(dl.files&&!dl.months){   // skrip Apps Script versi lama (belum di-deploy ulang): semua bulan sekaligus
        const r=Data._parseRealisasiSheets(Data._driveToSheets(dl));
        if(!r.rows.length) throw new Error('tidak ada baris valid');
        this._applyRows(r.rows); this._initView(); UI.renderFilters(); UI.render();
        const w0=new Date(dl.generated||Date.now());
        this.stamp('Live dari Google Drive<br><span style="opacity:.7">diperbarui '+w0.toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' · skrip lama, mohon Deploy versi baru</span>');
        return;
      }
      const months=(dl.months||[]).slice().sort((a,b)=>(b.year-a.year)||(b.month-a.month));   // bulan terbaru dulu
      if(!months.length){
        const g=(dl.diag||[])[0]; console.warn('Live: daftar kosong',dl.diag);
        throw new Error('tidak ada file bulanan di folder'+(g?(g.error?' — '+g.error:' ('+(g.nama||'folder')+': '+g.total+' file, '+g.sheets+' Google Sheets)'):'')); }
      const cache=this._cacheLoad()||{months:{}}; let done=0, idx=0;
      const one=async(mo)=>{
        try{
          const j=await this._get(mk({m:mo.key}),150000);
          const r=Data._parseRealisasiSheets(Data._driveToSheets(j));
          if(!r.rows.length) throw new Error('tidak ada baris valid');
          const sig=JSON.stringify(r.rows), old=cache.months[mo.key];
          if(!old||old.sig!==sig||!hadCache){ this._applyRows(r.rows); changed=true; }
          cache.months[mo.key]={rows:r.rows,sig:sig};
          ok++; last=j.generated||last;
          if(!hadCache){ this._initView(); UI.renderFilters(); UI.render(); }   // belum ada tampilan sebelumnya: tampil bertahap
        }catch(err){ gagal++; console.warn('Live: bulan '+mo.key+' gagal',err); }
        done++; if(!hadCache) this.stamp('Memuat '+done+'/'+months.length+' bulan…');
      };
      const worker=async()=>{ while(idx<months.length){ const mo=months[idx++]; await one(mo); } };
      await Promise.all([worker(),worker(),worker(),worker()]);        // 4 bulan sekaligus
      if(!ok) throw new Error('semua bulan gagal dibaca');
      // bulan yang sudah tidak ada di Drive dibuang dari cache
      const ada=new Set(months.map(m=>m.key)); Object.keys(cache.months).forEach(k=>{ if(!ada.has(k)) delete cache.months[k]; });
      cache.ts=Date.now(); this._cacheSave(cache);
      if(hadCache&&changed){ this._initView(); UI.renderFilters(); UI.render(); }
      this._shown=true;
      const w=new Date(last||Date.now());
      this.stamp('Live dari Google Drive<br><span style="opacity:.7">diperbarui '+w.toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+(gagal?' · '+gagal+' bulan gagal':'')+'</span>');
    }catch(err){ console.warn('Live gagal',err);
      const why=(err&&err.name==='AbortError')?'waktu habis':String((err&&err.message)||err).slice(0,70);
      this.stamp('Gagal memuat Drive<br><span style="opacity:.8">'+why.replace(/</g,'&lt;')+'</span>'); }
    finally{ this.busy=false; }
  },
  start(){ this._shown=this.showCached(); this.pull(); this.timer=setInterval(()=>this.pull(),5*60*1000);
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden) this.pull(); }); }
};
