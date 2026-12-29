(function(){
  const R=rng(2611);
  const DAYS=90,end=new Date(2026,9,25);
  const CHANNELS=['Direct','Organic search','Email','Paid social','Referral'];
  const COLL=['Outerwear','Knitwear','Leather goods','Silk','Fragrance'];
  const PRODUCTS=[['Calder overcoat','Outerwear',1480],['Marlow cashmere crew','Knitwear',620],['Isolde silk scarf','Silk',340],['Verrane travel tote','Leather goods',1120],['Nocturne eau de parfum','Fragrance',260],['Hallam wool trench','Outerwear',1260],['Ondine slip dress','Silk',780],['Vesper card holder','Leather goods',210],['Aubrey turtleneck','Knitwear',480],['Sable duffle','Leather goods',1890]];
  const wkW=[.82,.9,.95,1,1.1,1.28,1.15];
  // generate orders (aggregated per day × channel × collection)
  const rows=[];
  for(let d=0;d<DAYS*2;d++){ // 180 days: previous 90 + current 90 (we only need up to 90 for current + 90 for compare)
    const date=new Date(end);date.setDate(end.getDate()-(DAYS*2-1-d));
    const trend=1+d/(DAYS*2)*.35, season=1+.12*Math.sin(d/11);
    CHANNELS.forEach((ch,ci)=>COLL.forEach((co,ki)=>{
      const base=[1.4,1.1,.7,.9,.45][ci]*[1,.8,.9,.7,.6][ki]*5.2;
      const n=Math.max(0,Math.round(base*trend*season*wkW[date.getDay()]*(.7+R()*.6)));
      if(!n)return;
      const aov=[1180,540,720,470,260][ki]*(.85+R()*.3);
      const sessions=Math.round(n*(18+R()*14)*[1,1.3,.8,2.1,1.1][ci]);
      rows.push({date,ch,co,orders:n,rev:Math.round(n*aov),sessions});
    }));
  }
  let period=30,chan='All channels',sortKey='rev',sortDir=-1;
  const sum=(a,k)=>a.reduce((s,r)=>s+r[k],0);
  const slice=(p,off=0)=>{const lo=DAYS*2-p*(off+1),hi=DAYS*2-p*off;return rows.filter(r=>{const i=Math.round((r.date-new Date(new Date(end).setDate(end.getDate()-(DAYS*2-1))))/864e5);return i>=lo&&i<hi&&(chan==='All channels'||r.ch===chan)})};
  const idx=r=>Math.round((r.date-new Date(new Date(end).setDate(end.getDate()-(DAYS*2-1))))/864e5);

  const rangeEl=$('#range'),chanEl=$('#chan');
  [7,30,90].forEach(p=>rangeEl.append(h('button',{class:'chip'+(p===period?' on':''),'data-p':p,onclick:()=>{period=p;$$('#range .chip').forEach(c=>c.classList.toggle('on',+c.dataset.p===p));render()}},p+' days')));
  ['All channels',...CHANNELS].forEach(c=>chanEl.append(h('option',{},c)));
  chanEl.onchange=()=>{chan=chanEl.value;render()};

  function daily(p,off){const base=DAYS*2-p*(off+1);const out=Array(p).fill(0);slice(p,off).forEach(r=>out[idx(r)-base]+=r.rev);return out}
  function render(){
    const cur=slice(period,0),prev=slice(period,1);
    const rev=sum(cur,'rev'),prevRev=sum(prev,'rev'),ord=sum(cur,'orders'),prevOrd=sum(prev,'orders'),ses=sum(cur,'sessions'),prevSes=sum(prev,'sessions');
    const aov=rev/ord,prevAov=prevRev/prevOrd,cr=ord/ses*100,prevCr=prevOrd/prevSes*100;
    const delta=(a,b)=>(a-b)/b*100;
    const K=[['Revenue',rev,fmt.money,delta(rev,prevRev),daily(period,0)],['Orders',ord,v=>fmt.num(v),delta(ord,prevOrd)],['Average order',aov,fmt.money,delta(aov,prevAov)],['Conversion',cr,v=>v.toFixed(2)+'%',delta(cr,prevCr)]];
    const kp=$('#kpis');kp.innerHTML='';
    K.forEach(([l,v,f,d],i)=>{const vEl=h('div',{class:'v'},f(0));kp.append(h('div',{class:'card kpi rv in'},h('span',{class:'eyebrow'},l),vEl,h('div',{class:'d '+(d>=0?'up':'down')},(d>=0?'▲ ':'▼ ')+Math.abs(d).toFixed(1)+'% vs previous '+period+' days')));countUp(vEl,v,{fmtFn:f,dur:1200})});
    const labels=Array.from({length:period},(_,i)=>{const d=new Date(end);d.setDate(end.getDate()-(period-1-i));return fmt.date(d)});
    Charts.line($('#rev'),{labels,series:[{name:'This period',data:daily(period,0)},{name:'Previous',data:daily(period,1),color:'#8fa7b8',dash:'3 4'}],fmtY:v=>'$'+fmt.compact(v),height:290});
    const by=(arr,key,keys)=>keys.map(k=>sum(arr.filter(r=>r[key]===k),'rev'));
    const chRev=by(cur,'ch',CHANNELS);Charts.bars($('#bych'),{labels:CHANNELS,data:chRev,fmtY:v=>'$'+fmt.compact(v),horizontal:true,height:210});
    const coRev=by(cur,'co',COLL),tot=sum(coRev.map(v=>({v})),'v');
    Charts.donut($('#donut'),{items:COLL.map((c,i)=>({v:coRev[i],color:Charts.PAL[i]})),size:160,center:{v:'$'+fmt.compact(rev),l:'revenue'}});
    $('#dleg').innerHTML=COLL.map((c,i)=>`<li><span><i style="background:${Charts.PAL[i]}"></i>${c}</span><span>${(coRev[i]/tot*100).toFixed(0)}%</span></li>`).join('');
    const wk=[0,0,0,0,0,0,0];cur.forEach(r=>wk[r.date.getDay()]+=r.orders);const order=[1,2,3,4,5,6,0];
    Charts.bars($('#wk'),{labels:order.map(i=>'SMTWTFS'[i]),data:order.map(i=>wk[i]),fmtY:v=>fmt.compact(v),height:210,highlight:order.map(i=>wk[i]).indexOf(Math.max(...wk))});
    // insights
    const ci=chRev.indexOf(Math.max(...chRev)),ki=coRev.indexOf(Math.max(...coRev));
    const dd=daily(period,0),bi=dd.indexOf(Math.max(...dd)),bd=new Date(end);bd.setDate(end.getDate()-(period-1-bi));
    const emailIdx=CHANNELS.indexOf('Email'),emRev=chRev[emailIdx];
    const ins=[`Revenue is <b>${fmt.money(rev)}</b>, ${Math.abs(delta(rev,prevRev)).toFixed(1)}% ${delta(rev,prevRev)>=0?'above':'below'} the previous ${period} days.`,
      chan==='All channels'?`<b>${CHANNELS[ci]}</b> leads at ${(chRev[ci]/rev*100).toFixed(0)}% of revenue; email contributes ${(emRev/rev*100).toFixed(0)}% from the smallest session base.`:`Filtered to <b>${chan}</b>: it accounts for ${fmt.money(rev)} of revenue in this window.`,
      `<b>${COLL[ki]}</b> is the strongest collection with ${(coRev[ki]/tot*100).toFixed(0)}% of revenue.`,
      `The best single day was <b>${fmt.date(bd)}</b> at ${fmt.money(Math.max(...dd))}.`,
      `Orders peak on <b>${['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'][wk.indexOf(Math.max(...wk))]}</b>; the quietest day is ${['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'][wk.indexOf(Math.min(...wk))]}.`];
    $('#insights').innerHTML=ins.map(t=>`<li>${t}</li>`).join('');
    table(cur);
  }
  function table(cur){
    const R2=rng(99);
    const tot=sum(cur,'rev');
    const data=PRODUCTS.map(([n,c,p],i)=>{const share=[.17,.13,.07,.12,.09,.12,.09,.05,.07,.09][i]*(.85+R2()*.3);const units=Math.round(tot*share/p);return{n,c,units,rev:units*p,price:p,ret:+(2+R2()*7).toFixed(1)}});
    data.sort((a,b)=>(typeof a[sortKey]==='string'?a[sortKey].localeCompare(b[sortKey]):a[sortKey]-b[sortKey])*sortDir);
    const cols=[['n','Piece'],['c','Collection'],['units','Units','r'],['price','Price','r'],['rev','Revenue','r'],['ret','Returns','r']];
    const t=$('#tbl');t.innerHTML='';
    t.append(h('thead',{},h('tr',{},cols.map(([k,l,a])=>h('th',{class:'sort '+(a||''),onclick:()=>{sortDir=sortKey===k?-sortDir:-1;sortKey=k;table(cur)}},l+(sortKey===k?(sortDir<0?' ↓':' ↑'):''))))));
    t.append(h('tbody',{},data.map(d=>h('tr',{},h('td',{},d.n),h('td',{class:'muted'},d.c),h('td',{class:'r tnum'},fmt.num(d.units)),h('td',{class:'r tnum'},fmt.money(d.price)),h('td',{class:'r tnum'},fmt.money(d.rev)),h('td',{class:'r tnum muted'},d.ret+'%')))));
  }
  $('#csv').onclick=()=>{const lines=['date,channel,collection,orders,revenue'];slice(period,0).forEach(r=>lines.push([fmt.iso(r.date),r.ch,r.co,r.orders,r.rev].join(',')));download('atelier-verrane-demo-'+period+'d.csv',lines.join('\n'),'text/csv');toast('Exported demo data')};
  render();
})();
