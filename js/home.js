{
const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
const narrow=matchMedia('(max-width:900px)');
const rows=[...document.querySelectorAll('#websites .row')],screen_=$('screen'),shot=$('shot'),clip=$('clip');
let current=null,seen=false;

/* Contact address comes from js/config.js */
const email=(window.LYCAN_CONFIG||{}).email;
if(email){$('mail').href='mailto:'+email;$('mail').textContent=email}
$('copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText($('mail').textContent);$('copy').textContent='Copied'}
  catch(e){getSelection().selectAllChildren($('mail'));$('copy').textContent='Email selected'}
  setTimeout(()=>$('copy').textContent='Copy email',2000)});
$('yr').textContent=new Date().getFullYear();

/* Preview: show the poster at once, then fade the clip in when it plays */
function play(){
  if(calm||!seen||!current)return;
  const src=current.dataset.snip+'.webm';
  if(clip.getAttribute('src')!==src)clip.src=src;
  clip.play().catch(()=>{})}
function show(row){
  if(row===current)return;
  if(current)current.classList.remove('on');
  current=row;row.classList.add('on');
  screen_.classList.remove('live');clip.pause();
  shot.src=row.dataset.snip+'.jpg';
  $('name').textContent=row.querySelector('b').textContent;
  $('blurb').textContent=row.dataset.about;
  $('open').href=screen_.href=row.getAttribute('href');
  $('film').hidden=!row.dataset.film;
  play()}
clip.addEventListener('playing',()=>{if(current&&clip.getAttribute('src')===current.dataset.snip+'.webm')screen_.classList.add('live')});
rows.forEach(r=>{r.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(r)});r.addEventListener('focus',()=>show(r))});
show(rows[0]);
new IntersectionObserver(([e])=>{seen=e.isIntersecting;seen?play():clip.pause()}).observe(screen_);

/* Phones have no hover: the name just under the preview is the one that plays */
if(!mouse)$('hint').textContent='Scroll the names to see each one. Tap to open the site.';
let tick=0;
function follow(){tick=0;
  if(mouse&&!narrow.matches)return;
  const line=document.querySelector('#websites .stage').getBoundingClientRect().bottom+70;
  let best=rows[0],d=1e9;
  for(const r of rows){const b=r.getBoundingClientRect(),x=Math.abs(b.top+b.height/2-line);if(x<d){d=x;best=r}}
  show(best)}
addEventListener('scroll',()=>{$('nav').classList.toggle('solid',scrollY>20);if(!mouse&&!tick)tick=requestAnimationFrame(follow)},{passive:true});
$('nav').classList.toggle('solid',scrollY>20);

/* Films */
const box=$('player'),full=$('full');
$('film').addEventListener('click',()=>{clip.pause();$('ptitle').textContent=$('name').textContent;full.src=current.dataset.film;box.showModal();full.play().catch(()=>{})});
$('close').addEventListener('click',()=>box.close());
box.addEventListener('click',e=>{if(e.target===box)box.close()});
box.addEventListener('close',()=>{full.pause();full.removeAttribute('src');full.load();play()});



}

/* Showreel: opens out as you arrive, and its speed ramps with your scroll */
{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,$=id=>document.getElementById(id);
const sec=$('reel'),gate=$('gate'),v=$('reelv'),tall=matchMedia('(max-aspect-ratio: 4/5)');
const pick=()=>{const f='films/reel-'+(tall.matches?'v':'h');v.poster=f+'.jpg';if(v.getAttribute('src')!==f+'.mp4')v.src=f+'.mp4'};
pick();tall.addEventListener('change',()=>{pick();if(on&&!calm)v.play().catch(()=>{})});
let on=false,last=scrollY,rate=1;
new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on&&!calm){v.play().catch(()=>{});loop()}else v.pause()}).observe(sec);
function loop(){if(!on)return;
  const r=sec.getBoundingClientRect(),g=Math.max(0,Math.min(1,r.top/innerHeight)),end=Math.max(0,Math.min(1,(innerHeight*1.25-r.bottom)/(innerHeight*.9)));
  gate.style.setProperty('--g',Math.max(g,end*.6).toFixed(3));
  const s=Math.abs(scrollY-last);last=scrollY;
  const want=v.muted?Math.min(4,1+s*.09):1;rate+=(want-rate)*(want>rate?.25:.06);
  const q=Math.round(rate*10)/10;if(v.playbackRate!==q)v.playbackRate=q;
  requestAnimationFrame(loop)}
$('sound').addEventListener('click',()=>{v.muted=!v.muted;if(!v.muted){v.currentTime=0;v.playbackRate=1}v.play().catch(()=>{});$('sound').textContent=v.muted?'Play with sound':'Mute'});
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&!v.muted){v.muted=true;$('sound').textContent='Play with sound'}}).observe(sec);

/* Films gallery */
const ADS=[['ad-01','KYZO','Sneaker commercial'],['ad-02','Coralis','Payments commercial'],['ad-03','BZZT','Energy drink commercial'],['ad-04','Glossa','Fragrance commercial'],['redline','Redline','Extreme sports commercial'],['vitrix','Vitrix','Extreme sports commercial']];
const STYLES=[['01','Voiceover explainer'],['02','Beat-synced fast cuts'],['03','Elegant luxury slow'],['04','Kinetic type'],['05','Cinematic trailer'],['06','Product commercial'],['07','Split-screen mashup'],['08','Minimal Swiss typographic'],['09','Retro glitch HUD'],['10','Process behind the build']];
const sets={h:ADS.concat(STYLES.map(([n,t])=>['promo-'+n+'-h',t,'LYCAN promo, horizontal'])),v:STYLES.map(([n,t])=>['promo-'+n+'-v',t,'LYCAN promo, vertical'])};
const ring=$('ring');let shape='h',at=0,cards=[],seen=false;
function fill(){ring.className='ring '+shape;ring.replaceChildren();
  cards=sets[shape].map(([f,t],i)=>{const b=document.createElement('button');b.type='button';b.className='card';b.tabIndex=-1;b.setAttribute('aria-label','Play '+t+' with sound');
    const im=new Image();im.src='films/'+f+'.jpg';im.alt='';im.loading='lazy';im.draggable=false;b.append(im);
    b.addEventListener('click',()=>{if(moved)return;i===at?openFilm():turn(i)});ring.append(b);return b});turn(0,true)}
function turn(i){const n=cards.length;at=(i+n)%n;
  cards.forEach((c,j)=>{let d=j-at;if(d>n/2)d-=n;if(d<-n/2)d+=n;const a=Math.abs(d);
    c.style.setProperty('--d',d);c.style.setProperty('--a',a);c.style.setProperty('--s',Math.max(-1,Math.min(1,d)));c.style.setProperty('--o',a>2?0:1-a*.28);c.style.zIndex=20-a;c.style.visibility=a>3?'hidden':'visible';
    c.classList.toggle('mid',!d);c.classList.remove('live');const old=c.querySelector('video');if(old&&d){old.pause();old.removeAttribute('src');old.load();old.remove()}});
  const [,t,s]=sets[shape][at],p=$('ftitle'),sp=document.createElement('span');sp.textContent=s;p.replaceChildren(t,sp);run()}
function run(){const c=cards[at];if(!c||calm||!seen)return;let m=c.querySelector('video');
  if(!m){m=document.createElement('video');m.muted=true;m.loop=true;m.playsInline=true;m.src='films/'+sets[shape][at][0]+'.mp4';m.addEventListener('playing',()=>c.classList.add('live'));c.append(m)}
  /* each film enters fast and settles to normal speed */
  m.playbackRate=3;m.play().then(()=>{const t=performance.now();(function ease(){const k=Math.min(1,(performance.now()-t)/1100);m.playbackRate=3-2*(1-Math.pow(1-k,3));if(k<1&&m.isConnected)requestAnimationFrame(ease)})()}).catch(()=>{})}
function openFilm(){const c=cards[at].querySelector('video');if(c)c.pause();const [f,t]=sets[shape][at];$('ptitle').textContent=t;$('full').src='films/'+f+'.mp4';$('player').classList.toggle('tall',shape==='v');$('player').showModal();$('full').play().catch(()=>{})}
$('player').addEventListener('close',()=>{$('player').classList.remove('tall');const c=cards[at].querySelector('video');if(c&&seen)c.play().catch(()=>{})});
$('prev').onclick=()=>turn(at-1);$('next').onclick=()=>turn(at+1);
ring.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')turn(at-1);else if(e.key==='ArrowRight')turn(at+1);else if(e.key==='Enter'&&e.target===ring)openFilm()});
let x0=null,moved=false;
ring.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false});
addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>40){moved=true;turn(at+(d<0?1:-1));setTimeout(()=>moved=false,50)}});
addEventListener('pointercancel',()=>x0=null);
document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{shape=b.dataset.shape;document.querySelectorAll('.seg button').forEach(o=>o.setAttribute('aria-pressed',o===b));fill()});
fill();
new IntersectionObserver(([e])=>{seen=e.isIntersecting;const m=cards[at].querySelector('video');if(seen)m?m.play().catch(()=>{}):run();else if(m)m.pause()},{threshold:.2}).observe(ring);

/* The website preview tilts in 3D toward the pointer */
const st=document.querySelector('#websites .pick'),sc=$('screen');
if(!calm)st.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=st.getBoundingClientRect();sc.style.setProperty('--rx',(((e.clientX-r.left)/r.width-.5)*-11).toFixed(1));sc.style.setProperty('--ry',((e.clientY/innerHeight-.5)*9).toFixed(1))});
}
