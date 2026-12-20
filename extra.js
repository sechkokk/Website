// 3D-наклон + блик для .glass-card (делегирование, работает и для динамических карточек)
(function(){
  if(matchMedia('(hover:none)').matches) return;
  let cur=null;
  const reset=c=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg');};
  document.addEventListener('mousemove',e=>{
    const c=e.target.closest&&e.target.closest('.glass-card');
    if(cur&&cur!==c) reset(cur);
    cur=c; if(!c) return;
    const r=c.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
    c.style.setProperty('--ry',((x-.5)*14)+'deg');
    c.style.setProperty('--rx',((.5-y)*14)+'deg');
    c.style.setProperty('--mx',(x*100)+'%');
    c.style.setProperty('--my',(y*100)+'%');
  });
  document.addEventListener('mouseleave',()=>{if(cur)reset(cur)});
})();
