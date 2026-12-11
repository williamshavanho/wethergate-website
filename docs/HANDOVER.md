# Wethergate redesign handover

## Current navigation and commerce flow ? 11 December 2026

All Wethergate navigation now stays on this frontend. Product details offer Add to cart and View cart; header/footer account and cart buttons use local routes. Built cart pages (/cart-2/ and /cart/), enquiry checkout (/checkout/), browser-local My Wethergate (/my-account-2/ and /my-account/), shopping guides (/blog/) and three guide detail pages. Product questions link to the local contact form with the selected product prefilled. Existing shop/category/product pages remain local.

The cart persists validated product IDs and quantities (1?99), supports editing/removal, uses integer cents for subtotal calculations and distinguishes items with no listed price. Checkout validates contact details and prepares a product-specific WhatsApp quote enquiry for the visitor to review and send. It does not collect payment, submit a confirmed order or clear the cart. Contact details are not persisted. My Wethergate provides local cart/shortlist/comparison access; authenticated accounts and server order history remain unconnected. Guides are newly written shopping help, not imported blog posts.

No deployment or backend connection was performed. WhatsApp, phone, email, maps and social links remain external by design. The output checker rejects navigation anchors to the old Wethergate domain across every generated page. All 22 tests pass, including cart persistence, quantities, enquiry contents, malformed storage, local navigation and empty checkout. Production build and generated-route checks are run for delivery. Earlier entries describing external commerce handoffs are historical and superseded by this section.


Review date: 11 December 2026. Development branch: `redesign/premium-storefront`.

## Restored mask promotion

The mask feature omitted from the first homepage recreation has been restored directly below the main banner carousel. The exact original 860 × 516px mask artwork from the user's screenshot was recovered at `/wp-content/uploads/2020/08/home-bg2.png` and preserved locally. The feature includes the full original image, a prominent heading, price badge and product link.

The displayed $14.99 USD price and 3-ply / ear-loop details come from captured product 9442. The screenshot's $25 template price, temperature-measurement sentence and unverified antibacterial/antiviral claims were not copied. The visible content accurately identifies the source product and the dated catalogue price. Original artwork provenance is recorded in `research/mask-artwork-source.json`.

All 17 tests, the production build and generated-output checks pass after this restoration. The final browser visual recheck was unavailable: native Chrome state capture timed out, then returned `could not capture accessibility state for browser window 263414` after refreshing the window inventory. No successful visual recheck of this new section is claimed.

## Homepage update based on the supplied recording

The 26-second `Screen Recording 2026-12-11 105829.mp4` was inspected through extracted reference frames. The recording shows the original Wethergate promotional carousel, including Secure in Style, Branding / Embroidery Specialists and Protective Gear that Puts You First. It does not request the previous circular product-studio composition.

The homepage now uses all four recovered original promotional banners, including Protective Perfection, as complete full-width images. The unscaled source JPEGs were successfully recovered at **2779 × 827 pixels** and are preserved in `research/original-assets/wgts1-original.jpg` through `wgts4-original.jpg`, with URLs in `research/banner-originals-manifest.json`. Responsive WebP versions are generated at 640, 1280, 1920 and 2779px at quality 94. No AI recreation, logo redrawing, image cropping, circle masks or decorative picture frames are used for the banners.

The carousel rotates every five seconds and provides pause/play, previous/next buttons, individual slide selectors, keyboard arrows, touch swipes and larger image previews. User navigation stops autoplay; hovering suspends it; reduced-motion starts paused. Captions and actions remain synchronized with the artwork. On narrow screens the complete wide artwork is intentionally retained, with readable supporting text below rather than cropping away its contents.

All product image derivatives have also been regenerated at quality 90 for thumbnails and quality 94 for large images, up to 1280px where supported by the actual original. Sources are never enlarged beyond native dimensions. Product, category and gallery images remain uncropped and have no decorative image-frame treatment. Intrinsically low-resolution originals still need better source photographs for further genuine detail improvement.

Chrome verification confirmed full desktop artwork, actual automatic slide advancement, manual selection of Secure in Style, synchronized captions, pause state, larger-image dialog and complete mobile layouts at 390px and 320px. Automated tests additionally cover the four complete source images, carousel controls, cleanup when leaving the homepage, reduced-motion handling and horizontal touch navigation. Earlier visual descriptions below are historical and are superseded by this recording-led change. The extracted video frames remain local and are ignored by Git.

The final suite contains 17 passing tests. Production compilation and generated link/image validation also pass. The official standalone logo remains byte-identical to its recovered source.

## Visual revision after design feedback

The subsequent quality pass replaces the tilted frames with a product-studio composition and a raised display base, enlarges category panels into a three-column editorial layout, and uses genuine product photographs in those panels instead of thumbnails with baked-in whitespace. Typography, fields, navigation, product details and footer text now follow a more readable scale. Raised buttons retain their physical edge with quieter surrounding shadows. Mobile hero copy and secondary information are shortened to bring products into view sooner.

Mobile section headings now use the full available width, with their secondary links below. Final category-card imagery and the raised product display were inspected at 320px, and live footwear-tab switching was verified in Chrome. Some source images remain intrinsically low resolution; curated tabs prioritize sharper originals without generating or fabricating product detail.

Homepage collection tabs now provide genuine footwear, workwear and hand-protection groups, prioritizing sharper available source photographs for these curated displays. Tabs support arrow keys, Home and End, correct selected states and a labelled product panel. All 13 automated tests pass. Chrome visual review covered the full-width homepage, category panels, product cards, live collection switching, and 390px/320px hero layouts. The generated-output check validates 102 HTML files, 4,940 local links and 689 image references. The latest measured JS/CSS payload is approximately 172 KiB raw / 36 KiB gzip; earlier sizes below are historical.

The interface now uses raised, bevelled buttons with a visible base and press-down states; extruded hero lettering; a dark brand-blue hero stage; thicker perspective image panels; and dimensional product/category surfaces with pointer-responsive tilt. Typography is larger and heavier, with clearer shop actions and revised editorial headings. Pointer effects are limited to suitable devices and disabled for reduced-motion preferences. The official logo and catalogue facts are unchanged.

The revised desktop hero and 320px mobile treatment were visually inspected in Chrome. The interaction tests and generated-link/image checks were rerun successfully. Final CSS/JavaScript output is approximately 154 KiB raw / 33 KiB gzip after this styling revision; this supersedes the earlier build sizes below.

## Implementation

The initial repository had no commits or application files. The new local frontend uses vanilla JavaScript modules, CSS and Vite. No React, animation runtime, WebGL engine, database, account system or payment code was introduced. Sharp optimizes images at development time; Happy DOM tests interactions and pre-renders pages. These tools do not ship as application dependencies.

Pages: homepage, catalogue, 11 categories, 82 products, company introduction, contact, favourites, comparison, customer information and 404. Existing observed product/category slugs are retained. The build generates HTML content and metadata before JavaScript runs, plus an XML sitemap and robots.txt. Filter/search parameters remain shareable URLs. Search queries and user selections are escaped before HTML insertion.

Implemented interactions: sticky navigation, desktop category menu, mobile navigation, search, category and price filters, sale filter, sorting, grid/list layout, progressive loading, saved products, three-product comparison, product quick view, image enlargement, product enquiries and validated WhatsApp enquiry preparation. Native dialogs support browser focus management and Escape dismissal. Animation respects reduced motion and pointer capability.

## Authentic content and provenance

- Public product endpoint: `https://www.wethergate.co.zw/wp-json/wc/store/v1/products?per_page=100`.
- Category endpoint: `https://www.wethergate.co.zw/wp-json/wc/store/v1/products/categories?per_page=100`.
- Hand protection endpoint: `https://www.wethergate.co.zw/wp-json/wc/store/v1/products?category=20&per_page=100`.
- Product, category and supplemental snapshots are preserved in `research/`.
- All 82 product images were recovered from source URLs. `research/image-manifest.json` maps image IDs to those URLs and local originals.
- The main product endpoint omitted categories on ten gloves products. Their hand-protection assignments are supplemented only from the official category-filtered endpoint, not inferred from product names.
- All 11 category counts match that category snapshot.
- The logo is copied byte-for-byte. A SHA-256 equality check verifies it against the recovered original.
- No AI imagery, invented products, prices, testimonials, accreditations, auction data or performance statistics were used.
- Non-purchasable zero-priced source products display “Enquire for price”, not “free”.
- Unrelated study-history/simultaneous-user/certification template copy on the face-mask listing is withheld from display pending owner correction. The raw source record remains preserved.
- The original branding/embroidery banner is retained on the company page, accompanied by a service-confirmation note.
- Published telephone, email and Harare address are used. Conflicting operating-hours claims are not republished; visitors are asked to confirm by telephone.

## Design system

| Element | Specification |
|---|---|
| Primary | `#0071A5`, sampled from the dominant blue pixels in the original logo |
| Dark blue | `#005879` |
| Main text | `#17282F` |
| Secondary text | `#617078` |
| Backgrounds | White, `#F7F8F6`, `#EAF2F5` |
| Borders | `#DCE2E3` |
| Heading type | Self-hosted Manrope, variable 400–800 |
| Body type | Self-hosted DM Sans, variable 400–700 |
| Components | Restrained 4–8px corners, consistent buttons, cards and labelled fields |
| Depth | CSS perspective, layered original product images and small hover movements |
| Responsive rules | 374, 719, 959, 1199 and 1600px breakpoints |

Fonts are self-hosted WOFF2 with swap rendering and licence files. Product images use WebP derivatives, responsive source sets, fixed image areas, object containment and lazy loading below the fold. Small source originals are not enlarged to invent detail. Some original product images remain low resolution; higher-quality originals should replace them when available.

## Existing functionality preservation

| Area | Local redesign | Remaining integration |
|---|---|---|
| Products and categories | All captured records and slugs retained | Live refresh, inventory updates and product administration |
| Search/filtering | Local catalogue search, categories, price bounds, sale and sorting | Verify parity with server search and original sorting options |
| Wishlist | Device-local shortlist | Existing account-backed wishlist synchronization not implemented |
| Compare/quick view | Working comparison and previews | Confirm any old plugin-specific persistence requirements |
| Cart/checkout/payments | Links to original shop/product/cart URLs | End-to-end gateway and cart testing in staging |
| Accounts/order history | Original account URL | Existing authentication, reset and order-history testing |
| Reviews | Original product review links | Existing moderation/submission behaviour remains upstream |
| WhatsApp | Product-context and general enquiry links | No messages sent during development |
| Contact form | Validated message preparation | Existing Contact Form 7 email routing, if retained, needs inspection |
| Newsletter | No new subscription backend | Existing Mailchimp provider, consent and promotion need verification |
| Blog | Link to existing blog | Existing content and indexed blog URLs must remain upstream |
| Legal/delivery/returns | Explicit customer-information page | Official approved policies still required |
| Administration | Production administration untouched | WordPress source and staging access required |
| Auctions | None added | No evidence of an auction business was found |

The local frontend does not establish complete preservation of account, cart, newsletter or transactional behaviour. It preserves external access while those integrations remain unverified.

## Three verification passes

### 1. Branding and visual presentation

The original logo was inspected and its dominant blue sampled. The source-image contact sheet and product mappings were inspected. Chrome desktop and responsive previews were visually checked at 320, 375, 390, 768, 1024, 1440 and 1920px. A narrow-screen hero heading wrap was corrected and rechecked at 320px. Mobile navigation opened and displayed correctly at 375px. A product page and enlarged-image dialog were checked at 390px.

These are representative visual checks, not exhaustive checks of every page at every size. No programmatic overflow measurement or actual Android/iPhone device testing has been performed. CSS provides reduced-motion handling; assistive-technology testing remains outstanding.

### 2. Functionality and security

Automated tests cover source-ID preservation, product images, unknown-price handling, combined filters, sort behaviour, corrupt browser storage, category counts, route navigation, search, saved products, comparison limits/removal, empty results, escaped input and original commerce handoffs. Native Chrome checks confirmed mobile navigation and product-image enlargement.

No production form, order, payment, customer account, data write or notification was submitted. The only live operations were reads of public information and asset downloads. No production customer data was accessed or changed. No credentials are required by this frontend.

### 3. Technical quality

Production compilation and all 12 interaction/data tests pass. The output checker verified 102 HTML files (100 public/user routes plus the two 404 outputs), 4,936 local links and 689 image references. It also checks generated headings/metadata, external-window protections and byte-identical logo preservation. The browser console displayed zero application messages during the homepage and product-page checks. Browser-generated DevTools issues and anti-pasting notices are not application errors.

The final dependency installation reported zero npm vulnerabilities after updating Sharp to 0.35.6. This is dependency-scanner output, not a penetration test or a guarantee of security.

Measured final build output is **141.2 KiB raw / 30.2 KiB gzip for JavaScript and CSS combined**, excluding HTML, fonts and images. These sizes come from the build tool and Node gzip, not a network trace. HTML is pre-rendered and fonts total about 60 KiB. No Lighthouse score, LCP, CLS, INP, mobile-network performance result or WCAG conformance claim is made: those audits have not run.

## Security boundaries

Input and imported product text are escaped. Browser storage contains only product IDs. The contact form prepares an external WhatsApp URL and accurately describes that action; it does not claim a server-side message was delivered. Third-party new-window links use `noopener noreferrer`. The deployment output includes suggested security/cache headers in `_headers`; a host must explicitly support or translate that format. These headers have not been verified on production.

The dev server binds to loopback, denies research/private files and uses polling to avoid Windows file-watcher locks. No secrets or production credentials are bundled. A WordPress/backend security review, upload validation, CSRF/session review, gateway validation and rate-limiting audit remain outside the available implementation.

## Staging and deployment procedure

1. Obtain the current WordPress site files, installed plugin/theme inventory and an appropriately sanitized staging database. Establish and verify a production backup and restore procedure first.
2. Port the approved design into the actual existing theme or implement an explicitly reviewed integration bridge. This project is not yet a WordPress theme.
3. Connect products, categories and stock to the authoritative live backend. Reconcile variations, pricing, currency, cart, account-backed saved items, reviews and order processes.
4. Preserve WordPress `/my-account-2/`, `/cart-2/`, checkout, blog, administration and service endpoints. Do not replace production with this static preview; same-domain shop handoffs would otherwise resolve back to the redesigned product page.
5. Inspect indexed catalogue pagination, demonstration pages such as `/home-13/`, legal routes and any existing redirect rules. Review every proposed redirect with the owner before applying it. No existing production URL was changed here.
6. Obtain approved privacy, sales, returns and delivery policies, corrected operating hours and confirmation of service/marketing claims.
7. Run full staging regression tests, payment sandbox checks, accessibility tooling/manual keyboard checks, cross-browser/device tests, all requested width checks across key templates, Lighthouse and mobile-network measurements. Tune actual results against the brief's targets.
8. Update canonical/social/sitemap URLs for the chosen staging or production origin and configure staging `noindex` at the host level. The local preview uses intended production canonical URLs but is bound to localhost.
9. Present staging and obtain final production approval. Only then publish or change hosting/domain routing. No deployment, DNS change or GitHub push has been performed.

## Outstanding limitations

Live catalogue synchronization, commerce/account integration, original newsletter/contact-form preservation, full source-level WordPress security review, official policies, cross-browser coverage, real-device tests, exhaustive responsive/overflow checks and measured Core Web Vitals/Lighthouse results remain outstanding. They require source/staging access or additional verification; the local frontend should not be described as production-ready.

## Product rows from the second homepage recording
Added Latest products and Explore safety footwear horizontal rows, matching the product browsing behavior in the 11:19 recording. Desktop shows five cards; smaller screens show three or two. Arrows, touch scrolling, keyboard arrows, pause/play, and five-second automatic movement are supported. Hover suspends rotation; manual interaction stops it until Play. Reduced-motion users start paused. Product cards include individual WhatsApp purchase enquiries, saved products, comparisons and quick view using existing functionality. Checkout remains on the existing store. The footwear row does not claim unverified bestseller rankings.

Validation: 18 tests pass, including row navigation, reduced-motion pause state, quick view and product-specific WhatsApp links. Production build and static-output checks pass (102 HTML files). This update has not had a native-browser visual review.

## Faint homepage backgrounds and continuous rotation
Homepage campaigns now use subdued original artwork behind centered white headlines and raised calls to action. Product rows use pale neutral image backgrounds. Full source artwork remains contained. Banner and product row controls no longer disable automatic rotation after arrows, focus, swipe or hover; movement continues every five seconds unless the visitor explicitly pauses. Reduced-motion preferences still start paused. This supersedes the previous manual-interaction stopping behavior.

## Mask promotion incorporated into the hero
The face-mask promotion is now slide five in the top carousel, sharing its five-second rotation, selectors and arrows. Removed its standalone homepage placement. Its full artwork, product link and catalogue price are preserved. Tests verify a single mask promotion inside the carousel and active rotation after selection.

The mask slide now shares the same faint image background, dark overlay, centered white headline and call to action as every other hero slide. Removed its separate light-background layout; its original artwork remains complete and can be enlarged. Five-second rotation is unchanged.

## Wider and clearer homepage campaign images
Adjusted the hero proportions to better match the wide original banners, with edge-to-edge coverage on desktop and complete artwork on mobile. Increased image visibility while retaining the faint background treatment and readable overlay text. Full-size 2779px banner derivatives and the native mask artwork now use lossless WebP encoding; smaller responsive banners use quality 98. No source images were artificially upscaled. The mask original remains limited to its native 860px width. Automatic five-second rotation is unchanged.

## Restored original opening products
Restored the original safety boots, reflective workwear and helmets as the opening carousel composition, using three complete original catalogue photographs on a pale background without circular or square frames. All five subsequent campaign slides follow in the existing five-second rotation. Desktop uses a spacious product arrangement beside the copy; mobile places the products below it. Tests verify the original product composition is initially visible and the carousel now contains six slides.

## Cinematic opening campaign photograph
Replaced the opening product arrangement with newly generated illustrative workshop photography showing a team in protective workwear, hard hats, glasses and gloves. This is campaign imagery, not a claim about actual Wethergate staff or premises. The full-width hero uses a reference-inspired height of 560–760px on desktop and 610px on mobile, centered readable copy and a subtle dark overlay. Other campaigns retain the automatic five-second rotation. Source, responsive assets and final prompt are saved locally; see research/safety-team-hero-generation.md. Generation used the built-in image_gen tool.

All rotating campaign images now fill the same shared hero height and width as the opening photograph, including the mask and mobile slides. Images use proportional cover sizing, which can crop edges to fill the shared area without stretching. Full artwork remains available through image enlargement. Automatic rotation is unchanged.

## Reference-inspired button styling
Primary buttons now use a horizontal teal-to-blue gradient, compact rounded corners, bold labels and restrained shadows. Secondary buttons use a translucent glass treatment over dark sections, and a pale bordered treatment over light sections. Hero slides now pair their main action with an About Wethergate secondary link. Keyboard focus, touch sizing and reduced-motion behavior are retained. WhatsApp actions retain their recognizable green treatment.

## Reference-inspired cards across suitable sections
Product cards, category cards and shopping steps now use rounded white surfaces, subtle borders, soft shadows and restrained hover lift. Product images occupy a broad header, with blue category pills, brief catalogue descriptions, clear prices and existing save/compare actions. Category cards use image headers above their labels and counts. Source product images remain complete using contain sizing. Shop grid/list views and mobile sizing are covered by the shared styles. No auction countdowns, bidder counts or invented stock claims were introduced. All 18 interaction/catalogue tests pass.

## Fit the complete top images to the indicated hero area
Adjusted the shared desktop hero to the supplied approximately 2.54:1 proportion (39.3vw height, bounded 440–760px), with a 560px mobile height. All six foreground images now use proportional contain sizing so their edges remain visible. A faint blurred copy of each image fills any remaining background space. Centered text, button styling and five-second rotation are retained. This supersedes the previous cover/cropping behavior.

Latest hero adjustment: increased shared height slightly to clamp(480px,43vw,800px), 590px on mobile. Images fill the full width with proportional cover sizing rather than leaving side gaps; some edges can crop as needed. All slides retain the same dimensions and rotation.
