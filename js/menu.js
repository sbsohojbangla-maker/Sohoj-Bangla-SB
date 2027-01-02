// ডানপাশের তিন ডট মেনু। নতুন সেটিং যোগ করতে নিচের তালিকায় একটি লাইন দিন
const items=[['#chat','💬','চ্যাট'],['#account','👤','আমার প্রোফাইল'],['#account/edit','✏️','প্রোফাইল পরিবর্তন'],['#account/service','🧰','সেবা প্রোফাইল'],['#account/saved','🔖','সেভ করা'],['#settings','⚙️','সেটিংস'],
['privacy.html','🔒','গোপনীয়তা নীতি'],['terms.html','📄','ব্যবহারের শর্ত'],['community-guidelines.html','🤝','কমিউনিটি নির্দেশিকা'],['copyright.html','©️','কপিরাইট'],['seller-rules.html','🏪','বিক্রেতার নিয়ম'],['cookie-policy.html','🍪','কুকি নীতি'],['contact.html','✉️','যোগাযোগ']];
const open=document.createElement('button'),side=document.createElement('dialog');
open.id='dots';open.type='button';open.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14"/></svg>';open.setAttribute('aria-label','মেনু');
side.id='side';
// নতুন ডিজাইন: ওপরের বাটনগুলো তিন ঘরের টাইল, নীতিমালা ছোট তালিকা
document.head.insertAdjacentHTML('beforeend',`<style>body dialog#side[open]{display:grid;grid-template-columns:repeat(3,1fr);align-content:start;gap:8px;padding:10px}
body dialog#side>*{grid-column:1/-1;margin:0}
body dialog#side>.mrow{grid-column:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:82px;padding:8px 4px;border-radius:16px;text-align:center;font-size:12px;box-shadow:none;border:1px solid var(--line);background:var(--card);color:var(--ink)}
body dialog#side>.mrow i{margin:0}
body dialog#side>.mrow[href$=".html"]{grid-column:1/-1;flex-direction:row;justify-content:flex-start;gap:10px;min-height:40px;border-width:0 0 1px;border-radius:0;background:none;font-size:13px}
body dialog#side>[data-x]{justify-self:end;width:auto;min-height:36px;padding:0 14px}</style>`);
side.innerHTML='<button type="button" data-x>বন্ধ করুন</button>'+items.map(([h,i,t])=>`<a class="mrow" ${h?`href="${h}"`:'aria-disabled="true"'}><i aria-hidden="true">${i}</i><b>${t}</b></a>`).join('');
open.onclick=()=>side.showModal();
side.onclick=e=>{if(e.target===side||e.target.closest('[data-x],a[href]'))side.close()};
document.body.append(open,side);

// থিম বদলানোর বাটন: অটো → সাদা → কালো
const th=document.createElement('button');th.type='button';th.className='mrow';
const names={auto:['📱','থিম: অটো (ফোনের মতো)'],light:['☀️','থিম: সাদা'],dark:['🌙','থিম: কালো']},order=['auto','light','dark'];
const label=()=>{const [i,t]=names[window.sbTheme?.()||'auto'];th.innerHTML=`<i aria-hidden="true">${i}</i><b>${t}</b>`};
label();th.onclick=()=>{window.sbTheme?.(order[(order.indexOf(window.sbTheme())+1)%3]);label()};
side.querySelector('[data-x]').after(th);
