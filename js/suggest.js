// লেখার সময় নিচে পরামর্শ: সার্চ বক্সগুলোতে
import {cats,subs} from './data/categories.js';
import './data/groups.js';
import {norm,key,toLatin} from './fuzzy.js';
const SEL='#search input,#view input[aria-label="কী প্রয়োজন"],#view input[data-q]';
const box=document.createElement('div');box.hidden=true;box.setAttribute('role','listbox');
box.style.cssText='position:fixed;z-index:200;overflow-y:auto;max-height:40vh;background:var(--card,#fff);color:var(--ink,#111);border:1px solid var(--line,#888);border-radius:10px';
document.body.append(box);
let input=null,picking=false;
function matches(q){
  const w=norm(q.trim()),k=/^[a-z]{2,}$/i.test(q.trim())?key(q.trim()):'';if(!w)return [];
  const all=[...new Set([...Object.keys(cats),...Object.values(subs).flat()])].filter(x=>x!=='অন্যান্য');
  const rank=x=>{const n=norm(x);if(n.startsWith(w))return 0;if(n.split(' ').some(p=>p.startsWith(w)))return 1;if(n.includes(w))return 2;
    return k.length>1&&x.split(' ').some(p=>key(toLatin(p)).includes(k))?3:9};
  return all.map(x=>[rank(x),x]).filter(r=>r[0]<9).sort((a,b)=>a[0]-b[0]||a[1].localeCompare(b[1],'bn')).map(r=>r[1]);
}
const close=()=>box.hidden=true;
const place=()=>{if(box.hidden)return;if(!input?.isConnected||!input.offsetParent)return close();const r=input.getBoundingClientRect();
  Object.assign(box.style,{left:r.left+'px',top:r.bottom+2+'px',width:r.width+'px'})};
document.addEventListener('input',e=>{if(picking||!e.target.matches?.(SEL))return;input=e.target;
  box.replaceChildren(...matches(input.value).map(x=>{const b=document.createElement('button');b.type='button';b.textContent=x;
    b.style.cssText='display:block;width:100%;text-align:left;padding:10px;background:none;color:inherit;border:0;font:inherit';return b}));
  box.hidden=!box.childElementCount;place()});
box.onmousedown=e=>e.preventDefault();
box.onclick=e=>{const b=e.target.closest('button');if(!b||!input)return;input.value=b.textContent;close();
  if(input.form?.id==='search')input.form.requestSubmit();
  else if(input.hasAttribute('data-q')){picking=true;input.dispatchEvent(new Event('input',{bubbles:true}));picking=false}
  else input.nextElementSibling?.click()};
document.addEventListener('focusout',e=>{if(e.target===input)setTimeout(close,150)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='Escape')close()});
addEventListener('scroll',place,{passive:true});addEventListener('resize',place);addEventListener('hashchange',close);
