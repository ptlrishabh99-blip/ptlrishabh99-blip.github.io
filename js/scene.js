/* The 3D opening: the LYCAN logo in chrome, lit by three neon panels.
   Scrolling flies the camera through the wolf's eye into the showreel. */
{
const hero=document.getElementById('top'),canvas=document.getElementById('gl');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,small=innerWidth<900;
let renderer=null;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:!small,powerPreference:'high-performance'})}catch(e){}
if(renderer&&window.LYCAN_LOGO){
  const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,1,6000);
  scene.background=new T.Color('#07080d');
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;

  /* Neon studio, used only for reflections */
  const studio=new T.Scene();studio.background=new T.Color('#04050a');
  const panel=(hex,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(hex).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);studio.add(m)};
  panel('#15e6ff',9,-9,3,5,5,14);panel('#ff2f92',10,9,1,5,5,14);panel('#ffd83a',7,1,-9,5,16,4);
  panel('#ffffff',9,-2,9,3,9,2.4);panel('#ffffff',3.4,3,1,11,2,12);panel('#aebcff',.85,0,0,12,16,16);panel('#6b7cff',4,0,4,-10,18,8);
  const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(studio,.03).texture;

  /* Logo pieces */
  const chrome=new T.MeshPhysicalMaterial({color:'#dfe4ee',metalness:1,roughness:small?.34:.17,clearcoat:.6,clearcoatRoughness:.1,envMapIntensity:small?2.3:1.25});
  const amber=new T.MeshPhysicalMaterial({color:'#ffb000',emissive:'#ffb21a',emissiveIntensity:2.1,roughness:.35});
  const logo=new T.Group(),bits=[];scene.add(logo);
  const pts=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new T.Vector2(a[i],a[i+1]));return o};
  const build=(list,mat,depth,z)=>list.forEach((rings,i)=>{
    const s=new T.Shape(pts(rings[0]));rings.slice(1).forEach(r=>s.holes.push(new T.Path(pts(r))));
    const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:3.2,bevelSize:1.1,bevelSegments:2,curveSegments:4});
    g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3());g.translate(-c.x,-c.y,-c.z);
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
  const haze=(hex,x,y,s,o)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);[[0,'ff'],[.2,'b8'],[.4,'66'],[.6,'2a'],[.8,'0b'],[1,'00']].forEach(([o,a])=>q.addColorStop(o,hex+a));g.fillStyle=q;g.fillRect(0,0,128,128);
    const m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));m.position.set(x,y,-620);m.scale.setScalar(s);scene.add(m)};
  haze('#15e6ff',-380,320,2500,.13);haze('#ff2f92',640,40,2500,.16);haze('#ffd83a',220,-620,2000,.07);

  let comp=null;
  if(!small){comp=new T.EffectComposer(renderer);comp.addPass(new T.RenderPass(scene,cam));comp.addPass(new T.UnrealBloomPass(new T.Vector2(innerWidth/2,innerHeight/2),.34,.6,.9));comp.addPass(new T.OutputPass())}

  let W=0,H=0,shift=0,rise=0,dist=0;
  const size=()=>{W=canvas.clientWidth;H=canvas.clientHeight;const d=Math.min(devicePixelRatio,small?1.5:1.6);renderer.setPixelRatio(d);renderer.setSize(W,H,false);if(comp){comp.setPixelRatio(d);comp.setSize(W,H)}
    cam.aspect=W/H;const wide=W>=900;dist=wide?Math.max(1640,2760/cam.aspect):1290/cam.aspect;const vw=2*dist*Math.tan(.3316)*cam.aspect,vh=vw/cam.aspect;shift=wide?-vw*.225:0;rise=wide?0:-vh*.25;cam.updateProjectionMatrix()};
  size();addEventListener('resize',size);

  const out=t=>1-Math.pow(1-t,4),clamp=t=>Math.max(0,Math.min(1,t));
  let mx=0,my=0,tx=0,ty=0,last=scrollY,vel=0,on=true,t0=performance.now(),prev=t0;
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}},{passive:true});
  new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on)requestAnimationFrame(frame)}).observe(hero);

  let queued=false;
  function frame(now){queued=false;
    const dt=Math.min(.05,(now-prev)/1000);prev=now;const t=(now-t0)/1000;
    const p=clamp(scrollY/Math.max(1,hero.offsetHeight-innerHeight)),v=Math.abs(scrollY-last);last=scrollY;vel+=(v-vel)*.12;
    mx+=(tx-mx)*.06;my+=(ty-my)*.06;
    /* speed ramp: hold, then rush through the eye */
    const go=clamp((p-.12)/.88),k=go*go*(1.6*go*go-1.2*go+.6);
    logo.rotation.y=(calm?-.18:Math.sin(t*.45)*.2-.1+mx*.7)*(1-go);logo.rotation.x=(calm?.05:Math.cos(t*.37)*.06+my*.4)*(1-go);
    scene.environmentRotation.y=calm?.4:t*.22+go*2.4;scene.environmentRotation.x=Math.sin(t*.2)*.25;
    for(const m of bits){const u=m.userData,q=calm?0:1-out(clamp((t-.15-u.w*.7)/1.5)),e=go*go*260;
      m.position.set(u.x*(1+q*.9)+u.a*q*900,u.y*(1+q*.9)+u.b*q*700,u.z+q*(1300+u.a*900)+u.a*e);
      m.rotation.set(u.b*q*3,u.a*q*4,u.a*q*2)}
    amber.emissiveIntensity=2.1+Math.sin(t*2.1)*.5+go*5;
    cam.position.set(shift*(1-k)+(EYE.x-0)*k+Math.sin(go*3.14)*110,rise*(1-k)+EYE.y*k,dist*(1-k)+ -160*k);
    cam.rotation.z=calm?0:Math.sin(go*3.14)*.16;cam.fov=38+go*go*34;cam.updateProjectionMatrix();
    const len=16+vel*9+go*340,sp=(calm?0:70)+vel*46+go*1500;
    for(let i=0;i<N;i++){const s=st[i];s[2]+=sp*s[3]*dt;if(s[2]>1500)s[2]-=4600;pos.set([s[0],s[1],s[2],s[0],s[1],s[2]-len*s[3]],i*6)}
    sg.attributes.position.array.set(pos);sg.attributes.position.needsUpdate=true;
    hero.style.setProperty('--fade',clamp(1-p*3.4).toFixed(3));hero.style.setProperty('--flash',clamp((p-.86)/.14).toFixed(3));
    comp?comp.render():renderer.render(scene,cam);
    if(!hero.classList.contains('gl'))hero.classList.add('gl');
    if(on&&!queued&&!(calm&&t>1)){queued=true;requestAnimationFrame(frame)}}
  if(calm)addEventListener('scroll',()=>{if(on&&!queued){queued=true;requestAnimationFrame(frame)}},{passive:true});
}else hero.classList.add('flat');
}
