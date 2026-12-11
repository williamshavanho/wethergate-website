# Website quality review — 11 December 2026

Reviewed the deployed Cloudflare storefront and the local corrected build. Kept the approved image sequence, full-width hero, five-second rotation, gradient buttons, rounded cards and genuine product catalogue.

## Issues corrected

- Fixed the filter legend float that displaced All products on desktop; mobile categories now use a readable single column with visible counts.
- Updated canonical URLs, sitemap, robots and social previews for the Cloudflare host. Build-time `SITE_URL` supports a future verified custom domain. Private shopping pages use one noindex directive, which resets when navigating to public pages.
- Improved keyboard focus indicators and keyboard access to quick view; quick views use a secondary heading instead of adding a second page heading.
- Increased mobile touch targets and form text size. Added safe wrapping for long product names, breadcrumbs and enquiry-price labels, with consistent card footers.
- Darkened gradient buttons, WhatsApp buttons and category pills for readable white text. Measured endpoint contrasts range from 4.89:1 to 6.83:1.
- Deduplicated saved IDs and rejected deleted/unknown IDs during cross-tab storage updates.
- Rejected inverted price limits without discarding the active search. Cart quantity caps now give an accurate message.
- Kept banner rotation at five seconds, suspended it during enlarged image previews, and verified timer cleanup on navigation. Rail counts update after native scrolling; rails wait during touch gestures or keyboard interaction and resume automatically afterwards. Reduced-motion preferences remain supported.

## Verification

- 27 passing automated tests covering catalogue, filtering, local navigation, cart quantities/persistence, comparison limits, favourites, quick view, checkout enquiry contents, sharing metadata, storage validation and carousel timing.
- 111 generated HTML files checked for valid local routes, image references, unique IDs, named controls, nested interactive elements, social assets and one main heading.
- 283 image files decoded successfully with Sharp. The official logo remains byte-identical to the recovered source.
- Browser visual review in Chrome on Windows at full desktop width and compact desktop width; responsive review at 320px and 390px. Checked homepage campaigns, product cards, shop filters, product details, empty/populated cart, order summary and enquiry form.
- Initial live checks confirmed principal routes, security headers and a true missing-page 404. `scripts/check-live.mjs` is provided for a full post-deployment crawl of generated pages, referenced assets, canonical URLs, sitemap and robots.
- JS/CSS output is approximately 48.4 KiB gzipped. This is an asset-size measurement, not a simulated Lighthouse score.

## Existing service boundaries

Catalogue prices and stock remain the dated source snapshot. Some original product photographs have limited native resolution; they have not been artificially upscaled or replaced with invented product details. Checkout prepares a WhatsApp enquiry; it does not collect payment or confirm an order. My Wethergate is a browser-local workspace, without authenticated accounts or server order history. The generated opening photograph is illustrative campaign imagery.

No DNS changes or modifications to the existing WordPress store were made. This review does not establish device-specific Safari/iOS behavior or a full accessibility certification.

## Complete mobile hero artwork — 11 December 2026
On screens up to 719px, campaign artwork now sits in a shared landscape image area above its caption. Every picture uses contain sizing, so the full composition is visible without stretching or side cropping. Captions and actions flow naturally beneath the image, with slide controls last. Desktop presentation and five-second automatic rotation are unchanged. Verified the complete first image and caption in Chrome's 390px responsive preview; build and generated-page checks pass.

Mobile hero correction: the user clarified that the image should fill the entire hero behind the text, matching desktop. Restored proportional cover sizing and centered overlaid captions for every mobile slide. The shared height adapts to the phone viewport (590–760px). This supersedes the previous separate picture-and-caption layout. Filling a portrait area with landscape artwork proportionally crops its sides rather than stretching it.

## Portrait mobile hero — full scene and full area
The first slide now uses a dedicated 941 × 1672px portrait image on screens up to 719px, selected through an HTML picture source. Built-in image_gen extended the original workshop vertically, preserving all four workers in the scene. The mobile hero uses that exact aspect ratio, allowing the full portrait to fill its area without distortion or cropped sides. Copy remains overlaid near the bottom. Desktop retains its original landscape photograph and the five-second carousel is unchanged. Prompt, source and derivative provenance are in research/mobile-hero-generation.md. Tests verify mobile source selection; the output check now validates every responsive srcset file. Native browser capture was unavailable during this pass; the generated portrait itself was inspected visually.

## Consistent portraits and higher captions for the complete rotation
All six slides now select a portrait mobile source, including protective gear, PPE icons, embroidery, workwear and masks. The five additional portrait assets were made with built-in image_gen edits from the original campaign artwork; source files and final prompts are documented in research/rotation-mobile-generation.md. Mobile captions now start 20–24px from the top on every slide, replacing the centered/bottom-aligned layouts that created excess top space. Portrait images fill the same area with complete compositions, consistent visibility and a readable overlay. Desktop campaign files and automatic five-second rotation are unchanged. Carousel tests verify a mobile source for every slide. A native 390px Chrome preview showed the higher captions and complete campaign compositions.
