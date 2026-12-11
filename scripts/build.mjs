import fs from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';
import { createPage } from './dom-harness.mjs';
import config from '../vite.config.js';

await build({ ...config, configFile: false });
const template = await fs.readFile('dist/index.html','utf8');
const data = JSON.parse(await fs.readFile('src/data/products.json','utf8'));
const categories = [...new Set(data.products.flatMap(p=>p.categories.map(c=>c.slug)))];
const routes = ['/', '/shop/', '/about-us/', '/contact-us-2/', '/customer-information/', '/wishlist-3/', '/compare/', '/cart-2/', '/cart/', '/checkout/', '/my-account-2/', '/my-account/', '/blog/', '/blog/build-your-workday-shortlist/', '/blog/prepare-a-team-order/', '/blog/branding-and-embroidery-enquiries/', ...categories.map(c=>`/product-category/${c}/`), ...data.products.map(p=>`/product/${p.slug}/`)];
for(const route of [...routes,'/404/']) {
  const window = await createPage(route,template);
  if(['/wishlist-3/','/compare/','/cart-2/','/cart/','/checkout/','/my-account-2/','/my-account/','/404/'].includes(route)) {
    const meta=window.document.createElement('meta');meta.name='robots';meta.content='noindex,follow';window.document.head.append(meta);
  }
  const directory=path.join('dist',route.slice(1));
  await fs.mkdir(directory,{recursive:true});
  await fs.writeFile(path.join(directory,'index.html'),'<!doctype html>\n'+window.document.documentElement.outerHTML);
  await window.happyDOM.close();
}
await fs.copyFile('dist/404/index.html','dist/404.html');
const sitemapRoutes=routes.filter(r=>!['/wishlist-3/','/compare/','/cart-2/','/cart/','/checkout/','/my-account-2/','/my-account/'].includes(r));
await fs.writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapRoutes.map(route=>`<url><loc>https://www.wethergate.co.zw${route}</loc></url>`).join('')}</urlset>`);
await fs.writeFile('dist/robots.txt','User-agent: *\nDisallow: /wishlist-3/\nDisallow: /compare/\nDisallow: /cart-2/\nDisallow: /cart/\nDisallow: /checkout/\nDisallow: /my-account-2/\nDisallow: /my-account/\nSitemap: https://www.wethergate.co.zw/sitemap.xml\n');
await fs.writeFile('dist/_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n  Content-Security-Policy: default-src \'self\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data:; font-src \'self\'; connect-src \'self\'; frame-ancestors \'self\'; base-uri \'self\'; object-src \'none\'; form-action \'self\'\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/images/*\n  Cache-Control: public, max-age=86400\n/fonts/*\n  Cache-Control: public, max-age=604800\n');
let bytes=0,gzipBytes=0;
for(const file of await fs.readdir('dist/assets')){const content=await fs.readFile(`dist/assets/${file}`);bytes+=content.length;gzipBytes+=gzipSync(content).length;}
console.log(`Pre-rendered ${routes.length} pages and a 404. JS/CSS assets: ${(bytes/1024).toFixed(1)} KiB; gzip: ${(gzipBytes/1024).toFixed(1)} KiB.`);
