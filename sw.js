// আপডেট প্রকাশের সময় সংখ্যাটা বাড়ান
const CACHE='sb-c-v11';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','manifest.webmanifest']))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sb-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('message',e=>{if(e.data==='update')skipWaiting()});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  const ok=u.origin===location.origin||['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname);
  if(r.method!=='GET'||!ok||r.headers.has('range'))return; // ব্যক্তিগত ডাটা ও ভিডিও ক্যাশ হবে না
  // আগে নেট, না পেলে বা ৪ সেকেন্ড দেরি হলে ক্যাশ
  const net=(u.origin===location.origin?fetch(r.url,{cache:'no-cache'}):fetch(r)).then(async res=>{if(res.ok)await (await caches.open(CACHE)).put(r,res.clone());return res});
  e.waitUntil(net.catch(()=>{}));
  const slow=new Promise(done=>setTimeout(done,4000)).then(()=>caches.match(r)).then(c=>c||net);
  e.respondWith(Promise.race([net,slow]).catch(async()=>(await caches.match(r))||Response.error()));
});
