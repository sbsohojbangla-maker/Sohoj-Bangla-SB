// হোমে নিচ থেকে ওপরে স্ক্রল করলে খুঁজুন ও সব দেখুন বার আসে
const bar=document.createElement('div');bar.id='upbar';bar.hidden=true;
bar.innerHTML='<button>🔍 খুঁজুন</button><button>সব দেখুন</button>';document.body.append(bar);
const [find,all]=bar.children,form=document.getElementById('search');
let last=0;
const hide=()=>{bar.hidden=true;form.classList.remove('float')};
addEventListener('scroll',()=>{const y=scrollY,up=y<last-4,down=y>last+4;last=y;
  if(document.body.dataset.page!=='home'||y<250){hide();return}
  if(up)bar.hidden=false;else if(down&&document.activeElement!==form[0])hide()},{passive:true});
addEventListener('hashchange',hide);
find.onclick=()=>{form.hidden=false;form.classList.add('float');form[0].focus()};
all.onclick=()=>{hide();scrollTo(0,0);const b=document.querySelector('.all');if(b&&b.textContent!=='কম দেখুন')b.click()};
