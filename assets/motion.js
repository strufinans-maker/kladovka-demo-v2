(() => {
  const one = sel => document.querySelector(sel);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = one('.hero-photo');
  const stamp = one('.print');
  function positionStamp(){
    const w = hero.clientWidth, h = hero.clientHeight;
    const k = Math.max(w/1536, h/1024);
    const [x, y] = getComputedStyle(hero.querySelector('img')).objectPosition.split(' ').map(parseFloat);
    stamp.style.left = (517*k + (w-1536*k)*x/100)+'px';
    stamp.style.top = (650*k + (h-1024*k)*y/100)+'px';
    stamp.style.width = 290*k+'px';
  }
  const town = one('#town'), play = one('.playback'), words = document.querySelectorAll('.journey h2 span');
  const truck = one('#truck'), shutter = one('#shutter'), box = one('#load');
  const move = (el,t) => el.setAttribute('transform',t);
  const shift = (x,y) => 'translate('+x+' '+y+')';
  const ease = (x,a,b) => { const v=Math.min(1,Math.max(0,(x-a)/(b-a))); return v*v*(3-2*v); };
  const duration=10;
  let time=0, previous=0, frame=0, inView=false, playing=!reduced.matches, span=1200;
  function draw(t) {
    const out=ease(t,1.1,4.25), back=ease(t,6.25,9.1);
    const x=318+510*(out-back);
    const speed=Math.sin(Math.PI*(out+back));
    const face=1-2*ease(t,4.24,4.58);
    const focus=x+(x-575)*.27;
    const left=Math.min(1200-span,Math.max(0,focus-span/2));
    town.setAttribute('viewBox',[left,0,span,330].join(' '));
    move(one('#sky'),shift(t*6+left*.19,0));
    move(one('#skyline'),shift((left-(1200-span)/2)*.14,0));
    move(truck,shift(x,294)+' scale('+face+' 1)');
    move(one('#chassis text'),face<0?'translate(-60 0) scale(-1 1)':'scale(1)');
    move(one('#chassis'),shift(0,1.6*Math.sin(x*.092)*speed));
    for(const id of ['#rim1','#rim2']) move(one(id),'rotate('+((out+back)*1720)+')');
    const door=ease(t,3.52,4.32)-ease(t,4.97,5.26)+ease(t,5.53,5.87)-ease(t,6.45,7.13);
    move(shutter,shift(0,-115*door));
    let k,px,py,scale;
    if(t<4.35){
      k=ease(t,.16,1.05); px=180+52*k; py=250-8*k; scale=1-ease(k,.74,1);
    }else if(t<7.6){
      k=ease(t,4.54,4.99)-ease(t,5.88,6.32);
      px=912+72*k;py=242+8*k;scale=ease(k,0,.25)*(1-ease(t,5.04,5.25)+ease(t,5.63,5.86));
    }else{
      k=ease(t,9.06,9.9); px=400-155*k;py=242+8*k;scale=ease(k,0,.2);
    }
    move(box,shift(px,py-(t>7.6?123:42)*Math.sin(k*Math.PI))+' scale('+scale+')');
    if(t>7.6 && box.previousElementSibling!==truck)truck.after(box);
    if(t<=7.6 && box.nextElementSibling!==truck)truck.before(box);
    const active=t<3.94?0:t<6.15?1:2;
    words.forEach((word,i)=>word.classList.toggle('current',active===i));
    one('.track div').style.transform='scaleX('+t/duration+')';
  }
  function fit() {
    positionStamp();
    span=Math.min(1200,330*town.clientWidth/town.clientHeight);
    draw(time);
  }
  window.addEventListener('resize',fit,{passive:true});
  fit();
  window.addEventListener('load',fit,{once:true});
  if ('ResizeObserver' in window){
    const sizing=new ResizeObserver(fit);
    sizing.observe(hero);
    sizing.observe(town);
  }
  function updateButton() {
    const replay=time>=duration;
    play.setAttribute('aria-label',playing?'Пауза':replay?'Повторить поездку':'Запустить поездку');
    one('.playback path').setAttribute('d',playing?'M6 4h4v16H6zm8 0h4v16h-4z':replay?'M12 4a8 8 0 1 1-7.8 10h2.6A5.5 5.5 0 1 0 8 8l3 3H3V3l3.2 3.2A8 8 0 0 1 12 4Z':'M6 3 21 12 6 21Z');
  }
  function tick(now) {
    if(previous)time=Math.min(duration,time+Math.min(80,now-previous)/1000);
    previous=now;
    draw(time);
    if(time>=duration){ playing=false; updateButton(); frame=0; return; }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame); previous=0;
    if(inView && playing && !document.hidden) frame=requestAnimationFrame(tick);
    updateButton();
  }
  play.addEventListener('click',()=>{
    if(time>=duration){time=0;draw(0);}
    playing=!playing;
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>{ if(reduced.matches){playing=false;sync();} });
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      inView=entries[0].intersectionRatio>=.32;
      sync();
    },{threshold:[0,.32]}).observe(town);
  }else{inView=true;sync();}
  sync();
  one('.calc-box').addEventListener('change',()=>{
    const total=one('.estimate-price');
    if(!reduced.matches && total.animate)total.animate([{transform:'translateY(6px)',opacity:.45},{transform:'translateY(-2px)'},{transform:'none',opacity:1}],{duration:355,easing:'ease-out'});
  });
})();