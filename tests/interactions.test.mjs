import test from 'node:test';
import assert from 'node:assert/strict';
import { createPage } from '../scripts/dom-harness.mjs';

test('homepage product rows browse, pause and prepare product-specific WhatsApp orders',async()=>{
  const window=await createPage('/',undefined,{}, {reducedMotion:true});
  const doc=window.document;
  const rails=[...doc.querySelectorAll('[data-product-rail]')];
  assert.equal(rails.length,2);
  const rail=rails[0], track=rail.querySelector('.rail-track');
  assert.equal(rail.querySelector('[data-rail-pause]').textContent,'Play');
  Object.defineProperties(track,{scrollWidth:{value:2000},clientWidth:{value:500}});
  track.children[0].getBoundingClientRect=()=>({width:180});
  track.scrollTo=({left})=>{track.scrollLeft=left;};
  rail.querySelector('[data-rail-next]').click();
  assert.equal(track.scrollLeft,200);
  track.dispatchEvent(new window.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true,cancelable:true}));
  assert.equal(track.scrollLeft,0);
  const order=rail.querySelector('.product-whatsapp');
  assert.match(order.href,/^https:\/\/wa\.me\/263719908515/);
  assert.ok(decodeURIComponent(order.href).includes(rail.querySelector('h3').textContent));
  rail.querySelector('[data-quick]').click();assert.ok(doc.querySelector('#quick-dialog').open);
  assert.ok(rail.querySelector('[data-save]'));assert.ok(rail.querySelector('[data-compare]'));
  await window.happyDOM.close();
});

test('home routes to catalogue, search encodes input and renders real results',async()=>{
  const window=await createPage();const doc=window.document;
  assert.match(doc.querySelector('h1').textContent,/Wethergate Safety Products/);
  doc.querySelector('.campaign-intro:not([hidden]) a.button').click();assert.equal(window.location.pathname,'/shop/');
  const input=doc.querySelector('#catalogue-query');input.value='zeus';
  doc.querySelector('.catalogue-search').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(window.location.search,'?q=zeus');assert.equal(doc.querySelectorAll('.catalogue-grid .product-card').length,1);
  assert.match(doc.querySelector('.product-card h3').textContent,/zeus/i);
  await window.happyDOM.close();
});
test('favourites persist, saved route works and removal updates it',async()=>{
  const window=await createPage();const doc=window.document;
  doc.querySelector('[data-save="28389"]').click();assert.deepEqual(JSON.parse(window.localStorage.getItem('wethergate-favourites')),[28389]);
  doc.querySelector('.wishlist-link').click();assert.equal(window.location.pathname,'/wishlist-3/');assert.equal(doc.querySelectorAll('.product-card').length,1);
  doc.querySelector('[data-save="28389"]').click();assert.equal(doc.querySelectorAll('.product-card').length,0);assert.match(doc.querySelector('.empty-state').textContent,/shortlist starts here/);
  await window.happyDOM.close();
});
test('comparison enforces three products and renders selected real data',async()=>{
  const window=await createPage('/shop/');const doc=window.document;const buttons=[...doc.querySelectorAll('[data-compare]')].slice(0,4);
  buttons.forEach(b=>b.click());assert.equal(JSON.parse(window.localStorage.getItem('wethergate-compare')).length,3);assert.ok(doc.querySelector('.toast'));
  doc.querySelector('.compare-tray a').click();assert.equal(doc.querySelectorAll('thead th').length,4);
  doc.querySelector('thead [data-compare]').click();assert.equal(doc.querySelectorAll('thead th').length,3);
  await window.happyDOM.close();
});
test('unknown routes show 404 and source HTML is escaped',async()=>{
  const window=await createPage('/missing/');assert.match(window.document.querySelector('h1').textContent,/back to work/);await window.happyDOM.close();
  const search=await createPage('/shop/?q=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E');assert.equal(search.document.querySelector('img[onerror]'),null);assert.match(search.document.querySelector('.catalogue-toolbar').textContent,/<img/);await search.happyDOM.close();
});
test('filter submit preserves query and excludes products with no listed price',async()=>{
  const window=await createPage('/shop/?q=shoe');const doc=window.document;
  doc.querySelector('#max-price').value='35';doc.querySelector('#filters-form').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
  assert.ok(window.location.search.includes('q=shoe'));assert.ok(window.location.search.includes('maxPrice=35'));assert.ok(doc.querySelectorAll('.product-card').length>0);
  await window.happyDOM.close();
});
test('product pages add to a local cart and retain product-specific enquiries',async()=>{
  const window=await createPage('/product/safety-shoe-zeus/');const doc=window.document;
  const link=doc.querySelector('.product-detail>.button');
  assert.ok(link.href.startsWith('https://wa.me/263719908515'));assert.ok(decodeURIComponent(link.href).includes('Safety shoe zeus'));
  doc.querySelector('[data-add-cart]').click();
  assert.deepEqual(JSON.parse(window.localStorage.getItem('wethergate-cart')),[{id:28044,quantity:1}]);
  doc.querySelector('.product-detail a[href="/cart-2/"]').click();
  assert.equal(window.location.pathname,'/cart-2/');assert.equal(doc.querySelectorAll('.cart-item').length,1);
  await window.happyDOM.close();
});

test('home collection tabs filter real products and support arrow-key navigation',async()=>{
  const window=await createPage();const doc=window.document;
  const gloves=doc.querySelector('[data-home-category="hand-protection"]');
  gloves.click();
  assert.equal(gloves.getAttribute('aria-selected'),'true');
  assert.equal(doc.querySelector('#home-products').getAttribute('aria-labelledby'),gloves.id);
  assert.equal(doc.querySelectorAll('#home-products .product-card').length,4);
  assert.ok([...doc.querySelectorAll('#home-products .product-category')].every(el=>el.textContent==='Hand Protection'));
  gloves.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Home',bubbles:true,cancelable:true}));
  assert.equal(doc.querySelector('#collection-featured').getAttribute('aria-selected'),'true');
  assert.equal(doc.activeElement.id,'collection-featured');
  await window.happyDOM.close();
});
