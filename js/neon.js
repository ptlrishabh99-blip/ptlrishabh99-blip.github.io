/* Black metal with neon edges, shared by the logo and the 3D models */
{
const T=THREE,uni={uFlow:{value:0},uA:{value:new T.Color('#00d9ff')},uB:{value:new T.Color('#ff1470')},uC:{value:new T.Color('#ffb800')},uSide:{value:.34},uEdge:{value:1.15}};
window.LYCAN_NEON={uni,
  /* white softboxes that give the metal its sheen */
  studio(renderer){const s=new T.Scene();s.background=new T.Color('#04050a');
    const panel=(k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color('#ffffff').multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
    panel(2.2,-9,3,5,3,14);panel(1.6,9,1,5,3,14);panel(2.6,3,9,3,9,1.6);panel(1,0,-9,5,14,2);
    return new T.PMREMGenerator(renderer).fromScene(s,.03).texture},
  /* remember where each point sits, so the colours can flow across the whole shape */
  mark(g,T,depth,k,x,y){const q=g.attributes.position,at=new Float32Array(q.count*3);for(let j=0;j<q.count;j++){at[j*3]=(q.getX(j)+x)*k;at[j*3+1]=(q.getY(j)+y)*k;at[j*3+2]=q.getZ(j)-depth/2}g.setAttribute('aAt',new T.Float32BufferAttribute(at,3))},
  lamp(){return new T.MeshPhysicalMaterial({color:'#ffb000',emissive:'#ffb21a',emissiveIntensity:1.1,roughness:.35})},
  metal(small){const m=new T.MeshPhysicalMaterial({color:'#12141c',metalness:.9,roughness:small?.3:.26,clearcoat:.25,clearcoatRoughness:.1,envMapIntensity:.55});
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,uni);
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aAt;varying vec3 vAt;varying float vNz;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=aAt;vNz=abs(normal.z);');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float uFlow,uSide,uEdge;uniform vec3 uA,uB,uC;varying vec3 vAt;varying float vNz;
vec3 neon(float t){t=clamp(t,0.,1.);return t<.5?mix(uA,uB,smoothstep(.12,.5,t)):mix(uB,uC,smoothstep(.55,.92,t));}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
vec3 nn=neon(.5+vAt.x*.00105-vAt.y*.0005+sin(uFlow+vAt.y*.004)*.13);
float bevel=smoothstep(.12,.3,vNz)*(1.-smoothstep(.9,.99,vNz)),side=1.-smoothstep(.02,.12,vNz);
totalEmissiveRadiance+=nn*(bevel*uEdge+side*uSide*(.35+.65*smoothstep(-24.,24.,vAt.z)));`)};
    return m}};
}
