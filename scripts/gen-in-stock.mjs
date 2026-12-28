// Regenerates lib/in-stock.generated.json (what the home page shows as "In stock")
// from John's inventory sheet. Run by hand after the sheet changes, then commit the output:
//   npm run in-stock            (reads ~/Documents/MOP/inventory/inventory.csv, read only)
//   npm run in-stock -- path/to/inventory.csv
// Only public fields are written: design, colour, sizes with counts, the site product it
// maps to and a site photo. Never ids, reg codes, locations, notes or people.
// Counted: status in_stock only, and not a row whose existence is in doubt
// (location "car (unconfirmed)" / "with John", or notes saying not found / whereabouts unknown).
// `new: true` on a DESIGNS entry shows a small "New" label and lists the card first in its section;
// delete the flag and re-run to switch it off.
// A design with no entry in DESIGNS below is skipped and listed, so new stock never shows by accident.
import { readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const csvPath = process.argv[2] || path.join(os.homedir(), "Documents/MOP/inventory/inventory.csv");
const out = path.resolve(import.meta.dirname, "../lib/in-stock.generated.json");

// Design (as written in the sheet) -> where it shows. `slug` = existing site product (price and link
// come from it); without a slug the card has no price and no link until John gives a price.
// `image` must be a site photo. `blank` limits the entry to a blank (Gildan 5000 = classics).
const DESIGNS = {
  "UFO Floatie Abduction Alpaca Classic Tee": { section: "classics", slug: "classic-ufo-floatie-alpaca-tee", name: "UFO Floatie Abduction Alpaca", image: "/images/classic-ufo-floatie-alpaca-tee/front.webp" },
  "Palm Springs UFO Floatie Abduction Alpaca Classic Tee": { section: "classics", slug: "classic-ufo-floatie-alpaca-tee", name: "UFO Floatie Abduction Alpaca", image: "/images/classic-ufo-floatie-alpaca-tee/front.webp" },
  "Supersize Alpaca - Black (logo back)": { section: "allovers", slug: "supersize-alpaca-tee", linkColor: "Black", name: "Supersize Alpaca", color: "Black", image: "/images/supersize-alpaca-tee/black-real-front.webp" },
  "Pelican on Sky All-Over (handmade)": { section: "allovers", name: "Pelican on Sky", color: "Sky print", image: "/images/catalog/day-all-over/classic-flat.4b1a6c1b.webp" },
};

const parse = (text) => {
  const rows = [];
  let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
    else if (c !== "\r") f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
};

const DOUBT_LOC = /unconfirmed|with john/i;
const DOUBT_NOTE = /not found|whereabouts unknown|unknown/i;
const ORDER = ["XXS", "XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"];

const rows = parse(readFileSync(csvPath, "utf8")).filter((r) => r.status === "in_stock");
const groups = new Map();
const doubtful = [], unmapped = [];
for (const r of rows) {
  if (DOUBT_LOC.test(r.location) || DOUBT_NOTE.test(r.notes)) { doubtful.push(`${r.id} ${r.design} ${r.color} ${r.size}`); continue; }
  const d = DESIGNS[r.design];
  if (!d) { unmapped.push(`${r.id} ${r.design} ${r.color} ${r.size}`); continue; }
  const color = d.color ?? r.color;
  const key = `${d.section}|${d.name}|${color}`;
  const g = groups.get(key) ?? { section: d.section, ...(d.new ? { new: true } : {}), name: d.name, color, slug: d.slug, linkColor: d.linkColor, image: d.image, sizes: {} };
  g.sizes[r.size] = (g.sizes[r.size] ?? 0) + 1;
  groups.set(key, g);
}
const items = [...groups.values()].map((g) => {
  const { sizes, ...rest } = g;
  return {
    ...Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined)),
    sizes: Object.keys(sizes).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).map((size) => ({ size, qty: sizes[size] })),
  };
});
writeFileSync(out, JSON.stringify({ items }, null, 2) + "\n");
console.log(`wrote ${items.length} card(s) to ${out}`);
if (doubtful.length) console.log("skipped (existence in doubt):\n  " + doubtful.join("\n  "));
if (unmapped.length) console.log("skipped (no entry in DESIGNS, e.g. crop tops, other colours):\n  " + unmapped.join("\n  "));
