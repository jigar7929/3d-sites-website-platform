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

The planned catalogue uses `/products/:categorySlug` and `/products/:categorySlug/:productSlug`. When those routes are implemented, give Shrink Film one indexable page to avoid duplicate content.

## Production security review

Two development dependency risks remain open. Angular CLI tooling pulls in `tar@7.5.24` with high-severity archive-processing findings. Packaging and registry metadata tooling pull in `minimatch@10.2.6` with moderate pattern-matching findings. Keep CI on the committed lockfile with strict `npm ci` and use trusted package and build inputs.

Before releasing to production, audit the exact release lockfile and record the disposition of any remaining findings.
