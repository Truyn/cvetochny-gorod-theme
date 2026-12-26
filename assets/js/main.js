document.addEventListener('DOMContentLoaded',()=>{
  const menuButton=document.querySelector('.menu-toggle');
  const menu=document.querySelector('.main-navigation');
  const searchButton=document.querySelector('.search-toggle');
  const searchPanel=document.querySelector('.header-search');
  const desktopMenuQuery=window.matchMedia('(min-width: 901px)');

  const closeMobileMenu=()=>{
    menu?.classList.remove('is-open');
    menuButton?.classList.remove('is-active');
    menuButton?.setAttribute('aria-expanded','false');
  };

  const resetMenuForDesktop=()=>{
    if(desktopMenuQuery.matches) closeMobileMenu();
  };

  if(menuButton&&menu){
    menuButton.addEventListener('click',()=>{
      const open=menu.classList.toggle('is-open');
      menuButton.classList.toggle('is-active',open);
      menuButton.setAttribute('aria-expanded',open?'true':'false');
      if(open&&searchPanel&&!searchPanel.hidden){
        searchPanel.hidden=true;
        searchButton?.setAttribute('aria-expanded','false');
      }
    });

    menu.addEventListener('click',(event)=>{
      if(!desktopMenuQuery.matches&&event.target.closest('a')) closeMobileMenu();
    });

    if(typeof desktopMenuQuery.addEventListener==='function'){
      desktopMenuQuery.addEventListener('change',resetMenuForDesktop);
    }else if(typeof desktopMenuQuery.addListener==='function'){
      desktopMenuQuery.addListener(resetMenuForDesktop);
    }

    resetMenuForDesktop();
  }

  if(searchButton&&searchPanel){
    searchButton.addEventListener('click',()=>{
      const open=searchPanel.hidden;
      searchPanel.hidden=!open;
      searchButton.setAttribute('aria-expanded',open?'true':'false');
      if(open) closeMobileMenu();
    });

    document.addEventListener('keydown',(event)=>{
      if(event.key==='Escape'&&!searchPanel.hidden){
        searchPanel.hidden=true;
        searchButton.setAttribute('aria-expanded','false');
        searchButton.focus();
      }
    });
  }

  const filterButton=document.querySelector('.cg-filter-toggle');
  const shopSidebar=document.querySelector('.cg-shop-sidebar');
  if(filterButton&&shopSidebar){
    filterButton.addEventListener('click',()=>{
      const open=shopSidebar.classList.toggle('is-open');
      filterButton.setAttribute('aria-expanded',open?'true':'false');
      filterButton.textContent=open?'Скрыть фильтры':'Показать фильтры';
    });
  }

  const slider=document.querySelector('.cg-slider');
  if(!slider) return;
  const slides=[...slider.querySelectorAll('.cg-slide')];
  slider.querySelector('.cg-slider__nav')?.remove();
  const prev=slider.querySelector('.cg-slider__arrow--prev');
  const next=slider.querySelector('.cg-slider__arrow--next');
  const autoplayToggle=slider.querySelector('.cg-slider__autoplay-toggle');
  const prefersReducedMotion=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  let index=0;
  let timer=null;
  let autoplayEnabled=slides.length>1&&!prefersReducedMotion.matches;
  let pointerInside=false;
  let focusInside=false;
  let touchStartX=0;
  let touchStartY=0;
  let touchCurrentX=0;
  let touchCurrentY=0;
  let isTouching=false;

  const show=(newIndex)=>{
    index=(newIndex+slides.length)%slides.length;
    slides.forEach((slide,i)=>{
      slide.classList.toggle('is-active',i===index);
      slide.setAttribute('aria-hidden',i===index?'false':'true');
    });
  };

  const stop=()=>{
    if(timer!==null){
      window.clearInterval(timer);
      timer=null;
    }
  };
  const updateAutoplayToggle=()=>{
    if(!autoplayToggle) return;
    autoplayToggle.setAttribute('aria-pressed',autoplayEnabled?'true':'false');
    autoplayToggle.textContent=autoplayEnabled?'Пауза':'Продолжить';
  };
  const start=()=>{
    stop();
    if(slides.length<2||!autoplayEnabled||pointerInside||focusInside||document.hidden) return;
    timer=window.setInterval(()=>show(index+1),6500);
  };

  const resetTouch=()=>{
    touchStartX=0;
    touchStartY=0;
    touchCurrentX=0;
    touchCurrentY=0;
    isTouching=false;
  };

  prev?.addEventListener('click',()=>{show(index-1);start();});
  next?.addEventListener('click',()=>{show(index+1);start();});
  slider.addEventListener('mouseenter',()=>{
    pointerInside=true;
    stop();
  });
  slider.addEventListener('mouseleave',()=>{
    pointerInside=false;
    start();
  });
  slider.addEventListener('focusin',()=>{
    focusInside=true;
    stop();
  });
  slider.addEventListener('focusout',(event)=>{
    if(!slider.contains(event.relatedTarget)){
      focusInside=false;
      start();
    }
  });

  autoplayToggle?.addEventListener('click',()=>{
    autoplayEnabled=!autoplayEnabled;
    if(autoplayEnabled){
      pointerInside=false;
      focusInside=false;
    }
    updateAutoplayToggle();
    autoplayEnabled?start():stop();
  });

  const handleReducedMotionChange=(event)=>{
    if(event.matches){
      autoplayEnabled=false;
      updateAutoplayToggle();
    }
    start();
  };
  if(typeof prefersReducedMotion.addEventListener==='function'){
    prefersReducedMotion.addEventListener('change',handleReducedMotionChange);
  }else if(typeof prefersReducedMotion.addListener==='function'){
    prefersReducedMotion.addListener(handleReducedMotionChange);
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) stop();
    else start();
  });

  slider.addEventListener('touchstart',(event)=>{
    if(event.touches.length!==1) return;
    const touch=event.touches[0];
    touchStartX=touch.clientX;
    touchStartY=touch.clientY;
    touchCurrentX=touch.clientX;
    touchCurrentY=touch.clientY;
    isTouching=true;
    stop();
  },{passive:true});

  slider.addEventListener('touchmove',(event)=>{
    if(!isTouching||event.touches.length!==1) return;
    const touch=event.touches[0];
    touchCurrentX=touch.clientX;
    touchCurrentY=touch.clientY;
  },{passive:true});

  slider.addEventListener('touchend',()=>{
    if(!isTouching){
      start();
      return;
    }
    const deltaX=touchCurrentX-touchStartX;
    const deltaY=touchCurrentY-touchStartY;
    const horizontalSwipe=Math.abs(deltaX)>45&&Math.abs(deltaX)>Math.abs(deltaY)*1.2;

    if(horizontalSwipe){
      show(deltaX<0?index+1:index-1);
    }

    resetTouch();
    start();
  },{passive:true});

  slider.addEventListener('touchcancel',()=>{
    resetTouch();
    start();
  },{passive:true});

  updateAutoplayToggle();
  show(0);
  start();
});
