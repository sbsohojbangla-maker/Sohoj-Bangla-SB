// ডানপাশের তিন ডট মেনু। নতুন সেটিং যোগ করতে নিচের তালিকায় একটি লাইন দিন
const items=[['','💬','চ্যাট (শিগগির আসছে)'],['#account','👤','আমার প্রোফাইল'],['#account/edit','✏️','প্রোফাইল পরিবর্তন'],['#account/service','🧰','সেবা প্রোফাইল'],['#account/saved','🔖','সেভ করা'],['','⚙️','সেটিংস (শিগগির আসছে)'],
['privacy.html','🔒','গোপনীয়তা নীতি'],['terms.html','📄','ব্যবহারের শর্ত'],['community-guidelines.html','🤝','কমিউনিটি নির্দেশিকা'],['copyright.html','©️','কপিরাইট'],['seller-rules.html','🏪','বিক্রেতার নিয়ম'],['cookie-policy.html','🍪','কুকি নীতি'],['contact.html','✉️','যোগাযোগ']];
const open=document.createElement('button'),side=document.createElement('dialog');
open.id='dots';open.type='button';open.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14"/></svg>';open.setAttribute('aria-label','মেনু');
side.id='side';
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
