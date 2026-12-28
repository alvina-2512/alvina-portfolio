/* site-wide motion, built on GSAP */
(function(){
  if(!window.gsap||!window.ScrollTrigger||!window.SplitText)return;
  gsap.registerPlugin(ScrollTrigger,SplitText);
  var $=gsap.utils.toArray;

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',function(){
    var root=document.documentElement,off=[];
    root.classList.add('gs-on');
    function on(el,type,fn){el.addEventListener(type,fn);off.push(function(){el.removeEventListener(type,fn)})}

    /* opening sequence */
    if(document.querySelector('.hero')){
      gsap.timeline({defaults:{ease:'expo.out',duration:1.3,clearProps:'transform,clipPath,opacity,visibility'}})
        .from('header .bar>*',{y:-30,autoAlpha:0,stagger:.08,duration:.9})
        .from('.hero h1 .reveal-text',{yPercent:60,rotationX:-55,autoAlpha:0,transformPerspective:700,stagger:.14},.15)
        .from('.arch',{clipPath:'inset(100% 0% 0% 0%)',duration:1.6,ease:'expo.inOut'},.1)
        .from('.arch-img',{scale:1.4,duration:2},.1)
        .from('.portrait-ring',{scale:1.15,autoAlpha:0},.7)
        .from('.hero-lede,.hero .btns>*,.hero-metrics .metric',{y:34,autoAlpha:0,stagger:.07,duration:1},.55)
        .from('.hero-badge,.floating-card',{scale:0,autoAlpha:0,stagger:.12,ease:'back.out(2)',duration:.9},1.1);

      /* depth while scrolling away from the hero */
      var away={trigger:'.hero',start:'top top',end:'bottom top',scrub:1};
      gsap.to('.hero-copy',{yPercent:-14,autoAlpha:.2,ease:'none',scrollTrigger:away});
      gsap.to('.visual',{yPercent:10,ease:'none',scrollTrigger:away});
    }else{
      gsap.from('.cs-hero h1,.cs-hero .lede,.cs-hero dl',{y:50,autoAlpha:0,stagger:.12,duration:1.1,ease:'expo.out'});
      gsap.from('.duo img',{y:140,rotation:function(i){return i?8:-8},autoAlpha:0,stagger:.15,duration:1.4,ease:'expo.out',delay:.2});
    }

    /* headings rise line by line out of a mask */
    $('.head h2,.big').forEach(function(h){
      SplitText.create(h,{type:'lines',mask:'lines',autoSplit:true,onSplit:function(s){
        return gsap.from(s.lines,{yPercent:110,rotation:3,transformOrigin:'0 100%',duration:1.2,ease:'expo.out',stagger:.12,
          scrollTrigger:{trigger:h,start:'top 88%',once:true}});
      }});
    });

    /* blocks arrive in groups */
    function group(sel,from){
      var els=$(sel);if(!els.length)return;
      gsap.set(els,Object.assign({transition:'none'},from));
      ScrollTrigger.batch(els,{start:'top 90%',once:true,onEnter:function(b){
        gsap.to(b,{x:0,y:0,scale:1,rotationX:0,autoAlpha:1,clipPath:'inset(0% 0% 0% 0% round 24px)',duration:1.2,ease:'expo.out',stagger:.12,overwrite:true,
          clearProps:'transform,opacity,visibility,clipPath,transition'});
      }});
    }
    group('.eyebrow,.head .lede,.about-grid .lede,.faq details,.mail,.f-grid>div,.col-title,.flow li,.scroll,.swatches>div',{y:40,autoAlpha:0});
    group('.fact,.svc-card,.quote',{y:80,rotationX:-25,transformPerspective:900,transformOrigin:'50% 0%',autoAlpha:0});
    group('.proj .card,.screens figure,video',{clipPath:'inset(100% 0% 0% 0% round 24px)',y:60});

    /* timeline entries slide in as you scroll */
    $('.tl li').forEach(function(li){
      gsap.from(li,{x:-40,autoAlpha:0,ease:'none',scrollTrigger:{trigger:li,start:'top 95%',end:'top 70%',scrub:1}});
    });
    /* project pictures drift inside their frames */
    $('.art img').forEach(function(img,i){
      gsap.fromTo(img,{y:i%2?34:18},{y:i%2?-18:-8,ease:'none',scrollTrigger:{trigger:img.parentNode,start:'top bottom',end:'bottom top',scrub:1}});
    });

    /* pointer: magnetic buttons and tilting project art */
    if(matchMedia('(hover:hover) and (pointer:fine)').matches){
      function follow(el,target,move){
        on(el,'pointermove',function(e){
          var r=el.getBoundingClientRect();
          move(target,(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);
        });
        on(el,'pointerleave',function(){gsap.to(target,{x:0,y:0,rotationX:0,rotationY:0,duration:1,ease:'elastic.out(1,.4)',overwrite:'auto'})});
      }
      $('.magnetic,.cta-sm').forEach(function(b){
        b.style.transition='background .25s,color .25s,box-shadow .25s';
        follow(b,b,function(t,x,y){gsap.to(t,{x:x*22,y:y*16,duration:.4,overwrite:'auto'})});
      });
      $('.proj .card').forEach(function(card){
        var art=card.querySelector('.art');art.style.transition='box-shadow .3s';
        follow(card,art,function(t,x,y){gsap.to(t,{rotationY:x*10,rotationX:-y*10,transformPerspective:900,duration:.5,overwrite:'auto'})});
      });
    }

    return function(){off.forEach(function(f){f()});root.classList.remove('gs-on')};
  });
})();
