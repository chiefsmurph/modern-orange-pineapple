// CSV -> shops/shop-pages.json (+ images copied into public/preview/<slug>/). One command adds many shops.
//   npm run shop-pages -- shops.csv [--edition-col edition]
// Columns: shop, city, state, email, lines_to_pitch, hook   (optional: edition, hero, extra, extra_name)
//   lines_to_pitch = words split on ; , | or space, order kept. Words: ufo, characters, concepts, allovers,
//                    or any design key (see lib/shop-designs.ts). e.g. "characters;ufo"
//   hook           = the one personal intro line shown under the headline (a generic line if empty)
//   edition        = optional, e.g. "Outpost 51" -> "your own Outpost 51 edition" line
//   hero           = optional file name in shops/shop-heroes/ (1000x1000 WebP): a custom mock shown first and largest
//   extra, extra_name = optional second custom mock (file in shops/shop-heroes/) and its label
// Re-running with the same shop name keeps its slug (links already sent stay valid) and updates the entry.
// Emails/cities are NOT stored in the repo; stdout prints shop,email,url so you can paste it into your mail merge.
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { SHOP_DESIGNS, SHOP_IMAGE_REV, SHOP_LINES } from "../lib/shop-designs.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const DATA = path.join(ROOT, "shops", "shop-pages.json");
const LIB = path.join(ROOT, "shops", "shop-design-library");
const HEROES = path.join(ROOT, "shops", "shop-heroes");
const BASE = "https://mopclothing.com/preview/";
const BANNED = /area\s*51|casino|hotel/i;

export function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((x) => x.trim() !== ""));
  const cols = head.map((h) => h.trim().toLowerCase());
  return body.map((r) => Object.fromEntries(cols.map((c, i) => [c, (r[i] ?? "").trim()])));
}

export function designsFor(lines) {
  const out = [];
  for (const w of lines.toLowerCase().split(/[;,|\s]+/).filter(Boolean)) {
    const keys = SHOP_LINES[w] ?? (SHOP_DESIGNS[w] ? [w] : null);
    if (!keys) throw new Error(`unknown line/design "${w}" (lines: ${Object.keys(SHOP_LINES).join(", ")}; designs: ${Object.keys(SHOP_DESIGNS).join(", ")})`);
    for (const k of keys) if (!out.includes(k)) out.push(k);
  }
  return out;
}

const kebab = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "") || "shop";

export function buildEntries(rows, existing = []) {
  const entries = [...existing]; const report = [];
  for (const r of rows) {
    if (!r.shop) continue;
    const designs = designsFor(r.lines_to_pitch || "characters;ufo");
    if (!designs.length) throw new Error(`${r.shop}: no designs`);
    const intro = r.hook || `A few of our designs we think would fit ${r.shop}.`;
    if (BANNED.test(intro) || BANNED.test(r.shop)) throw new Error(`${r.shop}: intro/shop name contains casino/hotel/Area 51 wording`);
    const old = entries.find((e) => e.shop.toLowerCase() === r.shop.toLowerCase());
    const entry = { slug: old?.slug ?? `${kebab(r.shop)}-${randomBytes(4).toString("hex")}`, shop: r.shop, intro, designs, ...(r.edition ? { edition: r.edition } : {}), ...(r.hero ? { hero: r.hero } : {}), ...(old?.six ? { six: true } : {}), ...(r.extra ? { extra: { file: r.extra, name: r.extra_name || "In the works" } } : {}) };
    if (old) entries[entries.indexOf(old)] = entry; else entries.push(entry);
    report.push({ ...r, slug: entry.slug });
  }
  return { entries, report };
}

export function copyImages(entries) {
  for (const e of entries) {
    const dir = path.join(ROOT, "public", "preview", e.slug); mkdirSync(dir, { recursive: true });
    for (const k of e.designs) {
      const src = path.join(LIB, `${k}.webp`);
      if (!existsSync(src)) throw new Error(`missing library image ${src}`);
      copyFileSync(src, path.join(dir, `${k}${SHOP_IMAGE_REV}.webp`));
    }
    for (const [file, out] of [[e.hero, e.six ? "hero-ivory-2" : "hero"], [e.extra?.file, "extra"]]) {
      if (!file) continue;
      const src = path.join(HEROES, file);
      if (!existsSync(src)) throw new Error(`missing hero image ${src}`);
      copyFileSync(src, path.join(dir, `${out}.webp`));
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const file = process.argv[2];
  if (!file) { console.error("usage: npm run shop-pages -- shops.csv"); process.exit(1); }
  const existing = existsSync(DATA) ? JSON.parse(readFileSync(DATA, "utf8")) : [];
  const { entries, report } = buildEntries(parseCsv(readFileSync(file, "utf8")), existing);
  writeFileSync(DATA, JSON.stringify(entries, null, 2) + "\n");
  copyImages(entries);
  console.error(`${report.length} shop page(s) written to shops/shop-pages.json (${entries.length} total). Now: npm test && build && deploy.`);
  console.log("shop,email,url");
  for (const r of report) console.log([r.shop, r.email ?? "", BASE + r.slug].map((x) => `"${x.replace(/"/g, '""')}"`).join(","));
}
