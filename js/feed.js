import {more} from './vmenu.js';
// ফিড: ফুল-প্রস্থ ভিডিও, নাম-ফলো-তিন ডট, সংখ্যা সারি, পরিচিত হতে পারেন
import {db,esc,user,ago,aiTag} from './core.js';
import {like,talk,share} from './shorts.js?v=3';
const short=n=>new Intl.NumberFormat('bn-BD',{notation:'compact',maximumFractionDigits:1}).format(+n||0);
document.head.insertAdjacentHTML('beforeend',`<style>
body .posts{display:block;max-width:600px;margin-inline:auto}
body .posts article.fb{width:100vw;max-width:600px;margin:0 0 0 calc(50% - 50vw);padding:0 0 4px;border:0;border-bottom:7px solid var(--line);border-radius:0;box-shadow:none;background:var(--card);overflow:visible}
@media(min-width:600px){body .posts article.fb{width:100%;margin-left:0}}
body .posts .fb .thumb{display:block;width:100%;margin:0;padding:0;border:0;border-radius:0;max-height:none;box-shadow:none;background:#000;overflow:hidden}
body .posts .fb .thumb video,body .posts .fb .thumb>img{display:block;width:100%!important;height:auto!important;max-height:none!important;margin:0;border-radius:0;object-fit:cover!important}
body .posts .fb>.row{display:flex;gap:10px;align-items:center;padding:10px 12px}
.fhead{flex:1;min-width:0}.fhead a{font-weight:700;color:var(--ink);text-decoration:none}.fhead small{display:block;opacity:.65}
body .fb .flw,body .fb .dots{width:auto;min-height:0;margin:0;padding:4px 8px;background:none;border:0;box-shadow:none;color:#1877f2;font-weight:700}
body .fb .dots{color:var(--ink);font-size:22px}
.cap{margin:0;padding:0 12px 10px}
.stats{display:flex;gap:12px;padding:8px 12px;font-size:14px;opacity:.75}.stats span:first-child{margin-right:auto}
body .fb .fbar{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin:0 12px;border-top:1px solid var(--line)}
body .fb .fbar button{border:0;background:none;box-shadow:none;margin:0}
body .fb .fbar [aria-pressed=true]{color:#1877f2}
.pymk{width:100vw;max-width:600px;margin-left:calc(50% - 50vw);padding:10px 0;border-bottom:7px solid var(--line);background:var(--card)}
@media(min-width:600px){.pymk{width:100%;margin-left:0}}
.pymk h3{margin:0;padding:0 12px 8px}
.plist{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 12px}
.plist.all{flex-wrap:wrap;overflow:visible}
.pc{flex:0 0 68%;max-width:250px;scroll-snap-align:start;border:1px solid var(--line);border-radius:12px;overflow:hidden}
.plist.all .pc{flex:1 0 44%}
.pc .ph{display:grid;place-items:center;aspect-ratio:1;background:var(--line);font-size:54px;color:var(--ink);text-decoration:none}
.pc img{width:100%;height:100%;object-fit:cover}
.pc div{padding:8px}.pc small{display:block;min-height:2.8em;opacity:.7}
.pc .bt{display:flex;gap:6px;padding:0}
body .pc button,body .pymk>button{margin:0;min-height:0;padding:8px;box-shadow:none;border:0;background:var(--line);color:var(--ink)}
body .pc button[data-f]{flex:1;background:#1877f2;color:#fff}
body .pymk>button{display:block;margin:8px auto 0;background:none}
.sheet{position:fixed;inset:0;z-index:30;background:#0007;display:flex;align-items:flex-end;justify-content:center}
.sheet>div{width:100%;max-width:600px;background:var(--card);color:var(--ink);padding:12px;border-radius:16px 16px 0 0}
body .sheet button{display:block;width:100%;margin:4px 0;text-align:left;background:none;color:var(--ink);border:0;box-shadow:none}
</style>`);
let me=null,mine=new Set();
const login=()=>{if(!me)alert('এটি করতে প্রোফাইল থেকে লগইন করুন।');return me};
const label=id=>mine.has(id)?'ফলো করছেন':'ফলো করুন';
async function follow(id){
  if(!login())return;const on=mine.has(id);
  const {error}=on?await db.from('follows').delete().eq('creator',id):await db.from('follows').insert({creator:id});
  if(error)return alert('হয়নি, আবার চেষ্টা করুন।');
  on?mine.delete(id):mine.add(id);document.querySelectorAll(`[data-f="${id}"]`).forEach(b=>b.textContent=label(id));
}
function menu(v,a){
  const s=document.createElement('div');s.className='sheet';
  const why=['ভুয়া বা প্রতারণা','অশ্লীল বা আপত্তিকর','হয়রানি বা ঘৃণা','সহিংসতা','অন্যের কনটেন্ট চুরি'];
  s.innerHTML=`<div role="dialog" aria-label="পোস্টের অপশন"><b>রিপোর্ট বা অভিযোগ করুন</b>${why.map(w=>`<button data-r="${w}">🚩 ${w}</button>`).join('')}<button data-a="other">✍️ অন্য কিছু লিখে জানান</button><button data-a="hide">🙈 এই পোস্ট আর দেখতে চাই না</button><button data-a="copy">🔗 লিংক কপি করুন</button><button data-a="shut">বন্ধ করুন</button></div>`;
  s.onclick=async e=>{
    if(e.target===s)return s.remove();const b=e.target.closest('button');if(!b)return;s.remove();
    const k=b.dataset.a;
    if(k==='shut')return;
    if(k==='hide'){hidden(v.post);a.remove();return}
    if(k==='copy')return navigator.clipboard.writeText(location.origin+location.pathname+'#user/'+v.user_id+'/'+v.post).then(()=>alert('লিংক কপি হয়েছে।'));
    if(!login())return;
    const reason=b.dataset.r||prompt('আপনার অভিযোগ লিখুন')?.trim();if(!reason)return;
    const {error}=await db.from('reports').insert({post_id:v.post,reason});
    alert(error?'রিপোর্ট যায়নি, আবার চেষ্টা করুন।':'রিপোর্ট জমা হয়েছে।');
  };
  document.body.append(s);
}
const store=(k,add)=>{let a=[];try{a=JSON.parse(localStorage.getItem(k))||[]}catch{}if(add!==undefined){a.push(add);try{localStorage.setItem(k,JSON.stringify(a))}catch{}}return a};
const hidden=id=>store('hidePosts',id);
function decorate(a,v,count){
  const row=a.querySelector('.row'),info=row.lastElementChild,job=[v.extra?.role,v.extra?.job].filter(Boolean).join(' · ')||v.category||'';
  info.className='fhead';
  info.innerHTML=`<a href="#user/${v.user_id}">${esc(v.who.name||'ব্যবহারকারী')}</a>${aiTag(v)}${v.user_id===me?.id?'':` <button type="button" class="flw" data-f="${v.user_id}">${label(v.user_id)}</button>`}<small>${esc([ago(v.created_at),job,v.area].filter(Boolean).join(' · '))}</small>`;
  const dots=document.createElement('button');dots.type='button';dots.className='dots';dots.textContent='⋯';dots.setAttribute('aria-label','আরও অপশন');row.append(dots);
  dots.onclick=()=>menu(v,a);info.querySelector('.flw')?.addEventListener('click',()=>follow(v.user_id));
  if(v.body)row.insertAdjacentHTML('afterend',`<p class="cap"></p>`);
  if(v.extra?.desc)(a.querySelector('.cap')||row).insertAdjacentHTML('afterend',`<p class="cap desc"></p>`);
  if(v.body)a.querySelector('.cap:not(.desc)')?.append(more(v.body));
  if(v.extra?.desc)a.querySelector('.desc')?.append(more(v.extra.desc,120));
  const bar=a.querySelector('.fbar'),stats=document.createElement('div');stats.className='stats';
  let shares=count;
  const paint=()=>stats.innerHTML=`<span>👍❤️ ${short(v.likes)}</span><span>${short(v.comments)} কমেন্ট</span><span>${short(shares)} শেয়ার</span>${v.media_type==='video'?`<span>${short(v.views)} ভিউ</span>`:''}`;
  paint();bar.before(stats);
  bar.innerHTML='<button type="button" data-a="like">👍 লাইক<b hidden></b></button><button type="button" data-a="talk">💬 কমেন্ট</button><button type="button" data-a="share">↗ শেয়ার</button>';
  new MutationObserver(paint).observe(bar.querySelector('b'),{childList:true,characterData:true,subtree:true});
  new MutationObserver(paint).observe(a,{childList:true,subtree:false});
  a.addEventListener('click',()=>setTimeout(paint,1500));
  bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.a;
    if(k==='like')return like(v,b);if(k==='talk')return talk(v,a);
    share(v);if(me)db.from('shares').insert({post_id:v.post}).then(({error})=>{if(!error){shares++;paint()}})};
}
async function people(){
  const {data}=await db.from('profiles').select('id,name,avatar_url,category,sub,title,area,lat,lng').order('created_at',{ascending:false}).limit(200);
  const self=(data||[]).find(p=>p.id===me?.id),gone=new Set(store('noSuggest'));
  const km=p=>self?.lat!=null&&p.lat!=null?111*Math.hypot(p.lat-self.lat,(p.lng-self.lng)*Math.cos(self.lat*Math.PI/180)):null;
  const score=p=>(self?.area&&p.area===self.area?100:0)+(km(p)!=null?Math.max(0,80-km(p)):0)+(self?.category&&p.category===self.category?20:0);
  return (data||[]).filter(p=>p.name&&p.id!==me?.id&&!mine.has(p.id)&&!gone.has(p.id)).map(p=>({...p,d:km(p),s:score(p)})).sort((x,y)=>y.s-x.s).slice(0,20);
}
function box(list){
  const s=document.createElement('section');s.className='pymk';
  s.innerHTML=`<h3>পরিচিত হতে পারেন</h3><div class="plist">${list.map(p=>`<div class="pc" data-id="${p.id}"><a class="ph" href="#user/${p.id}">${p.avatar_url?`<img loading="lazy" alt="" src="${esc(p.avatar_url)}">`:esc([...p.name][0])}</a><div><b>${esc(p.name)}</b><small>${esc([p.title||p.sub||p.category,p.area,p.d!=null&&short(p.d)+' কিমি'].filter(Boolean).join(' · '))}</small><div class="bt"><button type="button" data-f="${p.id}">${label(p.id)}</button><button type="button" data-x>সরান</button></div></div></div>`).join('')}</div><button type="button" data-all>সব দেখুন ›</button>`;
  s.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.f)follow(b.dataset.f);
    else if('x'in b.dataset){const c=b.closest('.pc');store('noSuggest',c.dataset.id);c.remove()}
    else s.querySelector('.plist').classList.toggle('all')};
  return s;
}
export async function enhance(list,videos){
  const arts=[...list.querySelectorAll(':scope>article')];
  me=await user();
  if(me){const {data}=await db.from('follows').select('creator');mine=new Set((data||[]).map(x=>x.creator))}
  const {data:sh}=await db.rpc('share_counts',{ids:videos.map(v=>v.post)});
  const off=new Set(store('hidePosts'));
  arts.forEach((a,i)=>{const v=videos[i];if(off.has(v.post))return a.remove();decorate(a,v,sh?.find(x=>x.id===v.post)?.shares||0)});
  const all=await people();if(!all.length)return;
  const seen=[...list.querySelectorAll(':scope>article:not(.is-short)')];
  // প্রতি ৪টি পোস্টের পর একবার
  (seen.length<3?[seen.at(-1)]:seen.filter((_,i)=>i%4===2)).forEach((a,n)=>{const part=all.slice(n*6,n*6+6);if(a&&part.length)a.after(box(part))});
}
