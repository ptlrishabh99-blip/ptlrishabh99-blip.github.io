(function(){
  const KB=[
   {id:'ship',t:'Delivery times',k:'delivery deliver shipping ship shipped arrive arrival long take dispatch courier postage when',a:'Orders placed before 2pm leave our warehouse the same working day. Standard delivery takes 3–5 working days; furniture and rugs are delivered by two-person team and booked into a two-hour window, usually within 10 working days.'},
   {id:'cost',t:'Delivery charges',k:'delivery shipping cost charge fee price free postage threshold how much pay',a:'Standard delivery is free on orders over $150 and $9 below that. White-glove furniture delivery is a flat $49 and includes unpacking and removal of the packaging.'},
   {id:'ret',t:'Returns & exchanges',k:'return returns refund exchange send back money wrong changed mind unwanted',a:'You can return unused items within 30 days of delivery for a full refund to the original payment method. Start a return from your account or reply here with your order number and we will email a prepaid label.'},
   {id:'dam',t:'Damaged or missing items',k:'damaged broken faulty defect missing arrived cracked scratched wrong item incomplete',a:'We are sorry. Please send a photo of the item and packaging within 7 days of delivery along with your order number, and we will arrange a replacement or refund, whichever you prefer. A person reviews every damage report.'},
   {id:'track',t:'Order tracking',k:'track tracking order status where parcel package number shipment progress',a:'Every dispatch email includes a tracking link. If you tell me your order number, which looks like OH-12345, I can show the latest status here.'},
   {id:'care',t:'Care: wool & linen',k:'care clean wash washing wool linen throw cushion cover stain dry laundry fabric',a:'Wool throws: dry clean, or hand wash cold with wool detergent and dry flat. Linen cushion covers: machine wash at 30°C, remove while slightly damp and iron on a medium heat. Never tumble dry wool.'},
   {id:'wood',t:'Care: wood furniture',k:'wood oak walnut table furniture polish oil scratch water ring care clean wax',a:'Dust with a soft cloth and wipe spills at once. Re-oil oiled finishes once or twice a year with the maintenance oil we supply with each table. Use coasters and avoid placing hot dishes directly on the surface.'},
   {id:'war',t:'Warranty',k:'warranty guarantee guaranteed defect repair covered cover years fault lifetime',a:'Furniture carries a five-year warranty against manufacturing defects; lighting and textiles carry two years. Normal wear, accidental damage and commercial use are not covered.'},
   {id:'pay',t:'Payment methods',k:'pay payment card visa mastercard paypal apple invoice instalments installments finance klarna checkout',a:'We accept major credit and debit cards and wallet payments. Orders over $400 can be split into three interest-free monthly instalments at checkout, subject to approval.'},
   {id:'cancel',t:'Changing or cancelling an order',k:'cancel cancellation change amend modify edit address order mistake',a:'You can change or cancel an order until it is dispatched, usually within two hours of placing it. After dispatch, please return the order under our 30-day policy.'},
   {id:'int',t:'International delivery',k:'international abroad overseas europe canada uk worldwide country customs duties outside',a:'In this demo we deliver within the United States only. A live version would list supported countries, delivery times and any duties here.'},
   {id:'trade',t:'Trade & bulk orders',k:'trade bulk wholesale business designer discount interior studio commercial volume corporate',a:'Designers and businesses can open a trade account with a dedicated contact and trade pricing. Ask for a trade form and a person will follow up within one working day.'},
   {id:'hours',t:'Contact & opening hours',k:'contact hours open opening phone call email speak human person agent talk showroom address',a:'Our team answers email and chat Monday to Friday, 9am to 6pm. For anything urgent, say “speak to a person” and I will pass this conversation to the team.'},
   {id:'gift',t:'Gift cards & gift wrap',k:'gift card voucher wrap wrapping present birthday wedding registry',a:'Digital gift cards from $25 to $500 are emailed instantly and never expire. Gift wrapping is $6 per item and can include a handwritten note.'}];
  const STOP=new Set('a an the is are do does i you my me we can how what when where why to of for in on it and or be with this that if there your our any have has get'.split(' '));
  const stem=w=>w.replace(/(ing|ed|es|s)$/,'');
  const tok=s=>s.toLowerCase().replace(/[^a-z0-9\s-]/g,' ').split(/\s+/).filter(w=>w&&!STOP.has(w)).map(stem);
  KB.forEach(e=>{e.kw=new Set(tok(e.k));e.title=new Set(tok(e.t))});
  function score(q){const t=tok(q);return KB.map(e=>{let s=0;t.forEach(w=>{if(e.kw.has(w))s+=1;if(e.title.has(w))s+=1.4});
    const phrase=e.t.toLowerCase().split(/\W+/).filter(x=>x.length>3).some(x=>q.toLowerCase().includes(x));if(phrase)s+=.5;return{e,s:s/Math.max(2.5,Math.min(t.length,6)*1.2)}}).sort((a,b)=>b.s-a.s)}
  const msgs=$('#msgs');
  const add=(who,html,src)=>{const m=h('div',{class:'m '+who,html});if(src)m.append(h('span',{class:'src'},src));msgs.append(m);msgs.scrollTop=msgs.scrollHeight;return m};
  function orderStatus(no){const n=+no.replace(/\D/g,''),R=rng(n),st=['Order confirmed','Packed at warehouse','Dispatched','Out for delivery','Delivered'][n%5];
    const eta=new Date();eta.setDate(eta.getDate()+(n%5<4?1+n%4:0));
    return `Order <b>${no.toUpperCase()}</b>: <b>${st}</b>. ${n%5===4?'It was delivered earlier this week.':'Estimated delivery '+eta.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})+'.'} <span style="color:var(--faint)">(Demo status generated from the number.)</span>`}
  function why(res,q){const w=$('#why');w.innerHTML='';w.append(h('div',{class:'note',style:{marginBottom:'6px'}},'“'+q+'”'));
    res.slice(0,3).forEach(r=>{const p=Math.min(99,Math.round(r.s*100));w.append(h('div',{class:'sc'},h('div',{class:'l'},h('span',{},r.e.t),h('span',{},p+'%')),h('div',{class:'bar'},h('i',{style:{width:'0%'}}))))});
    requestAnimationFrame(()=>requestAnimationFrame(()=>$$('.sc .bar i',w).forEach((b,i)=>b.style.width=Math.min(99,Math.round(res[i].s*100))+'%')))}
  function reply(q){
    const typing=add('bot typing','<i></i><i></i><i></i>');
    setTimeout(()=>{typing.remove();
      const ord=q.match(/\bOH-?\s?(\d{4,6})\b/i);
      if(ord){add('bot',orderStatus('OH-'+ord[1]),'Source · Order lookup (demo)');why([{e:{t:'Order lookup'},s:.98},...score(q)],q);return}
      if(/\b(person|human|agent|representative|someone)\b/i.test(q)){add('bot','Of course. I have passed this conversation to the team with the summary so far; a person will reply by email within one working day. <span style="color:var(--faint)">(Demo: nothing is sent.)</span>','Source · Handover');return}
      if(/^(hi|hello|hey|good (morning|afternoon|evening))\b/i.test(q.trim())&&q.split(' ').length<4){add('bot','Hello, welcome to Orrery Home. I can help with delivery, returns, care, warranty or an order. What would you like to know?');return}
      if(/\b(thanks|thank you|cheers)\b/i.test(q)){add('bot','You are very welcome. Is there anything else I can help with?');return}
      const res=score(q),top=res[0];why(res,q);
      if(top.s>=.45){add('bot',esc(top.e.a),'Source · '+top.e.t+' · '+Math.min(99,Math.round(top.s*100))+'% match');
        if(res[1].s>.3)setTimeout(()=>add('bot','You might also want: <b>'+esc(res[1].e.t)+'</b>.'),500)}
      else{add('bot','I am not confident I have that in my knowledge base, so rather than guess, I would suggest asking the team. The closest articles I have are <b>'+esc(res[0].e.t)+'</b> and <b>'+esc(res[1].e.t)+'</b>. Say “speak to a person” and I will hand this over.','Source · None above threshold (45%)')}
    },650+Math.random()*400)}
  $('#form').onsubmit=e=>{e.preventDefault();const v=$('#inp').value.trim();if(!v)return;add('me',esc(v));$('#inp').value='';reply(v)};
  ['How long does delivery take?','What is your returns policy?','Where is order OH-48213?','How do I care for a wool throw?','Do you offer a warranty?','Can I speak to a person?'].forEach(q=>$('#chips').append(h('button',{class:'chip',onclick:()=>{add('me',esc(q));reply(q)}},q)));
  KB.forEach(e=>$('#kb').append(h('li',{onclick:()=>{add('me','Tell me about: '+e.t.toLowerCase());reply(e.t)}},e.t,h('span',{},e.id))));
  $('#kbn').textContent=KB.length+' articles';
  add('bot','Good afternoon, and welcome to Orrery Home. I answer from our knowledge base and tell you where each answer comes from. How can I help?');
})();
