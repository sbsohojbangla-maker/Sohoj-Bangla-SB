// ভিডিওর শুরুতে অ্যাড (৫ সেকেন্ড পর স্কিপ), নিচে ইন্সটল/ভিজিট কার্ড, হোম ফিডে অ্যাড
import {db,esc,user} from './core.js';
import {adCard} from './adcard.js';
let cache;
const ads=()=>cache||=(async()=>{
  const {data:st}=await db.from('settings').select('ads_on').single();if(st&&!st.ads_on)return [];
  const {data}=await db.from('ads').select('id,title,body,images,video,cta,link,area').eq('approved',true).gt('ends_at',new Date().toISOString()).limit(50);
  let d='';const u=await user();if(u){const {data:p}=await db.from('profiles').select('area').eq('id',u.id).single();d=(p?.area||'').split(',').pop().trim()}
  const bd=Intl.DateTimeFormat().resolvedOptions().timeZone==='Asia/Dhaka';
  return (data||[]).filter(a=>!a.area||a.area==='পুরো বিশ্ব'||(a.area==='বাংলাদেশ'?bd:a.area===d)).sort(()=>Math.random()-.5);
})().catch(()=>{cache=null;return []});
let turn=0;const next=l=>l[turn++%l.length];
const small=a=>adCard({...a,video:null,images:(a.images||[]).slice(0,1)});
document.head.insertAdjacentHTML('beforeend',`<style>
.pre{position:absolute;inset:0;z-index:2;background:#000;color:#fff}
.pre>video,.pre>img{width:100%!important;height:100%!important;max-height:none!important;object-fit:contain!important;margin:0}
.pre .tag{position:absolute;left:8px;top:8px;background:#000a;padding:2px 8px;border-radius:4px;font-size:12px}
body .pre button{position:absolute;right:8px;bottom:12px;width:auto;min-height:0;margin:0;padding:8px 14px;background:#000c;color:#fff;border:1px solid #fff8;box-shadow:none}
body .pre button.snd{right:auto;left:8px}
.pre .line{position:absolute;left:0;bottom:0;height:4px;width:0;background:#ffcc00}
.watch .player .back{z-index:3}
.adnext .adc{margin:0;border-radius:0}.adnext img{max-height:90px;object-fit:cover;width:100%}
.adc a.cta{display:block;text-align:center;padding:10px;margin-top:6px;background:#1877f2;color:#fff;border-radius:8px;text-decoration:none;font-weight:700}
.posts>.adc{margin:0;border-radius:0;border-bottom:7px solid var(--line)}
</style>`);
const done=new WeakSet();let homeCount=0;
async function preroll(main){
  const inWatch=!!main.closest('.watch'),host=inWatch?main.closest('.player'):main.closest('.thumb');
  const list=await ads();if(!list.length||!host?.isConnected)return;
  // হোমে প্রতি ৩টি ভিডিওতে একবার, ভিডিও পর্দায় প্রতিবার
  if(!inWatch&&homeCount++%3)return;
  const a=next(list),src=a.video||a.images?.[0];if(!src)return;
  main.pause();host.style.position='relative';
  const o=document.createElement('div');o.className='pre';
  o.innerHTML=`${a.video?`<video playsinline src="${esc(a.video)}"></video>`:`<img alt="${esc(a.title)}" src="${esc(src)}">`}<span class="tag">বিজ্ঞাপন</span>${a.video?'<button type="button" class="snd">🔇</button>':''}<button type="button" class="skip" disabled></button><i class="line"></i>`;
  ['click','pointerup'].forEach(n=>o.addEventListener(n,e=>e.stopPropagation()));
  host.append(o);
  const card=document.createElement('div');card.className='adnext';card.innerHTML=small(a);
  const anchor=inWatch?host:host.closest('article')?.querySelector('.stats')||host;
  if(inWatch)anchor.after(card);else{anchor.closest('article').querySelector('.adnext')?.remove();anchor.before(card)}
  const v=o.querySelector('video'),skip=o.querySelector('.skip'),line=o.querySelector('.line'),snd=o.querySelector('.snd');
  if(v){v.muted=!inWatch;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})});snd.textContent=v.muted?'🔇':'🔊';
    snd.onclick=()=>{v.muted=!v.muted;snd.textContent=v.muted?'🔇':'🔊'}}
  let sec=0,seen=true,stuck=0,last=0;
  const eye=new IntersectionObserver(x=>{seen=x[0].isIntersecting;if(!v||!o.isConnected)return;seen?v.play().catch(()=>{}):v.pause()},{threshold:.45});eye.observe(host);
  const finish=resume=>{clearInterval(timer);eye.disconnect();v?.pause();o.remove();if(resume&&main.isConnected&&seen)main.play().catch(()=>{})};
  const timer=setInterval(()=>{
    if(!host.isConnected)return finish(false);
    if(!seen||document.hidden)return;
    if(!main.paused)main.pause();
    if(v){sec=v.currentTime;stuck=sec===last?stuck+.2:0;last=sec;if(v.ended||v.error||stuck>8)return finish(true)}else sec+=.2;
    const total=v?(v.duration||15):8;line.style.width=Math.min(100,sec/total*100)+'%';
    const left=Math.ceil(5-sec);skip.disabled=left>0;skip.textContent=left>0?`${left} সেকেন্ড পর স্কিপ`:'স্কিপ করুন ⏭';
    if(!v&&sec>=total)finish(true);
  },200);
  skip.onclick=()=>finish(true);
}
addEventListener('play',e=>{const m=e.target;
  if(!m.matches?.('.fb .thumb>video,.watch .player>video')||done.has(m))return;done.add(m);preroll(m).catch(console.error)},true);
// হোম ফিডে প্রতি ৩টি পোস্টের পর একটি অ্যাড
export async function feedAds(list){
  const l=await ads();if(!l.length)return;
  const posts=[...list.querySelectorAll(':scope>article:not(.is-short)')];
  const spots=posts.length<3?posts.slice(-1):posts.filter((_,i)=>i%3===2);
  spots.forEach(p=>p.insertAdjacentHTML('afterend',adCard(next(l))));
}
