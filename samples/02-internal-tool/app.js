(function(){
  const CATS=['Seating','Tables','Lighting','Storage','Textiles'];
  const DEMO=[
   ['Aldous lounge chair','HW-1001','Seating',14,6,820,2150,'A-01'],['Perrin dining chair','HW-1002','Seating',38,16,210,590,'A-02'],['Soren bench, oak','HW-1003','Seating',5,6,340,980,'A-03'],
   ['Marlowe sofa, three seat','HW-1004','Seating',3,4,1450,3900,'B-01'],['Veda dining table','HW-2001','Tables',6,3,880,2400,'B-04'],['Linden side table','HW-2002','Tables',22,8,120,360,'B-05'],
   ['Corvin console','HW-2003','Tables',0,3,540,1480,'B-06'],['Halden coffee table','HW-2004','Tables',9,4,310,890,'B-07'],['Ember table lamp','HW-3001','Lighting',31,12,95,290,'C-01'],
   ['Lumen floor lamp','HW-3002','Lighting',11,6,210,640,'C-02'],['Opal pendant','HW-3003','Lighting',4,6,260,780,'C-03'],['Cade bookcase','HW-4001','Storage',7,3,610,1690,'D-01'],
   ['Rowan sideboard','HW-4002','Storage',2,3,720,1980,'D-02'],['Pell wall shelf','HW-4003','Storage',45,15,48,140,'D-03'],['Mirren wool throw','HW-5001','Textiles',60,20,34,110,'E-01'],
   ['Sable linen cushion','HW-5002','Textiles',84,30,12,48,'E-02'],['Aria wool rug, large','HW-5003','Textiles',8,4,390,1150,'E-03'],['Noor velvet curtain pair','HW-5004','Textiles',13,6,86,260,'E-04']
  ].map((r,i)=>({id:'i'+i,name:r[0],sku:r[1],cat:r[2],qty:r[3],re:r[4],cost:r[5],price:r[6],loc:r[7]}));
  let items=store.get('inv',null)||JSON.parse(JSON.stringify(DEMO)),q='',cat='All',low=false,sk='name',sd=1,editing=null,flash=null;
  const save=()=>store.set('inv',items);
  const status=i=>i.qty===0?['out','Out']:i.qty<=i.re?['low','Reorder']:['ok','In stock'];
  const catsEl=$('#cats');
  ['All',...CATS].forEach(c=>catsEl.append(h('button',{class:'chip'+(c==='All'?' on':''),'data-c':c,onclick:()=>{cat=c;$$('#cats .chip').forEach(x=>x.classList.toggle('on',x.dataset.c===c));render()}},c)));
  CATS.forEach(c=>$('#f_cat').append(h('option',{},c)));
  $('#q').oninput=e=>{q=e.target.value.toLowerCase();render()};
  $('#lowonly').onchange=e=>{low=e.target.checked;render()};
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('#q').focus()}});
  function view(){
    let a=items.filter(i=>(cat==='All'||i.cat===cat)&&(!low||i.qty<=i.re)&&(!q||(i.name+i.sku+i.loc).toLowerCase().includes(q)));
    a.sort((x,y)=>{const A=x[sk],B=y[sk];return(typeof A==='string'?A.localeCompare(B):A-B)*sd});return a}
  function sums(){
    const val=items.reduce((s,i)=>s+i.qty*i.cost,0),ret=items.reduce((s,i)=>s+i.qty*i.price,0),lowN=items.filter(i=>i.qty>0&&i.qty<=i.re).length,out=items.filter(i=>!i.qty).length;
    const el=$('#sums');el.innerHTML='';
    [['Pieces on hand',fmt.num(items.reduce((s,i)=>s+i.qty,0)),items.length+' lines'],['Stock value (cost)',fmt.money(val),'at unit cost'],['Retail value',fmt.money(ret),'at list price'],['Needs attention',lowN+out,out+' out · '+lowN+' to reorder']]
     .forEach(([l,v,d])=>el.append(h('div',{class:'card kpi'},h('span',{class:'eyebrow'},l),h('div',{class:'v'},v),h('div',{class:'d'},d))));
  }
  function render(){
    sums();const a=view(),t=$('#tbl');t.innerHTML='';
    const cols=[['name','Piece'],['cat','Category'],['loc','Location'],['qty','On hand'],['re','Reorder at','r'],['price','Price','r'],['st','Status']];
    t.append(h('thead',{},h('tr',{},cols.map(([k,l,al])=>h('th',{class:(k==='st'?'':'sort ')+(al||''),onclick:k==='st'?null:()=>{sd=sk===k?-sd:1;sk=k;render()}},l+(sk===k?(sd>0?' ↑':' ↓'):''))),h('th',{}))));
    const body=h('tbody',{});
    a.forEach(i=>{const [c,l]=status(i);
      body.append(h('tr',{class:flash===i.id?'flash':''},
        h('td',{},h('div',{},i.name),h('div',{class:'sku'},i.sku)),h('td',{class:'muted'},i.cat),h('td',{class:'muted mono'},i.loc||'—'),
        h('td',{},h('span',{class:'qty'},h('button',{'aria-label':'Decrease '+i.name,onclick:()=>adj(i,-1)},'−'),h('b',{class:'tnum'},i.qty),h('button',{'aria-label':'Increase '+i.name,onclick:()=>adj(i,1)},'+'))),
        h('td',{class:'r tnum muted'},i.re),h('td',{class:'r tnum'},fmt.money(i.price)),h('td',{},h('span',{class:'tag '+c},l)),
        h('td',{class:'act'},h('button',{class:'btn sm ghost',onclick:()=>open(i)},'Edit'))))});
    t.append(body);flash=null;
    if(!a.length)t.append(h('caption',{class:'empty'},'No pieces match. Try clearing the search.'));
    $('#count').textContent='Showing '+a.length+' of '+items.length+' lines';
  }
  function adj(i,d){i.qty=Math.max(0,i.qty+d);save();flash=i.id;render()}
  const dlg=$('#dlg'),F=k=>$('#f_'+k);
  function open(i){editing=i;const n=!i;
    $('#dlgEyebrow').textContent=n?'New piece':'Edit piece';$('#dlgTitle').textContent=n?'Add to the ledger':i.name;$('#del').style.display=n?'none':'';
    const v=i||{name:'',sku:'HW-'+(6000+items.length),cat:CATS[0],loc:'',qty:0,re:2,cost:0,price:0};
    F('name').value=v.name;F('sku').value=v.sku;F('cat').value=v.cat;F('loc').value=v.loc;F('qty').value=v.qty;F('re').value=v.re;F('cost').value=v.cost;F('price').value=v.price;
    dlg.showModal();}
  $('#add').onclick=()=>open(null);$('#cancel').onclick=()=>dlg.close();
  $('#form').onsubmit=e=>{
    const v={name:F('name').value.trim(),sku:F('sku').value.trim(),cat:F('cat').value,loc:F('loc').value.trim(),qty:+F('qty').value,re:+F('re').value,cost:+F('cost').value,price:+F('price').value};
    if(editing){Object.assign(editing,v);flash=editing.id;toast('Saved '+v.name)}else{const n={id:'i'+Date.now(),...v};items.unshift(n);flash=n.id;toast('Added '+v.name)}
    save();render()};
  $('#del').onclick=()=>{items=items.filter(i=>i!==editing);save();dlg.close();render();toast('Piece removed')};
  $('#reset').onclick=()=>{items=JSON.parse(JSON.stringify(DEMO));save();render();toast('Demo data restored')};
  $('#export').onclick=()=>{download('hollis-ward-inventory-demo.csv',['name,sku,category,location,on_hand,reorder_at,unit_cost,price',...view().map(i=>[i.name,i.sku,i.cat,i.loc,i.qty,i.re,i.cost,i.price].map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(','))].join('\n'),'text/csv')};
  render();
})();
