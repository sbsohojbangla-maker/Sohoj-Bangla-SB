// ডানপাশের তিন ডট মেনু। নতুন সেটিং যোগ করতে নিচের তালিকায় একটি লাইন দিন
const items=[['','💬','চ্যাট (শিগগির আসছে)'],['#account','👤','আমার প্রোফাইল'],['#account/edit','✏️','প্রোফাইল পরিবর্তন'],['#account/service','🧰','সেবা প্রোফাইল'],['#account/saved','🔖','সেভ করা'],['','⚙️','সেটিংস (শিগগির আসছে)']];
const open=document.createElement('button'),side=document.createElement('dialog');
open.id='dots';open.type='button';open.textContent='⋮';open.setAttribute('aria-label','মেনু');
side.id='side';
side.innerHTML='<button type="button" data-x>বন্ধ করুন</button>'+items.map(([h,i,t])=>`<a class="mrow" ${h?`href="${h}"`:'aria-disabled="true"'}><i aria-hidden="true">${i}</i><b>${t}</b></a>`).join('');
open.onclick=()=>side.showModal();
side.onclick=e=>{if(e.target===side||e.target.closest('[data-x],a[href]'))side.close()};
document.body.append(open,side);
