(()=>{if(!matchMedia('(max-width:800px), (pointer:coarse)').matches)return;
const mobile=new Set(["mv/film.mp4","fish/01_Corridor_and_Lantern_Tree.mp4",  "fish/Aerial_Orbit.mp4", "fish/FishLantern_Tour_Paced.mp4", "motion/ae-00.mp4", "motion/ae-01.mp4", "motion/ae-02.mp4", "motion/ae-03.mp4", "motion/ae-04.mp4", "motion/ae-05.mp4", "motion/ae-06.mp4", "motion/bread.mp4",  "motion/detergent.mp4", "pr/f1.mp4", "pr/nuclear.mp4", "tongyue/demo.mp4", "uefilm/film-browser.mp4"]),wechat=/MicroMessenger/i.test(navigator.userAgent),ios=/iPhone|iPad|iPod/i.test(navigator.userAgent); 
const abs=s=>new URL(s,location.href);const key=s=>{try{let x=abs(s);return decodeURIComponent(x.pathname).split('/assets/').pop()}catch{return ''}};
const actions=new WeakMap();function bind(v){if(v.classList.contains('ritual-loop'))return;
v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.setAttribute('x5-playsinline','');v.controls=true;
const raw=v.getAttribute('src');if(!raw)return;
const k=key(raw);if(mobile.has(k)){const next='assets/mobile-video/'+k+'?v='+(k==='mv/film.mp4'?'mv1226v2':'1');if(raw!==next)v.src=next;}
const url=v.getAttribute('src');let box=actions.get(v);if(!box||!box.isConnected){box=document.createElement('div');box.className='mobile-video-actions';box.innerHTML='<button type="button">▶ 播放视频</button><a>直接打开视频 ↗</a><small aria-live="polite"></small>';v.insertAdjacentElement('afterend',box);actions.set(v,box);const button=box.querySelector('button'),hint=box.querySelector('small');button.addEventListener('click',()=>{hint.textContent='正在缓冲…';v.play().catch(()=>{hint.textContent='请点击右侧直接打开，或在 Safari 浏览器播放。'})});v.addEventListener('playing',()=>{hint.textContent='';button.textContent='▶ 继续播放'});v.addEventListener('waiting',()=>hint.textContent='正在缓冲…');v.addEventListener('error',()=>hint.textContent='播放暂未成功，请尝试直接打开视频。');v.addEventListener('pause',()=>{button.textContent='▶ 播放视频';});}
box.querySelector('a').href=url;box.querySelector('a').target='_self';
}
function scan(){document.querySelectorAll('video').forEach(bind)}
new MutationObserver(records=>{for(const r of records){if(r.type==='attributes'&&r.target.tagName==='VIDEO')bind(r.target);else if(r.type==='childList'&&[...r.addedNodes].some(n=>n.nodeType===1&&(n.tagName==='VIDEO'||n.querySelector?.('video'))))scan()}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
scan();
if(wechat&&ios){document.addEventListener('click',e=>{const a=e.target.closest('a[href*="demos/elf-globe"]');if(a){a.target='_self';}},true)}
})();