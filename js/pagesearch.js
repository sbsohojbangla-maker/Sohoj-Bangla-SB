// ওপরের একটাই সার্চ বার: খাবার, ভিডিও ও দেওয়া-নেওয়া পেজে সেই পেজের তালিকা বাছাই করে
const form=document.getElementById('search'),field=form.querySelector('input'),view=document.getElementById('view');
const LOCAL={food:['input[data-q]','খাবার বা রেস্টুরেন্টের নাম'],share:['.sh input[data-q]','রক্ত, পণ্য, সাহায্য, নাম বা এলাকা'],video:['.vhead input','ভিডিও খুঁজুন']};
const current=()=>LOCAL[document.body.dataset.page];
const local=()=>{const c=current();return c&&view.querySelector(c[0])};
const apply=()=>{const t=local();if(t&&t.value!==field.value){t.value=field.value;t.dispatchEvent(new Event('input',{bubbles:true}))}};
form.addEventListener('input',apply);
// খাবার ও দেওয়া-নেওয়া পেজে এন্টার দিলে পেজেই থাকবে; ভিডিওতে আগের মতো পুরো সাইটে খুঁজবে
window.sbLocalSearch=()=>{if(document.body.dataset.page==='video'||!local())return false;apply();return true};
const label=()=>field.placeholder=current()?.[1]||'কী খুঁজছেন?';
addEventListener('hashchange',()=>{if(!/^#(find|share)\//.test(location.hash))field.value='';setTimeout(label)});
field.addEventListener('focus',label);
// সার্চ বার বন্ধ করলে বাছাইও উঠে যাবে
addEventListener('click',e=>{if(e.target.closest?.('#hs')&&form.hidden&&field.value){field.value='';apply()}});
