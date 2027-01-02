/* IMA Design Library — IMA herself and everyone can use this. */
(function(){
 const api={
  version:'1.1.0',
  async load(){const r=await fetch('ima-design.json');return r.json()},
  async archive(){const r=await fetch('ima-design-archive.json');return r.json()},
  async years(){const a=await api.archive();return a.years},
  async best(){const d=await api.load();return d.bestSymbol},
  async get(id){const d=await api.load();return d.components.find(c=>c.id===id)||null},
  applyTheme(t){document.documentElement.dataset.imaTheme=t==='night'?'night':'';try{localStorage.setItem('ima-design-theme',t)}catch { /* best-effort */ }},
  copy:async t=>{try{await navigator.clipboard.writeText(t);return true}catch {return false}}
 };
 window.IMADesign=api;
 try{const t=localStorage.getItem('ima-design-theme');if(t)api.applyTheme(t)}catch { /* best-effort */ }
})();
