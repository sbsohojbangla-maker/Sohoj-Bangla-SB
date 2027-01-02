// থিম: ডিফল্টে ফোনের সেটিং অনুযায়ী (অটো); মেনু থেকে সাদা বা কালো বেছে নেওয়া যায়
(()=>{const r=document.documentElement,mq=matchMedia('(prefers-color-scheme: light)');
let mode='auto';try{mode=localStorage.getItem('sb-theme-mode')||mode}catch{}
const apply=()=>{const t=mode==='auto'?(mq.matches?'light':'dark'):mode;r.dataset.theme=t;
document.querySelector('meta[name=theme-color]')?.setAttribute('content',t==='light'?'#ffffff':'#000000')};
apply();mq.addEventListener('change',apply);
window.sbTheme=next=>{if(next){mode=next;try{localStorage.setItem('sb-theme-mode',mode)}catch{}apply()}return mode};})();

// শর্ট ও ভিডিও স্ক্রিন: ঘর ছাড়া বাটন, সার্চ ⋮ এর পাশে, নিচে আলাদা কালো ঘর
document.head.insertAdjacentHTML('beforeend',`<style>
html body #sv .bar button,html body #sv .side button,html body .watch .player .back,html body .watch .player .dots{background:transparent!important;border:0!important;box-shadow:none!important;color:#fff!important;filter:drop-shadow(0 1px 3px #000)}
html body #sv .side [aria-pressed=true]{color:#4c8dff!important}
html body #sv .bar{justify-content:flex-start}
html body #sv .bar [data-a=find]{margin-left:auto}
html body #sv .bar input{flex:1;min-width:0}
html body #sv section{display:flex;flex-direction:column;background:#000}
html body #sv section>video{flex:1;min-height:0;height:auto;object-fit:contain!important}
html body #sv .who{position:static;flex:0 0 132px;box-sizing:border-box;overflow-y:auto;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:#000;color:#fff;text-shadow:none}
html body #sv .side{bottom:calc(142px + env(safe-area-inset-bottom))}
</style>`);

// হোমের শর্ট কার্ড: সামনে এলে ৩ সেকেন্ড চলে থামে
(()=>{const done=new WeakSet();
const io=new IntersectionObserver(a=>a.forEach(e=>{const v=e.target;clearTimeout(v._t);
  if(!e.isIntersecting||localStorage.getItem('sb-noauto'))return v.pause();
  v.muted=true;try{v.currentTime=0}catch{}v.play().then(()=>{v._t=setTimeout(()=>v.pause(),3000)}).catch(()=>{})}),{threshold:.6});
new MutationObserver(()=>document.querySelectorAll('.sgrid video').forEach(v=>{if(!done.has(v)){done.add(v);io.observe(v)}})).observe(document.documentElement,{childList:true,subtree:true});
// দুই কার্ড একসাথে চলতে পারে: অন্য ভিডিও থামানোর নিয়ম থেকে বাদ (main.js-এর আগে বসে)
addEventListener('play',e=>{if(e.target.closest?.('.sgrid'))e.stopImmediatePropagation()},true)})();
