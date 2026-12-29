(function(){
  // reading progress
  const prog=document.getElementById('prog');
  if(prog)addEventListener('scroll',()=>{const d=document.documentElement,s=d.scrollTop/(d.scrollHeight-d.clientHeight||1);prog.style.width=Math.min(100,s*100)+'%'},{passive:true});
  const vid=document.getElementById('vid');
  if(vid){const v=vid.querySelector('video'),n=vid.dataset.n,M=window.BLOG_VIDEOS||{},probe=/[?&]probe/.test(location.search);
    const show=f=>{v.src='../videos/'+f;v.addEventListener('loadedmetadata',()=>vid.classList.remove('missing'),{once:true});v.addEventListener('error',()=>vid.classList.add('missing'),{once:true});v.load()};
    if(M[n])show(M[n].file);else if(probe)show(n+'.mp4')}
})();
