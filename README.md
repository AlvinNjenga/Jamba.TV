# Jamba TV

The React website lives in `src/`. Sanity Studio lives in `studio/`, with its own dependencies and lockfile.

## Run locally

Use Node.js 22.21 or later. Copy `.env.example` to `.env.local`, then run `npm ci` and `npm run dev` from the repository root. The example contains the public Sanity project and dataset settings used by the website.

To run Sanity Studio, use `npm ci --prefix studio` and `npm run dev --prefix studio`.

## GitHub Pages

Pushes to `main` deploy the website to [jamba.digital](https://jamba.digital/). The workflow runs `npm run build` and `node scripts/pages-routes.mjs`, then deploys `dist/`. When adding a route, update the route generation script so direct links work on Pages.

To preview that build locally, run the same two commands, then `npm run preview`.

## YouTube live with Meshcast fallback

The Pages workflow checks Jamba TV's public YouTube channel at `:02` and `:32`, and on production deployments. It confirms that a broadcast is live and embeddable before publishing its video ID to `/live-status.json`. The `/live` page reads that file when opened and every five minutes for viewers who keep the page open. Meshcast takes over when no YouTube broadcast is live, the YouTube player ends or fails, or the last verified status expires. If Meshcast has no feed, viewers see the existing offline screen.

Set the GitHub Actions repository secret `YOUTUBE_API_KEY` to a Google Cloud API key restricted to YouTube Data API v3. YouTube serves its own video. Scheduled discovery uses 48 search calls per day, plus one per additional production deployment. GitHub can delay scheduled runs. The first on-air check should confirm playback with audio and the fallback after the broadcast ends.
