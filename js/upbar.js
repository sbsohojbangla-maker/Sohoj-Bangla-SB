// হোমে নিচ থেকে ওপরে স্ক্রল করলে ওপরের সব বাটন একসাথে ভেসে আসে
const form=document.getElementById('search');
const row=()=>document.querySelector('#view .home-head>span, #view .vhead') // হোম ও ভিডিও পেজ;
let last=0;
const hide=()=>{const r=row();if(r){r.classList.remove('float');r.parentElement.style.minHeight=''}form.classList.remove('float')};
addEventListener('scroll',()=>{const y=scrollY,up=y<last-4,down=y>last+4;last=y;
  const r=row();if(!r)return;
  if(r.parentElement.getBoundingClientRect().bottom>0){hide();return}
  if(up){r.parentElement.style.minHeight=r.parentElement.offsetHeight+'px';r.classList.add('float')}
  else if(down&&document.activeElement!==form[0])hide()},{passive:true});
addEventListener('hashchange',hide);
// নিচের বাটন: নিচে গেলে লুকাবে, ওপরে ফিরলে আসবে
const nav=document.getElementById('nav');
const auto=(node,get)=>{let at=0;node.addEventListener('scroll',()=>{const y=get();if(Math.abs(y-at)<5)return;nav.classList.toggle('off',y>at&&y>80);at=y},{passive:true})};
auto(window,()=>scrollY);
document.addEventListener('scroll',e=>{const t=e.target;if(t.classList?.contains('watch'))nav.classList.toggle('off',t.scrollTop>(t.at||0)&&t.scrollTop>80),t.at=t.scrollTop},true);
addEventListener('hashchange',()=>nav.classList.remove('off'));
