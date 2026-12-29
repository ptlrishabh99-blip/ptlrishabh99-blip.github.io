(function(){
  const P={
  onboarding:{name:'Client onboarding',nodes:[
   {id:'t',label:'Proposal accepted',type:'trig',c:0,r:1,owner:'Client signs off',tool:'Proposal tool',min:0,sop:['A proposal is marked as accepted by the client.','The trigger fires once and carries the client name, scope and start date.'],next:[['a1']]},
   {id:'a1',label:'Create client record',type:'auto',c:1,r:1,owner:'Automated',tool:'CRM',min:6,sop:['Create the client and primary contact.','Copy scope, fee and start date from the proposal.','Assign an account owner by round robin.'],next:[['a2']]},
   {id:'a2',label:'Send contract for signature',type:'auto',c:2,r:1,owner:'Automated',tool:'E-signature',min:10,sop:['Generate the contract from the approved template.','Send to the signatory with a three-day expiry.','Log the envelope link on the client record.'],next:[['d1']]},
   {id:'d1',label:'Signed within 3 days?',type:'dec',c:3,r:1,owner:'System check',tool:'E-signature',min:0,sop:['Check the envelope status once daily.','Yes: continue to workspace setup. No: send a reminder and pause.'],next:[['a4','Yes'],['a3','No']]},
   {id:'a3',label:'Send reminder, pause',type:'auto',c:4,r:2,owner:'Automated',tool:'Email',min:5,sop:['Send a polite reminder with the signing link.','Notify the account owner.','Pause the flow until the contract is signed.'],next:[['e2']]},
   {id:'e2',label:'Waiting on client',type:'end',c:5,r:2,owner:'',tool:'',min:0,sop:['The flow ends here. A signature restarts it.'],next:[]},
   {id:'a4',label:'Create project workspace',type:'auto',c:4,r:0,owner:'Automated',tool:'Project tool',min:15,sop:['Duplicate the workspace template for this client.','Create the first five tasks with due dates.','Invite the client and the team.'],next:[['a5']]},
   {id:'a5',label:'Send welcome pack',type:'auto',c:5,r:0,owner:'Automated',tool:'Email',min:8,sop:['Send the welcome email with the timetable and contacts.','Attach the onboarding questionnaire.'],next:[['m1']]},
   {id:'m1',label:'Kick-off call',type:'man',c:6,r:0,owner:'Account owner',tool:'Video call',min:45,sop:['Review goals, scope and timeline with the client.','Agree how and when you will communicate.','Record decisions in the workspace.'],next:[['m2']]},
   {id:'m2',label:'Collect brand assets',type:'man',c:7,r:0,owner:'Project lead',tool:'Shared drive',min:20,sop:['Check the questionnaire and request anything missing.','File logos, fonts and guidelines in the shared drive.'],next:[['e1']]},
   {id:'e1',label:'Client onboarded',type:'end',c:8,r:0,owner:'',tool:'',min:0,sop:['The project moves to delivery.'],next:[]}]},
  invoices:{name:'Invoice approval',nodes:[
   {id:'t',label:'Invoice received',type:'trig',c:0,r:1,owner:'Supplier',tool:'Shared inbox',min:0,sop:['An invoice arrives by email or upload.'],next:[['a1']]},
   {id:'a1',label:'Extract fields',type:'auto',c:1,r:1,owner:'Automated',tool:'Document reader',min:8,sop:['Read supplier, number, date, amount and purchase order.','Flag unreadable fields for a person.'],next:[['a2']]},
   {id:'a2',label:'Match to purchase order',type:'auto',c:2,r:1,owner:'Automated',tool:'Finance system',min:6,sop:['Look up the purchase order.','Compare amount and supplier.'],next:[['d1']]},
   {id:'d1',label:'Over $5,000?',type:'dec',c:3,r:1,owner:'Rule',tool:'Approval policy',min:0,sop:['Apply the approval policy threshold.','Yes: route to a manager. No: approve automatically.'],next:[['m1','Yes'],['a3','No']]},
   {id:'m1',label:'Manager approval',type:'man',c:4,r:0,owner:'Budget holder',tool:'Approval request',min:12,sop:['Review the invoice and purchase order side by side.','Approve, reject with a reason, or ask a question.'],next:[['a4']]},
   {id:'a3',label:'Auto-approve',type:'auto',c:4,r:2,owner:'Automated',tool:'Finance system',min:3,sop:['Mark as approved under the policy.','Record the rule that approved it.'],next:[['a4']]},
   {id:'a4',label:'Schedule payment',type:'auto',c:5,r:1,owner:'Automated',tool:'Payments',min:7,sop:['Schedule payment for the due date.','Attach the approval record.'],next:[['a5']]},
   {id:'a5',label:'Notify & log',type:'auto',c:6,r:1,owner:'Automated',tool:'Email, ledger',min:4,sop:['Tell the supplier payment is scheduled.','Write the entry to the ledger.'],next:[['e1']]},
   {id:'e1',label:'Paid & recorded',type:'end',c:7,r:1,owner:'',tool:'',min:0,sop:['The invoice is closed.'],next:[]}]}};
  const W=164,Hh=76,CP=194,RP=118,PAD=6;
  let cur='onboarding',sel=null,dec={},timer=null,mins=store.get('pmins',{});
  const nodes=()=>P[cur].nodes,N=id=>nodes().find(n=>n.id===id);
  const minOf=n=>mins[cur+':'+n.id]??n.min;
  Object.entries(P).forEach(([k,p])=>$('#ptabs').append(h('button',{class:'tab'+(k===cur?' on':''),role:'tab','data-k':k,onclick:()=>{cur=k;sel=null;stop();$$('#ptabs .tab').forEach(t=>t.classList.toggle('on',t.dataset.k===k));render()}},p.name)));
  const kind={auto:'Automated',man:'Human step',dec:'Decision',trig:'Trigger',end:'Outcome'};
  function render(){
    const f=$('#flow'),ns=nodes(),cols=Math.max(...ns.map(n=>n.c))+1,rows=Math.max(...ns.map(n=>n.r))+1;
    f.style.width=(cols*CP-(CP-W)+PAD*2)+'px';f.style.height=(rows*RP-(RP-Hh)+PAD*2)+'px';
    [...f.querySelectorAll('.node')].forEach(x=>x.remove());
    const svg=$('#edges');svg.innerHTML='';
    const pos=n=>({x:n.c*CP+PAD,y:n.r*RP+PAD});
    ns.forEach(n=>n.next.forEach(([to,lab])=>{const a=pos(n),b=pos(N(to)),x1=a.x+W,y1=a.y+Hh/2,x2=b.x,y2=b.y+Hh/2,dx=(x2-x1)/2;
      const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',`M${x1} ${y1} C${x1+dx} ${y1},${x2-dx} ${y2},${x2} ${y2}`);p.setAttribute('class','edge');p.dataset.e=n.id+'>'+to;svg.append(p);
      if(lab){const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('x',x1+dx*.55);t.setAttribute('y',(y1+y2)/2+(y2<y1?-12:y2>y1?18:-8));t.setAttribute('class','elabel');t.textContent=lab;svg.append(t)}}));
    ns.forEach(n=>{const p=pos(n);f.append(h('button',{class:'node '+n.type+(sel===n.id?' sel':''),'data-id':n.id,style:{left:p.x+'px',top:p.y+'px'},onclick:()=>{sel=n.id;$$('.node').forEach(x=>x.classList.toggle('sel',x.dataset.id===n.id));detail()},'aria-label':kind[n.type]+': '+n.label},h('span',{class:'k'},kind[n.type]),h('span',{class:'l'},n.label)))});
    fit();decs();stats();detail();
  }
  function fit(){const f=$('#flow'),w=f.parentElement.clientWidth-40;f.style.zoom=1;const fw=parseFloat(f.style.width);const z=Math.max(.68,Math.min(1,w/fw));f.style.zoom=z}
  addEventListener('resize',fit);
  function decs(){const d=$('#decs');d.innerHTML='';nodes().filter(n=>n.type==='dec').forEach(n=>{dec[cur+n.id]=dec[cur+n.id]||n.next[0][1];
    d.append(h('label',{class:'decsel'},n.label,h('select',{'aria-label':n.label,onchange:e=>dec[cur+n.id]=e.target.value},n.next.map(x=>h('option',{selected:dec[cur+n.id]===x[1]},x[1])))))})}
  function stats(){const ns=nodes(),au=ns.filter(n=>n.type==='auto'),ma=ns.filter(n=>n.type==='man'),tot=ns.reduce((s,n)=>s+minOf(n),0),aut=au.reduce((s,n)=>s+minOf(n),0);
    const S=$('#stats');S.innerHTML='';[['Steps',ns.length,au.length+' automated · '+ma.length+' human'],['Decisions',ns.filter(n=>n.type==='dec').length,'branch points'],['Minutes by hand',tot,'sum of editable estimates'],['Handled by automation',aut,tot?Math.round(aut/tot*100)+'% of those minutes':'—']]
      .forEach(([l,v,d])=>S.append(h('div',{class:'card kpi'},h('span',{class:'eyebrow'},l),h('div',{class:'v'},v),h('div',{class:'d'},d))))}
  function detail(){const d=$('#detail');d.innerHTML='';const n=sel&&N(sel);
    if(!n){d.append(h('span',{class:'eyebrow'},'Process documentation'),h('h3',{class:'detail',style:{font:'400 2rem/1.1 var(--serif)',margin:'12px 0 10px'}},P[cur].name),h('p',{class:'muted'},'Select any step on the map to read its procedure, owner and tooling. Steps marked as automated run without a person; human steps carry a written procedure.'),h('p',{class:'note',style:{marginTop:'18px'}},'Tip: change the decision settings above, then simulate a run to follow the other branch.'));return}
    d.append(h('span',{class:'eyebrow'},kind[n.type]),h('h3',{class:'detail',style:{font:'400 2rem/1.1 var(--serif)',margin:'12px 0 6px'}},n.label),
      n.owner||n.tool?h('dl',{class:'dl'},n.owner?[h('dt',{},'Owner'),h('dd',{},n.owner)]:null,n.tool?[h('dt',{},'Tooling'),h('dd',{},n.tool)]:null,n.next.length?[h('dt',{},'Leads to'),h('dd',{},n.next.map(x=>N(x[0]).label+(x[1]?' ('+x[1]+')':'')).join(' · '))]:null):null,
      h('div',{class:'eyebrow',style:{marginTop:'18px'}},'Procedure'),h('ol',{class:'sop'},n.sop.map(s=>h('li',{},s))),
      n.type==='auto'||n.type==='man'?h('div',{style:{marginTop:'22px'}},h('label',{class:'f',for:'mi'},n.type==='auto'?'Minutes this would take by hand':'Minutes this step takes'),h('div',{class:'minrow'},h('input',{id:'mi',type:'number',min:0,max:600,value:minOf(n),oninput:e=>{mins[cur+':'+n.id]=Math.max(0,+e.target.value||0);store.set('pmins',mins);stats()}}),h('span',{class:'note'},'editable assumption'))):null)}
  function path(){const out=[];let n=N('t');while(n){out.push(n);if(!n.next.length)break;let nx=n.next[0][0];if(n.type==='dec'){const c=dec[cur+n.id],m=n.next.find(x=>x[1]===c);nx=m?m[0]:nx}n=N(nx)}return out}
  function stop(){clearInterval(timer);timer=null;$('#flow').classList.remove('simming');$$('.node').forEach(x=>x.classList.remove('run','done'));$$('.edge').forEach(x=>x.classList.remove('act','dim'));$('#sim').textContent='▶ Simulate run'}
  $('#sim').onclick=()=>{if(timer){stop();return}
    const pth=path();const f=$('#flow');f.classList.add('simming');$('#sim').textContent='■ Stop';const log=$('#log');log.innerHTML='';$$('.edge').forEach(x=>x.classList.add('dim'));let i=0,t0=0;
    const step=()=>{if(i>=pth.length){clearInterval(timer);timer=null;$('#sim').textContent='▶ Simulate run';$('#rl').textContent=pth.length+' steps · done';return}
      const n=pth[i];$$('.node').forEach(x=>{x.classList.toggle('run',x.dataset.id===n.id);if(pth.slice(0,i).some(p=>p.id===x.dataset.id))x.classList.add('done')});
      if(i>0){const e=$(`.edge[data-e="${pth[i-1].id}>${n.id}"]`);if(e){e.classList.remove('dim');e.classList.add('act')}}
      const m=minOf(n);t0+=n.type==='auto'?0:m;
      const msg=n.type==='dec'?n.label+' → '+dec[cur+n.id]:n.type==='trig'?'Triggered: '+n.label:n.type==='end'?'Finished: '+n.label:(n.type==='auto'?'Automated: ':'Assigned to '+n.owner+': ')+n.label;
      log.prepend(h('li',{},h('span',{},'step '+(i+1)),h('span',{},msg)));$('#rl').textContent='running…';i++};
    step();timer=setInterval(step,900)};
  $('#exp').onclick=()=>{const p=P[cur];const md=`# ${p.name}: standard operating procedure\n_Concept sample (fictional process)._\n\n`+nodes().map((n,i)=>`## ${i+1}. ${n.label}\n- **Type:** ${kind[n.type]}\n${n.owner?`- **Owner:** ${n.owner}\n`:''}${n.tool?`- **Tooling:** ${n.tool}\n`:''}${n.next.length?`- **Next:** ${n.next.map(x=>N(x[0]).label+(x[1]?' ('+x[1]+')':'')).join('; ')}\n`:''}\n${n.sop.map((s,k)=>`${k+1}. ${s}`).join('\n')}\n`).join('\n');
    download(cur+'-sop.md',md,'text/markdown');toast('SOP exported')};
  render();
})();
