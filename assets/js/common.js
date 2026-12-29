/* LYCAN — shared helpers. No external dependencies. */
(function(){
  const src=document.currentScript.src, ROOT=src.replace(/assets\/js\/common\.js.*$/,'');
  window.ROOT=ROOT;
  const BRAND='LYCAN';
  const SAMPLES=[
    ['01-analytics-dashboard','Analytics dashboard'],['02-internal-tool','Internal tool'],['03-booking-app','Booking app'],
    ['04-lead-pipeline','Lead pipeline'],['05-support-chatbot','Support chatbot'],['06-market-intelligence','Market intelligence'],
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
      h('a',{class:'brand',href:ROOT+'index.html','aria-label':BRAND+' — collection home'},h('span',{class:'mark'})),
      h('nav',{class:'crumbs','aria-label':'Breadcrumb'},
        h('a',{href:ROOT+'index.html#'+(kind==='blog'?'top':'tools'),class:'hide-m'},kind==='blog'?'Articles':'AI tools'),
        h('span',{class:'hide-m faint'},'/'),
        h('b',{},title)),
      h('span',{class:'badge'},kind==='blog'?'Article':'Demo'));
    b.prepend(bar);
    if(kind==='sample'&&num){
      const i=SAMPLES.findIndex(s=>s[0].startsWith(num)),p=SAMPLES[i-1],n=SAMPLES[i+1];
      const foot=h('footer',{class:'pager'},
        p?h('a',{href:'../'+p[0]+'/index.html'},h('small',{},'← Previous'),h('span',{class:'t'},p[1])):h('a',{href:ROOT+'index.html#tools'},h('small',{},'← Back'),h('span',{class:'t'},'All AI tools')),
        n?h('a',{href:'../'+n[0]+'/index.html',style:{textAlign:'right'}},h('small',{},'Next →'),h('span',{class:'t'},n[1])):h('a',{href:ROOT+'pipelines/index.html',style:{textAlign:'right'}},h('small',{},'Next →'),h('span',{class:'t'},'Company pipelines')));
      b.append(foot);
    }
  }
  function reveal(){
    const els=$$('.rv:not(.in)');
    if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return}
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const t=e.target;t.classList.add('in');io.unobserve(t);setTimeout(()=>t.classList.add('free'),1500)}}),{threshold:0,rootMargin:'0px 0px -6% 0px'});
    els.forEach(e=>io.observe(e));
  }
  window.reveal=reveal;
  document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.card');if(c){const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')}},{passive:true});
  /* ---------- cinematic opening: 3D model, unmasking headline, fly-through word ---------- */
  const SHOW={'01':['operations','NUMBERS'],'02':['crates','STOCK'],'03':['calendar','BOOKED'],'04':['funnel','LEADS'],'05':['chat','ANSWERS'],'06':['lens','MARKET'],'07':['cards','CONTENT'],'08':['page','CLEAN'],'09':['nodes','FLOW'],'10':['puzzle','SOLVED'],p:['chevrons','MOTION']};
  function opening(){
    const b=document.body,hero=$('.s-hero'),cfg=SHOW[b.dataset.num||(b.dataset.kind==='pipelines'?'p':'')];if(!hero||!cfg)return;
    const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,tool=hero.nextElementSibling;tool.id=tool.id||'tool';const target='#'+tool.id;
    const copy=h('div',{});copy.append(...hero.childNodes);
    copy.append(h('div',{class:'go'},h('a',{class:'btn main',href:target,onclick:e=>{e.preventDefault();const y=tool.getBoundingClientRect().top+scrollY-90;scrollTo({top:y,behavior:'instant'})}},'Try it now'),h('a',{class:'btn',href:ROOT+'index.html#contact'},'Build one for me')));
    hero.append(copy,h('div',{class:'m3','data-model':cfg[0],'data-ramp':'1','aria-hidden':'true'}));hero.classList.add('open');
    /* unmask the headline word by word */
    const t=$('.display',hero);if(t&&!calm){t.setAttribute('aria-label',t.textContent);let i=0;const cut=n=>[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(' ');return}const o=h('span',{class:'wd','aria-hidden':'true'},h('span',{class:n.classList.contains('gold')?'gold':''},w));o.firstChild.style.setProperty('--i',i++);f.append(o)});c.replaceWith(f)}else if(c.nodeType===1)cut(c)});cut(t)}
    if(!calm){const c=h('div',{class:'curtain','aria-hidden':'true'},['--c','--m','--y','--m','--c'].map((k,i)=>h('i',{style:'--i:'+i+';--k:var('+k+')'})));b.append(c);setTimeout(()=>c.remove(),1500);
      /* the word is a window onto footage; scrolling flies through it */
      const num=b.dataset.num,v=h('video',{muted:true,loop:true,playsinline:true,preload:'metadata',src:ROOT+(num?'snippets/web-'+num+'.webm':'films/reel-h.mp4'),poster:ROOT+(num?'snippets/web-'+num+'.jpg':'films/reel-h.jpg')});v.muted=true;
      const word=h('b',{},cfg[1]),sec=h('div',{class:'through','aria-hidden':'true'},h('div',{class:'pin'},v,h('div',{class:'tint'}),h('div',{class:'plate'},word)));hero.after(sec);const fit=()=>{sec.style.setProperty('--fs','100px');sec.style.setProperty('--fs',Math.min(innerHeight*.62,100*innerWidth*.9/word.offsetWidth).toFixed(1)+'px')};fit();addEventListener('resize',fit);document.fonts&&document.fonts.ready.then(fit);
      let on=false,last=scrollY,rate=1;
      const run=()=>{if(!on)return;const r=sec.getBoundingClientRect(),p=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight))),e=Math.min(1,p/.72);
        sec.style.setProperty('--z',(1+Math.pow(e,4.2)*26).toFixed(3));sec.style.setProperty('--plate',(1-Math.max(0,Math.min(1,(p-.5)/.2))).toFixed(3));sec.style.setProperty('--dark',Math.max(0,Math.min(1,(p-.8)/.2)).toFixed(3));
        const d=Math.abs(scrollY-last);last=scrollY;const want=Math.min(3.5,1+d*.07);rate+=(want-rate)*(want>rate?.25:.06);const q=Math.round(rate*10)/10;if(v.playbackRate!==q)v.playbackRate=q;requestAnimationFrame(run)};
      new IntersectionObserver(([x])=>{on=x.isIntersecting;if(on){v.play().catch(()=>{});run()}else v.pause()}).observe(sec)}
    /* the 3D world behind the page */
    b.prepend(h('canvas',{id:'world','aria-hidden':'true'}));
    ['vendor/three.min.js','js/neon.js','js/world.js'].forEach(f=>{const e=document.createElement('script');e.src=ROOT+f+'?v=6';e.async=false;document.head.append(e)});
  }
  document.documentElement.classList.add('js');
  const init=()=>{if(document.body.dataset.chrome!=='off')chrome();opening();reveal()};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
