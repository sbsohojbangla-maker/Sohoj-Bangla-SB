// ইউটিউবের মতো কমেন্ট বক্স: নিচ থেকে ওঠে, পড়া, লেখা ও রিপ্লাই; নিচে টানলে বন্ধ হয়
import {db,esc,bn,user,ago} from './core.js';
// পোস্টের ওপরের সংখ্যা ও বাটনের সংখ্যা সাথে সাথে বদলায়
function showCount(v,btn,n){
  v.comments=n;
  const stat=btn?.closest('article')?.querySelector('.stats span:nth-child(2)');
  if(stat){stat.textContent=bn(n)+' কমেন্ট';return}
  const b=btn?.querySelector('b');
  if(b)b.textContent=bn(n);
  else if(btn){const t=[...btn.childNodes].reverse().find(x=>x.nodeType===3);if(t)t.nodeValue=' '+bn(n)}
}
export async function openComments(v,btn){
  document.querySelector('dialog.sbc')?.remove();
  const d=document.createElement('dialog');d.className='sbc';
  d.innerHTML='<div class="sbh"><i></i><b>কমেন্ট</b><button type="button" aria-label="বন্ধ করুন">✕</button></div><div class="list">লোড হচ্ছে…</div><small role="status"></small><div class="to" hidden><span></span><button type="button" aria-label="রিপ্লাই বাতিল">✕</button></div><form><input maxlength="500" placeholder="কমেন্ট লিখুন" aria-label="কমেন্ট লিখুন" autocomplete="off" enterkeyhint="send"><button>পাঠান</button></form>';
  document.body.append(d);d.showModal();
  const q=s=>d.querySelector(s),input=q('input'),msg=q('[role=status]'),send=q('form button'),list=q('.list'),to=q('.to');
  let parent=null;
  // কিবোর্ড উঠলে বক্সটি কিবোর্ডের ওপরে, পর্দার ভেতরেই থাকে
  const vv=window.visualViewport;
  const fit=()=>{if(!vv)return;const gap=Math.max(0,innerHeight-vv.height-vv.offsetTop),typing=document.activeElement===input;
    d.style.bottom=gap+'px';d.style.height=Math.round(typing||gap>80?vv.height:vv.height*.75)+'px'};
  vv?.addEventListener('resize',fit);vv?.addEventListener('scroll',fit);
  input.onfocus=input.onblur=()=>setTimeout(fit,50);fit();
  const close=()=>{vv?.removeEventListener('resize',fit);vv?.removeEventListener('scroll',fit);d.remove();removeEventListener('hashchange',close)};
  addEventListener('hashchange',close);d.oncancel=close;q('.sbh button').onclick=close;
  d.onclick=e=>{e.stopPropagation();if(e.target===d)close()};
  // আঙুল দিয়ে নিচে টানলে বন্ধ (তালিকা একদম ওপরে থাকলে, বা শিরোনাম ধরে টানলে)
  let y0=null,dy=0;
  d.addEventListener('touchstart',e=>{dy=0;const t=e.target;y0=t.closest('.sbh')||(t.closest('.list')&&list.scrollTop<=0)?e.touches[0].clientY:null},{passive:true});
  d.addEventListener('touchmove',e=>{if(y0===null)return;dy=e.touches[0].clientY-y0;if(dy>0){e.preventDefault();d.style.transform=`translateY(${dy}px)`}},{passive:false});
  const end=()=>{if(y0===null)return;y0=null;if(dy>90)close();else d.style.transform=''};
  d.addEventListener('touchend',end);d.addEventListener('touchcancel',end);
  const reply=(id,name)=>{parent=id;to.hidden=!id;to.firstChild.textContent=id?name+'-কে রিপ্লাই দিচ্ছেন':''};
  to.querySelector('button').onclick=()=>reply(null);
  const load=async()=>{
    const {data,error,count}=await db.from('comments').select('*',{count:'exact'}).eq('post_id',v.post).order('created_at',{ascending:false}).limit(200);
    if(error){list.textContent='কমেন্ট লোড হয়নি।';return}
    const {data:p}=await db.from('profiles').select('id,name').in('id',data.map(c=>c.user_id));
    const name=c=>p?.find(x=>x.id===c.user_id)?.name||'ব্যবহারকারী';
    const one=c=>`<p><b>${esc(name(c))}</b> <small>${ago(c.created_at)}</small><br>${esc(c.body)}<br><button type="button" data-r="${c.parent_id||c.id}" data-n="${esc(name(c))}">রিপ্লাই</button></p>`;
    const ids=new Set(data.map(c=>c.id));
    list.innerHTML=data.filter(c=>!c.parent_id||!ids.has(c.parent_id)).map(c=>{
      const kids=data.filter(k=>k.parent_id===c.id).reverse();
      return one(c)+(kids.length?`<div class="kids">${kids.map(one).join('')}</div>`:'')}).join('')||'<p>এখনো কোনো কমেন্ট নেই।</p>';
    showCount(v,btn,count??data.length)};
  list.onclick=e=>{const b=e.target.closest('[data-r]');if(b){reply(+b.dataset.r,b.dataset.n);input.focus()}};
  send.onpointerdown=e=>e.preventDefault(); // পাঠানোর পরও কিবোর্ড খোলা থাকে
  q('form').onsubmit=async e=>{e.preventDefault();const body=input.value.trim();if(!body||send.disabled)return;
    if(!await user()){msg.textContent='কমেন্ট করতে প্রোফাইল থেকে লগইন করুন।';return}
    send.disabled=true;const {error}=await db.from('comments').insert(parent?{post_id:v.post,body,parent_id:parent}:{post_id:v.post,body});send.disabled=false;
    if(error){msg.textContent='কমেন্ট যায়নি।';return}
    const top=!parent;input.value='';msg.textContent='';reply(null);await load();if(top)list.scrollTop=0};
  load();
}
