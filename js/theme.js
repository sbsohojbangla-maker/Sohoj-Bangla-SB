// থিম: ডিফল্টে ফোনের সেটিং অনুযায়ী (অটো); মেনু থেকে সাদা বা কালো বেছে নেওয়া যায়
(()=>{const r=document.documentElement,mq=matchMedia('(prefers-color-scheme: light)');
let mode='auto';try{mode=localStorage.getItem('sb-theme-mode')||mode}catch{}
const apply=()=>{const t=mode==='auto'?(mq.matches?'light':'dark'):mode;r.dataset.theme=t;
document.querySelector('meta[name=theme-color]')?.setAttribute('content',t==='light'?'#ffffff':'#000000')};
apply();mq.addEventListener('change',apply);
window.sbTheme=next=>{if(next){mode=next;try{localStorage.setItem('sb-theme-mode',mode)}catch{}apply()}return mode};})();
