const $=s=>document.querySelector(s);
const song=$('#song'),mute=$('#mute');
song.onplay=()=>mute.textContent='🎵 Pause';
song.onpause=()=>mute.textContent='🎵 Play';
mute.onclick=()=>song.paused?song.play():song.pause();
setInterval(()=>{const p=document.createElement('span');p.className='fall';p.textContent=['❄️','✨','🌟','🎄'][Math.random()*4|0];p.style.left=Math.random()*92+'vw';p.style.animationDuration=7+Math.random()*5+'s';document.body.append(p);setTimeout(()=>p.remove(),12000)},700);