import fs from 'node:fs/promises';
const file='src/data/products.json';
const data=JSON.parse(await fs.readFile(file,'utf8'));
const replacements=[
 {id:900237,reference:'Salty Soft Shell Jacket Mens 7395 Black XL',caption:'Black colour shown. This listing is for navy.'},
 {id:900357,reference:'Buffalo B16/B20 Chainsaw Trousers Large',caption:'Related chainsaw trouser style shown. Actual product may differ.'},
];
for(const entry of replacements){
 const product=data.products.find(p=>p.id===entry.id);
 const reference=data.products.find(p=>p.name===entry.reference);
 if(!product||!reference?.images.length)throw Error(`Missing reference: ${entry.reference}`);
 product.images=reference.images.map(image=>({...image,alt:`${entry.reference} — representative image for ${product.name}`,representative:true,caption:entry.caption}));
 product.source.imagePending=false;
 product.source.imageMethod='Representative image reused from related catalogue listing';
 product.source.imageReferenceProductId=reference.id;
}
await fs.writeFile(file,JSON.stringify(data,null,2)+'\n');
console.log('Filled both missing product images with captioned related images.');
