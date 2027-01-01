// ইউটিউবের মতো কমেন্ট বক্স: নিচ থেকে ওঠে, পড়া ও লেখা একসাথে
import {db,esc,bn,user} from './core.js';
export async function openComments(v,btn){
  document.querySelector('dialog.sbc')?.remove();
  const d=document.createElement('dialog');d.className='sbc';
  d.innerHTML='<header><b>কমেন্ট</b><button type="button" aria-label="বন্ধ করুন">✕</button></header><div class="list">লোড হচ্ছে…</div><small role="status"></small><form><input maxlength="500" placeholder="কমেন্ট লিখুন" aria-label="কমেন্ট লিখুন"><button>পাঠান</button></form>';
  document.body.append(d);d.showModal();
  const q=s=>d.querySelector(s),input=q('input'),msg=q('[role=status]'),send=q('form button');
  const close=()=>{d.remove();removeEventListener('hashchange',close)};
  addEventListener('hashchange',close);d.oncancel=close;q('header button').onclick=close;
  d.onclick=e=>{e.stopPropagation();if(e.target===d)close()};
  const load=async()=>{
    const {data,error}=await db.from('comments').select('*').eq('post_id',v.post).order('created_at',{ascending:false}).limit(50);
    if(error){q('.list').textContent='কমেন্ট লোড হয়নি।';return}
    const {data:p}=await db.from('profiles').select('id,name').in('id',data.map(c=>c.user_id));
    q('.list').innerHTML=data.map(c=>`<p><b>${esc(p?.find(x=>x.id===c.user_id)?.name||'ব্যবহারকারী')}</b><br>${esc(c.body)}</p>`).join('')||'<p>এখনো কোনো কমেন্ট নেই।</p>'};
  q('form').onsubmit=async e=>{e.preventDefault();const body=input.value.trim();if(!body||send.disabled)return;
    if(!await user()){msg.textContent='কমেন্ট করতে প্রোফাইল থেকে লগইন করুন।';return}
    send.disabled=true;const {error}=await db.from('comments').insert({post_id:v.post,body});send.disabled=false;
    if(error){msg.textContent='কমেন্ট যায়নি।';return}
    input.value='';msg.textContent='';v.comments=+(v.comments||0)+1;
    const n=btn?.querySelector('b');if(n)n.textContent=bn(v.comments);
    else if(btn){const t=[...btn.childNodes].reverse().find(x=>x.nodeType===3);if(t)t.nodeValue=' '+bn(v.comments)}
    load()};
  load();
}
