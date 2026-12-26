# Website platform foundation

One Angular workspace hosts the shared `website-kit` library, the `starter-website` reference app, and the independent `flexwrap-solution` client app. Each app is standalone, zoneless, and prerendered as static HTML. FlexWrap keeps client data and configuration separate from its replaceable corporate presentation.

FW-WS01 through FW-WS06 are implemented. This covers the Angular foundation, shared contracts, FlexWrap application and client content, corporate presentation, product catalogue, and inquiry flow. The inquiry implementation is accepted for development continuation.

Use Node.js 22.20.0 and npm 11.13.0. Install dependencies with `npm install`, then run:

```sh
npm run build
npm run lint
npm test
npm run test:server
npm run verify:static
```

Both apps consume the public API from `dist/website-kit`. Run `npm run build` before serving the starter with `npm start`. Use `npm run start:flexwrap` for FlexWrap, or `npm run build:flexwrap` and `npm run test:flexwrap` to run its checks independently. The FlexWrap scripts build the library first. Static output is in each app's `dist/<app>/browser` directory.

The FlexWrap corporate presentation and catalogue use `/products/:categorySlug` and `/products/:categorySlug/:productSlug`. Shrink Film has one indexable category page, and its detail URL redirects there. The quote page uses the optional `website-kit` inquiry form and also offers direct phone, email, and WhatsApp contact.

Clients can opt into the `website-kit` corporate header and footer or supply their own layout. FlexWrap projects its inquiry section and film transition into the shared footer. At deployment, configure the host to serve `dist/flexwrap-solution/browser/404/index.html` for unknown URLs with an HTTP 404 status.

## FlexWrap product imagery

The 26 inner-page banners use labeled AI-generated illustrations for the catalogue and corporate pages. When FlexWrap supplies approved photographs, replace the relevant WebP files under `projects/flexwrap-solution/public/images/hero/` and update each image's `illustrative` flag in `inner-page-images.ts`. Keep the subject on the right and verify the heading and breadcrumb remain readable at each breakpoint.

The menu, product cards, related products, Industries links and mobile catalogue banners use 640 × 416 crops under `projects/flexwrap-solution/public/images/catalogue/`. Replace the relevant entries in `catalogue-images.ts` when approved client photographs are available. Each entry holds its URL, intrinsic dimensions and optional illustration credit. The shared header accepts imagery by navigation href, and its cards also support text-only navigation.

The [Manufacturing & Infrastructure and Quality Assurance drafts](docs/flexwrap-capability-content-draft.md) are for client confirmation before publication.

## FlexWrap search visibility

FW-WS07-T002 adds route-based titles, descriptions, canonical links, social metadata, and JSON-LD. `npm run build` and `npm run build:flexwrap` create `sitemap.xml` and `robots.txt` in the FlexWrap browser output from the Angular prerender manifest. The sitemap contains the 27 canonical business URLs. Product photographs remain pending in T001. Social previews use a PNG rendering of the original company logo.

The confirmed production origin is `https://www.flexwrapsolution.com`, configured for the FlexWrap client in `site-config.ts` from `company.productionOrigin`. Canonical page URLs use trailing slashes and omit query parameters and fragments. In T003, verify domain ownership, DNS, and TLS. Configure permanent redirects from HTTP and non-www variants to HTTPS on `www.flexwrapsolution.com`, preserving the path and query parameters. Verify that canonical paths serve the page directly and that the duplicate Shrink Film route redirects to its category.

The default builds keep business pages non-indexable while `robots.txt` permits crawlers to read page directives. Use `npm run build:flexwrap:public` for the approved production deployment and verify it with `FLEXWRAP_EXPECT_INDEXING=1` set for `npm run verify:static`. For Cloudflare Pages builds, set `FLEXWRAP_PUBLIC_INDEXING=1` only in the Production environment and use the following build command.

```sh
if [ "$FLEXWRAP_PUBLIC_INDEXING" = "1" ]; then npm run build:flexwrap:public; else npm run build:flexwrap; fi
```

The Pages `_headers` file blocks indexing on the non-www domain and `pages.dev` aliases, including aliases of the production deployment. Keep custom preview hosts protected with access controls or an `X-Robots-Tag: noindex` response header. The 404 stays non-indexable. Verify live redirects, canonicals, robots directives, and the sitemap before submitting it.

## Inquiry delivery

The FlexWrap quote page posts to `/api/inquiries` on the same origin. The Worker entry point and Wrangler configuration are under `server/flexwrap-solution`. The shared handler uses the same field rules and ISO country data as the form. Tests replace external providers with controlled fakes.

The form starts with India selected and keeps online submission disabled while the public site key is empty. The Worker rejects submissions when required bindings are missing.

The form requires a fresh Turnstile token after each submission attempt. A retry of an unchanged form in the same session uses the same request ID. The Worker passes that ID to Resend as an idempotency key and retries a transport or provider failure once with the original email and key. Resend's deduplication window is 24 hours.

### Outstanding production release requirements

- Configure Turnstile for the production hostname. Set `TURNSTILE_HOSTNAME` and the `TURNSTILE_SECRET_KEY` secret in Cloudflare. Add the public `turnstileSiteKey` to `projects/flexwrap-solution/src/app/config/inquiry-config.ts` before building.
- Configure Resend with a verified sender, the `RESEND_API_KEY` secret, and the `INQUIRY_FROM` and `INQUIRY_TO` bindings.
- Configure and verify production rate limiting for `POST /api/inquiries`.
- Deploy the site and Worker, and verify that the same-origin `/api/inquiries` route reaches the Worker.
- Submit a live inquiry to verify that the email arrives in the configured inbox and that replies go to the customer.

## Production security review

Two development dependency risks remain open. Angular CLI tooling pulls in `tar@7.5.24` with high-severity archive-processing findings. Packaging and registry metadata tooling pull in `minimatch@10.2.6` with moderate pattern-matching findings. Keep CI on the committed lockfile with strict `npm ci` and use trusted package and build inputs.

Before releasing to production, audit the exact release lockfile and record the disposition of any remaining findings.
