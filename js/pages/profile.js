import {db,esc,bn,user,uploadPhoto} from '../core.js';
const cam=(col,label)=>`<label class="cam ${col}">📷<input type="file" accept="image/*" data-col="${col}" aria-label="${label}" hidden></label>`;
import {mountTabs} from '../shorts.js';
import account from './account.js';
import edit from './editprofile.js';
import admin from './admin.js';
import earn from './earn.js';
import {loadVideos,cards} from './video.js';
import analytics from './analytics.js';
const menu=[['#account/myposts','আমার পোস্ট ও ভিডিও'],['#account/saved','সেভ করা'],['#account/history','হিস্টরি'],['#account/service','আমার সেবা প্রোফাইল'],['#ads','বিজ্ঞাপন দিন'],['#account/myads','আমার বিজ্ঞাপন'],['#account/orders','আমার অর্ডার'],['#food','খাবার অর্ডার'],['#account/earn','আয় ও মনিটাইজেশন']];
const lists={
  myposts:['আমার পোস্ট','posts',p=>esc(p.body||'ছবি পোস্ট')],
  myads:['আমার বিজ্ঞাপন','ads',a=>`${esc(a.title)}<br><small>${a.approved?'অনুমোদিত':'অনুমোদনের অপেক্ষায়'}</small>`],
  orders:['আমার অর্ডার','orders',o=>`মোট ${bn(o.total)} টাকা<br><small>${esc(o.address)}</small>`]};
export default {title:'প্রোফাইল',async render(el,arg){
  const u=await user();
  if(!u||arg==='service')return account.render(el);
  if((!arg||/^admin(-|$)/.test(arg))&&(await db.rpc('is_admin')).data)return admin.render(el,arg);
  if(arg==='edit')return edit.render(el);
  if(arg==='community'){el.innerHTML='<h2>কমিউনিটি</h2><div class="card">এই সুবিধা এখনো চালু হয়নি।</div>';return}
  if(arg==='analytics')return analytics.render(el);
  if(arg==='earn')return earn.render(el);
  const media={myposts:'আমার পোস্ট ও ভিডিও',saved:'সেভ করা',history:'হিস্টরি'};
  if(media[arg]){el.innerHTML=`<h2>${media[arg]}</h2><div class="posts">লোড হচ্ছে…</div>`;const box=el.querySelector('.posts');
    try{let list;
      if(arg==='myposts')list=await loadVideos(u.id,null);
      else{const {data,error}=await db.from(arg).select('post_id').order('at',{ascending:false}).limit(60);if(error)throw error;
        const ids=data.map(x=>x.post_id),all=ids.length?await loadVideos(null,null,null,ids):[];list=ids.map(i=>all.find(p=>p.post===i)).filter(Boolean)}
      cards(box,list);if(!list.length)box.textContent='এখনো কিছু নেই।';else if(arg==='myposts')mountTabs(box,list);
    }catch{box.textContent='লোড হয়নি।'}
    return}
  if(lists[arg]){const [title,table,row]=lists[arg],{data,error}=await db.from(table).select('*').eq('user_id',u.id).order('created_at',{ascending:false}).limit(50);
    el.innerHTML=`<h2>${title}</h2>`+(error?'লোড হয়নি।':data.map(x=>`<div class="card">${row(x)}</div>`).join('')||'<p>এখনো কিছু নেই।</p>');return}
  const {data:me}=await db.from('profiles').select('*').eq('id',u.id).maybeSingle();
  const bg=me?.cover_url?` style="background-image:url('${esc(me.cover_url)}')"`:'';
  el.innerHTML=`<div class="cover"${bg}>${me?.cover_url?'':cam('cover_url','কভার ফটো দিন')}</div>${me?.avatar_url?`<img class="avatar" alt="" src="${esc(me.avatar_url)}">`:`<div class="avatar">${cam('avatar_url','প্রোফাইল ছবি দিন')}</div>`}<a class="edit" href="#account/edit">✏️ এডিট</a><p role="status"></p><h2>${esc(me?.name||u.email.split('@')[0])}</h2><p>@${esc(me?.handle)}</p><p>${esc([me?.title,me?.phone,me?.area].filter(Boolean).join(', '))}</p>${menu.map(([h,t],i)=>`<a class="mrow" href="${h}"><i aria-hidden="true">${['🖼️','🔖','🕘','🧰','📢','📋','🛍️','🍽️','💰'][i]}</i><b>${t}</b><span aria-hidden="true">›</span></a>`).join('')}<button class="out">লগআউট</button>`;
  el.classList.add('prof');
  if((await db.rpc('is_admin')).data)el.insertAdjacentHTML('afterbegin','<p><a class="edit" style="float:none" href="#account">← অ্যাডমিন ড্যাশবোর্ড</a></p>');
  el.querySelectorAll('[data-col]').forEach(i=>i.onchange=async()=>{
    if(!me){location.hash='#account/edit';return}
    const m=el.querySelector('[role=status]');m.textContent='ছবি আপলোড হচ্ছে…';
    try{const {error}=await db.from('profiles').update({[i.dataset.col]:await uploadPhoto(u.id,i.files[0])}).eq('id',u.id);if(error)throw error;dispatchEvent(new HashChangeEvent('hashchange'))}
    catch(e){m.textContent='ছবি আপলোড হয়নি, আবার চেষ্টা করুন।'}
  });
  el.querySelector('button').onclick=async()=>{await db.auth.signOut();dispatchEvent(new HashChangeEvent('hashchange'))};
}};
