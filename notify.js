// হোমে কমিউনিটি ও নোটিফিকেশন বাটন, আর ফলো করা মানুষের নতুন পোস্টের খবর
import {db,esc,user} from './js/core.js';
import {loadVideos} from './js/pages/video.js';
import {openWatch} from './js/watch.js';
let me,items=[],people={},shown=0;
const btn=(text,fn)=>{const b=document.createElement('button');b.type='button';b.className='more';b.textContent=text;b.onclick=fn;return b};
const unread=()=>items.filter(x=>!x.seen).length;
const bar=document.createElement('button');bar.type='button';bar.hidden=true;
bar.style.cssText='position:fixed;left:12px;right:12px;top:calc(8px + env(safe-area-inset-top));z-index:100;padding:12px;border:0;border-radius:12px;background:#ff5a36;color:#fff;font:inherit;box-shadow:0 3px 12px #0006';
const panel=document.createElement('dialog');
panel.style.cssText='width:min(92vw,480px);max-height:75vh;border:0;border-radius:16px;padding:16px';
document.body.append(bar,panel);
const who=x=>esc(people[x.actor]||'একজন');
function paint(){document.querySelectorAll('.bell').forEach(b=>b.innerHTML=`<i>🔔${unread()?' '+unread():''}</i><small>নোটিফিকেশন</small>`)}
function openPanel(){
  bar.hidden=true;
  panel.innerHTML='<h3>নোটিফিকেশন</h3>'+(!me?'<p>দেখতে হলে লগইন করুন।</p>':items.length?items.map((x,i)=>`<p><button type="button" data-i="${i}" style="width:100%;text-align:left;padding:10px;font:inherit">${x.seen?'':'🔴 '}${who(x)} নতুন পোস্ট বা ভিডিও দিয়েছেন</button></p>`).join(''):'<p>এখনো কোনো নোটিফিকেশন নেই। কাউকে ফলো করলে তার নতুন ভিডিওর খবর এখানে আসবে।</p>')+'<button type="button" data-close>বন্ধ করুন</button>';
  panel.querySelector('[data-close]').onclick=()=>panel.close();
  panel.querySelectorAll('[data-i]').forEach(b=>b.onclick=async()=>{panel.close();
    const [v]=await loadVideos(null,null,null,[items[b.dataset.i].post_id]);
    if(v)openWatch(v,[v]);else alert('পোস্টটি আর নেই।')});
  panel.showModal();
  const ids=items.filter(x=>!x.seen).map(x=>x.id);
  if(ids.length)db.from('notifications').update({seen:true}).in('id',ids).then(({error})=>{if(!error){items.forEach(x=>x.seen=true);paint()}});
}
async function load(){
  me=await user();if(!me){items=[];paint();return}
  const {data,error}=await db.from('notifications').select('id,actor,post_id,seen').order('id',{ascending:false}).limit(20);
  if(error)return;items=data;
  const {data:list}=await db.from('profiles').select('id,name').in('id',[...new Set(data.map(x=>x.actor))]);
  people=Object.fromEntries((list||[]).map(p=>[p.id,p.name]));paint();
  const top=items.find(x=>!x.seen);
  if(top&&top.id>shown){shown=top.id;bar.innerHTML=`🔔 ${who(top)} নতুন পোস্ট দিয়েছেন, দেখতে চাপুন`;bar.hidden=false;setTimeout(()=>bar.hidden=true,8000)}
}
bar.onclick=openPanel;
function place(){
  const all=document.querySelector('#view .head .all');
  if(!all||all.parentElement.querySelector('.bell'))return;
  const bell=btn('🔔',openPanel);bell.classList.add('bell');bell.setAttribute('aria-label','নোটিফিকেশন');
  const community=btn('',()=>location.href='community.html');
  community.innerHTML='<i>💬</i><small>কমিউনিটি</small>';
  all.parentElement.prepend(bell,community);
  paint();
}
new MutationObserver(place).observe(document.getElementById('view'),{childList:true,subtree:true});
place();load();
setInterval(()=>{if(!document.hidden)load()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
