import './style.css';
import './refinement.css';
import './banner.css';
import './product-rails.css';
import './buttons.css';
import './cards.css';
import './commerce.css';
import './quality.css';
import './depth.css';
import './mobile-hero.css';
import './product-details.css';
import { readCart, cartSummary } from './cart.js';
import { initProductRails } from './product-rails.js';
import catalogue from './data/products.json';
import banners from './data/banners.json';
import { initBannerCarousel } from './banner-carousel.js';
import { filterProducts, priceLabel, readSaved } from './catalogue.js';

const { products, capturedAt } = catalogue;
if(location.pathname!=='/'&&!location.pathname.endsWith('/')) history.replaceState({},'',`${location.pathname}/${location.search}${location.hash}`);
const SITE_URL = location.origin;
const $ = (selector, root = document) => root.querySelector(selector);
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const paths = {
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  bag: '<path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  phone: '<path d="m6 3 4 4-2 3a15 15 0 0 0 6 6l3-2 4 4-2 3C10 23 1 14 3 5l3-2Z"/>',
  chat: '<path d="M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11.5Z"/><path d="m8 7 2 2-1 2 4 4 2-1 2 2"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  helmet: '<path d="M4 15v-3a8 8 0 0 1 16 0v3M3 15h18v4H3zM9 5v7m6-7v7"/>',
  boot: '<path d="M5 3h8v9l7 3c2 1 2 6 0 6H4V11zM4 17h17M9 6h4M9 9h4"/>',
  glove: '<path d="M7 12V5a1.5 1.5 0 0 1 3 0v6-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1c-3 0-4-2-6-5l-3-4a1.5 1.5 0 0 1 2-2z"/>',
  shield: '<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Z"/><path d="m8 12 3 3 5-6"/>',
  compare: '<path d="M8 3v18M16 3v18M4 7h8m0 10h8"/><circle cx="8" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',
  zoom: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>'
};
const icon = (name, extra = '') => `<svg class="icon ${extra}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.arrow}</svg>`;
let saved = readSaved(localStorage, 'wethergate-favourites').filter(id=>products.some(p=>p.id===id));
let comparison = readSaved(localStorage, 'wethergate-compare').filter(id=>products.some(p=>p.id===id)).slice(0, 3);
let cart = readCart(localStorage, products);
let view = 'grid';
let page = 1;
let menuOpen = false;
let disposeBanner = () => {};
let disposeRails = () => {};
const categories = [...new Map(products.flatMap(p=>p.categories).map(c=>[c.slug,c])).values()].map(c=>({...c,count:products.filter(p=>p.categories.some(pc=>pc.slug===c.slug)).length}));
const preferredOrder = ['protective-footwear','protective-clothing','head-protection','hand-protection','eye-face-protection','hearing-protection','respiratory-protection','fall-protection'];
categories.sort((a,b)=>(preferredOrder.indexOf(a.slug)<0?99:preferredOrder.indexOf(a.slug))-(preferredOrder.indexOf(b.slug)<0?99:preferredOrder.indexOf(b.slug)));
const productById = id => products.find(p=>p.id===Number(id));
const productUrl = p => `/product/${p.slug}/`;
const categoryUrl = slug => `/product-category/${slug}/`;
const whatsapp = (message = 'Hello Wethergate, I would like to enquire about your safety products.') => `https://wa.me/263719908515?text=${encodeURIComponent(message)}`;
const image = (p, small = true, priority = false) => {
  const photo=p.images[0];
  if(!photo)return '<span class="image-unavailable">Photograph unavailable</span>';
  const responsive=small && photo.width>photo.smallWidth ? `srcset="${photo.small} ${photo.smallWidth}w, ${photo.src} ${photo.width}w" sizes="(max-width: 600px) 45vw, (max-width: 1024px) 30vw, 280px"` : '';
  return `<img src="${photo[small?'small':'src']}" ${responsive} alt="${escape(photo.representative?photo.alt:p.name)}" width="${photo.width}" height="${photo.height}" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async" />${photo.representative?`<span class="representative-photo-note">${escape(photo.caption)}</span>`:''}`;
};

function header() {
  const pathname = location.pathname;
  return `<div class="utility-bar"><div class="container"><span>PROTECTION FOR EVERY WORKDAY.</span><a href="tel:+263719908515">${icon('phone')} <span>Talk to our team</span> +263 71 990 8515 ${icon('arrow')}</a></div></div>
    <header class="site-header"><div class="container header-inner">
      <a href="/" data-link class="brand" aria-label="Wethergate home"><img src="/images/wethergate-logo.png" width="864" height="216" alt="Wethergate Safety Products" /></a>
      <nav class="desktop-nav" aria-label="Main navigation"><a data-link href="/" ${pathname==='/'?'aria-current="page"':''}>Home</a><details class="shop-menu"><summary>Shop ${icon('chevron')}</summary><div class="mega-menu"><div><span class="eyebrow">THE WETHERGATE RANGE</span><h2>Equipped for<br>the everyday.</h2><a data-link href="/shop/" class="text-link">Shop all products ${icon('arrow')}</a></div><div class="mega-links">${categories.map(c=>`<a data-link href="${categoryUrl(c.slug)}">${escape(c.name)} ${icon('arrow')}</a>`).join('')}</div></div></details><a data-link href="/about-us/" ${pathname==='/about-us/'?'aria-current="page"':''}>About us</a><a data-link href="/contact-us-2/" ${pathname==='/contact-us-2/'?'aria-current="page"':''}>Contact</a></nav>
      <div class="header-actions"><button class="icon-button search-toggle" data-action="search" aria-label="Search products" aria-expanded="false">${icon('search')}</button><a href="/wishlist-3/" data-link class="icon-button wishlist-link" aria-label="Saved products, ${saved.length} items">${icon('heart')}<span class="count" ${saved.length?'':'hidden'}>${saved.length}</span></a><a href="/my-account-2/" data-link class="icon-button account-link" aria-label="Your Wethergate workspace">${icon('user')}</a><a href="/cart-2/" data-link class="icon-button" aria-label="Open your cart">${icon('bag')}</a><button class="icon-button mobile-toggle" data-action="menu" aria-label="Open navigation" aria-expanded="${menuOpen}">${icon(menuOpen?'close':'menu')}</button></div>
    </div><div class="search-panel" hidden><form action="/shop/" class="container header-search" data-search><label class="sr-only" for="header-query">Search products</label>${icon('search')}<input id="header-query" name="q" type="search" placeholder="Search footwear, workwear, gloves…" /><button class="button small" type="submit">Search ${icon('arrow')}</button><button type="button" class="icon-button" data-action="search" aria-label="Close search">${icon('close')}</button></form></div>
    <nav class="mobile-nav" aria-label="Mobile navigation" ${menuOpen?'':'hidden'}><a data-link href="/">Home</a><a data-link href="/shop/">Shop all products</a>${categories.slice(0,6).map(c=>`<a data-link href="${categoryUrl(c.slug)}">${escape(c.name)}</a>`).join('')}<a data-link href="/wishlist-3/">Saved products</a><a data-link href="/compare/">Compare products</a><a data-link href="/about-us/">About Wethergate</a><a data-link href="/contact-us-2/">Contact our team</a><a href="/my-account-2/" data-link>My account ↗</a></nav></header>`;
}
function footer() {
  return `<footer class="site-footer"><div class="container footer-main"><div class="footer-brand"><a href="/" data-link><img src="/images/wethergate-logo.png" width="864" height="216" alt="Wethergate Safety Products" /></a><p>Protective clothing, safety footwear<br>and personal protective equipment.<br>Ready for your working day.</p><div class="social-links"><a href="https://www.facebook.com/wethergatesafety" target="_blank" rel="noopener noreferrer">Facebook ↗</a><a href="https://www.instagram.com/wethergate/" target="_blank" rel="noopener noreferrer">Instagram ↗</a></div></div><div><h2>Explore</h2><a data-link href="/shop/">All products</a><a data-link href="/product-category/protective-footwear/">Safety footwear</a><a data-link href="/product-category/protective-clothing/">Protective clothing</a><a data-link href="/about-us/">About Wethergate</a><a href="/blog/" data-link>Blog ↗</a></div><div><h2>Your Wethergate</h2><a data-link href="/wishlist-3/">Saved products</a><a data-link href="/compare/">Compare products</a><a href="/my-account-2/" data-link>My account ↗</a><a href="/cart-2/" data-link>Cart & checkout ↗</a><a data-link href="/customer-information/">Customer information</a></div><div class="footer-contact"><h2>Let’s talk safety</h2><a href="tel:+263719908515">+263 71 990 8515</a><a href="mailto:sales@wethergate.co.zw">sales@wethergate.co.zw</a><p>Shop No. 10, Gelfand House<br>Corner First / Speke<br>Harare, Zimbabwe</p><a href="https://g.co/kgs/dX4uh8z" target="_blank" rel="noopener noreferrer">Find us ${icon('arrow')}</a></div></div><div class="container footer-bottom"><span>© ${new Date().getFullYear()} Wethergate. All rights reserved.</span><span>Harare, Zimbabwe <span class="little-dot"></span> Safety. Every day.</span></div></footer>`;
}
function card(p) {
  return `<article class="product-card"><div class="product-photo"><span class="product-category">${escape(p.categories[0]?.name || 'Safety products')}</span><a href="${productUrl(p)}" data-link class="product-image-link">${image(p)}</a>${p.onSale?'<span class="product-badge">Sale</span>':''}<button class="save-button icon-button ${saved.includes(p.id)?'is-saved':''}" data-save="${p.id}" aria-label="${saved.includes(p.id)?'Unsave':'Save'} ${escape(p.name)}" aria-pressed="${saved.includes(p.id)}">${icon('heart')}</button><button class="quick-view" data-quick="${p.id}">Quick view ${icon('zoom')}</button></div><div class="product-meta"><a href="${productUrl(p)}" data-link><h3>${escape(p.name)}</h3></a><p class="product-summary">${escape((p.description || 'Explore this product and confirm specifications with our team.').slice(0,130))}</p><div class="product-bottom"><div class="price">${priceLabel(p)}${p.onSale&&p.regularPrice>p.price?` <del>$${p.regularPrice.toFixed(2)}</del>`:''}${p.price!==null?'<small>USD</small>':''}</div><button class="compare-button ${comparison.includes(p.id)?'active':''}" data-compare="${p.id}" aria-label="Compare ${escape(p.name)}" aria-pressed="${comparison.includes(p.id)}">${icon('compare')}</button></div></div></article>`;
}
function productRail(title, items, id) {
  return `<section class="section container product-rail" data-product-rail aria-labelledby="rail-${id}"><div class="section-heading"><div><span class="eyebrow">THE WETHERGATE RANGE</span><h2 id="rail-${id}">${title}</h2></div><div class="rail-controls"><button class="icon-button" data-rail-prev aria-label="Previous products">${icon('arrow')}</button><button class="rail-pause" data-rail-pause aria-pressed="false">Pause</button><button class="icon-button" data-rail-next aria-label="Next products">${icon('arrow')}</button></div></div><div class="rail-track" tabindex="0" aria-label="${title}; swipe or use arrow keys">${items.map(p=>card(p).replace('<div class="product-meta">',`<a class="button product-whatsapp" href="${whatsapp('Hello Wethergate, I would like to buy '+p.name+'. Please confirm pricing and availability. '+location.origin+productUrl(p))}" target="_blank" rel="noopener noreferrer">${icon('chat')} Buy via WhatsApp</a><div class="product-meta">`)).join('')}</div><p class="rail-status" aria-live="off" data-rail-status></p></section>`;
}
function categoryCard(c, index) {
  const categoryProducts = { 'protective-footwear':28044, 'protective-clothing':28219, 'head-protection':361, 'hand-protection':27950, 'eye-face-protection':27996, 'hearing-protection':27994 };
  const p = productById(categoryProducts[c.slug]) || products.find(p=>p.categories.some(pc=>pc.slug===c.slug));
  return `<a data-link class="category-card category-${index}" href="${categoryUrl(c.slug)}"><div class="category-image">${image(p)}</div><div><span class="category-count">${String(c.count).padStart(2,'0')} PRODUCTS</span><h3>${escape(c.name)}</h3></div><span class="round-arrow">${icon('arrow')}</span></a>`;
}
function campaignCarousel() {
  return `<section class="campaign-carousel" aria-label="Wethergate promotional banners" aria-roledescription="carousel"><h1 class="sr-only">Wethergate Safety Products</h1><div class="campaign-viewport">${banners.map((banner,i)=>`<figure class="campaign-slide" data-banner-slide data-title="${escape(banner.title)}" data-theme="${banner.theme}" aria-roledescription="slide" aria-label="${i+1} of ${banners.length}: ${escape(banner.title)}" ${i?'hidden inert aria-hidden="true"':'aria-hidden="false"'}>${banner.theme==='original'?`<button class="campaign-image-link" data-banner-open="${i}" aria-label="View safety workwear campaign image"><picture><source media="(max-width: 719px)" srcset="/images/safety-team-mobile-480.webp 480w, /images/safety-team-mobile-941.webp 941w" sizes="100vw"><img src="/images/safety-team-hero-1672.webp" srcset="/images/safety-team-hero-768.webp 768w, /images/safety-team-hero-1280.webp 1280w, /images/safety-team-hero-1672.webp 1672w" sizes="100vw" alt="Illustrative safety workwear campaign: a team wearing protective clothing, hard hats and gloves in a workshop" width="1672" height="941" fetchpriority="high" loading="eager" decoding="async" /></picture></button>`:banner.theme==='mask'?`<button class="campaign-image-link" data-banner-open="${i}" aria-label="View complete face-mask artwork"><picture><source media="(max-width: 719px)" srcset="/images/campaign-mobile-5-480.webp 480w, /images/campaign-mobile-5-941.webp 941w" sizes="100vw"><img src="/images/mask-campaign.webp" srcset="/images/mask-campaign-480.webp 480w, /images/mask-campaign.webp 860w" sizes="100vw" alt="${escape(banner.alt)}" width="860" height="516" loading="lazy" decoding="async" /></picture></button>`:`<button class="campaign-image-link" data-banner-open="${i}" aria-label="View complete ${escape(banner.title)} banner"><picture><source media="(max-width: 719px)" srcset="/images/campaign-mobile-${banner.id}-480.webp 480w, /images/campaign-mobile-${banner.id}-941.webp 941w" sizes="100vw"><img src="/images/banner-${banner.id}-2779.webp" srcset="/images/banner-${banner.id}-640.webp 640w, /images/banner-${banner.id}-1280.webp 1280w, /images/banner-${banner.id}-1920.webp 1920w, /images/banner-${banner.id}-2779.webp 2779w" sizes="100vw" alt="${escape(banner.alt)}" width="2779" height="827" ${i?'loading="lazy" fetchpriority="low"':'loading="eager" fetchpriority="high"'} decoding="async" /></picture></button>`}</figure>`).join('')}<button class="campaign-arrow campaign-prev" data-banner-prev aria-label="Previous banner">${icon('arrow')}</button><button class="campaign-arrow campaign-next" data-banner-next aria-label="Next banner">${icon('arrow')}</button></div><div class="campaign-controls container"><div class="campaign-dots" aria-label="Choose a banner">${banners.map((banner,i)=>`<button data-banner-select="${i}" aria-label="Show banner ${i+1}: ${escape(banner.title)}" aria-pressed="${i===0}"></button>`).join('')}</div><div class="campaign-control-meta"><span class="campaign-count" data-banner-count>01 / ${String(banners.length).padStart(2,'0')}</span><button class="campaign-pause" data-banner-pause aria-label="Pause banner rotation" aria-pressed="false"><span data-pause-label>Pause</span></button></div></div>${banners.map((banner,i)=>`<div class="campaign-intro container" data-theme="${banner.theme}" data-banner-copy ${i?'hidden':''}><div class="campaign-copy"><span class="eyebrow">WETHERGATE / HARARE, ZIMBABWE</span><h2>${escape(banner.title)}</h2><p>${escape(banner.description)}</p></div><div class="campaign-actions"><a class="button" href="${banner.href}" data-link>${escape(banner.action)} ${icon('arrow')}</a><a class="button button-outline" href="/about-us/" data-link>About Wethergate</a></div></div>`).join('')}<span class="campaign-status" data-banner-status role="status" aria-live="polite"></span></section>`;
}
function home() {
  const featured = [28389,28044,28048,27950].map(productById).filter(Boolean);
  return `${campaignCarousel()}
    ${productRail("Latest products", [...products].sort((a,b)=>b.id-a.id).slice(0,10), "latest")}
    ${productRail("Explore safety footwear", products.filter(p=>p.categories.some(c=>c.slug==='protective-footwear')).slice(0,10), "footwear")}
    <div class="range-strip"><div class="container"><span>YOUR WORK. OUR FOCUS.</span><a href="/product-category/protective-footwear/" data-link>Safety footwear</a><span class="strip-cross">+</span><a href="/product-category/protective-clothing/" data-link>Protective workwear</a><span class="strip-cross">+</span><a href="/shop/" data-link>Personal protective equipment</a></div></div>
    <section class="section categories-section container"><div class="section-heading"><div><span class="eyebrow">FIND YOUR ESSENTIALS</span><h2>Protection for every part of the job.</h2></div><a href="/shop/" data-link class="text-link">All categories ${icon('arrow')}</a></div><div class="category-grid">${categories.slice(0,6).map(categoryCard).join('')}</div></section>
    <section class="section featured-section"><div class="container"><div class="section-heading"><div><span class="eyebrow">THE WORKDAY LINE-UP</span><h2>Good equipment.<br>Great place to start.</h2></div><a href="/shop/" data-link class="text-link">View all products ${icon('arrow')}</a></div><div class="collection-tabs" role="tablist" aria-label="Product collections"><button id="collection-featured" role="tab" aria-selected="true" aria-controls="home-products" data-home-category="featured">The essentials</button><button id="collection-footwear" role="tab" tabindex="-1" aria-selected="false" aria-controls="home-products" data-home-category="protective-footwear">Safety footwear</button><button id="collection-workwear" role="tab" tabindex="-1" aria-selected="false" aria-controls="home-products" data-home-category="protective-clothing">Workwear</button><button id="collection-gloves" role="tab" tabindex="-1" aria-selected="false" aria-controls="home-products" data-home-category="hand-protection">Hand protection</button></div><div id="home-products" class="product-grid" role="tabpanel" tabindex="0" aria-labelledby="collection-featured">${featured.map(card).join('')}</div><p class="catalogue-note">Catalogue snapshot · 11 December 2026. Please confirm current pricing and availability with our team.</p></div></section>
    ${protectionSection()}
    <section class="workwear-story container"><div class="story-image"><div class="story-number">W / 01</div>${image(productById(28389),false)}<span>PROTECTIVE CLOTHING / WETHERGATE</span></div><div class="story-copy"><span class="eyebrow">DRESS FOR THE DAY AHEAD</span><h2>Made for the job.<br>Ready for you.</h2><p>From reflective workwear to everyday protective clothing, find the pieces for your working wardrobe.</p><a href="/product-category/protective-clothing/" data-link class="button">Discover workwear ${icon('arrow')}</a><div class="story-bottom"><span>Explore the range</span><span>Work suits · Jackets · Reflective wear</span></div></div></section>
    <section class="section container how-section"><div class="section-heading"><div><span class="eyebrow">LET’S GET YOU EQUIPPED</span><h2>A simpler way to shop.</h2></div><p>Browse here. Connect with Wethergate.<br>Get the details you need before you order.</p></div><div class="steps"><div><span>01</span><h3>Find your essentials</h3><p>Explore the catalogue by product, category or price.</p></div><div><span>02</span><h3>Make it your shortlist</h3><p>Save favourites and compare products side by side.</p></div><div><span>03</span><h3>Connect & order</h3><p>Add items to your cart and send an order enquiry to our team.</p></div></div></section>
    ${contactBanner()}`;
}
function protectionSection() {
  return `<section class="protection-section" aria-labelledby="protection-title"><div class="container protection-layout"><div class="protection-visual" aria-hidden="true"><div class="protection-halo"></div><div class="protection-orbits"><span class="protection-orbit orbit-one"></span><span class="protection-orbit orbit-two"></span><span class="protection-orbit orbit-three"></span></div><div class="protection-core">${icon('shield')}<strong>Everyday<br>protection.</strong><span>HEAD TO TOE</span></div><span class="protection-satellite satellite-helmet">${icon('helmet')}</span><span class="protection-satellite satellite-glove">${icon('glove')}</span><span class="protection-satellite satellite-boot">${icon('boot')}</span></div><div class="protection-copy"><span class="eyebrow">PROTECTION WORKS TOGETHER</span><h2 id="protection-title">From the first layer.<br>To the final detail.</h2><p>Bring your workday essentials together. Explore safety footwear, protective clothing and PPE, then ask our team about the right specifications for your needs.</p><div class="protection-links"><a href="/product-category/head-protection/" data-link>${icon('helmet')}<span>Head protection</span>${icon('arrow')}</a><a href="/product-category/hand-protection/" data-link>${icon('glove')}<span>Hand protection</span>${icon('arrow')}</a><a href="/product-category/protective-footwear/" data-link>${icon('boot')}<span>Safety footwear</span>${icon('arrow')}</a></div><a href="/shop/" data-link class="button">Explore all protection ${icon('arrow')}</a></div></div></section>`;
}
function contactBanner() {
  return `<section class="contact-banner"><div class="container"><div><span class="eyebrow">A CONVERSATION STARTS HERE</span><h2>Let’s equip your next workday.</h2><p>Have a product in mind? Our team is a message away.</p></div><a href="${whatsapp()}" target="_blank" rel="noopener noreferrer" class="button button-white">Chat on WhatsApp ${icon('chat')}</a></div></section>`;
}
function breadcrumbs(current, middle = '') { return `<div class="breadcrumbs container"><a data-link href="/">Home</a><span>/</span>${middle}<span>${escape(current)}</span></div>`; }
function filtersFromUrl() {
  const params = new URLSearchParams(location.search);
  const categorySlug = location.pathname.startsWith('/product-category/') ? location.pathname.split('/')[2] : params.get('category') || '';
  return {query:params.get('q')||'',category:categorySlug,sort:params.get('sort')||'featured',minPrice:params.get('minPrice')||'',maxPrice:params.get('maxPrice')||'',sale:params.get('sale')==='true',ids:location.pathname==='/wishlist-3/'?saved:null};
}
function shop() {
  const filters = filtersFromUrl();
  const isSaved = location.pathname==='/wishlist-3/';
  const category = categories.find(c=>c.slug===filters.category);
  const title = isSaved?'Your workday shortlist.':category?category.name:'Ready for every role.';
  const results = filterProducts(products, filters);
  const displayed = results.slice(0,page*12);
  return `${breadcrumbs(isSaved?'Saved products':category?.name||'Shop')}<section class="catalogue-intro container"><span class="eyebrow">${isSaved?'SAVED ON THIS DEVICE':'THE WETHERGATE CATALOGUE'}</span><h1>${escape(title)}</h1><p>${isSaved?'Your favourite products, together in one place.':'Explore protective clothing, safety footwear and everyday PPE.'}</p></section>
  <section class="catalogue-layout container"><aside><details class="filters" ${matchMedia('(max-width: 719px)').matches?'':'open'}><summary>Filter products ${icon('chevron')}</summary><form id="filters-form"><fieldset><legend>Categories</legend><label class="category-option"><input type="radio" name="category" value="" ${!filters.category?'checked':''}> All products <span>${products.length}</span></label>${categories.map(c=>`<label class="category-option"><input type="radio" name="category" value="${c.slug}" ${c.slug===filters.category?'checked':''}> ${escape(c.name)} <span>${c.count}</span></label>`).join('')}</fieldset><fieldset><legend>Price range</legend><label for="min-price">Minimum price (USD)</label><input id="min-price" type="number" name="minPrice" min="0" step="0.01" value="${escape(filters.minPrice)}" placeholder="Any price" /><label for="max-price">Maximum price (USD)</label><input id="max-price" type="number" name="maxPrice" min="0" step="0.01" value="${escape(filters.maxPrice)}" placeholder="Any price" /><p class="filter-hint">Products without a listed price are excluded when a price limit is set.</p></fieldset><label class="sale-checkbox"><input name="sale" type="checkbox" ${filters.sale?'checked':''}> Show sale products</label><button class="button small" type="submit">Apply filters ${icon('arrow')}</button><a href="${isSaved?'/wishlist-3/':'/shop/'}" data-link class="reset-link">Reset filters</a></form></details><div class="filter-help">${icon('chat')}<h3>Need a hand?</h3><p>Ask our team about a product.</p><a href="${whatsapp()}" target="_blank" rel="noopener noreferrer" class="text-link">Let’s talk ${icon('arrow')}</a></div></aside><div class="catalogue-content"><form class="catalogue-search" data-search>${icon('search')}<label for="catalogue-query" class="sr-only">Search the catalogue</label><input type="search" name="q" id="catalogue-query" value="${escape(filters.query)}" placeholder="What are you looking for?" /><button type="submit" class="icon-button" aria-label="Search catalogue">${icon('arrow')}</button></form><div class="catalogue-toolbar"><p role="status"><strong>${results.length}</strong> ${results.length===1?'product':'products'}${filters.query?` for “${escape(filters.query)}”`:''}</p><div class="sort-controls"><label for="sort">Sort by</label><select id="sort" name="sort"><option value="featured" ${filters.sort==='featured'?'selected':''}>Catalogue order</option><option value="price-asc" ${filters.sort==='price-asc'?'selected':''}>Price: low to high</option><option value="price-desc" ${filters.sort==='price-desc'?'selected':''}>Price: high to low</option><option value="name" ${filters.sort==='name'?'selected':''}>Name: A–Z</option></select><button data-view="grid" class="icon-button view-button" aria-label="Grid view" aria-pressed="${view==='grid'}">${icon('grid')}</button><button data-view="list" class="icon-button view-button" aria-label="List view" aria-pressed="${view==='list'}">${icon('list')}</button></div></div>${results.length?`<div class="product-grid catalogue-grid ${view==='list'?'list-view':''}">${displayed.map(card).join('')}</div><div class="load-more"><p>Showing ${displayed.length} of ${results.length} products</p>${displayed.length<results.length?'<button class="button button-outline" data-action="more">Explore more products ↓</button>':''}</div>`:`<div class="empty-state">${icon(isSaved?'heart':'search')}<h2>${isSaved&&!saved.length?'Your shortlist starts here.':'No matching products.'}</h2><p>${isSaved&&!saved.length?'Tap the heart on a product to keep it here.':'Try another search or clear your filters.'}</p><a data-link class="button" href="/shop/">Explore all products ${icon('arrow')}</a></div>`}<p class="catalogue-note">Product data captured ${capturedAt}. Listed prices are USD. Confirm current stock, specifications and pricing before ordering.</p></div></section>`;
}
function productContent(p, quick = false) {
  const gallery = `<div class="product-gallery"><button class="gallery-main" ${p.images.length ? `data-zoom="${p.id}"` : 'disabled'} aria-label="Enlarge photograph of ${escape(p.name)}">${image(p,false,true)}${p.images.length ? `<span>${icon('zoom')} View larger</span>` : ''}</button>${p.images.length>1?`<div class="gallery-thumbnails">${p.images.map((im,i)=>`<button data-gallery="${p.id}" data-index="${i}" aria-label="View photograph ${i+1}"><img src="${im.small}" alt="" width="80" height="80" /></button>`).join('')}</div>`:''}</div>`;
  return `${gallery}<div class="product-detail"><span class="eyebrow">${escape(p.categories[0]?.name||'WETHERGATE')}</span><${quick?'h2':'h1'}>${escape(p.name)}</${quick?'h2':'h1'}><div class="detail-price">${priceLabel(p)}${p.price!==null?'<small>USD</small>':''}</div><p class="stock-status"><span class="little-dot"></span> ${p.inStock?'Listed as in stock':'Availability on enquiry'} <span>· catalogue snapshot</span></p><p class="detail-description">${escape(p.description || 'Contact Wethergate for product specifications, sizing and current availability.')}</p>${p.sku?`<p class="product-sku">SKU: <strong>${escape(p.sku)}</strong></p>`:''}<p class="product-categories">Category: ${p.categories.map(c=>`<a data-link href="${categoryUrl(c.slug)}">${escape(c.name)}</a>`).join(', ')}</p>${p.attributes.length?`<dl class="specifications">${p.attributes.map(a=>`<div><dt>${escape(a.name)}</dt><dd>${escape(a.terms.join(', '))}</dd></div>`).join('')}</dl>`:''}<a class="button" href="${whatsapp(`Hello Wethergate, I’m interested in ${p.name}. Please confirm the price, specifications and availability. ${location.origin}${productUrl(p)}`)}" target="_blank" rel="noopener noreferrer">Enquire on WhatsApp ${icon('chat')}</a><div class="product-order-controls"><label for="product-quantity-${quick?'quick-':''}${p.id}">Quantity</label><div class="product-quantity"><button type="button" data-product-step="-1" aria-label="Decrease quantity">−</button><input id="product-quantity-${quick?'quick-':''}${p.id}" data-product-quantity type="number" min="1" max="99" step="1" value="1" inputmode="numeric"><button type="button" data-product-step="1" aria-label="Increase quantity">+</button></div><button class="button" data-add-cart="${p.id}">Add to cart ${icon('bag')}</button></div><a class="text-link" data-link href="/cart-2/">View cart ${icon('arrow')}</a><p class="handoff-note">Build your order here, then send it to our team to confirm pricing, availability and fulfilment.</p><div class="detail-secondary"><button data-save="${p.id}" class="text-link" aria-pressed="${saved.includes(p.id)}">${icon('heart')} ${saved.includes(p.id)?'Saved to shortlist':'Save to shortlist'}</button><button data-compare="${p.id}" class="text-link" aria-pressed="${comparison.includes(p.id)}">${icon('compare')} ${comparison.includes(p.id)?'In comparison':'Compare product'}</button></div>${quick?`<a data-link href="${productUrl(p)}" class="text-link">View full product details ${icon('arrow')}</a>`:`<details class="product-info" open><summary>Product information ${icon('chevron')}</summary><p>${escape(p.description||'Detailed specifications have not been supplied in the catalogue. Please ask our team before purchase.')}</p></details><details class="product-info"><summary>Ordering & collection ${icon('chevron')}</summary><p>Contact our Harare team to confirm collection, delivery options and payment arrangements. No delivery or payment terms are assumed in this preview.</p><a data-link href="/contact-us-2/" class="text-link">Contact Wethergate ${icon('arrow')}</a></details><a data-link href="/contact-us-2/?product=${encodeURIComponent(p.name)}" class="review-link">Ask our team about this product ${icon('arrow')}</a>`}<p class="catalogue-note">Source: Wethergate catalogue · ${capturedAt}</p></div>`;
}
function productPage(p) {
  const related = products.filter(item=>item.id!==p.id&&item.categories.some(c=>p.categories.some(pc=>pc.slug===c.slug))).slice(0,4);
  return `${breadcrumbs(p.name,`<a data-link href="/shop/">Shop</a><span>/</span>`)}<section class="container product-page">${productContent(p)}</section><section class="section related-section container"><div class="section-heading"><div><span class="eyebrow">KEEP EXPLORING</span><h2>More for your workday.</h2></div><a data-link href="/shop/" class="text-link">All products ${icon('arrow')}</a></div><div class="product-grid">${related.map(card).join('')}</div></section>`;
}
function about() {
  return `${breadcrumbs('About Wethergate')}<section class="about-hero container"><div><span class="eyebrow">WETHERGATE / HARARE, ZIMBABWE</span><h1>For the people<br>behind the work.</h1><p>Protective clothing. Safety footwear. Personal protective equipment. Explore the essentials at Wethergate Safety Products.</p><a data-link href="/shop/" class="button">Explore our products ${icon('arrow')}</a></div><div class="about-image">${image(productById(28219),false,true)}<span>READY FOR YOUR WORKDAY.</span></div></section><section class="section container about-content"><span class="eyebrow">YOUR SAFETY ESSENTIALS</span><div><h2>Protection starts<br>with the right conversation.</h2><p>Our catalogue brings together workwear, protective footwear and equipment for head, eye, hearing, hand, respiratory and fall protection.</p><p>Visit Wethergate at Shop No. 10, Gelfand House, corner First and Speke, Harare, or speak with our team about the products you need.</p><a data-link href="/contact-us-2/" class="text-link">Meet your next workday ${icon('arrow')}</a></div></section><section class="container original-banner"><img src="/images/wgts3.webp" width="1600" height="480" loading="lazy" alt="Original Wethergate artwork advertising branding, embroidery and specialist workwear services" /><p>Original Wethergate website artwork. Contact the team to confirm available branding and embroidery services.</p></section>${contactBanner()}`;
}
function contact() {
  return `${breadcrumbs('Contact')}<section class="catalogue-intro container"><span class="eyebrow">LET’S TALK SAFETY</span><h1>A real conversation.<br>The right essentials.</h1><p>Questions about a product or an order? Get in touch with Wethergate.</p></section><section class="contact-layout container"><div class="contact-details"><a href="tel:+263719908515" class="contact-method">${icon('phone')}<span>CALL OUR TEAM<strong>+263 71 990 8515</strong></span>${icon('arrow')}</a><a href="mailto:sales@wethergate.co.zw" class="contact-method">${icon('mail')}<span>DROP US A LINE<strong>sales@wethergate.co.zw</strong></span>${icon('arrow')}</a><a href="${whatsapp()}" class="contact-method" target="_blank" rel="noopener noreferrer">${icon('chat')}<span>A MESSAGE AWAY<strong>Chat on WhatsApp</strong></span>${icon('arrow')}</a><div class="visit-card"><span class="eyebrow">VISIT WETHERGATE</span><h2>Find us in Harare.</h2><p>Shop No. 10, Gelfand House<br>Corner First / Speke<br>Harare, Zimbabwe</p><a href="https://g.co/kgs/dX4uh8z" target="_blank" rel="noopener noreferrer" class="text-link">Open directions ${icon('arrow')}</a><p class="hours-note">Please call to confirm opening hours before visiting.</p></div></div><form id="enquiry-form" class="enquiry-form"><span class="eyebrow">TELL US WHAT YOU NEED</span><h2>Start an enquiry.</h2><p>This form opens a WhatsApp message for you to review and send.</p><label for="enquiry-name">Your name</label><input id="enquiry-name" name="name" required autocomplete="name" maxlength="100" placeholder="Full name" /><label for="enquiry-email">Email address <span>(optional)</span></label><input id="enquiry-email" name="email" type="email" autocomplete="email" maxlength="150" placeholder="you@company.com" /><label for="enquiry-subject">What can we help with?</label><select id="enquiry-subject" name="subject"><option>Product enquiry</option><option>Existing order</option><option>Branding and embroidery enquiry</option><option>Other enquiry</option></select><label for="enquiry-message">Your message</label><textarea id="enquiry-message" name="message" required rows="5" minlength="10" maxlength="2500" placeholder="Tell us about the products or information you need…"></textarea><button class="button" type="submit">Continue on WhatsApp ${icon('arrow')}</button><p class="handoff-note">Your details are included only when you choose to open WhatsApp. This local website does not store or submit your enquiry.</p></form></section>`;
}
function comparePage() {
  const selected = comparison.map(productById).filter(Boolean);
  return `${breadcrumbs('Compare products')}<section class="catalogue-intro container"><span class="eyebrow">SIDE BY SIDE</span><h1>Find your fit.</h1><p>Compare up to three products. Confirm suitability and specifications with our team.</p></section><section class="container compare-page">${selected.length?`<div class="compare-scroll"><table><caption class="sr-only">Comparison of your selected Wethergate products</caption><thead><tr><th scope="col">Your shortlist</th>${selected.map(p=>`<th scope="col"><a data-link href="${productUrl(p)}">${image(p)}<span>${escape(p.name)}</span></a><button class="text-link" data-compare="${p.id}">Remove ${icon('close')}</button></th>`).join('')}</tr></thead><tbody><tr><th scope="row">Listed price</th>${selected.map(p=>`<td>${priceLabel(p)}${p.price!==null?' USD':''}</td>`).join('')}</tr><tr><th scope="row">Category</th>${selected.map(p=>`<td>${escape(p.categories.map(c=>c.name).join(', '))}</td>`).join('')}</tr><tr><th scope="row">Catalogue details</th>${selected.map(p=>`<td>${escape(p.description||'Ask our team for specifications.')}</td>`).join('')}</tr><tr><th scope="row">Enquire</th>${selected.map(p=>`<td><a data-link class="text-link" href="${productUrl(p)}">View product ${icon('arrow')}</a></td>`).join('')}</tr></tbody></table></div><p class="catalogue-note">Data captured ${capturedAt}. Comparison does not confirm fitness for any particular safety application.</p>`:`<div class="empty-state">${icon('compare')}<h2>A little perspective helps.</h2><p>Use the compare icon on a product to add it here.</p><a data-link href="/shop/" class="button">Explore the catalogue ${icon('arrow')}</a></div>`}</section>`;
}
function customerInformation() {
  return `${breadcrumbs('Customer information')}<article class="container information-page"><span class="eyebrow">BEFORE YOU ORDER</span><h1>Customer information.</h1><h2>Purchases and accounts</h2><p>Browse products, save a shortlist and build a cart on this website. Checkout prepares an order enquiry for our team to confirm. Sending an enquiry does not make a payment or confirm an order.</p><a href="/my-account-2/" data-link class="text-link">Open My Wethergate ${icon('arrow')}</a><h2>Delivery, collection and returns</h2><p>Ask Wethergate to confirm the arrangements and policies that apply to your order. Delivery charges, times, returns and guarantees have not been independently verified.</p><h2>Privacy in this preview</h2><p>Your cart, favourites and product comparisons are saved in your browser on this device. No sign-in is needed. Clearing this website’s browser storage removes them. No analytics, marketing cookies or server-side enquiry storage have been added.</p><p>When you follow a WhatsApp, social media or map link, that service receives your visit and applies its own policies. The enquiry form prepares a message containing the details you choose to enter.</p><h2>Policies awaiting confirmation</h2><p>Official privacy, sales, delivery and returns policies must be supplied and reviewed before this redesign is deployed. This information page does not replace Wethergate’s legal terms.</p><a data-link href="/contact-us-2/" class="button">Contact Wethergate ${icon('arrow')}</a></article>`;
}
function notFound() { return `<section class="container empty-state not-found"><span class="eyebrow">404 / A DIFFERENT DIRECTION</span><h1>Let’s get you<br>back to work.</h1><p>We couldn’t find that page. Explore our product catalogue or speak with our team.</p><a data-link href="/shop/" class="button">Explore products ${icon('arrow')}</a></section>`; }
function saveCart() {
  try { localStorage.setItem('wethergate-cart',JSON.stringify(cart)); }
  catch { announce('Browser storage is unavailable. Your cart will last for this visit only.'); }
  updateCartBadge();
}
function updateCartBadge() {
  const link=document.querySelector('.header-actions a[href="/cart-2/"]');
  if(!link)return;
  const count=cartSummary(cart,products).quantity;
  link.setAttribute('aria-label',`Open your cart, ${count} items`);
  link.querySelector('.count')?.remove();
  if(count)link.insertAdjacentHTML('beforeend',`<span class="count">${count}</span>`);
}
function emptyCart() {
  return `<div class="empty-state"><span class="eyebrow">READY WHEN YOU ARE</span><h2>Your cart starts here.</h2><p>Find the products you need and add them to your order enquiry.</p><a href="/shop/" data-link class="button">Explore the shop ${icon('arrow')}</a></div>`;
}
function orderSummary() {
  const summary=cartSummary(cart,products);
  return `<aside class="order-summary"><span class="eyebrow">YOUR LINE-UP</span><h2>Order summary</h2><dl><div><dt>Items</dt><dd>${summary.quantity}</dd></div><div><dt>Listed subtotal</dt><dd>$${summary.subtotal.toFixed(2)} USD</dd></div>${summary.unpriced?`<div><dt>Price on enquiry</dt><dd>${summary.unpriced} item${summary.unpriced===1?'':'s'}</dd></div>`:''}</dl><p>Catalogue prices are indicative. Our team confirms current prices, availability, any taxes and delivery costs before you agree to an order.</p><p>No payment is taken on this website.</p>${location.pathname.startsWith('/checkout')?'':`<a data-link href="/checkout/" class="button">Continue to enquiry ${icon('arrow')}</a>`}</aside>`;
}
function cartPage() {
  return `${breadcrumbs('Your cart')}<section class="container commerce-page"><div class="section-heading"><div><span class="eyebrow">GET READY FOR THE WORKDAY</span><h1>Your cart.</h1><p>Everything you need, together in one place.</p></div><a class="text-link" href="/shop/" data-link>Continue shopping ${icon('arrow')}</a></div>${!cart.length?emptyCart():`<div class="commerce-layout"><div class="cart-items">${cart.map(row=>{const p=productById(row.id);return `<article class="cart-item"><a href="${productUrl(p)}" data-link class="cart-photo">${image(p)}</a><div><a data-link href="${productUrl(p)}"><h2>${escape(p.name)}</h2></a><p>${priceLabel(p)}${p.price!==null?' USD each':''}</p><label for="quantity-${p.id}">Quantity</label><input id="quantity-${p.id}" data-cart-quantity="${p.id}" type="number" min="1" max="99" step="1" value="${row.quantity}" inputmode="numeric"><button class="text-link" data-remove-cart="${p.id}" aria-label="Remove ${escape(p.name)} from cart">Remove</button></div><strong>${p.price===null?'Price on enquiry':`$${(Math.round(p.price*100)*row.quantity/100).toFixed(2)}`}</strong></article>`;}).join('')}<button class="text-link" data-clear-cart>Clear cart</button></div>${orderSummary()}</div>`}</section>`;
}
function checkoutPage() {
  return `${breadcrumbs('Order enquiry','<a href="/cart-2/" data-link>Cart</a><span>/</span>')}<section class="container commerce-page"><div class="section-heading"><div><span class="eyebrow">LET’S GET YOU EQUIPPED</span><h1>Finish your enquiry.</h1><p>Send your product list to our team for a confirmed quote.</p></div></div>${!cart.length?emptyCart():`<div class="commerce-layout"><form id="checkout-form" class="enquiry-form"><h2>Your details</h2><label for="order-name">Your name<input id="order-name" name="name" autocomplete="name" required maxlength="100"></label><label for="order-phone">Contact number<input id="order-phone" name="phone" type="tel" autocomplete="tel" required maxlength="40"></label><label for="order-email">Email (optional)<input id="order-email" name="email" type="email" autocomplete="email" maxlength="200"></label><label for="order-fulfilment">Preferred fulfilment<select id="order-fulfilment" name="fulfilment"><option>Collection in Harare</option><option>Discuss delivery options</option></select></label><label for="order-notes">Sizes, colours and other details (optional)<textarea id="order-notes" name="notes" rows="4" maxlength="2000" placeholder="Tell us the sizes and colours you need, or ask a question."></textarea></label><p class="handoff-note">The next step opens WhatsApp with your items and these details. Review the message and send it there. Your enquiry is only sent when you send that message.</p><button class="button" type="submit">Prepare WhatsApp enquiry ${icon('chat')}</button><a href="/cart-2/" data-link class="text-link">Edit your cart</a><p class="catalogue-note">Your contact details are not saved in browser storage. Sending an enquiry does not confirm an order or take payment.</p></form>${orderSummary()}</div>`}</section>`;
}
function accountPage() {
  const count=cartSummary(cart,products).quantity;
  return `${breadcrumbs('My Wethergate')}<section class="container commerce-page"><div class="section-heading"><div><span class="eyebrow">YOUR WORKDAY, ORGANISED</span><h1>My Wethergate.</h1><p>Your shopping workspace on this device. No sign-in needed.</p></div></div><div class="workspace-grid"><a href="/cart-2/" data-link class="workspace-card">${icon('bag')}<span>${count} items</span><h2>Your cart</h2><p>Review your products, adjust quantities and prepare an order enquiry.</p>${icon('arrow')}</a><a href="/wishlist-3/" data-link class="workspace-card">${icon('heart')}<span>${saved.length} saved</span><h2>Your shortlist</h2><p>Pick up where you left off with your favourite products.</p>${icon('arrow')}</a><a href="/compare/" data-link class="workspace-card">${icon('compare')}<span>${comparison.length} selected</span><h2>Your comparisons</h2><p>See your selected products side by side.</p>${icon('arrow')}</a></div><div class="workspace-help"><h2>Need help with an existing order?</h2><p>Contact our team with your order reference. Online sign-in and order history are not connected to this website yet.</p><a data-link href="/contact-us-2/" class="button">Contact our team ${icon('arrow')}</a><p class="catalogue-note">Your cart and shortlist are stored in this browser. They do not sync across devices.</p></div></section>`;
}
const guides = [
  {slug:'build-your-workday-shortlist',title:'Build your workday shortlist',category:'SHOPPING WITH WETHERGATE',description:'Keep products together while you plan your next order.',paragraphs:['Browse the shop by category, product name or price. Open a product to see its catalogue photograph, listed price and any supplied specifications.','Use the heart button to save a product. Your shortlist stays in this browser, so you can return to it while planning. Use Compare to view up to three products together.','Before ordering, ask our team to confirm specifications, sizes and suitability for your requirements. Catalogue information is a starting point for that conversation.'],href:'/shop/',action:'Explore products'},
  {slug:'prepare-a-team-order',title:'Prepare a team order',category:'ORDER PLANNING',description:'Bring your product list, quantities and sizing questions into one enquiry.',paragraphs:['Add the products you need to your cart and set a quantity for each. You can return to the shop to add more items without losing your cart.','At checkout, include sizes, colours and any product questions in the notes. If different team members need different sizes, list those quantities clearly.','Prepare the WhatsApp enquiry, check the message and send it to Wethergate. Our team will confirm pricing, availability and fulfilment before you agree to an order.'],href:'/cart-2/',action:'Review your cart'},
  {slug:'branding-and-embroidery-enquiries',title:'Planning branded workwear',category:'BRANDING & EMBROIDERY',description:'Start a conversation about your workwear branding requirements.',paragraphs:['Wethergate’s original website features branding and embroidery services. Contact our team to discuss the garments and quantities you have in mind.','Have your logo artwork, preferred placement and sizing breakdown ready to discuss. Ask the team which file formats and garment options they can work with.','Confirm the quote, artwork approval process and lead time directly with our team before proceeding.'],href:'/contact-us-2/',action:'Discuss branding'}
];
function guidesPage() {
  return `${breadcrumbs('Shopping guides')}<section class="container commerce-page"><div class="section-heading"><div><span class="eyebrow">A LITTLE HELP ALONG THE WAY</span><h1>Shopping guides.</h1><p>Plan your shortlist, prepare a team order and connect with Wethergate.</p></div></div><div class="workspace-grid">${guides.map((g,i)=>`<a href="/blog/${g.slug}/" data-link class="workspace-card"><span class="guide-number">0${i+1}</span><span class="eyebrow">${g.category}</span><h2>${g.title}</h2><p>${g.description}</p><span class="text-link">Read guide ${icon('arrow')}</span></a>`).join('')}</div></section>`;
}
function guidePage(guide) {
  return `${breadcrumbs(guide.title,'<a href="/blog/" data-link>Shopping guides</a><span>/</span>')}<article class="container information-page"><span class="eyebrow">${guide.category}</span><h1>${guide.title}</h1><p>${guide.description}</p>${guide.paragraphs.map(p=>`<p>${p}</p>`).join('')}<a href="${guide.href}" data-link class="button">${guide.action} ${icon('arrow')}</a></article>`;
}
function routeContent() {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  if(path==='/') return {html:home(),title:'Safety products & workwear',description:'Explore protective clothing, safety footwear and personal protective equipment from Wethergate in Harare, Zimbabwe.'};
  if(path==='/shop'||path==='/wishlist-3'||path.startsWith('/product-category/')) {
    const category = path.startsWith('/product-category/') ? categories.find(c=>c.slug===path.split('/')[2]) : null;
    if(path.startsWith('/product-category/')&&!category) return {html:notFound(),title:'Page not found'};
    return {html:shop(),title:path==='/wishlist-3'?'Saved products':category?.name||'Shop safety products',description:`Explore ${category?.name.toLowerCase()||'safety products, footwear and protective clothing'} from Wethergate Safety Products.`};
  }
  if(path.startsWith('/product/')) {const p=products.find(p=>p.slug===path.split('/')[2]); return p?{html:productPage(p),title:p.name,description:`Explore ${p.name} from Wethergate Safety Products. Contact our Harare team for pricing, specifications and availability.`,product:p}:{html:notFound(),title:'Page not found'};}
  if(path==='/about-us') return {html:about(),title:'About Wethergate',description:'Meet Wethergate Safety Products, offering protective clothing, footwear and personal protective equipment in Harare.'};
  if(path==='/contact-us-2') return {html:contact(),title:'Contact our Harare team',description:'Contact Wethergate at +263 71 990 8515 or visit Shop No. 10, Gelfand House, corner First and Speke, Harare.'};
  if(path==='/cart-2'||path==='/cart') return {html:cartPage(),title:'Your cart'};
  if(path==='/checkout') return {html:checkoutPage(),title:'Order enquiry'};
  if(path==='/my-account-2'||path==='/my-account') return {html:accountPage(),title:'My Wethergate'};
  if(path==='/blog') return {html:guidesPage(),title:'Shopping guides'};
  if(path.startsWith('/blog/')) {const guide=guides.find(g=>g.slug===path.split('/')[2]);return guide?{html:guidePage(guide),title:guide.title}:{html:notFound(),title:'Page not found'};}
  if(path==='/compare') return {html:comparePage(),title:'Compare products'};
  if(path==='/customer-information') return {html:customerInformation(),title:'Customer information'};
  return {html:notFound(),title:'Page not found'};
}
function render({ scroll = false } = {}) {
  disposeBanner();
  disposeRails();
  const route = routeContent();
  document.title = `${route.title} | Wethergate`;
  $('meta[name="description"]').content = route.description || 'Wethergate Safety Products in Harare, Zimbabwe.';
  $('meta[property="og:title"]').content = document.title;
  $('meta[property="og:description"]').content = $('meta[name="description"]').content;
  $('link[rel="canonical"]').href = `${SITE_URL}${location.pathname}`;
  $('meta[property="og:image"]').content = `${SITE_URL}/images/social-preview.jpg`;
  $('meta[property="og:url"]').content = `${SITE_URL}${location.pathname}`;
  $('meta[name="twitter:title"]').content = document.title;
  $('meta[name="twitter:description"]').content = $('meta[name="description"]').content;
  $('meta[name="twitter:image"]').content = `${SITE_URL}/images/social-preview.jpg`;
  let robots=$('meta[name="robots"]');
  if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.append(robots);}
  robots.content=['/cart-2/','/cart/','/checkout/','/my-account-2/','/my-account/','/wishlist-3/','/compare/'].includes(location.pathname)||route.title==='Page not found'?'noindex,follow':'index,follow';
  $('#app').innerHTML = `${header()}<main id="main" tabindex="-1">${route.html}</main>${footer()}<div id="compare-tray"></div><dialog id="quick-dialog" aria-label="Product quick view"><button class="icon-button close-dialog" aria-label="Close product preview">${icon('close')}</button><div class="quick-content"></div></dialog>`;
  const structured = {'@context':'https://schema.org','@type':'Organization',name:'Wethergate Safety Products',url:SITE_URL,telephone:'+263719908515',email:'sales@wethergate.co.zw',address:{'@type':'PostalAddress',streetAddress:'Shop No. 10, Gelfand House, Corner First / Speke',addressLocality:'Harare',addressCountry:'ZW'}};
  let schema = $('#organization-data');
  if (!schema) { schema=document.createElement('script');schema.id='organization-data';schema.type='application/ld+json';document.head.append(schema); }
  schema.textContent=JSON.stringify(structured);
  disposeBanner=initBannerCarousel($('.campaign-carousel'));
  disposeRails=initProductRails(document);
  updateTray();
  updateCartBadge();
  const enquiryProduct=new URLSearchParams(location.search).get('product');
  if(enquiryProduct && $('#enquiry-message')) $('#enquiry-message').value=`Hello Wethergate, please tell me more about ${enquiryProduct.slice(0,200)}.`;
  if(scroll) { window.scrollTo({top:0,behavior:'instant'}); $('#main').focus({preventScroll:true}); }
}
function navigate(url, options = {}) {
  menuOpen = false;
  if (!options.keepPage) page = 1;
  history.pushState({},'',url);
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  render({scroll:options.scroll!==false});
}
function announce(message) { $('#announcer').textContent=''; requestAnimationFrame(()=>$('#announcer').textContent=message); }
function persist() {
  try { localStorage.setItem('wethergate-favourites',JSON.stringify(saved));localStorage.setItem('wethergate-compare',JSON.stringify(comparison)); } catch { announce('Browser storage is unavailable. Your selection will last for this visit only.'); }
}
function updateTray() {
  const tray = $('#compare-tray');
  if(!tray) return;
  tray.innerHTML = comparison.length && location.pathname!=='/compare/' ? `<aside class="compare-tray" aria-label="Your comparison"><span>${icon('compare')} <strong>${comparison.length}/3</strong> products selected</span><a data-link href="/compare/" class="button small">Compare ${icon('arrow')}</a><button class="icon-button" data-action="clear-compare" aria-label="Clear comparison">${icon('close')}</button></aside>`:'';
}
function updateSelectionButtons() {
  document.querySelectorAll('[data-save]').forEach(button=>{const p=productById(button.dataset.save);const active=saved.includes(p.id);button.setAttribute('aria-pressed',String(active));if(button.classList.contains('save-button')){button.classList.toggle('is-saved',active);button.setAttribute('aria-label',`${active?'Unsave':'Save'} ${p.name}`);}else button.innerHTML=`${icon('heart')} ${active?'Saved to shortlist':'Save to shortlist'}`;});
  document.querySelectorAll('[data-compare]').forEach(button=>{const active=comparison.includes(Number(button.dataset.compare));button.setAttribute('aria-pressed',String(active));button.classList.toggle('active',active);if(button.closest('.product-detail')) button.innerHTML=`${icon('compare')} ${active?'In comparison':'Compare product'}`;});
  const wishlist=$('.wishlist-link');if(wishlist){wishlist.setAttribute('aria-label',`Saved products, ${saved.length} items`);$('.count',wishlist).textContent=saved.length;$('.count',wishlist).hidden=!saved.length;}
  updateTray();
}
document.addEventListener('click', event=>{
  const step=event.target.closest('[data-product-step]');
  if(step){const input=step.closest('.product-quantity').querySelector('input');input.value=String(Math.min(99,Math.max(1,(Number(input.value)||1)+Number(step.dataset.productStep))));return;}
  const add=event.target.closest('[data-add-cart]');
  if(add){const id=Number(add.dataset.addCart);if(!productById(id))return;const row=cart.find(r=>r.id===id);if(row?.quantity===99){showToast('This product already has the maximum quantity of 99.');return;}const input=add.closest('.product-detail')?.querySelector('[data-product-quantity]');const quantity=Number(input?.value??1);if(!Number.isInteger(quantity)||quantity<1||quantity>99){input?.reportValidity();showToast('Choose a whole quantity from 1 to 99.');return;}if(row)row.quantity=Math.min(99,row.quantity+quantity);else cart.push({id,quantity});saveCart();showToast('Added to your cart.');announce('Product added to cart.');return;}
  const remove=event.target.closest('[data-remove-cart]');
  if(remove){cart=cart.filter(row=>row.id!==Number(remove.dataset.removeCart));saveCart();render();announce('Product removed from cart.');return;}
  if(event.target.closest('[data-clear-cart]')){cart=[];saveCart();render();announce('Cart cleared.');return;}

  const collection = event.target.closest('[data-home-category]');
  if(collection){
    const category=collection.dataset.homeCategory;
    const matching=products.filter(p=>p.categories.some(c=>c.slug===category));
    const sharper=matching.filter(p=>p.price!==null && p.images[0]?.originalWidth>=600);
    const selected=category==='featured'?[28389,28044,28048,27950].map(productById):[...sharper,...matching.filter(p=>!sharper.includes(p))].slice(0,4);
    document.querySelectorAll('[data-home-category]').forEach(button=>{button.setAttribute('aria-selected',String(button===collection));button.tabIndex=button===collection?0:-1;});
    $('#home-products').innerHTML=selected.map(card).join('');
    $('#home-products').setAttribute('aria-labelledby',collection.id);
    announce(`${collection.textContent}: ${selected.length} products shown.`);
    return;
  }
  const link=event.target.closest('a[data-link]');
  if(link&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey&&event.button===0){event.preventDefault();navigate(link.getAttribute('href'));return;}
  const bannerOpen=event.target.closest('[data-banner-open]');
  if(bannerOpen){const banner=banners[Number(bannerOpen.dataset.bannerOpen)];const dialog=$('#image-dialog');dialog.setAttribute('aria-label','Complete Wethergate promotional artwork');$('img',dialog).src=matchMedia('(max-width: 719px)').matches?(banner.theme==='original'?'/images/safety-team-mobile-941.webp':`/images/campaign-mobile-${banner.id}-941.webp`):(banner.theme==='original'?'/images/safety-team-hero-1672.webp':banner.theme==='mask'?'/images/mask-campaign.webp':`/images/banner-${banner.id}-2779.webp`);$('img',dialog).alt=banner.alt;dialog.showModal();return;}
  const save=event.target.closest('[data-save]');
  if(save){const id=Number(save.dataset.save);saved=saved.includes(id)?saved.filter(i=>i!==id):[...saved,id];persist();updateSelectionButtons();announce(saved.includes(id)?'Product saved to your shortlist.':'Product removed from your shortlist.');if(location.pathname==='/wishlist-3/') render();return;}
  const compare=event.target.closest('[data-compare]');
  if(compare){const id=Number(compare.dataset.compare);if(!comparison.includes(id)&&comparison.length===3){announce('You can compare up to three products. Remove one to add another.');showToast('Your comparison is full. Remove a product to add another.');return;}comparison=comparison.includes(id)?comparison.filter(i=>i!==id):[...comparison,id];persist();updateSelectionButtons();announce(`${comparison.length} products selected for comparison.`);if(location.pathname==='/compare/')render();return;}
  const quick=event.target.closest('[data-quick]');if(quick){const dialog=$('#quick-dialog');$('.quick-content',dialog).innerHTML=productContent(productById(quick.dataset.quick),true);dialog.showModal();return;}
  const zoom=event.target.closest('[data-zoom]');if(zoom){const p=productById(zoom.dataset.zoom);if(!p.images.length)return;const dialog=$('#image-dialog');dialog.setAttribute('aria-label','Product photograph');const current=$('img',zoom);$('img',dialog).src=current?.src||p.images[0].src;$('img',dialog).alt=p.name;dialog.showModal();return;}
  const thumb=event.target.closest('[data-gallery]');if(thumb){const p=productById(thumb.dataset.gallery);const main=$('.gallery-main img',thumb.closest('.product-gallery'));main.src=p.images[Number(thumb.dataset.index)].src;return;}
  const close=event.target.closest('.close-dialog');if(close){close.closest('dialog').close();return;}
  const viewButton=event.target.closest('[data-view]');if(viewButton){view=viewButton.dataset.view;render();return;}
  const action=event.target.closest('[data-action]')?.dataset.action;
  if(action==='menu'){menuOpen=!menuOpen;$('.mobile-nav').hidden=!menuOpen;const toggle=$('.mobile-toggle');toggle.setAttribute('aria-expanded',String(menuOpen));toggle.setAttribute('aria-label',menuOpen?'Close navigation':'Open navigation');toggle.innerHTML=icon(menuOpen?'close':'menu');}
  if(action==='search'){const panel=$('.search-panel');panel.hidden=!panel.hidden;$('.search-toggle').setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)$('#header-query').focus();else $('.search-toggle').focus();}
  if(action==='more'){page++;const y=window.scrollY;render();window.scrollTo(0,y);announce(`Showing up to ${page*12} products.`);}
  if(action==='clear-compare'){comparison=[];persist();updateSelectionButtons();announce('Comparison cleared.');}
});
function showToast(message){document.querySelector('.toast')?.remove();const el=document.createElement('div');el.className='toast';el.setAttribute('role','status');el.textContent=message;document.body.append(el);setTimeout(()=>el.remove(),5000);}
document.addEventListener('input',event=>{if(['min-price','max-price'].includes(event.target.id)) $('#max-price').setCustomValidity('');});

document.addEventListener('submit',event=>{
  if(event.target.id==='checkout-form'){
    event.preventDefault();if(!event.target.reportValidity()||!cart.length)return;
    const data=new FormData(event.target),summary=cartSummary(cart,products);
    const lines=cart.map(row=>{const p=productById(row.id);return `${row.quantity} × ${p.name} — ${priceLabel(p)}${p.price!==null?' USD each':''}\n${location.origin}${productUrl(p)}`;});
    const message=`Hello Wethergate, please quote for this order enquiry:\n\n${lines.join('\n\n')}\n\nListed subtotal: $${summary.subtotal.toFixed(2)} USD${summary.unpriced?' + items requiring a price':''}\nPlease confirm current prices, availability and fulfilment costs.\n\nName: ${String(data.get('name')).trim()}\nPhone: ${String(data.get('phone')).trim()}${data.get('email')?'\nEmail: '+String(data.get('email')).trim():''}\nPreference: ${data.get('fulfilment')}${data.get('notes')?'\nNotes: '+String(data.get('notes')).trim():''}`;
    window.open(whatsapp(message),'_blank','noopener,noreferrer');announce('WhatsApp opened with your order enquiry. Review and send the message there.');return;
  }
  if(event.target.matches('[data-search]')){event.preventDefault();const query=new FormData(event.target).get('q').trim();const params=new URLSearchParams();if(query)params.set('q',query);navigate(`/shop/${params.size?'?'+params:''}`);}
  if(event.target.id==='filters-form'){event.preventDefault();const min=$('#min-price'),max=$('#max-price');max.setCustomValidity('');if(min.value!==''&&max.value!==''&&Number(min.value)>Number(max.value)){max.setCustomValidity('Maximum price must be at least the minimum price.');max.reportValidity();max.focus();return;}if([min,max].some(field=>field.value!==''&&(!Number.isFinite(Number(field.value))||Number(field.value)<0)))return;const data=new FormData(event.target);const old=filtersFromUrl();const params=new URLSearchParams();if(old.query)params.set('q',old.query);if(old.sort!=='featured')params.set('sort',old.sort);if(data.get('minPrice')!=='')params.set('minPrice',data.get('minPrice'));if(data.get('maxPrice')!=='')params.set('maxPrice',data.get('maxPrice'));if(data.has('sale'))params.set('sale','true');const category=data.get('category');const savedPage=location.pathname==='/wishlist-3/';if(savedPage&&category)params.set('category',category);navigate(`${savedPage?'/wishlist-3/':category?categoryUrl(category):'/shop/'}${params.size?'?'+params:''}`,{scroll:false});announce('Product filters updated.');}
  if(event.target.id==='enquiry-form'){event.preventDefault();if(!event.target.reportValidity())return;const data=new FormData(event.target);const message=`Hello Wethergate,\n\n${data.get('subject')}\nName: ${data.get('name').trim()}${data.get('email')?'\nEmail: '+data.get('email').trim():''}\n\n${data.get('message').trim()}`;window.open(whatsapp(message),'_blank','noopener,noreferrer');announce('WhatsApp opened with your enquiry. Review and send it there.');}
});
document.addEventListener('change',event=>{if(event.target.matches('[data-cart-quantity]')){const row=cart.find(r=>r.id===Number(event.target.dataset.cartQuantity));const q=Number(event.target.value);if(!row||!Number.isInteger(q)||q<1||q>99){event.target.value=row?.quantity||1;announce('Choose a whole quantity from 1 to 99.');return;}row.quantity=q;saveCart();const id=event.target.id;render();document.getElementById(id)?.focus();return;}if(event.target.id==='sort'){const params=new URLSearchParams(location.search);params.set('sort',event.target.value);navigate(`${location.pathname}?${params}`,{scroll:false});}});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){const panel=$('.search-panel');if(panel&&!panel.hidden){panel.hidden=true;$('.search-toggle').setAttribute('aria-expanded','false');$('.search-toggle').focus();}if(menuOpen){menuOpen=false;$('.mobile-nav').hidden=true;$('.mobile-toggle').setAttribute('aria-expanded','false');$('.mobile-toggle').innerHTML=icon('menu');$('.mobile-toggle').focus();}document.querySelectorAll('.shop-menu[open]').forEach(d=>d.open=false);}});
document.addEventListener('keydown',event=>{
  const tab=event.target.closest('[data-home-category]');
  if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();
  const tabs=[...document.querySelectorAll('[data-home-category]')];
  let index=tabs.indexOf(tab);
  index=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
  tabs[index].click();tabs[index].focus();
});
document.addEventListener('click',event=>{document.querySelectorAll('dialog[open]').forEach(dialog=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});document.querySelectorAll('.shop-menu[open]').forEach(d=>{if(!d.contains(event.target))d.open=false;});});
window.addEventListener('popstate',()=>{page=1;render({scroll:true});});
window.addEventListener('storage',event=>{if(event.key && !['wethergate-cart','wethergate-favourites','wethergate-compare'].includes(event.key))return;cart=readCart(localStorage,products);saved=readSaved(localStorage,'wethergate-favourites').filter(id=>productById(id));comparison=readSaved(localStorage,'wethergate-compare').filter(id=>productById(id)).slice(0,3);render();});
if(matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches){
  let tiltFrame = 0;
  document.addEventListener('pointermove', event=>{
    const card = event.target.closest('.product-card, .category-card');
    if(!card || tiltFrame) return;
    const x=event.clientX,y=event.clientY;
    tiltFrame=requestAnimationFrame(()=>{
      const rect=card.getBoundingClientRect();
      card.style.setProperty('--tilt-x',`${((y-rect.top)/rect.height-.5)*-7}deg`);
      card.style.setProperty('--tilt-y',`${((x-rect.left)/rect.width-.5)*7}deg`);
      tiltFrame=0;
    });
  });
  document.addEventListener('pointerout',event=>{
    const card=event.target.closest('.product-card, .category-card');
    if(card&&!card.contains(event.relatedTarget)){
      card.style.setProperty('--tilt-x','0deg');
      card.style.setProperty('--tilt-y','0deg');
    }
  });
}
document.addEventListener('change',event=>{
  if(!event.target.matches('#filters-form input[name="category"]'))return;
  const category=event.target.value;
  const params=new URLSearchParams(location.search);
  params.delete('category');
  const savedPage=location.pathname==='/wishlist-3/';
  if(savedPage&&category)params.set('category',category);
  navigate(`${savedPage?'/wishlist-3/':category?categoryUrl(category):'/shop/'}${params.size?'?'+params:''}`,{scroll:false});
  [...document.querySelectorAll('#filters-form input[name="category"]')].find(input=>input.value===category)?.focus({preventScroll:true});
  announce('Product category updated.');
});
render();

