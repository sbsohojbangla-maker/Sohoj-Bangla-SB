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
// নিচের বাটন: নিচে গেলে লুকাবে, ওপরে ফিরলে আসবে
const nav=document.getElementById('nav');
const auto=(node,get)=>{let at=0;node.addEventListener('scroll',()=>{const y=get();if(Math.abs(y-at)<5)return;nav.classList.toggle('off',y>at&&y>80);at=y},{passive:true})};
auto(window,()=>scrollY);
document.addEventListener('scroll',e=>{const t=e.target;if(t.classList?.contains('watch'))nav.classList.toggle('off',t.scrollTop>(t.at||0)&&t.scrollTop>80),t.at=t.scrollTop},true);
addEventListener('hashchange',()=>nav.classList.remove('off'));
