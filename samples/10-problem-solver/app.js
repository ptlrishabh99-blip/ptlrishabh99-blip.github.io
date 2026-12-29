(function(){
  const SK=['Design','Build','Copy','Data','Review'],COL={Design:'#15e6ff',Build:'#8d97b5',Copy:'#9a7bff',Data:'#4df0a8',Review:'#ffb02e'},DAYS=5;
  const DEF={workers:[
    {n:'Ines',cap:4,rate:70,sk:['Design','Review']},{n:'Mateo',cap:5,rate:95,sk:['Build','Data']},{n:'Zara',cap:4,rate:60,sk:['Copy','Design']},
    {n:'Oskar',cap:6,rate:110,sk:['Build','Data','Review']},{n:'Lena',cap:5,rate:55,sk:['Copy','Review','Data']}],
   tasks:[['Brand refresh moodboards','Design',6,2],['Landing page build','Build',12,4],['Launch email series','Copy',5,2],['Customer dataset clean-up','Data',7,3],['Checkout flow QA','Review',4,3],['Product page copy','Copy',6,3],
    ['Pricing page design','Design',8,3],['Analytics dashboard','Build',14,5],['Contract template review','Review',3,1],['Onboarding emails','Copy',4,4],['Reporting data model','Data',9,4],['Social template pack','Design',7,5],['Accessibility review','Review',5,5],['Integrations build','Build',10,5]].map((t,i)=>({id:i,n:t[0],sk:t[1],h:t[2],d:t[3]}))};
  let S=store.get('solver',null)||JSON.parse(JSON.stringify(DEF));let nextId=100,res=null;
  const save=()=>store.set('solver',S);
  function weights(){return{S:+$('#wS').value,C:+$('#wC').value,B:+$('#wB').value}}
  // ---- model ----
  function evaluate(assign,W,workers,tasks){ // assign: array worker idx per task; returns objective + detail
    const lists=workers.map(()=>[]);tasks.forEach((t,i)=>lists[assign[i]].push(i));
    let late=0,lateN=0,cost=0,mk=0;const loads=[],sched=[];
    lists.forEach((l,w)=>{l.sort((a,b)=>tasks[a].d-tasks[b].d||tasks[b].h-tasks[a].h);let t=0;const cap=workers[w].cap;
      l.forEach(i=>{const s=t;t+=tasks[i].h;const fd=Math.ceil(t/cap);const ld=Math.max(0,fd-tasks[i].d);if(ld>0){late+=ld;lateN++}cost+=tasks[i].h*workers[w].rate;sched.push({task:i,w,start:s,end:t,late:ld>0,fd})});
      loads.push(t/cap);mk=Math.max(mk,Math.ceil(t/cap))});
    const mean=loads.reduce((a,b)=>a+b,0)/loads.length,sd=Math.sqrt(loads.reduce((a,b)=>a+(b-mean)**2,0)/loads.length);
    const obj=W.S*(late*30+lateN*20+mk*4)+W.C*cost/120+W.B*sd*10;
    return{obj,late,lateN,cost,mk,sd,loads,sched,lists}}
  const elig=(t,workers)=>workers.map((w,i)=>w.sk.includes(t.sk)?i:-1).filter(i=>i>=0);
  function baseline(workers,tasks){const rr={};return tasks.map(t=>{const e=elig(t,workers);if(!e.length)return -1;rr[t.sk]=(rr[t.sk]||0);return e[rr[t.sk]++%e.length]})} // naive: rotate through eligible people, ignoring deadlines/cost
  function solve(workers,tasks,W,iters=6000,seed=26){
    const R=rng(seed),base=baseline(workers,tasks);if(base.includes(-1))return{error:tasks[base.indexOf(-1)]};
    let cur=base.slice();let best=cur.slice(),ce=evaluate(cur,W,workers,tasks),be=ce;const b0=ce,hist=[ce.obj];
    // greedy start
    const order=tasks.map((t,i)=>i).sort((a,b)=>tasks[a].d-tasks[b].d);const g=Array(tasks.length).fill(0);
    const load=workers.map(()=>0);order.forEach(i=>{let bw=-1,bv=Infinity;elig(tasks[i],workers).forEach(w=>{const v=(load[w]+tasks[i].h)/workers[w].cap+W.C*.02*workers[w].rate/50;if(v<bv){bv=v;bw=w}});g[i]=bw;load[bw]+=tasks[i].h});
    const ge=evaluate(g,W,workers,tasks);if(ge.obj<ce.obj){cur=g;ce=ge}if(ce.obj<be.obj){best=cur.slice();be=ce}
    let T=Math.max(5,ce.obj*.12);
    for(let k=0;k<iters;k++){const i=Math.floor(R()*tasks.length),e=elig(tasks[i],workers);if(e.length<2)continue;const nw=e[Math.floor(R()*e.length)];if(nw===cur[i])continue;
      const cand=cur.slice();cand[i]=nw;if(R()<.3){const j=Math.floor(R()*tasks.length),ej=elig(tasks[j],workers);cand[j]=ej[Math.floor(R()*ej.length)]}
      const ev=evaluate(cand,W,workers,tasks),d=ev.obj-ce.obj;
      if(d<0||R()<Math.exp(-d/T)){cur=cand;ce=ev;if(ce.obj<be.obj){best=cand.slice();be=ce}}
      T*=.9992;if(k%150===0)hist.push(be.obj)}
    hist.push(be.obj);
    return{base:b0,best:be,assign:best,baseAssign:base,hist,iters}}
  // ---- UI: inputs ----
  function team(){const t=$('#wt');t.innerHTML='';t.append(h('thead',{},h('tr',{},['Person','h/day','$/h','Skills'].map(x=>h('th',{},x)))));
    t.append(h('tbody',{},S.workers.map(w=>h('tr',{},h('td',{},w.n),h('td',{},h('input',{type:'number',min:1,max:12,value:w.cap,'aria-label':w.n+' hours per day',oninput:e=>{w.cap=Math.max(1,+e.target.value||1);save()}})),h('td',{},h('input',{type:'number',min:10,max:400,value:w.rate,'aria-label':w.n+' rate',oninput:e=>{w.rate=Math.max(1,+e.target.value||1);save()}})),
      h('td',{},h('div',{class:'sk'},SK.map(s=>h('button',{class:w.sk.includes(s)?'on':'','aria-pressed':w.sk.includes(s),onclick:e=>{w.sk=w.sk.includes(s)?w.sk.filter(x=>x!==s):[...w.sk,s];save();e.target.classList.toggle('on')}},s))))))))}
  function tasks(){const t=$('#tt');t.innerHTML='';t.append(h('thead',{},h('tr',{},['Task','Skill','Hours','Due day',''].map(x=>h('th',{},x)))));
    t.append(h('tbody',{},S.tasks.map(k=>h('tr',{},h('td',{},h('input',{value:k.n,style:{minWidth:'170px'},'aria-label':'Task name',oninput:e=>{k.n=e.target.value;save()}})),
      h('td',{},h('select',{'aria-label':'Skill for '+k.n,onchange:e=>{k.sk=e.target.value;save()}},SK.map(s=>h('option',{selected:k.sk===s},s)))),
      h('td',{},h('input',{type:'number',min:1,max:40,value:k.h,'aria-label':'Hours',oninput:e=>{k.h=Math.max(1,+e.target.value||1);save()}})),
      h('td',{},h('input',{type:'number',min:1,max:DAYS,value:k.d,'aria-label':'Due day',oninput:e=>{k.d=Math.min(DAYS,Math.max(1,+e.target.value||1));save()}})),
      h('td',{},h('button',{class:'xbtn','aria-label':'Remove '+k.n,onclick:()=>{S.tasks=S.tasks.filter(x=>x!==k);save();tasks()}},'✕'))))))}
  $('#addt').onclick=()=>{S.tasks.push({id:nextId++,n:'New task',sk:'Design',h:4,d:3});save();tasks()};
  $('#skl').innerHTML=SK.map(s=>`<span><i style="background:${COL[s]}"></i>${s}</span>`).join('');
  // ---- UI: results ----
  function show(){
    const W=weights(),r=solve(S.workers,S.tasks,W);
    if(r.error){$('#sums').innerHTML='';$('#gantt').innerHTML='';$('#why').innerHTML=`<li>No one on the team has the <b>${r.error.sk}</b> skill needed for “${esc(r.error.n)}”. Give someone that skill and solve again.</li>`;return}
    res=r;const b=r.base,o=r.best;
    const K=[['Late tasks',o.lateN,'baseline '+b.lateN],['Days of lateness',o.late,'baseline '+b.late],['Total cost',fmt.money(o.cost),'baseline '+fmt.money(b.cost)],['Finishes on day',o.mk,'baseline day '+b.mk]];
    $('#sums').innerHTML='';K.forEach(([l,v,d])=>$('#sums').append(h('div',{class:'card kpi'},h('span',{class:'eyebrow'},l),h('div',{class:'v'},v),h('div',{class:'d'},d))));
    // gantt
    const g=$('#gantt');g.innerHTML='';const maxH=Math.max(...S.workers.map(w=>w.cap))*DAYS;
    S.workers.forEach((w,wi)=>{const lane=h('div',{class:'lane'});
      for(let d=1;d<=DAYS;d++){const x=(d-1)*w.cap/maxH*100;lane.append(h('div',{class:'dl2',style:{left:x+'%'}},h('span',{},'D'+d)))}
      o.sched.filter(s=>s.w===wi).forEach(s=>{const t=S.tasks[s.task];lane.append(h('div',{class:'blk'+(s.late?' late':''),title:`${t.n} · ${t.h}h · due day ${t.d} · finishes day ${s.fd}`,style:{left:s.start/maxH*100+'%',width:t.h/maxH*100+'%',background:COL[t.sk]}},t.n))});
      g.append(h('div',{class:'grow'},h('div',{class:'nm'},w.n,h('small',{},w.cap+'h/day · '+(o.loads[wi]*w.cap).toFixed(0)+'h planned')),lane))});
    Charts.line($('#conv'),{labels:r.hist.map((_,i)=>String(Math.round(i*150))),series:[{name:'Best score so far',data:r.hist,color:'#15e6ff'}],fmtY:v=>fmt.compact(v),height:220});
    $('#iters').textContent=r.iters.toLocaleString()+' candidate plans tried';
    // explanation
    const moved=S.tasks.filter((t,i)=>r.assign[i]!==r.baseAssign[i]).length,lateNames=o.sched.filter(s=>s.late).map(s=>S.tasks[s.task].n);
    const mx=o.loads.indexOf(Math.max(...o.loads)),mn=o.loads.indexOf(Math.min(...o.loads));
    const wy=[`The solver reassigned <b>${moved} of ${S.tasks.length}</b> tasks versus the baseline, which simply rotates work among people who have the right skill.`,
      b.cost!==o.cost?`Total cost is <b>${fmt.money(o.cost)}</b>, ${o.cost<b.cost?fmt.money(b.cost-o.cost)+' lower':fmt.money(o.cost-b.cost)+' higher'} than baseline, a trade made because your speed weight is ${W.S>W.C?'higher':'lower'} than your cost weight.`:`Total cost is unchanged at <b>${fmt.money(o.cost)}</b>.`,
      lateNames.length?`<b>${lateNames.length}</b> task${lateNames.length>1?'s':''} still finish late (${lateNames.slice(0,3).map(esc).join(', ')}${lateNames.length>3?'…':''}). With this team and these deadlines, no better plan was found; see the capacity test below.`:`<b>Every task meets its deadline</b> in this plan${b.lateN?', where the baseline missed '+b.lateN+'':''}.`,
      `Workload runs from <b>${S.workers[mn].n}</b> at ${(o.loads[mn]).toFixed(1)} days to <b>${S.workers[mx].n}</b> at ${(o.loads[mx]).toFixed(1)} days of capacity.`];
    $('#why').innerHTML=wy.map(x=>`<li>${x}</li>`).join('');$('#wi').innerHTML='';
  }
  function whatif(){const W=weights(),base=solve(S.workers,S.tasks,W,2500);if(base.error)return;
    const out=S.workers.map((w,i)=>{const ws=S.workers.map((x,j)=>j===i?{...x,cap:x.cap+1}:x),r=solve(ws,S.tasks,W,2500);return{n:w.n,obj:r.best.obj,late:r.best.lateN,days:r.best.late,cost:r.best.cost,mk:r.best.mk}}).sort((a,b)=>a.obj-b.obj);
    const bo=base.best,top=out[0],el=$('#wi');el.className='wi';el.innerHTML='';
    el.append(h('b',{style:{gridColumn:'1/-1',fontFamily:'var(--sans)',fontWeight:500,color:'var(--ivory)'}},'Capacity test: one extra hour per day for one person'));
    out.forEach(o=>el.append(h('span',{},o.n),h('b',{},o.days+' late-days · day '+o.mk+' · '+fmt.money(o.cost))));
    el.append(h('span',{style:{gridColumn:'1/-1',color:'var(--ivory-2)',marginTop:'6px'}},bo.late===0?`Nothing is late in the current plan, so extra capacity only buys slack: the best single hour is for ${top.n}, finishing by day ${top.mk} at ${fmt.money(top.cost)} (now day ${bo.mk}, ${fmt.money(bo.cost)}). Tighten a deadline to test a harder case.`:top.days<bo.late?`Best single change: add an hour a day for ${top.n}, which cuts lateness from ${bo.late} to ${top.days} day${top.days===1?'':'s'}.`:'No single extra hour changes the outcome; the bottleneck is a skill, not capacity.'))}
  $('#solve').onclick=()=>{$('#solve').textContent='Solving…';setTimeout(()=>{show();$('#solve').textContent='Solve';toast('Plan found')},40)};
  $('#whatif').onclick=whatif;['wS','wC','wB'].forEach(i=>$('#'+i).oninput=()=>{clearTimeout(window._t);window._t=setTimeout(show,150)});
  team();tasks();show();
})();
