import test from 'node:test';
import assert from 'node:assert/strict';
import {createPage} from '../scripts/dom-harness.mjs';

test('sharing metadata follows the deployed host and noindex resets during local navigation',async()=>{
  const window=await createPage('/my-account-2/',undefined,{}, {origin:'https://wethergate-website.shavsdesign.workers.dev'});
  try {
    const doc=window.document;
    assert.equal(doc.querySelector('meta[name=robots]').content,'noindex,follow');
    assert.equal(doc.querySelector('meta[property="og:image"]').content,'https://wethergate-website.shavsdesign.workers.dev/images/social-preview.jpg');
    doc.querySelector('.workspace-card[href="/cart-2/"]').click();
    doc.querySelector('.empty-state a').click();
    assert.equal(doc.querySelector('meta[name=robots]').content,'index,follow');
    assert.equal(doc.querySelector('link[rel=canonical]').href,'https://wethergate-website.shavsdesign.workers.dev/shop/');
    assert.equal(doc.querySelector('meta[property="og:url"]').content,doc.querySelector('link[rel=canonical]').href);
    assert.match(doc.querySelector('meta[name="twitter:title"]').content,/Shop safety products/);
  } finally {await window.happyDOM.close();}
});

test('cross-tab storage changes reject missing products and duplicate saved items',async()=>{
  const window=await createPage('/my-account-2/');
  try {
    window.localStorage.setItem('wethergate-favourites',JSON.stringify([28044,28044,-1]));
    window.localStorage.setItem('wethergate-compare',JSON.stringify([-1,28044,28044]));
    window.dispatchEvent(new window.StorageEvent('storage',{key:'wethergate-favourites'}));
    const doc=window.document;
    assert.match(doc.querySelector('.wishlist-link').getAttribute('aria-label'),/1 items/);
    doc.querySelector('.workspace-card[href="/compare/"]').click();
    assert.equal(doc.querySelectorAll('thead th').length,2);
    assert.equal(window.location.pathname,'/compare/');
  } finally {await window.happyDOM.close();}
});

test('quick view keeps a single page heading and enables local cart actions',async()=>{
  const window=await createPage('/shop/');
  try {
    const doc=window.document;doc.querySelector('[data-quick]').click();
    assert.equal(doc.querySelectorAll('h1').length,1);
    assert.ok(doc.querySelector('#quick-dialog h2'));
    doc.querySelector('#quick-dialog [data-add-cart]').click();
    assert.equal(JSON.parse(window.localStorage.getItem('wethergate-cart')).length,1);
    doc.querySelector('#quick-dialog a[href="/cart-2/"]').click();
    assert.equal(doc.querySelectorAll('.cart-item').length,1);
  } finally {await window.happyDOM.close();}
});

test('inverted price limits remain editable without losing the search',async()=>{
  const window=await createPage('/shop/?q=shoe');
  try {
    const doc=window.document;doc.querySelector('#min-price').value='60';doc.querySelector('#max-price').value='20';
    doc.querySelector('#filters-form').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
    assert.equal(window.location.search,'?q=shoe');
    assert.match(doc.querySelector('#max-price').validationMessage,/Maximum price/);
    doc.querySelector('#max-price').value='70';doc.querySelector('#max-price').dispatchEvent(new window.Event('input',{bubbles:true}));
    doc.querySelector('#filters-form').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
    assert.match(window.location.search,/maxPrice=70/);
  } finally {await window.happyDOM.close();}
});

test('all slides advance automatically every five seconds and wait while an image is enlarged',async()=>{
  const intervals=[];const window=await createPage('/',undefined,{}, {intervals});
  try {
    const doc=window.document;const tick=()=>intervals.filter(timer=>timer.active).forEach(timer=>timer.callback());
    assert.ok(intervals.filter(t=>t.active).every(t=>t.delay===5000));
    for(let i=1;i<=6;i++){tick();assert.equal(doc.querySelector('.campaign-carousel').dataset.activeBanner,String(i%6));}
    doc.querySelector('[data-banner-open="0"]').click();tick();
    assert.equal(doc.querySelector('.campaign-carousel').dataset.activeBanner,'0');
    doc.querySelector('#image-dialog .close-dialog').click();tick();
    assert.equal(doc.querySelector('.campaign-carousel').dataset.activeBanner,'1');
    doc.querySelector('.campaign-intro:not([hidden]) a.button').click();
    assert.ok(intervals.every(timer=>!timer.active));
  } finally {await window.happyDOM.close();}
});
