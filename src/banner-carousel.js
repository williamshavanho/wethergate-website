export function initBannerCarousel(root) {
  if (!root) return () => {};
  const view = root.ownerDocument.defaultView;
  const slides = [...root.querySelectorAll('[data-banner-slide]')];
  // A soft backdrop fills the hero while the foreground preserves the full image.
  slides.forEach(slide=>{
    const picture=slide.querySelector('.campaign-image-link img');
    if(picture)slide.style.setProperty('--slide-art', `url("${picture.getAttribute('src')}")`);
  });
  const selectors = [...root.querySelectorAll('[data-banner-select]')];
  const copy = [...root.querySelectorAll('[data-banner-copy]')];
  const pause = root.querySelector('[data-banner-pause]');
  const count = root.querySelector('[data-banner-count]');
  const status = root.querySelector('[data-banner-status]');
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let automatic = !reduced.matches;
  let timer = null;
  let touch = null;
  const cleanups = [];
  function listen(target, type, handler, options) { target.addEventListener(type,handler,options);cleanups.push(()=>target.removeEventListener(type,handler,options)); }
  function syncTimer() {
    if (timer !== null) view.clearInterval(timer);
    timer = null;
    pause.setAttribute('aria-pressed', String(!automatic));
    pause.setAttribute('aria-label', automatic ? 'Pause banner rotation' : 'Start banner rotation');
    pause.querySelector('[data-pause-label]').textContent = automatic ? 'Pause' : 'Play';
    root.dataset.playing = String(automatic);
    if (automatic && !root.ownerDocument.hidden) timer = view.setInterval(()=>{
      if(!root.ownerDocument.querySelector('dialog[open]'))show(index+1,false);
    },5000);
  }
  function show(next, manual = true) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide,i)=>{slide.hidden=i!==index;slide.inert=i!==index;slide.setAttribute('aria-hidden',String(i!==index));});
    selectors.forEach((button,i)=>{button.setAttribute('aria-pressed',String(i===index));});
    copy.forEach((panel,i)=>{panel.hidden=i!==index;});
    count.textContent = `${String(index+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;
    root.dataset.activeBanner=String(index);
    const activeImage = slides[index].querySelector('img');
    activeImage.loading='eager';
    const nextImage = slides[(index+1)%slides.length].querySelector('img');
    nextImage.loading='eager';
    if(manual){status.textContent=`Banner ${index+1} of ${slides.length}: ${slides[index].dataset.title}`;syncTimer();}
  }
  listen(root,'click',event=>{
    const selector=event.target.closest('[data-banner-select]');
    if(selector){show(Number(selector.dataset.bannerSelect));return;}
    if(event.target.closest('[data-banner-prev]'))show(index-1);
    if(event.target.closest('[data-banner-next]'))show(index+1);
    if(event.target.closest('[data-banner-pause]')){automatic=!automatic;syncTimer();}
  });
  listen(root,'keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key)||event.target.matches('input,textarea,select'))return;
    event.preventDefault();show(index+(event.key==='ArrowRight'?1:-1));
  });
  listen(root,'pointerdown',event=>{if(event.pointerType==='touch')touch={x:event.clientX,y:event.clientY};});
  listen(root,'pointerup',event=>{if(!touch)return;const dx=event.clientX-touch.x,dy=event.clientY-touch.y;touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)show(index+(dx<0?1:-1));});
  listen(root,'pointercancel',()=>{touch=null;});
  listen(root.ownerDocument,'visibilitychange',syncTimer);
  if(reduced.addEventListener)listen(reduced,'change',()=>{if(reduced.matches){automatic=false;syncTimer();}});
  show(0,false);syncTimer();
  return ()=>{if(timer!==null)view.clearInterval(timer);cleanups.forEach(cleanup=>cleanup());};
}
