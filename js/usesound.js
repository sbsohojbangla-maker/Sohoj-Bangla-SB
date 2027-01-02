// একটি শর্টের সাউন্ড নিয়ে নিজের ভিডিও বানানো
export function useSound(v){
  const d=document.createElement('dialog');d.style.cssText='width:92%;max-width:420px;border:0;border-radius:16px;padding:16px;background:var(--card);color:var(--ink)';
  d.innerHTML='<b>🎵 এই সাউন্ডে ভিডিও</b><p>ক্যামেরায় ভিডিও করুন বা গ্যালারি থেকে দিন (সর্বোচ্চ ৬০ সেকেন্ড)।</p><label>ক্যামেরা<input type="file" accept="video/*" capture="environment"></label><label>গ্যালারি<input type="file" accept="video/*"></label><label>স্পিড<select><option value="0.5">0.5x স্লো</option><option value="0.75">0.75x</option><option value="1" selected>1x</option><option value="1.5">1.5x</option><option value="2">2x দ্রুত</option></select></label><label>সাউন্ডের ভলিউম<input type="range" min="0" max="2" step="0.1" value="1"></label><label>ভিডিওতে লেখা<input type="text" maxlength="60"></label><p role="status"></p><button type="button" data-go disabled>তৈরি করুন</button><button type="button" data-x>বন্ধ করুন</button>';
  document.body.append(d);d.showModal();d.querySelector('[capture]').click();
  const go=d.querySelector('[data-go]'),m=d.querySelector('[role=status]');let file,stopped=false,stop=()=>{};
  d.querySelectorAll('input[type=file]').forEach(i=>i.onchange=()=>{file=i.files[0];go.disabled=!file});
  const close=()=>{stopped=true;stop();d.remove()};d.oncancel=close;d.querySelector('[data-x]').onclick=close;
  go.onclick=async()=>{
    go.disabled=true;document.querySelectorAll('video').forEach(x=>x.pause());
    const ac=new AudioContext(),a=document.createElement('video'),b=document.createElement('video');
    try{
      a.crossOrigin='anonymous';a.src=v.images[0]+'?sound=1';a.loop=true;a.playsInline=true;
      b.src=URL.createObjectURL(file);b.muted=true;b.playsInline=true;
      await new Promise((ok,no)=>{b.onloadeddata=ok;b.onerror=no});
      const out=ac.createMediaStreamDestination();const gain=ac.createGain();gain.gain.value=+d.querySelector('[type=range]').value;ac.createMediaElementSource(a).connect(gain).connect(out);
      const text=d.querySelector('[type=text]').value.trim();b.defaultPlaybackRate=b.playbackRate=+d.querySelector('select').value;
      const c=document.createElement('canvas'),k=Math.min(1,720/Math.min(b.videoWidth,b.videoHeight));c.width=b.videoWidth*k;c.height=b.videoHeight*k;
      const g=c.getContext('2d'),stream=c.captureStream(30);stream.addTrack(out.stream.getAudioTracks()[0]);
      const type=['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
      const rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:2500000}),parts=[];
      rec.ondataavailable=e=>parts.push(e.data);const done=new Promise(ok=>rec.onstop=ok);
      stop=()=>{if(rec.state!=='inactive')rec.stop()};
      await ac.resume();await a.play();await b.play();rec.start(1000);
      const draw=()=>{if(rec.state==='inactive')return;g.drawImage(b,0,0,c.width,c.height);if(text){g.font=`bold ${c.width/16}px sans-serif`;g.textAlign='center';g.lineWidth=5;g.strokeStyle='#000';g.fillStyle='#fff';g.strokeText(text,c.width/2,c.height*.2,c.width*.9);g.fillText(text,c.width/2,c.height*.2,c.width*.9)}m.textContent=`তৈরি হচ্ছে… ${Math.round(b.currentTime)} সেকেন্ড। স্ক্রিন বন্ধ করবেন না।`;
        if(b.ended||b.currentTime>=60)stop();else requestAnimationFrame(draw)};
      draw();await done;if(stopped)return;
      const mime=type.split(';')[0];window.sbPending=new File(parts,'sound.'+mime.split('/')[1],{type:mime});window.sbSound={post:v.post,name:v.who?.name||''};
      d.remove();document.querySelector('#sv')?.remove();location.hash='#posts';
    }catch(e){console.error(e);m.textContent='এই ফোনে তৈরি করা গেল না।';go.disabled=false}
    finally{a.pause();b.pause();ac.close()}
  };
}
