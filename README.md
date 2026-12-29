# A Mother's Promise

A warm, mobile-first website for **A Mother's Promise**, a community project in planning in Mahoning and Trumbull Counties, Ohio.

The project is an Ohio trade name filed on December 29, 2026, with approval pending. It is not a registered nonprofit and not a 501(c)(3). This site does not claim tax-deductible donations, nonprofit status, partners, or programs that already exist.

## Pages

- Home and About. The founder story stays hidden until the founder provides the text.
- The Welcome Home Project, labeled as planned, with requests opening later
- Resource Hub for people with disabilities, seniors, and families, plus a page for each category, pages for Mahoning County and Trumbull County, and a printable list
- Plain-language guides and a questions page
- Get involved, with contact details marked as coming soon
- Accessibility statement, privacy note, and a page-not-found page

`npm run build` rewrites these pages from `scripts/render-site.mjs` and `data/resources.json`.

## Resource list

Resources live in `data/resources.json` so they are easy to update. The Resource Hub shows a Last checked date from that file.

Re-check every listed URL each month:

```bash
npm run check-links
```

A link passes only when the final response is HTTP 200. The checker tries a plain request first, then retries with a browser user agent before it fails a link.

## Site address

Sitemap, canonical, and Open Graph URLs use `siteUrl` in `data/site.json`. The public address is `https://frost400.github.io/mothers-promise`.

GitHub Pages serves this project under `/mothers-promise/`. The Pages workflow rebuilds the site with `BASE_PATH=/mothers-promise` so styles, scripts, and page links stay under that path. A local preview is served from the site root, so `basePath` stays empty unless `BASE_PATH` is set for one build.

Keep `npm run check-links` for the monthly link check.

## Run locally

```bash
npm run build
npm start
```

Then open `http://127.0.0.1:4173`.
