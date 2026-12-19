/* =========================================================================
   DATA MODULE — impor, ekspor, backup/restore, pengaturan
   ========================================================================= */
const MON_NAMES=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const MON_MAP={januari:1,februari:2,febuari:2,maret:3,april:4,mei:5,juni:6,juli:7,
  agustus:8,september:9,oktober:10,nopember:11,november:11,desember:12};

const Modal={
  open(html){ const o=document.getElementById('overlay'); o.innerHTML=html; o.classList.add('on');
    o.onclick=e=>{ if(e.target===o) Modal.close(); }; },
  close(){ const o=document.getElementById('overlay'); o.classList.remove('on'); o.innerHTML=''; }
};
function dl(blob,name){ const u=URL.createObjectURL(blob); const a=document.createElement('a');
  a.href=u; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(u),1500); }

const Data={
  _pending:null, // {type:'realisasi'|'target', rows, meta}

  /* =============== IMPOR =============== */
  openImport(initTab){ UI.closeSide();
    Modal.open(`<div class="modal"><div class="modal-h"><div class="mic" style="background:var(--brand)">${svg(ICON.imp)}</div>
      <h3>Impor Data</h3><button class="x" onclick="Modal.close()">✕</button></div>
      <div class="modal-b">
        <div class="seg" style="width:100%;margin-bottom:16px">
          <button class="on" id="tabReal" style="flex:1" onclick="Data.impTab('real')">Realisasi</button>
          <button id="tabTgt" style="flex:1" onclick="Data.impTab('tgt')">Target</button>
          <button id="tabEs" style="flex:1" onclick="Data.impTab('es')">e-Samsat</button>
        </div>
        <div id="impReal">
          <div class="drop" id="dropReal">${svg(ICON.file)}<b>Pilih atau seret file Excel realisasi</b>
            <p>Format bulanan (sheet "Januari 2026", dst) atau harian. Kolom: Kasir · Unit · PKB · Denda.</p>
            <input type="file" id="fileReal" accept=".xlsx,.xls" style="display:none">
            <button class="btn btn-primary" style="margin-top:12px" onclick="document.getElementById('fileReal').click()">${svg(ICON.imp)} Pilih File</button>
          </div>
          <div class="note" style="margin-top:14px;background:#f0f7ff;border:1px solid #cfe3fb">
            <b>Sinkron dari Google Drive</b> — membaca otomatis file "Realisasi PKB &lt;BULAN&gt; 2026" (satu sheet per tanggal).
            <div class="field" style="margin-top:10px"><label>URL Web App (Apps Script)</label>
              <input id="syncUrl" class="inp" style="width:100%" placeholder="https://script.google.com/macros/s/.../exec" value="${(this._syncCfg().url||'').replace(/"/g,'&quot;')}"></div>
            <div style="display:flex;gap:12px">
              <div class="field" style="flex:1"><label>Kode akses</label>
                <input id="syncToken" class="inp" style="width:100%" type="password" value="${(this._syncCfg().token||'').replace(/"/g,'&quot;')}"></div>
              <div class="field" style="flex:1"><label>Bulan</label>
                <select id="syncMonth" class="inp" style="width:100%"><option value="">Semua bulan</option>${MON_NAMES.map((n,i)=>`<option value="${i+1}" ${i+1===(new Date().getMonth()+1)?'selected':''}>${n}</option>`).join('')}</select></div>
            </div>
            <button class="btn btn-primary" id="btnSync" style="width:100%;margin-top:6px" onclick="Data.syncDrive()">${svg(ICON.imp)} Sinkron dari Drive</button>
          </div>
          <div class="note" style="margin-top:14px"><b>Aturan:</b> data dengan bulan/tanggal & kasir yang sama akan <b>diperbarui</b>, bukan digandakan. Nama sheet menentukan bulan & tahun. Baris "TOTAL" diabaikan otomatis.</div>
        </div>
        <div id="impTgt" style="display:none">
          <div class="field"><label>Tahun anggaran</label>
            <select id="tgtYear" class="inp" style="width:100%">${(()=>{let o='';const cy=new Date().getFullYear();for(let y=2024;y<=cy+2;y++)o+=`<option value="${y}" ${y===2026?'selected':''}>${y}</option>`;return o;})()}</select></div>
          <div class="field"><label>Basis anggaran</label>
            <div class="seg" style="width:100%"><button class="on" id="bMurni" style="flex:1" onclick="Data.pickBasis('murni')">APBD Murni</button>
            <button id="bPer" style="flex:1" onclick="Data.pickBasis('perubahan')">APBD Perubahan</button></div></div>
          <div class="drop" id="dropTgt">${svg(ICON.target)}<b>Pilih file Excel target per-kasir</b>
            <p>Kolom "Kode" + "Target Rp". Headline UPTD (bila ada) terbaca otomatis.</p>
            <input type="file" id="fileTgt" accept=".xlsx,.xls" style="display:none">
            <button class="btn btn-primary" style="margin-top:12px" onclick="document.getElementById('fileTgt').click()">${svg(ICON.imp)} Pilih File</button>
          </div>
          <div class="note" style="margin-top:14px">Impor target APBD Perubahan sebagai basis terpisah — nanti bisa diaktifkan lewat toggle <b>Basis Target</b> di header tanpa menghapus versi Murni.</div>
          <div style="text-align:center;margin-top:12px"><button class="btn btn-ghost" id="btnTgtManual" onclick="Data.toggleTgtManual()">Isi target manual (tanpa file)</button></div>
          <div id="tgtManual" style="display:none;margin-top:12px">
            <div class="field"><label>Target UPTD total — headline (opsional, Rp)</label>
              <input id="tgtHeadline" class="inp" style="width:100%" inputmode="numeric" placeholder="mis. 230404000000"></div>
            <div style="max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:10px">
              <table style="width:100%;border-collapse:collapse;font-size:13px" id="tgtManualTbl"></table></div>
            <button class="btn btn-primary" style="width:100%;margin-top:12px" onclick="Data.saveTgtManual()">${svg(ICON.check)} Simpan Target Manual</button>
            <div class="note" style="margin-top:10px">Isi target tahunan per kasir (Rp). Kosongkan yang tidak diubah. Tahun & basis mengikuti pilihan di atas.</div>
          </div>
        </div>
        <div id="impEs" style="display:none">
          <div style="display:flex;gap:12px">
            <div class="field" style="flex:1"><label>Tahun</label>
              <select id="esYear" class="inp" style="width:100%">${(()=>{let o='';const cy=new Date().getFullYear();for(let y=2024;y<=cy+2;y++)o+=`<option value="${y}" ${y===2026?'selected':''}>${y}</option>`;return o;})()}</select></div>
            <div class="field" style="flex:1"><label>Target e-Samsat (opsional, Rp)</label>
              <input id="esTarget" class="inp" style="width:100%" placeholder="mis. 16360000000" inputmode="numeric"></div>
          </div>
          <div class="field"><label>Basis (untuk target)</label>
            <div class="seg" style="width:100%"><button class="on" id="esbMurni" style="flex:1" onclick="Data.pickEsBasis('murni')">APBD Murni</button>
            <button id="esbPer" style="flex:1" onclick="Data.pickEsBasis('perubahan')">APBD Perubahan</button></div></div>
          <div class="drop" id="dropEs">${svg(ICON.wifi)}<b>Pilih file Excel realisasi e-Samsat</b>
            <p>Rekap per bulan. Kolom: Bulan · Unit · PKB · (Denda). Kolom "Tahun" opsional.</p>
            <input type="file" id="fileEs" accept=".xlsx,.xls" style="display:none">
            <button class="btn btn-primary" style="margin-top:12px" onclick="document.getElementById('fileEs').click()">${svg(ICON.imp)} Pilih File</button>
          </div>
          <div style="text-align:center;margin-top:12px"><button class="btn btn-ghost" onclick="Data.saveEsTargetOnly()">Simpan target saja (tanpa file)</button></div>
          <div class="note" style="margin-top:14px">e-Samsat dicatat <b>terpisah</b> dari 24 kasir. Target e-Samsat mengurangi target UPTD sehingga terlihat <b>target kasir "sebenarnya"</b>. Bila target dikosongkan, sistem memakai selisih target UPTD − jumlah target kasir.</div>
        </div>
      </div></div>`);
    this._tgtBasis='murni'; this._esBasis='murni';
    document.getElementById('fileReal').onchange=e=>this.readRealisasi(e.target.files[0]);
    document.getElementById('fileTgt').onchange=e=>this.readTarget(e.target.files[0]);
    document.getElementById('fileEs').onchange=e=>this.readEsamsat(e.target.files[0]);
    this._wireDrop('dropReal','fileReal',f=>this.readRealisasi(f));
    this._wireDrop('dropTgt','fileTgt',f=>this.readTarget(f));
    this._wireDrop('dropEs','fileEs',f=>this.readEsamsat(f));
    document.getElementById('tgtYear').onchange=()=>{ const m=document.getElementById('tgtManual'); if(m&&m.style.display!=='none') this.buildTgtManual(); };
    if(initTab==='esamsat') this.impTab('es');
    if(Live.on) this._liveImportMode();
  },
  /* mode live: realisasi kasir dibaca otomatis dari Drive, jadi tab Realisasi disembunyikan */
  _liveImportMode(){
    const tr=document.getElementById('tabReal'); if(tr) tr.style.display='none';
    this.impTab(document.getElementById('impTgt').style.display==='none'&&document.getElementById('impEs').style.display==='none'?'es':(document.getElementById('impTgt').style.display!=='none'?'tgt':'es'));
    const b=document.querySelector('.modal-b'); if(!b) return;
    const n=document.createElement('div'); n.className='note'; n.style.cssText='margin-bottom:14px;background:#f0f7ff;border:1px solid #cfe3fb';
    n.innerHTML='<b>Realisasi kasir</b> dan <b>total e-Samsat (R2/R4 harian)</b> otomatis dari Google Drive. <b>Target</b> dan <b>rincian channel e-Samsat</b> yang diimpor di sini tersimpan di <b>perangkat/browser ini saja</b>. Agar terlihat oleh semua pengunjung, unduh data lalu kirim ke pengelola untuk dibuatkan file baru.'
      +'<div style="margin-top:8px"><button class="btn btn-ghost" onclick="Data.downloadLiveData()">Unduh data.json</button> <button class="btn btn-ghost" onclick="Data.resetLiveOverlay()">Kembalikan ke data bawaan</button></div>';
    b.insertBefore(n,b.firstChild); },
  downloadLiveData(){ const dd=Object.assign({},Store.db); delete dd.esamsatDaily; delete dd.pbSnaps; const blob=new Blob([JSON.stringify(dd)],{type:'application/json'}); const a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download='data.json'; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500); },
  resetLiveOverlay(){ try{ localStorage.removeItem(LIVE_KEY); }catch(e){} Toast.show('Dikembalikan ke data bawaan. Memuat ulang…','ok',1500); setTimeout(()=>location.reload(),900); },
  impTab(t){ const show=id=>document.getElementById(id);
    show('impReal').style.display=t==='real'?'':'none';
    show('impTgt').style.display=t==='tgt'?'':'none';
    show('impEs').style.display=t==='es'?'':'none';
    show('tabReal').classList.toggle('on',t==='real');
    show('tabTgt').classList.toggle('on',t==='tgt');
    show('tabEs').classList.toggle('on',t==='es'); },
  pickBasis(b){ this._tgtBasis=b; document.getElementById('bMurni').classList.toggle('on',b==='murni');
    document.getElementById('bPer').classList.toggle('on',b==='perubahan');
    const m=document.getElementById('tgtManual'); if(m&&m.style.display!=='none') this.buildTgtManual(); },
  toggleTgtManual(){ const el=document.getElementById('tgtManual'); const show=el.style.display==='none';
    el.style.display=show?'':'none'; document.getElementById('btnTgtManual').textContent=show?'Tutup isian manual':'Isi target manual (tanpa file)';
    if(show) this.buildTgtManual(); },
  buildTgtManual(){ const year=+document.getElementById('tgtYear').value; const basis=this._tgtBasis;
    const codes=Model.allCodes();
    const hl=Model.db().uptdHeadline[year]&&Model.db().uptdHeadline[year][basis];
    const hlEl=document.getElementById('tgtHeadline'); if(hlEl&&hl!=null&&hlEl.value==='') hlEl.value=hl;
    let h='<tr><th style="text-align:left;padding:8px 10px;position:sticky;top:0;background:var(--card)">Kasir</th><th style="text-align:right;padding:8px 10px;position:sticky;top:0;background:var(--card)">Target (Rp)</th></tr>';
    codes.forEach(c=>{ const cur=Model.target(year,basis,c);
      h+=`<tr><td style="padding:6px 10px;border-top:1px solid var(--line)"><b>${c}</b> — ${Model.name(c)}</td>`+
         `<td style="padding:6px 10px;border-top:1px solid var(--line);text-align:right"><input data-code="${c}" class="inp tgtM" style="width:160px;text-align:right" inputmode="numeric" value="${cur!=null?cur:''}"></td></tr>`; });
    document.getElementById('tgtManualTbl').innerHTML=h; },
  saveTgtManual(){ const year=+document.getElementById('tgtYear').value; const basis=this._tgtBasis;
    const rows=[]; document.querySelectorAll('#tgtManualTbl input.tgtM').forEach(inp=>{ const v=this._num(inp.value); if(v>0) rows.push({code:inp.dataset.code,target:v}); });
    const hv=this._num(document.getElementById('tgtHeadline').value); const headline=hv>0?hv:null;
    if(!rows.length&&headline==null){ Toast.show('Isi minimal satu target kasir atau target UPTD total.','warn'); return; }
    const res=Store.upsertTargets(year,basis,rows,headline); const save=Store.persist(false);
    const ys=Model.years(); if(ys.length&&!ys.includes(UI.st.year)) UI.st.year=ys[ys.length-1];
    if(!Model.hasBasis(UI.st.year,UI.st.basis)){ const b=Model.basesFor(UI.st.year); if(b.length) UI.st.basis=b[0]; }
    Modal.close(); UI.renderFilters(); UI.render();
    Toast.show(`Target tersimpan — ${res.added} baru, ${res.updated} diperbarui.`+(save.ok?'':' (Belum tersimpan ke perangkat.)'),save.ok?'ok':'warn',5000); },
  pickEsBasis(b){ this._esBasis=b; document.getElementById('esbMurni').classList.toggle('on',b==='murni');
    document.getElementById('esbPer').classList.toggle('on',b==='perubahan'); },
  _wireDrop(dropId,inputId,cb){ const d=document.getElementById(dropId); if(!d)return;
    ['dragenter','dragover'].forEach(ev=>d.addEventListener(ev,e=>{e.preventDefault();d.classList.add('hot');}));
    ['dragleave','drop'].forEach(ev=>d.addEventListener(ev,e=>{e.preventDefault();d.classList.remove('hot');}));
    d.addEventListener('drop',e=>{ const f=e.dataTransfer.files[0]; if(f)cb(f); }); },

  _readWb(file,cb){ const fr=new FileReader();
    fr.onload=e=>{ try{ const wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'}); cb(wb); }
      catch(err){ Toast.show('Gagal membaca file: '+err.message,'err'); } };
    fr.readAsArrayBuffer(file); },

  /* --- parse realisasi --- */
  readRealisasi(file){ if(!file)return;
    this._readWb(file,wb=>{
      const list=wb.SheetNames.map(sn=>({name:sn,aoa:XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:null})}));
      this._stageRealisasi(list);
    });
  },
  /* daftar sheet [{name,aoa}] -> baris realisasi (dipakai impor file & sinkron Drive) */
  _parseRealisasiSheets(list){
    const rows=[]; let sheetsUsed=0; let daily=0; const dset={};
    list.forEach(sh=>{
      const parsed=this._parseSheetName(sh.name); if(!parsed) return;
      const {year,month}=parsed;
      const aoa=sh.aoa||[];
      const hdr=this._findHeader(aoa); if(hdr<0) return;
      const map=this._colMap(aoa[hdr]);
      if(map.kasir==null||map.pkb==null) return;
      sheetsUsed++;
      for(let i=hdr+1;i<aoa.length;i++){ const row=aoa[i]; if(!row) continue;
        const nameRaw=row[map.kasir];
        const nameStr=nameRaw==null?'':String(nameRaw).trim();
        if(/^(total|jumlah|sub\s*total|grand)/i.test(nameStr)) continue;
        // format Jan–Sep: kata "TOTAL" ada di kolom KODE (kolom Kasir kosong) -> jangan terbaca sebagai kasir
        if(map.code!=null && /^(total|jumlah|sub\s*total|grand)/i.test(String(row[map.code]==null?'':row[map.code]).trim())) continue;
        let code = (map.code!=null && row[map.code]!=null && String(row[map.code]).trim()!=='')
          ? String(row[map.code]).trim().toUpperCase().replace(/[^A-Z0-9]/g,'')
          : this._extractCode(nameStr);
        if(!code) continue;
        let day = parsed.day!=null ? parsed.day
          : (map.tgl!=null && row[map.tgl]!=null && String(row[map.tgl]).trim()!=='' ? this._parseDay(row[map.tgl],year,month) : null);
        if(day!=null){ daily++; dset[`${year}-${month}-${day}`]=1; }
        rows.push({ y:year, m:month, d:day, code,
          name:this._cleanName(nameStr),
          unit:this._num(row[map.unit]), pkb:this._num(row[map.pkb]), denda:this._num(row[map.denda]) });
      }
    });
    return {rows,sheetsUsed,nDays:Object.keys(dset).length};
  },
  _stageRealisasi(list,label){
    const r=this._parseRealisasiSheets(list);
    if(!r.rows.length){ Toast.show('Tidak ada baris valid. Pastikan nama sheet memuat bulan & tahun (mis. "Januari 2026" atau "15 Juli 2026") dan ada kolom Kasir & PKB.','err',6000); return false; }
    this._pending={type:'realisasi',rows:r.rows,sheets:r.sheetsUsed};
    const desc = r.nDays>0 ? `${r.rows.length} baris dari ${r.sheetsUsed} sheet (${r.nDays} hari harian)` : `${r.rows.length} baris dari ${r.sheetsUsed} sheet`;
    this._confirmImport((label?label+' · ':'')+desc,'realisasi'); return true;
  },
  /* --- sinkron dari Google Drive (Apps Script web app) --- */
  _SYNC_KEY:'pkb_drive_sync_v1',
  _syncCfg(){ try{ return JSON.parse(localStorage.getItem(this._SYNC_KEY)||'{}'); }catch(e){ return {}; } },
  _syncSave(c){ try{ localStorage.setItem(this._SYNC_KEY,JSON.stringify(c)); }catch(e){} },
  _driveToSheets(j){
    const list=[]; (j.files||[]).forEach(f=>(f.sheets||[]).forEach(sh=>{
      let nm=String(sh.name||''); if(!this._parseSheetName(nm)){ const fm=this._parseSheetName(f.name||''); if(fm){ nm=nm.trim()+' '+MON_NAMES[fm.month-1]+' '+fm.year; } }
      list.push({name:nm,aoa:sh.values||[]}); }));
    return list; },
  async syncDrive(){
    const url=(document.getElementById('syncUrl').value||'').trim();
    const token=(document.getElementById('syncToken').value||'').trim();
    const bln=document.getElementById('syncMonth').value;
    if(!/^https:\/\/script\.google\.com\//.test(url)){ Toast.show('Isi URL Web App Apps Script (diawali https://script.google.com/...)','err',5000); return; }
    this._syncSave({url,token});
    const btn=document.getElementById('btnSync'); const old=btn.innerHTML; btn.disabled=true; btn.textContent='Membaca Drive…';
    try{
      const q=new URLSearchParams(); if(token) q.set('t',token); if(bln) q.set('bulan',bln);
      const res=await fetch(url+(url.includes('?')?'&':'?')+q.toString(),{redirect:'follow'});
      const j=await res.json();
      if(j.error) throw new Error(j.error);
      const list=this._driveToSheets(j);
      const ok=this._stageRealisasi(list,`${(j.files||[]).length} file Drive`);
      if(!ok) Toast.show('File Drive terbaca, tetapi tidak ada baris valid.','err',5000);
    }catch(err){ Toast.show('Sinkron gagal: '+err.message,'err',7000); }
    finally{ btn.disabled=false; btn.innerHTML=old; }
  },
  /* --- parse target --- */
  readTarget(file){ if(!file)return; const year=+document.getElementById('tgtYear').value; const basis=this._tgtBasis;
    this._readWb(file,wb=>{
      let rows=[],headline=null;
      for(const sn of wb.SheetNames){
        const aoa=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:null});
        // cari headline (sel berisi "Target PKB <year>" -> nilai di kanan)
        aoa.forEach(r=>{ if(!r)return; for(let c=0;c<r.length;c++){ const cell=String(r[c]||'').toLowerCase();
          if(/target\s*pkb/.test(cell) && /2\d{3}/.test(cell)){ for(let k=c+1;k<r.length;k++){ const v=this._num(r[k]); if(v>1e9){headline=v;break;} } } }});
        const hdr=this._findTargetHeader(aoa); if(hdr<0) continue;
        const map=this._targetColMap(aoa[hdr]); if(map.code==null||map.target==null) continue;
        for(let i=hdr+1;i<aoa.length;i++){ const row=aoa[i]; if(!row)continue;
          const codeRaw=row[map.code]; if(codeRaw==null)continue;
          const code=String(codeRaw).trim().toUpperCase(); if(!/^[A-Z0-9]{1,4}$/.test(code))continue;
          const tgt=this._num(row[map.target]); if(tgt<=0)continue;
          rows.push({code,target:Math.round(tgt)});
        }
        if(rows.length) break;
      }
      if(!rows.length){ Toast.show('Kolom "Kode" dan "Target Rp" tidak ditemukan.','err',6000); return; }
      this._pending={type:'target',rows,year,basis,headline};
      const sum=rows.reduce((a,r)=>a+r.target,0);
      this._confirmImport(`${rows.length} kasir · total ${F.rp(headline||sum,true)} · ${BASIS[basis]} ${year}`,'target');
    });
  },
  /* --- parse realisasi e-Samsat --- */
  readEsamsat(file){ if(!file)return; const year=+document.getElementById('esYear').value; const basis=this._esBasis;
    const tField=document.getElementById('esTarget').value; const target=tField?this._num(tField):null;
    this._readWb(file,wb=>{
      let rows=[];
      // 0) FORMAT MATRIKS PER CHANNEL (file "REALISASI E SAMSAT")
      wb.SheetNames.forEach(sn=>{
        const mm=this._esMonth(sn); if(!mm) return;
        const aoa=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:null});
        // baris JML (total bulanan)
        let jr=-1; for(let i=0;i<aoa.length;i++){ const r=aoa[i]; if(r&&r.some(c=>String(c||'').trim().toUpperCase()==='JML')){ jr=i; break; } }
        // baris header channel: memuat TGL + (BANKALTIM/PAYLABS)
        let hr=-1; for(let i=0;i<Math.min(aoa.length,8);i++){ const r=(aoa[i]||[]).map(c=>String(c||'').toLowerCase());
          if(r.some(c=>c.includes('tgl'))&&(r.some(c=>c.includes('bankaltim'))||r.some(c=>c.includes('paylabs')))){ hr=i; break; } }
        if(hr>=0&&jr>=0){
          const hdr=aoa[hr]; const EXC=new Set(['TGL','PKB','DENDA','JUMLAH','MKM','POS','']);
          hdr.forEach((lab,c)=>{ const name=String(lab||'').trim().toUpperCase(); if(EXC.has(name))return;
            const pkb=this._num(aoa[jr][c]), denda=this._num(aoa[jr][c+1]);
            if(pkb||denda) rows.push({y:mm.year,m:mm.month,d:null,channel:name,pkb,unit:0,denda}); });
          // POS (label bisa kosong di beberapa file) → pakai kolom berjudul 'POS'
          const pi=hdr.findIndex(c=>String(c||'').trim().toUpperCase()==='POS');
          if(pi>=0){ const pkb=this._num(aoa[jr][pi]),denda=this._num(aoa[jr][pi+1]); if(pkb||denda) rows.push({y:mm.year,m:mm.month,d:null,channel:'POS',pkb,unit:0,denda}); }
          // MKM → pecah dari blok rincian; bila tak ada, pakai kolom MKM pada JML
          const mkm=this._esMkmBlock(aoa);
          if(mkm.length){ mkm.forEach(x=>rows.push({y:mm.year,m:mm.month,d:null,channel:'MKM-'+x.name,pkb:x.pkb,unit:0,denda:x.denda})); }
          else { const mi=hdr.findIndex(c=>String(c||'').trim().toUpperCase()==='MKM');
            if(mi>=0){ const pkb=this._num(aoa[jr][mi]),denda=this._num(aoa[jr][mi+1]); if(pkb||denda) rows.push({y:mm.year,m:mm.month,d:null,channel:'MKM',pkb,unit:0,denda}); } }
          return;
        }
        // sheet ringkasan channel vertikal (mis. JULI): nama channel pada satu kolom, PKB & denda 2 kolom berikutnya
        const KNOWN=['POS','MKM','BANKALTIM','MANDIRI','BNI','SIGNAL','PAYLABS'];
        let got=false;
        aoa.forEach(r=>{ if(!r)return;
          for(let j=0;j<r.length;j++){ const nm=String(r[j]||'').trim().toUpperCase();
            if(KNOWN.indexOf(nm)>=0){ const pkb=this._num(r[j+1]), denda=this._num(r[j+2]);
              if(pkb||denda){ rows.push({y:mm.year,m:mm.month,d:null,channel:nm,pkb,unit:0,denda}); got=true; } break; } } });
        if(got) return;
        // fallback terakhir: hanya total harian PKB/Denda
        let hr2=-1; for(let i=0;i<Math.min(aoa.length,8);i++){ const r=(aoa[i]||[]).map(c=>String(c||'').toLowerCase());
          if(r.some(c=>c.includes('tgl'))&&r.some(c=>/\bpkb\b/.test(c))){ hr2=i; break; } }
        if(hr2>=0){ const H=aoa[hr2].map(c=>String(c||'').toLowerCase());
          const pc=H.findIndex(c=>/\bpkb\b/.test(c)&&!c.includes('denda')); const dc=H.findIndex(c=>c.includes('denda'));
          let pkb=0,denda=0;
          if(pc>=0){ for(let i=hr2+1;i<aoa.length;i++){ const r=aoa[i]; if(!r)continue; const t=r[2]; if(typeof t==='number'&&t>=1&&t<=31){ pkb+=this._num(r[pc]); if(dc>=0)denda+=this._num(r[dc]); } } }
          if(pkb||denda) rows.push({y:mm.year,m:mm.month,d:null,channel:'TOTAL',pkb,unit:0,denda});
        }
      });
      if(rows.length){ this._pending={type:'esamsat',rows,year,basis,esTarget:target};
        const sum=rows.reduce((a,r)=>a+r.pkb,0);
        const nBln=new Set(rows.map(r=>r.y+'-'+r.m)).size, nCh=new Set(rows.map(r=>r.channel)).size;
        this._confirmImport(`${nBln} bulan · ${nCh} channel · total PKB ${F.rp(sum,true)}`,'e-Samsat'); return; }
      // 1) format panjang: satu sheet berisi kolom Bulan + PKB
      for(const sn of wb.SheetNames){
        const aoa=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:null});
        let hdr=-1; for(let i=0;i<Math.min(aoa.length,15);i++){ const r=(aoa[i]||[]).map(c=>String(c||'').toLowerCase());
          if(r.some(c=>c.includes('bulan'))&&r.some(c=>/\bpkb\b/.test(c))){ hdr=i; break; } }
        if(hdr<0) continue;
        const H=aoa[hdr].map(c=>String(c||'').toLowerCase()); const col={};
        H.forEach((c,i)=>{ if(c.includes('bulan'))col.bln=i; else if(c.includes('tahun'))col.thn=i;
          else if(c.includes('unit'))col.unit=i; else if(/\bpkb\b/.test(c)&&!c.includes('denda'))col.pkb=col.pkb==null?i:col.pkb;
          else if(c.includes('denda'))col.denda=i; });
        if(col.bln==null||col.pkb==null) continue;
        for(let i=hdr+1;i<aoa.length;i++){ const row=aoa[i]; if(!row)continue;
          const m=this._month(row[col.bln]); if(!m) continue;
          const y=col.thn!=null&&row[col.thn]?parseInt(String(row[col.thn]).match(/20\d{2}/)||year):year;
          rows.push({y:+y,m,d:null,pkb:this._num(row[col.pkb]),unit:col.unit!=null?this._num(row[col.unit]):0,denda:col.denda!=null?this._num(row[col.denda]):0});
        }
        if(rows.length) break;
      }
      // 2) fallback: sheet per bulan (nama sheet = "Bulan Tahun"), jumlahkan
      if(!rows.length){ wb.SheetNames.forEach(sn=>{ const p=this._parseSheetName(sn); if(!p)return;
        const aoa=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:null}); let pkb=0,unit=0,denda=0;
        const hdr=this._findHeader(aoa); const map=hdr>=0?this._colMap(aoa[hdr]):{pkb:null};
        aoa.forEach((r,i)=>{ if(hdr>=0&&i<=hdr)return; if(!r)return;
          if(map.pkb!=null){ pkb+=this._num(r[map.pkb]); if(map.unit!=null)unit+=this._num(r[map.unit]); if(map.denda!=null)denda+=this._num(r[map.denda]); } });
        if(pkb>0) rows.push({y:p.year,m:p.month,d:null,pkb,unit,denda}); }); }
      if(!rows.length){ Toast.show('Data e-Samsat tak terbaca. Pastikan ada kolom "Bulan" dan "PKB".','err',6000); return; }
      this._pending={type:'esamsat',rows,year,basis,esTarget:target};
      const sum=rows.reduce((a,r)=>a+r.pkb,0);
      this._confirmImport(`${rows.length} bulan · total PKB ${F.rp(sum,true)}${target?` · target ${F.rp(target,true)}`:''}`,'e-Samsat');
    });
  },
  saveEsTargetOnly(){ const year=+document.getElementById('esYear').value; const basis=this._esBasis;
    const v=this._num(document.getElementById('esTarget').value);
    if(v<=0){ Toast.show('Isi nilai target e-Samsat terlebih dahulu.','warn'); return; }
    Store.setEsamsatTarget(year,basis,v); const save=Store.persist(false); Modal.close(); UI.render();
    Toast.show('Target e-Samsat tersimpan.'+(save.ok?'':' (Belum tersimpan ke perangkat.)'),save.ok?'ok':'warn'); },
  _month(v){ if(v==null)return null; if(typeof v==='number'&&v>=1&&v<=12)return Math.round(v);
    const s=String(v).toLowerCase().trim(); for(const k in MON_MAP){ if(s.includes(k))return MON_MAP[k]; }
    const n=parseInt(s); return (n>=1&&n<=12)?n:null; },

  _confirmImport(desc,type){
    Modal.open(`<div class="modal"><div class="modal-h"><div class="mic" style="background:var(--teal)">${svg(ICON.check)}</div>
      <h3>Konfirmasi Impor</h3><button class="x" onclick="Data.cancelImport()">✕</button></div>
      <div class="modal-b"><p style="font-size:14px;margin-bottom:8px">Data ${type} siap diimpor:</p>
        <div class="note"><b>${desc}</b></div>
        <p style="font-size:12.5px;color:var(--muted);margin-top:12px">Data yang cocok akan diperbarui (tidak digandakan).</p></div>
      <div class="modal-f"><button class="btn btn-ghost" onclick="Data.cancelImport()">Batal</button>
        <button class="btn btn-primary" onclick="Data.applyImport()">${svg(ICON.check)} Terapkan</button></div></div>`);
  },
  cancelImport(){ this._pending=null; Modal.close(); },
  applyImport(){ const p=this._pending; if(!p)return;
    let res;
    if(p.type==='realisasi') res=Store.upsertRealisasi(p.rows);
    else if(p.type==='esamsat'){ res=Store.upsertEsamsat(p.rows); if(p.esTarget!=null&&p.esTarget>0) Store.setEsamsatTarget(p.year,p.basis,p.esTarget); }
    else res=Store.upsertTargets(p.year,p.basis,p.rows,p.headline);
    const save=Store.persist(false);
    this._pending=null; Modal.close();
    // sync state tahun/basis bila perlu
    const ys=Model.years(); if(!ys.includes(UI.st.year)) UI.st.year=ys[ys.length-1];
    UI.st.mTo=Model.lastMonth(UI.st.year)||12;
    UI.renderFilters(); UI.render();
    Toast.show(`Impor berhasil — ${res.added} baru, ${res.updated} diperbarui.${save.ok?'':' (Belum tersimpan ke perangkat — silakan Backup ke file.)'}`,save.ok?'ok':'warn',5000);
  },

  /* --- helper parsing --- */
  _parseSheetName(sn){ const s=sn.toLowerCase().replace(/[_\-]/g,' ').trim();
    let month=null,year=null,day=null;
    for(const k in MON_MAP){ if(s.includes(k)){ month=MON_MAP[k];
      const dm=s.match(new RegExp('(\\d{1,2})\\s+'+k)); if(dm){ const dd=+dm[1]; if(dd>=1&&dd<=31) day=dd; }
      break; } }
    const my=s.match(/(20\d{2})/); if(my) year=+my[1];
    if(!month){ const mm=s.match(/\b(0?[1-9]|1[0-2])\b/); if(mm&&year) month=+mm[1]; }
    if(month&&year) return {year,month,day};
    return null; },
  _findHeader(aoa){ for(let i=0;i<Math.min(aoa.length,15);i++){ const row=(aoa[i]||[]).map(c=>String(c||'').toLowerCase());
    // baris header: mengandung 'pkb' dan salah satu penanda kolom awal (kasir / no / jumlah unit)
    if(row.some(c=>c.includes('pkb'))&&row.some(c=>c.includes('kasir')||c==='no'||c.includes('jumlah unit')||c.includes('unit'))) return i; } return -1; },
  _colMap(hdr){ const m={}; let noIdx=null;
    hdr.forEach((c,i)=>{ const s=String(c||'').toLowerCase();
      if(s==='no'||s==='no.') noIdx=i;
      else if(/\bkode\b/.test(s)) { if(m.code==null) m.code=i; }
      else if(s.includes('kasir')||s.includes('layanan')||s.includes('nama')||s.includes('wilayah')) m.kasir=i;
      else if(s.includes('unit')) m.unit=i;
      else if(s==='pkb'||(/\bpkb\b/.test(s)&&!s.includes('denda'))) { if(m.pkb==null) m.pkb=i; }
      else if(s.includes('denda')) { if(m.denda==null) m.denda=i; }   // ambil "DENDA PKB" (pertama), bukan "DENDA BBN1"
      else if(s.includes('tgl')||s.includes('tanggal')) m.tgl=i; });
    // header kolom nama kosong: pakai kolom tepat setelah 'NO' (atau kolom 1)
    if(m.kasir==null) m.kasir = (noIdx!=null? noIdx+1 : 1);
    return m; },
  _findTargetHeader(aoa){ for(let i=0;i<Math.min(aoa.length,20);i++){ const row=(aoa[i]||[]).map(c=>String(c||'').toLowerCase());
    if(row.some(c=>c.includes('kode'))&&row.some(c=>c.includes('target'))) return i; } return -1; },
  _targetColMap(hdr){ const m={}; hdr.forEach((c,i)=>{ const s=String(c||'').toLowerCase();
    if(s.includes('kode')) m.code=i;
    else if(s.includes('target')&&(s.includes('rp')||s.includes('2'))) { if(m.target==null) m.target=i; } }); 
    if(m.target==null) hdr.forEach((c,i)=>{ if(String(c||'').toLowerCase().includes('target')&&m.target==null)m.target=i; });
    return m; },
  _extractCode(s){ const m=String(s).match(/\(\s*([A-Za-z0-9]+)\s*\)\s*$/); if(m)return m[1].toUpperCase();
    const m2=String(s).match(/\b([A-Z]{1,2}\d{0,2}|[A-Z]\d)\b\s*$/); return m2?m2[1].toUpperCase():null; },
  _cleanName(s){ return String(s).replace(/\s*\([^)]*\)\s*$/,'').trim(); },
  _num(v){ if(v==null)return 0; if(typeof v==='number')return v;
    const n=parseFloat(String(v).replace(/[^\d.-]/g,'')); return isNaN(n)?0:n; },
  _parseDay(v,year,month){ if(v==null)return null;
    if(typeof v==='number'&&v>1&&v<32) return Math.round(v);
    if(v instanceof Date) return v.getDate();
    const s=String(v).trim(); const m=s.match(/(\d{1,2})/); return m?+m[1]:null; },
  /* bulan dari nama sheet e-Samsat (mendukung singkatan spt "AGUST") */
  _esMonth(sn){ const s=String(sn).toLowerCase();
    const MAP=[['januari',1],['februari',2],['febuari',2],['maret',3],['april',4],['agustus',8],['agust',8],
      ['september',9],['sept',9],['oktober',10],['nopember',11],['november',11],['desember',12],
      ['juni',6],['juli',7],['mei',5]];
    let month=null; for(const [k,n] of MAP){ if(s.includes(k)){ month=n; break; } }
    const my=s.match(/(20\d{2})/); if(month&&my) return {year:+my[1],month};
    return null; },
  /* blok rincian MKM: cari baris 'MKM' yang diikuti INDOMARET/TOKOPEDIA */
  _esMkmBlock(aoa){ const out=[]; let start=-1;
    for(let i=0;i<aoa.length;i++){ const r=aoa[i]||[];
      if(!r.some(c=>/^mkm\b/i.test(String(c||'').trim()))) continue;
      let ok=false; for(let k=1;k<=6;k++){ const rr=aoa[i+k]; if(rr&&rr.some(c=>/indomaret|tokopedia/i.test(String(c||'')))){ok=true;break;} }
      if(ok){ start=i; break; } }
    if(start<0) return out;
    for(let i=start+1;i<aoa.length;i++){ const r=aoa[i]; if(!r)continue;
      let li=-1; for(let j=0;j<r.length;j++){ if(typeof r[j]==='string'&&String(r[j]).trim()){ li=j; break; } }
      if(li<0) continue;
      const name=String(r[li]).trim().toUpperCase();
      if(/jumlah/i.test(name)) break;
      const pkb=this._num(r[li+1]), denda=this._num(r[li+2]);
      if(pkb||denda) out.push({name,pkb,denda}); }
    return out; },

  /* =============== EKSPOR & CETAK =============== */
  openExport(){ UI.closeSide();
    Modal.open(`<div class="modal"><div class="modal-h"><div class="mic" style="background:var(--teal)">${svg(ICON.exp)}</div>
      <h3>Ekspor & Cetak</h3><button class="x" onclick="Modal.close()">✕</button></div>
      <div class="modal-b"><p style="font-size:13px;color:var(--muted);margin-bottom:16px">Pilih format keluaran untuk periode & tampilan saat ini.</p>
        <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px">
          <button class="btn btn-ghost" style="justify-content:flex-start;padding:16px" onclick="Data.exportExcel()">${svg(ICON.file)} <div style="text-align:left"><b>Excel (.xlsx)</b><div style="font-size:11px;color:var(--muted)">tabel kinerja kasir</div></div></button>
          <button class="btn btn-ghost" style="justify-content:flex-start;padding:16px" onclick="Data.exportPDF()">${svg(ICON.file)} <div style="text-align:left"><b>PDF</b><div style="font-size:11px;color:var(--muted)">ringkasan + tabel</div></div></button>
          <button class="btn btn-ghost" style="justify-content:flex-start;padding:16px" onclick="Data.exportPNG()">${svg(ICON.img)} <div style="text-align:left"><b>Gambar (PNG)</b><div style="font-size:11px;color:var(--muted)">tangkapan halaman</div></div></button>
          <button class="btn btn-ghost" style="justify-content:flex-start;padding:16px" onclick="window.print()">${svg(ICON.print)} <div style="text-align:left"><b>Cetak</b><div style="font-size:11px;color:var(--muted)">printer / simpan PDF</div></div></button>
        </div></div></div>`);
  },
  exportExcel(){ Modal.close();
    const {year,basis}=UI.st;
    const {rows}=Model.kasirTable(year,basis,{mode:'ytd'});
    const sorted=[...rows].sort((a,b)=>(a.rank||999)-(b.rank||999));
    const data=sorted.map(r=>({ 'Ranking':r.rank||'', 'Kode':r.code, 'Kasir':r.name,
      'Target Tahunan':r.annual!=null?Math.round(r.annual):'', 'Realisasi PKB (s/d kini)':Math.round(r.pkb),
      'Capaian Tahunan %':r.capaianAnnual!=null?+(r.capaianAnnual*100).toFixed(1):'',
      'Target s/d Kini':r.periodTarget!=null?Math.round(r.periodTarget):'', 'Selisih vs s/d Kini':r.gap!=null?Math.round(r.gap):'',
      'Unit':r.unit, 'Kontribusi %':+(r.contrib*100).toFixed(2),
      'Growth PKB %':r.gPkb!=null?+(r.gPkb*100).toFixed(1):'', 'Growth Unit %':r.gUnit!=null?+(r.gUnit*100).toFixed(1):'',
      'Status':r.status.t, 'Denda':Math.round(r.denda) }));
    const ws=XLSX.utils.json_to_sheet(data); const wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,ws,'Kinerja Kasir');
    XLSX.writeFile(wb,`Kinerja_Kasir_${year}.xlsx`);
    Toast.show('File Excel diunduh.','ok');
  },
  exportPDF(){ Modal.close();
    try{
      const {year,basis}=UI.st; const ytd=Model.ytdMonths(year);
      const {jsPDF}=window.jspdf; const doc=new jsPDF({orientation:'landscape',unit:'pt',format:'a4'});
      const tot=Model.sum(year,ytd); const headline=Model.headline(year,basis);
      const capai=headline?tot.pkb/headline:0; const tgtToDate=Model.targetToDate(year,basis,null);
      doc.setFontSize(15); doc.setTextColor(20,29,56); doc.text('Dashboard Monitoring Realisasi PKB',40,40);
      doc.setFontSize(10); doc.setTextColor(120,130,150);
      doc.text(`UPTD PPRD Wilayah Samarinda · ${Model.ytdLabel(year)} · Basis ${BASIS[basis]}`,40,58);
      doc.setFontSize(10); doc.setTextColor(60,74,96);
      doc.text(`Target Tahunan: ${F.rp(headline,true)}   |   Realisasi: ${F.rp(tot.pkb,true)} (${F.pct(capai)})   |   Target s/d kini: ${F.rp(tgtToDate,true)}   |   Unit: ${F.int(tot.unit)}`,40,76);
      const {rows}=Model.kasirTable(year,basis,{mode:'ytd'});
      const sorted=[...rows].sort((a,b)=>(a.rank||999)-(b.rank||999));
      const body=sorted.map(r=>[r.rank||'-',r.name,r.annual!=null?F.rp(r.annual,true):'-',F.rp(r.pkb,true),
        r.capaianAnnual!=null?F.pct(r.capaianAnnual):'-',F.int(r.unit),F.pct(r.contrib),r.gPkb!=null?F.gpct(r.gPkb):'-',r.status.t]);
      doc.autoTable({ startY:92, head:[['#','Kasir','Target Tahunan','Realisasi','Capaian','Unit','Kontrib','Growth','Status']],
        body, styles:{fontSize:8,cellPadding:4}, headStyles:{fillColor:[59,91,219],textColor:255,fontSize:8},
        alternateRowStyles:{fillColor:[246,248,252]}, margin:{left:40,right:40} });
      doc.save(`Dashboard_PKB_${year}.pdf`);
      Toast.show('File PDF diunduh.','ok');
    }catch(e){ Toast.show('Gagal membuat PDF: '+e.message,'err'); }
  },
  exportPNG(){ Modal.close();
    Toast.show('Menyiapkan gambar…','',2000);
    html2canvas(document.getElementById('view'),{scale:2,backgroundColor:'#eaeff7',useCORS:true}).then(cv=>{
      cv.toBlob(b=>{ dl(b,`Dashboard_PKB_${UI.st.page}_${UI.st.year}.png`); Toast.show('Gambar PNG diunduh.','ok'); });
    }).catch(e=>Toast.show('Gagal membuat gambar: '+e.message,'err'));
  },

  /* =============== BACKUP & RESTORE =============== */
  openBackup(){ if(Live.on){ Toast.show('Tampilan ini baca-saja. Data diambil otomatis dari Google Drive.','warn',4000); return; } UI.closeSide(); const kb=Store.sizeKB();
    Modal.open(`<div class="modal"><div class="modal-h"><div class="mic" style="background:var(--violet)">${svg(ICON.save)}</div>
      <h3>Backup & Restore</h3><button class="x" onclick="Modal.close()">✕</button></div>
      <div class="modal-b">
        <div class="note" style="margin-bottom:16px">Backup menyimpan <b>seluruh basis data</b> (realisasi, target, pengaturan) ke satu file. Simpan file ini sebagai arsip permanen — aman meski penyimpanan browser penuh atau berpindah perangkat.</div>
        <div class="field"><label>Cadangkan ke file</label>
          <button class="btn btn-primary" style="width:100%;justify-content:center;padding:12px" onclick="Data.backup()">${svg(ICON.exp)} Unduh Backup (.json)</button></div>
        <div class="field"><label>Pulihkan dari file</label>
          <div class="drop" id="dropRestore">${svg(ICON.imp)}<b>Pilih file backup (.json)</b>
            <p>Akan menggantikan seluruh data saat ini.</p>
            <input type="file" id="fileRestore" accept=".json" style="display:none">
            <button class="btn btn-ghost" style="margin-top:10px" onclick="document.getElementById('fileRestore').click()">Pilih File</button></div></div>
        <div style="font-size:11.5px;color:var(--muted);text-align:center">Ukuran data tersimpan di perangkat: <b>${kb} KB</b></div>
      </div></div>`);
    document.getElementById('fileRestore').onchange=e=>this.restore(e.target.files[0]);
    this._wireDrop('dropRestore','fileRestore',f=>this.restore(f));
  },
  backup(){ const blob=new Blob([Store.export()],{type:'application/json'});
    const d=new Date(); const ts=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
    dl(blob,`Backup_Dashboard_PKB_${ts}.json`); Toast.show('Backup diunduh. Simpan baik-baik sebagai arsip.','ok',4000); },
  restore(file){ if(!file)return; const fr=new FileReader();
    fr.onload=e=>{ try{ Store.import(e.target.result); const save=Store.persist(false);
        const ys=Model.years(); UI.st.year=ys.includes(2026)?2026:ys[ys.length-1]; UI.st.mFrom=1; UI.st.mTo=Model.lastMonth(UI.st.year)||12;
        Modal.close(); UI.renderFilters(); UI.render();
        Toast.show('Data berhasil dipulihkan dari backup.'+(save.ok?'':' (Belum tersimpan ke perangkat.)'),save.ok?'ok':'warn',5000);
      }catch(err){ Toast.show('File backup tidak valid: '+err.message,'err'); } };
    fr.readAsText(file);
  },

  /* =============== PENGATURAN (hari libur) =============== */
  openSettings(){ if(Live.on){ Toast.show('Tampilan ini baca-saja. Data diambil otomatis dari Google Drive.','warn',4000); return; } UI.closeSide(); const y=UI.st.year; const list=(Store.db.holidays[y]||[]).slice().sort();
    Modal.open(`<div class="modal"><div class="modal-h"><div class="mic" style="background:var(--cyan)">${svg(ICON.gear)}</div>
      <h3>Pengaturan — Hari Libur ${y}</h3><button class="x" onclick="Modal.close()">✕</button></div>
      <div class="modal-b">
        <div class="note" style="margin-bottom:14px">Hari kerja dihitung <b>Senin–Sabtu</b> dikurangi hari libur di bawah. Ini memengaruhi target proporsional harian/bulanan. Sesuaikan bila ada perubahan SKB cuti bersama.</div>
        <div class="field"><label>Tambah tanggal libur</label>
          <div style="display:flex;gap:8px"><input type="date" id="holDate" class="inp" style="flex:1" min="${y}-01-01" max="${y}-12-31" value="${y}-01-01">
          <button class="btn btn-primary" onclick="Data.addHoliday()">Tambah</button></div></div>
        <label style="font-size:12px;font-weight:700;color:var(--ink-2)">Daftar libur (${list.length} hari)</label>
        <div id="holList" style="max-height:230px;overflow-y:auto;margin-top:8px;display:flex;flex-wrap:wrap;gap:7px">${this._holChips(y)}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:12px">Hari kerja ${y}: <b>${Model.workingDaysYear(y)} hari</b></div>
      </div>
      <div class="modal-f"><button class="btn btn-ghost" onclick="Data.resetHolidays()">Kembalikan Default</button>
        <button class="btn btn-primary" onclick="Data.saveSettings()">${svg(ICON.check)} Simpan</button></div></div>`);
  },
  _holChips(y){ const list=(Store.db.holidays[y]||[]).slice().sort();
    return list.map(d=>`<span style="display:inline-flex;align-items:center;gap:6px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;padding:5px 9px;font-size:11.5px;font-weight:600">${d}<button style="color:var(--bad);font-weight:800" onclick="Data.rmHoliday('${d}')">✕</button></span>`).join('')
    || '<span style="color:var(--muted);font-size:12px">Belum ada.</span>'; },
  addHoliday(){ const y=UI.st.year; const v=document.getElementById('holDate').value; if(!v)return;
    Store.db.holidays[y]=Store.db.holidays[y]||[]; if(!Store.db.holidays[y].includes(v)) Store.db.holidays[y].push(v);
    document.getElementById('holList').innerHTML=this._holChips(y); },
  rmHoliday(d){ const y=UI.st.year; Store.db.holidays[y]=(Store.db.holidays[y]||[]).filter(x=>x!==d);
    document.getElementById('holList').innerHTML=this._holChips(y); },
  resetHolidays(){ const y=UI.st.year; Store.db.holidays[y]=(DEFAULT_HOLIDAYS[y]||[]).slice();
    document.getElementById('holList').innerHTML=this._holChips(y); Toast.show('Hari libur dikembalikan ke default.','ok'); },
  saveSettings(){ const save=Store.persist(false); Modal.close(); UI.render();
    Toast.show('Pengaturan tersimpan.'+(save.ok?'':' (Belum tersimpan ke perangkat.)'),save.ok?'ok':'warn'); }
};
