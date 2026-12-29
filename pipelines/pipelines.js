(function(){
  const PL={
   sales:{name:'Sales pipeline',tab:'Sales',desc:'From first enquiry to signed work. Watch where deals pile up when the discovery calls are the scarce resource.',prefix:'D',
    stages:[['Enquiry','Inbound enquiries are logged and scored.','Sales development','Auto-reply sent; lead scored from form answers.',1,6,10,.08],['Qualified','Fit, budget and timing are confirmed.','Sales development','Calendar link sent automatically.',2,4,8,.18],['Discovery call','A 40-minute conversation about the real problem.','Account executive','Notes template and recording summary.',2,2,6,.15],['Proposal','A written proposal with scope and price.','Account executive','Proposal drafted from the call notes for review.',3,2,6,.1],['Negotiation','Terms and scope are agreed.','Account executive','Reminders if the client goes quiet for three days.',3,3,5,.2],['Won','Contract signed; handed to delivery.','Sales operations','Client record and onboarding triggered.',0,99,99,0]]},
   hiring:{name:'Hiring pipeline',tab:'Hiring',desc:'From application to accepted offer. The interview stage is the scarce resource here; try giving it more capacity.',prefix:'C',
    stages:[['Applied','Applications arrive and are acknowledged.','Recruiter','Acknowledgement and role questions sent.',1,8,12,.05],['Screen','A short call to check fit and expectations.','Recruiter','Scheduling link and call notes template.',2,4,8,.25],['Interview','A structured conversation with the team.','Hiring manager','Panel scheduling and a shared scorecard.',3,2,5,.3],['Assessment','A paid, time-boxed work sample.','Hiring manager','Brief sent; submission deadline tracked.',4,2,5,.2],['Offer','A written offer is prepared and discussed.','Hiring manager and recruiter','Offer drafted from the approved template.',2,3,4,.15],['Hired','Offer accepted; onboarding begins.','People operations','Onboarding checklist created.',0,99,99,0]]},
   content:{name:'Content production',tab:'Content',desc:'From idea to published piece. Editing review is a classic choke point, so test what happens when you widen it.',prefix:'P',
    stages:[['Idea','Topics are collected and ranked.','Editor','Ideas captured from a shared form.',1,6,12,.15],['Brief','Audience, angle and outline agreed.','Editor','Brief template pre-filled from the idea.',2,4,8,.05],['Draft','The first full version is written.','Writer','Draft deadline and nudge.',4,3,6,.05],['Review','Editorial review and fact check.','Editor','Checklist and comments tracked.',3,1,4,.1],['Design','Graphics and layout.','Designer','Asset request created from the draft.',3,2,5,.0],['Published','Scheduled and live.','Marketing','Publishing and social posts queued.',0,99,99,0]]},
   delivery:{name:'Project delivery',tab:'Delivery',desc:'From kickoff to client sign-off. Client review time is mostly outside your control, which is the point of modelling it.',prefix:'J',
    stages:[['Kickoff','Goals, scope and roles are agreed.','Project lead','Workspace and tasks created from a template.',2,3,6,.0],['Discovery','Research and requirements.','Project lead','Questionnaire and meeting notes.',4,3,5,.03],['Build','The main work.','Delivery team','Progress updates drafted weekly.',7,3,5,.04],['QA','Quality checks against the brief.','Reviewer','Checklist run and issues logged.',3,2,4,.05],['Client review','The client reviews and gives feedback.','Client','Reminders and a feedback form.',5,4,6,.06],['Delivered','Signed off and handed over.','Project lead','Final files and a closing summary sent.',0,99,99,0]]},
   invoice:{name:'Invoice to payment',tab:'Invoice → Payment',desc:'From work done to cash received. Approval is quick, but waiting for the customer is slow; see how chasing changes the tail.',prefix:'I',
    stages:[['Drafted','Invoice is prepared from the completed work.','Finance','Generated from the project record.',1,6,12,.0],['Approved','A second person checks the invoice.','Finance lead','Approval request with a one-click response.',1,4,8,.03],['Sent','Delivered to the customer.','Finance','Sent with a payment link.',1,6,10,.0],['Awaiting payment','The customer pays within their terms.','Customer','Due date tracked; receipt on payment.',6,10,20,.04],['Reminder','A polite chase after the due date.','Finance','Reminder sequence at day 1, 7 and 14.',3,3,6,.1],['Paid','Payment received and reconciled.','Finance','Matched to the invoice in the ledger.',0,99,99,0]]}};
  const KEYS=Object.keys(PL);let key=location.hash.slice(1);if(!PL[key])key='sales';
  let sim,sel=0,timer=null,speed=3;
  const tabs=$('#tabs');KEYS.forEach((k,i)=>tabs.append(h('button',{class:'tab'+(k===key?' on':''),role:'tab','data-k':k,onclick:()=>{key=k;location.hash=k;pause();init()}},(i+1)+' · '+PL[k].tab)));
  function init(){
    const p=PL[key];$$('#tabs .tab').forEach(t=>t.classList.toggle('on',t.dataset.k===key));
    $('#pname').textContent=p.name;$('#pdesc').textContent=p.desc;
    sim={R:rng(key.length*97+13),tick:0,items:[],done:0,out:0,seq:1,cycle:[],S:p.stages.map(s=>({name:s[0],what:s[1],owner:s[2],auto:s[3],dur:s[4],cap:s[5],wip:s[6],drop:s[7],waitSum:0,waitN:0,passed:0}))};
    sel=Math.min(sel,p.stages.length-1);
    for(let i=0;i<16;i++){const st=[0,0,1,1,2,2,3,0][i%8];spawn(Math.min(st,sim.S.length-2));sim.items[sim.items.length-1].inStage=Math.floor(sim.R()*2)}
    build();draw();
    $('#board').closest('.board-wrap').scrollLeft=0;
  }
  function spawn(stage=0){const it={id:sim.seq++,stage,age:0,inStage:0,need:need(stage),state:'live'};sim.items.push(it)}
  const need=s=>{const d=sim.S[s].dur;return d?Math.max(1,Math.round(d*(.6+sim.R()*.8))):0};
  function stepSim(){
    const S=sim.S,p=PL[key];sim.tick++;
    // arrivals
    {const q=()=>sim.items.filter(i=>i.stage===0&&i.state==='live').length;if(sim.R()<.9&&q()<S[0].wip+2)spawn(0);if(sim.R()<.35&&q()<S[0].wip+2)spawn(0)}
    sim.items.forEach(i=>{if(i.state!=='live')return;i.age++;i.inStage++;if(i.stage<S.length-1){S[i.stage].waitSum+=(i.inStage>i.need?1:0);}});
    // advance from last-but-one backwards so space frees up
    for(let s=S.length-2;s>=0;s--){
      const ready=sim.items.filter(i=>i.state==='live'&&i.stage===s&&i.inStage>=i.need).sort((a,b)=>b.inStage-a.inStage);
      let moved=0;
      for(const it of ready){if(moved>=S[s].cap)break;
        const nxt=S[s+1],inNext=sim.items.filter(x=>x.state==='live'&&x.stage===s+1).length;
        if(s+1<S.length-1&&inNext>=nxt.wip)continue; // blocked
        moved++;S[s].passed++;
        if(sim.R()<S[s].drop){it.state='out';sim.out++;continue}
        it.stage=s+1;it.inStage=0;it.need=need(s+1);
        if(s+1===S.length-1){it.state='done';sim.done++;sim.cycle.push(it.age)}}
    }
    // cap finished list
    sim.items=sim.items.filter(i=>i.state==='live'||i.fadeUntil===undefined||i.fadeUntil>sim.tick);
    sim.items.forEach(i=>{if(i.state!=='live'&&i.fadeUntil===undefined)i.fadeUntil=sim.tick+2});
    draw();
  }
  const COLH=0;
  function build(){
    const b=$('#board');b.innerHTML='';const S=sim.S;
    const cols=h('div',{class:'bcols',style:{gridTemplateColumns:`repeat(${S.length},1fr)`}});
    S.forEach((s,i)=>cols.append(h('div',{class:'bcol','data-i':i,tabindex:0,role:'button','aria-label':'Stage '+s.name,onclick:()=>{sel=i;draw()},onkeydown:e=>{if(e.key==='Enter')sel=i,draw()}},h('div',{class:'n'},String(i+1).padStart(2,'0')),h('div',{class:'t'},s.name),h('div',{class:'c'},h('span',{class:'cnt'},'0'),h('span',{class:'lim'},i<S.length-1?'limit '+s.wip:'complete')))));
    b.append(cols,h('div',{class:'chips',id:'chips'}));
    b.style.minHeight='400px';
  }
  const CHW=0.84;
  function draw(){
    const S=sim.S,board=$('#board'),cols=$$('.bcol',board),bw=board.clientWidth,cw=cols[0].offsetWidth,gap=10,top=cols[0].querySelector('.c').offsetTop+cols[0].querySelector('.c').offsetHeight+10+cols[0].offsetTop;
    const prefix=PL[key].prefix;
    // slots
    const counts=S.map(()=>0),chips=$('#chips');let maxSlots=0;
    const live=sim.items.filter(i=>i.state==='live').sort((a,b)=>b.inStage-a.inStage||a.id-b.id);
    live.forEach(it=>{it._slot=counts[it.stage]++});
    sim.items.filter(i=>i.state!=='live').forEach(it=>{it._slot=counts[it.stage]++});
    S.forEach((s,i)=>{const n=live.filter(x=>x.stage===i).length;cols[i].querySelector('.cnt').textContent=n+(i===S.length-1?' · '+sim.done+' total':'');
      const jam=i<S.length-1&&n>=s.wip&&sim.tick>2;cols[i].classList.toggle('jam',jam);cols[i].classList.toggle('sel',i===sel);maxSlots=Math.max(maxSlots,counts[i])});
    const present=new Set();
    sim.items.forEach(it=>{present.add(it.id);let el=chips.querySelector(`[data-id="${it.id}"]`);
      if(!el){el=h('div',{class:'ch new','data-id':it.id},prefix+String(it.id).padStart(3,'0'));chips.append(el);el.getBoundingClientRect()}
      const x=it.stage*(cw+gap)+cw*(1-CHW)/2,y=top+it._slot*26;
      el.style.width=cw*CHW+'px';el.style.transform=`translate(${x}px,${y}px)`;
      el.className='ch'+(it.state==='done'?' done':it.state==='out'?' out':(it.inStage>=it.need&&it.stage<S.length-1?' ready':''));
      el.style.opacity=it.state==='out'?0:1;
      el.title=prefix+String(it.id).padStart(3,'0')+' · '+it.age+' days in pipeline'});
    [...chips.children].forEach(c=>{if(!present.has(+c.dataset.id))c.remove()});
    board.style.minHeight=Math.max(360,top+maxSlots*26+30)+'px';
    sums();stageDetail();
  }
  function sums(){
    const S=sim.S,avg=sim.cycle.length?sim.cycle.reduce((a,b)=>a+b,0)/sim.cycle.length:0;
    const wait=S.slice(0,-1).map((s,i)=>({n:s.name,w:s.passed?s.waitSum/Math.max(1,s.passed):s.waitSum}));const bn=wait.sort((a,b)=>b.w-a.w)[0];
    const inflight=sim.items.filter(i=>i.state==='live'&&i.stage<S.length-1).length;
    const el=$('#sums');el.innerHTML='';
    [['Completed',sim.done,'reached the final stage'],['In flight',inflight,'across all stages'],['Average cycle',avg?avg.toFixed(1)+' d':'—','start to finish, completed items'],['Likely bottleneck',sim.tick>6&&bn.w>0?bn.n:'—','where finished work waits most']].forEach(([l,v,d])=>el.append(h('div',{class:'card kpi'},h('span',{class:'eyebrow'},l),h('div',{class:'v',style:{fontSize:typeof v==='string'&&v.length>8?'1.5rem':''}},v),h('div',{class:'d'},d))));
    el.append(h('div',{class:'card kpi',style:{gridColumn:'1/-1'}},h('span',{class:'eyebrow'},'Exited the pipeline'),h('div',{class:'v'},sim.out),h('div',{class:'d'},'dropped along the way (disqualified, declined, disputed…)  ·  day '+sim.tick)));
  }
  function stageDetail(){
    const s=sim.S[sel],last=sel===sim.S.length-1,el=$('#stage');
    if(el.dataset.k===key+sel&&el.querySelector('.ctl')){return}
    el.dataset.k=key+sel;el.className='card rv in stg';el.innerHTML='';
    el.append(h('span',{class:'eyebrow'},'Stage '+String(sel+1).padStart(2,'0')+' of '+sim.S.length),h('h3',{},s.name),h('p',{class:'muted',style:{fontSize:'14px'}},s.what),
      h('dl',{},h('dt',{},'Owner'),h('dd',{},s.owner),h('dt',{},'Automation'),h('dd',{},s.auto),h('dt',{},last?'':'Typical time'),h('dd',{},last?'':(s.dur?'about '+s.dur+' day'+(s.dur>1?'s':''):'—'))));
    if(!last)el.append(h('div',{class:'ctl'},ctl('Moves per day',1,12,s.cap,v=>s.cap=v),ctl('Work-in-progress limit',1,20,s.wip,v=>s.wip=v),ctl('Drop-off rate %',0,40,Math.round(s.drop*100),v=>s.drop=v/100)),h('p',{class:'note',style:{marginTop:'14px'}},'Lower the capacity of a busy stage, press Play, and watch the stage before it back up.'));
  }
  function ctl(l,min,max,val,set){const b=h('b',{},val);return h('div',{},h('span',{},l),h('input',{type:'range',min,max,value:val,'aria-label':l,oninput:e=>{set(+e.target.value);b.textContent=e.target.value}}),b)}
  function play(){if(timer)return pause();$('#play').textContent='❚❚ Pause';const loop=()=>{stepSim();timer=setTimeout(loop,1500-speed*260)};loop()}
  function pause(){clearTimeout(timer);timer=null;$('#play').textContent='▶ Play'}
  $('#play').onclick=play;$('#step').onclick=()=>{pause();stepSim()};$('#add').onclick=()=>{for(let i=0;i<5;i++)spawn(0);draw();toast('Five items entered the first stage')};
  $('#reset').onclick=()=>{pause();init();toast('Pipeline reset')};$('#spd').oninput=e=>speed=+e.target.value;
  addEventListener('resize',()=>sim&&draw());
  addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(PL[k]&&k!==key){key=k;pause();init()}});
  init();
  // gentle warm-up so the first view is alive
  for(let i=0;i<4;i++)stepSim();
})();
