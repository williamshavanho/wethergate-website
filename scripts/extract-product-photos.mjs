import fs from 'node:fs/promises';
import sharp from 'sharp';
const files=JSON.parse(await fs.readFile('research/screenshot-assets/files.json','utf8'));
const data=JSON.parse(await fs.readFile('src/data/products.json','utf8'));
// Screenshot index, column (zero based), exact family prefix. Sizes share the same photographed item.
const mappings=[
 [0,0,'Dromex Earmuff Extreme'],[0,1,'Dromex Earmuff Standard'],[0,2,'Dromex Earplug Corded'],[0,3,'Dromex Earplug Detectable'],[0,4,'Stihl Visor'],
 [1,0,'Dromex Goggle Wide'],[1,1,'Dromex Goggles Welding'],[1,2,'Dromex Goggles Wide'],[1,3,'Dromex Spectacle Anti Scratch Clear DV026C'],[1,4,'Dromex Spectacle Anti Scratch Clear DV1C'],
 [2,0,'Dromex Spectacle Anti Scratch/Fog Clear DV12'],[2,1,'Dromex Spectacle Anti Scratch/Fog Clear DV55'],[2,2,'Dromex Spectacle Anti Scratch/Fog Green'],[2,3,'Dromex Spectacle Anti Scratch/Fog Grey DV12'],[2,4,'Dromex Spectacle Anti Scratch/Fog Grey DV55'],
 [3,0,'Dromex Spectacle Anti Scratch/Fog Yellow'],[3,1,'Dromex Spectacle Sporty'],[3,2,'Dromex Spectacle Welders'],[3,3,'Dromex Spoggle Anti Mist Clear'],[3,4,'Dromex Spoggle Anti Mist Grey'],[4,0,'Tradeweld Thermamax'],
 [5,0,'Bata Gumboots'],[5,2,'Gumboots Duralight Black'],[7,0,'Gumboots Duralight White'],[9,0,'Gumboots Egoli'],[10,1,'Gumboots Gripper NSTC'],[11,4,'Gumboots Gripper STC'],
 [14,0,'Dromex Gloves Black'],[14,1,'Dromex Gloves Chrome'],[14,2,'Dromex Gloves Freezer'],[14,3,'Dromex Gloves Goatskin GGOAT10'],[14,4,'Dromex Gloves Goatskin GGOAT9'],
 [15,0,'Dromex Gloves Leather 20cm Apron'],[15,1,'Dromex Gloves Leather 20cm Green'],[15,2,'Dromex Gloves Leather 20cm Grey'],[15,3,'Dromex Gloves Leather 35cm'],[15,4,'Dromex Gloves Leather 6cm Green'],
 [16,0,'Dromex Gloves Leather 6cm Grey'],[16,1,'Dromex Gloves Nylon Miizu Size 09'],[16,2,'Dromex Gloves Nylon Miizu Size 10'],[16,3,'Dromex Gloves Rubber Household'],[16,4,'Dromex Gloves Winter'],
 [17,0,'Dromex Rubber Gloves Heavy Duty 40'],[17,1,'Dromex Rubber Gloves Heavy Duty 55'],[17,2,'Gloves 26cm GP'],[17,3,'Gloves 26cm Heavy'],[17,4,'Gloves 35cm'],
 [18,0,'Gloves 45cm'],[18,1,'Good Roots Garden Glove Landscape Burgundy'],[18,2,'Good Roots Garden Glove Landscape Forest'],[18,3,'QSA Dust Mask FFP1'],[18,4,'QSA Dust Mask FFP2 Valve'],
 [19,0,'Paramount Raincape'],[20,0,'Paramount Raincoat 5002 Poly/PVC Green'],[20,2,'Paramount Raincoat 5002 Poly/PVC Navy'],
 // Use the photograph matching the named colour rather than supplier composite images.
 [21,0,'Paramount Rainsuit 2pc 5001 Poly/PVC Navy'],[22,0,'Paramount Rainsuit 2pc 5001 Poly/PVC Yellow'],[22,1,'Paramount Rainsuit 5001 Poly/PVC Green'],
 [23,0,'Paramount Rainsuit Reflective 2pc 5001 Poly/PVC Yellow'],[23,3,'Paramount Rainsuit Reflective 2pc 6145'],[24,2,'Rainsuit Reflective 5001'],
 [26,0,'Dromex Reflective Vest ID Pouch Lime'],
 [27,0,'Cartridge Drop In Acid'],[27,1,'Cartridge Drop In Dust'],[27,2,'Dromex Cartridge Twin Unitfit Filter A1'],[27,3,'Dromex Cartridge Twin Unitfit Filter A2'],[27,4,'Dromex Cartridge Twin Unitfit Filter ABEK1'],
 [28,0,'Dromex Respirator Double'],[28,1,'Dromex Respirator Single'],[28,2,'Mask Dust Disposable'],[28,3,'QSA Dust Mask FFP2 2020'],[28,4,'Respirator Drop In Single'],
 [29,0,'Apron Nylon Blue'],[29,1,'Apron Nylon Green'],[29,2,'Apron Nylon White'],[29,3,'Apron Nylon Yellow'],[29,4,'Archer Trousers'],
 [30,2,'Bova Boot Chelsea Black'],[32,0,'Bunny Jacket'],[32,1,'Dromex Apron Leather'],[33,0,'Dustcoat 3390 Royal'],[33,3,'Dustcoat 3390 White'],[34,3,'Falcon Knee'],[34,4,'Jacket Shaft'],[35,1,'Javlin Maid'],
 [36,2,'Javlin T Shirt Cotton Black'],[37,0,'Javlin T Shirt Cotton Blue'],[37,2,'Javlin T Shirt Cotton Grey'],[38,1,'Javlin T Shirt Cotton Orange'],[39,0,'Javlin T Shirt Cotton Red'],[39,1,'Javlin T Shirt Cotton White'],
 [40,0,'Javlin Worksuit 4641 Hi-Vis Orange'],[41,1,'Javlin Worksuit 4641 Hi-Vis Yellow'],[42,0,'Overalls 3002'],[42,2,'Overalls 4362'],[43,3,'Paramount Reflect Worksuit Elasticated'],[45,2,'Paramount Worksuit 3333 Acid'],[46,3,'Paramount Worksuit 3333 Navy'],
 [48,0,'Bata Shoes Safari'],[50,0,'Bova Boot Cruiser Brown'],[51,0,'Bova Boot Cruiser Chocolate'],[52,0,'Bova Boot Hiker'],[52,1,'Bova Boot Maverick'],[53,2,'Bova Lace'],[53,3,'Bova Shoes Chelsea Brown'],
 [55,0,'Bova Shoes Neoflex'],[55,3,'Bova Shoes Neogrip'],[56,1,'Bova Shoes Radical'],[57,3,'Footology Ankle Sock'],[58,0,'Footology Footbed'],[58,4,'Footology Smelter'],
 [59,0,'Lemaitre Boot Falcon'],[59,3,'Lemaitre Boots Maxeco'],[60,0,'Lemaitre Boots Zeus Black'],[60,4,'Lemaitre Boots Zeus Brown'],[62,0,'Lemaitre Safety Shoe Ben'],[63,0,'Lemaitre Shoe Falcon'],[63,3,'Lemaitre Shoes Eros'],[64,4,'Lemaitre Shoes Robust'],[66,0,'Sisi Shoes Jennifer'],[67,0,'Sisi Shoes Venice'],
 [68,0,'Buffalo B16'],[68,1,'Dromex Kidney'],[68,4,'Dromex Reflective Vest 2 Tone'],[70,0,'Dromex Reflective Vest ID Pouch Orange'],[72,3,'Mining Hose'],
 [74,4,'Reflect Worksuit 4007'],[76,2,'Tape Barrier 75'],[76,3,'Tape Barrier Netting'],[76,4,'Topline Croc'],[77,0,'Tork Craft'],[77,2,'Whistle Police'],
];
const manifest=[];
const overrides={4:{start:62,step:300},26:{start:35,step:300},39:{start:15,step:300},50:{start:98,step:300},51:{start:38,step:300},52:{start:75,step:300},53:{start:80,step:300},54:{start:212,step:300},67:{start:46,step:300},77:{start:73,step:300}};
for(const [index,col,prefix] of mappings){
 const source=`C:/Users/USER/Pictures/Screenshots/${files[index]}`;
 const meta=await sharp(source).metadata();
 const geometry=overrides[index]??{start:Math.max(8,(meta.width-1500)/2+10),step:300};
 const left=Math.round(geometry.start+col*geometry.step+5);
 const top=index===67?55:30;
 const width=Math.min(280,meta.width-left);
 const height=Math.min(265,meta.height-top);
 const base=`screenshot-${index}-${col}`;
 // Do not invent missing detail or enlarge the captured photo.
 const crop=await sharp(source).extract({left,top,width,height}).toBuffer();
 await sharp(crop).webp({quality:90}).toFile(`public/images/${base}.webp`);
 const matching=data.products.filter(p=>p.source&&p.name.startsWith(prefix));
 if(!matching.length)throw Error(`Unmatched photo: ${prefix}`);
 for(const p of matching){
  p.images=[{src:`/images/${base}.webp`,small:`/images/${base}.webp`,smallWidth:width,width,height,originalWidth:width,originalHeight:height,alt:p.name,original:files[index]}];
  p.source.imagePending=false;
  p.source.imageMethod='Cropped from user screenshot; shared across matching sizes';
  manifest.push({id:p.id,name:p.name,file:`/images/${base}.webp`,screenshot:files[index],crop:{left,top,width,height}});
 }
}
for(const [second,col,prefix] of [[15,0,'Salty Soft Shell Jacket Mens 7395 Black'],[15,2,'Trousers Shaft Sinking'],[20,0,'Worksuit 3333/3606']]){
 const width=270,height=260,left=32+col*300,top=22;
 const filename=`recording-${second}-${col}.webp`;
 await sharp(`research/screenshot-assets/video-${second}.png`).extract({left,top,width,height}).webp({quality:90}).toFile(`public/images/${filename}`);
 for(const p of data.products.filter(p=>p.source&&p.name.startsWith(prefix))){
  p.images=[{src:`/images/${filename}`,small:`/images/${filename}`,smallWidth:width,width,height,originalWidth:width,originalHeight:height,alt:p.name,original:'Screen Recording 2026-12-14 153214.mp4'}];
  p.source.imagePending=false;
  p.source.imageMethod='Cropped from user recording; shared across matching sizes';
  manifest.push({id:p.id,name:p.name,file:`/images/${filename}`,recording:'Screen Recording 2026-12-14 153214.mp4',second,crop:{left,top,width,height}});
 }
}
await fs.writeFile('src/data/products.json',JSON.stringify(data,null,2)+'\n');
await fs.writeFile('research/screenshot-assets/manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log(`Assigned ${manifest.length} photos; pending:`,data.products.filter(p=>p.source&&!p.images.length).map(p=>p.name));
const photos=[...new Set(manifest.map(p=>p.file))];
const layers=[];
for(const [i,name] of photos.entries()){
 layers.push({input:await sharp(`public${name}`).resize(110,100,{fit:'contain',background:'white'}).png().toBuffer(),left:i%10*120,top:Math.floor(i/10)*125});
 layers.push({input:Buffer.from(`<svg width="120" height="20"><text x="0" y="14" font-size="11">${name.split('/').at(-1).replace('.webp','')}</text></svg>`),left:i%10*120,top:Math.floor(i/10)*125+100});
}
await sharp({create:{width:1200,height:Math.ceil(photos.length/10)*125,channels:3,background:'#eee'}}).composite(layers).png().toFile('research/screenshot-assets/crops-review.png');
