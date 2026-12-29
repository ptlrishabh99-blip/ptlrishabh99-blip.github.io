/* LYCAN — tiny SVG chart kit (gold on black). */
(function(){
  const NS='http://www.w3.org/2000/svg';
  const S=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e};
  const PAL=['#15e6ff','#8d97b5','#4df0a8','#ff5c7a','#9a7bff','#ffd83a'];
  let uid=0;
  function nice(max){const p=Math.pow(10,Math.floor(Math.log10(max||1))),n=max/p;return(n<=1?1:n<=2?2:n<=5?5:10)*p}
  function mount(el,draw){
    const run=()=>{el.innerHTML='';const w=Math.max(200,el.clientWidth),hgt=+el.dataset.h||el.clientHeight||240;draw(w,hgt)};
    run();let lw=el.clientWidth;
    if('ResizeObserver' in window){new ResizeObserver(()=>{if(Math.abs(el.clientWidth-lw)>2){lw=el.clientWidth;run()}}).observe(el)}
  }
  function tip(el){let t=el.querySelector('.ctip');if(!t){t=document.createElement('div');t.className='ctip';el.append(t)}return t}
  window.Charts={PAL,
    line(el,{labels,series,fmtY=v=>v,area=true,height=240,pad={l:44,r:12,t:12,b:26}}){
      el.dataset.h=height;el.style.position='relative';
      mount(el,(W,H)=>{
        const id='g'+(++uid),iw=W-pad.l-pad.r,ih=H-pad.t-pad.b;
        const max=nice(Math.max(...series.flatMap(s=>s.data))*1.05),min=0;
        const x=i=>pad.l+iw*i/(labels.length-1),y=v=>pad.t+ih-(v-min)/(max-min)*ih;
        const svg=S('svg',{width:W,height:H,viewBox:`0 0 ${W} ${H}`,role:'img'},el);
        const defs=S('defs',{},svg);
        series.forEach((s,k)=>{const c=s.color||PAL[k];const g=S('linearGradient',{id:id+k,x1:0,y1:0,x2:0,y2:1},defs);S('stop',{offset:0,'stop-color':c,'stop-opacity':.28},g);S('stop',{offset:1,'stop-color':c,'stop-opacity':0},g)});
        for(let i=0;i<=4;i++){const v=max*i/4,yy=y(v);S('line',{x1:pad.l,x2:W-pad.r,y1:yy,y2:yy,stroke:'rgba(255,255,255,.10)','stroke-dasharray':i?'2 5':''},svg);
          S('text',{x:pad.l-10,y:yy+3.5,'text-anchor':'end',fill:'#8b93a8','font-size':12,'font-family':'Hubot Sans'},svg).textContent=fmtY(v)}
        const every=Math.ceil(labels.length/(W<500?5:10));
        labels.forEach((l,i)=>{if(i%every===0||i===labels.length-1)S('text',{x:x(i),y:H-6,'text-anchor':i===0?'start':i===labels.length-1?'end':'middle',fill:'#8b93a8','font-size':12,'font-family':'Hubot Sans'},svg).textContent=l});
        series.forEach((s,k)=>{const c=s.color||PAL[k];
          const d=s.data.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join(' ');
          if(area&&k===0)S('path',{d:d+` L${x(s.data.length-1)} ${y(0)} L${x(0)} ${y(0)} Z`,fill:`url(#${id}${k})`},svg);
          const p=S('path',{d,fill:'none',stroke:c,'stroke-width':k?1.3:1.8,'stroke-linejoin':'round','stroke-dasharray':s.dash||''},svg);
          if(!s.dash&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.getBoundingClientRect();p.style.transition='stroke-dashoffset 1.8s cubic-bezier(.22,.8,.2,1)';requestAnimationFrame(()=>p.style.strokeDashoffset=0)}});
        const cross=S('line',{y1:pad.t,y2:pad.t+ih,stroke:'rgba(244,244,242,.25)',opacity:0},svg);
        const dots=series.map((s,k)=>S('circle',{r:3.5,fill:'#060606',stroke:s.color||PAL[k],'stroke-width':1.5,opacity:0},svg));
        const t=tip(el);
        const mv=e=>{const r=svg.getBoundingClientRect(),px=(e.touches?e.touches[0].clientX:e.clientX)-r.left;let i=Math.round((px-pad.l)/iw*(labels.length-1));i=Math.max(0,Math.min(labels.length-1,i));
          cross.setAttribute('x1',x(i));cross.setAttribute('x2',x(i));cross.setAttribute('opacity',1);
          dots.forEach((d,k)=>{d.setAttribute('cx',x(i));d.setAttribute('cy',y(series[k].data[i]));d.setAttribute('opacity',1)});
          t.innerHTML=`<b>${labels[i]}</b>`+series.map((s,k)=>`<span><i style="background:${s.color||PAL[k]}"></i>${s.name} <em>${fmtY(s.data[i])}</em></span>`).join('');
          t.style.opacity=1;const tx=Math.min(W-150,Math.max(0,x(i)+12));t.style.left=tx+'px';t.style.top='6px'};
        const lv=()=>{cross.setAttribute('opacity',0);dots.forEach(d=>d.setAttribute('opacity',0));t.style.opacity=0};
        svg.addEventListener('pointermove',mv);svg.addEventListener('pointerleave',lv);svg.addEventListener('touchmove',mv,{passive:true});svg.addEventListener('touchend',lv);
      });
    },
    bars(el,{labels,data,fmtY=v=>v,height=220,color,highlight=-1,horizontal=false}){
      el.dataset.h=height;
      mount(el,(W,H)=>{
        const svg=S('svg',{width:W,height:H,viewBox:`0 0 ${W} ${H}`,role:'img'},el);
        const max=nice(Math.max(...data)*1.05);
        if(horizontal){const lw=Math.min(130,W*.34),rh=(H-4)/data.length;
          data.forEach((v,i)=>{const yy=i*rh+rh/2;S('text',{x:0,y:yy+4,fill:'#cdcdc9','font-size':12,'font-family':'Manrope'},svg).textContent=labels[i];
            S('rect',{x:lw,y:yy-3,width:W-lw-60,height:6,rx:3,fill:'rgba(244,244,242,.06)'},svg);
            const r=S('rect',{x:lw,y:yy-3,width:0,height:6,rx:3,fill:color||'#15e6ff'},svg);r.style.transition='width 1.4s cubic-bezier(.22,.8,.2,1) '+(i*.06)+'s';requestAnimationFrame(()=>r.setAttribute('width',(W-lw-60)*v/max));
            S('text',{x:W,y:yy+4,'text-anchor':'end',fill:'#b0b7c8','font-size':11,'font-family':'Hubot Sans'},svg).textContent=fmtY(v)})}
        else{const pl=40,pb=24,pt=10,iw=W-pl,ih=H-pb-pt,bw=iw/data.length;
          for(let i=0;i<=3;i++){const yy=pt+ih-ih*i/3;S('line',{x1:pl,x2:W,y1:yy,y2:yy,stroke:'rgba(255,255,255,.10)','stroke-dasharray':'2 5'},svg);S('text',{x:pl-8,y:yy+3.5,'text-anchor':'end',fill:'#8b93a8','font-size':12,'font-family':'Hubot Sans'},svg).textContent=fmtY(max*i/3)}
          data.forEach((v,i)=>{const bh=ih*v/max,bx=pl+i*bw+bw*.22;
            const r=S('rect',{x:bx,y:pt+ih,width:bw*.56,height:0,rx:2,fill:i===highlight?'#9df5ff':(color||'#12a9c4'),opacity:i===highlight?1:.85},svg);
            r.style.transition='all 1.2s cubic-bezier(.22,.8,.2,1) '+(i*.04)+'s';requestAnimationFrame(()=>{r.setAttribute('y',pt+ih-bh);r.setAttribute('height',bh)});
            if(data.length<=7||i%Math.ceil(data.length/(W<500?6:12))===0)S('text',{x:bx+bw*.28,y:H-6,'text-anchor':'middle',fill:'#8b93a8','font-size':12,'font-family':'Hubot Sans'},svg).textContent=labels[i]})}
      });
    },
    donut(el,{items,size=180,center}){
      el.innerHTML='';const r=size/2-14,c=2*Math.PI*r,tot=items.reduce((a,b)=>a+b.v,0);let off=0;
      const svg=S('svg',{width:size,height:size,viewBox:`0 0 ${size} ${size}`,role:'img'},el);
      S('circle',{cx:size/2,cy:size/2,r,fill:'none',stroke:'rgba(244,244,242,.06)','stroke-width':10},svg);
      items.forEach((it,i)=>{const len=c*it.v/tot,s=S('circle',{cx:size/2,cy:size/2,r,fill:'none',stroke:it.color||PAL[i],'stroke-width':10,'stroke-dasharray':`0 ${c}`,'stroke-dashoffset':-off,transform:`rotate(-90 ${size/2} ${size/2})`},svg);
        s.style.transition='stroke-dasharray 1.4s cubic-bezier(.22,.8,.2,1) '+i*.1+'s';requestAnimationFrame(()=>s.setAttribute('stroke-dasharray',`${Math.max(0,len-2)} ${c}`));off+=len});
      if(center){const t=S('text',{x:size/2,y:size/2+2,'text-anchor':'middle',fill:'#f3f3f1','font-size':26,'font-family':'Bodoni Moda'},svg);t.textContent=center.v;
        S('text',{x:size/2,y:size/2+22,'text-anchor':'middle',fill:'#8b93a8','font-size':9,'font-family':'Hubot Sans','letter-spacing':'2'},svg).textContent=center.l.toUpperCase()}
    },
    spark(el,data,{color='#15e6ff',w=96,hgt=28}={}){
      const min=Math.min(...data),max=Math.max(...data),x=i=>i/(data.length-1)*w,y=v=>hgt-2-(v-min)/(max-min||1)*(hgt-4);
      el.innerHTML=`<svg width="${w}" height="${hgt}" viewBox="0 0 ${w} ${hgt}"><path d="${data.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join(' ')}" fill="none" stroke="${color}" stroke-width="1.4"/></svg>`;
    }
  };
  const st=document.createElement('style');st.textContent=`.ctip{position:absolute;pointer-events:none;opacity:0;transition:opacity .2s;background:rgba(12,14,24,.96);border:1px solid rgba(255,255,255,.28);border-radius:10px;padding:9px 12px;font:400 11px/1.6 "Hubot Sans",monospace;color:#cdcdc9;min-width:120px;z-index:5}.ctip b{display:block;color:#9df5ff;font-weight:400;margin-bottom:2px}.ctip span{display:block}.ctip i{display:inline-block;width:8px;height:2px;margin-right:6px;vertical-align:middle}.ctip em{font-style:normal;color:#f3f3f1;float:right;margin-left:14px}`;document.head.append(st);
})();
