// ভিডিওর শুরুতে অ্যাড (৫ সেকেন্ড পর স্কিপ), নিচে ইন্সটল/ভিজিট কার্ড, হোম ফিডে অ্যাড
import {db,esc,user} from './core.js';
import {adCard} from './adcard.js';
import {GOOGLE} from './adconfig.js';
let cache;
const ads=()=>cache||=(async()=>{
  const {data:st}=await db.from('settings').select('ads_on').single();if(st&&!st.ads_on)return [];
  const {data}=await db.from('ads').select('id,title,body,images,video,cta,link,area,target_views,views,starts_at,ends_at').eq('approved',true).gt('ends_at',new Date().toISOString()).limit(50);
  let d='';const u=await user();if(u){const {data:p}=await db.from('profiles').select('area').eq('id',u.id).single();d=(p?.area||'').split(',').pop().trim()}
  const bd=Intl.DateTimeFormat().resolvedOptions().timeZone==='Asia/Dhaka';
  return (data||[]).filter(a=>!a.area||a.area==='পুরো বিশ্ব'||(a.area==='বাংলাদেশ'?bd:a.area===d)).sort(()=>Math.random()-.5);
})().catch(()=>{cache=null;return []});
// সময়ের তুলনায় ভিউ কম হলে অ্যাডটি "পিছিয়ে"
const behind=a=>{const s=Date.parse(a.starts_at),e=Date.parse(a.ends_at);return a.target_views>0&&e>s&&(a.views||0)<a.target_views*Math.min(1,(Date.now()-s)/(e-s))*.9};
// অ্যাড যত বেশি, তত ঘন ঘন; কোনো অ্যাড পিছিয়ে থাকলে আরেকটু বেশি
const pace=l=>{const n=l.length,[video,feed]=n<3?[5,10]:n<8?[3,8]:n<20?[2,6]:[2,5],more=l.some(behind)?1:0;return {video:Math.max(2,video-more),feed:feed-more*2}};
let turn=0;const next=l=>{const late=l.filter(behind),p=late.length&&turn%2===0?late:l;return p[turn++%p.length]};
const small=a=>adCard({...a,video:null,images:(a.images||[]).slice(0,1)});
document.head.insertAdjacentHTML('beforeend',`<style>
.pre{position:absolute;inset:0;z-index:2;background:#000;color:#fff}
.pre>video,.pre>img{width:100%!important;height:100%!important;max-height:none!important;object-fit:contain!important;margin:0}
.pre .tag{position:absolute;left:8px;top:8px;background:#000a;padding:2px 8px;border-radius:4px;font-size:12px}
body .pre button{position:absolute;right:8px;bottom:12px;width:auto;min-height:0;margin:0;padding:8px 14px;background:#000c;color:#fff;border:1px solid #fff8;box-shadow:none}
body .pre button.snd{right:auto;left:8px}
.pre .line{position:absolute;left:0;bottom:0;height:4px;width:0;background:#ffcc00}
.watch .player .back{z-index:3}
.adc{position:relative}body .adc>button.adx{position:absolute;top:6px;right:6px;z-index:1;width:32px;height:32px;min-height:0;margin:0;padding:0;border-radius:50%;border:0;background:#000a;color:#fff;box-shadow:none}
.adnext .adc{margin:0;border-radius:0}.adnext img{max-height:90px;object-fit:cover;width:100%}
.adc a.cta{display:block;text-align:center;padding:10px;margin-top:6px;background:#1877f2;color:#fff;border-radius:8px;text-decoration:none;font-weight:700}
.posts>.adc{margin:0;border-radius:0;border-bottom:7px solid var(--line)}
</style>`);
// ক্রস চিহ্ন দিয়ে অ্যাডের কার্ড কাটা যায়
const closable=c=>{if(!c||c.querySelector('.adx'))return;const b=document.createElement('button');b.type='button';b.className='adx';b.textContent='✕';b.setAttribute('aria-label','বিজ্ঞাপন বন্ধ করুন');b.onclick=()=>c.remove();c.prepend(b)};
// পরপর দুটি অ্যাড যেন না আসে
const GAP=45000;let lastAd=0,seenVideos=0,slot=0;
const done=new WeakSet(),later=new WeakMap();
async function roll(main,at){
  if(main.closest('.official'))return; // অ্যাডমিনের পোস্টে বিজ্ঞাপন নয়
  const inWatch=!!main.closest('.watch'),host=inWatch?main.closest('.player'):main.closest('.thumb');
  const list=await ads();if(!list.length||!host?.isConnected)return;
  if(!at){
    // সব ভিডিওতে নয়: অ্যাডের সংখ্যা অনুযায়ী কয়েকটির একটিতে
    if(seenVideos++%pace(list).video)return;
    // পালা করে শুরুতে, মাঝে, শেষে (হোমে শেষে নয়); ছোট ভিডিওতে মাঝে নয়
    if(!(main.duration>0))await new Promise(r=>{main.addEventListener('loadedmetadata',r,{once:true});setTimeout(r,4000)});
    let where=(inWatch?['start','middle','end']:['start','middle'])[slot++%(inWatch?3:2)];
    if(where==='middle'&&!(main.duration>=40))where='start';
    if(where!=='start'){later.set(main,where);return}
  }
  if(Date.now()-lastAd<GAP||!main.isConnected)return;
  lastAd=Date.now();
  const a=next(list),src=a.video||a.images?.[0];if(!src)return;
  main.pause();host.style.position='relative';
  const o=document.createElement('div');o.className='pre';
  o.innerHTML=`${a.video?`<video playsinline src="${esc(a.video)}"></video>`:`<img alt="${esc(a.title)}" src="${esc(src)}">`}<span class="tag">বিজ্ঞাপন</span>${a.video?'<button type="button" class="snd">🔇</button>':''}<button type="button" class="skip" disabled></button><i class="line"></i>`;
  ['click','pointerup'].forEach(n=>o.addEventListener(n,e=>e.stopPropagation()));
  host.append(o);
  const card=document.createElement('div');card.className='adnext';card.innerHTML=small(a);closable(card.firstElementChild);
  const anchor=inWatch?host:host.closest('article')?.querySelector('.stats')||host;
  if(inWatch)anchor.after(card);else{anchor.closest('article').querySelector('.adnext')?.remove();anchor.before(card)}
  const v=o.querySelector('video'),skip=o.querySelector('.skip'),line=o.querySelector('.line'),snd=o.querySelector('.snd');
  if(v){v.muted=!inWatch;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})});snd.textContent=v.muted?'🔇':'🔊';
    snd.onclick=()=>{v.muted=!v.muted;snd.textContent=v.muted?'🔇':'🔊'}}
  let sec=0,seen=true,stuck=0,last=0;
  const eye=new IntersectionObserver(x=>{seen=x[0].isIntersecting;if(!v||!o.isConnected)return;seen?v.play().catch(()=>{}):v.pause()},{threshold:.45});eye.observe(host);
  const finish=resume=>{clearInterval(timer);eye.disconnect();v?.pause();o.remove();if(resume&&at!=='end'&&main.isConnected&&seen)main.play().catch(()=>{})};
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
  if(!m.matches?.('.fb .thumb>video,.watch .player>video')||done.has(m))return;done.add(m);roll(m).catch(console.error)},true);
addEventListener('ended',e=>{const m=e.target;if(later.get(m)==='end'){later.delete(m);roll(m,'end').catch(console.error)}},true);
addEventListener('timeupdate',e=>{const m=e.target;if(later.get(m)==='middle'&&m.currentTime>=m.duration/2){later.delete(m);roll(m,'middle').catch(console.error)}},true);
// নিজের অ্যাড কম থাকলে Google অ্যাড
let loaded=false;
function google(after){
  after.insertAdjacentHTML('afterend',`<div class="card adc"><small>বিজ্ঞাপন</small><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(GOOGLE.client)}" data-ad-slot="${esc(GOOGLE.slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins></div>`);
  closable(after.nextElementSibling);
  if(!loaded){loaded=true;const s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+encodeURIComponent(GOOGLE.client);document.head.append(s)}
  (window.adsbygoogle=window.adsbygoogle||[]).push({});
}
export async function feedAds(list){
  const l=await ads(),g=GOOGLE.client&&GOOGLE.slot;if(!l.length&&!g)return;
  const posts=[...list.querySelectorAll(':scope>article:not(.is-short):not(.official)')],every=pace(l).feed;
  const spots=posts.length<4?posts.slice(-1):posts.filter((_,i)=>i%every===3);
  spots.forEach((p,n)=>{
    if(g&&(!l.length||(l.length<3&&n%2)))return google(p);
    p.insertAdjacentHTML('afterend',adCard(next(l)));closable(p.nextElementSibling)});
}
