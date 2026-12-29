(function(){
  const US='Meridian (you)';
  const C=[
   {n:US,us:1,price:2490,range:85,weight:19.8,rating:4.3,warranty:3,service:62,color:'#9df5ff'},
   {n:'Halden Cycles',price:3190,range:110,weight:21.5,rating:4.5,warranty:5,service:78,color:'#8d97b5'},
   {n:'Orla Mobility',price:1890,range:70,weight:23.4,rating:3.9,warranty:2,service:55,color:'#4df0a8'},
   {n:'Veyra',price:4290,range:120,weight:17.9,rating:4.6,warranty:5,service:84,color:'#ff5c7a'},
   {n:'Tarn & Co',price:2790,range:90,weight:20.6,rating:4.1,warranty:3,service:70,color:'#9a7bff'},
   {n:'Sable Electric',price:1590,range:60,weight:24.8,rating:3.6,warranty:2,service:48,color:'#b0b7c8'},
   {n:'Northline',price:3590,range:95,weight:19.2,rating:4.4,warranty:4,service:72,color:'#ffb02e'}];
  const M={price:{l:'Price ($)',f:v=>'$'+fmt.num(v),low:1},range:{l:'Range (km)',f:v=>v+' km'},weight:{l:'Weight (kg)',f:v=>v+' kg',low:1},rating:{l:'Owner rating',f:v=>v.toFixed(1)+' / 5'},warranty:{l:'Warranty (yrs)',f:v=>v+' yrs'},service:{l:'Service reach',f:v=>v+' / 100'}};
  const R=rng(7),months=['Nov','Dec','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct'];
  C.forEach((c,i)=>{let v=[12,18,10,16,14,8,13][i];c.sov=months.map((m,k)=>(v=Math.max(3,v+(R()-.46)*2.4+(i===3?.25:0)+(i===0?.1:0)),+v.toFixed(1)))});
  let on=new Set(C.map(c=>c.n)),ax='price',ay='rating',hot=null;
  Object.entries(M).forEach(([k,m])=>{$('#ax').append(h('option',{value:k},m.l));$('#ay').append(h('option',{value:k},m.l))});$('#ax').value=ax;$('#ay').value=ay;
  $('#ax').onchange=e=>{ax=e.target.value;map()};$('#ay').onchange=e=>{ay=e.target.value;map()};
  function map(){
    const el=$('#map');el.innerHTML='';const W=el.clientWidth,H=el.clientHeight,p={l:46,r:90,t:20,b:40};
    const rngOf=k=>{const v=C.map(c=>c[k]),lo=Math.min(...v),hi=Math.max(...v),pad=(hi-lo)*.14||1;return[lo-pad,hi+pad]};
    const xr=rngOf(ax),yr=rngOf(ay);
    const X=v=>p.l+(v-xr[0])/(xr[1]-xr[0])*(W-p.l-p.r),Y=v=>H-p.b-(v-yr[0])/(yr[1]-yr[0])*(H-p.t-p.b);
    const grid=document.createElementNS('http://www.w3.org/2000/svg','svg');grid.setAttribute('width',W);grid.setAttribute('height',H);
    grid.innerHTML=`<line x1="${p.l}" y1="${H-p.b}" x2="${W-p.r+60}" y2="${H-p.b}" stroke="rgba(255,255,255,.28)"/><line x1="${p.l}" y1="${p.t}" x2="${p.l}" y2="${H-p.b}" stroke="rgba(255,255,255,.28)"/>`+[1,2,3].map(i=>`<line x1="${p.l}" x2="${W-p.r+60}" y1="${p.t+(H-p.t-p.b)*i/4}" y2="${p.t+(H-p.t-p.b)*i/4}" stroke="rgba(255,255,255,.07)" stroke-dasharray="2 6"/><line y1="${p.t}" y2="${H-p.b}" x1="${p.l+(W-p.l-p.r)*i/4}" x2="${p.l+(W-p.l-p.r)*i/4}" stroke="rgba(255,255,255,.07)" stroke-dasharray="2 6"/>`).join('');
    el.append(grid);
    el.append(h('span',{class:'axl',style:{left:p.l+'px',bottom:'8px'}},M[ax].l+(M[ax].low?'  · lower is better':'')),h('span',{class:'axl',style:{left:'0',top:'0'}},M[ay].l+(M[ay].low?' · lower is better':'')));
    C.filter(c=>on.has(c.n)).forEach(c=>{const x=X(c[ax]),flip=x>W-120;
      const d=h('div',{class:'dotl'+(c.us?' us':'')+(flip?' flip':'')+(hot===c.n?' hot':''),style:{left:x+'px',top:Y(c[ay])+'px'},title:c.n+' — '+M[ax].f(c[ax])+', '+M[ay].f(c[ay]),onmouseenter:()=>{hot=c.n;sov()},onmouseleave:()=>{hot=null;sov()}},h('i',{style:{borderColor:c.color}}),h('span',{},c.n));
      el.append(d)});
    $('#mapnote').textContent='Top right is strongest on both axes'+(M[ax].low||M[ay].low?' (except where marked “lower is better”).':'.');
  }
  function sov(){const sel=C.filter(c=>on.has(c.n));
    Charts.line($('#sov'),{labels:months,series:sel.map(c=>({name:c.n,data:c.sov,color:c.color})),fmtY:v=>v.toFixed(0)+'%',area:false,height:260});
    $('#sovl').innerHTML=sel.map(c=>`<span><i style="background:${c.color}"></i>${c.n}</span>`).join('')}
  function pick(){const p=$('#pick');p.innerHTML='';C.forEach(c=>p.append(h('button',{class:'chip'+(on.has(c.n)?' on':''),onclick:()=>{if(on.has(c.n)){if(on.size<=2)return toast('Keep at least two');on.delete(c.n)}else on.add(c.n);render()}},h('i',{class:'dot',style:{background:c.color}}),c.n)))}
  function table(){const t=$('#cmp'),sel=C.filter(c=>on.has(c.n));t.innerHTML='';
    t.append(h('thead',{},h('tr',{},h('th',{},'Metric'),sel.map(c=>h('th',{style:c.us?{color:'var(--gold-1)'}:{}},c.n)))));
    t.append(h('tbody',{},Object.entries(M).map(([k,m])=>{const vals=sel.map(c=>c[k]),best=m.low?Math.min(...vals):Math.max(...vals),mx=Math.max(...vals);
      return h('tr',{},h('td',{class:'muted'},m.l),sel.map(c=>h('td',{},h('div',{class:'cell'+(c[k]===best?' best':'')},h('span',{class:'tnum'},m.f(c[k])),h('span',{class:'b'},h('i',{style:{width:(m.low?(1-(c[k]-Math.min(...vals)*.7)/mx)*100:c[k]/mx*100)+'%'}}))))))}))); }
  const us=C[0],avg=k=>C.slice(1).reduce((s,c)=>s+c[k],0)/(C.length-1);
  function exec(){const cheaper=C.slice(1).filter(c=>c.price>us.price).length,lag=C.slice(1).filter(c=>c.service>us.service).length;
    $('#exec').innerHTML=`Meridian sits <b>${cheaper} of 6</b> rivals below on price, yet trails ${lag} of 6 on service reach and gives <b>${us.warranty} years</b> of warranty against a rival average of ${avg('warranty').toFixed(1)}. The opening is a clear promise that the ownership experience matches the price: the category's premium end is being won on service and weight, not on headline range.`}
  const SIG=[['Pricing','Veyra holds the top of the market at $4,290 while its owner rating is the highest in the set, so premium pricing is not being punished.'],['Product','Weight is the new contest: the two lightest bikes are also the two most expensive, and both lead their messaging with it.'],['Service','Halden Cycles and Veyra advertise nationwide servicing partners; Meridian is thinner on service reach than any rival priced above $2,700.'],['Voice',(()=>{const g=C.map(c=>({n:c.n,d:c.sov[11]-c.sov[0]})).sort((a,b)=>b.d-a.d);return g[0].n+' gained the most share of voice over the year ('+(g[0].d>=0?'+':'')+g[0].d.toFixed(1)+' points); '+g[g.length-1].n+' lost the most ('+g[g.length-1].d.toFixed(1)+' points).'})()]];
  const REC=[['Match the warranty at the top of the category.','Five years costs more, but the gap to Halden and Veyra is the clearest objection a premium buyer can raise.'],['Name a service promise.','Publish a service-reach map and a repair turnaround so buyers can compare it directly.'],['Lead with weight at $2,490.','At 19.8 kg, Meridian is lighter than every rival priced below $3,500; make that the headline.'],['Re-run this brief quarterly.','Track the same six rivals so changes in price, warranty and voice show up as trends, not surprises.']];
  $('#sig').innerHTML=SIG.map(s=>`<li><div><em>${s[0]}</em><span style="color:var(--ivory-2)">${s[1]}</span></div></li>`).join('');
  $('#rec').innerHTML=REC.map(r=>`<li><b>${r[0]}</b><span>${r[1]}</span></li>`).join('');
  $('#exp').onclick=()=>{download('meridian-competitor-brief-q4-2026.md',`# Competitor brief, Q4 2026 (concept sample, illustrative data)\n\n## Executive summary\n${$('#exec').textContent}\n\n## Signals\n${SIG.map(s=>`- **${s[0]}:** ${s[1]}`).join('\n')}\n\n## Comparison\n| Brand | ${Object.values(M).map(m=>m.l).join(' | ')} |\n|---|${Object.values(M).map(()=>'---').join('|')}|\n${C.filter(c=>on.has(c.n)).map(c=>`| ${c.n} | ${Object.keys(M).map(k=>M[k].f(c[k])).join(' | ')} |`).join('\n')}\n\n## Recommendations\n${REC.map((r,i)=>`${i+1}. **${r[0]}** ${r[1]}`).join('\n')}\n`,'text/markdown');toast('Brief exported')};
  function render(){pick();map();sov();table()}
  exec();render();addEventListener('resize',()=>map());
})();
