/* The 3D opening: the LYCAN logo in chrome, lit by three neon panels.
   Scrolling flies the camera through the wolf's eye into the showreel. */
{
const hero=document.getElementById('top'),canvas=document.getElementById('gl');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,small=innerWidth<900;
let renderer=null;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:!small,powerPreference:'high-performance'})}catch(e){}
if(renderer&&window.LYCAN_LOGO){
  const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,1,6000);
  scene.background=new T.Color('#040509');
  renderer.toneMapping=1;renderer.toneMappingExposure=1 /* linear keeps the neon saturated */;

  scene.environment=LYCAN_NEON.studio(renderer);

  /* Logo pieces */
  /* Black metal with neon edges. js/config.js: logoLook 0 changes it on every visit, 1 to 4 keeps one.
     a, b, c: the edge colours across the logo. side: glow on the thickness. back: light behind it. */
  const LOOKS={
    1:{a:'#00d9ff',b:'#ff1470',c:'#ffb800',side:.34,edge:1.15,back:.055},
    2:{a:'#00eaff',b:'#0078ff',c:'#4a2bff',side:.34,edge:1.2,back:.055},
    3:{a:'#ff0f6b',b:'#ff1fa8',c:'#8d2bff',side:.34,edge:1.2,back:.055},
    4:{a:'#00d9ff',b:'#ff1470',c:'#ffb800',side:1.05,edge:.12,back:.17}};
  const uni=LYCAN_NEON.uni,chrome=LYCAN_NEON.metal(small);
  const amber=new T.MeshPhysicalMaterial({color:'#ffb000',emissive:'#ffb21a',emissiveIntensity:1,roughness:.35});
  const logo=new T.Group(),bits=[];scene.add(logo);
  const pts=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new T.Vector2(a[i],a[i+1]));return o};
  const build=(list,mat,depth,z)=>list.forEach((rings,i)=>{
    const s=new T.Shape(pts(rings[0]));rings.slice(1).forEach(r=>s.holes.push(new T.Path(pts(r))));
    const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:2.2,bevelSize:1.5,bevelSegments:1,curveSegments:4});
    g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3());LYCAN_NEON.mark(g,T,depth,1,0,0);g.translate(-c.x,-c.y,-c.z);
    const m=new T.Mesh(g,mat);m.userData={x:c.x,y:c.y,z:z,a:Math.sin(i*12.9898)*43758.5453%1,b:Math.sin(i*78.233)*12543.123%1,w:Math.min(1,i*.045)};
    logo.add(m);bits.push(m)});
  build(LYCAN_LOGO.white,chrome,40,0);build(LYCAN_LOGO.eye,amber,26,6);
  const EYE=new T.Vector3(-5,101,0);

  /* Light streaks that stretch when you scroll faster */
  const N=small?260:620,pos=new Float32Array(N*6),col=new Float32Array(N*6),st=[];
  const neon=['#15e6ff','#ff2f92','#ffd83a','#ffffff'].map(c=>new T.Color(c));
  for(let i=0;i<N;i++){const an=i*2.39996,r=330+((i*97)%900);st.push([Math.cos(an)*r,Math.sin(an)*r*.72,-3200+((i*577)%4600),.5+((i*31)%10)/10]);
    const c=neon[i%4];for(let k=0;k<2;k++){const f=k?0:.9;col.set([c.r*f,c.g*f,c.b*f],i*6+k*3)}}
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(pos,3));sg.setAttribute('color',new T.Float32BufferAttribute(col,3));
  const streaks=new T.LineSegments(sg,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}));streaks.frustumCulled=false;scene.add(streaks);

  /* Soft neon haze behind the logo */
  const haze=(k,x,y,s,o)=>{const hex='#ffffff';const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);[[0,'ff'],[.2,'b8'],[.4,'66'],[.6,'2a'],[.8,'0b'],[1,'00']].forEach(([o,a])=>q.addColorStop(o,hex+a));g.fillStyle=q;g.fillRect(0,0,128,128);
    const m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));m.position.set(x,y,-620);m.scale.setScalar(s);m.userData={k,o};scene.add(m);return m};
  const glows=[haze('a',-380,320,2500,1),haze('b',640,40,2500,1.15),haze('c',220,-620,2000,.6)];
  const look=n=>{const L=LOOKS[n]||LOOKS[1];uni.uA.value.set(L.a);uni.uB.value.set(L.b);uni.uC.value.set(L.c);uni.uSide.value=L.side;uni.uEdge.value=L.edge*(small?1.2:1);
    glows.forEach(g=>{g.material.color.set(L[g.userData.k]);g.material.opacity=L.back*g.userData.o})};
  /* A different look each time the site opens: random the first time, then the next in turn */
  let pickLook=+(window.LYCAN_CONFIG||{}).logoLook;
  if(!LOOKS[pickLook]){let seen=0;try{seen=+localStorage.getItem('lycan-look')}catch(e){}
    pickLook=LOOKS[seen]?seen%4+1:1+Math.floor(Math.random()*4);try{localStorage.setItem('lycan-look',pickLook)}catch(e){}}
  look(pickLook);hero.dataset.look=pickLook;

  let comp=null;
  {comp=new T.EffectComposer(renderer);comp.renderTarget1.samples=comp.renderTarget2.samples=4;comp.addPass(new T.RenderPass(scene,cam));comp.addPass(new T.UnrealBloomPass(new T.Vector2(innerWidth/2,innerHeight/2),.75,.5,.3));comp.addPass(new T.OutputPass())}

  let ease=1,slow=0,count=0,W=0,H=0,shift=0,rise=0,dist=0;
  const size=()=>{W=canvas.clientWidth;H=canvas.clientHeight;const d=Math.min(devicePixelRatio,small?2:1.75)*ease;renderer.setPixelRatio(d);renderer.setSize(W,H,false);if(comp){comp.setPixelRatio(d);comp.setSize(W,H)}
    cam.aspect=W/H;const wide=W>=900;dist=wide?Math.max(1640,2760/cam.aspect):1290/cam.aspect;const vw=2*dist*Math.tan(.3316)*cam.aspect,vh=vw/cam.aspect;shift=wide?-vw*.225:0;rise=wide?0:-vh*.25;cam.updateProjectionMatrix()};
  size();addEventListener('resize',size);

  const out=t=>1-Math.pow(1-t,4),clamp=t=>Math.max(0,Math.min(1,t));
  let mx=0,my=0,tx=0,ty=0,last=scrollY,vel=0,on=true,t0=performance.now(),prev=t0;
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}},{passive:true});
  new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on)requestAnimationFrame(frame)}).observe(hero);

  let queued=false;
  function frame(now){queued=false;
    const dt=Math.min(.05,(now-prev)/1000);prev=now;const t=(now-t0)/1000;
    /* slower device: step the resolution down instead of dropping frames */
    if(++count>40){slow+=dt>.026?1:-.5;if(slow<0)slow=0;if(slow>24&&ease>.55){ease*=.78;slow=0;count=0;size()}}
    const p=clamp(scrollY/Math.max(1,hero.offsetHeight-innerHeight)),v=Math.abs(scrollY-last);last=scrollY;vel+=(v-vel)*.12;
    mx+=(tx-mx)*.06;my+=(ty-my)*.06;
    /* speed ramp: hold, then rush through the eye */
    const go=clamp((p-.12)/.88),k=go*go*(1.6*go*go-1.2*go+.6);
    logo.rotation.y=(calm?-.18:Math.sin(t*.45)*.2-.1+mx*.7)*(1-go);logo.rotation.x=(calm?.05:Math.cos(t*.37)*.06+my*.4)*(1-go);
    uni.uFlow.value=calm?0:t*.7;scene.environmentRotation.y=calm?.4:t*.22+go*2.4;scene.environmentRotation.x=Math.sin(t*.2)*.25;
    for(const m of bits){const u=m.userData,q=calm?0:1-out(clamp((t-.15-u.w*.7)/1.5)),e=go*go*260;
      m.position.set(u.x*(1+q*.9)+u.a*q*900,u.y*(1+q*.9)+u.b*q*700,u.z+q*(1300+u.a*900)+u.a*e);
      m.rotation.set(u.b*q*3,u.a*q*4,u.a*q*2)}
    amber.emissiveIntensity=1+Math.sin(t*2.1)*.2+go*5;
    cam.position.set(shift*(1-k)+(EYE.x-0)*k+Math.sin(go*3.14)*110,rise*(1-k)+EYE.y*k,dist*(1-k)+ -160*k);
    cam.rotation.z=calm?0:Math.sin(go*3.14)*.16;cam.fov=38+go*go*34;cam.updateProjectionMatrix();
    const len=16+vel*9+go*340,sp=(calm?0:70)+vel*46+go*1500;
    for(let i=0;i<N;i++){const s=st[i];s[2]+=sp*s[3]*dt;if(s[2]>1500)s[2]-=4600;pos.set([s[0],s[1],s[2],s[0],s[1],s[2]-len*s[3]],i*6)}
    sg.attributes.position.array.set(pos);sg.attributes.position.needsUpdate=true;
    hero.style.setProperty('--fade',clamp(1-p*3.4).toFixed(3));hero.style.setProperty('--flash',(p<.9?clamp((p-.82)/.08)*.8:clamp((.985-p)/.085)*.8).toFixed(3));
    renderer.toneMappingExposure=1-.68*Math.pow(go,5);
    comp?comp.render():renderer.render(scene,cam);
    if(!hero.classList.contains('gl'))hero.classList.add('gl');
    if(on&&!queued&&!(calm&&t>1)){queued=true;requestAnimationFrame(frame)}}
  if(calm)addEventListener('scroll',()=>{if(on&&!queued){queued=true;requestAnimationFrame(frame)}},{passive:true});
}else hero.classList.add('flat');
}
