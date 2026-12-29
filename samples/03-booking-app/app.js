(function(){
  const SERVICES=[
    {id:'consult',n:'Private consultation',m:'A first conversation about your goals; no preparation needed.',min:45,p:120},
    {id:'session',n:'Signature session',m:'Our full, unhurried treatment in the main suite.',min:90,p:340},
    {id:'review',n:'Quarterly review',m:'A follow-up for returning clients, with notes carried over.',min:30,p:90},
    {id:'duo',n:'Duo suite, two guests',m:'The corner suite for two, with refreshments.',min:120,p:620}];
  const HOURS=[10,18]; // 10:00-18:00, Tue–Sat
  const now=new Date();now.setHours(0,0,0,0);
  let view=new Date(now.getFullYear(),now.getMonth(),1),sel={svc:null,date:null,time:null},step=0,booked=store.get('appts',[]);
  const key=d=>fmt.iso(d);
  const open=d=>{const w=d.getDay();return d>now&&w>=2&&w<=6};
  function slotsFor(d,svc){ // deterministic "already taken" by date hash + user's own bookings
    const R=rng(d.getFullYear()*400+d.getMonth()*31+d.getDate());const out=[];
    for(let m=HOURS[0]*60;m+svc.min<=HOURS[1]*60;m+=30){const taken=R()<.38||booked.some(b=>b.date===key(d)&&overlap(b.start,b.min,m,svc.min));out.push({m,taken})}return out}
  const overlap=(a,al,b,bl)=>a<b+bl&&b<a+al;
  const tm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const fdate=s=>new Date(s+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
  const STEPS=['Service','Day','Time','Details'];
  function draw(){
    $('#steps').innerHTML='';STEPS.forEach((s,i)=>$('#steps').append(h('li',{class:i===step?'on':i<step?'done':''},(i+1)+'  '+s)));
    const p=$('#panel');p.innerHTML='';
    if(step===0){p.append(h('div',{class:'svc'},SERVICES.map(s=>h('button',{class:sel.svc&&sel.svc.id===s.id?'on':'',onclick:()=>{sel.svc=s;sel.date=sel.time=null;step=1;draw()}},h('span',{class:'n'},s.n),h('span',{class:'p'},fmt.money(s.p)),h('span',{class:'m'},s.min+' minutes · '+s.m)))))}
    if(step===1){
      const head=h('div',{class:'cal-h'},h('button',{class:'btn','aria-label':'Previous month',onclick:()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);draw()},disabled:view<=new Date(now.getFullYear(),now.getMonth(),1)},'←'),h('span',{class:'m'},view.toLocaleDateString('en-US',{month:'long',year:'numeric'})),h('button',{class:'btn','aria-label':'Next month',onclick:()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);draw()},disabled:view>=new Date(now.getFullYear(),now.getMonth()+3,1)},'→'));
      const cal=h('div',{class:'cal'});'SMTWTFS'.split('').forEach((d,i)=>cal.append(h('div',{class:'dow'},d)));
      for(let i=0;i<view.getDay();i++)cal.append(h('div',{class:'blank'}));
      const days=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();
      for(let d=1;d<=days;d++){const dt=new Date(view.getFullYear(),view.getMonth(),d),ok=open(dt);let free=0;if(ok)free=slotsFor(dt,sel.svc).filter(s=>!s.taken).length;
        cal.append(h('button',{disabled:!ok||!free,class:(key(dt)===sel.date?'sel ':'')+(+dt===+now?'today ':'')+(free&&free<5?'few':''),'aria-label':dt.toDateString()+(ok?', '+free+' times open':', unavailable'),onclick:()=>{sel.date=key(dt);sel.time=null;step=2;draw()}},d,ok&&free?h('i',{class:'av'}):null))}
      p.append(head,cal,h('div',{class:'row',style:{marginTop:'20px',justifyContent:'space-between'}},h('span',{class:'note'},'Open Tuesday to Saturday · amber dot means few times left'),h('button',{class:'btn sm ghost',onclick:()=>{step=0;draw()}},'← Change service')))}
    if(step===2){
      const sl=slotsFor(new Date(sel.date+'T12:00'),sel.svc);
      p.append(h('h3',{class:'sub',style:{marginBottom:'6px'}},fdate(sel.date)),h('p',{class:'muted',style:{marginBottom:'18px',fontSize:'13px'}},sel.svc.n+' · '+sel.svc.min+' minutes'),
        h('div',{class:'slots'},sl.map(s=>h('button',{disabled:s.taken,class:sel.time===s.m?'on':'',onclick:()=>{sel.time=s.m;step=3;draw()}},tm(s.m)))),
        h('div',{style:{marginTop:'20px'}},h('button',{class:'btn sm ghost',onclick:()=>{step=1;draw()}},'← Change day')))}
    if(step===3){
      const f=h('form',{class:'stack',style:{'--gap':'16px'},onsubmit:e=>{e.preventDefault();confirm_(new FormData(f))}},
        h('div',{class:'two'},h('div',{},h('label',{class:'f',for:'nm'},'Full name'),h('input',{id:'nm',name:'name',required:true,autocomplete:'name'})),h('div',{},h('label',{class:'f',for:'em'},'Email'),h('input',{id:'em',name:'email',type:'email',required:true,autocomplete:'email'}))),
        h('div',{},h('label',{class:'f',for:'nt'},'Anything we should know? (optional)'),h('textarea',{id:'nt',name:'note',rows:3})),
        h('div',{class:'row',style:{justifyContent:'space-between'}},h('button',{type:'button',class:'btn sm ghost',onclick:()=>{step=2;draw()}},'← Change time'),h('button',{class:'btn solid'},'Confirm reservation')));
      p.append(f)}
    if(step===4){const b=booked[booked.length-1];
      p.append(h('div',{class:'done-box'},h('div',{class:'ring'},'✦'),h('h3',{class:'sub'},'Your time is held.'),h('p',{class:'muted',style:{margin:'10px auto 22px',maxWidth:'38ch'}},b.svc+' on '+fdate(b.date)+' at '+tm(b.start)+'. A confirmation would be emailed to '+b.email+' in a live build.'),h('div',{class:'row',style:{justifyContent:'center'}},h('button',{class:'btn',onclick:()=>ics(b)},'Add to calendar (.ics)'),h('button',{class:'btn solid',onclick:()=>{sel={svc:null,date:null,time:null};step=0;draw()}},'Book another'))))}
    summary();mine();
  }
  function summary(){const s=$('#summary');s.innerHTML='';
    if(!sel.svc&&step<4){s.append(h('div',{class:'empty'},'Choose a service to begin.'));return}
    const rows=[['Service',sel.svc?sel.svc.n:'—'],['Duration',sel.svc?sel.svc.min+' min':'—'],['Day',sel.date?fdate(sel.date):'—'],['Time',sel.time!=null?tm(sel.time)+' – '+tm(sel.time+sel.svc.min):'—'],['Total',sel.svc?fmt.money(sel.svc.p):'—']];
    rows.forEach(([a,b])=>s.append(h('div',{class:'sum-row'},h('span',{},a),h('span',{style:a==='Total'?{fontFamily:'var(--didone)',fontSize:'1.2rem'}:{}},b))))}
  function mine(){const m=$('#mine');m.innerHTML='';$('#clear').hidden=!booked.length;
    if(!booked.length){m.append(h('div',{class:'empty'},'Nothing held yet.'));return}
    booked.slice().sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)).forEach(b=>m.append(h('div',{class:'appt'},h('span',{class:'t'},b.svc),h('span',{class:'w'},fdate(b.date)+' · '+tm(b.start)+' · '+b.name),h('span',{class:'a'},h('button',{class:'btn sm ghost',onclick:()=>{booked=booked.filter(x=>x.id!==b.id);store.set('appts',booked);toast('Appointment released');draw()}},'Cancel')))))}
  function confirm_(fd){const b={id:'b'+Date.now(),svc:sel.svc.n,min:sel.svc.min,date:sel.date,start:sel.time,name:fd.get('name'),email:fd.get('email')};booked.push(b);store.set('appts',booked);step=4;draw()}
  function ics(b){const d=b.date.replace(/-/g,''),t=m=>String(Math.floor(m/60)).padStart(2,'0')+String(m%60).padStart(2,'0')+'00';
    download('maison-linde-appointment.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LYCAN concept//EN','BEGIN:VEVENT','UID:'+b.id+'@lycan.concept','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+d+'T'+t(b.start),'DTEND:'+d+'T'+t(b.start+b.min),'SUMMARY:'+b.svc+' (concept sample)','END:VEVENT','END:VCALENDAR'].join('\r\n'),'text/calendar')}
  $('#clear').onclick=()=>{booked=[];store.set('appts',booked);draw()};
  draw();
})();
