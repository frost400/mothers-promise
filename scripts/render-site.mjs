#!/usr/bin/env node
/**
 * Write the static pages for A Mother's Promise from data/resources.json.
 * Pages use root-relative links so nested URLs keep working.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeHelpPages } from "./help-pages.mjs";

const tagline = "Helping families make room for someone they love.";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(await readFile(join(root, "data/resources.json"), "utf8"));
const site = JSON.parse(await readFile(join(root, "data/site.json"), "utf8"));
const checked = data.lastCheckedLabel;
const siteUrl = String(process.env.SITE_URL || site.siteUrl || "").replace(/\/$/, "");
const basePath = String(
  Object.prototype.hasOwnProperty.call(process.env, "BASE_PATH")
    ? process.env.BASE_PATH
    : site.basePath || ""
).replace(/\/$/, "");

const pages = [];

function absUrl(path) {
  if (!path) return siteUrl ? `${siteUrl}/` : "/";
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (!siteUrl) return `${basePath}${normalized}`;
  return normalized === "/" ? `${siteUrl}/` : `${siteUrl}${normalized}`;
}

function withBasePath(html) {
  if (!basePath) return html;
  return html
    .replace(/\b(href|src|srcset)="\/(?!\/)/g, `$1="${basePath}/`)
    .replace(/url=\/(?!\/)/g, `url=${basePath}/`);
}

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function countyLabel(counties) {
  if (counties.includes("United States")) return "United States";
  if (counties.includes("Ohio") && counties.length === 1) return "Ohio";
  if (counties.includes("Mahoning") && counties.includes("Trumbull")) {
    return "Mahoning and Trumbull";
  }
  return counties.join(", ");
}

function servesCounty(counties, county) {
  if (counties.includes(county)) return true;
  if (counties.includes("Ohio") || counties.includes("United States")) return true;
  return false;
}

function card(item) {
  const phone = item.phone
    ? `<a class="phone-link" href="tel:${esc(item.phoneTel || item.phone)}">Call ${esc(item.phone)}</a>`
    : "";
  return `<li class="resource">
      <h3>${esc(item.name)}</h3>
      <p>${esc(item.description)}</p>
      <p><span class="county-pill">${esc(countyLabel(item.counties))}</span></p>
      <div class="resource-actions">
        ${phone}
        <a class="visit-button" href="${esc(item.url)}">Visit Website</a>
      </div>
      <p class="url-text">${esc(item.url)}</p>
    </li>`;
}

const icons = {
  housing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.5 12 5l8 6.5V20H4v-8.5Z"/><path d="M10 20v-6h4v6"/></svg>',
  utilities: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3"/><path d="M8 7.5c0 3 4 3.5 4 7a4 4 0 1 1-8 0c0-2.4 1.6-3.6 2.4-5.2"/><path d="M16 8.5c1.4 1.6 2.5 3 2.5 5.2A4.5 4.5 0 0 1 14 18"/></svg>',
  benefits: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 10h8M8 14h5"/></svg>',
  food: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11h14l-1.2 8H6.2L5 11Z"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  transportation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="16" height="10" rx="2"/><path d="M7 16v2M17 16v2M4 12h16"/></svg>',
  disability: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M8 21v-6l-2-4h8l3 4"/><path d="M10 15h5l2 6"/></svg>',
  caregiver: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.2-7-9.2C5 8 7 6.2 9.2 6.2c1.4 0 2.4.7 2.8 1.8.4-1.1 1.4-1.8 2.8-1.8C17 6.2 19 8 19 10.8 19 15.8 12 20 12 20Z"/></svg>',
  legal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M7 8h10"/><path d="M7 8 4.5 13h5L7 8Zm10 0-2.5 5h5L17 8Z"/></svg>',
  scams: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v6c0 4.2 2.8 7.2 7 8.5 4.2-1.3 7-4.3 7-8.5V6l-7-3Z"/><path d="M12 9v4M12 16h.01"/></svg>',
  "mental-health": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.2-7-9.2C5 8 7 6.2 9.2 6.2c1.4 0 2.4.7 2.8 1.8.4-1.1 1.4-1.8 2.8-1.8C17 6.2 19 8 19 10.8 19 15.8 12 20 12 20Z"/><path d="M9.5 11.5h5"/></svg>',
  "property-tax": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V20H4v-9.5Z"/><path d="M9 20v-5h6v5"/></svg>',
  veterans: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 14.2 8.2 20 9l-4.2 3.8L17 19l-5-2.8L7 19l1.2-6.2L4 9l5.8-.8L12 3Z"/></svg>',
  libraries: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h6v14H5zM13 5h6v14h-6z"/><path d="M8 8h0M16 8h0"/></svg>',
  health: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/><rect x="4" y="4" width="16" height="16" rx="3"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 4.5h3l1.2 3.2-1.8 1.2a12 12 0 0 0 6.2 6.2l1.2-1.8 3.2 1.2v3A2 2 0 0 1 17.5 19 13.5 13.5 0 0 1 5 6.5a2 2 0 0 1 1.5-2Z"/></svg>',
  safety: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v6c0 4.2 2.8 7.2 7 8.5 4.2-1.3 7-4.3 7-8.5V6l-7-3Z"/></svg>',
  shelter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 5l8 7"/><path d="M6 11v9h12v-9"/><path d="M10 20v-5h4v5"/></svg>',
  addiction: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16"/><path d="M8 8h8"/><circle cx="12" cy="12" r="8"/></svg>',
  families: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="2.2"/><circle cx="16" cy="8" r="2.2"/><path d="M4.5 19v-2.2A3.3 3.3 0 0 1 7.8 13.5h.4A3.3 3.3 0 0 1 11.5 16.8V19"/><path d="M12.5 19v-2.2A3.3 3.3 0 0 1 15.8 13.5h.4A3.3 3.3 0 0 1 19.5 16.8V19"/></svg>',
  crisis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 3.5 19h17L12 4Z"/><path d="M12 10v4M12 16.5h.01"/></svg>',
};

function hubListings() {
  return data.categories
    .map((cat) => categoryBlock(cat, data.resources.filter((item) => item.category === cat.id)))
    .join("\n");
}

function categoryBlock(cat, items) {
  if (!items.length) return "";
  return `<section class="category-card tone-${esc(cat.id)}" aria-labelledby="cat-${esc(cat.id)}">
        <div class="category-head">
          <span class="category-icon" aria-hidden="true">${icons[cat.id] || ""}</span>
          <div>
            <h2 id="cat-${esc(cat.id)}"><a href="${esc(cat.path)}">${esc(cat.name)}</a></h2>
            <p>${esc(cat.summary)}</p>
          </div>
        </div>
        <div class="category-body">
          <ul class="resource-list">${items.map(card).join("")}</ul>
        </div>
      </section>`;
}

function head({ title, description, path, jsonLd }) {
  const graph = [
    {
      "@type": "Organization",
      name: "A Mother's Promise",
      url: absUrl("/"),
      logo: absUrl("/img/logo.svg"),
      image: absUrl("/og.jpg"),
      description:
        "A community project in its early stages in Mahoning and Trumbull Counties, Ohio. It plans to help people with disabilities, seniors, and families. The site offers a free local resource hub.",
      areaServed: [
        { "@type": "AdministrativeArea", name: "Mahoning County, OH" },
        { "@type": "AdministrativeArea", name: "Trumbull County, OH" },
      ],
    },
    {
      "@type": "WebSite",
      name: "A Mother's Promise",
      url: absUrl("/"),
      description: tagline,
      publisher: { "@type": "Organization", name: "A Mother's Promise" },
    },
  ];
  if (jsonLd) graph.push(...(Array.isArray(jsonLd) ? jsonLd : [jsonLd]));
  const ld = `\n  <script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  })}</script>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script>document.documentElement.classList.add("js")</script>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(absUrl(path))}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${esc(absUrl(path))}">
  <meta property="og:image" content="${esc(absUrl("/og.jpg"))}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="A Mother's Promise, Mahoning and Trumbull Counties, Ohio">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="preload" href="/fonts/cormorant-garamond-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/source-sans-3-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/styles.css">${ld}
</head>`;
}

function header(current) {
  const item = (href, label, key) =>
    `<li><a href="${href}"${current === key ? ' aria-current="page"' : ""}>${label}</a></li>`;
  return `<body>
  <a class="skip-link" href="#main">Skip to main content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/">
        <img src="/img/logo.svg" alt="" width="52" height="52">
        <span>
          <span class="brand-name">A Mother's Promise</span>
          <span class="brand-tag">${tagline}</span>
        </span>
      </a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav">Menu</button>
      <nav class="primary-nav" id="primary-nav" aria-label="Main">
        <ul class="nav-list">
          ${item("/", "Home", "home")}
          ${item("/help/", "Local Help", "help")}
          ${item("/resources/", "Resource Hub", "resources")}
          ${item("/get-involved/", "Get Involved", "involved")}
        </ul>
      </nav>
    </div>
  </header>
  <div class="emergency-notice" role="note">
    <div class="wrap">
      <p>In an emergency call <a href="tel:911">911</a>. For a mental health crisis call or text <a href="tel:988">988</a>.</p>
    </div>
  </div>`;
}

function footer() {
  return `  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <div class="footer-brand">
          <img src="/img/logo.svg" alt="" width="48" height="48">
          <div>
            <strong>A Mother's Promise</strong>
            <span>${tagline}</span>
          </div>
        </div>
        <p>A Mother's Promise is a community project in its early stages.</p>
        <p>Resource links last checked: ${esc(checked)}. The Resource Hub is an informational directory, not an endorsement. Please confirm details with each provider.</p>
        <p class="spanish-note" lang="es">Esta página está en inglés. Si necesita ayuda para encontrar servicios, llame al 211.</p>
      </div>
      <nav aria-label="Footer">
        <ul class="footer-nav">
          <li><a href="/">Home</a></li>
          <li><a href="/welcome-home-project/">The Welcome Home Project</a></li>
          <li><a href="/help/">Local Help</a></li>
          <li><a href="/resources/">Resource Hub</a></li>
          <li><a href="/resources/print/">Printable Resource List</a></li>
          <li><a href="/resources/mahoning-county/">Mahoning County Help</a></li>
          <li><a href="/resources/trumbull-county/">Trumbull County Help</a></li>
          <li><a href="/guides/">Guides</a></li>
          <li><a href="/faq/">Questions</a></li>
          <li><a href="/get-involved/">Get Involved</a></li>
          <li><a href="/accessibility/">Accessibility</a></li>
          <li><a href="/privacy/">Privacy</a></li>
        </ul>
      </nav>
    </div>
  </footer>
`;
}

async function writePage(file, html, loc) {
  const path = join(root, file);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, withBasePath(html));
  if (loc) pages.push(loc);
}

function shell({ title, description, path, current, main, jsonLd, script }) {
  return `${head({ title, description, path, jsonLd })}
${header(current)}
  <main id="main">
${main}
  </main>
${footer()}  <script src="/js/site.js" defer></script>
${script ? `  <script src="${script}" defer></script>\n` : ""}</body>
</html>
`;
}

await writePage(
  "index.html",
  shell({
    title: "A Mother's Promise | Disability, Senior, and Family Help in Mahoning and Trumbull County, OH",
    description:
      "A Mother's Promise plans to help people with disabilities, seniors, and families in Mahoning and Trumbull Counties, Ohio. The Welcome Home Project is in planning, and the site offers a free local resource hub.",
    path: "/",
    current: "home",
    main: `    <section class="hero" aria-labelledby="home-title">
      <div class="wrap hero-panel">
        <div>
          <p class="eyebrow">Mahoning and Trumbull Counties, Ohio</p>
          <h1 id="home-title">A Mother's Promise</h1>
          <p class="tagline">${tagline}</p>
          <p class="lede">This project is for people with disabilities, seniors, and families in Mahoning and Trumbull Counties, Ohio.</p>
          <div class="actions">
            <a class="button button-primary" href="#help-fast">Find Help Fast</a>
            <a class="button button-secondary" href="/help/">Find Local Help</a>
            <a class="button button-secondary" href="/welcome-home-project/">The Welcome Home Project</a>
          </div>
          <ul class="trust-row">
            <li>Free Local Directory</li>
            <li>Links Last Checked ${esc(checked)}</li>
            <li>Early-Stage Community Project</li>
          </ul>
        </div>
        <figure class="hero-art">
          <picture>
            <source srcset="/img/hero-home.avif" type="image/avif">
            <source srcset="/img/hero-home.webp" type="image/webp">
            <img src="/img/hero-home.jpg" alt="Watercolor painting of a welcoming home with a lit window, a porch, and soft green hills" width="1200" height="900" decoding="async">
          </picture>
        </figure>
      </div>
    </section>

    <section class="section wrap" id="help-fast" aria-labelledby="help-fast-title">
      <h2 id="help-fast-title">Find Help Fast</h2>
      <p>These buttons open local help pages. They are a directory, not a promise that a program can take you today.</p>
      <div class="help-fast">
        <a class="button button-primary" href="/help/emergency-shelter/">Shelter Tonight</a>
        <a class="button button-primary" href="/help/addiction-help/">Addiction Help</a>
        <a class="button button-primary" href="/help/food-help/">Food</a>
        <a class="button button-primary" href="/help/disability-services/">Disability Services</a>
        <a class="button button-primary" href="/help/single-parent-help/">Single Parents</a>
        <a class="button button-primary" href="/help/senior-help/">Seniors</a>
      </div>
    </section>

    <section class="section wrap" aria-labelledby="about-title">
      <h2 id="about-title">About A Mother's Promise</h2>
      <div class="card">
        <p>A Mother's Promise is a community project in Mahoning and Trumbull Counties, Ohio.</p>
        <p>The founder is Caylee Frost.</p>
        <p>Resource links on this site were last checked on ${esc(checked)}.</p>
      </div>
      <div class="story">
        <div class="story-layout">
          <figure class="story-visual">
            <picture>
              <source srcset="/img/story-porch.avif" type="image/avif">
              <source srcset="/img/story-porch.webp" type="image/webp">
              <img src="/img/story-porch.jpg" alt="Watercolor painting of a welcoming front porch" width="800" height="1067" loading="lazy" decoding="async">
            </picture>
          </figure>
          <div class="story-copy">
            <h3 id="story-title">Our Story</h3>
            <p class="story-pull">Nobody should have to suffer to take care of their family.</p>
            <figure class="story-card">
              <blockquote>
                <p>For most of my childhood, my mom raised us on her own. I watched her run paper routes and work multiple jobs while putting herself through college, all the way to a master's degree. She did all of that while raising us, including my little brother Jeff, who has Down syndrome.</p>
                <p>Later in life, my mom battled dementia. My brother stepped in to care for her, and we watched this smart, hardworking woman with such a sharp mind slowly slip away, until we lost her and she went home to heaven.</p>
                <p>Losing her made me stop and realize how blessed we are to have each other. Jeff has all of us. My brother is his primary caregiver, and he will be for the rest of his life. But I kept asking myself: what if there wasn't an "us" for Jeff? Where would that remarkable soul end up?</p>
                <p>So many families are trying to make room for someone they love, often while stretched thin, grieving or doing it alone the way my mom did. Nobody should have to suffer to take care of their family. A Mother's Promise is named in my mom's honor, and it's here to help make that a little easier.</p>
              </blockquote>
              <figcaption>— Caylee Frost, founder</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>

    <section class="section wrap" aria-labelledby="mission-title">
      <h2 id="mission-title">Our Mission</h2>
      <div class="card feature-card">
        <p>The first program of A Mother's Promise is planned to be <strong>The Welcome Home Project</strong>. It plans to help people with any disability who are moving into a family member's home.</p>
        <p>A Mother's Promise may also help single parents, families, and others who have been displaced, such as after an eviction, a fire, or another crisis, set up a bedroom or home.</p>
        <p>The work is planned to start with a one-bedroom pilot in Mahoning or Trumbull County. The project is still in the planning stage. Bedroom essentials are not being given out yet, and requests are not open.</p>
        <p><a class="button button-primary" href="/welcome-home-project/">Read About the Planned Project</a></p>
      </div>
    </section>

    <figure class="landscape wrap">
      <picture>
        <source srcset="/img/ohio-landscape.avif" type="image/avif">
        <source srcset="/img/ohio-landscape.webp" type="image/webp">
        <img src="/img/ohio-landscape.jpg" alt="Watercolor painting of rolling green hills and a quiet country road" width="1104" height="640" loading="lazy" decoding="async">
      </picture>
    </figure>

    <section class="section wrap" aria-labelledby="hub-title">
      <h2 id="hub-title">A Free Resource Hub</h2>
      <div class="card">
        <p>While the Welcome Home Project is being planned, this site offers a free directory of trusted help for people with disabilities, seniors, and families in Mahoning and Trumbull Counties. The list uses official and well-established sources, such as county offices, the Area Agency on Aging, and 211.</p>
        <p>Links last checked: ${esc(checked)}.</p>
        <ul class="link-grid">
          <li><a href="/help/">Open Local Help<span>Shelter, food, addiction, disability, family, and senior pages.</span></a></li>
          <li><a href="/resources/">Open the Resource Hub<span>Search by word, category, or county.</span></a></li>
          <li><a href="/resources/mahoning-county/">Mahoning County Help<span>Local and statewide resources for Mahoning County.</span></a></li>
          <li><a href="/resources/trumbull-county/">Trumbull County Help<span>Local and statewide resources for Trumbull County.</span></a></li>
          <li><a href="/guides/">Plain-Language Guides<span>Heating help, senior help, and bedroom questions.</span></a></li>
        </ul>
      </div>
    </section>

    <section class="section wrap" aria-labelledby="status-title">
      <h2 id="status-title" class="visually-hidden">Project Status</h2>
      <p class="status-note">A Mother's Promise is a community project in its early stages.</p>
    </section>`,
  }),
  "/"
);

const categoryOptions = data.categories
  .map((cat) => `<option value="${esc(cat.id)}">${esc(cat.name)}</option>`)
  .join("\n            ");

await writePage(
  "resources/index.html",
  shell({
    title: "Disability, Senior, and Family Resources in Mahoning and Trumbull County, OH | A Mother's Promise",
    description:
      "Free directory of help in Mahoning and Trumbull Counties, Ohio, including shelter, addiction recovery, disability services, single parents, seniors, housing, food, and heating help.",
    path: "/resources/",
    current: "resources",
    script: "/js/resources.js",
    main: `    <section class="page-hero wrap" aria-labelledby="hub-title">
      <p class="eyebrow">Free Local Directory</p>
      <h1 id="hub-title">Resource Hub</h1>
      <p class="lede">Free help for people with disabilities, seniors, and families in Mahoning and Trumbull Counties. Search by word, category, or county.</p>
      <p class="meta" id="last-checked">Last checked: ${esc(checked)}</p>
      <p><a href="/help/">Local Help</a> · <a href="/resources/mahoning-county/">Mahoning County Page</a> · <a href="/resources/trumbull-county/">Trumbull County Page</a> · <a href="/resources/print/">Printable List</a> · <a href="/guides/">Guides</a></p>
    </section>

    <div class="wrap">
      <form class="filters" id="filters" role="search" aria-label="Filter resources">
        <div>
          <label for="search">Search</label>
          <input id="search" name="search" type="search" autocomplete="off" placeholder="Try food, rides, or Medicare">
        </div>
        <div>
          <label for="category">Category</label>
          <select id="category" name="category">
            <option value="all">All Categories</option>
            ${categoryOptions}
          </select>
        </div>
        <div>
          <label for="county">County</label>
          <select id="county" name="county">
            <option value="all">All Counties</option>
            <option value="Mahoning">Mahoning County</option>
            <option value="Trumbull">Trumbull County</option>
          </select>
        </div>
      </form>

      <p id="results-status" class="meta" role="status" aria-live="polite">${data.resources.length} resources match your search.</p>
      <p class="meta">If you choose a county, statewide and national resources stay on the list because they serve both counties.</p>
      <noscript><p class="meta">Search and filters need JavaScript. The full list is shown below.</p></noscript>

      <div id="resource-root">
${hubListings()}
      </div>

      <section class="hotline-panel" aria-labelledby="hotline-title">
        <div class="category-card tone-hotlines">
          <div class="category-head">
            <span class="category-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 4.5h3l1.2 3.2-1.8 1.2a12 12 0 0 0 6.2 6.2l1.2-1.8 3.2 1.2v3A2 2 0 0 1 17.5 19 13.5 13.5 0 0 1 5 6.5a2 2 0 0 1 1.5-2Z"/></svg>
            </span>
            <div>
              <h2 id="hotline-title">Statewide and National Hotlines</h2>
              <p>These numbers can help if you are not sure where to start.</p>
            </div>
          </div>
          <div class="category-body">
            <ul class="resource-list" id="hotline-list">${data.hotlines.map(card).join("")}</ul>
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="disclaimer-title">
        <h2 id="disclaimer-title">Please Read This</h2>
        <div class="card">
          <p id="disclaimer-text">${esc(data.disclaimer)}</p>
          <p><a href="/resources/print/">Open the Printable Resource List</a></p>
          <p>To suggest a resource or report a broken link, see <a href="/get-involved/#suggest-title">Get Involved</a>. A project email is coming soon.</p>
        </div>
      </section>
    </div>`,
  }),
  "/resources/"
);

for (const cat of data.categories) {
  const items = data.resources.filter((item) => item.category === cat.id);
  const slug = cat.path.replace(/^\/resources\//, "").replace(/\/$/, "");
  await writePage(
    `resources/${slug}/index.html`,
    shell({
      title: `${cat.name} in Mahoning and Trumbull County, OH | A Mother's Promise`,
      description: `${cat.summary} Official and well-established resources for people with disabilities, seniors, and families in Mahoning and Trumbull Counties, Ohio.`,
      path: cat.path,
      current: "resources",
      main: `    <section class="page-hero wrap" aria-labelledby="page-title">
      <p class="crumb"><a href="/resources/">Resource Hub</a></p>
      <p class="eyebrow">Mahoning and Trumbull Counties, Ohio</p>
      <h1 id="page-title">${esc(cat.name)}</h1>
      <p class="lede">${esc(cat.summary)} This page lists official and well-established places to start. It is not an endorsement.</p>
      <p class="meta">Links last checked: ${esc(checked)}.</p>
    </section>
    <div class="wrap">
      ${categoryBlock(cat, items)}
      <section class="section" aria-labelledby="more-title">
        <h2 id="more-title">Other Ways to Look</h2>
        <p><a href="/help/">Open Local Help</a>, <a href="/resources/">search the full Resource Hub</a>, or open the <a href="/resources/mahoning-county/">Mahoning County</a> and <a href="/resources/trumbull-county/">Trumbull County</a> pages.</p>
        <p>${esc(data.disclaimer)}</p>
      </section>
    </div>`,
    }),
    cat.path
  );
}

const counties = [
  {
    id: "Mahoning",
    slug: "mahoning-county",
    title: "Mahoning County Help for Disabilities, Seniors, and Families, OH | A Mother's Promise",
    heading: "Help in Mahoning County",
    intro:
      "This page lists local help for Mahoning County, including Youngstown, plus statewide and national resources that also serve the county. It includes help for people with disabilities, seniors, families, and people looking for shelter, addiction treatment, or crisis help. Youngstown is in Mahoning County. If you are not sure where to start, call 211.",
  },
  {
    id: "Trumbull",
    slug: "trumbull-county",
    title: "Trumbull County Help for Disabilities, Seniors, and Families, OH | A Mother's Promise",
    heading: "Help in Trumbull County",
    intro:
      "This page lists local help for Trumbull County, including Warren, plus statewide and national resources that also serve the county. It includes help for people with disabilities, seniors, families, and people looking for shelter, addiction treatment, or crisis help. Warren is in Trumbull County. If you are not sure where to start, call 211.",
  },
];

for (const county of counties) {
  const path = `/resources/${county.slug}/`;
  const blocks = data.categories
    .map((cat) => {
      const items = data.resources.filter(
        (item) => item.category === cat.id && servesCounty(item.counties, county.id)
      );
      return categoryBlock(cat, items);
    })
    .join("\n");
  const hotlines = data.hotlines.filter((item) => servesCounty(item.counties, county.id));
  await writePage(
    `resources/${county.slug}/index.html`,
    shell({
      title: county.title,
      description: `Help for people with disabilities, seniors, and families in ${county.id} County, Ohio, including shelter, addiction recovery, local offices, and statewide help. Links last checked ${checked}.`,
      path,
      current: "resources",
      main: `    <section class="page-hero wrap" aria-labelledby="page-title">
      <p class="crumb"><a href="/resources/">Resource Hub</a></p>
      <p class="eyebrow">${esc(county.id)} County, Ohio</p>
      <h1 id="page-title">${esc(county.heading)}</h1>
      <p class="lede">${esc(county.intro)}</p>
      <p class="meta">Links last checked: ${esc(checked)}.</p>
    </section>
    <div class="wrap">
      ${blocks}
      <section class="hotline-panel" aria-labelledby="hotline-title">
        <div class="category-card tone-hotlines">
          <div class="category-head">
            <div>
              <h2 id="hotline-title">Hotlines That Can Help</h2>
              <p>These numbers can help if you are not sure where to start.</p>
            </div>
          </div>
          <div class="category-body">
            <ul class="resource-list">${hotlines.map(card).join("")}</ul>
          </div>
        </div>
      </section>
      <section class="section">
        <p>${esc(data.disclaimer)}</p>
      </section>
    </div>`,
    }),
    path
  );
}

await writePage(
  "guides/index.html",
  shell({
    title: "Plain-Language Guides for Mahoning and Trumbull County, OH | A Mother's Promise",
    description:
      "Short guides for heating help, senior resources in Youngstown and Warren, and bedroom help questions for adults with disabilities and displaced families in Ohio.",
    path: "/guides/",
    current: "",
    main: `    <section class="page-hero wrap" aria-labelledby="page-title">
      <p class="eyebrow">Plain-Language Guides</p>
      <h1 id="page-title">Guides</h1>
      <p class="lede">These short guides point to official pages. They are not applications, and they are not a promise that anyone qualifies.</p>
      <p class="meta">Links last checked: ${esc(checked)}.</p>
    </section>
    <div class="wrap section">
      <ul class="guide-list">
        <li><a href="/guides/heating-help-heap/">How to Get Heating Help (HEAP) in Mahoning and Trumbull County<span>What HEAP is, how to apply, and where to start locally.</span></a></li>
        <li><a href="/guides/seniors-youngstown-warren/">Help for Seniors in Youngstown and Warren<span>Local places to call for older adults and families.</span></a></li>
        <li><a href="/guides/bedroom-furniture-help/">Bedroom and Furniture Help for Adults with Disabilities and Displaced Families<span>Where to ask, and what is still only planned here.</span></a></li>
      </ul>
    </div>`,
  }),
  "/guides/"
);

await writePage(
  "guides/heating-help-heap/index.html",
  shell({
    title: "How to Get Heating Help (HEAP) in Mahoning and Trumbull County | A Mother's Promise",
    description:
      "Plain-language guide to Ohio HEAP heating help for Mahoning and Trumbull Counties, with links to official application and local provider pages.",
    path: "/guides/heating-help-heap/",
    current: "",
    main: `    <article class="page-hero wrap prose" aria-labelledby="page-title">
      <p class="crumb"><a href="/guides/">Guides</a></p>
      <h1 id="page-title">How to Get Heating Help (HEAP) in Mahoning and Trumbull County</h1>
      <p class="lede">HEAP is Ohio's Home Energy Assistance Program. This guide uses official pages. It is not an application, and it does not decide who qualifies.</p>
      <p class="meta">Links last checked: ${esc(checked)}.</p>

      <h2>What HEAP Is</h2>
      <p>The Office of the Ohio Consumers' Counsel says HEAP, also called Regular HEAP, helps income-eligible households with winter heating costs. Eligible households receive a one-time credit applied directly to the primary heating source, either a utility bill or bulk fuel, once per winter heating season.</p>
      <p>The same fact sheet says HEAP can help customers of regulated utilities, local cooperatives, municipal utilities, and bulk fuel. Both homeowners and renters may qualify.</p>
      <p>To qualify, the fact sheet says total household income must be at or below 175 percent of the federal income guidelines for households with up to seven people, and 60 percent of the State Median Income for households of eight or more. Income is based on the last 30 days or the previous 12 months. The fact sheet lists the current dollar limits. Check that chart, because the limits can change.</p>

      <h2>How to Apply</h2>
      <p>The Consumers' Counsel fact sheet says you can apply online at energyhelp.ohio.gov, schedule an appointment with a local Energy Assistance Provider or Community Action Agency, or download an application and mail or drop it off at the local office. When this site checked energyhelp.ohio.gov, that address opened the Ohio Department of Job and Family Services energy assistance page.</p>
      <p>The fact sheet says applications for the current winter heating season are accepted beginning July 1, 2026, until May 31, 2027, and may take up to twelve weeks to process.</p>
      <p>The fact sheet lists these documents:</p>
      <ul>
        <li>A list of all household members and proof of income for the last 30 days, or 12 months, for each member over 18. Wages of dependents under 18 are excluded.</li>
        <li>Most recent utility bills for natural gas or electric, regardless of account status.</li>
        <li>Proof of U.S. citizenship or legal residency.</li>
        <li>Birth dates and Social Security numbers for all household members.</li>
        <li>Proof of disability, if applicable.</li>
      </ul>
      <p>The fact sheet says an incomplete or unsigned application, or missing documents, will delay processing. Benefit amounts vary. Questions about a specific benefit should go to the local energy assistance provider.</p>

      <h2>Winter Crisis Help</h2>
      <p>The Ohio Department of Job and Family Services says the HEAP Winter Crisis Program helps income-eligible Ohioans who are threatened with disconnection, have been disconnected, or have less than a 25 percent supply of bulk fuel in their tank.</p>
      <p>The Consumers' Counsel utility assistance page says Winter Crisis help is available November through March, and can help maintain or restore service, establish new or transfer service, or help with a PIPP default or first PIPP payment.</p>

      <h2>Where to Start in Mahoning County</h2>
      <p>The Ohio Department of Job and Family Services lists Mahoning Youngstown Community Action Partnership, called MYCAP, as the energy assistance provider for the Mahoning County and Youngstown area. The state listing checked for this site did not show a local phone number, so this guide does not add one.</p>
      <p>Start with the state application page, the MYCAP listing, or call 211 if you need help finding the office.</p>
      <p><a href="/resources/heating-help/">See heating help in the Resource Hub</a></p>

      <h2>Where to Start in Trumbull County</h2>
      <p>Trumbull Community Action Program says HEAP provides a one-time benefit annually to the primary heating source account. The same page says Winter Crisis provides a one-time benefit annually to the primary heating account. All programs are eligibility based.</p>
      <p>The agency says all clients need to schedule an appointment. To schedule through the automated system, the page says to call 330-951-0015 and stay on the line until you receive a confirmation number. Appointments can also be scheduled at capappointments.com. For questions, the page says to call Client Services at 330-393-2507 ext. 225.</p>
      <p>The Trumbull page says clients must bring photo identification, Social Security numbers for household members who do not have a Social Security number on their photo ID, the last 13 weeks of income statements for all household members, utility bills or receipts, and proof of disability if asking for the energy assistance credit.</p>

      <h2>If You Are Not Sure Where to Start</h2>
      <p>Call 211. Help Network of Northeast Ohio says dialing 211 connects you with information and resources, and lists 330-747-2696 for Mahoning and Trumbull County.</p>
      <p>The Consumers' Counsel utility assistance page also explains bill help and disconnection protections. The number on that office's HEAP fact sheet is 1-877-742-5622.</p>

      <h2>Sources</h2>
      <ul class="source-list">
        <li><a href="https://www.occ.ohio.gov/factsheet/home-energy-assistance-program-heap">Ohio Consumers' Counsel HEAP fact sheet</a></li>
        <li><a href="https://www.occ.ohio.gov/utilityassistance">Ohio Consumers' Counsel utility assistance</a></li>
        <li><a href="https://jfs.ohio.gov/public-assistance/energy-and-community-assistance">Ohio energy and community assistance</a></li>
        <li><a href="https://jfs.ohio.gov/public-assistance/energy-and-community-assistance/apply-for-ohio-energy-assistance-programs">Apply for Ohio energy assistance</a></li>
        <li><a href="https://jfs.ohio.gov/public-assistance/energy-and-community-assistance/home-energy-assistance-program-heap">Ohio HEAP program page</a></li>
        <li><a href="https://jfs.ohio.gov/public-assistance/energy-and-community-assistance/energy-assistance-providers-map/mahoning-youngstown-community-action-partnership-mycap">MYCAP provider listing</a></li>
        <li><a href="https://www.tcaphelps.org/menus/client-services.html">Trumbull Community Action Program client services</a></li>
        <li><a href="https://www.helpnetworkneo.org/">Help Network of Northeast Ohio</a></li>
      </ul>
      <p>Please confirm hours, eligibility, and phone numbers with each office before you apply.</p>
    </article>`,
  }),
  "/guides/heating-help-heap/"
);

await writePage(
  "guides/seniors-youngstown-warren/index.html",
  shell({
    title: "Help for Seniors in Youngstown and Warren, OH | A Mother's Promise",
    description:
      "Plain-language guide to senior help in Youngstown and Mahoning County, and in Warren and Trumbull County, Ohio, with links to official local offices.",
    path: "/guides/seniors-youngstown-warren/",
    current: "",
    main: `    <article class="page-hero wrap prose" aria-labelledby="page-title">
      <p class="crumb"><a href="/guides/">Guides</a></p>
      <h1 id="page-title">Help for Seniors in Youngstown and Warren</h1>
      <p class="lede">Youngstown is in Mahoning County. Warren is in Trumbull County. This guide points to official local offices. It is not an endorsement, and it does not replace a call to the office.</p>
      <p class="meta">Links last checked: ${esc(checked)}.</p>

      <h2>If You Are Not Sure Where to Start</h2>
      <p>Call 211. Help Network of Northeast Ohio says dialing 211 connects you with community information and resources. The Help Network site lists 330-747-2696 for Mahoning and Trumbull County.</p>
      <p>Direction Home of Eastern Ohio is the Area Agency on Aging serving Mahoning and Trumbull Counties. Its site says it helps older adults and people with disabilities stay at home, and lists 330-505-2300 and 800-686-7367. The office address on that site is 1030 N. Meridian Road, Youngstown, Ohio 44509.</p>

      <h2>Youngstown and Mahoning County</h2>
      <p>The Mahoning County Senior Services page describes the Sheriff's Office Senior Services Unit. It says the Senior Help Line gives information, assistance, and referrals, and is answered 24 hours a day. The numbers on that page are 330-747-2696 or 211. The Senior Services Line listed there is 330-480-5078. Adult Protective Services is listed as 330-884-6952.</p>
      <p>Mahoning County Job and Family Services is the county office for Medicaid, food assistance, cash help, and related benefits. See the <a href="/resources/mahoning-county/">Mahoning County resource page</a> for that office and other local listings.</p>
      <p>Western Reserve Transit Authority provides public bus service in Mahoning County. WRTA ADA All-Access is the door-to-door ride service for eligible seniors and people with disabilities in the WRTA service area.</p>

      <h2>Warren and Trumbull County</h2>
      <p>The Trumbull County Senior Service Unit says it helps seniors assess social services, and works to reduce victimization by teaching seniors about scams. The office location on that page is 2959 Youngstown Rd., Warren, Ohio 44484. The phone number is 330-675-7096.</p>
      <p>The same Trumbull page lists Trumbull County Job and Family Services at 330-675-2000, Direction Home at 330-505-2300, and Adult Protective Services at (330) 392-3248. It says 2-1-1 is not available on all phones, and lists 330-393-1565 as an alternative to reach Trumbull County 2-1-1.</p>
      <p>Trumbull County Transit offers county on-demand rides, including service for seniors and people with disabilities. See the <a href="/resources/trumbull-county/">Trumbull County resource page</a>.</p>

      <h2>Food, Medicare, and Caregivers</h2>
      <p>Second Harvest Food Bank of the Mahoning Valley helps people find food assistance in Mahoning and Trumbull Counties. Ohio SNAP is the state food benefit. Apply or check eligibility through Ohio Benefits.</p>
      <p>Ohio Senior Health Insurance Information Program, called OSHIIP, offers free Medicare counseling. Medicare's own contact page lists 1-800-633-4227.</p>
      <p>Direction Home's caregiver page says information and education are available to all caregivers, and that free support groups are open to all caregivers. Call 330-505-2300 or 800-686-7367 for the current schedule.</p>

      <h2>Related Pages</h2>
      <p><a href="/help/senior-help/">Senior Help</a> · <a href="/resources/caregiver-support/">Caregiver Support</a> · <a href="/resources/food-help/">Food Help</a> · <a href="/resources/medicare-medicaid-benefits/">Medicare, Medicaid, and Benefits Help</a> · <a href="/guides/heating-help-heap/">Heating Help Guide</a></p>

      <h2>Sources</h2>
      <ul class="source-list">
        <li><a href="https://www.helpnetworkneo.org/">Help Network of Northeast Ohio</a></li>
        <li><a href="https://dheo.org/">Direction Home of Eastern Ohio</a></li>
        <li><a href="https://dheo.org/caregiver-support/">Direction Home caregiver support</a></li>
        <li><a href="https://www.mahoningcountyoh.gov/941/Senior-Services">Mahoning County Senior Services</a></li>
        <li><a href="https://www.mahoningcountyoh.gov/473/Department-of-Job-Family-Services">Mahoning County Job and Family Services</a></li>
        <li><a href="https://www.wrtaonline.com/">Western Reserve Transit Authority</a></li>
        <li><a href="https://www.co.trumbull.oh.us/senior-levy/sl_seniorserviceunit.html">Trumbull County Senior Service Unit</a></li>
        <li><a href="https://www.co.trumbull.oh.us/JFS/">Trumbull County Job and Family Services</a></li>
        <li><a href="https://www.co.trumbull.oh.us/transportation/transit_contact.html">Trumbull County Transit</a></li>
        <li><a href="https://mahoningvalleysecondharvest.org/">Second Harvest Food Bank of the Mahoning Valley</a></li>
        <li><a href="https://benefits.ohio.gov/">Ohio Benefits</a></li>
        <li><a href="https://insurance.ohio.gov/consumers/medicare/01-oshiip">Ohio Senior Health Insurance Information Program</a></li>
        <li><a href="https://www.medicare.gov/about-us/contact-medicare">Contact Medicare</a></li>
      </ul>
      <p>Please confirm hours and phone numbers with each office.</p>
    </article>`,
  }),
  "/guides/seniors-youngstown-warren/"
);

await writePage(
  "guides/bedroom-furniture-help/index.html",
  shell({
    title: "Bedroom and Furniture Help for Disabilities and Displaced Families in Ohio | A Mother's Promise",
    description:
      "Plain-language guide to where adults with any disability, and families displaced by eviction, fire, or another crisis, can ask about bedroom and furniture help in Ohio.",
    path: "/guides/bedroom-furniture-help/",
    current: "",
    main: `    <article class="page-hero wrap prose" aria-labelledby="page-title">
      <p class="crumb"><a href="/guides/">Guides</a></p>
      <h1 id="page-title">Bedroom and Furniture Help for Adults with Disabilities and Displaced Families</h1>
      <p class="lede">This guide points to official places to ask. A Mother's Promise is not giving out bedroom items yet.</p>
      <p class="meta">Links last checked: ${esc(checked)}.</p>

      <h2>What A Mother's Promise Is Planning</h2>
      <p>The first program of A Mother's Promise is planned to be The Welcome Home Project. It plans to help people with any disability who are moving into a family member's home. A Mother's Promise may also help single parents, families, and others who have been displaced, such as after an eviction, a fire, or another crisis, set up a bedroom or home.</p>
      <p>The work is planned to start with a one-bedroom pilot in Mahoning or Trumbull County. The exact items in a planned bedroom kit have not been decided. Requests are not open. Read <a href="/welcome-home-project/">The Welcome Home Project</a> page for the current status.</p>

      <h2>Where to Ask First</h2>
      <p>If you have a disability, start with the <a href="/resources/disability-services/">disability services</a> page. That page includes help for physical, sensory, developmental, mental health, brain injury, and autism-related disabilities.</p>
      <p>The Ohio Department of Developmental Disabilities says the county board is usually the first place to start for developmental disability services. In Mahoning County, that office is the Mahoning County Board of Developmental Disabilities. In Trumbull County, it is the Trumbull County Board of Developmental Disabilities. Those boards are one starting point. They are not the only disability office.</p>
      <p>Western Reserve Independent Living Center says it serves people with disabilities in Mahoning and Trumbull Counties. Opportunities for Ohioans with Disabilities is the state agency for vocational rehabilitation and related disability services.</p>
      <p>If you were displaced by an eviction, a fire, or another crisis, start with the <a href="/resources/crisis-help/">displaced and crisis help</a> page and the <a href="/resources/emergency-shelter/">emergency shelter</a> page. Ohio Legal Help has a page for people facing eviction. The American Red Cross says people who need help after a disaster should contact their local Red Cross or find an open shelter.</p>
      <p>Direction Home of Eastern Ohio has a kinship support page for relatives age 55 or older who are the main caregivers for children under 18. That page says services may include a mattress and box spring. Ask that office whether the help applies to your situation.</p>
      <p>If you are not sure which office to call, dial 211.</p>

      <h2>One Ohio Waiver Service That Can Include Furniture</h2>
      <p>The Ohio Department of Developmental Disabilities describes a waiver service called Community Transition. The department says this service can support people as they move from living in a facility to living in a house or an apartment. It can pay for one-time household expenses, such as a security deposit or utility start-up fees, and for initial cleaning products or household supplies.</p>
      <p>The department's eligibility answer says Community Transition is for individuals who previously lived in an intermediate care facility for individuals with intellectual disabilities, or a nursing facility, for at least ninety days, and who are transitioning to enrollment in the Individual Options Waiver. The department says time in a hospital does not count for this service.</p>
      <p>Ohio rule 5123-9-48 says Community Transition can include essential household furnishings required to occupy a community home, such as furniture, window coverings, food preparation items, and bed or bath linens. The rule and the department page say the service cannot exceed $2,000 per person. The person's service and support administrator assesses the need and includes approved items in the individual service plan.</p>
      <p>This service is not a general furniture program for every move into a family home. Ask the county board whether it applies to the person's situation.</p>

      <h2>Other Local Help That May Matter During a Move</h2>
      <p>A move can also raise questions about home repair, rides, food, and caregiver support. Those listings are in the Resource Hub. Home repair programs have their own eligibility rules. This guide does not say that any of them provide bedroom furniture.</p>
      <p><a href="/resources/disability-services/">Disability services</a> · <a href="/resources/crisis-help/">Displaced and crisis help</a> · <a href="/resources/emergency-shelter/">Emergency shelter</a> · <a href="/resources/single-parents-families/">Single parents and families</a> · <a href="/resources/housing-home-repair/">Housing and home repair</a> · <a href="/resources/">Full Resource Hub</a></p>

      <h2>Sources</h2>
      <ul class="source-list">
        <li><a href="https://dodd.ohio.gov/">Ohio Department of Developmental Disabilities</a></li>
        <li><a href="https://dodd.ohio.gov/waivers-and-services/services/Community-Transition">DODD Community Transition</a></li>
        <li><a href="https://codes.ohio.gov/ohio-administrative-code/rule-5123-9-48">Ohio Administrative Code rule 5123-9-48</a></li>
        <li><a href="https://www.mahoningdd.org/">Mahoning County Board of Developmental Disabilities</a></li>
        <li><a href="https://www.tcbdd.com/">Trumbull County Board of Developmental Disabilities</a></li>
        <li><a href="https://wrilc.org/">Western Reserve Independent Living Center</a></li>
        <li><a href="https://ood.ohio.gov/">Opportunities for Ohioans with Disabilities</a></li>
        <li><a href="https://dheo.org/kinship-support-program/">Direction Home kinship support</a></li>
        <li><a href="https://www.ohiolegalhelp.org/topic/eviction">Ohio Legal Help eviction page</a></li>
        <li><a href="https://www.redcross.org/get-help/disaster-relief-and-recovery-services.html">American Red Cross disaster help</a></li>
        <li><a href="https://ohio211.org/">Ohio 211</a></li>
      </ul>
      <p>Please confirm eligibility with the county board or the state department. Rules and funding can change.</p>
    </article>`,
  }),
  "/guides/bedroom-furniture-help/"
);

await writePage(
  "welcome-home-project/index.html",
  shell({
    title: "The Welcome Home Project in Mahoning and Trumbull County, OH | A Mother's Promise",
    description:
      "The Welcome Home Project plans to help people with any disability move into a family member's home in Mahoning or Trumbull County, Ohio. A Mother's Promise may also help displaced families. Requests are not open yet.",
    path: "/welcome-home-project/",
    current: "",
    main: `    <section class="page-hero wrap" aria-labelledby="page-title">
      <p class="eyebrow">Planning Stage</p>
      <h1 id="page-title">The Welcome Home Project</h1>
      <p class="lede">This is the planned first program of A Mother's Promise. Bedroom essentials are not being given out yet, and requests are not open.</p>
    </section>
    <div class="wrap prose">
      <section class="section" aria-labelledby="who-title">
        <h2 id="who-title">Who It Will Help</h2>
        <div class="card">
          <p>The Welcome Home Project plans to help people with any disability who are moving into a family member's home.</p>
          <p>A Mother's Promise may also help single parents, families, and others who have been displaced, such as after an eviction, a fire, or another crisis, set up a bedroom or home.</p>
          <p>The work is planned to start with a one-bedroom pilot in Mahoning or Trumbull County, Ohio. This page does not set eligibility rules, and requests are not open.</p>
        </div>
      </section>
      <section class="section" aria-labelledby="kit-title">
        <h2 id="kit-title">What a Bedroom Kit Is Planned to Include</h2>
        <div class="card placeholder">
          <strong>Planned, not available yet</strong>
          <p>A bedroom kit is planned to cover bedroom essentials for that move. The exact items have not been decided. No list of furniture, bedding, or other supplies has been approved, and nothing is being given out.</p>
        </div>
      </section>
      <section class="section" aria-labelledby="when-title">
        <h2 id="when-title">When Requests Will Open</h2>
        <div class="card">
          <p>Requests will open later. There is no application, waitlist, or pickup date yet. This site does not collect names or other personal information.</p>
          <p>While the project is being planned, the <a href="/resources/disability-services/">disability services page</a>, the <a href="/resources/crisis-help/">displaced and crisis help page</a>, and the <a href="/guides/bedroom-furniture-help/">bedroom and furniture guide</a> point to official offices that people can contact now.</p>
        </div>
      </section>
      <p class="status-note">A Mother's Promise is a community project in its early stages.</p>
    </div>`,
  }),
  "/welcome-home-project/"
);

const faqs = [
  [
    "What Is A Mother's Promise?",
    "A Mother's Promise is a community project in Mahoning and Trumbull Counties, Ohio. The tagline is “Helping families make room for someone they love.”",
  ],
  [
    "Is A Mother's Promise a Charity?",
    "It's a community project in its early stages and isn't accepting donations right now.",
  ],
  [
    "Can I Donate?",
    "No. This site does not accept donations.",
  ],
  [
    "What Is The Welcome Home Project?",
    "It is the planned first program. It plans to help people with any disability who are moving into a family member's home. A Mother's Promise may also help single parents, families, and others who have been displaced, such as after an eviction, a fire, or another crisis, set up a bedroom or home. The work is planned to start with a one-bedroom pilot in Mahoning or Trumbull County. Requests are not open, and this site does not set eligibility rules.",
  ],
  [
    "Can I Request a Bedroom Kit Now?",
    "No. Requests will open later. The exact items in a planned kit have not been decided.",
  ],
  [
    "Who Is the Resource Hub For?",
    "It is a free directory for people with disabilities, seniors, and families in Mahoning and Trumbull Counties. It includes shelter, addiction recovery, single-parent, and crisis help.",
  ],
  [
    "Does the Resource Hub Endorse These Groups?",
    "No. The directory is informational, not an endorsement. Please confirm details with each provider.",
  ],
  [
    "When Were the Resource Links Last Checked?",
    `The links were last checked on ${checked}.`,
  ],
  [
    "How Can I Get Heating Help?",
    "Start with the heating help guide and the official Ohio energy assistance pages. Local starting points are listed for Mahoning County and Trumbull County.",
  ],
  [
    "Who Can I Call If I Am Not Sure Where to Start?",
    "Call 211. Help Network of Northeast Ohio is the local 211 center for Mahoning and Trumbull Counties.",
  ],
  [
    "How Can I Get Involved?",
    "The project is looking for board members and community partners. Contact details are coming soon. This site does not collect personal information.",
  ],
];

await writePage(
  "faq/index.html",
  shell({
    title: "Questions About A Mother's Promise in Mahoning and Trumbull County, OH",
    description:
      "Plain answers about A Mother's Promise, The Welcome Home Project, donations, and the free resource hub for Mahoning and Trumbull Counties, Ohio.",
    path: "/faq/",
    current: "",
    main: `    <section class="page-hero wrap" aria-labelledby="page-title">
      <p class="eyebrow">Plain Answers</p>
      <h1 id="page-title">Questions</h1>
      <p class="lede">Short answers about this project and the Resource Hub.</p>
    </section>
    <div class="wrap prose">
      ${faqs
        .map(
          ([q, a], i) => `<section class="faq-item" aria-labelledby="faq-${i}">
        <h2 id="faq-${i}">${esc(q)}</h2>
        <p>${esc(a)}</p>
      </section>`
        )
        .join("\n")}
      <p><a href="/guides/heating-help-heap/">Heating Help Guide</a> · <a href="/get-involved/">Get Involved</a> · <a href="/welcome-home-project/">The Welcome Home Project</a></p>
    </div>`,
  }),
  "/faq/"
);

await writePage(
  "get-involved/index.html",
  shell({
    title: "Get Involved with A Mother's Promise in Mahoning and Trumbull County, OH",
    description:
      "A Mother's Promise is in planning in Mahoning and Trumbull Counties, Ohio, and is looking for board members and community partners. Contact details are coming soon.",
    path: "/get-involved/",
    current: "involved",
    main: `    <section class="page-hero wrap" aria-labelledby="involved-title">
      <p class="eyebrow">Planning Stage</p>
      <h1 id="involved-title">Get Involved</h1>
      <p class="lede">A Mother's Promise is in the planning stage. The project is looking for board members and community partners who care about people with disabilities, seniors, and families in Mahoning and Trumbull Counties.</p>
    </section>

    <section class="section wrap" aria-labelledby="looking-title">
      <h2 id="looking-title">Who We Hope to Hear From</h2>
      <div class="grid grid-2">
        <article class="card">
          <h3>Board Members</h3>
          <p>People who can help guide a new community project with care, patience, and plain dealing.</p>
        </article>
        <article class="card">
          <h3>Community Partners</h3>
          <p>Local groups that may want to learn about The Welcome Home Project as plans take shape. No partnerships have been formed yet.</p>
        </article>
      </div>
    </section>

    <section class="section wrap" aria-labelledby="contact-title">
      <h2 id="contact-title">Contact</h2>
      <div class="card placeholder">
        <strong>Contact details are coming soon.</strong>
        <p>This site does not collect names, emails, or other personal information. Please check back later for a way to get in touch.</p>
      </div>
    </section>

    <section class="section wrap" aria-labelledby="suggest-title">
      <h2 id="suggest-title">Suggest a Resource or Report a Broken Link</h2>
      <div class="card placeholder">
        <strong>A project email is coming soon.</strong>
        <p>When a project email is ready, this section will be the place to suggest a resource or report a broken link. This site does not collect messages yet.</p>
      </div>
    </section>`,
  }),
  "/get-involved/"
);

function redirect(to, title) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <link rel="canonical" href="${esc(absUrl(to))}">
  <meta http-equiv="refresh" content="0; url=${esc(to)}">
</head>
<body>
  <p><a href="${esc(to)}">Continue to ${esc(title)}</a></p>
</body>
</html>
`;
}

await writePage("resources.html", redirect("/resources/", "Resource Hub | A Mother's Promise"));
await writePage("get-involved.html", redirect("/get-involved/", "Get Involved | A Mother's Promise"));

const printBlocks = data.categories
  .map((cat) => {
    const items = data.resources.filter((item) => item.category === cat.id);
    if (!items.length) return "";
    return `<section class="print-group">
        <h2>${esc(cat.name)}</h2>
        <ul class="print-list">
          ${items
            .map(
              (item) => `<li>
            <strong>${esc(item.name)}</strong>
            <span>${esc(item.description)}</span>
            <span>${esc(countyLabel(item.counties))}</span>
            ${item.phone ? `<span>Phone: ${esc(item.phone)}</span>` : ""}
            <span>${esc(item.url)}</span>
          </li>`
            )
            .join("\n")}
        </ul>
      </section>`;
  })
  .join("\n");

await writePage(
  "resources/print/index.html",
  shell({
    title: "Printable Resource List for Mahoning and Trumbull County, OH | A Mother's Promise",
    description:
      "Printable list of disability, senior, family, shelter, addiction, and crisis resources for Mahoning and Trumbull Counties, Ohio. Informational directory, not an endorsement.",
    path: "/resources/print/",
    current: "resources",
    main: `    <section class="page-hero wrap" aria-labelledby="page-title">
      <p class="crumb"><a href="/resources/">Resource Hub</a></p>
      <h1 id="page-title">Printable Resource List</h1>
      <p class="lede">This list is for printing or saving. It is an informational directory, not an endorsement.</p>
      <p class="meta">Links last checked: ${esc(checked)}.</p>
      <p class="print-actions"><button class="button button-primary" type="button" onclick="window.print()">Print This List</button></p>
    </section>
    <div class="wrap prose">
      ${printBlocks}
      <section class="print-group">
        <h2>Hotlines</h2>
        <ul class="print-list">
          ${data.hotlines
            .map(
              (item) => `<li>
            <strong>${esc(item.name)}</strong>
            <span>${esc(item.description)}</span>
            ${item.phone ? `<span>Phone: ${esc(item.phone)}</span>` : ""}
            <span>${esc(item.url)}</span>
          </li>`
            )
            .join("\n")}
        </ul>
      </section>
      <p>${esc(data.disclaimer)}</p>
    </div>`,
  }),
  "/resources/print/"
);

await writePage(
  "accessibility/index.html",
  shell({
    title: "Accessibility Statement | A Mother's Promise",
    description:
      "Accessibility statement for the A Mother's Promise website, including large text, plain language, and how to report a problem.",
    path: "/accessibility/",
    current: "",
    main: `    <section class="page-hero wrap" aria-labelledby="page-title">
      <h1 id="page-title">Accessibility Statement</h1>
      <p class="lede">A Mother's Promise wants this site to be usable by people with disabilities, seniors, families, and anyone else who needs local help.</p>
    </section>
    <div class="wrap prose">
      <div class="card">
        <p>This site aims to meet WCAG 2.2 Level AA. Pages use large text, strong contrast, plain language, and a skip link to the main content.</p>
        <p>The Resource Hub list is written into the page, so the listings can be read without JavaScript. Search and filters need JavaScript.</p>
        <p>If something on this site is hard to use, a project email for accessibility reports is coming soon. This site does not collect messages yet.</p>
      </div>
    </div>`,
  }),
  "/accessibility/"
);

await writePage(
  "privacy/index.html",
  shell({
    title: "Privacy Note | A Mother's Promise",
    description:
      "Short privacy note for A Mother's Promise. This site has no forms and does not collect names or emails.",
    path: "/privacy/",
    current: "",
    main: `    <section class="page-hero wrap" aria-labelledby="page-title">
      <h1 id="page-title">Privacy Note</h1>
      <p class="lede">This site does not ask for personal information.</p>
    </section>
    <div class="wrap prose">
      <div class="card">
        <p>A Mother's Promise has no contact form, account, or donation form. The site does not collect names, emails, or other personal details.</p>
        <p>Fonts are stored on this site, so pages do not load fonts from Google Fonts.</p>
        <p>The hosting service may log basic technical data, such as an IP address, browser type, and the page requested. That logging is part of running the site.</p>
        <p>Links to other organizations go to those organizations' own websites. Their privacy practices are separate from this site.</p>
      </div>
    </div>`,
  }),
  "/privacy/"
);

await writePage(
  "404.html",
  shell({
    title: "Page Not Found | A Mother's Promise",
    description: "That page is not on the A Mother's Promise website. Use the home page or Resource Hub to find local help.",
    path: "/404.html",
    current: "",
    main: `    <section class="page-hero wrap" aria-labelledby="page-title">
      <h1 id="page-title">Page Not Found</h1>
      <p class="lede">That page is not on this site. You can go back to the home page or open the Resource Hub.</p>
      <div class="actions">
        <a class="button button-primary" href="/">Go to the Home Page</a>
        <a class="button button-secondary" href="/resources/">Open the Resource Hub</a>
      </div>
    </section>`,
  })
);

await writeHelpPages({ writePage, shell, data, checked, esc, card, absUrl });

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((loc) => `  <url><loc>${absUrl(loc)}</loc><lastmod>${data.lastChecked}</lastmod></url>`).join("\n")}
</urlset>
`;
await writeFile(join(root, "sitemap.xml"), sitemap);
await writeFile(
  join(root, "robots.txt"),
  `User-agent: *\nAllow: /\nSitemap: ${absUrl("/sitemap.xml")}\n`
);

if (!siteUrl) {
  console.log("data/site.json siteUrl is empty. Set it to the published app URL, then rebuild, so sitemap and canonical URLs are absolute.");
}
console.log(`Wrote ${pages.length} pages, sitemap.xml, and robots.txt.`);
