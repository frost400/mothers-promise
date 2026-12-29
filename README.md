# A Mother's Promise

A warm, mobile-first website for **A Mother's Promise**, a community project in its early stages in Mahoning and Trumbull Counties, Ohio.

A Mother's Promise is a community project in its early stages. This site does not claim that gifts are tax-deductible, and it does not claim partners or programs that already exist.

## Pages

- Home and About, including the founder's Our story text.
- Design notes from the visual upgrade are in `docs/design-research.md`.
- The Welcome Home Project, labeled as planned, with requests opening later
- Resource Hub for people with disabilities, seniors, and families, plus a page for each category, pages for Mahoning County and Trumbull County, and a printable list
- Local Help pages for shelter, food, addiction, disability, family, senior, heating, rent, and crisis searches
- Search notes are in `docs/seo-keywords.md`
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

Sitemap, canonical, and Open Graph URLs use `siteUrl` in `data/site.json`. The public address is `https://amotherspromiseohio.org`.

GitHub Pages serves this project from the custom domain root. The Pages workflow rebuilds the site with `BASE_PATH` empty and `SITE_URL=https://amotherspromiseohio.org`, and the published artifact includes the `CNAME` file. A local preview is served from the site root, so `basePath` stays empty.

Keep `npm run check-links` for the monthly link check.

## Run locally

```bash
npm run build
npm start
```

Then open `http://127.0.0.1:4173`.
