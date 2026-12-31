{
const $=i=>document.getElementById(i),grid=$('grid'),reel=$('reel');
if(grid){
  let type='';const chips=[...document.querySelectorAll('#chips button')];
  const run=()=>{const q=($('q')?.value||'').trim().toLowerCase();let n=0;for(const a of grid.children){const ok=(!type||a.dataset.type===type)&&a.dataset.find.includes(q);a.hidden=!ok;n+=ok}if(grid.children.length)$('note').hidden=n>0};
  $('q')?.addEventListener('input',run);
  for(const c of chips)c.onclick=()=>{type=c.dataset.t;for(const x of chips)x.setAttribute('aria-pressed',x===c);run()};
}
if(reel&&$('next')){
  const n=reel.children.length,at=()=>Math.round(reel.scrollLeft/(reel.clientWidth||1));
  const go=d=>reel.scrollTo({left:(at()+d)*reel.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  reel.onscroll=()=>$('count').textContent='Photo '+(at()+1)+' of '+n;$('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);
  reel.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(d)}};
}
}
