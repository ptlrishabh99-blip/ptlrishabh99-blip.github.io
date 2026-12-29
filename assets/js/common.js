/* LYCAN — shared helpers. No external dependencies. */
(function(){
  const src=document.currentScript.src, ROOT=src.replace(/assets\/js\/common\.js.*$/,'');
  window.ROOT=ROOT;
  const BRAND='LYCAN';
  const SAMPLES=[
    ['01-analytics-dashboard','Analytics dashboard'],['02-internal-tool','Internal tool'],['03-booking-app','Booking app'],
    ['04-lead-pipeline','Lead pipeline'],['05-support-chatbot','Support concierge'],['06-market-intelligence','Market intelligence'],
    ['07-content-engine','Content engine'],['08-data-and-invoices','Data & invoices'],['09-process-map','Process map'],['10-problem-solver','Problem solver']];
  window.SAMPLES=SAMPLES;

  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  window.$=$;window.$$=$$;
  window.h=function(tag,attrs,...kids){
    const e=document.createElement(tag);
    for(const k in (attrs||{})){const v=attrs[k];if(v==null||v===false)continue;
      if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);
      else if(k==='style'&&typeof v==='object')Object.assign(e.style,v);else e.setAttribute(k,v===true?'':v)}
    kids.flat(9).forEach(c=>{if(c==null||c===false)return;e.append(c.nodeType?c:document.createTextNode(c))});return e};
  window.esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.fmt={
    money:(n,d=0)=>(n<0?'-':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}),
    num:(n,d=0)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}),
    pct:(n,d=1)=>(n>=0?'+':'')+n.toFixed(d)+'%',
    compact:n=>Math.abs(n)>=1e6?(n/1e6).toFixed(1)+'M':Math.abs(n)>=1e3?(n/1e3).toFixed(1)+'k':String(Math.round(n)),
    date:d=>new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric'}),
    iso:d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  };
  window.store={
    get(k,d){try{const v=localStorage.getItem('lycan:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
    set(k,v){try{localStorage.setItem('lycan:'+k,JSON.stringify(v))}catch(e){}},
    del(k){try{localStorage.removeItem('lycan:'+k)}catch(e){}}};
  window.rng=function(seed){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
  window.toast=function(msg){let host=$('.toast-host');if(!host){host=h('div',{class:'toast-host','aria-live':'polite'});document.body.append(host)}
    const t=h('div',{class:'toast'},msg);host.append(t);setTimeout(()=>{t.style.transition='opacity .5s';t.style.opacity=0;setTimeout(()=>t.remove(),500)},2600)};
  window.countUp=function(el,to,{dur=1600,fmtFn=v=>Math.round(v).toLocaleString('en-US')}={}){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){el.textContent=fmtFn(to);return}
    const from=+el.dataset.v||0,t0=performance.now();el.dataset.v=to;
    (function f(t){const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,4);el.textContent=fmtFn(from+(to-from)*e);if(p<1)requestAnimationFrame(f)})(t0)};
  window.download=function(name,text,type='text/plain'){const a=h('a',{href:URL.createObjectURL(new Blob([text],{type})),download:name});document.body.append(a);a.click();a.remove()};

  function chrome(){
    const b=document.body, kind=b.dataset.kind||'sample', title=b.dataset.title||document.title, num=b.dataset.num;
    const bar=h('header',{class:'topbar'},
      h('a',{class:'brand',href:ROOT+'index.html','aria-label':BRAND+' — collection home'},h('span',{class:'mark'}),h('span',{},BRAND)),
      h('nav',{class:'crumbs','aria-label':'Breadcrumb'},
        h('a',{href:ROOT+'index.html#'+(kind==='sample'?'samples':kind==='pipelines'?'pipelines':kind==='blog'?'journal':'top'),class:'hide-m'},kind==='sample'?'Samples':kind==='pipelines'?'Pipelines':kind==='blog'?'Journal':'Collection'),
        h('span',{class:'hide-m faint'},'/'),
        h('b',{},(num?num+' · ':'')+title)),
      h('span',{class:'badge'},'Concept sample'));
    b.prepend(bar);
    if(kind==='sample'&&num){
      const i=SAMPLES.findIndex(s=>s[0].startsWith(num)),p=SAMPLES[i-1],n=SAMPLES[i+1];
      const foot=h('footer',{class:'pager'},
        p?h('a',{href:'../'+p[0]+'/index.html'},h('small',{},'← Previous'),h('span',{class:'t'},p[0].slice(0,2)+' · '+p[1])):h('a',{href:ROOT+'index.html#samples'},h('small',{},'← Collection'),h('span',{class:'t'},'All samples')),
        n?h('a',{href:'../'+n[0]+'/index.html',style:{textAlign:'right'}},h('small',{},'Next →'),h('span',{class:'t'},n[0].slice(0,2)+' · '+n[1])):h('a',{href:ROOT+'pipelines/index.html',style:{textAlign:'right'}},h('small',{},'Next →'),h('span',{class:'t'},'Company pipelines')));
      b.append(foot);
    }
  }
  function reveal(){
    const els=$$('.rv:not(.in)');
    if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return}
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -4% 0px'});
    els.forEach(e=>io.observe(e));
  }
  window.reveal=reveal;
  document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.card');if(c){const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')}},{passive:true});
  const init=()=>{if(document.body.dataset.chrome!=='off')chrome();reveal()};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
