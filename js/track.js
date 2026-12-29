import {db} from './core.js';
// ভিডিও কত শতাংশ দেখা হলো তার হিসাব
const viewer=()=>{try{let id=localStorage.getItem('viewer');if(!id){id=crypto.randomUUID();localStorage.setItem('viewer',id)}return id}catch{return crypto.randomUUID()}};
export function track(video,postId){
  let sent=-1;
  const send=force=>{let s=0;for(let i=0;i<video.played.length;i++)s+=video.played.end(i)-video.played.start(i);
    if(!video.duration||s<Math.min(3,video.duration*.9))return;
    const p=Math.min(100,Math.round(s/video.duration*100));
    if(p<=sent||(!force&&sent>=0&&p<sent+10))return;sent=p;
    db.rpc('record_view',{p_post:postId,p_viewer:viewer(),p_percent:p,p_seconds:Math.round(s)}).then()};
  video.ontimeupdate=()=>send(false);video.onpause=video.onended=()=>send(true);
}
