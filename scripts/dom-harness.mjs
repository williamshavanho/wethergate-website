import fs from 'node:fs/promises';
import { Window } from 'happy-dom';

const mainSource = (await fs.readFile('src/main.js', 'utf8')).replace(/^\uFEFF/, '').replace(/^import .*;\r?\n/gm, '');
const catalogueSource = (await fs.readFile('src/catalogue.js', 'utf8')).replace(/export /g, '');
const catalogue = JSON.parse(await fs.readFile('src/data/products.json', 'utf8'));
const banners = JSON.parse(await fs.readFile('src/data/banners.json', 'utf8'));
const carouselSource = (await fs.readFile('src/banner-carousel.js','utf8')).replace(/export /g,'');

const railsSource = (await fs.readFile('src/product-rails.js','utf8')).replace(/export /g,'');

const cartSource = (await fs.readFile('src/cart.js','utf8')).replace(/export /g,'');

export async function createPage(path = '/', html, seed = {}, options = {}) {
  const window = new Window({url:`${options.origin || 'http://localhost:5173'}${path}`,settings:{disableCSSFileLoading:true,disableJavaScriptFileLoading:true,disableComputedStyleRendering:true}});
  window.document.write(html || await fs.readFile('index.html','utf8'));
  window.scrollTo = () => {};
  window.open = (...args) => { window.lastOpened = args; return null; };
  if(options.intervals){
    window.setInterval=(callback,delay)=>{const timer={callback,delay,active:true};options.intervals.push(timer);return timer;};
    window.clearInterval=timer=>{if(timer)timer.active=false;};
  }
  window.matchMedia = query => ({matches:!!options.reducedMotion && query==='(prefers-reduced-motion: reduce)',addListener(){},removeListener(){}});
  for(const [key,value] of Object.entries(seed))window.localStorage.setItem(key,JSON.stringify(value));
  window.eval(`const catalogue = ${JSON.stringify(catalogue)};\nconst banners = ${JSON.stringify(banners)};\n${catalogueSource}\n${carouselSource}\n${railsSource}\n${cartSource}\n${mainSource}`);
  return window;
}
