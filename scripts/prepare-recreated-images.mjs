import fs from 'node:fs/promises';
import sharp from 'sharp';
const root='research/recreated-product-images';
await fs.mkdir(root,{recursive:true});
const batch=JSON.parse(await fs.readFile('research/product-image-recreation.json','utf8'));
const data=JSON.parse(await fs.readFile('src/data/products.json','utf8'));
const manifest=[];
for(const [index,item] of batch.items.entries()){
 const key=item.file.split('/').at(-1).replace('.webp','');
 const large=`/images/recreated-${key}-1280.webp`;
 const small=`/images/recreated-${key}-360.webp`;
 await sharp(item.path).resize(1280,1280,{fit:'contain',background:'white'}).webp({quality:88}).toFile(`public${large}`);
 await sharp(item.path).resize(360,360,{fit:'contain',background:'white'}).webp({quality:84}).toFile(`public${small}`);
 const matches=data.products.filter(p=>p.source&&p.images.some(photo=>photo.src===item.file||photo.src===large));
 for(const p of matches){
  p.images=[{src:large,small,smallWidth:360,width:1280,height:1280,originalWidth:1280,originalHeight:1280,alt:p.name,original:item.file}];
  p.source.imageMethod='AI recreation from supplied product screenshot or recording; retailer branding removed';
 }
 manifest.push({index,key,reference:item.file,large,small,productIds:matches.map(p=>p.id)});
}
await fs.writeFile('src/data/products.json',JSON.stringify(data,null,2)+'\n');
await fs.writeFile(`${root}/manifest.json`,JSON.stringify(manifest,null,2)+'\n');
for(let page=0;page<Math.ceil(manifest.length/30);page++){
 const layers=[];
 for(const [i,entry] of manifest.slice(page*30,page*30+30).entries()){
  layers.push({input:await sharp(`public${entry.large}`).resize(180,180).png().toBuffer(),left:i%6*200+10,top:Math.floor(i/6)*215});
  layers.push({input:Buffer.from(`<svg width="200" height="30"><text x="5" y="16" font-size="13">${entry.index}: ${entry.key}</text></svg>`),left:i%6*200,top:Math.floor(i/6)*215+180});
 }
 await sharp({create:{width:1200,height:1075,channels:3,background:'#eee'}}).composite(layers).png().toFile(`${root}/review-${page}.png`);
}
console.log(`Prepared ${manifest.length} recreated assets for ${manifest.reduce((n,p)=>n+p.productIds.length,0)} listings.`);
