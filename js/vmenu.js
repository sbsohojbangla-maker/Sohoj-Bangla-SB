// শর্ট ও বড় ভিডিওর মেনু, সেভ, আর "আরও দেখুন"
import {db,esc,user} from './core.js';
document.head.insertAdjacentHTML('beforeend',`<style>.thumb>span{display:none!important}.more-t{white-space:pre-wrap;overflow-wrap:anywhere}.more-t button{display:inline;width:auto;min-height:0;margin:0;padding:0 4px;background:none;border:0;box-shadow:none;color:inherit;font-weight:700}
.vsheet{position:fixed;left:0;right:0;bottom:0;z-index:60;max-width:600px;margin:auto;max-height:70vh;overflow-y:auto;background:var(--card);color:var(--ink);border-radius:16px 16px 0 0;box-shadow:0 -4px 20px #0008;padding:8px 8px calc(8px + env(safe-area-inset-bottom));text-shadow:none;text-align:left}
body .vsheet button,body .vsheet a{display:block;width:100%;margin:0;padding:13px;background:none;border:0;box-shadow:none;color:var(--ink);text-align:left;text-decoration:none}</style>`);
export function more(text,n=60){
  const e=document.createElement('span');e.className='more-t';text=text||'';
  if(text.length<=n){e.textContent=text;return e}
  let open=false;const draw=()=>{e.textContent=open?text:text.slice(0,n)+'… ';const b=document.createElement('button');b.type='button';b.textContent=open?' কম দেখুন':'আরও দেখুন';
    b.onclick=ev=>{ev.stopPropagation();open=!open;draw()};e.append(b)};
  draw();return e}
export async function savePost(v){
  const u=await user();if(!u)return alert('সেভ করতে প্রোফাইল থেকে লগইন করুন।');
  const {error}=await db.from('saved').insert({post_id:v.post});
  alert(!error||error.code==='23505'?'✓ ভিডিও সেভ হয়েছে।':'সেভ হয়নি।')}
export function videoMenu(v,vid){
  document.querySelector('.vsheet')?.remove();
  const s=document.createElement('div');s.className='vsheet';(document.querySelector('.watch,#sv')||document.body).append(s);
  const item=(t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=e=>{e.stopPropagation();fn()};s.append(b)};
  const page=(title,text)=>{s.innerHTML='';const p=document.createElement('p');p.className='more-t';p.textContent=text;s.append(title,p);item('✕ বন্ধ করুন',()=>s.remove())};
  s.onclick=e=>e.stopPropagation();
  item('☰ বিবরণ',()=>page('বিবরণ',[v.body,v.extra?.desc].filter(Boolean).join('\n\n')||'কোনো বিবরণ নেই।'));
  item(vid.paused?'▶ চালু করুন':'⏸ বন্ধ রাখুন',()=>{vid.paused?vid.play():vid.pause();s.remove()});
  item('CC ক্যাপশন',()=>page('ক্যাপশন','এই ভিডিওতে ক্যাপশন নেই।'));
  item(`⚙ কোয়ালিটি: আসল ${Math.min(vid.videoWidth,vid.videoHeight)||''}p`,()=>page('কোয়ালিটি','ভিডিওটি যে মানে আপলোড হয়েছে, সেই মানেই চলছে। অন্য মান এখনো যোগ হয়নি।'));
  item(`⏱ স্পিড: ${vid.playbackRate}x`,()=>{const r=[0.5,0.75,1,1.25,1.5,2];vid.playbackRate=r[(r.indexOf(vid.playbackRate)+1)%r.length];videoMenu(v,vid)});
  item('🔖 সেভ',()=>{s.remove();savePost(v)});
  s.insertAdjacentHTML('beforeend',`<a href="${esc(v.images[0])}?download">⬇ ডাউনলোড</a>`);
  item('🚩 রিপোর্ট',async()=>{s.remove();if(!await user())return alert('রিপোর্ট করতে লগইন করুন।');
    const reason=(prompt('কেন রিপোর্ট করছেন?')||'').trim();if(reason.length<3)return;
    const {error}=await db.from('reports').insert({post_id:v.post,reason:reason.slice(0,500)});alert(!error||error.code==='23505'?'✓ রিপোর্ট জমা আছে':'পাঠানো যায়নি।')});
  item('✕ বন্ধ করুন',()=>s.remove());
}
