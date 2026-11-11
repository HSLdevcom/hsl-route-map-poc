# Linjakartta (route map app)

This app is a pretty simple map application, that shows the routes of selected date in HSL area. The map is the vector map of HSL and implemented on Mapbox GL.

## Installation and development

Requirements

- Node 24 (see `engines` in package.json)
- npm

Create your own apikey for Digitransit (<https://portal-dev-api.digitransit.fi>)
Copy .env.local to .env and place your apikey to `DIGITRANSIT_APIKEY` variable.

Install:

```sh
npm install
```

Start a development server:

```sh
npm start
```

or in auto-reload mode:

```sh
npm run watch
```

Lint and test (what CI runs):

```sh
npm run check-and-build
```

## Docker and releases

The production image bakes `.env.${BUILD_ENV}` (default `production`) in as `.env`.
Variables set in the container environment override it.

CI (`.github/workflows/ci-cd.yml`, shared HSL workflow) publishes `hsldevcom/hsl-route-map-poc:edge`
from `main` and `X.Y.Z` tags from `v*` git tags. To release, run `npm version <x.y.z>` and
`git push --follow-tags`.
