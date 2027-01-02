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

// শর্ট স্ক্রিন: ছোট কালো ঘর, নামের পাশে সময়, কাছাকাছি বাটন, লেখা ছাড়া
document.head.insertAdjacentHTML('beforeend',`<style>
html body #sv .who{flex:0 0 88px;display:flex;flex-wrap:wrap;align-content:flex-start;align-items:center;column-gap:6px;padding:6px 12px calc(6px + env(safe-area-inset-bottom))}
html body #sv .who a{order:1}
html body #sv .who>small{order:2}
html body #sv .who [data-t]{order:3;width:100%}
html body #sv .side{right:4px;gap:2px;bottom:calc(96px + env(safe-area-inset-bottom))}
html body #sv .side button{width:48px!important;min-height:0!important;margin:0;padding:6px 0!important;gap:0!important;line-height:1.1}
html body #sv .side :is([data-a=share],[data-a=save],[data-a=sound],[data-a=use]) b{display:none!important}
</style>`);

// লাইক, কমেন্ট, শেয়ার, ভিউ: ১০০০-এর বেশি হলে K, M, B
(()=>{const D='০১২৩৪৫৬৭৮৯',f=new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1});
const unit={'হা':1e3,'লা':1e5,'কো':1e7};
const num=/([০-৯][০-৯,]*(?:\.[০-৯]+)?)(?:\s?(হাজার|হা|লাখ|লা|কোটি|কো)(?![\u0980-\u09FF])\.?)?/g;
const short=(all,n,u)=>{const v=+n.replace(/,/g,'').replace(/[০-৯]/g,d=>D.indexOf(d))*(u?unit[u.slice(0,2)]:1);
  return v<1000?all:f.format(v).replace(/\d/g,d=>D[d])};
const counts='#sv .side b,.stats span,.fbar b,.fbar [data-a=talk],.watch .acts [data-a=like],.watch .acts [data-a=talk]';
const views='.vcard .row small,.watch .info>small';
const fix=(sel,re,fn)=>document.querySelectorAll(sel).forEach(el=>el.childNodes.forEach(t=>{
  if(t.nodeType!==3)return;const s=t.nodeValue.replace(re,fn);if(s!==t.nodeValue)t.nodeValue=s}));
const view=new RegExp(num.source+'(?=\\s*ভিউ)','g');
new MutationObserver(()=>{fix(counts,num,short);fix(views,view,short)}).observe(document.documentElement,{childList:true,characterData:true,subtree:true});
window.sbShort=s=>s.replace(num,short)})();

// বাটন একটু বড় ও ওপরে, কালো ঘর ভিডিওর সাথে আস্তে আস্তে মিশবে
document.head.insertAdjacentHTML('beforeend',`<style>
html body #sv .side{z-index:2;gap:6px;bottom:calc(130px + env(safe-area-inset-bottom))}
html body #sv .side button{width:54px!important;padding:8px 0!important;font-size:26px}
html body #sv .side .sb-ic,html body #sv .side .sb-ic svg{width:27px;height:27px}
html body #sv .side b{font-size:12px}
html body #sv .who{position:relative;z-index:1;flex:0 0 calc(144px + env(safe-area-inset-bottom));margin-top:-56px;padding-top:58px;background:linear-gradient(to bottom,transparent 0,rgba(0,0,0,.3) 22px,rgba(0,0,0,.7) 44px,#000 70px)}
</style>`);

// ফোনের ব্যাক বাটন: আগে মেনু/কমেন্ট বন্ধ, তারপর শর্ট বন্ধ
(()=>{let n=0,skip=0;
const sub=()=>document.querySelector('.vsheet,dialog.sbc[open]');
const sync=()=>{const want=document.getElementById('sv')?(sub()?2:1):0;
  while(n<want)history.pushState({sv:++n},'');
  if(n>want){const d=n-want;n=want;if(history.state?.sv){skip++;history.go(-d)}}};
new MutationObserver(sync).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
addEventListener('popstate',()=>{if(skip){skip--;return}if(!n)return;n--;const s=sub();
  if(s){if(s.close)s.close();else s.remove()}else document.querySelector('#sv [data-a=back]')?.click()})})();

// সার্চ, ⋮ মেনু, কমেন্ট: বাইরে চাপ দিলে বা স্ক্রল করলে বন্ধ (কিছু লেখা থাকলে থাকবে)
(()=>{const out=t=>{let hit=false;
  const s=document.getElementById('search');
  if(s&&!s.hidden&&!s.querySelector('input').value.trim()&&!t.closest('#search,button.find')){s.querySelector('input').blur();s.hidden=true}
  document.querySelectorAll('#sv .bar input,.vhead input').forEach(i=>{if(!i.hidden&&!i.value.trim()&&!t.closest('input,[data-a=find],.vhead button')){i.blur();i.hidden=true}});
  document.querySelectorAll('.vsheet,.dmenu').forEach(m=>{if(!m.contains(t)&&!t.closest('.dots,[data-a=menu]')){m.remove();hit=true}});
  return hit};
const typed=d=>[...d.querySelectorAll('input,textarea')].some(i=>i.value.trim());
const outside=(d,p)=>{const r=d.getBoundingClientRect();return p.clientY<r.top||p.clientY>r.bottom||p.clientX<r.left||p.clientX>r.right};
addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
  if(t.matches('dialog[open]')&&e.detail&&outside(t,e)&&!typed(t))return t.close();
  if(out(t)){e.preventDefault();e.stopPropagation()}},true);
let at=null;
addEventListener('touchstart',e=>{at=e.touches[0]},{capture:true,passive:true});
const moved=e=>{const t=e.target,p=e.touches?.[0];if(!t.closest)return;
  if(p&&at&&Math.hypot(p.clientX-at.clientX,p.clientY-at.clientY)<12)return;
  out(t);
  document.querySelectorAll('dialog[open]').forEach(d=>{if((!d.contains(t)||(at&&t===d&&outside(d,at)))&&!typed(d))d.close()});
  document.querySelectorAll('.sheet').forEach(s=>{if(t===s)s.remove()})};
addEventListener('touchmove',moved,{capture:true,passive:true});
addEventListener('wheel',moved,{capture:true,passive:true})})();
