import test from 'node:test';
import assert from 'node:assert/strict';
import { createPage } from '../scripts/dom-harness.mjs';

test('imported product opens its details and adds the selected quantity', async()=>{
  const window=await createPage('/shop/?q=Dromex%20Earmuff%20Extreme');
  const doc=window.document;
  doc.querySelector('.product-meta a').click();
  assert.equal(window.location.pathname,'/product/dromex-earmuff-extreme-30-decibel-cem/');
  assert.match(doc.querySelector('h1').textContent,/Dromex Earmuff Extreme/);
  assert.match(doc.querySelector('.detail-price').textContent,/13.92/);
  assert.match(doc.querySelector('.detail-description').textContent,/self-adjusting ABS cups/);
  assert.match(doc.querySelector('.product-sku').textContent,/EPSNR30/);
  doc.querySelector('[data-product-step="1"]').click();
  doc.querySelector('[data-product-step="1"]').click();
  doc.querySelector('[data-add-cart]').click();
  const cart=JSON.parse(window.localStorage.getItem('wethergate-cart'));
  assert.equal(cart[0].quantity,3);
  assert.ok(doc.querySelector('.gallery-main img'));
  assert.equal(doc.querySelector('.gallery-main').disabled,false);
  await window.happyDOM.close();
});
