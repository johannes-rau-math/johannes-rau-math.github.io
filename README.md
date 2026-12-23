# Tropical geometry website prototype

This is a **static visual prototype** of a future Astro website, not yet an Astro project. It demonstrates separate pages, responsive design and three languages.

## Preview locally
Run `python -m http.server 8000` from this directory, then visit `http://localhost:8000/`. Do not open HTML via file:// because links are root-relative.

## Edit content
Editable sample snippets live under `content/en`, `content/de`, and `content/es`; shared publication data lives in `content/publications.json`. The pre-rendered HTML is currently a snapshot and **does not automatically rebuild** when snippets change. In the next phase, Astro components and a build process will read these files and regenerate pages.

## Deployment
This static prototype can be uploaded as a static site to Cloudflare Pages (no build command; output root). For the production Astro version use `npm run build` and `dist`.

## Missing assets
Existing PDF downloads and patchworking app have not been copied into this prototype; their links are placeholders until the assets are migrated. The abstract geometry motif is CSS-only and should be replaced or complemented by existing mathematical illustrations after design review.
