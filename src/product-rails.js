export function initProductRails(root) {
  const cleanups = [...root.querySelectorAll('[data-product-rail]')].map(rail => {
    const track = rail.querySelector('.rail-track');
    const pause = rail.querySelector('[data-rail-pause]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let automatic = !reduced;
    let index = 0;
    const listeners = [];
    const on = (node, name, fn) => { node.addEventListener(name, fn); listeners.push(()=>node.removeEventListener(name, fn)); };
    const sync = () => {
      pause.textContent = automatic ? 'Pause' : 'Play';
      pause.setAttribute('aria-pressed', String(!automatic));
      rail.dataset.railIndex = String(index);
      rail.querySelector('[data-rail-status]').textContent = `${index + 1} / ${track.children.length}`;
    };
    const move = direction => {
      const step = track.children[0].getBoundingClientRect().width + 20;
      const max = Math.max(0, track.scrollWidth - track.clientWidth);
      const current = Math.round(track.scrollLeft / step) || 0;
      index = direction > 0 ? (track.scrollLeft >= max - 2 ? 0 : current + 1) : (current <= 0 ? Math.ceil(max / step) : current - 1);
      track.scrollTo({left: Math.min(index * step, max), behavior: reduced ? 'instant' : 'smooth'});
      sync();
    };
    const manual = direction => { move(direction); };
    on(rail.querySelector('[data-rail-prev]'), 'click', ()=>manual(-1));
    on(rail.querySelector('[data-rail-next]'), 'click', ()=>manual(1));
    on(pause, 'click', ()=>{ automatic = !automatic; sync(); });
    on(track, 'keydown', event=>{
      if(event.target !== track || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault(); manual(event.key === 'ArrowRight' ? 1 : -1);
    });
    const timer = setInterval(()=>{ if(automatic && !document.hidden && !document.querySelector('dialog[open]')) move(1); }, 5000);
    sync();
    return ()=>{ clearInterval(timer); listeners.forEach(off=>off()); };
  });
  return ()=>cleanups.forEach(cleanup=>cleanup());
}
