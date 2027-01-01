// ওপরের ও নিচের বাটন একই নিয়মে: নিচে গেলে পুরোটা লুকাবে, ওপরে ফিরলে পুরোটা আসবে
import './hometop.js';
import './ordernotify.js';
const form=document.getElementById('search'),nav=document.getElementById('nav');
const row=()=>document.querySelector('#view .vhead'); // ভিডিও পেজ (হোম: hometop.js)
const STEP=24; // এতটুকু স্ক্রল হলে তবেই বদলাবে, সামান্য নড়াচড়ায় কাঁপবে না
const reset=()=>{const r=row();if(r){r.classList.remove('float','away');r.parentElement.style.minHeight=''}form.classList.remove('float','away')};
const show=on=>{
  nav.classList.toggle('off',!on);
  const r=row();if(!r)return;
  if(r.parentElement.getBoundingClientRect().bottom>0){reset();return}
  if(!on){if(document.activeElement!==form[0]){r.classList.add('away');form.classList.add('away')}return}
  if(!r.classList.contains('float')){r.parentElement.style.minHeight=r.parentElement.offsetHeight+'px';r.classList.add('float','away');r.offsetHeight}
  r.classList.remove('away');form.classList.remove('away');
};
const watcher=(get,apply)=>{let from=get(),last=from,dir=0;return()=>{const y=get(),d=Math.sign(y-last);if(d&&d!==dir){dir=d;from=last}last=y;
  if(y<=80)apply(true);else if(Math.abs(y-from)>=STEP)apply(dir<0)}};
const page=watcher(()=>scrollY,show);
addEventListener('scroll',()=>{const r=row();if(r&&r.parentElement.getBoundingClientRect().bottom>0)reset();page()},{passive:true});
// ভিডিও দেখার পর্দার ভেতরের স্ক্রল
const inner=new WeakMap();
document.addEventListener('scroll',e=>{const t=e.target;if(!t.classList?.contains('watch'))return;
  if(!inner.has(t))inner.set(t,watcher(()=>t.scrollTop,on=>nav.classList.toggle('off',!on)));inner.get(t)()},true);
addEventListener('hashchange',()=>{reset();nav.classList.remove('off')});
