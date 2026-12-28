import {db,esc,bn,user} from '../core.js';
import account from './account.js';
import edit from './editprofile.js';
const menu=[['#account/edit','প্রোফাইল তথ্য ও ছবি'],['#account/service','আমার সেবা প্রোফাইল'],['#account/myposts','আমার পোস্ট'],['#account/myads','আমার বিজ্ঞাপন'],['#account/orders','আমার অর্ডার'],['#food','খাবার অর্ডার'],['#account/earn','আয় ও মনিটাইজেশন']];
const lists={
  myposts:['আমার পোস্ট','posts',p=>esc(p.body||'ছবি পোস্ট')],
  myads:['আমার বিজ্ঞাপন','ads',a=>`${esc(a.title)}<br><small>${a.approved?'অনুমোদিত':'অনুমোদনের অপেক্ষায়'}</small>`],
  orders:['আমার অর্ডার','orders',o=>`মোট ${bn(o.total)} টাকা<br><small>${esc(o.address)}</small>`]};
export default {title:'প্রোফাইল',async render(el,arg){
  const u=await user();
  if(!u||arg==='service')return account.render(el);
  if(arg==='edit')return edit.render(el);
  if(arg==='earn'){el.innerHTML='<h2>আয় ও মনিটাইজেশন</h2><div class="card">এই সুবিধা এখনো চালু হয়নি।</div>';return}
  if(lists[arg]){const [title,table,row]=lists[arg],{data,error}=await db.from(table).select('*').eq('user_id',u.id).order('created_at',{ascending:false}).limit(50);
    el.innerHTML=`<h2>${title}</h2>`+(error?'লোড হয়নি।':data.map(x=>`<div class="card">${row(x)}</div>`).join('')||'<p>এখনো কিছু নেই।</p>');return}
  const {data:me}=await db.from('profiles').select('*').eq('id',u.id).maybeSingle();
  const bg=me?.cover_url?` style="background-image:url('${esc(me.cover_url)}')"`:'';
  el.innerHTML=`<div class="cover"${bg}></div>${me?.avatar_url?`<img class="avatar" alt="" src="${esc(me.avatar_url)}">`:'<div class="avatar"></div>'}<h2>${esc(me?.name||u.email)}</h2><p>${esc([me?.title,me?.phone,me?.area].filter(Boolean).join(', '))}</p>${menu.map(([h,t])=>`<div class="card"><a href="${h}">${t} ›</a></div>`).join('')}<button>লগআউট</button>`;
  el.querySelector('button').onclick=async()=>{await db.auth.signOut();dispatchEvent(new HashChangeEvent('hashchange'))};
}};
