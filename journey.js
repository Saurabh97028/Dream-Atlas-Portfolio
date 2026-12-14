const scenes = all('main section');
const links = all('nav a');
const durations = [1, 1.2, 2, 2.3, 1.2, 3, 2, 1];
const offsets = durations.map((_,i)=>durations.slice(0,i).reduce((a,b)=>a+b,0));
const total = offsets[offsets.length-1]+durations[durations.length-1];
const clamp = n=>Math.min(1,Math.max(0,n));
const ease = n=>clamp(n)**2*(3-2*clamp(n));
const movies = {sky:'sky',about:'city',skills:'night',contact:'twilight'};
const tracks = scenes.map(scene=>{
  const file = movies[scene.id];
  if(!file) return null;
  const clip = document.createElement('video');
  clip.muted=true;
  clip.playsInline=true;
  clip.preload='none';
  clip.className='environment-film';
  clip.setAttribute('aria-hidden','true');
  clip.onloadedmetadata=queueFrame;
  clip.onloadeddata=queueFrame;
  clip.onseeked=()=>{clip.classList.add('playing');queueFrame()};
  scene.prepend(clip);
  return clip;
});
let pending=false, active=-1, lastStep='', cinematic=false;
function queueFrame(){
  if(!pending){pending=true;requestAnimationFrame(render)}
}
function go(index,instant=false){
  if(index<0)return;
  if(!cinematic){scenes[index].scrollIntoView();return}
  const position=offsets[index]+(index===0?0:.12);
  scrollTo({top:position/total*(document.documentElement.scrollHeight-innerHeight),behavior:instant?'instant':'smooth'});
}
function setup(){
  const previous=active;
  cinematic=!reduce.matches;
  document.body.classList.toggle('cinema',cinematic);
  $('main').style.height=cinematic?(total+1)*100+'svh':'';
  for(const scene of scenes){
    scene.inert=false;
    scene.style.removeProperty('visibility');
    scene.style.removeProperty('opacity');
  }
  for(const clip of tracks)clip?.classList.remove('playing');
  active=-1;
  if(previous>=0)go(previous,true);
  queueFrame();
}
function updateDetails(scene,progress){
  const counts={about:3,experience:3,skills:6,projects:3,education:2};
  const count=counts[scene.id];
  if(!count)return;
  const step=Math.min(count-1,Math.floor(progress*count));
  const key=scene.id+step;
  if(lastStep===key)return;
  lastStep=key;
  if(scene.id==='about')city(step);
  if(scene.id==='experience')role(step);
  if(scene.id==='skills')star(step);
  if(scene.id==='education')scene.querySelector('details').open=step===1;
  if(scene.id==='projects')all('.windows button').forEach((b,i)=>b.classList.toggle('selected',i===step));
}
function render(){
  pending=false;
  const ratio=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  $('.progress').style.width=ratio*100+'%';
  const time=ratio*total;
  let current=0;
  for(let i=1;i<scenes.length;i++){
    if(cinematic ? time>=offsets[i] : scenes[i].getBoundingClientRect().top<=innerHeight/2)current=i;
  }
  if(active!==current){
    active=current;
    scenes.forEach((s,i)=>{s.inert=cinematic&&i!==active;s.classList.toggle('current',i===active)});
    links.forEach(a=>a.classList.toggle('active',a.hash==='#'+scenes[active].id));
    document.dispatchEvent(new CustomEvent('chapter',{detail:active}));
  }
  if(!cinematic)return;
  scenes.forEach((scene,i)=>{
    const local=time-offsets[i], duration=durations[i];
    const first=i===0,last=i===scenes.length-1;
    const visible=local>=-.24&&local<=duration+.24;
    scene.style.visibility=visible?'visible':'hidden';
    if(!visible)return;
    const entering=first?1:ease((local+.24)/.48);
    const exiting=last?0:ease((local-duration+.24)/.48);
    const progress=clamp(local/duration);
    const reveal=(first?1:ease((local+.03)/.24))*(last?1:1-ease((local-duration+.24)/.24));
    scene.style.opacity=entering;
    scene.style.setProperty('--camera','scale('+(1.035+.105*progress+.045*exiting)+') translate('+((i%2?1:-1)*(progress-.5)*2)+'%,'+(-progress*1.6)+'%)');
    scene.style.setProperty('--rise',((1-entering)*95-exiting*90-progress*12)+'px');
    scene.style.setProperty('--reveal',reveal);
    scene.style.setProperty('--wind',-progress*100+'px');
    scene.style.setProperty('--draw',280*(1-clamp(progress*2.5)));
    scene.style.setProperty('--fly',progress*26+'vw');
    scene.style.setProperty('--drop',progress*10+'vh');
    scene.style.setProperty('--farewell',ease((progress-.2)/.58));
    if(i===current)updateDetails(scene,progress);
    const clip=tracks[i];
    if(!clip)return;
    if(!clip.hasAttribute('src')){
      clip.preload='auto';
      clip.src='film/'+movies[scene.id]+'.mp4';
    }
    if(Number.isFinite(clip.duration)&&!clip.seeking){
      const target=.05+progress*(clip.duration-.12);
      if(Math.abs(clip.currentTime-target)>.036)clip.currentTime=target;
    }
  });
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a)return;
  const index=scenes.findIndex(s=>'#'+s.id===a.hash);
  if(index<0)return;
  e.preventDefault();
  history.replaceState(null,'',a.hash);
  go(index);
});
$('#begin').onclick=()=>{shower();go(1)};
addEventListener('scroll',queueFrame,{passive:true});
addEventListener('resize',queueFrame);
reduce.addEventListener('change',setup);
setup();
if(location.hash)go(scenes.findIndex(s=>'#'+s.id===location.hash),true);
render();
