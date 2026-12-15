import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { filterProducts, priceLabel, readSaved } from '../src/catalogue.js';
const {products}=JSON.parse(await fs.readFile('src/data/products.json','utf8'));

test('catalogue keeps all 82 source IDs and valid local photographs',async()=>{
  const source=JSON.parse((await fs.readFile('research/catalogue-snapshot.json','utf8')).replace(/^\uFEFF/,''));
  const originals=products.filter(p=>!p.source);
  assert.equal(originals.length,82);
  assert.deepEqual(originals.map(p=>p.id),source.map(p=>p.id));
  for(const p of originals){assert.ok(p.images.length);await fs.access(`public${p.images[0].src}`);assert.match(p.permalink,/^https:\/\/www\.wethergate\.co\.zw\/product\//);}
});
test('unknown and non-purchasable prices are enquiry-only, never free',()=>{
  const p=products.find(p=>p.id===28219);assert.equal(p.price,null);assert.equal(priceLabel(p),'Enquire for price');
  assert.equal(priceLabel(products.find(p=>p.id===28224)),'$0.50');
});
test('combined filters retain only matching category and price',()=>{
  const filtered=filterProducts(products,{query:'shoe',category:'protective-footwear',minPrice:'25',maxPrice:'35',sort:'price-asc'});
  assert.ok(filtered.length>0);assert.ok(filtered.every(p=>p.price!==null&&p.price>=25&&p.price<=35&&p.categories.some(c=>c.slug==='protective-footwear')));
  assert.deepEqual(filtered.map(p=>p.price),filtered.map(p=>p.price).sort((a,b)=>a-b));
});
test('price sorts keep unknown prices at the end without mutating source order',()=>{
  const ids=products.map(p=>p.id);for(const sort of ['price-asc','price-desc'])assert.equal(filterProducts(products,{sort}).at(-1).price,null);assert.deepEqual(products.map(p=>p.id),ids);
});
test('empty searches, saved filters and corrupted storage fail safely',()=>{
  assert.equal(filterProducts(products,{query:'zzzz-no-such-product'}).length,0);
  assert.equal(filterProducts(products,{ids:[]}).length,0);
  assert.deepEqual(readSaved({getItem:()=>'{bad'},'saved'),[]);
  assert.deepEqual(readSaved({getItem:()=>'{"id":1}'},'saved'),[]);
  assert.deepEqual(readSaved({getItem:()=>'[28389,"fake",null]'},'saved'),[28389]);
});
test('all 11 original categories retain their official product counts',async()=>{
  const categories=JSON.parse((await fs.readFile('research/categories-snapshot.json','utf8')).replace(/^\uFEFF/,''));
  assert.equal(categories.length,11);
  for(const c of categories)assert.equal(filterProducts(products.filter(p=>!p.source),{category:c.slug}).length,c.count,c.name);
});
