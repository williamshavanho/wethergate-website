import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const readJSON = async file => JSON.parse((await fs.readFile(file, 'utf8')).replace(/^\uFEFF/, ''));
const products = await readJSON('research/catalogue-snapshot.json');
const manifest = await readJSON('research/image-manifest.json');
const sourceCategories = await readJSON('research/categories-snapshot.json');
const handProducts = await readJSON('research/hand-protection-snapshot.json');
await fs.mkdir('public/images', { recursive: true });
await fs.mkdir('src/data', { recursive: true });
const decode = value => String(value || '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const text = value => decode(value.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const imageMap = new Map();
for (const image of manifest.filter(i => i.status === 'downloaded')) {
  const original = path.join('research/catalogue-originals', image.file);
  const metadata = await sharp(original).metadata();
  const sizes = {};
  for (const width of [360, 1280]) {
    sizes[width] = await sharp(original).rotate().resize({ width, height: width, fit: 'inside', withoutEnlargement: true }).webp({ quality: width===360?90:94, effort:6 }).toFile(`public/images/product-${image.id}-${width}.webp`);
  }
  imageMap.set(image.id, { src: `/images/product-${image.id}-1280.webp`, small: `/images/product-${image.id}-360.webp`, smallWidth: sizes[360].width, width: sizes[1280].width, height: sizes[1280].height, originalWidth: metadata.width, originalHeight: metadata.height });
}
const data = products.map(p => ({
  id: p.id, name: decode(p.name), slug: p.slug, permalink: p.permalink,
  description: /Study history|simultaneously|HEALTH certificate/i.test(p.description || p.short_description || '') ? '' : text(p.description || p.short_description || ''),
  price: p.is_purchasable && Number(p.prices.price) > 0 ? Number(p.prices.price) / 10 ** p.prices.currency_minor_unit : null,
  regularPrice: Number(p.prices.regular_price) / 10 ** p.prices.currency_minor_unit,
  currency: p.prices.currency_code, onSale: p.on_sale,
  inStock: p.is_in_stock, purchasable: p.is_purchasable, hasOptions: p.has_options,
  categories: (p.categories.length ? p.categories : handProducts.some(item=>item.id===p.id) ? [sourceCategories.find(c=>c.id===20)] : []).map(c => ({ name: decode(c.name), slug: c.slug })),
  images: p.images.map(i => ({ ...imageMap.get(i.id), alt: decode(i.alt) || decode(p.name), original: i.src })).filter(i => i.src),
  attributes: p.attributes.map(a => ({ name: decode(a.name), terms: a.terms?.map(t => decode(t.name)) || [] }))
}));
await fs.writeFile('src/data/products.json', JSON.stringify({ capturedAt: '2026-12-11', source: 'https://www.wethergate.co.zw/wp-json/wc/store/v1/products?per_page=100', products: data }, null, 2));
await fs.copyFile('research/original-assets/wethergatelogo.png', 'public/images/wethergate-logo.png');
await fs.copyFile('research/original-assets/cropped-wgtfavicon-32x32.png', 'public/images/favicon.png');
for (let id=1;id<=4;id++) {
  const source=`research/original-assets/wgts${id}-original.jpg`;
  for(const width of [640,1280,1920,2779]) {
    await sharp(source).rotate().resize({width,withoutEnlargement:true}).webp({quality:98,lossless:width===2779,effort:6}).toFile(`public/images/banner-${id}-${width}.webp`);
  }
  await sharp(source).rotate().resize({width:1920,withoutEnlargement:true}).webp({quality:94}).toFile(`public/images/wgts${id}.webp`);
}
for (const name of ['clocover', 'fallcover', 'footcover', 'handcover', 'headcover', 'hearcover', 'otherscover', 'respcover']) {
  await sharp(`research/original-assets/${name}-cat.png`).webp({ quality: 90 }).toFile(`public/images/${name}.webp`);
}
await sharp('research/original-assets/home-bg2.png').webp({lossless:true,effort:6}).toFile('public/images/mask-campaign.webp');
await sharp('research/original-assets/home-bg2.png').resize({width:480,withoutEnlargement:true}).webp({quality:94,effort:6}).toFile('public/images/mask-campaign-480.webp');
await sharp('research/original-assets/wgts1-scaled.jpg').resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 88 }).toFile('public/images/social-preview.jpg');
const sheetImages = ['wgts1.webp','wgts2.webp','wgts3.webp','wgts4.webp', ...data.slice(0,12).map(p=>p.images[0]?.small.replace('/images/','')).filter(Boolean)];
const cells = await Promise.all(sheetImages.map(async (name, i) => ({input: await sharp(`public/images/${name}`).resize(250,200,{fit:'contain',background:'#ffffff'}).png().toBuffer(),left:(i%4)*250,top:Math.floor(i/4)*220})));
await sharp({create:{width:1000,height:Math.ceil(cells.length/4)*220,channels:3,background:'#e9edf0'}}).composite(cells).png().toFile('research/asset-contact-sheet.png');
console.log(`Prepared ${data.length} real products and ${imageMap.size} original product images.`);
