import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import {SUPABASE_URL,SUPABASE_KEY} from './config.js';
import {A as locations} from './data/locations.js';
export const db=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{flowType:window.ShebaApp?'pkce':'implicit'}});
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const aiTag=v=>v.extra?.ai?' <small style="background:#ffc233;color:#000;border-radius:6px;padding:1px 6px;font-weight:700;white-space:nowrap">AI কনটেন্ট</small>':'';
export const bn=n=>Number(n).toLocaleString('bn-BD',{maximumFractionDigits:1});
export const user=async()=>(await db.auth.getSession()).data.session?.user;
export const opts=(l,sel)=>l.map(x=>`<option${x===sel?' selected':''}>${esc(x)}</option>`).join('');
export const km=(a,b)=>{const r=Math.PI/180;return 6371*Math.hypot((b[1]-a[1])*r*Math.cos((a[0]+b[0])*r/2),(b[0]-a[0])*r)};
// এলাকা বাছাই: যেকোনো পেজে ব্যবহার করা যায়
export function areaPicker(el){
  let gps=null;
  el.innerHTML=`<select aria-label="জেলা">${opts(locations.map(d=>d[0]),'ঢাকা')}</select><select aria-label="উপজেলা"></select><select aria-label="ইউনিয়ন"></select><button type="button">আমার বর্তমান লোকেশন নিন</button><small role="status"></small>`;
  const [d,u,n]=el.querySelectorAll('select'),btn=el.querySelector('button'),msg=el.querySelector('small');
  const thana=()=>locations[d.selectedIndex][1][u.selectedIndex];
  const unions=()=>{n.innerHTML=opts(['পুরো এলাকা',...thana()[3].map(x=>x[0])]);gps=null;msg.textContent=''};
  const upas=()=>{u.innerHTML=opts(locations[d.selectedIndex][1].map(x=>x[0]));unions()};
  d.onchange=upas;u.onchange=unions;n.onchange=()=>{gps=null;msg.textContent=''};upas();
  btn.onclick=()=>{msg.textContent='লোকেশন খোঁজা হচ্ছে…';
    locate().then(x=>{d.selectedIndex=x.i;upas();u.selectedIndex=x.j;unions();n.selectedIndex=x.k;gps=[x.lat,x.lng];msg.textContent='লোকেশন বসানো হয়েছে: '+x.name},
    ()=>msg.textContent='ফোনের Location চালু করে অনুমতি দিন, তারপর আবার চাপুন।')};
  // আগে অনুমতি দেওয়া থাকলে নিজে থেকেই বসবে
  navigator.permissions?.query({name:'geolocation'}).then(p=>{if(p.state==='granted'&&!el.hidden)btn.click()});
  return ()=>{const x=n.selectedIndex?thana()[3][n.selectedIndex-1]:null,p=x||thana();
    return {lat:gps?gps[0]:p[1],lng:gps?gps[1]:p[2],area:[x?.[0],thana()[0],d.value].filter(Boolean).join(', ')}};
}

// শতাংশসহ ফাইল আপলোড, ফেরত দেয় ফাইলের ঠিকানা
export async function putFile(path,blob,onPct){
  const token=(await db.auth.getSession()).data.session?.access_token;
  await new Promise((ok,fail)=>{const x=new XMLHttpRequest();x.open('POST',`${SUPABASE_URL}/storage/v1/object/photos/${path}`);
    x.setRequestHeader('Authorization','Bearer '+token);x.setRequestHeader('apikey',SUPABASE_KEY);x.setRequestHeader('Content-Type',blob.type);
    x.upload.onprogress=e=>e.lengthComputable&&onPct?.(e.loaded/e.total);
    x.onload=()=>x.status<300?ok():fail(new Error(x.responseText));x.onerror=()=>fail(new Error('network'));x.send(blob)});
  return db.storage.from('photos').getPublicUrl(path).data.publicUrl;
}
// ছবি ছোট করে আপলোড
export async function uploadPhoto(uid,file,onPct){
  const b=await createImageBitmap(file),r=Math.min(1,1200/Math.max(b.width,b.height)),c=document.createElement('canvas');
  c.width=b.width*r;c.height=b.height*r;c.getContext('2d').drawImage(b,0,0,c.width,c.height);
  const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.8));
  return putFile(`${uid}/${crypto.randomUUID()}.jpg`,blob,onPct);
}

// বর্তমান অবস্থান থেকে কাছের জায়গার নাম
export function locate(){
  return new Promise((ok,fail)=>navigator.geolocation.getCurrentPosition(p=>{
    const me=[p.coords.latitude,p.coords.longitude];let best,min=Infinity;
    locations.forEach(([district,thanas],i)=>thanas.forEach((t,j)=>[t,...t[3]].forEach((x,k)=>{
      const far=km(me,[x[1],x[2]]);if(far<min){min=far;best={i,j,k,name:[...new Set([x[0],t[0],district])].join(', ')}}})));
    if((()=>{try{return (localStorage.getItem('sb-country')||'BD')!=='BD'}catch{return false}})())best.name=''; // বাইরের দেশে বাংলাদেশের এলাকার নাম বসবে না
    ok({...best,lat:+me[0].toFixed(3),lng:+me[1].toFixed(3)});
  },fail,{enableHighAccuracy:true,timeout:15000}));
}

// কতদিন আগে পোস্ট হয়েছে
export const ago=t=>{if(!t)return '';const m=Math.max(1,Math.floor((Date.now()-new Date(t))/60000)),d=Math.floor(m/1440);
  return m<60?m+'m':d<1?Math.floor(m/60)+'h':d<30?d+'d':d<365?Math.min(11,Math.floor(d/30))+' মাস':Math.floor(d/365)+' বছর'};
