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
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var prog=document.createElement('div');prog.className='progress';document.body.appendChild(prog);
  var hdr=document.querySelector('header'),tick=false;
  function onScroll(){
    var h=document.documentElement.scrollHeight-innerHeight;
    prog.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')';
    hdr.classList.toggle('scrolled',scrollY>8);tick=false;
  }
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

  var hero=document.querySelector('.hero');
  var spotlight=document.getElementById('heroSpotlight');
  if(hero&&!reduce&&fine){
    var move=0;
    hero.addEventListener('pointermove',function(e){
      if(move)return;
      move=requestAnimationFrame(function(){
        var r=hero.getBoundingClientRect();
        var x=((e.clientX-r.left)/r.width-.5)*2;
        var y=((e.clientY-r.top)/r.height-.5)*2;
        hero.style.setProperty('--px',(x*12).toFixed(1)+'px');
        hero.style.setProperty('--py',(y*10).toFixed(1)+'px');
        hero.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(2)+'%');
        hero.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(2)+'%');
        move=0;
      });
    });
    hero.addEventListener('pointerleave',function(){
      hero.style.setProperty('--px','0px');
      hero.style.setProperty('--py','0px');
      hero.style.setProperty('--mx','60%');
      hero.style.setProperty('--my','35%');
    });
  }

  /* hero canvas particles */
  var canvas=document.getElementById('heroCanvas');
  if(canvas && !reduce){
    var ctx=canvas.getContext('2d');
    var particles=[],W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,2),raf=0;
    function resize(){
      var r=hero.getBoundingClientRect();
      W=Math.floor(r.width);H=Math.floor(r.height);
      canvas.width=Math.floor(W*dpr);canvas.height=Math.floor(H*dpr);
      canvas.style.width=W+'px';canvas.style.height=H+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    function makeParticles(){
      var count=Math.max(28,Math.min(70,Math.floor(W*H/18000)));
      particles=[];
      for(var i=0;i<count;i++){
        particles.push({
          x:Math.random()*W,y:Math.random()*H,
          vx:(Math.random()-.5)*0.35,vy:(Math.random()-.5)*0.35,
          r:Math.random()*2.2+0.8,
          a:Math.random()*0.35+0.18
        });
      }
    }
    function draw(){
      ctx.clearRect(0,0,W,H);
      var accent=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#0d7d6f';
      var rgb=[13,125,111];
      if(accent.indexOf('#')===0){
        var hex=accent.replace('#','');
        if(hex.length===3) hex=hex.split('').map(function(c){return c+c}).join('');
        if(hex.length===6) rgb=[parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4,6),16)];
      }
      for(var i=0;i<particles.length;i++){
        var p=particles[i];
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<-20) p.x=W+20; if(p.x>W+20) p.x=-20;
        if(p.y<-20) p.y=H+20; if(p.y>H+20) p.y=-20;
        ctx.beginPath();
        ctx.fillStyle='rgba('+rgb[0]+','+rgb[1]+','+rgb[2]+','+p.a+')';
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fill();
      }
      for(var i=0;i<particles.length;i++){
        for(var j=i+1;j<particles.length;j++){
          var dx=particles[i].x-particles[j].x, dy=particles[i].y-particles[j].y;
          var dist=Math.sqrt(dx*dx+dy*dy);
          if(dist<130){
            ctx.strokeStyle='rgba('+rgb[0]+','+rgb[1]+','+rgb[2]+','+(0.12*(1-dist/130))+')';
            ctx.lineWidth=1;
            ctx.beginPath(); ctx.moveTo(particles[i].x,particles[i].y); ctx.lineTo(particles[j].x,particles[j].y); ctx.stroke();
          }
        }
      }
      raf=requestAnimationFrame(draw);
    }
    function initCanvas(){ resize(); makeParticles(); cancelAnimationFrame(raf); raf=requestAnimationFrame(draw); }
    initCanvas();
    var resizeTimer=0;
    addEventListener('resize',function(){ clearTimeout(resizeTimer); resizeTimer=setTimeout(initCanvas,150); });
    document.addEventListener('visibilitychange',function(){
      if(document.hidden){ cancelAnimationFrame(raf); }
      else { cancelAnimationFrame(raf); raf=requestAnimationFrame(draw); }
    });
  }

  /* magnetic buttons */
  if(!window.gsap && !reduce && fine){
    [].slice.call(document.querySelectorAll('.magnetic')).forEach(function(btn){
      btn.addEventListener('pointermove',function(e){
        var r=btn.getBoundingClientRect();
        var x=(e.clientX-r.left-r.width/2)*0.18;
        var y=(e.clientY-r.top-r.height/2)*0.18;
        btn.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';
      });
      btn.addEventListener('pointerleave',function(){ btn.style.transform=''; });
    });
  }

  /* service card glow follow */
  if(!reduce && fine){
    [].slice.call(document.querySelectorAll('.glow-card')).forEach(function(card){
      card.addEventListener('pointermove',function(e){
        var r=card.getBoundingClientRect();
        card.style.setProperty('--gx',((e.clientX-r.left))+'px');
        card.style.setProperty('--gy',((e.clientY-r.top))+'px');
      });
    });
  }

  /* project tilt */
  if(!window.gsap && !reduce && fine){
    [].slice.call(document.querySelectorAll('.tilt-card .art')).forEach(function(art){
      var card=art.closest('.tilt-card');
      card.addEventListener('pointermove',function(e){
        var r=art.getBoundingClientRect();
        var x=(e.clientX-r.left)/r.width - .5;
        var y=(e.clientY-r.top)/r.height - .5;
        art.style.transform='translateY(-8px) rotateX('+(-y*6).toFixed(2)+'deg) rotateY('+(x*6).toFixed(2)+'deg) scale(1.01)';
      });
      card.addEventListener('pointerleave',function(){ art.style.transform=''; });
    });
  }

  if(!window.gsap&&!reduce&&'IntersectionObserver' in window){
    var sel='.head,.fact,.svc-card,.card,.col-title,.tl li,.quote,.t-head .arrows,.faq details,.big,.mail,.f-grid>div,.about-grid .lede,.hero-metrics .metric';
    var els=[].slice.call(document.querySelectorAll(sel)).filter(function(e){return !e.closest('.hero')});
    els.forEach(function(e){
      var sibs=[].slice.call(e.parentNode.children).filter(function(c){return c.matches && c.matches(sel)});
      e.style.setProperty('--d',Math.min(Math.max(sibs.indexOf(e),0),6)*0.09+'s');
      e.classList.add('rv');
    });
    var rio=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}
    })},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(e){rio.observe(e)});
  }
})();

/* tools showcase: GSAP 3D ring */
(function(){
  var stage=document.querySelector('.stage');
  if(!stage||!window.gsap||!window.ScrollTrigger)return; /* grid stays as fallback */
  gsap.registerPlugin(ScrollTrigger);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',function(){
    var cards=gsap.utils.toArray('.tool',stage),ring=stage.querySelector('.ring'),picks=stage.querySelector('.picks');
    var n=cards.length,step=360/n,state={rot:-2*step},intro={p:0},timer,active=false,held=false,startX=null,startRot=0,moved=false;
    stage.classList.add('live');

    function render(){
      var R=Math.min(ring.offsetWidth*.38,400);
      cards.forEach(function(c,i){
        var a=(i*step+state.rot)*Math.PI/180,f=(Math.cos(a)+1)/2; /* 1 = front */
        gsap.set(c,{xPercent:-50,x:Math.sin(a)*R*intro.p,y:(1-intro.p)*120,
          scale:.62+.38*f,rotationY:-Math.sin(a)*35,transformPerspective:900,
          autoAlpha:(.25+.75*f*f)*intro.p,zIndex:Math.round(f*100)});
        var front=f>.95;
        c.classList.toggle('front',front);
        buttons[i].setAttribute('aria-pressed',front);
      });
    }
    function go(i){
      var target=-i*step,diff=gsap.utils.wrap(-180,180,target-state.rot);
      gsap.to(state,{rot:state.rot+diff,duration:1.2,ease:'expo.inOut',overwrite:true,onUpdate:render});
    }
    function current(){return ((Math.round(-state.rot/step)%n)+n)%n}
    function play(){
      if(timer)timer.kill();
      if(active&&!held)timer=gsap.delayedCall(2.6,function(){go(current()+1);play()});
    }
    function hold(v){held=v;play()}

    var buttons=cards.map(function(c,i){
      var b=document.createElement('button');b.type='button';b.textContent=c.querySelector('h3').textContent;
      b.onclick=function(){go(i)};picks.appendChild(b);
      c.onclick=function(){if(!moved)go(i)};
      return b;
    });

    ring.onpointerdown=function(e){startX=e.clientX;moved=false;gsap.killTweensOf(state);startRot=state.rot;hold(true)};
    function drag(e){
      if(startX===null)return;
      var d=e.clientX-startX;if(Math.abs(d)>5)moved=true;
      state.rot=startRot+d*.35;render();
    }
    function drop(){if(startX===null)return;startX=null;go(current());hold(false)}
    addEventListener('pointermove',drag);addEventListener('pointerup',drop);addEventListener('pointercancel',drop);

    stage.onpointerenter=function(e){if(e.pointerType==='mouse')hold(true)};
    stage.onpointerleave=function(e){if(e.pointerType==='mouse'&&startX===null)hold(false)};
    stage.onfocusin=function(e){if(e.target.matches(':focus-visible'))hold(true)};
    stage.onfocusout=function(){hold(false)};
    stage.onpointermove=function(e){
      var r=stage.getBoundingClientRect();
      gsap.to(stage,{'--lx':(e.clientX-r.left)+'px','--ly':(e.clientY-r.top)+'px',duration:.6,overwrite:'auto'});
    };

    render();
    gsap.to(intro,{p:1,duration:1.6,ease:'expo.out',onUpdate:render,scrollTrigger:{trigger:stage,start:'top 80%',once:true}});
    ScrollTrigger.create({trigger:stage,start:'top bottom',end:'bottom top',onToggle:function(t){active=t.isActive;play()}});
    addEventListener('resize',render);

    return function(){
      if(timer)timer.kill();picks.textContent='';stage.classList.remove('live');
      removeEventListener('pointermove',drag);removeEventListener('pointerup',drop);removeEventListener('pointercancel',drop);removeEventListener('resize',render);
      gsap.set(cards,{clearProps:'all'});
    };
  });
})();
