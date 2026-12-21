# AANLABS

A responsive, multi-page institutional website for open science, bioinformatics, AI, and public health. Built with semantic HTML, locally hosted assets, CSS, vanilla JavaScript, Express, and SQLite.

## Run locally

Requires Node.js 20 or newer.

```sh
npm install
npm start
```

Open http://localhost:3000. `npm start` rebuilds the website before starting the server. Set `PORT` to use another port.

```sh
npm run build  # Generate the website in public/
npm run dev    # Build and run with server watching
npm test       # Validate pages, assets, form persistence, errors, and database migration
```

## Editing

- `scripts/data.js`: research pillars, people, resource links, and editorial articles.
- `scripts/build.js`: shared navigation, footer, metadata, scientific vectors, and page templates.
- `public/style.css`: responsive visual system and reduced-motion support.
- `public/script.js`: navigation, site search, library filters, and collaboration form.
- `server.js`: static site serving and validated collaboration API.

Run `npm run build` after editing content or templates. CSS and browser JavaScript edits are served directly. The build also updates the root-level HTML, assets, CSS, and JavaScript for compatibility with existing static hosting. Treat those root copies as generated files; edit the sources listed above. Set `SITE_URL` before building if the production domain differs from `https://aanlabs.org`; this controls canonical URLs and the sitemap.

## Pages

Home, About, Our work, Resources, Our people, three individual profiles, Insights, three editorial perspectives, Collaborate, Privacy, Visual credits, and a real 404 page. Original profile URLs remain supported. Search uses a locally generated index; resource search and category filters work without third-party services.

## Collaboration requests

The form saves valid requests to `submissions.db` on the server. It does not send email. The database is outside the publicly served directory. Set `SUBMISSIONS_DB` to use a different path. Existing submission tables migrate automatically while retaining their records. Back up the database before production updates and use a persistent volume for hosted deployment.

An authorized operator can review saved requests locally using:

```sh
sqlite3 submissions.db 'SELECT id, name, email, type, organization, timestamp FROM submissions ORDER BY id DESC;'
```

The form validates input, requires privacy consent, applies a per-address rate limit, and handles database and network errors. Rate limiting is process-local; multi-instance hosting should use a shared limit store. The server does not trust forwarded IP headers by default; configure an exact trusted reverse proxy if required by your host.

## Assets and publication

Illustrations are from Storyset by Freepik; photography is from Unsplash; the DNA vector is from SVG Repo. The original site supplied team photos and organization logos. Sources and attribution are provided in `/credits.html` and `ASSET-CREDITS.md`. Fonts are hosted locally. Scientific hero artwork and diagrams were created for this site.

BioRender is linked in the visualization resource library. No proprietary BioRender figures have been copied. Licensed exported figures can replace the original diagrams when supplied with the required publication citation.

The site retains the original organizational identity, research themes, team, and collaboration network. Review institutional relationships and editorial content before public release. A production host should use HTTPS, a persistent database volume, and appropriate operator access to submitted requests.

## Verification

The rebuild was checked in Chrome at 1440px, 768px, 390px, and 320px across 15 content pages (60 layouts), including local images, fonts, and horizontal overflow. Browser interaction checks cover mobile navigation, global search and keyboard dismissal, resource filters and empty states, form persistence and offline recovery, FAQs, and reduced-motion preferences. The automated axe-core WCAG A/AA scan reported no violations on the 15 content pages; automated checks do not establish full accessibility conformance.

`tests/browser_check.py` contains these optional browser checks and requires Python Playwright and Google Chrome. Run against a server configured with a temporary `SUBMISSIONS_DB`, since the form checks intentionally save a test request. The script writes screenshots and its report to `/tmp/aanlabs-review`. If `/tmp/aanlabs-axe.min.js` is present, it also performs the accessibility scan.
