// সাদা/কালো থিম: ফোনে পছন্দ মনে রাখে
(()=>{const r=document.documentElement,
set=t=>{r.dataset.theme=t;const c=t==='light'?'#ffffff':'#000000';document.querySelector('meta[name=theme-color]')?.setAttribute('content',c);try{localStorage.setItem('sb-theme',t)}catch{}};
let t='dark';try{t=localStorage.getItem('sb-theme')||t}catch{}
set(t);window.sbTheme=()=>{set(r.dataset.theme==='light'?'dark':'light');return r.dataset.theme};})();
