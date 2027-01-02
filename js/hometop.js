// সব পেজে একই হেডার ও সার্চ। হোমপেজে বাড়তি: খাবার বাটন, মাঝের ভিডিওটিই চলবে
import './pagesearch.js';
const view=document.getElementById('view'),form=document.getElementById('search');
const home=()=>document.body.dataset.page==='home';
const H='calc(42px + env(safe-area-inset-top))';
document.head.insertAdjacentHTML('beforeend',`<style>
body::before{box-sizing:border-box;height:${H};line-height:28px}
body button#hs{display:block;position:absolute;top:env(safe-area-inset-top);right:6px;z-index:7;width:42px;min-height:40px;height:42px;margin:0;padding:0;background:none;box-shadow:none;font-size:1.2rem;color:var(--ink)}
body.hdr{padding-top:${H}}
body.hdr::before{position:fixed;top:0;left:0;right:0;z-index:6;border-bottom:1px solid var(--line)}
body.hdr button#dots,body.hdr button#hs{position:fixed;z-index:7}
body #search.float{top:${H}}
#view .vhead>.more,#view .vhead>input,#view .head>[data-find],#view input[data-q],#view .sh .top>input{display:none!important}
body #view .sh .top{position:static}
body #view .sh .top.hide{transform:none;visibility:visible}
.home-head>span>.find{display:none!important}
/* আপলোড ও প্রোফাইলে ওপরের হেডার থাকবে না */
body:is([data-page=posts],[data-page=account])::before,body:is([data-page=posts],[data-page=account]) :is(button#dots,button#hs,#search){display:none}
body:is([data-page=posts],[data-page=account]){padding-top:env(safe-area-inset-top)}
</style>`);

const hs=document.createElement('button');
hs.id='hs';hs.type='button';hs.textContent='🔍';hs.setAttribute('aria-label','খুঁজুন');
document.body.append(hs);
hs.onclick=()=>{form.hidden=!form.hidden;form.classList.remove('away');form.classList.toggle('float',scrollY>40);if(!form.hidden)form[0].focus({preventScroll:scrollY>40})};

// পুরোনো সার্চের ঘরে খাবার বাটন
const addFood=()=>{
  const old=view.querySelector('.home-head>span>.find');
  if(!old||old.parentElement.querySelector('.food'))return;
  const b=document.createElement('button');
  b.className='more food';b.setAttribute('aria-label','খাবার');b.innerHTML='<i>🍔</i><small>খাবার</small>';
  b.onclick=()=>{location.hash='#food'};
  old.before(b);
};
new MutationObserver(addFood).observe(view,{childList:true,subtree:true});addFood();

// নিচে গেলে লুকাবে, ওপরে ফিরলে হেডার আসবে, একদম ওপরে গেলে স্বাভাবিক
let from=scrollY,last=from,dir=0;
addEventListener('scroll',()=>{
  const y=scrollY,d=Math.sign(y-last);
  if(d&&d!==dir){dir=d;from=last}
  last=y;
  if(y<=4){document.body.classList.remove('hdr');form.classList.remove('float');return}
  if(Math.abs(y-from)<24)return;
  document.body.classList.toggle('hdr',dir<0);
  if(document.activeElement!==form[0]){form.hidden=true}
},{passive:true});
addEventListener('hashchange',()=>document.body.classList.remove('hdr'));

// পর্দার ঠিক মাঝের সবচেয়ে কাছের ভিডিওটিই চলবে
const busy=()=>!home()||localStorage.getItem('sb-noauto')||document.querySelector('.watch,#sv');
const feed=()=>[...view.querySelectorAll('video')].filter(v=>!v.closest('.sgrid'));
const center=()=>{
  let best=null,min=Infinity;
  for(const v of feed()){
    const r=v.getBoundingClientRect();
    if(!r.height||(Math.min(r.bottom,innerHeight)-Math.max(r.top,0))/r.height<.5)continue;
    const gap=Math.abs((r.top+r.bottom)/2-innerHeight/2);
    if(gap<min){min=gap;best=v}
  }
  return best;
};
const start=v=>{if(v&&v.paused){v.muted=true;v.play().catch(()=>{})}};
const pick=()=>{if(busy())return;const b=center();feed().forEach(v=>v!==b&&v.pause());start(b)};
let timer;
addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(pick,250)},{passive:true});
view.addEventListener('play',e=>{if(busy())return;const b=center();if(b&&b!==e.target){e.target.pause();start(b)}},true);
view.addEventListener('loadeddata',()=>setTimeout(pick,250),true);
