# AANLABS — open science, infinite possibility

A complete multi-page website built with **HTML, CSS, and vanilla browser JavaScript**. No Node.js, npm, node_modules, JavaScript frameworks, build step, backend, or database is required.

## Open the website

Double-click `index.html` in a modern browser. Navigation, scientific visualizations, local site search, resource filters, and the email-draft form work directly from local files.

For an optional local web preview, run this from the website folder:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Then visit http://localhost:8000. This serves the existing files; it does not build or run the application. Python is not needed when opening the HTML directly or publishing to static hosting.

## Publish

Upload the HTML pages, `assets/`, `images/`, `robots.txt`, and `sitemap.xml` to any static host. Use no build command. All internal links and application assets are relative, so the pages also work in a hosting subdirectory.

Keep `.local-backup/` outside the public deployment. It preserves the previous local database and an older portfolio file; the new site does not use or read them. Previous generated output and Node tooling were backed up outside the project in `/tmp/aanlabs-before-static` during conversion.

## Edit

- Each `.html` file is a complete, independently editable page. Headers, navigation, content, and footers are present in the document.
- `assets/site.css`: visual system, layouts, breakpoints, and reduced-motion rules.
- `assets/site.js`: navigation, search, resource filtering, email preparation, and native canvas artwork.
- `assets/site-data.js`: the local search index; update its entries when changing page content.
- `assets/site-fonts.css`: locally hosted Inter and Manrope fonts.
- `assets/` and `images/`: illustrations, vectors, GIF, photography, team portraits, and font licenses.

There is no generated `public` directory or build command. Changes to HTML, CSS, and JavaScript are immediately usable.

## Pages

Home; About; Research; People; three individual profiles; Resources; Insights; three editorial perspectives; Collaborate; Privacy; Visual credits; and a 404 page. The original profile URLs are retained. `contact.html` and `programs.html` continue to the current pages through static redirects.

## Collaboration form

The form validates the visitor’s details and prepares an email addressed to `EAnguko@kemri.go.ke`, the contact supplied with the original site. Visitors can open that draft in their email app, copy it, or download it as a text file. **Nothing is sent automatically, submitted to a backend, or stored in browser storage.** The visitor reviews and sends the email themselves.

To change the contact address, update the email links in the HTML pages and the draft destination in `assets/site.js`.

## Visuals

The scientific experience uses a native Canvas API renderer, with original DNA, AI-network, and connected-globe scenes. It pauses offscreen and when the browser tab is hidden. Visitors can pause it manually; reduced-motion preferences are respected. A self-contained SVG provides a fallback.

Storyset by Freepik illustrations, SVG Repo vectors, an original molecule GIF, and Unsplash photography are stored locally. The site links to BioRender as a scientific visualization resource; no proprietary BioRender figures are republished. Licensed figures can be added with their required citations. See `ASSET-CREDITS.md` and `credits.html`.

## Checks

`python3 -m unittest discover -s tests` checks local HTML links, anchors, assets, and the absence of runtime or build dependencies using only the Python standard library. Browser verification additionally covers local-file use, static hosting, mobile layouts, keyboard controls, scientific scenes, resource filters, email preparation, and reduced motion.

Canonical URLs and the sitemap currently use `https://aanlabs.org`. Update those if deploying on a different domain. Configure the host’s 404 document as `404.html`.
