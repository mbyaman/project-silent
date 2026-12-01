/* Sunum sürümleri arasında geçiş düğmesi (her sunum sayfası bu dosyayı yükler).
   Yeni bir sürüm eklemek: listeye sırayla bir satır ekleyin ve yeni sayfaya
   <script src="versions.js" defer></script> koyun. Sıra eskiden yeniye. */
(function(){
  const VERSIONS=[
    {file:'jam.html',  tag:'v1', name:'JAM SUNUMU'},
    {file:'index.html',tag:'v2', name:'YAYINCI SUNUMU'},
    {file:'revize.html',tag:'v3', name:'REVİZE SUNUM'},
    {file:'kapsam.html',tag:'v4', name:'STEAM KAPSAMI'}
  ];
  const here=(location.pathname.split('/').pop()||'index.html');
  const i=VERSIONS.findIndex(v=>v.file===here);
  if(i<0)return;
  const url=v=>v.file==='index.html'?'./':v.file;
  const prev=VERSIONS[i-1],next=VERSIONS[i+1],cur=VERSIONS[i];

  const css=document.createElement('style');
  css.textContent=`
#psVersions{position:fixed;left:50%;transform:translateX(-50%);top:10px;z-index:700;display:flex;align-items:stretch;
  font:12px "PT Mono",Consolas,"Courier New",monospace;letter-spacing:.14em;color:#efe6cf;
  background:rgba(12,13,10,.82);border:1px solid rgba(239,230,207,.18);box-shadow:0 6px 18px rgba(0,0,0,.45);
  opacity:.4;transition:opacity .25s;user-select:none}
#psVersions:hover,#psVersions:focus-within{opacity:1}
#psVersions a,#psVersions span{display:flex;align-items:center;gap:8px;padding:8px 12px;color:inherit;text-decoration:none;white-space:nowrap}
#psVersions a:hover{background:rgba(200,55,42,.85)}
#psVersions .cur{border-left:1px solid rgba(239,230,207,.18);border-right:1px solid rgba(239,230,207,.18);color:#a69e88}
#psVersions .cur b{color:#9fe08a;font-weight:400}
#psVersions .off{color:rgba(239,230,207,.25);cursor:default}
@media print{#psVersions{display:none!important}}
@media (max-width:700px){#psVersions .cur{display:none}}`;
  document.head.appendChild(css);

  const box=document.createElement('nav');
  box.id='psVersions';box.setAttribute('aria-label','Sunum sürümleri');
  box.innerHTML=
    (prev?`<a href="${url(prev)}" title="${prev.tag} · ${prev.name}">‹ ÖNCEKİ SÜRÜM</a>`:`<span class="off">‹ ÖNCEKİ SÜRÜM</span>`)+
    `<span class="cur"><b>${cur.tag}</b>${cur.name}</span>`+
    (next?`<a href="${url(next)}" title="${next.tag} · ${next.name}">SONRAKİ SÜRÜM ›</a>`:`<span class="off">SONRAKİ SÜRÜM ›</span>`);
  // tıklama ve dokunma sayfa çevirmesin
  ['click','touchstart','touchend','mousedown'].forEach(ev=>box.addEventListener(ev,e=>e.stopPropagation()));
  document.body.appendChild(box);
})();
