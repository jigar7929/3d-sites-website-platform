# Website platform foundation

An Angular workspace containing the `website-kit` library and a minimal `starter-website` application. The application is standalone, zoneless, and prerendered as static HTML.

Use Node.js 22.20.0 and npm 11.13.0. Install dependencies with `npm install`, then run:

```sh
npm run build
npm run lint
npm test
npm run verify:static
```

Build the library before running or testing the application: the application resolves its public API from `dist/website-kit`. `npm start` serves the application after the library has been built. Static output is in `dist/starter-website/browser`.

## Production security review

Two development dependency risks remain open. Angular CLI tooling pulls in `tar@7.5.24` with high-severity archive-processing findings. Packaging and registry metadata tooling pull in `minimatch@10.2.6` with moderate pattern-matching findings. Keep CI on the committed lockfile with strict `npm ci` and use trusted package and build inputs.

Before releasing to production, audit the exact release lockfile and record the disposition of any remaining findings.
