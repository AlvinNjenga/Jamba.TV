# Jamba TV

The React website lives in `src/`. Sanity Studio lives in `studio/`, with its own dependencies and lockfile.

## Run locally

Use Node.js 22.21 or later. Copy `.env.example` to `.env.local`, then run `npm ci` and `npm run dev` from the repository root. The example contains the public Sanity project and dataset settings used by the website.

To run Sanity Studio, use `npm ci --prefix studio` and `npm run dev --prefix studio`.

## GitHub Pages

Pushes to `main` deploy the website to [jamba.digital](https://jamba.digital/). The workflow runs `npm run build` and `node scripts/pages-routes.mjs`, then deploys `dist/`. When adding a route, update the route generation script so direct links work on Pages.

To preview that build locally, run the same two commands, then `npm run preview`.

## YouTube Live

The `/live` page embeds the current broadcast from Jamba TV's YouTube channel. When YouTube reports an unavailable or ended stream, the page shows the station's unavailable screen and a retry button. The website uses YouTube's channel-level embed directly, so the Pages workflow has no live discovery job.
