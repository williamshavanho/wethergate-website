import fs from 'node:fs/promises';

// Transcribed from the user-supplied Halsted's screenshots, 14 December 2026.
// Supplier stock is deliberately not treated as Wethergate stock.
const rows = [
  ['Dromex Earmuff Extreme 30 Decibel CEM', 9.94, 'hearing-protection'],
  ['Dromex Earmuff Standard 24 Decibel JMB', 3.23, 'hearing-protection'],
  ['Dromex Earplug Corded Reusable SNR29 DR118C', 0.28, 'hearing-protection'],
  ['Dromex Earplug Detectable Reusable SNR29/30 DR118DET/DR090', 0.46, 'hearing-protection'],
  ['Stihl Visor and Earmuff Combo', 39.10, 'eye-face-protection'],
  ['Dromex Goggle Wide Vision Anti Mist DV-004 MAX', 5.54, 'eye-face-protection'],
  ['Dromex Goggles Welding Flipfront DVGW5', 2.51, 'eye-face-protection'],
  ['Dromex Goggles Wide Vision Clear DV-21', 0.94, 'eye-face-protection'],
  ['Dromex Spectacle Anti Scratch Clear DV026C', 0.88, 'eye-face-protection'],
  ['Dromex Spectacle Anti Scratch Clear DV1C', 1.02, 'eye-face-protection'],
  ['Dromex Spectacle Anti Scratch/Fog Clear DV12CAF', 1.16, 'eye-face-protection'],
  ['Dromex Spectacle Anti Scratch/Fog Clear DV55CAF', 2.08, 'eye-face-protection'],
  ['Dromex Spectacle Anti Scratch/Fog Green DV12GN', 0.85, 'eye-face-protection'],
  ['Dromex Spectacle Anti Scratch/Fog Grey DV12G', 0.82, 'eye-face-protection'],
  ['Dromex Spectacle Anti Scratch/Fog Grey DV55GAF', 2.10, 'eye-face-protection'],
  ['Dromex Spectacle Anti Scratch/Fog Yellow DV12AAF', 1.29, 'eye-face-protection'],
  ['Dromex Spectacle Sporty Mirror DV12M', 1.25, 'eye-face-protection'],
  ['Dromex Spectacle Welders Green DV026 IR5', 3.50, 'eye-face-protection'],
  ['Dromex Spoggle Anti Mist Clear DV326BCAF', 6.09, 'eye-face-protection'],
  ['Dromex Spoggle Anti Mist Grey DV326BGAF', 6.48, 'eye-face-protection'],
  ['Tradeweld Thermamax Welding Helmet Flip Front', 9.37, 'eye-face-protection'],
  ...['09', '11'].map(size => [`Bata Gumboots Job Master White 802 1061 Size ${size}`, 2.81, 'protective-footwear']),
  ...['05', '06', '07', '08', '09', '10', '11', '12'].map(size => [`Gumboots Duralight Black F1040 Size ${size}`, size === '12' ? 8.91 : 9.23, 'protective-footwear']),
  ...['05', '06', '07', '08', '09', '10', '11', '12'].map(size => [`Gumboots Duralight White F1030 Size ${size}`, 14.31, 'protective-footwear']),
  ...['05', '06'].map(size => [`Gumboots Egoli STC F1270 Size ${size}`, 18.55, 'protective-footwear']),
  ...['07', '08', '09', '10', '11', '12'].map(size => [`Gumboots Egoli STC F1270 Size ${size}`, 18.55, 'protective-footwear']),
  ...['05', '06', '07', '08', '09', '10', '11', '12'].map(size => [`Gumboots Gripper NSTC F1200 Size ${size}`, 12.46, 'protective-footwear']),
  ...['05', '06', '07', '08', '09', '10', '11', '12'].map(size => [`Gumboots Gripper STC F1210 Size ${size}`, ({'07': 14.17, '08': 14.33, '12': 13.29})[size] ?? 14.07, 'protective-footwear']),
];
rows.push(...[
  ['Dromex Gloves Black Max PU Coated PU2001B/9', 0.81],
  ['Dromex Gloves Chrome Candy 6cm Green GRIGREXEC', 2.40],
  ['Dromex Gloves Freezer PVC Orange 30cm GFREEZER', 6.18],
  ['Dromex Gloves Goatskin GGOAT10A', 2.59],
  ['Dromex Gloves Goatskin GGOAT9A', 2.37],
  ['Dromex Gloves Leather 20cm Apron Palm Red WELD/RED', 10.98],
  ['Dromex Gloves Leather 20cm Green WELD/6GR', 4.69],
  ['Dromex Gloves Leather 20cm Grey WELD/6', 3.75],
  ['Dromex Gloves Leather 35cm Green WELD/16GR', 9.94],
  ['Dromex Gloves Leather 6cm Green WELD/2.5GR', 3.43],
  ['Dromex Gloves Leather 6cm Grey WELD/2.5', 2.33],
  ['Dromex Gloves Nylon Miizu Size 09', 2.73],
  ['Dromex Gloves Nylon Miizu Size 10', 2.84],
  ['Dromex Gloves Rubber Household Yellow 10142YL', 0.85],
  ['Dromex Gloves Winter Miizu Size 9 LFM4001W9', 8.78],
  ['Dromex Rubber Gloves Heavy Duty 40cm H2-40', 3.86],
  ['Dromex Rubber Gloves Heavy Duty 55cm H2-55', 5.51],
  ['Gloves 26cm GP SEC0149', 2.89],
  ['Gloves 26cm Heavy Duty SEC0151', 3.68],
  ['Gloves 35cm GP SEC0154', 3.98],
].map(([name, price]) => [name, price, 'hand-protection']));
const file = 'src/data/products.json';
rows.push(
  ['Gloves 45cm GP SEC0150', 4.91, 'hand-protection'],
  ['Good Roots Garden Glove Landscape Burgundy Size S', 11.69, 'hand-protection'],
  ['Good Roots Garden Glove Landscape Forest Green Size L', 13.21, 'hand-protection'],
  ['QSA Dust Mask FFP1 2010 ea', 0.24, 'respiratory-protection'],
  ['QSA Dust Mask FFP2 Valve 2021', 0.51, 'respiratory-protection'],
  ['Paramount Raincape RC5922 PVC Yellow Size L', 8.73, 'protective-clothing'],
  ['Paramount Raincape RC5922 PVC Yellow Size M', 10.30, 'protective-clothing'],
  ...['Green', 'Navy'].flatMap(colour => ['L', 'M', 'S', 'XL'].map(size =>
    [`Paramount Raincoat 5002 Poly/PVC ${colour} Size ${size}`, 8.67, 'protective-clothing'])),
);
const data = JSON.parse(await fs.readFile(file, 'utf8'));
rows.push(
  ...['2XL', 'L', 'M', 'S', 'XL'].map(size => [`Paramount Rainsuit 2pc 5001 Poly/PVC Navy Size ${size}`, 10.60, 'protective-clothing']),
  ['Paramount Rainsuit 2pc 5001 Poly/PVC Yellow Size L', 12.20, 'protective-clothing'],
  ...['L', 'M', 'XL'].map(size => [`Paramount Rainsuit 5001 Poly/PVC Green Size ${size}`, 10.60, 'protective-clothing']),
  ['Paramount Rainsuit Reflective 2pc 5001 Poly/PVC Yellow 3XL', 14.66, 'protective-clothing'],
  ...['L', 'M', 'XL'].map(size => [`Paramount Rainsuit Reflective 2pc 5001 Poly/PVC Yellow ${size}`, 12.42, 'protective-clothing']),
  ['Paramount Rainsuit Reflective 2pc 6145 Poly/PVC Navy 2XL', 16.35, 'protective-clothing'],
  ['Paramount Rainsuit Reflective 2pc 6145 Poly/PVC Navy Size L', 13.86, 'protective-clothing'],
);
const categories = new Map(data.products.flatMap(p => p.categories).map(c => [c.slug, c]));
rows.push(
  ...['M', 'XL'].map(size => [`Paramount Rainsuit Reflective 2pc 6145 Poly/PVC Navy Size ${size}`, 13.86, 'protective-clothing']),
  ...['2XL', 'L', 'M', 'XL'].map(size => [`Rainsuit Reflective 5001 High Vis Orange Size ${size}`, 12.42, 'protective-clothing']),
  ['Rainsuit Reflective 5001 Poly/PVC Hi-Vis Orange Size 3XL', 11.39, 'protective-clothing'],
  ['Rainsuit Reflective 5001 Poly/PVC Hi-Vis Orange Size S', 12.42, 'protective-clothing'],
);
const audit = [];
rows.push(['Dromex Reflective Vest ID Pouch Lime X Large', 4.05, 'protective-clothing']);
rows.push(
  ...[
    ['Cartridge Drop In Acid/Organic RP357 Grey B1 Per Pair', 12.16],
    ['Cartridge Drop In Dust/Metallic RP374 White P2 Per Pair', 11.87],
    ['Dromex Cartridge Twin Unitfit Filter A1 Per Pair', 7.26],
    ['Dromex Cartridge Twin Unitfit Filter A2 Per Pair', 9.12],
    ['Dromex Cartridge Twin Unitfit Filter ABEK1 Per Pair', 16.03],
    ['Dromex Respirator Double Blue DH102', 7.40],
    ['Dromex Respirator Single Blue DH101', 4.98],
    ['Mask Dust Disposable RP100', 0.23],
    ['QSA Dust Mask FFP2 2020', 0.32],
    ['Respirator Drop In Single RP191/R743S/RP 9040/RS005', 8.28],
  ].map(([name, price]) => [name, price, 'respiratory-protection']),
  ...['Blue', 'Green', 'White', 'Yellow'].map(colour => [`Apron Nylon ${colour} 69 X 107cm`, 7.57, 'protective-clothing']),
  ['Archer Trousers Flat Front Chino EM-157 Khaki Size 30', 11.48, 'protective-clothing'],
);
rows.push(
  ...['34', '36'].map(size => [`Archer Trousers Flat Front Chino EM-157 Khaki Size ${size}`, 11.48, 'protective-clothing']),
  ...['06', '07', '08', '09', '10', '11', '12'].map(size => [`Bova Boot Chelsea Black 90006 Size ${size}`, 69.30, 'protective-footwear']),
  ['Bova Shoes Neoflex Black 90004 Size 12', 49.98, 'protective-footwear'],
  ['Bunny Jacket Reflective Hi-Vis Orange 30/090/OR/XXL', 60.56, 'protective-clothing'],
  ['Dromex Apron Leather 60 X 120cm ARC', 14.26, 'protective-clothing'],
  ['Dustcoat 3390 Royal Blue 32/34 Size S', 10.63, 'protective-clothing'],
  ['Dustcoat 3390 Royal Blue 36/38 Size M', 10.66, 'protective-clothing'],
);
rows.push(
  ['Dustcoat 3390 Royal Blue 40/42 Size L', 10.67, 'protective-clothing'],
  ['Dustcoat 3390 Royal Blue 44/46 Size XL', 10.66, 'protective-clothing'],
  ['Dustcoat 3390 Royal Blue 48/50 Size 2XL', 10.65, 'protective-clothing'],
  ...[['32/34', 'S', 10.65], ['36/38', 'M', 10.66], ['40/42', 'L', 10.65], ['44/46', 'XL', 10.65], ['48/50', '2XL', 10.65]]
    .map(([range, size, price]) => [`Dustcoat 3390 White ${range} Size ${size}`, price, 'protective-clothing']),
  ['Falcon Knee Cap Protector Tilers (FTPA001)', 12.89, 'other'],
  ['Jacket Shaft Sinking Size L', 16.55, 'protective-clothing'],
  ['Jacket Shaft Sinking Size XL', 18.80, 'protective-clothing'],
  ...[['2XL', 17.04], ['3XL', 17.78], ['L', 16.76], ['M', 19.03]]
    .map(([size, price]) => [`Javlin Maid 3-Piece Uniform 3933/6257 Size ${size}`, price, 'protective-clothing']),
);
rows.push(
  ['Javlin Maid 3-Piece Uniform 3933/6257 Size S', 17.69, 'protective-clothing'],
  ['Javlin Maid 3-Piece Uniform 3933/6257 Size XL', 17.19, 'protective-clothing'],
  ...[
    ['Black', 'L', 7.36], ['Black', 'M', 7.33], ['Black', 'XXL', 7.14],
    ['Blue', 'L', 7.39], ['Blue', 'M', 7.26],
    ['Grey', 'L', 7.35], ['Grey', 'M', 7.31], ['Grey', 'XL', 7.31], ['Grey', 'XXL', 7.35],
    ['Orange', 'L', 7.35], ['Orange', 'M', 7.30], ['Orange', 'XL', 7.17], ['Orange', 'XXL', 7.35],
  ].map(([colour, size, price]) => [`Javlin T Shirt Cotton ${colour} Size ${size}`, price, 'protective-clothing']),
);
rows.push(
  ['Javlin T Shirt Cotton Red Size XXL', 7.00, 'protective-clothing'],
  ['Javlin T Shirt Cotton White Size L', 6.62, 'protective-clothing'],
  ['Javlin T Shirt Cotton White Size M', 6.60, 'protective-clothing'],
  ...[['38', 27.00], ['40', 27.00], ['42', 27.00], ['44', 27.00], ['46', 29.18], ['48', 29.18], ['50', 27.00]]
    .map(([size, price]) => [`Javlin Worksuit 4641 Hi-Vis Orange/Navy Size ${size} Poly Cotton`, price, 'protective-clothing']),
  ...[['42', 27.20], ['46', 27.00], ['48', 27.00], ['50', 28.57]]
    .map(([size, price]) => [`Javlin Worksuit 4641 Hi-Vis Yellow/Navy Size ${size} Poly Cotton`, price, 'protective-clothing']),
);
rows.push(
  ...[['46', 13.55], ['48', 13.62]].map(([size, price]) =>
    [`Overalls 3002/3852 Royal Blue Size ${size} Poly`, price, 'protective-clothing']),
  ...[['34', 15.17], ['36', 15.02], ['38', 14.93], ['46', 14.98], ['48', 15.07], ['50', 15.33]]
    .map(([size, price]) => [`Overalls 4362 Reflective Royal Blue Size ${size} Poly`, price, 'protective-clothing']),
  ...[['36', 18.17], ['38', 18.11], ['40', 18.12], ['42', 18.16], ['44', 18.21], ['46', 18.12], ['48', 18.15]]
    .map(([size, price]) => [`Paramount Reflect Worksuit Elasticated 4867 Royal Blue ${size}`, price, 'protective-clothing']),
);
rows.push(
  ['Paramount Reflect Worksuit Elasticated 4867 Royal Blue 50', 18.05, 'protective-clothing'],
  ...[['34', 17.67], ['36', 18.17], ['40', 18.17], ['44', 18.79], ['46', 18.90], ['48', 18.31], ['50', 23.27]]
    .map(([size, price]) => [`Paramount Worksuit 3333 Acid Resistant Size ${size} Poly`, price, 'protective-clothing']),
  ...[['36', 16.45], ['38', 16.40], ['40', 16.41], ['42', 16.41], ['44', 16.37], ['46', 16.44], ['48', 16.19]]
    .map(([size, price]) => [`Paramount Worksuit 3333 Navy Blue Size ${size} Poly`, price, 'protective-clothing']),
);
const videoRows = [
  ...['36', '38', '40', '42', '44', '46', '48', '50'].map(size =>
    [`Reflect Worksuit 4007 Royal Blue ${size}`, size === '50' ? 13.01 : 13.22, 'protective-clothing']),
  ['Salty Soft Shell Jacket Mens 7395 Black L', 36.73, 'protective-clothing'],
  ['Salty Soft Shell Jacket Mens 7395 Black M', 30.26, 'protective-clothing'],
  ['Salty Soft Shell Jacket Mens 7395 Black XL', 38.12, 'protective-clothing'],
  ['Salty Soft Shell Jacket Mens 7395 Navy XL', 32.81, 'protective-clothing'],
  ...[['L', 18.62], ['M', 18.17], ['XL', 23.97]].map(([size, price]) =>
    [`Trousers Shaft Sinking Size ${size}`, price, 'protective-clothing']),
  ...[['36', 12.43], ['38', 12.43], ['40', 12.43], ['42', 12.43], ['44', 12.24], ['46', 12.24], ['48', 12.21], ['50', 12.25]]
    .map(([size, price]) => [`Worksuit 3333/3606 Royal Blue Size ${size} Poly`, price, 'protective-clothing']),
];
const videoNames = new Set(videoRows.map(row => row[0]));
rows.push(...videoRows);
rows.push(
  ...['07', '08', '09'].map(size => [`Bata Shoes Safari Traditional Size ${size}`, 27.23, 'protective-footwear']),
  ...['07', '08', '09', '10', '11'].map(size =>
    [`Bova Boot Cruiser Brown 30441 Size ${size}`, size === '10' ? 81.14 : 86.97, 'protective-footwear']),
);
rows.push(
  ...['07', '08', '09', '10', '11'].map(size => [`Bova Boot Cruiser Chocolate 30441 Size ${size}`, 86.91, 'protective-footwear']),
  ['Bova Boot Hiker 2.0 Black 21013 Size 08', 5.15, 'protective-footwear'],
  ...['06', '07', '08', '09', '10', '11'].map(size => [`Bova Boot Maverick Black 60002/4 Size ${size}`, 41.04, 'protective-footwear']),
  ['Bova Lace 125cm Art 3653 Round Pink', 0.10, 'protective-footwear'],
  ...['06', '07'].map(size => [`Bova Shoes Chelsea Brown 90006 Size ${size}`, 70.37, 'protective-footwear']),
);
rows.push(
  ...['08', '09', '10', '12'].map(size => [`Bova Shoes Chelsea Brown 90006 Size ${size}`, 70.37, 'protective-footwear']),
  ...[['07', 46.66], ['10', 47.77], ['11', 47.77]].map(([size, price]) =>
    [`Bova Shoes Neoflex Black 90004 Size ${size}`, price, 'protective-footwear']),
  ...[['07', 44.59], ['08', 44.59], ['10', 50.25]].map(([size, price]) =>
    [`Bova Shoes Neogrip Black 90005 Size ${size}`, price, 'protective-footwear']),
  ...['06', '07', '08', '09'].map(size => [`Bova Shoes Radical Black 60001/3 Size ${size}`, 39.03, 'protective-footwear']),
);
rows.push(
  ...['10', '11', '12'].map(size => [`Bova Shoes Radical Black 60001/3 Size ${size}`, 39.03, 'protective-footwear']),
  ['Footology Ankle Sock ACC 13567/475 Size 3(3-7)', 4.26, 'protective-footwear'],
  ['Footology Ankle Sock ACC 13567/475 Size 8(8-13)', 4.30, 'protective-footwear'],
  ...['08', '09', '10', '11'].map(size => [`Footology Footbed Elastopan pair ACC13561-BLK-${size}`, 5.15, 'protective-footwear']),
  ['Footology Smelter Sock ACC 13672/482', 8.55, 'protective-footwear'],
  ...['06', '11', '12'].map(size => [`Lemaitre Boot Falcon Black 8027 Size ${size}`, 45.38, 'protective-footwear']),
  ['Lemaitre Boots Maxeco Pro Black 8131 Size 11', 31.53, 'protective-footwear'],
  ['Lemaitre Boots Zeus Black 8115 Size 06', 61.10, 'protective-footwear'],
);
rows.push(
  ...['08', '09', '10', '12'].map(size => [`Lemaitre Boots Zeus Black 8115 Size ${size}`, 61.10, 'protective-footwear']),
  ...['05', '06', '07', '09', '10', '11'].map(size =>
    [`Lemaitre Boots Zeus Brown 8115 Size ${size}`, size === '06' ? 73.87 : 61.10, 'protective-footwear']),
  ...[['07', 19.50], ['08', 35.59], ['10', 19.51], ['11', 19.48], ['12', 19.48]].map(([size, price]) =>
    [`Lemaitre Safety Shoe Ben 8003-BGY-${size}`, price, 'protective-footwear']),
);
rows.push(
  ...['07', '08', '11'].map(size => [`Lemaitre Shoe Falcon Black 8030 Size ${size}`, 37.76, 'protective-footwear']),
  ...['06', '07', '08', '09', '10', '11'].map(size => [`Lemaitre Shoes Eros Black 8010/8088 Size ${size}`, 57.93, 'protective-footwear']),
  ['Lemaitre Shoes Robust 8102/8112 Black Size 07', 32.09, 'protective-footwear'],
);
rows.push(
  ...['08', '09', '10', '11', '12'].map(size => [`Lemaitre Shoes Robust 8102/8112 Black Size ${size}`, 32.09, 'protective-footwear']),
  ...['04', '06', '07', '08'].map(size => [`Sisi Shoes Jennifer 55005 Black Size ${size}`, 51.93, 'protective-footwear']),
);
rows.push(
  ...['06', '07', '08'].map(size => [`Sisi Shoes Venice 51002 Size ${size}`, 39.54, 'protective-footwear']),
  ['Buffalo B16/B20 Chainsaw Trousers Large', 147.02, 'protective-clothing'],
  ...[['L', 6.44], ['M', 6.40], ['XL', 6.51]].map(([size, price]) =>
    [`Dromex Kidney Belt Elasticated Size ${size}`, price, 'other']),
  ['Dromex Reflective Vest 2 Tone Zip ID Orange/Lime Large SA2T', 5.31, 'protective-clothing'],
  ['Dromex Reflective Vest 2 Tone Zip ID Orange/Lime X Large SA2', 5.31, 'protective-clothing'],
  ['Dromex Reflective Vest ID Pouch Lime 2X Large', 4.19, 'protective-clothing'],
  ['Dromex Reflective Vest ID Pouch Lime Large', 4.05, 'protective-clothing'],
  ['Dromex Reflective Vest ID Pouch Lime Medium', 4.05, 'protective-clothing'],
);
rows.push(...['Large', 'Medium', 'X Large'].map(size =>
  [`Dromex Reflective Vest ID Pouch Orange ${size}`, 4.05, 'protective-clothing']));
rows.push(...[[12, 69.39], [20, 115.27], [25, 168.04]].map(([diameter, price]) =>
  [`Mining Hose Green ${diameter}mm x 30m Roll`, price, 'other']));
rows.push(
  ['Tape Barrier 75mm X 500M Chevron Red and White', 13.01, 'other'],
  ['Tape Barrier Netting 1.0m x 50M Roll', 30.09, 'other'],
  ['Topline Croc-Grip Anti-Slip Grit Tape 48mm x 5m Black/Yellow', 21.77, 'other'],
  ['Tork Craft Glass and Tile Drill Set 5Pce TCGD5PC', 18.58, 'other'],
  ['Trousers Chain Saw', 11.32, 'protective-clothing'],
  ['Whistle Police Cp', 1.48, 'other'],
);
for (const [index, [name, supplierPrice, category]] of rows.entries()) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const price = Math.round(Math.round(supplierPrice * 100) * 140 / 100) / 100;
  const existing = data.products.find(p => p.slug === slug);
  const product = {
    id: existing?.id ?? 900001 + index, name, slug,
    permalink: `/product/${slug}/`, description: existing?.description ?? '',
    ...(existing?.sku ? {sku: existing.sku} : {}),
    price, regularPrice: price, currency: 'USD', onSale: false,
    inStock: false, purchasable: false, hasOptions: false,
    categories: [categories.get(category)], images: existing?.images ?? [], attributes: [],
    source: { supplier: 'Halsteds', url: 'https://halsteds.co.zw/msasa_store/categories/safety-wear',
      capturedAt: '2026-12-14', method: 'User-supplied screenshot', supplierPrice,
      markupPercent: 40, imagePending: !(existing?.images?.length), availability: 'Unconfirmed' },
  };
  if (name === 'Stihl Visor and Earmuff Combo') product.categories.push(categories.get('hearing-protection'));
  if (videoNames.has(name)) Object.assign(product.source, {
    method: 'User-supplied screen recording',
    recording: 'Screen Recording 2026-12-14 153214.mp4',
  });
  if (existing) Object.assign(existing, product); else data.products.push(product);
  audit.push({name, supplierPrice, price, categories: product.categories.map(c => c.name)});
}
await fs.writeFile(file, JSON.stringify(data, null, 2) + '\n');
await fs.writeFile('research/halsteds-screenshot-import.json', JSON.stringify(audit, null, 2) + '\n');
console.log(`Imported ${rows.length} unique screenshot products with 40% markup.`);
