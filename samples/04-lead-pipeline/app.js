(function(){
  const STAGES=['New','Contacted','Qualified','Proposal','Won'],CAD={New:2,Contacted:3,Qualified:4,Proposal:3,Won:0},WT={New:.1,Contacted:.2,Qualified:.45,Proposal:.7,Won:1};
  const base=new Date();base.setHours(12,0,0,0);
  const addD=(iso,n)=>{const d=new Date(iso+'T12:00');d.setDate(d.getDate()+n);return fmt.iso(d)};
  const t0=fmt.iso(base);
  const demo=()=>[['Elena Marchetti','Northgate Ceramics',18000,'New',0,1],['Tobias Wren','Foxglove Studio',9500,'New',-1,1],['Amara Okafor','Brightwater Dental',24000,'Contacted',-3,0],['Jonas Lindqvist','Kestrel Outdoor',15500,'Contacted',-2,1],
   ['Priya Raman','Larkspur Interiors',32000,'Qualified',-5,-1],['Mateo Silva','Harbour & Pine Cafés',21000,'Qualified',-1,3],['Clara Whitfield','Ashdown Legal',46000,'Proposal',-4,-2],['Isla Brennan','Sable Footwear',28500,'Proposal',-2,1],['Noah Kessler','Quill Bookshop',7800,'Won',-9,null]]
   .map((r,i)=>({id:'l'+i,name:r[0],co:r[1],val:r[2],stage:r[3],last:addD(t0,r[4]),follow:r[5]==null?null:addD(t0,r[5])}));
  let S=store.get('leads',null)||{today:t0,leads:demo()};
  const save=()=>store.set('leads',S);
  const today=()=>S.today;
  const status=l=>!l.follow?'':l.follow<today()?'late':l.follow===today()?'today':'';
  const dueText=l=>{if(!l.follow)return'closed';const d=Math.round((new Date(l.follow)-new Date(today()))/864e5);return d<0?Math.abs(d)+'d overdue':d===0?'due today':'in '+d+'d'};
  function sums(){const open=S.leads.filter(l=>l.stage!=='Won'),el=$('#sums');el.innerHTML='';
    const pipe=open.reduce((s,l)=>s+l.val,0),w=S.leads.reduce((s,l)=>s+l.val*WT[l.stage],0),due=S.leads.filter(l=>l.follow&&l.follow<=today()).length,won=S.leads.filter(l=>l.stage==='Won').reduce((s,l)=>s+l.val,0);
    [['Open pipeline',fmt.money(pipe),open.length+' active leads'],['Weighted forecast',fmt.money(w),'by stage probability'],['Follow-ups due',due,'today or overdue'],['Won',fmt.money(won),'closed this quarter']].forEach(([l,v,d])=>el.append(h('div',{class:'card kpi'},h('span',{class:'eyebrow'},l),h('div',{class:'v'},v),h('div',{class:'d'},d))))}
  function board(){const b=$('#board');b.innerHTML='';
    STAGES.forEach(st=>{const ls=S.leads.filter(l=>l.stage===st),col=h('div',{class:'col','data-s':st},
      h('div',{class:'col-h'},h('div',{},h('span',{class:'t'},st),h('span',{class:'v'},fmt.money(ls.reduce((s,l)=>s+l.val,0)))),h('span',{class:'c'},ls.length)));
      col.addEventListener('dragover',e=>{e.preventDefault();col.classList.add('over')});col.addEventListener('dragleave',()=>col.classList.remove('over'));
      col.addEventListener('drop',e=>{e.preventDefault();col.classList.remove('over');const id=e.dataTransfer.getData('text/plain');move(id,st)});
      ls.forEach(l=>{const i=STAGES.indexOf(st);
        const c=h('div',{class:'lead-c',draggable:true,tabindex:0},
          h('div',{class:'n'},l.name),h('div',{class:'co'},l.co),
          h('div',{class:'row'},h('span',{class:'val'},fmt.money(l.val)),h('span',{class:'due '+status(l)},dueText(l))),
          h('div',{class:'mv'},i>0?h('button',{onclick:()=>move(l.id,STAGES[i-1])},'← '+STAGES[i-1]):null,i<4?h('button',{onclick:()=>move(l.id,STAGES[i+1])},STAGES[i+1]+' →'):null));
        c.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',l.id);c.classList.add('drag')});c.addEventListener('dragend',()=>c.classList.remove('drag'));
        col.append(c)});
      if(!ls.length)col.append(h('div',{class:'empty'},'Drop a lead here'));
      b.append(col)})}
  function move(id,st){const l=S.leads.find(x=>x.id===id);if(!l||l.stage===st)return;l.stage=st;l.last=today();l.follow=CAD[st]?addD(today(),CAD[st]):null;save();render();toast(l.name+' → '+st+(l.follow?' · follow-up '+fmt.date(l.follow+'T12:00'):' · closed'))}
  function queue(){const q=$('#queue');q.innerHTML='';
    const due=S.leads.filter(l=>l.follow&&l.follow<=addD(today(),1)).sort((a,b)=>a.follow.localeCompare(b.follow));
    if(!due.length)q.append(h('div',{class:'empty'},'All caught up.'));
    due.forEach(l=>q.append(h('div',{class:'q-i'},h('span',{class:'n'},l.name),h('span',{class:'w'},l.co+' · '+l.stage+' · '+dueText(l)),h('span',{class:'a'},h('button',{class:'btn sm solid',onclick:()=>draft(l)},'Draft'),h('button',{class:'btn sm ghost',onclick:()=>{l.follow=addD(today(),1);save();render()}},'Snooze')))));
    $('#today').textContent='Today · '+new Date(today()+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})}
  const TPL={New:l=>`Hi ${l.name.split(' ')[0]},\n\nThank you for your interest. I would love to learn what ${l.co} is hoping to achieve this year, so I can suggest something worth your time. Do you have 15 minutes this week?\n\nWarm regards,\n[Your name]`,
    Contacted:l=>`Hi ${l.name.split(' ')[0]},\n\nA gentle follow-up on my earlier note. If it helps, I can share a short outline of how we would approach ${l.co}'s goals. Shall I send it over?\n\nBest,\n[Your name]`,
    Qualified:l=>`Hi ${l.name.split(' ')[0]},\n\nThanks for the useful conversation. Based on what you shared, I am preparing a proposal for ${l.co}. Is there anything you would like me to make sure it covers?\n\nBest,\n[Your name]`,
    Proposal:l=>`Hi ${l.name.split(' ')[0]},\n\nI wanted to check whether you have had a chance to review the proposal for ${l.co}. I am happy to walk through it or adjust the scope. What would be most helpful?\n\nBest,\n[Your name]`};
  let cur=null;
  function draft(l){cur=l;$('#dT').textContent=l.name+' · '+l.co;$('#dBody').value=(TPL[l.stage]||TPL.New)(l);$('#dlg').showModal()}
  $('#dClose').onclick=()=>$('#dlg').close();
  $('#dCopy').onclick=()=>{$('#dBody').select();try{navigator.clipboard.writeText($('#dBody').value)}catch(e){}toast('Copied to clipboard')};
  $('#dSent').onclick=()=>{cur.last=today();cur.follow=addD(today(),CAD[cur.stage]||3);save();$('#dlg').close();render();toast('Marked as sent · next follow-up '+fmt.date(cur.follow+'T12:00'))};
  $('#adv').onclick=()=>{S.today=addD(today(),1);const n=S.leads.filter(l=>l.follow&&l.follow<=today()).length;save();render();toast('A day passes · '+n+' follow-up'+(n===1?'':'s')+' due')};
  $('#rules').innerHTML=STAGES.slice(0,4).map(s=>`<li><span>When a lead enters ${s}</span><span>+${CAD[s]}d</span></li>`).join('')+'<li><span>No reply after follow-up</span><span>draft ready</span></li>';
  STAGES.forEach(s=>$('#ns').append(h('option',{},s)));
  $('#add').onclick=()=>$('#ndlg').showModal();$('#nCancel').onclick=()=>$('#ndlg').close();
  $('#nform').onsubmit=()=>{const st=$('#ns').value;S.leads.unshift({id:'l'+Date.now(),name:$('#nn').value,co:$('#nc').value,val:+$('#nv').value,stage:st,last:today(),follow:CAD[st]?addD(today(),CAD[st]):null});save();render();$('#nform').reset()};
  $('#reset').onclick=()=>{S={today:t0,leads:demo()};save();render();toast('Demo restored')};
  function render(){sums();board();queue()}
  render();
})();
