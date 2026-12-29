#!/usr/bin/env node
/**
 * Re-check every resource and hotline URL in data/resources.json.
 * A link passes only when the final HTTP status is 200.
 * The checker tries a plain request first, then retries with a browser
 * user agent before treating the link as failed.
 */
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(await readFile(join(root, "data/resources.json"), "utf8"));

const entries = [
  ...data.resources.map((item) => ({ name: item.name, url: item.url, group: item.category })),
  ...data.hotlines.map((item) => ({ name: item.name, url: item.url, group: "hotlines" })),
  ...(data.guideSources || []).map((item) => ({ name: item.name, url: item.url, group: "guides" })),
];

const seen = new Set();
const unique = [];
for (const entry of entries) {
  if (seen.has(entry.url)) continue;
  seen.add(entry.url);
  unique.push(entry);
}

const browserUserAgent =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function request(url, browser) {
  const args = [
    "-sS",
    "-L",
    "--compressed",
    "-o",
    "/dev/null",
    "-w",
    "%{http_code} %{url_effective}",
    "--max-time",
    "30",
    "--connect-timeout",
    "12",
  ];
  if (browser) {
    args.push(
      "-A",
      browserUserAgent,
      "-H",
      "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "-H",
      "Accept-Language: en-US,en;q=0.9"
    );
  }
  args.push(url);

  const result = spawnSync("curl", args, { encoding: "utf8" });

  if (result.error) {
    return { ok: false, status: "error", detail: result.error.message };
  }
  if (result.status !== 0) {
    const err = (result.stderr || "").trim() || `curl exit ${result.status}`;
    return { ok: false, status: "error", detail: err };
  }

  const output = (result.stdout || "").trim();
  const status = output.split(/\s+/)[0] || "000";
  return {
    ok: status === "200",
    status,
    detail: output,
  };
}

function checkUrl(url) {
  const plain = request(url, false);
  if (plain.ok) {
    return { ...plain, via: "plain" };
  }
  const browser = request(url, true);
  if (browser.ok) {
    return { ...browser, via: "browser" };
  }
  return {
    ok: false,
    status: browser.status,
    detail: `plain ${plain.status}; browser ${browser.status}${browser.detail && browser.detail !== browser.status ? `; ${browser.detail}` : ""}`,
    via: "failed",
  };
}

const failures = [];
console.log(`Checking ${unique.length} unique URLs from data/resources.json, including guide sources`);
console.log(`Last checked date in data file: ${data.lastCheckedLabel}`);
console.log("A link passes when a plain request or a browser user-agent retry returns HTTP 200.");
console.log("");

for (const entry of unique) {
  const result = checkUrl(entry.url);
  const mark = result.ok ? "PASS" : "FAIL";
  const via = result.ok && result.via === "browser" ? "  browser-ua" : "";
  console.log(`${mark}  ${result.status}  ${entry.url}${via}`);
  if (!result.ok) {
    failures.push({ ...entry, ...result });
    console.log(`      ${entry.name}`);
    if (result.detail && result.detail !== result.status) {
      console.log(`      ${result.detail}`);
    }
  }
}

console.log("");
if (failures.length) {
  console.log(`${failures.length} link(s) failed. Update or remove them before publishing the list.`);
  process.exit(1);
}

console.log(`All ${unique.length} links returned HTTP 200.`);
