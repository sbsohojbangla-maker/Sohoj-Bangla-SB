// শর্ট ভিডিও: লম্বালম্বি ভিডিও নিজে থেকে শর্টে যায় (ডাটাবেস বদলাতে হয় না)
import {esc} from './core.js';
import {openWatch} from './watch.js';
document.head.insertAdjacentHTML('beforeend','<style>.is-short{display:none!important}.sgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}body .sgrid button{aspect-ratio:9/16;padding:0;margin:0;background:#000;overflow:hidden}.sgrid video,.sgrid img{width:100%;height:100%;object-fit:cover;margin:0}#sv{position:fixed;inset:0;z-index:15;background:#000;overflow-y:auto;scroll-snap-type:y mandatory}#sv section{height:100%;scroll-snap-align:start;position:relative}#sv video{width:100%;height:100%;object-fit:contain}#sv p{position:absolute;left:12px;bottom:64px;margin:0;color:#fff;text-shadow:0 1px 4px #000}body #sv button{position:absolute;width:auto;margin:0}body #sv .more{right:10px;bottom:64px}body #sv .x{left:10px;top:10px}</style>');
const memo=new Map();
export const isShort=v=>{if(v.media_type!=='video')return Promise.resolve(false);const src=v.images[0];
  if(!memo.has(src))memo.set(src,new Promise(done=>{const x=document.createElement('video');x.preload='metadata';x.muted=true;
    x.onloadedmetadata=()=>done(x.videoHeight>x.videoWidth);x.onerror=()=>done(false);setTimeout(()=>done(false),8000);x.src=src}));
  return memo.get(src)};
function play(list,n){
  const p=document.createElement('div');p.id='sv';
  p.innerHTML=list.map((v,i)=>`<section><video src="${esc(v.images[0])}" poster="${esc(v.extra?.thumb||'')}" loop playsinline preload="none"></video><p>${esc(v.body||'')}</p><button class="more" data-i="${i}">👍 💬 ↗ লাইক · কমেন্ট · শেয়ার</button><button class="x">✕</button></section>`).join('');
  const seen=new IntersectionObserver(a=>a.forEach(e=>e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.6});
  const close=()=>{seen.disconnect();p.remove();removeEventListener('hashchange',close)};
  p.onclick=e=>{if(e.target.closest('.x'))return close();const m=e.target.closest('.more');if(m){close();openWatch(list[m.dataset.i],list);return}
    if(e.target.tagName==='VIDEO')e.target.paused?e.target.play():e.target.pause()};
  addEventListener('hashchange',close);document.body.append(p);p.querySelectorAll('video').forEach(v=>seen.observe(v));p.children[n].scrollIntoView();
}
const grid=list=>{const g=document.createElement('div');g.className='sgrid';
  g.innerHTML=list.map((v,i)=>`<button data-i="${i}" aria-label="শর্ট ভিডিও চালান">${v.extra?.thumb?`<img alt="" src="${esc(v.extra.thumb)}">`:`<video muted playsinline preload="metadata" src="${esc(v.images[0])}#t=0.5"></video>`}</button>`).join('');
  g.onclick=e=>{const b=e.target.closest('button');if(b)play(list,+b.dataset.i)};return g};
// বড় তালিকা থেকে শর্ট সরিয়ে ওপরে দুই ঘরে দেখায়
export async function mountShorts(box,videos,before=box){
  const flags=await Promise.all(videos.map(isShort)),list=videos.filter((_,i)=>flags[i]);
  if(!list.length||!box.isConnected)return;
  box.querySelectorAll(':scope>article').forEach((a,i)=>a.classList.toggle('is-short',flags[i]));
  const s=document.createElement('section');s.innerHTML='<h2>শর্ট ভিডিও</h2>';s.append(grid(list));before.before(s);
}
// প্রোফাইল: পোস্ট | বড় ভিডিও | শর্ট
export async function mountTabs(box,videos){
  const flags=await Promise.all(videos.map(isShort));if(!box.isConnected)return;
  const kinds=videos.map((v,i)=>v.media_type!=='video'?'post':flags[i]?'short':'long'),bar=document.createElement('div');bar.className='row';
  bar.innerHTML=[['post','পোস্ট'],['long','বড় ভিডিও'],['short','শর্ট']].map(([k,t])=>`<button type="button" data-k="${k}">${t}</button>`).join('');
  const show=k=>{box.querySelectorAll(':scope>article').forEach((a,i)=>a.hidden=kinds[i]!==k);bar.querySelectorAll('button').forEach(b=>{b.style.opacity=b.dataset.k===k?1:.5;b.setAttribute('aria-pressed',b.dataset.k===k)})};
  bar.onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.k)};box.before(bar);show('post');
}
