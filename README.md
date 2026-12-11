# Wethergate premium storefront

Local redesign using the official Wethergate logo, 82 genuine products, original photography and 11 verified categories. Maintained on `redesign/premium-storefront` and hosted at https://wethergate-website.shavsdesign.workers.dev/.

The homepage combines an illustrative workshop opening photograph, four original Wethergate campaigns and the original face-mask artwork in a six-slide, full-width carousel with five-second rotation, pause/play, manual controls and larger previews. Full-resolution sources are retained; product photographs are displayed without circular clipping or decorative picture frames.

## Run locally

Requires Node.js 22.12+ (verified with Node 24.19).

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The reviewed production preview is available with:

```sh
npm run build
npm run preview -- --port 5173
```

## Verify

```sh
npm test
npm run build
npm run check
```

`npm run assets` regenerates optimized images and product data from the preserved public snapshots in `research/`. These contain public catalogue data, not customer or order records. Font licences are in `public/fonts/`.

## Cloudflare hosting

See [Cloudflare setup](docs/CLOUDFLARE.md). The build uses the current Cloudflare domain for canonical links, social sharing and sitemap entries. Set `SITE_URL` during a build when moving to a verified custom domain.

After deployment, `node scripts/check-live.mjs https://wethergate-website.shavsdesign.workers.dev` checks all generated pages, referenced assets, security headers, canonical links and missing-page responses.

## Scope and integration status

This is a standalone, pre-rendered frontend for local design review, not a replacement commerce backend or an installable WordPress theme. The existing repository was empty. The live WordPress files, theme overrides, gateway configuration and authenticated integrations were unavailable.

Products are a **11 December 2026 snapshot**, not live stock. Shop, product, cart, enquiry checkout, My Wethergate and shopping-guide navigation stays within this frontend. The cart stores product IDs and quantities locally; checkout prepares a WhatsApp quote enquiry. My Wethergate is a browser-local workspace, without authenticated accounts or order history. Enquiries prepare a WhatsApp message for the customer to review and send. Favourites and comparisons persist only in the customer's browser; they do not sync to existing accounts.

**Do not upload `dist/` over the production website.** It would replace WordPress routes without migrating commerce data or backend services. The approved next integration path is to port the design into the verified existing WordPress theme or provide a reviewed routing/API bridge in staging. Preserve WordPress commerce routes, authentication, administrative tools, existing policies and data throughout that work.

See [the handover report](docs/HANDOVER.md) for the design system, preservation inventory, QA results, security boundaries, performance measurements and deployment procedure.
