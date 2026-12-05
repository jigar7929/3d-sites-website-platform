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
