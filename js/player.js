// ভিডিওর নিজস্ব বাটন: টাচে আসে, চলার সময় ৫ সেকেন্ডে লুকায়
export function player(box){
  const v=box.querySelector('video');
  box.insertAdjacentHTML('beforeend',`<div class="ctl"><button class="dots" aria-label="আরও">⋮</button><div class="menu" hidden><button data-m="speed">গতি 1x</button><button data-m="full">পুরো স্ক্রিন</button><a href="${v.src}" download target="_blank" rel="noopener">ডাউনলোড</a></div><button class="play" aria-label="চালান বা থামান">▶</button><div class="seek"><small>0:00</small><input type="range" min="0" max="1000" value="0" aria-label="সময়"></div></div>`);
  const q=s=>box.querySelector(s),play=q('.play'),range=q('input[type=range]'),menu=q('.menu');let timer;
  const hide=()=>{box.classList.add('clean');menu.hidden=true};
  const show=()=>{box.classList.remove('clean');clearTimeout(timer);if(!v.paused)timer=setTimeout(hide,5000)};
  box.onclick=e=>{if(e.target.closest('button,a,input')){show();return}box.classList.contains('clean')||v.paused?show():hide()};
  play.onclick=()=>v.paused?v.play():v.pause();
  v.addEventListener('play',()=>{play.textContent='❚❚';show()});v.addEventListener('pause',()=>{play.textContent='▶';show()});
  v.addEventListener('timeupdate',()=>{if(!v.duration)return;range.value=v.currentTime/v.duration*1000;const s=Math.floor(v.currentTime);q('.seek small').textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`});
  range.oninput=()=>{if(v.duration)v.currentTime=range.value/1000*v.duration;show()};
  q('.dots').onclick=()=>menu.hidden=!menu.hidden;
  q('[data-m=speed]').onclick=e=>{v.playbackRate=v.playbackRate>=2?.5:v.playbackRate+.5;e.target.textContent=`গতি ${v.playbackRate}x`};
  q('[data-m=full]').onclick=()=>document.fullscreenElement?document.exitFullscreen():box.requestFullscreen?.();
}
