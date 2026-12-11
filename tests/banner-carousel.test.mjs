import test from 'node:test';
import assert from 'node:assert/strict';
import { createPage } from '../scripts/dom-harness.mjs';

test('home uses the original banners and the face-mask promotion in one slideshow with responsive full-image sources',async()=>{
  const window=await createPage();const doc=window.document;
  const slides=[...doc.querySelectorAll('[data-banner-slide]')];
  assert.equal(slides.length,6);
  assert.equal(slides.filter(slide=>!slide.hidden).length,1);
  assert.equal(doc.querySelector('.studio-stage'),null);
  assert.equal(slides[0].dataset.theme,'original');
  assert.equal(slides[0].hidden,false);
  const portrait=slides[0].querySelector('picture source');
  assert.equal(portrait.media,'(max-width: 719px)');
  assert.match(portrait.srcset,/safety-team-mobile-941.webp 941w/);
  assert.equal(doc.querySelectorAll('.campaign-slide picture source[media="(max-width: 719px)"]').length,6);
  for(let i=1;i<slides.length;i++)assert.match(slides[i].querySelector('picture source').srcset,new RegExp(`campaign-mobile-${i}-941.webp 941w`));
  assert.match(slides[0].querySelector('img').getAttribute('src'),/safety-team-hero/);
  assert.equal(slides[0].querySelector('img').getAttribute('fetchpriority'),'high');
  assert.equal(doc.querySelector('#mask-feature'),null);
  assert.equal(slides[5].querySelector('.campaign-image-link img').getAttribute('src'),'/images/mask-campaign.webp');
  assert.equal(doc.querySelectorAll('.campaign-intro').length,6);
  doc.querySelector('[data-banner-select="5"]').click();
  assert.equal(slides[5].hidden,false);
  assert.equal(doc.querySelector('.campaign-carousel').dataset.playing,'true');
  for(const slide of slides.slice(1,5)){const image=slide.querySelector('img');assert.equal(image.getAttribute('width'),'2779');assert.equal(image.getAttribute('height'),'827');assert.match(image.getAttribute('srcset'),/2779w/);assert.ok(image.alt.includes('Original'));}
  await window.happyDOM.close();
});
test('arrows, slide selectors and keyboard controls keep artwork and captions synchronized',async()=>{
  const window=await createPage();const doc=window.document;
  doc.querySelector('[data-banner-next]').click();
  assert.equal(doc.querySelector('.campaign-carousel').dataset.activeBanner,'1');
  assert.match(doc.querySelector('[data-banner-copy]:not([hidden]) h2').textContent,/Protective gear/);
  doc.querySelector('[data-banner-select="4"]').click();
  assert.match(doc.querySelector('[data-banner-copy]:not([hidden]) h2').textContent,/Secure in style/);
  doc.querySelector('[data-banner-next]').dispatchEvent(new window.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}));
  assert.equal(doc.querySelector('.campaign-carousel').dataset.activeBanner,'5');
  assert.equal(doc.querySelector('[data-banner-count]').textContent,'06 / 06');
  assert.equal(doc.querySelector('[data-banner-pause]').getAttribute('aria-label'),'Pause banner rotation');
  await window.happyDOM.close();
});
test('rotation can be paused and restarted; navigation cleans up the carousel',async()=>{
  const window=await createPage();const doc=window.document;const pause=doc.querySelector('[data-banner-pause]');
  pause.click();assert.equal(doc.querySelector('.campaign-carousel').dataset.playing,'false');
  pause.click();assert.equal(doc.querySelector('.campaign-carousel').dataset.playing,'true');
  doc.querySelector('.campaign-intro:not([hidden]) .button').click();
  assert.equal(window.location.pathname,'/shop/');assert.equal(doc.querySelector('.campaign-carousel'),null);
  await window.happyDOM.close();
});
test('reduced motion starts paused and horizontal touch swipes select a complete banner',async()=>{
  const window=await createPage('/',undefined,{}, {reducedMotion:true});const doc=window.document;
  const carousel=doc.querySelector('.campaign-carousel');
  assert.equal(carousel.dataset.playing,'false');
  assert.equal(doc.querySelector('[data-banner-pause]').getAttribute('aria-label'),'Start banner rotation');
  carousel.dispatchEvent(new window.PointerEvent('pointerdown',{pointerType:'touch',clientX:250,clientY:100,bubbles:true}));
  carousel.dispatchEvent(new window.PointerEvent('pointerup',{pointerType:'touch',clientX:100,clientY:105,bubbles:true}));
  assert.equal(carousel.dataset.activeBanner,'1');
  carousel.dispatchEvent(new window.PointerEvent('pointerdown',{pointerType:'touch',clientX:250,clientY:100,bubbles:true}));
  carousel.dispatchEvent(new window.PointerEvent('pointerup',{pointerType:'touch',clientX:230,clientY:250,bubbles:true}));
  assert.equal(carousel.dataset.activeBanner,'1');
  await window.happyDOM.close();
});
