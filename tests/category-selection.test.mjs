import test from 'node:test';
import assert from 'node:assert/strict';
import { createPage } from '../scripts/dom-harness.mjs';

test('category selection immediately updates products and selecting all clears the category',async()=>{
 const window=await createPage('/product-category/protective-clothing/');
 const doc=window.document;
 const choose=value=>{
  const input=[...doc.querySelectorAll('#filters-form input[name="category"]')].find(input=>input.value===value);
  input.checked=true;
  input.dispatchEvent(new window.Event('change',{bubbles:true}));
 };
 choose('protective-covers');
 assert.equal(window.location.pathname,'/product-category/protective-covers/');
 assert.equal(doc.querySelectorAll('.catalogue-grid .product-card').length,1);
 assert.match(doc.querySelector('.catalogue-grid h3').textContent,/Face Mask/i);
 assert.equal(doc.querySelector('input[value="protective-covers"]').checked,true);
 choose('');
 assert.equal(window.location.pathname,'/shop/');
 assert.equal(doc.querySelectorAll('.catalogue-grid .product-card').length,12);
 await window.happyDOM.close();
});

test('instant category selection preserves search, price limits and sorting',async()=>{
 const window=await createPage('/shop/?q=boot&minPrice=20&sort=price-asc');
 const input=window.document.querySelector('input[value="protective-footwear"]');
 input.checked=true;
 input.dispatchEvent(new window.Event('change',{bubbles:true}));
 assert.equal(window.location.pathname,'/product-category/protective-footwear/');
 assert.equal(window.location.search,'?q=boot&minPrice=20&sort=price-asc');
 await window.happyDOM.close();
});
