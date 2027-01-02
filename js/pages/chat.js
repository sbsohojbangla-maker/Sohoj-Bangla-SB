// মেসেঞ্জার: #chat (তালিকা) ও #chat/আইডি (কথা)
import {db,esc,user,ago} from '../core.js';
const css=`<style>.ch{max-width:600px;margin:auto;padding:8px 10px}.ch .hd{display:flex;gap:10px;align-items:center}.ch .hd h2{flex:1;margin:0;font-size:19px}.ch a{color:var(--ink);text-decoration:none}
.ch .u{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.ch .face{width:46px;height:46px;border-radius:50%;background:var(--line);display:grid;place-items:center;overflow:hidden;flex:none;font-weight:700}.ch .face img{width:100%;height:100%;object-fit:cover;margin:0}.ch .u span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.ch .log{height:calc(100dvh - 190px);overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:8px 0}.ch .m{max-width:78%;padding:8px 12px;border-radius:16px;background:var(--card);align-self:flex-start;white-space:pre-wrap;overflow-wrap:anywhere}.ch .m.me{align-self:flex-end;background:#1457d9;color:#fff}.ch .m img{max-width:100%;border-radius:10px;margin:0;display:block}
.ch form{display:flex;gap:6px;align-items:center}.ch form input[name=t]{flex:1;min-width:0;margin:0}body .ch form button,body .ch .hd button{width:auto;flex:none;margin:0;padding:0 14px}
body[data-page=chat] #nav{display:none}
body[data-page=chat]::before,body[data-page=chat] :is(button#dots,button#hs,#search){display:none!important}body[data-page=chat]{padding-top:env(safe-area-inset-top)}
.ch .log{height:calc(100dvh - 150px)}.ch .m{-webkit-user-select:text;user-select:text}.ch .m a{color:inherit;text-decoration:underline}.ch .m video,.ch .m audio{max-width:100%;display:block}.ch .st{align-self:flex-end;font-size:11px;opacity:.7}</style>`;
const face=p=>`<i class="face">${p?.avatar_url?`<img alt="" src="${esc(p.avatar_url)}">`:esc([...(p?.name||'?')][0])}</i>`;
const link=s=>String(s||'').split(/(https?:\/\/[^\s<>"]+|www\.[^\s<>"]+)/g).map((x,i)=>i%2?`<a href="${esc(x.startsWith('www.')?'https://'+x:x)}" target="_blank" rel="noopener">${esc(x)}</a>`:esc(x)).join('');
const bubble=(m,url)=>{const p=m.image;if(!p)return link(m.body);const u=esc(url||'');
  if(/\.(jpe?g|png|webp|gif)$/i.test(p))return `<img alt="ছবি" src="${u}">`+link(m.body);
  if(/\.(mp4|webm|mov|3gp)$/i.test(p))return `<video controls preload="metadata" src="${u}"></video>`+esc(m.body||'');
  if(/\.(mp3|m4a|wav|ogg|aac|opus)$/i.test(p))return `<audio controls preload="metadata" src="${u}"></audio>`+esc(m.body||'');
  return `<a href="${u}&download=${encodeURIComponent(m.body||'file')}" target="_blank" rel="noopener">📎 ${esc(m.body||'ফাইল')}</a>`};
const names=async ids=>ids.length?(await db.from('profiles').select('id,name,avatar_url').in('id',ids)).data||[]:[];
async function inbox(el,me){
  el.innerHTML=css+`<div class="ch"><div class="hd"><a href="#home">←</a><h2>চ্যাট</h2></div><input type="search" placeholder="নাম লিখে মানুষ খুঁজুন" aria-label="মানুষ খুঁজুন"><div data-list>লোড হচ্ছে…</div></div>`;
  const list=el.querySelector('[data-list]'),q=el.querySelector('input');
  const row=(p,text,n)=>`<a class="u" href="#chat/${p.id}">${face(p)}<span><b>${esc(p.name||'ব্যবহারকারী')}</b><br><small>${esc(text)}</small></span>${n?`<b style="background:#c8102e;color:#fff;border-radius:99px;padding:2px 8px">${n}</b>`:''}</a>`;
  const show=async()=>{
    const {data,error}=await db.from('messages').select('*').order('created_at',{ascending:false}).limit(300);
    if(error){list.textContent='চ্যাট আনা যায়নি।';return}
    const other=m=>m.sender===me.id?m.receiver:m.sender,last=new Map();
    data.forEach(m=>last.has(other(m))||last.set(other(m),m));
    const ps=await names([...last.keys()]);
    list.innerHTML=[...last].map(([id,m])=>row(ps.find(p=>p.id===id)||{id},(m.sender===me.id?'আপনি: ':'')+(m.body||'📷 ছবি')+' · '+ago(m.created_at),data.filter(x=>x.sender===id&&!x.read).length)).join('')||'<p>এখনো কোনো মেসেজ নেই। ওপরে নাম লিখে খুঁজুন।</p>'};
  let t;q.oninput=()=>{clearTimeout(t);t=setTimeout(async()=>{const s=q.value.trim();if(!s)return show();
    const {data}=await db.from('profiles').select('id,name,avatar_url').ilike('name','%'+s.replace(/[%_]/g,'')+'%').neq('id',me.id).limit(20);
    list.innerHTML=(data||[]).map(p=>row(p,'মেসেজ পাঠান')).join('')||'<p>কাউকে পাওয়া যায়নি।</p>'},300)};
  show();
}
async function thread(el,me,id){
  const [p]=await names([id]);
  el.innerHTML=css+`<div class="ch"><div class="hd"><a href="#chat">←</a>${face(p)}<h2><a href="#user/${esc(id)}">${esc(p?.name||'ব্যবহারকারী')}</a></h2><button type="button" data-block></button></div><div class="log">লোড হচ্ছে…</div><small role="status"></small><form><button type="button" data-pic aria-label="ফাইল পাঠান">📎</button><input type="file" hidden><input name="t" maxlength="2000" placeholder="মেসেজ লিখুন" autocomplete="off"><button>পাঠান</button></form></div>`;
  const $=s=>el.querySelector(s),log=$('.log'),msg=$('[role=status]'),form=$('form'),file=$('input[type=file]'),bb=$('[data-block]');
  let seen='',blocked=false;const urls=new Map(),shown=new Set();
  const paintBlock=()=>bb.textContent=blocked?'আনব্লক':'ব্লক';
  db.from('chat_blocks').select('blocked').eq('blocked',id).then(({data})=>{blocked=!!data?.length;paintBlock()});
  bb.onclick=async()=>{if(!blocked&&!confirm('ব্লক করলে কেউ কাউকে মেসেজ পাঠাতে পারবেন না। ব্লক করবেন?'))return;
    const {error}=blocked?await db.from('chat_blocks').delete().eq('blocked',id):await db.from('chat_blocks').insert({blocked:id});
    if(!error){blocked=!blocked;paintBlock()}};
  const load=async()=>{
    const {data,error}=await db.from('messages').select('*').or(`and(sender.eq.${me.id},receiver.eq.${id}),and(sender.eq.${id},receiver.eq.${me.id})`).order('created_at',{ascending:false}).limit(100);
    if(error){log.textContent='মেসেজ আনা যায়নি।';return}
    const key=(data[0]?.id||0)+':'+data.filter(m=>m.read).length;if(key===seen)return;seen=key;
    const need=data.filter(m=>m.image&&!urls.has(m.image)).map(m=>m.image);
    if(need.length){const {data:s}=await db.storage.from('chat').createSignedUrls(need,3600);s?.forEach(x=>urls.set(x.path,x.signedUrl))}
    if(!shown.size)log.innerHTML=data.length?'':'<p>কথা শুরু করুন।</p>';
    let added=false;const down=()=>log.scrollTop=log.scrollHeight;
    [...data].reverse().forEach(m=>{if(shown.has(m.id))return;if(!shown.size)log.innerHTML='';shown.add(m.id);added=true;
      log.insertAdjacentHTML('beforeend',`<div class="m${m.sender===me.id?' me':''}">${bubble(m,urls.get(m.image))}</div>`);
      log.lastElementChild.querySelectorAll('img').forEach(i=>i.onload=down)});
    log.querySelector('.st')?.remove();
    if(data[0]?.sender===me.id)log.insertAdjacentHTML('beforeend',`<small class="st">${data[0].read?'✓✓ দেখেছেন':'✓ পাঠানো হয়েছে'}</small>`);
    if(added)down();
    if(data.some(m=>m.sender===id&&!m.read))db.from('messages').update({read:true}).eq('sender',id).eq('receiver',me.id).then()};
  const send=async row=>{msg.textContent='পাঠানো হচ্ছে…';const {error}=await db.from('messages').insert({receiver:id,...row});msg.textContent=error?'মেসেজ যায়নি।':'';if(!error)await load();return !error};
  form.onsubmit=async e=>{e.preventDefault();const body=form.t.value.trim();if(!body)return;form.t.value='';if(!await send({body}))form.t.value=body};
  $('[data-pic]').onclick=()=>file.click();
  file.onchange=async()=>{const f=file.files[0];if(!f)return;
    if(f.size>50*1024*1024){msg.textContent='ফাইল ৫০ MB-র বেশি হলে পাঠানো যাবে না।';file.value='';return}
    msg.textContent='ফাইল যাচ্ছে…';
    try{let blob=f,ext=(f.name.match(/\.([a-z0-9]{1,8})$/i)?.[1]||'bin').toLowerCase(),body=f.name.slice(0,200);
      if(/^image\/(jpeg|png|webp)$/.test(f.type)){const b=await createImageBitmap(f),r=Math.min(1,1200/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*r;c.height=b.height*r;c.getContext('2d').drawImage(b,0,0,c.width,c.height);
        blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.8));ext='jpg';body=null}
      const path=`${me.id}/${id}/${crypto.randomUUID()}.${ext}`;
      const {error}=await db.storage.from('chat').upload(path,blob,{contentType:blob.type||'application/octet-stream'});if(error)throw error;await send({image:path,body})}
    catch(e){console.error(e);msg.textContent='ফাইল যায়নি।'}file.value=''};
  await load();
  const timer=setInterval(()=>{if(!el.isConnected)return clearInterval(timer);if(!document.hidden)load()},4000);
}
export default {title:'চ্যাট',async render(el,id){
  const me=await user();
  if(!me){el.innerHTML='<div class="card">চ্যাট করতে আগে <a href="#account">লগইন করুন</a>।</div>';return}
  if(id&&/^[0-9a-f-]{36}$/i.test(id)&&id!==me.id)await thread(el,me,id);else await inbox(el,me);
}};
