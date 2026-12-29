(function(){
  const SAMPLE=`Invoice,Vendor,Date,Amount,Status
INV-1001,  northwind supplies ltd ,2026-09-03,"$1,200.50",Paid
inv-1002,Northwind Supplies Ltd.,03/10/2026,USD 340,paid
INV-1003,BLUE HERON CATERING,"Sep 14, 2026","1.280,00",PENDING
INV-1004,Blue Heron Catering,14 Sep 2026,€ 95.5,Pending
INV-1005,Calloway  Print & Design,2026/09/21,"(150.00)",Credit
,,,,
INV-1006,calloway print & design,21.09.2026,2 450,OVERDUE
INV-1007,Fennick Logistics Inc,31/09/2026,780,Pending
INV-1008,Fennick Logistics,Oct 2 2026,"$1,075.00",Paid
INV-1002,Northwind Supplies Ltd.,03/10/2026,USD 340,paid
INV-1009,Larkin & Moore LLP,2026-10-05,,Pending
INV-1010,LARKIN & MOORE LLP,05-10-2026,"1,890.00 USD",overdue
INV-1011,Pellam Studio,tomorrow,320,Pending
INV-1012,Pellam Studio,2026-10-11,"$12,400",Disputed`;
  const OPTS=[['trim','Trim spaces and collapse repeats'],['vendor','Standardise vendor names and merge variants'],['dates','Parse dates to ISO format'],['amounts','Parse amounts and currencies'],['status','Standardise status labels'],['dupes','Remove duplicate invoices'],['empty','Drop empty rows']];
  const on=new Set(OPTS.map(o=>o[0]));
  OPTS.forEach(([k,l])=>$('#checks').append(h('label',{},h('input',{type:'checkbox',checked:true,onchange:e=>e.target.checked?on.add(k):on.delete(k)}),l)));
  $('#src').value=SAMPLE;$('#sample').onclick=()=>{$('#src').value=SAMPLE;run()};$('#clear').onclick=()=>{$('#src').value=''};
  function parseCSV(t){const rows=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;else if(c===','){r.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);rows.push(r);r=[];f=''}else f+=c}
    if(f||r.length){r.push(f);rows.push(r)}return rows}
  const MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
  function valid(y,m,d){const dt=new Date(y,m,d);return dt.getFullYear()===y&&dt.getMonth()===m&&dt.getDate()===d?dt:null}
  function parseDate(s,order){s=s.trim();if(!s)return null;let m;
    if(m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/))return valid(+m[1],m[2]-1,+m[3]);
    if(m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/)){const a=+m[1],b=+m[2];return order==='dmy'?valid(+m[3],b-1,a):valid(+m[3],a-1,b)}
    if(m=s.match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?,?\s+(\d{4})$/))return MON[m[2].toLowerCase()]!=null?valid(+m[3],MON[m[2].toLowerCase()],+m[1]):null;
    if(m=s.match(/^([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})$/))return MON[m[1].toLowerCase()]!=null?valid(+m[3],MON[m[1].toLowerCase()],+m[2]):null;
    return null}
  function parseAmt(s){s=s.trim();if(!s)return null;let cur='USD';
    if(/€|eur/i.test(s))cur='EUR';else if(/£|gbp/i.test(s))cur='GBP';
    let neg=/^\(.*\)$/.test(s)||/^-/.test(s);let n=s.replace(/[^\d.,\s]/g,'').trim();if(!n)return null;
    n=n.replace(/\s/g,'');
    if(/,\d{1,2}$/.test(n)&&!/\.\d{1,2}$/.test(n))n=n.replace(/\./g,'').replace(',','.');else n=n.replace(/,/g,'');
    const v=parseFloat(n);return isNaN(v)?null:{v:neg?-v:v,cur}}
  const SUF=/\b(ltd|limited|inc|llc|llp|co|corp|company)\.?$/i;
  const keyV=s=>s.toLowerCase().replace(/[.,]/g,'').replace(/\s+/g,' ').trim().replace(SUF,'').trim();
  const title=s=>s.toLowerCase().replace(/(^|[\s&-])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(Llp|Llc)\b/g,x=>x.toUpperCase());
  const STAT={paid:'Paid',pending:'Pending',overdue:'Overdue',credit:'Credit',disputed:'Disputed'};
  let CLEAN=[];
  function run(){
    const raw=parseCSV($('#src').value.replace(/^\uFEFF/,'')),order=$('#df').value,taxr=+$('#tax').value/100;
    if(raw.length<2){$('#log').innerHTML='<li class="empty">Paste a CSV with a header row first.</li>';return}
    const hd=raw[0].map(x=>x.trim().toLowerCase()),ix=n=>hd.indexOf(n);
    const I={inv:ix('invoice'),ven:ix('vendor'),dat:ix('date'),amt:ix('amount'),sta:ix('status')};
    const stats={trim:0,vendor:0,dates:0,amounts:0,status:0,dupes:0,empty:0,flagged:0},vmap={};
    let rows=raw.slice(1).map((r,n)=>({n:n+2,inv:r[I.inv]??'',ven:r[I.ven]??'',dat:r[I.dat]??'',amt:r[I.amt]??'',sta:r[I.sta]??'',flags:[],ch:{}}));
    const before=rows.length;
    if(on.has('empty')){const l=rows.length;rows=rows.filter(r=>[r.inv,r.ven,r.dat,r.amt,r.sta].some(x=>x.trim()));stats.empty=l-rows.length}
    rows.forEach(r=>{
      if(on.has('trim'))['inv','ven','dat','amt','sta'].forEach(k=>{const v=r[k].replace(/\s+/g,' ').trim();if(v!==r[k]){stats.trim++;r[k]=v}});
      r.inv=on.has('trim')||true?r.inv.toUpperCase():r.inv;
      if(on.has('vendor')&&r.ven){const k=keyV(r.ven);if(!vmap[k])vmap[k]=title(r.ven.replace(/\.$/,'').replace(SUF,m=>m).trim());
        const best=vmap[k];if(r.ven!==best){stats.vendor++;r.ch.ven=r.ven}r.ven=best}
      if(on.has('dates')){const d=parseDate(r.dat,order);if(d){const iso=fmt.iso(d);if(iso!==r.dat){stats.dates++;r.ch.dat=r.dat}r.dat=iso}else{r.flags.push(r.dat?'unreadable date':'missing date');stats.flagged++}}
      if(on.has('amounts')){const a=parseAmt(r.amt);if(a){const v=a.v.toFixed(2);if(v!==r.amt||a.cur!=='USD'){stats.amounts++;r.ch.amt=r.amt}r.val=a.v;r.cur=a.cur}else{r.flags.push('missing amount');stats.flagged++;r.val=null;r.cur='USD'}}else{r.val=parseFloat(r.amt)||null;r.cur='USD'}
      if(on.has('status')){const s=STAT[r.sta.toLowerCase()];if(s){if(s!==r.sta){stats.status++;r.ch.sta=r.sta}r.sta=s}else if(r.sta){r.flags.push('unknown status')}else r.flags.push('missing status')}
    });
    if(on.has('dupes')){const seen=new Set();rows=rows.filter(r=>{const k=r.inv+'|'+r.ven.toLowerCase()+'|'+r.val;if(seen.has(k)){stats.dupes++;return false}seen.add(k);return true})}
    CLEAN=rows;
    const L=[[stats.empty,'empty rows removed',''],[stats.dupes,'duplicate invoices removed','Same invoice number, vendor and amount.'],[stats.vendor,'vendor names standardised',Object.keys(vmap).length+' distinct vendors remain.'],[stats.dates,'dates converted to ISO','Ambiguous formats follow “'+(order==='dmy'?'day first':'month first')+'”.'],[stats.amounts,'amounts parsed','Symbols, brackets and European decimals handled.'],[stats.status,'status labels standardised',''],[stats.trim,'cells trimmed',''],[stats.flagged,'fields flagged for review','Never guessed; check the highlighted rows.']];
    $('#log').innerHTML=L.map(([n,t,s])=>`<li class="${n?'':'zero'}"><b>${n}</b><span>${t}${s?`<small>${s}</small>`:''}</span></li>`).join('');
    $('#rows').textContent=before+' rows in → '+rows.length+' out';
    table(taxr);
  }
  function table(taxr){
    const t=$('#out');t.innerHTML='';
    t.append(h('thead',{},h('tr',{},['Invoice','Vendor','Date','Amount','Currency','Status','Review'].map((x,i)=>h('th',{class:i===3?'r':''},x)))));
    const chg=(r,k,v)=>r.ch[k]!=null?h('span',{class:'chg',title:'was: '+r.ch[k]},v):v;
    t.append(h('tbody',{},CLEAN.map(r=>h('tr',{class:r.flags.length?'flag':''},h('td',{class:'mono'},r.inv),h('td',{},chg(r,'ven',r.ven)),h('td',{class:'tnum'},chg(r,'dat',r.dat||'—')),h('td',{class:'r tnum'},r.val==null?'—':chg(r,'amt',fmt.num(r.val,2))),h('td',{class:'muted'},r.cur),h('td',{},r.sta||'—'),h('td',{class:'bad-c'},r.flags.join(', ')||'')))));
    const ok=CLEAN.filter(r=>r.val!=null),usd=ok.filter(r=>r.cur==='USD'),sub=usd.reduce((s,r)=>s+r.val,0),other=ok.filter(r=>r.cur!=='USD');
    const open=usd.filter(r=>/Pending|Overdue|Disputed/.test(r.sta)).reduce((s,r)=>s+r.val,0),overdue=usd.filter(r=>r.sta==='Overdue').reduce((s,r)=>s+r.val,0);
    const flagged=CLEAN.filter(r=>r.flags.length).length;
    $('#flagn').textContent=flagged+' row'+(flagged===1?'':'s')+' to review';$('#flagn').className='chip'+(flagged?' on':'');
    const S=$('#sums');S.innerHTML='';
    [['Invoices processed',CLEAN.length,flagged+' flagged'],['Subtotal · USD',fmt.money(sub,2),other.length?other.length+' non-USD row'+(other.length>1?'s':'')+' excluded':'all rows in USD'],['Tax at '+(taxr*100).toFixed(1)+'%',fmt.money(sub*taxr,2),'illustrative; not tax advice'],['Open · USD',fmt.money(open,2),fmt.money(overdue,2)+' overdue']].forEach(([l,v,d])=>S.append(h('div',{class:'card kpi'},h('span',{class:'eyebrow'},l),h('div',{class:'v'},v),h('div',{class:'d'},d))));
    bars('#byv',Object.entries(usd.reduce((a,r)=>(a[r.ven]=(a[r.ven]||0)+r.val,a),{})).sort((a,b)=>b[1]-a[1]));
    bars('#bys',Object.entries(usd.reduce((a,r)=>(a[r.sta||'None']=(a[r.sta||'None']||0)+r.val,a),{})).sort((a,b)=>b[1]-a[1]));
    $('#dl').disabled=!CLEAN.length;
  }
  function bars(sel,e){const el=$(sel);el.innerHTML='';const mx=Math.max(1,...e.map(x=>Math.abs(x[1])));e.forEach(([k,v])=>el.append(h('div',{class:'vrow'},h('span',{},k),h('span',{class:'b'},h('i',{})),h('span',{},fmt.money(v,2)))));
    requestAnimationFrame(()=>requestAnimationFrame(()=>$$('.b i',el).forEach((b,i)=>b.style.width=Math.max(2,Math.abs(e[i][1])/mx*100)+'%')))}
  $('#run').onclick=run;$('#tax').oninput=()=>CLEAN.length&&table(+$('#tax').value/100);
  $('#dl').onclick=()=>{const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';download('invoices-cleaned-demo.csv',['invoice,vendor,date,amount,currency,status,review',...CLEAN.map(r=>[r.inv,r.ven,r.dat,r.val==null?'':r.val.toFixed(2),r.cur,r.sta,r.flags.join('; ')].map(q).join(','))].join('\n'),'text/csv');toast('Cleaned CSV downloaded')};
  run();
})();
