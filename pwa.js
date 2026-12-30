(()=>{
  const bar=(text,onclick)=>{const b=document.createElement('button');b.textContent=text;
    b.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:99;padding:12px;border:0;border-radius:12px;background:#006a4e;color:#fff;font:inherit';
    b.onclick=()=>{b.remove();onclick()};document.body.append(b)};
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();bar('📲 অ্যাপ ইনস্টল করুন',()=>e.prompt())});
  import('./notify.js').catch(()=>{});
  import('./lang.js').catch(()=>{});
  if(!('serviceWorker' in navigator))return;
  let asked=false;
  navigator.serviceWorker.register('sw.js').then(reg=>{
    const offer=w=>bar('🔄 নতুন আপডেট আছে, চাপুন',()=>{asked=true;w.postMessage('update')});
    if(reg.waiting)offer(reg.waiting);
    reg.onupdatefound=()=>{const w=reg.installing;w.onstatechange=()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offer(w)}};
  });
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(asked)location.reload()});
})();
