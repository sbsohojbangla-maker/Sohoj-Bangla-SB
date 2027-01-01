// লেখার সময় নিচে পরামর্শ: সার্চ বক্সগুলোতে
import {cats,subs} from './data/categories.js';
import {foodCats} from './data/groups.js';
import {db} from './core.js';
import {norm,key,toLatin} from './fuzzy.js';
const SEL='#search input,#view input[aria-label="কী প্রয়োজন"]';
const page=()=>document.body.dataset.page;
// দেওয়া-নেওয়া ও রক্ত অংশের অপশন: বেছে নিলে সংশ্লিষ্ট বাটনটি চাপা হয়
const HELP={'রক্ত':'[data-type="blood"]','রক্ত খুঁজুন':'[data-blood]','পণ্য':'[data-type="item"]','সাহায্য':'[data-type="help"]','আপলোড':'[data-up]','রক্তদাতা':'[data-type="blood"]','লোকেশন':'[data-near]'};
const groups=['A+','A-','B+','B-','AB+','AB-','O+','O-'];
for(const g of groups)HELP[g]=`[data-group="${g}"]`;
let dishes=[],posts=[],loaded={};
const uniq=a=>[...new Set(a.map(x=>String(x||'').trim()).filter(Boolean))];
// খাবারের নাম, রেস্টুরেন্টের নাম ও পোস্টের শিরোনাম একবারই আনা হয়
async function load(p){
  if(loaded[p])return;loaded[p]=true;
  try{
    if(p==='food'){const {data,error}=await db.from('menu_items').select('name,category,user_id').eq('available',true).limit(1000);if(error)throw error;
      const ids=uniq(data.map(x=>x.user_id)),r=ids.length?await db.from('profiles').select('name').in('id',ids):{data:[]};
      dishes=uniq([...data.flatMap(x=>[x.name,x.category]),...(r.data||[]).map(x=>x.name)])}
    if(p==='share'){const {data,error}=await db.from('sb_items').select('title').order('created_at',{ascending:false}).limit(60);if(error)throw error;
      posts=uniq(data.map(x=>x.title.replace(/[🚨🩸🔎]/gu,'')))}
    if(input?.isConnected&&document.activeElement===input)input.dispatchEvent(new Event('input',{bubbles:true}));
  }catch{loaded[p]=false}
}
function pool(){
  const p=input?.form?.id==='search'?page():'';
  if(p==='food')return uniq([...foodCats,...(subs['রেস্টুরেন্ট']||[]),...dishes]);
  if(p==='share')return uniq([...Object.keys(HELP),'হারানো','পাওয়া গেছে',...posts]);
  return [...new Set([...Object.keys(cats),...Object.values(subs).flat()])];
}
const box=document.createElement('div');box.hidden=true;box.setAttribute('role','listbox');
box.style.cssText='position:fixed;z-index:200;overflow-y:auto;max-height:40vh;background:var(--card,#fff);color:var(--ink,#111);border:1px solid var(--line,#888);border-radius:10px';
document.body.append(box);
let input=null,picking=false;
function matches(q){
  const w=norm(q.trim()),k=/^[a-z]{2,}$/i.test(q.trim())?key(q.trim()):'';if(!w)return [];
  const all=pool().filter(x=>!/^অন্যান্য/.test(x));
  const rank=x=>{const n=norm(x);if(n.startsWith(w))return 0;if(n.split(' ').some(p=>p.startsWith(w)))return 1;if(n.includes(w))return 2;
    return k.length>1&&x.split(' ').some(p=>key(toLatin(p)).includes(k))?3:9};
  return all.map(x=>[rank(x),x]).filter(r=>r[0]<9).sort((a,b)=>a[0]-b[0]||a[1].localeCompare(b[1],'bn')).map(r=>r[1]);
}
const close=()=>box.hidden=true;
const place=()=>{if(box.hidden)return;if(!input?.isConnected||!input.offsetParent)return close();const r=input.getBoundingClientRect();
  Object.assign(box.style,{left:r.left+'px',top:r.bottom+2+'px',width:r.width+'px'})};
document.addEventListener('input',e=>{if(picking||!e.target.matches?.(SEL))return;input=e.target;load(page());
  box.replaceChildren(...matches(input.value).map(x=>{const b=document.createElement('button');b.type='button';b.textContent=x;b.dataset.v=x;
    b.style.cssText='display:block;width:100%;text-align:left;padding:10px;background:none;color:inherit;border:0;font:inherit';return b}));
  box.hidden=!box.childElementCount;place()});
box.onmousedown=e=>e.preventDefault();
box.onclick=e=>{const b=e.target.closest('button');if(!b||!input)return;input.value=b.dataset.v;close();
  if(input.form?.id!=='search'){input.nextElementSibling?.click();return}
  const option=page()==='share'&&HELP[input.value];
  if(option)input.value='';
  picking=true;input.dispatchEvent(new Event('input',{bubbles:true}));picking=false;
  if(option){document.querySelector('#view .sh '+option)?.click();input.blur()}
  else input.form.requestSubmit()};
document.addEventListener('focusout',e=>{if(e.target===input)setTimeout(close,150)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='Escape')close()});
addEventListener('scroll',place,{passive:true});addEventListener('resize',place);addEventListener('hashchange',close);
