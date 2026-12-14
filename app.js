const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)');
const asset=n=>'art/'+n+'.webp',pic=n=>"url('"+asset(n)+"')";
const nav=['home','about','experience','skills','projects','contact'];$('nav').innerHTML=nav.map(x=>'<a href="#'+x+'">'+x[0].toUpperCase()+x.slice(1)+'</a>').join('');$('nav a').className='active';
$('#chapters').innerHTML=journey.slice(1).map(([id,label,,,art])=>'<a href="#'+id+'" style="background-image:'+pic(art)+'">'+label+'</a>').join('');
const panel=(title,body)=>'<div class="glass"><h3>'+title+'</h3><p>'+body+'</p></div>';
const positions=[[14,35],[41,18],[76,31],[84,76],[54,85],[22,73]];
const chapters={
sky:panel(profile.name,profile.title+' · '+profile.location+'<br>Exploring machine learning, software testing and interactive design.')+'<button class="ribbon" title="Follow the red thread" aria-label="Follow the red thread"></button>',
about:'<div class="places">'+cityNotes.map(([t],i)=>'<button class="choice" data-city="'+i+'">'+t+'</button>').join('')+'</div><div id="city-note" aria-live="polite"></div>',
experience:'<div class="track">'+stations.map(([t],i)=>'<button class="station" data-station="'+i+'">'+t+'</button>').join('')+'</div><div class="trainline"><i></i></div><div id="role" aria-live="polite"></div>',
education:'<details class="glass"><summary>BSc Computer Science · Final year</summary><p>My coursework connects machine learning, software testing, networking and cryptography. In practical sessions I have trained a neural network and tested websites across browsers.</p></details>',
skills:'<div class="stars"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="'+positions.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#e2efff" stroke-width=".5"/></svg>'+skillGroups.map(([t],i)=>'<button class="star" data-star="'+i+'" style="left:'+positions[i][0]+'%;top:'+positions[i][1]+'%">✦ '+t+'</button>').join('')+'</div><div id="skill-note" aria-live="polite"></div>',
projects:'<button id="reports" class="primary">Project reports</button><div class="windows">'+projects.map((p,i)=>'<button data-project="'+i+'"><img loading="lazy" alt="" src="'+asset(p.art)+'"><strong>'+p.title+'</strong></button>').join('')+'</div>',
contact:'<button class="primary" id="connect">Let’s Connect</button> <a class="plain" href="./Saurabh_Vishwakarma.pdf" target="_blank" rel="noopener">Resume ↗</a>'
};
const video=(file,art)=>'<video class="film" preload="none" muted playsinline controls poster="'+asset(art)+'" aria-label="'+art+' cinematic interlude"><source src="film/'+file+'.mp4" type="video/mp4"></video>';
$('#world').innerHTML=journey.map(([id,label,title,sub,art])=>'<section id="'+id+'" class="scene"><div class="scene-art" data-art="'+art+'"></div><div class="copy"><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+chapters[id]+'</div></section>').join('');
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.style.backgroundImage=pic(target.dataset.art);observer.unobserve(target)}}),{rootMargin:'700px'});all('[data-art]').forEach(e=>observer.observe(e));
const filmObserver=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting&&!reduce.matches)target.play().catch(()=>{});else target.pause()}),{threshold:.45});all('video').forEach(v=>filmObserver.observe(v));
const dust=$('.dust');for(let i=0;i<38;i++){const b=document.createElement('b');b.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*93+'%;width:2px;height:2px;animation-delay:-'+Math.random()*6+'s';dust.append(b)}
let timeout;function tell(s){$('#notice').textContent=s;clearTimeout(timeout);timeout=setTimeout(()=>$('#notice').textContent='',4200)}
function shower(){if(reduce.matches)return;for(let i=0;i<12;i++){const f=document.createElement('i');f.className='fall';f.style.cssText='left:'+Math.random()*80+'%;top:'+Math.random()*70+'%;animation-delay:'+Math.random()*.7+'s';dust.append(f);setTimeout(()=>f.remove(),2600)}}
$('.comet').onclick=()=>{shower()};$('#begin').onclick=()=>{shower();$('.landscape').style.setProperty('--zoom','1.12');setTimeout(()=>$('#sky').scrollIntoView(),reduce.matches?0:650)};
$('.menu').onclick=()=>{const open=$('nav').classList.toggle('open');$('.menu').setAttribute('aria-expanded',open)};$('nav').onclick=()=>{$('nav').classList.remove('open');$('.menu').setAttribute('aria-expanded','false')};
$('.hero').onpointermove=e=>{if(reduce.matches||e.pointerType==='touch')return;$('.landscape').style.setProperty('--mx',(e.clientX/innerWidth-.5)*12+'px');$('.landscape').style.setProperty('--my',(e.clientY/innerHeight-.5)*8+'px')};
function select(group,index){all('[data-'+group+']').forEach((b,i)=>b.setAttribute('aria-pressed',i===index))}
function city(i){select('city',i);$('#city-note').innerHTML=panel(...cityNotes[i])}
function role(i){select('station',i);let [a,b,c,d]=stations[i];$('#role').innerHTML=panel(a+' · '+b,c+'<br>'+d);$('.trainline i').style.left=(i*42)+'%';$('#experience').style.setProperty('--sz','1.055')}
function star(i){select('star',i);$('#skill-note').innerHTML=panel(...skillGroups[i]);$('.stars svg').style.filter='drop-shadow(0 0 5px #cdeaff)';all('.star').forEach((el,j)=>el.classList.toggle('linked',j===(i+1)%6||j===(i+5)%6))}
const dialog=$('#detail');function show(html,project=false){dialog.classList.toggle('project',project);$('#detailbody').innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}$('.close').onclick=()=>dialog.close();
function project(i){let p=projects[i];show('<div class="kicker">'+p.category+'</div><h2>'+p.title+'</h2><img src="'+asset(p.art)+'" alt="'+p.title+' illustration"><p>'+p.features+'</p><p>'+p.tech+'</p><a class="primary" href="'+p.url+'" target="_blank" rel="noopener">View on GitHub</a> <button class="plain" data-project="'+((i+1)%projects.length)+'">Next project</button>',true)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-city],[data-station],[data-star],[data-project]');if(!b)return;for(const [name,func] of Object.entries({city,station:role,star,project}))if(name in b.dataset)func(+b.dataset[name])});city(0);role(0);star(0);
$('#connect').onclick=()=>{show('<p class="kicker">CONTACT</p><h2>Let’s connect</h2>'+contactLinks()+'<form><label>Your name<input name="sender" required autocomplete="name"></label><label>Your email<input name="email" type="email" required autocomplete="email"></label><label>Message<textarea name="message" required rows="4"></textarea></label><p>'+ (profile.email?'Open your email app to send your message.':'Contact details are awaiting the owner’s setup. You can save a message draft on this device.')+'</p><button class="primary">'+(profile.email?'Compose email':'Download message draft')+'</button></form>');$('form').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),msg=f.get('message')+'\n\n'+f.get('sender')+' <'+f.get('email')+'>';if(profile.email)location.href='mailto:'+profile.email+'?subject=Portfolio%20enquiry&body='+encodeURIComponent(msg);else{const u=URL.createObjectURL(new Blob([msg],{type:'text/plain'})),a=document.createElement('a');a.href=u;a.download='portfolio-message.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);tell('Message draft downloaded.')}dialog.close()}};
const githubIcon = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.49c-2.23.49-2.7-.95-2.7-.95-.36-.92-.89-1.16-.89-1.16-.73-.5.05-.49.05-.49.8.06 1.22.83 1.22.83.72 1.23 1.88.88 2.34.67.07-.52.28-.88.51-1.08-1.78-.2-3.65-.89-3.65-3.96 0-.87.31-1.59.82-2.15-.08-.2-.35-1.02.08-2.12 0 0 .67-.22 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.43 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.08-1.88 3.75-3.66 3.95.29.25.54.74.54 1.49v2.19c0 .21.15.45.55.38A8 8 0 0 0 8 0Z"/></svg>';
const linkedinIcon = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.61 0 4.27 2.37 4.27 5.46zM5.32 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.1 20.45H3.54V9H7.1zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.73V1.73C24 .77 23.21 0 22.23 0z"/></svg>';
function contactLinks(){
  const row = document.createElement('div');
  row.className = 'contact-icons';
  for(const [name,url,icon] of [
    ['GitHub',profile.github,githubIcon],
    ['LinkedIn',profile.linkedin,linkedinIcon]
  ]){
    const link = document.createElement('a');
    link.href=url;
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.title=name;
    link.setAttribute('aria-label',name);
    link.innerHTML=icon;
    row.append(link);
  }
  return row.outerHTML;
}
$('.ribbon').onclick=()=>{show('<h2>Red ribbon</h2>'+video('ribbon','sky'));if(!reduce.matches)dialog.querySelector('video').play().catch(()=>{})};dialog.addEventListener('close',()=>dialog.querySelector('video')?.pause());

const petals=document.createElement('div');petals.className='petals';petals.setAttribute('aria-hidden','true');
for(let i=0;i<14;i++){const leaf=document.createElement('i');leaf.style.cssText='--x:'+((i*13)%100)+'%;--delay:-'+(i*1.9)+'s;--duration:'+(10+i%5)+'s';petals.append(leaf)}
if(!reduce.matches){document.querySelector('.hero').append(petals);document.querySelector('#experience').prepend(petals.cloneNode(true))}

$('#reports').addEventListener('click', () => {
  const entries = projects.map(project =>
    '<article class="report-entry"><h3>' + project.title + '</h3><p>' +
    project.features + '</p><p>' + project.tech + '</p><div>' +
    '<a href="' + project.url + '" target="_blank" rel="noopener noreferrer">View on GitHub</a></div></article>'
  );
  show('<h2>Project reports</h2>' + entries.join(''));
});
