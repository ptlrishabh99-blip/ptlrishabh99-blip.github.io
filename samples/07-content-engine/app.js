(function(){
  const CH={Instagram:'#f2d12e',LinkedIn:'#8fa7b8',Newsletter:'#9bb88a',Blog:'#b8a5d0'},PILLARS=['Education','Craft','Community','Offers'];
  const BR='Tidewell';
  const T={
   Education:[t=>[`How to taste ${t}`,`A short guide to tasting ${t}: slow down, smell first, then look for sweetness, acidity and finish. Tell us what you notice.`],t=>[`Three mistakes with ${t}`,`Water that is too hot, a grind that is too fine, and rushing the bloom. Fix these three and ${t} opens up.`],t=>[`${t[0].toUpperCase()+t.slice(1)}, explained simply`,`No jargon. What ${t} means, why it matters in the cup, and how to choose what suits you.`]],
   Craft:[t=>[`The making of ${t}`,`Every batch starts with small decisions. A look at how we approach ${t}, from green bean to the first cup.`],t=>[`Morning at the roastery: ${t}`,`Quiet hours, warm drums and a lot of tasting. This is what ${t} looks like on a working day.`],t=>[`Why we care about ${t}`,`We could do this faster. We choose not to, and ${t} is the reason.`]],
   Community:[t=>[`Your ${t} questions, answered`,`You asked, we listened. Here are the questions we hear most about ${t}, with plain answers.`],t=>[`Show us your ${t} ritual`,`Share a photo of your morning cup and tell us how you make it. We will feature a few favourites.`],t=>[`Meet the team: ${t}`,`The people behind the work, and what they each reach for first when it comes to ${t}.`]],
   Offers:[t=>[`A gentle invitation: ${t}`,`This month's selection leans into ${t}. Subscribers receive it first, and everyone can order from Friday.`],t=>[`Our monthly selection`,`Three coffees, one theme: ${t}. Packed to order and shipped fresh.`],t=>[`Gift something thoughtful`,`A tasting set built around ${t}, wrapped and ready, with a handwritten note if you wish.`]]};
  const SCHED=[[1,'LinkedIn','Education'],[2,'Instagram','Craft'],[3,'Blog','Education'],[4,'Instagram','Community'],[5,'Newsletter','Offers'],[6,'Instagram','Offers']]; // weekday → [channel,pillar]
  const now=new Date(),todayIso=fmt.iso(now);let view=new Date(now.getFullYear(),now.getMonth(),1),selDay=todayIso,selPost=null,chf='All',editing=null;
  let posts=store.get('posts',null);
  const mk=(date,ch,pillar,title,caption,status)=>({id:'p'+Math.random().toString(36).slice(2,8),date,ch,pillar,title,caption,status});
  function generate(ym,themes){const out=[],th=themes.length?themes:['seasonal coffee'],R=rng(ym*7+themes.join('').length);let k=0;
    const days=new Date(Math.floor(ym/100),ym%100,0).getDate();
    for(let d=1;d<=days;d++){const dt=new Date(Math.floor(ym/100),ym%100-1,d),s=SCHED.find(x=>x[0]===dt.getDay());if(!s||R()<.12)continue;
      const [ch,p]=[s[1],s[2]],tpl=T[p][k%T[p].length],theme=th[k%th.length].trim(),[title,cap]=tpl(theme);k++;
      out.push(mk(fmt.iso(dt),ch,p,title,cap,fmt.iso(dt)<todayIso?'Scheduled':k%3?'Draft':'Approved'))}
    return out}
  const ym=d=>d.getFullYear()*100+d.getMonth()+1;
  if(!posts){posts=generate(ym(view),['single origin','brew guides','behind the roastery']);store.set('posts',posts)}
  const save=()=>store.set('posts',posts);
  const vis=()=>posts.filter(p=>chf==='All'||p.ch===chf);
  ['All',...Object.keys(CH)].forEach(c=>$('#chf').append(h('button',{class:'chip'+(c==='All'?' on':''),'data-c':c,onclick:()=>{chf=c;$$('#chf .chip').forEach(x=>x.classList.toggle('on',x.dataset.c===c));render()}},c)));
  Object.keys(CH).forEach(c=>$('#fc').append(h('option',{},c)));PILLARS.forEach(c=>$('#fp').append(h('option',{},c)));
  $('#prev').onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);render()};$('#next').onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);render()};
  function cal(){const el=$('#cal');el.innerHTML='';'SMTWTFS'.split('').forEach(d=>el.append(h('div',{class:'dow'},d)));
    $('#mname').textContent=view.toLocaleDateString('en-US',{month:'long',year:'numeric'});
    const first=new Date(view.getFullYear(),view.getMonth(),1),start=new Date(first);start.setDate(1-first.getDay());
    const weeks=Math.ceil((first.getDay()+new Date(view.getFullYear(),view.getMonth()+1,0).getDate())/7);
    for(let i=0;i<weeks*7;i++){const d=new Date(start);d.setDate(start.getDate()+i);const iso=fmt.iso(d),ps=vis().filter(p=>p.date===iso),out=d.getMonth()!==view.getMonth();
      el.append(h('button',{class:'day'+(out?' out':'')+(iso===selDay?' sel':'')+(iso===todayIso?' today':''),'aria-label':d.toDateString()+', '+ps.length+' posts',onclick:()=>{selDay=iso;selPost=(ps[0]||{}).id||null;render()}},
        h('span',{class:'dn'},d.getDate()),ps.slice(0,2).map(p=>h('span',{class:'pp'},h('i',{style:{background:CH[p.ch]}}),h('span',{},p.title))),ps.length>2?h('span',{class:'more'},'+'+(ps.length-2)+' more'):null))}}
  function day(){const l=$('#dayL');l.innerHTML='';const d=new Date(selDay+'T12:00');$('#dayT').textContent=d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
    const ps=vis().filter(p=>p.date===selDay);if(!ps.length)l.append(h('div',{class:'empty'},'Nothing planned for this day.'));
    ps.forEach(p=>l.append(h('div',{class:'item',onclick:()=>{selPost=p.id;pv()}},h('i',{style:{background:CH[p.ch]}}),h('div',{},h('div',{class:'t'},p.title),h('div',{class:'s'},p.ch+' · '+p.pillar)),h('div',{},h('span',{class:'s'},p.status),' ',h('button',{class:'btn sm ghost','aria-label':'Edit '+p.title,onclick:e=>{e.stopPropagation();edit(p)}},'Edit')))))}
  function pv(){const el=$('#pv');el.innerHTML='';const p=posts.find(x=>x.id===selPost);if(!p){el.append(h('div',{class:'empty'},'Choose a post to preview it.'));$('#pvm').textContent='';return}
    $('#pvm').textContent=p.ch;const w=h('div',{class:'pvw'});
    if(p.ch==='Instagram')w.innerHTML=`<div class="ig"><div class="hd"><span class="av"></span><b>${BR.toLowerCase()}</b></div><div class="sq"><div><b>${esc(p.title)}</b><small>${BR} · ${esc(p.pillar)}</small></div></div><div class="cp"><b>${BR.toLowerCase()}</b> ${esc(p.caption)}</div></div>`;
    if(p.ch==='LinkedIn')w.innerHTML=`<div class="li"><div class="hd"><span class="av"></span><div><b>${BR}</b><div class="faint" style="font-size:11px">Specialty coffee roaster · Concept sample</div></div></div><div class="hl">${esc(p.title)}</div><div style="color:var(--ivory-2)">${esc(p.caption)}</div></div>`;
    if(p.ch==='Newsletter')w.innerHTML=`<div class="nl"><div class="m">${BR} · The monthly letter</div><h4>${esc(p.title)}</h4><p>${esc(p.caption)}</p><p style="margin-top:14px;color:#6e5f0c;text-decoration:underline">Read more →</p></div>`;
    if(p.ch==='Blog')w.innerHTML=`<div class="bl"><div class="m">${esc(p.pillar)} · 4 min read</div><h4>${esc(p.title)}</h4><p>${esc(p.caption)}</p></div>`;
    el.append(w)}
  function pillars(){const el=$('#pil');el.innerHTML='';const m=posts.filter(p=>p.date.startsWith(view.getFullYear()+'-'+String(view.getMonth()+1).padStart(2,'0')));
    PILLARS.forEach(pl=>{const n=m.filter(p=>p.pillar===pl).length;el.append(h('div',{class:'card rv in'},h('span',{class:'eyebrow'},pl),h('div',{class:'n'},n),h('div',{class:'note'},n===1?'post this month':'posts this month')))})}
  function render(){cal();day();pv();pillars()}
  $('#gen').onclick=()=>{const th=$('#themes').value.split(',').map(s=>s.trim()).filter(Boolean),y=ym(view),pre=y2=>p=>p.date.startsWith(String(Math.floor(y2/100))+'-'+String(y2%100).padStart(2,'0'));
    posts=posts.filter(p=>!pre(y)(p));posts.push(...generate(y,th));save();selPost=null;render();toast('Generated a month from '+th.length+' theme'+(th.length===1?'':'s'))};
  $('#clr').onclick=()=>{const k=view.getFullYear()+'-'+String(view.getMonth()+1).padStart(2,'0');posts=posts.filter(p=>!p.date.startsWith(k));save();selPost=null;render()};
  const F=k=>$('#f'+k),dlg=$('#dlg');
  function edit(p){editing=p;const n=!p;$('#dEy').textContent=n?'New post':'Edit post';$('#del').style.display=n?'none':'';const v=p||{date:selDay,ch:'Instagram',pillar:'Education',status:'Draft',title:'',caption:''};
    F('d').value=v.date;F('c').value=v.ch;F('p').value=v.pillar;F('s').value=v.status;F('t').value=v.title;F('b').value=v.caption;cc();dlg.showModal()}
  const cc=()=>$('#cc').textContent=F('b').value.length+' / 500';F('b').oninput=cc;
  $('#addp').onclick=()=>edit(null);$('#cx').onclick=()=>dlg.close();
  $('#form').onsubmit=()=>{const v={date:F('d').value,ch:F('c').value,pillar:F('p').value,status:F('s').value,title:F('t').value.trim(),caption:F('b').value.trim()};
    if(editing){Object.assign(editing,v);selPost=editing.id}else{const n=mk(v.date,v.ch,v.pillar,v.title,v.caption,v.status);posts.push(n);selPost=n.id}selDay=v.date;const d=new Date(v.date+'T12:00');view=new Date(d.getFullYear(),d.getMonth(),1);save();render()};
  $('#del').onclick=()=>{posts=posts.filter(p=>p!==editing);save();selPost=null;dlg.close();render()};
  render();selPost=(vis().find(p=>p.date===selDay)||vis().find(p=>p.date>=selDay)||{}).id;
  if(selPost){const p=posts.find(x=>x.id===selPost);selDay=p.date;const d=new Date(p.date+'T12:00');view=new Date(d.getFullYear(),d.getMonth(),1);render()}
})();
