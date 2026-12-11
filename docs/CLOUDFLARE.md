# Cloudflare hosting

Deploy this repository as a Cloudflare Worker with Static Assets.

- Repository: `williamshavanho/wethergate-website`
- Production branch: `redesign/premium-storefront`
- Worker name: `wethergate-website` (must match `wrangler.jsonc`)
- Root directory: repository root
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Node version: `24.19.0` (also set in `.node-version`)

Wrangler serves the generated `dist` directory, including the pre-rendered product pages, security headers and custom 404. No runtime credentials or environment variables are needed for this static storefront. Keep development dependencies enabled during installation because Vite, Happy DOM and Wrangler build and deploy the site.

To validate locally:

```sh
npm ci
npm test
npm run build
npm run check
npx wrangler deploy --dry-run
```

After connecting the branch, use Cloudflare's build logs to verify the build and deploy commands succeed, then open the provided `workers.dev` URL. Test the homepage, `/shop/`, a product, `/cart-2/` and an unknown path. The unknown path should return HTTP 404.

This setup does not change Wethergate's existing domain or WordPress site. Checkout prepares a WhatsApp enquiry; payments and authenticated accounts are not connected. The catalogue is a dated snapshot, not live inventory.
