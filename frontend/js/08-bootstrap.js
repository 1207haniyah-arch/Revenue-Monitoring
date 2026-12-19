/* =============== BOOTSTRAP =============== */
window.addEventListener('error',function(e){ /* jangan biarkan error kecil membuat layar kosong */
  console.error('App error:',e.error||e.message); });
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>UI.init());
else UI.init();
