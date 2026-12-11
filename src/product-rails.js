export function initProductRails(root) {
  const cleanups = [...root.querySelectorAll('[data-product-rail]')].map(rail => {
    const track = rail.querySelector('.rail-track');
    const pause = rail.querySelector('[data-rail-pause]');
    const view=rail.ownerDocument.defaultView;
    const motion=view.matchMedia('(prefers-reduced-motion: reduce)');
    let automatic = !motion.matches;
    let touching=false;
    let index = 0;
    const listeners = [];
    const on = (node, name, fn) => { node.addEventListener(name, fn); listeners.push(()=>node.removeEventListener(name, fn)); };
    const sync = () => {
      pause.textContent = automatic ? 'Pause' : 'Play';
      pause.setAttribute('aria-pressed', String(!automatic));
      rail.dataset.railIndex = String(index);
      const step=track.children[0].getBoundingClientRect().width + 20;
      index=Math.max(0,Math.round(track.scrollLeft/step)||0);
      const visible=Math.max(1,Math.round((track.clientWidth+20)/step));
      rail.dataset.railIndex=String(index);
      rail.querySelector('[data-rail-status]').textContent = `Products ${index+1}–${Math.min(track.children.length,index+visible)} of ${track.children.length}`;
      if(track.clientWidth>0)rail.querySelectorAll('[data-rail-prev],[data-rail-next]').forEach(button=>{button.disabled=track.scrollWidth<=track.clientWidth;});
    };
    const move = direction => {
      const step = track.children[0].getBoundingClientRect().width + 20;
      const max = Math.max(0, track.scrollWidth - track.clientWidth);
      const current = Math.round(track.scrollLeft / step) || 0;
      index = direction > 0 ? (track.scrollLeft >= max - 2 ? 0 : current + 1) : (current <= 0 ? Math.ceil(max / step) : current - 1);
      track.scrollTo({left: Math.min(index * step, max), behavior: motion.matches ? 'instant' : 'smooth'});
      sync();
    };
    const manual = direction => { move(direction); };
    on(rail.querySelector('[data-rail-prev]'), 'click', ()=>manual(-1));
    on(rail.querySelector('[data-rail-next]'), 'click', ()=>manual(1));
    on(pause, 'click', ()=>{ automatic = !automatic; sync(); });
    on(track,'scroll',sync);
    on(view,'resize',sync);
    on(track,'pointerdown',()=>{touching=true;});
    on(view,'pointerup',()=>{touching=false;});
    on(view,'pointercancel',()=>{touching=false;});
    if(motion.addEventListener)on(motion,'change',()=>{if(motion.matches){automatic=false;sync();}});
    on(track, 'keydown', event=>{
      if(event.target !== track || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault(); manual(event.key === 'ArrowRight' ? 1 : -1);
    });
    const timer = setInterval(()=>{ if(automatic && !touching && !document.hidden && !document.querySelector('dialog[open]') && !track.contains(document.activeElement)) move(1); }, 5000);
    sync();
    return ()=>{ clearInterval(timer); listeners.forEach(off=>off()); };
  });
  return ()=>cleanups.forEach(cleanup=>cleanup());
}
