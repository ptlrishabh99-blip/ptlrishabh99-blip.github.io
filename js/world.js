/* The world behind the page: dark silk lit by neon, plus 3D models. Each model is
   drawn sharp into its own canvas inside the page, so it scrolls exactly with the text. */
{
const hero=document.getElementById('top'),canvas=document.getElementById('world');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,small=innerWidth<900;
let R=null;
try{R=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}catch(e){}
if(R&&window.LYCAN_NEON){
  const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,10,9000),uni=LYCAN_NEON.uni;
  const M=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'}),kit=new T.Scene(),eye=new T.PerspectiveCamera(26,1,10,5000);M.toneMapping=1;M.setPixelRatio(1);M.toneMappingExposure=1.05;eye.position.z=1240;
  R.toneMapping=1;scene.background=new T.Color('#040509');kit.environment=LYCAN_NEON.studio(M);

  /* Silk */
  const silk={uT:{value:0},uS:{value:0},uAsp:{value:1},uM:{value:new T.Vector2(.5,.5)},uV:{value:0},uA:uni.uA,uB:uni.uB,uC:uni.uC};
  const sheet=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:silk,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`precision highp float;varying vec2 vUv;uniform float uT,uS,uAsp,uV;uniform vec2 uM;uniform vec3 uA,uB,uC;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float a=.55,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=mat2(.8,.6,-.6,.8)*p*1.95+7.3;a*=.45;}return s;}
float cloth(vec2 p){vec2 q=vec2(f(p*.8+vec2(uT*.05,uS*.5)),f(p*.8+vec2(4.7,uT*.04-uS*.35)));return f(p*.7+q*2.3+vec2(0.,-uS*.55));}
void main(){vec2 p=(vUv-.5)*vec2(uAsp,1.)*1.7;float e=.012,c=cloth(p),dx=cloth(p+vec2(e,0.))-c,dy=cloth(p+vec2(0.,e))-c;
  vec3 N=normalize(vec3(-dx*40.,-dy*40.,1.));
  vec2 m=(uM-.5)*vec2(uAsp,1.)*1.7;vec3 L1=normalize(vec3(-.9,.55,.42)),L2=normalize(vec3(.95,.1,.4)),L3=normalize(vec3(.1,-1.,.45)),L4=normalize(vec3(m-p,.55));
  float s1=pow(max(dot(N,L1),0.),9.),s2=pow(max(dot(N,L2),0.),9.),s3=pow(max(dot(N,L3),0.),10.),s4=pow(max(dot(N,L4),0.),22.);
  float near=exp(-dot(m-p,m-p)*1.6),glow=.4+uV*.3;
  vec3 col=vec3(.0035,.004,.0075)+uA*s1*glow+uB*s2*glow*1.1+uC*s3*glow*.55+mix(uA,uB,.5+.5*sin(uT*.3))*s4*near*.22;
  col*=.55+.6*smoothstep(.25,.8,c);col*=1.-.35*dot(vUv-.5,vUv-.5)*2.;
  col+=(h(vUv*vec2(911.,577.)+fract(uT))-.5)*.0009;gl_FragColor=vec4(max(col,0.),1.);
#include <colorspace_fragment>
}`}));
  sheet.frustumCulled=false;sheet.renderOrder=-10;scene.add(sheet);

  /* Models, all cut from flat outlines so they take the same neon edge as the logo */
  const metal=Object.assign(LYCAN_NEON.metal(small),{roughness:.36,envMapIntensity:2.6,metalness:.82,clearcoat:.5,clearcoatRoughness:.22}),lamp=LYCAN_NEON.lamp();
  const poly=a=>{const s=new T.Shape();s.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)s.lineTo(a[i],a[i+1]);s.closePath();return s};
  const disc=(x,y,r)=>{const s=new T.Shape();s.absarc(x,y,r,0,Math.PI*2,false);return s};
  const hole=(x,y,r)=>{const s=new T.Path();s.absarc(x,y,r,0,Math.PI*2,true);return s};
  const box=(x,y,w,h,r)=>{const s=new T.Shape();s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s};
  const gear=(k,r,d)=>{const a=[];for(let i=0;i<k;i++)[[0,r],[.24,r],[.32,r+d],[.68,r+d],[.76,r]].forEach(([o,q])=>{const g=(i+o)/k*Math.PI*2;a.push(Math.cos(g)*q,Math.sin(g)*q)});const s=poly(a);s.holes.push(hole(0,0,r*.42));return s};
  const solid=(s,depth,m=metal,x=0,y=0,z=0)=>{const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:6,bevelSize:6.5,bevelSegments:1,curveSegments:40});LYCAN_NEON.mark(g,T,depth,2,x,y);g.translate(0,0,-depth/2);const o=new T.Mesh(g,m);o.position.set(x,y,z);return o};
  const kits={
    reel(g){const s=disc(0,0,190);for(let i=0;i<5;i++)s.holes.push(hole(Math.cos(i*1.2566+.3)*108,Math.sin(i*1.2566+.3)*108,46));s.holes.push(hole(0,0,20));
      const a=solid(s,16,metal,0,0,44),b=solid(s,16,metal,0,0,-44),c=solid(disc(0,0,66),60);g.add(a,b,c);return t=>{a.rotation.z=b.rotation.z=t*.55;c.rotation.z=t*.55}},
    agents(g){const s=box(-150,-120,300,220,54);s.holes.push(hole(-66,0,33),hole(66,0,33));g.add(solid(s,90));
      const l=solid(disc(0,0,24),30,lamp,-66,0,20),r=solid(disc(0,0,24),30,lamp,66,0,20);g.add(l,r,solid(box(-8,100,16,52,6),16),solid(disc(0,172,20),20),solid(box(-190,-50,28,86,12),44),solid(box(162,-50,28,86,12),44));
      return t=>{const b=Math.abs(Math.sin(t*.8))<.05?.12:1;l.scale.y=r.scale.y+=(b-r.scale.y)*.5}},
    automation(g){const a=solid(gear(12,112,28),54,metal,-62,36),b=solid(gear(8,70,28),54,metal,118,-86);g.add(a,b);return t=>{a.rotation.z=t*.5;b.rotation.z=-t*.75+.16}},
    operations(g){const h=[110,180,250,330],b=h.map((v,i)=>{const m=solid(box(0,0,62,v,10),62,metal,-160+i*86,-165);g.add(m);return m});return t=>b.forEach((m,i)=>m.scale.y=.8+.2*Math.sin(t*1.3+i*.8))},
    software(g){const a=solid(poly([-70,130,-190,0,-70,-130,-34,-98,-122,0,-34,98]),56),c=solid(poly([70,130,34,98,122,0,34,-98,70,-130,190,0]),56),s=solid(poly([18,165,52,165,-18,-165,-52,-165]),56);g.add(a,s,c);return t=>{const k=(Math.sin(t*1.1)+1)*14;a.position.x=-k;c.position.x=k}},
    camera(g){const s=box(-190,-120,270,180,26);s.holes.push(hole(-55,-30,44));const r1=disc(0,0,66),r2=disc(0,0,54);[r1,r2].forEach(r=>{for(let i=0;i<3;i++)r.holes.push(hole(Math.cos(i*2.094)*32,Math.sin(i*2.094)*32,13))});
      const a=solid(r1,40,metal,-118,130),b=solid(r2,40,metal,14,118);g.add(solid(s,110),solid(disc(0,0,30),40,lamp,-55,-30,14),a,b,solid(poly([94,-62,190,-108,190,48,94,2]),84));return t=>{a.rotation.z=-t*.9;b.rotation.z=-t*1.1}},
    chat(g){const s=box(-190,-90,380,240,60);[-90,0,90].forEach(x=>s.holes.push(hole(x,30,27)));g.add(solid(s,70),solid(poly([-120,-84,-30,-84,-130,-170]),70));const d=[-90,0,90].map(x=>{const m=solid(disc(0,0,18),30,lamp,x,30);g.add(m);return m});return t=>d.forEach((m,i)=>m.position.z=Math.max(0,Math.sin(t*3-i*.7))*46)}
  };
  const PAD=.22; /* room around each model for its glow */
  const items=[...document.querySelectorAll('[data-model]')].map((el,i)=>{const g=new T.Group(),run=kits[el.dataset.model](g);g.visible=false;kit.add(g);
    const glow=document.createElement('canvas'),sharp=document.createElement('canvas');glow.className='glow';el.append(glow,sharp);
    return{el,g,run,i,sharp,a:sharp.getContext('2d'),glow,b:glow.getContext('2d'),spin:0,k:0,w:0}});
  let buf=0;
  function model(o,t,dt){const w=o.el.clientWidth,h=o.el.clientHeight,side=Math.min(w,h)*(1+PAD*2),px=Math.min(1100,Math.round(side*Math.min(devicePixelRatio,2)));
    if(!side)return;if(o.w!==px){o.w=px;o.sharp.width=o.sharp.height=px;o.glow.width=o.glow.height=Math.max(48,px>>3);[o.sharp,o.glow].forEach(c=>{c.style.width=c.style.height=side+'px'})}
    if(px>buf){buf=px;M.setSize(buf,buf,false)}
    o.k=calm?1:Math.min(1,o.k+dt*1.1);const e=1-Math.pow(1-o.k,4);o.spin+=(Math.max(-.3,Math.min(.3,vel*.006))-o.spin)*.06;
    o.g.scale.setScalar(.72+.28*e);o.g.rotation.set((calm?.12:Math.sin(t*.6+o.i)*.1+.16)-(my-.5)*.35,(calm?-.4:Math.sin(t*.45+o.i*1.3)*.34-.3)+(mx-.5)*.7+(1-e)*1.1+o.spin,0);if(!calm)o.run(t);
    o.g.visible=true;M.setViewport(0,0,px,px);M.setScissor(0,0,px,px);M.setScissorTest(true);M.setClearColor(0,0);M.render(kit,eye);o.g.visible=false;
    const y=buf-px,g=o.glow.width;o.a.clearRect(0,0,px,px);o.a.globalAlpha=e;o.a.drawImage(M.domElement,0,y,px,px,0,0,px,px);
    o.b.clearRect(0,0,g,g);o.b.globalAlpha=e;o.b.drawImage(M.domElement,0,y,px,px,0,0,g,g)}

  let W=0,H=0,D=0,q=1,slow=0,seen=0;
  const size=()=>{W=innerWidth;H=canvas.clientHeight||innerHeight;R.setPixelRatio((small?.75:.8)*q); /* the silk is soft, so it needs few pixels */R.setSize(W,H,false);cam.aspect=W/H;D=H/2/Math.tan(Math.PI/12);cam.position.z=D;cam.far=D+4000;cam.updateProjectionMatrix();silk.uAsp.value=W/H};
  size();addEventListener('resize',size);
  let mx=.5,my=.5,tx=.5,ty=.5,last=scrollY,vel=0,going=false,prev=0,T0=performance.now();
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth;ty=1-e.clientY/innerHeight}},{passive:true});
  const covered=()=>hero.getBoundingClientRect().bottom>innerHeight+4||document.hidden||document.querySelector('dialog[open]');
  function frame(now){if(covered()){going=false;return}
    const dt=Math.min(.05,(now-prev)/1000);prev=now;
    /* slower device: draw fewer pixels rather than drop frames */
    if(++seen>20){slow+=dt>.026?1:-.5;if(slow<0)slow=0;if(slow>30&&q>.5){q=Math.max(.5,q*.8);slow=0;seen=0;size()}}const t=calm?4:(now-T0)/1000,ds=scrollY-last;last=scrollY;vel+=(ds-vel)*.12;mx+=(tx-mx)*.05;my+=(ty-my)*.05;
    silk.uT.value=t;silk.uS.value=scrollY/innerHeight*.42;silk.uM.value.set(mx,my);silk.uV.value=Math.min(1,Math.abs(vel)*.03);uni.uFlow.value=calm?0:t*.7;
    for(const o of items){const r=o.el.getBoundingClientRect();if(r.bottom>-80&&r.top<H+80)model(o,t,dt);else o.k=0}
    R.render(scene,cam);canvas.classList.add('on');if(!calm)requestAnimationFrame(frame);else going=false}
  const wake=()=>{if(!going&&!covered()){going=true;prev=performance.now();requestAnimationFrame(frame)}};
  addEventListener('scroll',wake,{passive:true});addEventListener('resize',wake);document.addEventListener('visibilitychange',wake);document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',wake));wake();
}
}
