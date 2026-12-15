import fs from 'node:fs/promises';
import sharp from 'sharp';
const dir='C:/Users/USER/Pictures/Screenshots';
const files=(await fs.readdir(dir)).filter(f=>/2026-12-14|2026-12-15/.test(f));
await fs.mkdir('research/screenshot-assets',{recursive:true});
await fs.writeFile('research/screenshot-assets/files.json',JSON.stringify(files));
for(let page=0;page<Math.ceil(files.length/20);page++){
 const layers=[];
 for(const [i,file] of files.slice(page*20,page*20+20).entries()){
  layers.push({input:await sharp(`${dir}/${file}`).resize(375,150,{fit:'contain',background:'white'}).toBuffer(),left:i%4*375,top:Math.floor(i/4)*180});
  layers.push({input:Buffer.from(`<svg width="375" height="25"><text x="5" y="18" font-size="14">${page*20+i}: ${file.slice(11,-4)}</text></svg>`),left:i%4*375,top:Math.floor(i/4)*180+150});
 }
 await sharp({create:{width:1500,height:900,channels:3,background:'#eee'}}).composite(layers).png().toFile(`research/screenshot-assets/sheet-${page}.png`);
}
console.log(files.length);
