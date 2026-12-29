import {db,user} from './core.js';
// ভিডিওর নিচে ফলো বাটন
export async function addFollow(list,posts){
  const u=await user();if(!u)return;
  const {data}=await db.from('follows').select('creator');const mine=new Set((data||[]).map(x=>x.creator));
  list.querySelectorAll('video[data-id]').forEach(v=>{
    const id=posts.find(p=>p.id===+v.dataset.id)?.user_id;if(!id||id===u.id)return;
    const b=document.createElement('button');b.dataset.f=id;v.after(b);
    b.textContent=mine.has(id)?'ফলো করছেন ✓':'+ ফলো করুন';
    b.onclick=async()=>{const on=mine.has(id);const {error}=on?await db.from('follows').delete().eq('creator',id):await db.from('follows').insert({creator:id});if(error)return;
      on?mine.delete(id):mine.add(id);list.querySelectorAll(`[data-f="${id}"]`).forEach(x=>x.textContent=on?'+ ফলো করুন':'ফলো করছেন ✓')};
  });
}
