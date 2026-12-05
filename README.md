# Website platform foundation

One Angular workspace hosts the shared `website-kit` library, the `starter-website` reference app, and the independent `flexwrap-solution` client app. Each app is standalone, zoneless, and prerendered as static HTML. FlexWrap keeps client data and configuration separate from its replaceable corporate presentation.

FW-WS01 (foundation) and FW-WS02 (shared contracts) are accepted. FW-WS03 prepares the FlexWrap application, client content and initial landing page.

Use Node.js 22.20.0 and npm 11.13.0. Install dependencies with `npm install`, then run:

```sh
npm run build
npm run lint
npm test
npm run verify:static
```

Both apps consume the public API from `dist/website-kit`. Run `npm run build` before serving the starter with `npm start`. Use `npm run start:flexwrap` for FlexWrap, or `npm run build:flexwrap` and `npm run test:flexwrap` to run its checks independently. The FlexWrap scripts build the library first. Static output is in each app's `dist/<app>/browser` directory.

The FlexWrap corporate presentation and catalogue use `/products/:categorySlug` and `/products/:categorySlug/:productSlug`. Shrink Film has one indexable category page, and its detail URL redirects there. The quote page uses email and WhatsApp. Configure the supplied logo as `brand.logo` when its web asset is ready.

Clients can opt into the `website-kit` corporate header and footer or supply their own layout. FlexWrap projects its inquiry section and film transition into the shared footer. At deployment, configure the host to serve `dist/flexwrap-solution/browser/404/index.html` for unknown URLs with an HTTP 404 status.

## Production security review

Two development dependency risks remain open. Angular CLI tooling pulls in `tar@7.5.24` with high-severity archive-processing findings. Packaging and registry metadata tooling pull in `minimatch@10.2.6` with moderate pattern-matching findings. Keep CI on the committed lockfile with strict `npm ci` and use trusted package and build inputs.

Before releasing to production, audit the exact release lockfile and record the disposition of any remaining findings.
