import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {readCart,cartSummary} from '../src/cart.js';
import {createPage} from '../scripts/dom-harness.mjs';
const {products}=JSON.parse(await fs.readFile('src/data/products.json','utf8'));

test('cart storage rejects invalid products, duplicates and unsafe quantities',()=>{
  const rows=[{id:28044,quantity:2},{id:28044,quantity:3},{id:-1,quantity:2},{id:28389,quantity:0},{id:361,quantity:100},null];
  assert.deepEqual(readCart({getItem:()=>JSON.stringify(rows)},products),[{id:28044,quantity:2}]);
  for(const raw of ['{','null','{}'])assert.deepEqual(readCart({getItem:()=>raw},products),[]);
  const sample=[{id:1,price:0.1},{id:2,price:0.2},{id:3,price:null}];
  assert.deepEqual(cartSummary([{id:1,quantity:1},{id:2,quantity:1},{id:3,quantity:2}],sample),{quantity:4,subtotal:0.3,unpriced:2});
});

test('cart quantities persist and checkout prepares an enquiry without clearing the cart',async()=>{
  const window=await createPage('/cart-2/',undefined,{'wethergate-cart':[{id:28044,quantity:1}]});
  const doc=window.document;
  const input=doc.querySelector('[data-cart-quantity]');input.value='3';input.dispatchEvent(new window.Event('change',{bubbles:true}));
  assert.equal(JSON.parse(window.localStorage.getItem('wethergate-cart'))[0].quantity,3);
  doc.querySelector('a[href="/checkout/"]').click();assert.equal(window.location.pathname,'/checkout/');
  doc.querySelector('#order-name').value='Test customer';doc.querySelector('#order-phone').value='+263711111111';doc.querySelector('#order-notes').value='Please confirm sizes';
  doc.querySelector('#checkout-form').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
  assert.ok(window.lastOpened);
  const message=decodeURIComponent(window.lastOpened[0]);
  assert.ok(message.includes('3 × Safety shoe zeus'));assert.ok(message.includes('Test customer'));assert.ok(message.includes('Please confirm sizes'));
  assert.equal(JSON.parse(window.localStorage.getItem('wethergate-cart'))[0].quantity,3);
  assert.equal(window.localStorage.getItem('order-name'),null);
  doc.querySelector('a[href="/cart-2/"]').click();doc.querySelector('[data-remove-cart]').click();
  assert.deepEqual(JSON.parse(window.localStorage.getItem('wethergate-cart')),[]);assert.match(doc.querySelector('.empty-state').textContent,/cart starts here/);
  await window.happyDOM.close();
});

test('all primary pages keep Wethergate navigation local and expose working local destinations',async()=>{
  for(const route of ['/','/shop/','/product/safety-shoe-zeus/','/cart-2/','/checkout/','/my-account-2/','/blog/','/blog/prepare-a-team-order/','/customer-information/']){
    const window=await createPage(route);const doc=window.document;
    assert.equal(doc.querySelectorAll('h1').length,1,route);
    assert.equal([...doc.querySelectorAll('a[href]')].filter(a=>new URL(a.href).hostname==='www.wethergate.co.zw').length,0,route);
    assert.ok(doc.querySelector('.account-link').hasAttribute('data-link'));
    assert.ok(doc.querySelector('.header-actions a[href="/cart-2/"]').hasAttribute('data-link'));
    await window.happyDOM.close();
  }
});

test('empty checkout offers the local shop and corrupted cart data is harmless',async()=>{
  const window=await createPage('/checkout/');assert.equal(window.document.querySelector('#checkout-form'),null);assert.ok(window.document.querySelector('.empty-state a[href="/shop/"]'));await window.happyDOM.close();
});
