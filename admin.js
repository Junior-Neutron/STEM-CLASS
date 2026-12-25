const $=s=>document.querySelector(s);
let items=[],sha,busy=false;
const say=t=>$('#status').textContent=t;
async function api(path,method='GET',body){
  const r=await fetch(`https://api.github.com/repos/${$('#repo').value.trim()}/contents/${path}`,{method,cache:'no-store',headers:{Authorization:'Bearer '+$('#token').value.trim(),Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});
  if(!r.ok)throw new Error('GitHub said '+r.status+': '+(await r.json()).message);
  return r.json();
}
async function load(){
  const f=await api('gallery.json');sha=f.sha;
  items=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\n/g,'')),c=>c.charCodeAt(0))));
  draw();
}
async function save(next){
  const bytes=new TextEncoder().encode(JSON.stringify(next,null,1));
  const r=await api('gallery.json','PUT',{message:'Update gallery',sha,content:btoa(String.fromCharCode(...bytes))});
  sha=r.content.sha;items=next;draw();
}
function draw(){
  $('#list').replaceChildren(...items.map(m=>{
    const d=document.createElement('div'),p=document.createElement('p'),b=document.createElement('button');
    d.className='card';p.textContent=(m.section==='fame'?'🏆 ':'🎬 ')+m.title;b.textContent='Remove';
    b.onclick=()=>{
      if(b.textContent==='Remove'){b.textContent='Tap again to confirm';return}
      run(async()=>{
        await save(items.filter(x=>x.src!==m.src));
        const f=await api(m.src);await api(m.src,'DELETE',{message:'Remove file',sha:f.sha});
      });
    };
    d.append(p,b);return d;
  }));
}
async function run(job){
  if(busy)return;busy=true;say('Working… please wait');
  try{await job();say('Done ✅ The website updates in a few minutes.')}
  catch(e){say(e.message)}
  busy=false;
}
$('#load').onclick=()=>run(async()=>{await load();$('#panel').hidden=false});
$('#add').onclick=()=>run(async()=>{
  const file=$('#file').files[0],title=$('#title').value.trim();
  if(!file||!title)throw new Error('Choose a file and write a title.');
  if(file.size>20e6)throw new Error('Keep files under 20 MB.');
  const name=Date.now()+'.'+file.name.split('.').pop().toLowerCase();
  const content=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(file)});
  await api(name,'PUT',{message:'Add media',content});
  await load();
  await save([...items,{section:$('#section').value,type:file.type.startsWith('video')?'video':'image',src:name,title,sub:$('#sub').value.trim()}]);
  $('#file').value=$('#title').value=$('#sub').value='';
});