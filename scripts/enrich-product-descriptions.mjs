import fs from 'node:fs/promises';
const file='src/data/products.json';
const data=JSON.parse(await fs.readFile(file,'utf8'));
const sources={
  hearing:'https://www.dromex.co.za/head-and-face/hearing/',
  eyes:'https://www.dromex.co.za/head-and-face/eyewear/',
  gloves:'https://www.dromex.co.za/gloves/',
  bova:'https://www.bova.co.za/shop',
  wayne:'https://www.wayne-safety.com/wp-content/uploads/2025/06/WAYNE-2025-PRODUCT-CATALOGUE.pdf',
  javlin:'https://javlinstore.com/wp-content/uploads/2025/03/Javlin-Workwear-2025.pdf',
  rain:'https://javlinstore.com/product/polyester-pvc-rain-suit/',
  lemaitre:'https://lemaitre.co.za/wp-content/uploads/22037-Lemaitre-Digital-Condensed-Catalogue-2026-Print-V4-DJ.pdf',
  qsa:'https://www.dromex.co.za/respiratory/disposable-masks/',
  respirator:'https://simonworkwear.co.za/wp-content/themes/simonworkwear/Catalogues/Dromex%20Catalogue_email.pdf',
  footology:'https://footology.co.za/our-products/',
  sisi:'https://www.treadsafe.co.za/productpage/366/Sisi_Jennifer_Ladies_Safety_Shoe',
  drill:'https://www.chamberlains.co.za/tork-craft-5-piece-tile-glass-drill-bit-set-tcgd5pc-1072776',
};
// Short, original summaries. No inferred certification or protection ratings.
const rules=[
 [/Earmuff Extreme/, 'Twin-point mounted cups with a low risk of entanglement on machinery. Designed for extended wear, with durable self-adjusting ABS cups, a close-fitting wire headband and soft foam cushions. Large cups provide hearing protection in high-noise environments.', 'hearing'],
 [/Earmuff Standard/, 'Dromex JM-B headband earmuffs for hearing protection. The overhead band holds the two ear cups in position; this listing is the standard 24-decibel model.', 'hearing'],
 [/Earplug Corded/, 'Reusable blue Dromex DR-118C earplugs joined by a cord, allowing the pair to stay together between uses.', 'hearing'],
 [/Earplug Detectable/, 'Corded, reusable detectable earplugs from the Dromex hearing-protection range. The detectable design helps locate a misplaced plug.', 'hearing'],
 [/DV12|DV55|DV026|DV1C|Spoggle|Goggle/, 'Dromex protective eyewear in the lens colour and model listed. Choose the lens and fit to suit the task.', 'eyes'],
 [/Duralight/, 'Wayne Duralight knee-length gumboots with flexible PVC construction and a soft toe. The tall pull-on design covers the foot and lower leg.', 'wayne'],
 [/Egoli STC/, 'Wayne Egoli knee-length gumboots with a steel toe cap. A tall pull-on design provides coverage for the foot and lower leg.', 'wayne'],
 [/Gripper STC/, 'Wayne Gripper F1210 steel-toe gumboots with a tall pull-on design for work requiring lower-leg coverage.', 'wayne'],
 [/Bova.*Neoflex/, 'Bova Neoflex 90004 lace-up safety boots for everyday industrial work. The ankle-height design combines a leather upper with a steel toe cap.', 'bova'],
 [/Bova.*Neogrip/, 'Bova Neogrip 90005 low-cut lace-up safety shoes with leather uppers and steel toe caps for industrial work.', 'bova'],
 [/Bova.*Maverick/, 'Bova Maverick 60002 lace-up safety boots with steel toe caps. The ankle-height design is intended for everyday industrial work.', 'bova'],
 [/Bova.*Radical/, 'Bova Radical 60001 low-cut lace-up safety shoes with steel toe caps for everyday industrial work.', 'bova'],
 [/Bova.*Chelsea/, 'Bova Chelsea 90006 slip-on safety boots with elastic side panels and steel toe caps. The pull-on design offers an alternative to lace-up footwear.', 'bova'],
 [/Lemaitre.*Zeus/, 'Lemaitre Zeus 8115 Chelsea-style safety boots with elastic side panels, steel toe caps and dual-density PU soles.', 'lemaitre'],
 [/Lemaitre.*Eros/, 'Lemaitre Eros slip-on safety shoes with steel toe caps and dual-density PU soles. The low-cut design is easy to put on and remove.', 'lemaitre'],
 [/Lemaitre.*Robust/, 'Lemaitre Robust black lace-up safety shoes with steel toe caps and dual-density PU soles for everyday workwear.', 'lemaitre'],
 [/Lemaitre.*Maxeco Pro/, 'Lemaitre Maxeco Pro 8131 safety boots from the Gladius range, combining a steel toe cap with a dual-density PU sole.', 'lemaitre'],
 [/Lemaitre.*Falcon/, 'Lemaitre Falcon safety footwear in the model and size listed. The lace-up design allows the fit to be adjusted around the foot.', 'lemaitre'],
 [/Sisi.*Jennifer/, 'Sisi Jennifer 55005 safety shoes designed for women, with leather uppers, a padded collar and tongue, lace-up fastening and a steel toe cap.', 'sisi'],
 [/Javlin Worksuit 4641/, 'Javlin 4641 two-tone polycotton work suit supplied as a jacket and trousers. Contrasting high-visibility panels and reflective bands feature on the upper body and legs.', 'javlin'],
 [/Dustcoat 3390/, 'Javlin 3390 button-front dust coat with a lapel collar, chest pocket, lower patch pockets and back vent. Available here in the colour and size listed.', 'javlin'],
 [/Reflect Worksuit 4007/, 'Paramount 4007 reflective work suit with a jacket and matching trousers. Reflective bands appear on the upper body, sleeves and lower legs.', 'javlin'],
 [/Worksuit 3333/, 'Paramount 3333 work suit with a jacket and matching trousers. This listing specifies the colour, size and material variant supplied.', 'javlin'],
 [/Rainsuit.*5001/, 'Paramount 5001 polyester/PVC rain suit consisting of a hooded jacket and trousers, designed to be worn over other clothing in wet weather.', 'rain'],
 [/Dromex Respirator.*DH10/, 'Reusable Dromex soft-PVC half-face respirator with an adjustable headband and an exhalation valve. Use only the compatible Dromex filter system for this model; select filters for the assessed workplace hazard.', 'respirator'],
 [/QSA Dust Mask/, 'QSA moulded disposable dust mask with elastic head straps and an adjustable nose bridge. The filtration class and presence of a valve are identified in this listing.', 'qsa'],
 [/Footology Footbed/, 'Footology Elastopan replacement footbeds, supplied as a pair. These removable insoles are part of the Footology climate-control footwear accessory range.', 'footology'],
 [/Footology.*Sock/, 'Footology work socks in the style and size listed, intended to be worn inside work footwear.', 'footology'],
 [/Tork Craft/, 'Five-piece Tork Craft glass and tile drill-bit set, model TCGD5PC. Includes 3, 4, 5, 6 and 8mm bits for drilling glass and tiles.', 'drill'],
];
const basics=[
 [/Visor and Earmuff/, 'A combined face visor and earmuff assembly that brings face coverage and hearing protection into one wearable unit.'],
 [/Welding Helmet/, 'Flip-front welding helmet with a lift-up viewing section.'],
 [/Bata Gumboots/, 'White Bata Job Master pull-on gumboots, model 802 1061, in the size listed.'],
 [/Gripper NSTC/, 'Black Gripper F1200 gumboots with a non-steel-toe design and tall pull-on shaft.'],
 [/Gloves Black Max/, 'Dromex Black Max work gloves with a polyurethane-coated surface.'],
 [/Gloves Chrome Candy/, 'Dromex leather work gloves with green reinforced palms, a striped fabric back and a 6cm cuff.'],
 [/Gloves Freezer/, 'Orange PVC freezer gloves with a 30cm length and extended wrist coverage.'],
 [/Gloves Goatskin/, 'Dromex goatskin leather work gloves in the model listed.'],
 [/Gloves Leather/, 'Dromex leather work gloves in the colour and cuff length listed.'],
 [/Gloves Nylon Miizu/, 'Dromex Miizu nylon work gloves in the size listed.'],
 [/Gloves Winter/, 'Dromex Miizu winter work gloves in the listed size and model.'],
 [/Rubber Household/, 'Yellow rubber household gloves for routine cleaning tasks.'],
 [/Rubber Gloves Heavy Duty/, 'Heavy-duty rubber gloves with an extended cuff in the length listed.'],
 [/^Gloves \d+cm/, 'Work gloves with the length and model code listed, providing extended coverage past the wrist.'],
 [/Good Roots/, 'Good Roots Landscape garden gloves in the colour and size listed, for routine gardening and handling tasks.'],
 [/Raincape/, 'Yellow PVC rain cape with a loose over-garment design for wet-weather wear.'],
 [/Raincoat/, 'Paramount 5002 polyester/PVC hooded raincoat in the colour and size listed.'],
 [/Rainsuit/, 'Two-piece reflective rain suit with a hooded jacket and matching trousers.'],
 [/Reflective Vest/, 'Reflective work vest with an ID pouch, in the colour and size listed. Reflective bands help make the garment visible.'],
 [/Cartridge/, 'Replacement respirator filter cartridges in the type listed, supplied per pair. Match the cartridge to the respirator model and assessed hazard before use.'],
 [/Respirator Drop/, 'Single-filter drop-in respirator assembly in the listed model. Confirm the compatible cartridge system before ordering.'],
 [/Mask Dust Disposable/, 'Disposable dust mask, model RP100.'],
 [/Apron Nylon/, 'Nylon work apron measuring 69 x 107cm, in the colour listed.'],
 [/Apron Leather/, 'Dromex leather work apron measuring 60 x 120cm.'],
 [/Archer Trousers/, 'Archer EM-157 flat-front khaki chino trousers in the waist size listed.'],
 [/Bunny Jacket/, 'Orange reflective high-visibility work jacket in XXL.'],
 [/Knee Cap/, 'Falcon FTPA001 knee protectors for tiling tasks that involve kneeling.'],
 [/Shaft Sinking/, 'Shaft-sinking workwear in the garment type and size listed.'],
 [/Maid 3-Piece/, 'Javlin three-piece service uniform, model 3933/6257, in the size listed.'],
 [/T Shirt Cotton/, 'Javlin cotton T-shirt in the colour and size listed for everyday uniform wear.'],
 [/Overalls/, 'Royal-blue overalls in the model and size listed.'],
 [/Worksuit Elasticated/, 'Paramount 4867 royal-blue reflective work suit with an elasticated design, in the size listed.'],
 [/Soft Shell Jacket/, 'Salty 7395 men’s soft-shell jacket in the colour and size listed, with a zip-front design.'],
 [/Bata Shoes Safari/, 'Bata Safari Traditional lace-up shoes in the size listed.'],
 [/Bova Boot Cruiser/, 'Bova Cruiser 30441 pull-on boots in the colour and size listed, with elastic side panels.'],
 [/Bova Boot Hiker/, 'Bova Hiker 2.0 model 21013 black lace-up boots in the size listed.'],
 [/Bova Lace/, 'Round pink Bova replacement laces, 125cm long, article 3653.'],
 [/Lemaitre Safety Shoe Ben/, 'Lemaitre Ben 8003 black safety shoes in the size listed, with lace-up fastening.'],
 [/Sisi Shoes Venice/, 'Sisi Venice 51002 lace-up work shoes designed for women, in the size listed.'],
 [/Chainsaw Trousers|Trousers Chain Saw/, 'Chainsaw work trousers in the model and size listed. Confirm the protection class and compatibility with your task before ordering.'],
 [/Kidney Belt/, 'Dromex elasticated kidney support belt in the size listed.'],
 [/Mining Hose/, 'Green mining hose supplied as a 30m roll in the diameter listed. Confirm pressure and fluid compatibility for the intended application.'],
 [/Tape Barrier Netting/, 'Barrier netting supplied as a 1m-wide, 50m-long roll for marking off work areas.'],
 [/Tape Barrier/, 'Red-and-white chevron barrier tape, 75mm wide and 500m long, for marking off areas.'],
 [/Anti-Slip/, 'Black-and-yellow anti-slip grit tape, 48mm wide and 5m long, for adding a textured strip to suitable surfaces.'],
 [/Whistle/, 'Police-style whistle with an attachment ring for carrying on a lanyard or keyring.'],
];
const audit=[];
for(const p of data.products.filter(p=>p.source)){
 const rule=rules.find(([pattern])=>pattern.test(p.name));
 const basic=basics.find(([pattern])=>pattern.test(p.name));
 if(!rule&&!basic)throw Error(`Missing description: ${p.name}`);
 let description=(rule??basic)[1];
 if(/Spectacle|Spoggle|Goggle/.test(p.name)){
   if(/Anti Scratch/.test(p.name)) description+=' The listed variant has an anti-scratch finish.';
   if(/Fog|Mist/.test(p.name)) description+=' This variant is listed with an anti-fog or anti-mist finish.';
 }
 p.description=description;
 p.descriptionResearch={reviewedAt:'2026-12-15',basis:rule?'Model or family research':'Supplier listing and supplied screenshot',sources:rule?[sources[rule[2]]]:[p.source.url]};
 audit.push({id:p.id,name:p.name,...p.descriptionResearch});
}
await fs.writeFile(file,JSON.stringify(data,null,2)+'\n');
await fs.writeFile('research/product-description-sources.json',JSON.stringify(audit,null,2)+'\n');
console.log(`Added descriptions for ${audit.length} imported listings (${audit.filter(p=>p.basis==='Model or family research').length} with matched research).`);
