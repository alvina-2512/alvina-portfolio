(function(){
  var nav=document.getElementById('nav'),b=document.getElementById('burger');
  b.addEventListener('click',function(){var o=nav.classList.toggle('open');b.setAttribute('aria-expanded',o)});
  nav.addEventListener('click',function(e){if(e.target.tagName==='A'){nav.classList.remove('open');b.setAttribute('aria-expanded','false')}});

  var root=document.documentElement;
  document.getElementById('theme').addEventListener('click',function(){
    var dark=root.getAttribute('data-theme')?root.getAttribute('data-theme')==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
    root.setAttribute('data-theme',dark?'light':'dark');
  });

  var t=document.getElementById('track');
  function step(d){var c=t.querySelector('.quote');t.scrollBy({left:d*(c.offsetWidth+20),behavior:'smooth'})}
  document.getElementById('prev').onclick=function(){step(-1)};
  document.getElementById('next').onclick=function(){step(1)};
  t.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){step(1)}if(e.key==='ArrowLeft'){step(-1)}});

  var cp=document.getElementById('copy'),em=document.getElementById('email');
  cp.addEventListener('click',function(){
    var txt=em.textContent;
    function sel(){var r=document.createRange();r.selectNodeContents(em);var s=getSelection();s.removeAllRanges();s.addRange(r);cp.textContent='Selected, press copy'}
    try{navigator.clipboard.writeText(txt).then(function(){cp.textContent='Copied';setTimeout(function(){cp.textContent='Copy email'},1800)},sel)}catch(e){sel()}
  });

  var links=[].slice.call(document.querySelectorAll('nav a'));
  var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting&&map[e.target.id]){links.forEach(function(a){a.classList.remove('on')});map[e.target.id].classList.add('on')}
    })},{rootMargin:'-45% 0px -50% 0px'});
    ['home','about','services','projects','experience','faq'].forEach(function(id){var s=document.getElementById(id);if(s)io.observe(s)});
  }

  /* motion */
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var prog=document.createElement('div');prog.className='progress';document.body.appendChild(prog);
  var hdr=document.querySelector('header'),tick=false;
  function onScroll(){
    var h=document.documentElement.scrollHeight-innerHeight;
    prog.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')';
    hdr.classList.toggle('scrolled',scrollY>8);tick=false;
  }
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

  var hero=document.querySelector('.hero');
  if(hero&&!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    var move=0;
    hero.addEventListener('pointermove',function(e){
      if(move)return;
      move=requestAnimationFrame(function(){
        var r=hero.getBoundingClientRect();
        var x=((e.clientX-r.left)/r.width-.5)*2;
        var y=((e.clientY-r.top)/r.height-.5)*2;
        hero.style.setProperty('--px',(x*12).toFixed(1)+'px');
        hero.style.setProperty('--py',(y*10).toFixed(1)+'px');
        move=0;
      });
    });
    hero.addEventListener('pointerleave',function(){hero.style.setProperty('--px','0px');hero.style.setProperty('--py','0px')});
  }

  if(!reduce&&'IntersectionObserver' in window){
    var sel='.head,.strip,.fact,.svc-card,.card,.col-title,.tl li,.quote,.t-head .arrows,.faq details,.big,.mail,.f-grid>div,.lede';
    var els=[].slice.call(document.querySelectorAll(sel)).filter(function(e){return !e.closest('.hero')});
    els.forEach(function(e){
      var sibs=[].slice.call(e.parentNode.children).filter(function(c){return c.matches(sel)});
      e.style.setProperty('--d',Math.min(sibs.indexOf(e),5)*0.09+'s');
      e.classList.add('rv');
    });
    var rio=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}
    })},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(e){rio.observe(e)});
  }
})();
