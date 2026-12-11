import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { Window } from 'happy-dom';
const paths = [];
async function walk(directory){for(const entry of await fs.readdir(directory,{withFileTypes:true})){const file=path.join(directory,entry.name);if(entry.isDirectory())await walk(file);else if(file.endsWith('.html'))paths.push(file);}}
await walk('dist');
let links=0,images=0;
for(const file of paths){
  const window=new Window({settings:{disableCSSFileLoading:true,disableJavaScriptFileLoading:true}});
  const html=await fs.readFile(file,'utf8');
  assert.ok(!/[\u00c2\u00c3][\u00a0-\u00bf]|\u00e2[\u0080-\u00bf\u20ac]/.test(html),`Encoding issue in ${file}`);
  window.document.write(html);
  assert.equal(window.document.querySelectorAll('main h1').length,1,`Single main heading: ${file}`);
  assert.ok(window.document.title.endsWith('| Wethergate'));
  assert.ok(window.document.querySelector('meta[name=description]').content);
  for(const element of window.document.querySelectorAll('a[href]'))assert.ok(!/^https?:\/\/(?:www\.)?wethergate\.co\.zw(?:\/|$)/i.test(element.getAttribute('href')),`Old-site navigation in ${file}: ${element.getAttribute('href')}`);
  for(const element of window.document.querySelectorAll('a[href^="/"]')){const href=element.getAttribute('href').split(/[?#]/)[0];if(!href)continue;await fs.access(path.join('dist',href,'index.html'));links++;}
  for(const element of window.document.querySelectorAll('img[src^="/"]')){assert.ok(element.hasAttribute('alt'));await fs.access(path.join('dist',element.getAttribute('src')));images++;}
  for(const element of window.document.querySelectorAll('a[target="_blank"]'))assert.ok(element.rel.includes('noopener'));
  await window.happyDOM.close();
}
const hash=async file=>crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex');
assert.equal(await hash('public/images/wethergate-logo.png'),await hash('research/original-assets/wethergatelogo.png'));
console.log(`Verified ${paths.length} HTML files, ${links} local links and ${images} image references. Official logo SHA-256 matches the recovered original.`);
