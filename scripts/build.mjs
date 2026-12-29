#!/usr/bin/env node
import { cp, mkdir, readFile, rm, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const required = [
  "index.html",
  "resources.html",
  "get-involved.html",
  "resources/index.html",
  "faq/index.html",
  "welcome-home-project/index.html",
  "guides/index.html",
  "help/index.html",
  "css/styles.css",
  "js/resources.js",
  "js/site.js",
  "data/resources.json",
  "favicon.svg",
  "favicon.ico",
  "og.jpg",
  "sitemap.xml",
  "robots.txt",
  "404.html",
  "accessibility/index.html",
  "privacy/index.html",
  "resources/print/index.html",
  "img/logo.svg",
  "img/hero-home.avif",
  "img/hero-home.webp",
  "img/hero-home.jpg",
  "img/story-porch.avif",
  "img/story-porch.webp",
  "img/story-porch.jpg",
  "img/ohio-landscape.avif",
  "img/ohio-landscape.webp",
  "img/ohio-landscape.jpg",
  "fonts/cormorant-garamond-latin.woff2",
  "fonts/cormorant-garamond-latin-italic.woff2",
  "fonts/source-sans-3-latin.woff2",
  "data/site.json",
  "CNAME",
  ".nojekyll",
];

for (const file of required) {
  await stat(join(root, file));
}

const data = JSON.parse(await readFile(join(root, "data/resources.json"), "utf8"));
if (!Array.isArray(data.resources) || !data.resources.length) {
  throw new Error("data/resources.json must include resources.");
}
if (!data.lastChecked) {
  throw new Error("data/resources.json must include lastChecked.");
}

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

for (const file of [
  "index.html",
  "resources.html",
  "get-involved.html",
  "favicon.svg",
  "favicon.ico",
  "og.jpg",
  "sitemap.xml",
  "robots.txt",
  "css",
  "js",
  "data",
  "img",
  "fonts",
  "resources",
  "accessibility",
  "privacy",
  "404.html",
  "guides",
  "help",
  "faq",
  "welcome-home-project",
  "get-involved",
  "CNAME",
  ".nojekyll",
]) {
  await cp(join(root, file), join(dist, file), { recursive: true });
}

console.log(`Built static site to dist/ with ${data.resources.length} resources and ${data.hotlines.length} hotlines.`);
