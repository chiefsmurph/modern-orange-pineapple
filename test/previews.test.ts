// Private preview pages (lib/previews.ts, app/preview/[slug]): unguessable slugs, images on disk,
// never indexed, and the town exclusives never name a trademark.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { getPreview, previews } from "../lib/previews.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

test("every preview slug ends in 8 random hex characters and is unique", () => {
  const slugs = previews.map((p) => p.slug);
  for (const s of slugs) assert.match(s, /^[a-z]+(-[a-z]+)*-[0-9a-f]{8}$/, s);
  assert.equal(new Set(slugs).size, slugs.length);
});

test("every preview image is a WebP in public/preview/<slug>/, at most 300 KB", () => {
  for (const p of previews) {
    for (const g of [...p.gallery, ...(p.sketch ?? []), ...(p.options ?? []).flatMap((o) => o.images)]) {
      assert.ok(g.src.startsWith(`/preview/${p.slug}/`) && g.src.endsWith(".webp"), g.src);
      const file = path.join(ROOT, "public", g.src);
      assert.ok(existsSync(file), g.src);
      assert.ok(statSync(file).size <= 300 * 1024, `${g.src} is over 300 KB`);
    }
  }
});

test("preview pages and their images are sent noindex", () => {
  const cfg = readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
  assert.match(cfg, /source: "\/preview\/:path\*"/);
  assert.match(cfg, /X-Robots-Tag", value: "noindex, nofollow"/);
});

test("town previews: Oceanside + Carlsbad, each shirt shown front and back, plus the bunny close-up", () => {
  const shirts: Record<string, string[]> = {
    "oceanside-9636b198": ["pier", "harbor"],
    "carlsbad-8d9b6e95": ["lagoon", "ranunculus", "arch"],
  };
  for (const [slug, names] of Object.entries(shirts)) {
    const p = getPreview(slug);
    assert.ok(p, slug);
    assert.equal(p.design, undefined); // store/town previews credit no artist design
    const files = p.gallery.map((g) => path.basename(g.src, ".webp"));
    assert.equal(files[0], "set");
    for (const n of names) {
      assert.ok(files.includes(`${n}-front`), `${slug} ${n}-front`);
      assert.ok(files.includes(`${n}-back`), `${slug} ${n}-back`);
    }
    assert.ok(files.includes("bunny-closeup"));
  }
  assert.match(getPreview("oceanside-9636b198")!.line, /“Oceanside, CA”/);
  assert.match(getPreview("carlsbad-8d9b6e95")!.line, /“Carlsbad, CA”/);
});

// The same design, two versions (10/13): every town design shows as an all-over AND a basic tee
// (chest print on a Comfort Colors 1717), one design per page side by side, one worn shot per page.
const BASIC_COLOURS = ["Ivory", "Butter", "Lagoon Blue", "Washed Denim", "Blue Jean", "Grey", "Bay", "Blossom"];
const TOWN_DESIGNS: Record<string, { name: string; file: string }[]> = {
  "oceanside-9636b198": [
    { name: "Pelican on the Pier", file: "pier" },
    { name: "Harbor Sunset", file: "harbor" },
  ],
  "carlsbad-8d9b6e95": [
    { name: "Lagoon Life", file: "lagoon" },
    { name: "Ranunculus Hills", file: "ranunculus" },
    { name: "Pelican under the Arch", file: "arch" },
  ],
};

test("town previews: every design comes all-over and basic, and the intro says so", () => {
  for (const [slug, designs] of Object.entries(TOWN_DESIGNS)) {
    const p = getPreview(slug)!;
    assert.match(p.line, /every design comes as an all-over/i, slug);
    assert.match(p.line, /lower-priced basic tee/, slug);
    const files = p.gallery.map((g) => path.basename(g.src, ".webp"));
    assert.ok(files.some((f) => f.endsWith("-versions")), `${slug}: an all-over vs basic image`);
    assert.ok(files.some((f) => f.endsWith("-worn")), `${slug}: a worn basic`);
    for (const d of designs) {
      const front = p.gallery.find((g) => g.src.endsWith(`/${d.file}-front.webp`))!;
      assert.match(front.caption, /all-over/, `${slug} ${d.file}-front`);
      const basics = p.gallery.filter((g) => path.basename(g.src).startsWith(`${d.file}-basic-`));
      assert.ok(basics.length >= 1, `${slug}: ${d.file} has a basic tee`);
      // a basic that reuses the all-over's photo keeps its credit
      const credit = front.caption.match(/photo: .*$/)?.[0];
      for (const b of basics) {
        assert.ok(b.caption.startsWith(`${d.name} · basic tee · `), b.caption);
        const colour = b.caption.split(" · ")[2].replace(/, worn$/, "");
        assert.ok(BASIC_COLOURS.includes(colour), `${b.src}: colour "${colour}"`);
        assert.equal(b.width, 1000);
        assert.equal(b.height, 991);
        if (credit) assert.ok(b.caption.endsWith(credit), `${b.src} keeps "${credit}"`);
        if (d.file === "lagoon") assert.match(b.caption, /egret artwork in progress/i);
        if (/concept/i.test(front.caption)) assert.match(b.caption, /concept/i, b.src);
      }
    }
  }
});

test("town previews show no prices (the basic's wholesale isn't set yet)", () => {
  for (const slug of Object.keys(TOWN_DESIGNS)) {
    const p = getPreview(slug)!;
    const text = [p.headline, p.line, ...p.gallery.flatMap((g) => [g.alt, g.caption])].join("\n");
    assert.doesNotMatch(text, /\$|€|£|\bUSD\b|\bdollars?\b|\bwholesale\b|\bmsrp\b|\d+(\.\d\d)?\s*(each|per)\b/i, slug);
  }
});

test("town previews say which shirts are still concepts (the egret isn't drawn yet)", () => {
  const c = getPreview("carlsbad-8d9b6e95")!;
  const lagoon = c.gallery.find((g) => g.src.endsWith("/lagoon-front.webp"))!;
  assert.match(lagoon.caption, /concept/i);
  assert.match(lagoon.caption, /egret artwork in progress/i);
  assert.match(c.line, /egret is still being drawn/);
  const arch = c.gallery.find((g) => g.src.endsWith("/arch-front.webp"))!;
  assert.match(arch.caption, /concept/i);
  const pier = getPreview("oceanside-9636b198")!.gallery.find((g) => g.src.endsWith("/pier-front.webp"))!;
  assert.match(pier.caption, /concept/i);
});

test("no preview names a trademark or business (outreach research 10/13)", () => {
  const banned = [/flower fields/i, /carlsbad ranch/i, /tecolote/i, /scripps/i, /o['’]side/i, /ruby['’]?s/i,
    /top gun/i, /legoland/i, /junior seau/i, /sealebrities/i, /longest pier/i, /taylormade/i];
  for (const p of previews) {
    const text = [p.headline, p.line, ...p.gallery.flatMap((g) => [g.alt, g.caption])].join("\n");
    for (const b of banned) assert.doesNotMatch(text, b, `${p.slug}: ${b}`);
  }
});

test("Morro Bay pitch: Classic Tees ($12) first, All-Over Premium ($24) second, prices shown, MOP Clothing brand", () => {
  const p = getPreview("morro-bay-0b7d6793")!;
  assert.deepEqual(p.options!.map((o) => o.name), ["Morro Rock + Otter tee", "Curious Otter tee", "Morro Rock tee", "Curious Otter", "Morro Rock", "Morro Rock \u00b7 Harbor"]);
  for (const o of p.options!) {
    assert.match(o.wholesale, /^\$\d+$/);
    assert.match(o.retail, /^\$\d+(\.\d\d)?(\u2013\$\d+)?$/);
    assert.ok(o.images.length >= 1, o.name);
  }
  const [classic, premium] = [p.options!.slice(0, 3), p.options!.slice(3)];
  for (const o of classic) assert.deepEqual([o.wholesale, o.retail], ["$12", "$24\u2013$31"], o.name);
  for (const o of premium) assert.deepEqual([o.wholesale, o.retail], ["$24", "$45\u2013$54"], o.name);
  assert.equal(p.options![0].section?.title, "Simple Tees: $12 wholesale");
  assert.equal(p.options![3].section?.title, "All-Overs: $24 wholesale");
  assert.equal(p.line, "Start with Classic Tees at $12. All-overs are the premium display option.");
  assert.match(JSON.stringify(p), /Vanessa Kay \(CC BY 3\.0\)/);
  assert.equal(p.layout, "simple");
  assert.equal(p.options![0].simpleCount, undefined);
  assert.equal(p.options![0].simpleColors, "Black \u00b7 Natural");
  assert.match(p.credit!, /Vanessa Kay \(CC BY 3\.0\)/);
  assert.match(p.terms!, /Sizes S–2XL, 3XL available/);
  assert.doesNotMatch(JSON.stringify(p), /minimum|exclusive|not sold online|only for/i);
  const page = readFileSync(path.join(ROOT, "app/preview/[slug]/page.tsx"), "utf8");
  assert.doesNotMatch(page, /Modern Orange Pineapple/);
});

test("shop pages: simple layout, own items only, UFO shop switch, prices in the section header", () => {
  const names = (slug: string) => getPreview(slug)!.options!.map((o) => o.name);
  assert.deepEqual(names("desert-mischief-d20d01d7"), ["Mid-Mod Postcard"]);
  assert.deepEqual(names("ps-homeboys-2fd4ef04"), ["Pool Day", "70s Stripes"]);
  assert.ok(names("palm-springs-adfc8506").includes("Pool Day"));
  assert.ok(!names("desert-e6215eaa").includes("Pool Day"));
  for (const slug of ["desert-mischief-d20d01d7", "ps-homeboys-2fd4ef04", "boss-dog-e66a70da", "music-heals-7bbfa550", "palm-springs-adfc8506", "desert-e6215eaa"]) {
    const p = getPreview(slug)!;
    assert.equal(p.layout, "simple");
    assert.match(p.headline, /^MOP Clothing · /);
    // Desert Mischief and Music Heals keep their agreed terms; everyone else sees the new $15 price (John 12/30)
    if (/^(desert-mischief|music-heals)-/.test(slug)) {
      assert.match(p.options![0].section!.title, /\$12 wholesale · \$15 consignment/);
      assert.equal(p.options![0].section!.sub, "Suggested retail $24\u2013$31");
      for (const o of p.options!) assert.equal(o.wholesale, "$12");
    } else {
      assert.equal(p.options![0].section!.title, "Simple Tees: $15 each, shipping included");
      assert.equal(p.options![0].section!.sub, "Suggested retail $28");
      for (const o of p.options!) assert.equal(o.wholesale, "$15");
      assert.doesNotMatch(JSON.stringify(p.options), /\$12\b/);
    }
    assert.equal(p.options!.filter((o) => o.section).length, 1);
    assert.match(p.credit!, /john@mopclothing\.com/);
  }
  assert.deepEqual(names("boss-dog-e66a70da"), ["Pelican", "Shooting Star", "UFO Floatie Abduction", "UFO Desert Visitors Palm Springs"]);
  assert.deepEqual(names("music-heals-7bbfa550"), ["Rabbit", "Big Alpaca", "UFO Desert Visitors Palm Springs"]);
});

test("las vegas page: UFO tees first, all-overs $24, no Las Vegas/casino wording in designs", () => {
  const p = getPreview("las-vegas-5c1e9a47")!;
  assert.equal(p.layout, "simple");
  assert.equal(p.headline, "MOP for Las Vegas");
  assert.deepEqual(p.options!.map((o) => o.name), ["UFO Desert Visitors", "UFO Floatie Abduction", "Joshua Tree UFO Tortoise", "Rabbit", "Space Alpaca All-Over", "Shooting Star All-Over", "Crooner Rabbit", "Red Rock Alpaca", "Night City UFO"]);
  assert.equal(p.options!.filter((o) => o.section).length, 3);
  assert.match(p.credit!, /BLM Nevada \(CC BY 2\.0\)/);
  assert.equal(p.options![4].wholesale, "$24");
  assert.match(p.credit!, /john@mopclothing\.com/);
  assert.doesNotMatch(p.options!.flatMap((o) => [o.name, o.line, ...o.images.flatMap((i) => [i.alt, i.caption])]).join(" "), /vegas|casino|hotel/i);
});

// Data-driven shop pages (shops/shop-pages.json via scripts/gen-shop-pages.mjs)
import shopEntries from "../shops/shop-pages.json" with { type: "json" };
import { parseCsv, designsFor, buildEntries } from "../scripts/gen-shop-pages.mjs";

const BANNED_WORDS = /casino|hotel|area\s*51|bellagio|caesars|\bmgm\b|venetian|wynn|luxor|stratosphere|flamingo|mirage|cosmopolitan|excalibur|mandalay|circus circus|golden nugget/i;

test("data-driven shop pages: headline, pricing, contact, noindex, no casino/hotel/Area 51 anywhere", () => {
  assert.ok(shopEntries.length >= 4);
  const cfg = readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
  assert.match(cfg, /X-Robots-Tag", value: "noindex, nofollow"/);
  for (const e of shopEntries) {
    const p = getPreview(e.slug)!;
    assert.ok(p, e.slug);
    assert.equal(p.layout, "simple");
    assert.equal(p.headline, `MOP × ${e.shop}`);
    assert.equal(p.line, e.intro);
    assert.match(p.credit!, /john@mopclothing\.com/);
    assert.deepEqual(new Set(p.options!.map((o) => o.name)).size, e.designs.length);
    for (const o of p.options!) {
      const l3 = p.options!.some((x) => /custom concept/.test(x.tier!)); // L3 Oasis: whole page stays at its $12 quote
      if (l3 && o.tier!.startsWith("Classic tee")) assert.equal(o.wholesale, "$12");
      else if (o.tier!.startsWith("Classic tee")) assert.equal(o.wholesale, "$15");
      else assert.equal(o.wholesale, "$24");
    }
    const tees = p.options!.find((o) => o.section?.title.startsWith("Simple Tees"));
    if (tees) assert.equal(tees.section!.title, p.options!.some((x) => /custom concept/.test(x.tier!)) ? "Simple Tees: $12 wholesale \u00b7 $15 consignment" : "Simple Tees: $15 each, shipping included");
    const text = [p.headline, p.line, p.terms ?? "", p.credit ?? "", ...p.options!.flatMap((o) => [o.name, o.line, o.tier ?? "", ...o.images.flatMap((i) => [i.alt, i.caption])])].join(" ");
    assert.doesNotMatch(text, BANNED_WORDS, e.slug);
  }
  assert.doesNotMatch(readFileSync(path.join(ROOT, "lib/previews.ts"), "utf8").match(/export const shopPageFromEntry[\s\S]*?previews\.push/)![0], /Area 51/i);
});

test("the four first shop pages: order, UFO-only Outpost 51 with its edition line", () => {
  const by = (shop: string) => getPreview(shopEntries.find((e) => e.shop === shop)!.slug)!;
  const names = (shop: string) => by(shop).options!.map((o) => o.name);
  assert.deepEqual(names("Outpost 51 Alien Museum").sort(), ["Joshua Tree UFO Tortoise", "Night City UFO", "UFO Desert Visitors", "UFO Floatie Abduction"]);
  assert.match(by("Outpost 51 Alien Museum").terms!, /Your own Outpost 51 edition/);
  assert.equal(by("Nightmare Toys").terms, undefined);
  assert.equal(names("Recycled Propaganda")[0], "Crooner Rabbit");
  assert.equal(names("Fergusons Downtown / The Gather House")[0], "UFO Desert Visitors");
  assert.match(by("Recycled Propaganda").credit!, /BLM Nevada \(CC BY 2\.0\)/);
});

test("CSV -> shop entries: columns, line shorthand, stable slug on re-run, banned words refused", () => {
  const csv = 'shop,city,state,email,lines_to_pitch,hook\n"Acme, Co",X,NV,a@b.c,ufo;rabbit,"Hi ""there"""\n';
  const rows = parseCsv(csv);
  assert.equal(rows[0].shop, "Acme, Co");
  assert.equal(rows[0].hook, 'Hi "there"');
  assert.deepEqual(designsFor("rabbit ufo").slice(0, 2), ["rabbit", "desert-visitors"]);
  assert.throws(() => designsFor("nope"));
  const a = buildEntries(rows);
  assert.match(a.entries[0].slug, /^acme-co-[0-9a-f]{8}$/);
  assert.equal(a.entries[0].intro, 'Hi "there"');
  const b = buildEntries(rows, a.entries);
  assert.equal(b.entries.length, 1);
  assert.equal(b.entries[0].slug, a.entries[0].slug);
  assert.throws(() => buildEntries([{ shop: "X", lines_to_pitch: "ufo", hook: "near the casino" }]));
});

test("artists preview: star, pelican (JCM), anonymous alpaca, beanie in order; the alpaca artist is never named", async () => {
  const { SHOW_PELICAN_SECTION } = await import("../lib/previews.ts");
  const { artists, creditText, designs } = await import("../lib/artists.ts");
  const p = getPreview("artists-4f1d6451");
  assert.ok(p?.artistSections);
  assert.equal(SHOW_PELICAN_SECTION, true);
  assert.deepEqual(p.artistSections.map((s) => s.title), [
    "Sunshine Austina",
    "JCM",
    "An artist who asked to stay anonymous",
    "Janette Garcia",
  ]);
  for (const s of p.artistSections) {
    if (s.title === "JCM") assert.equal(s.royalty, "A royalty of $1.50 is set aside for JCM on every item that carries the pelican.");
    else assert.match(s.royalty ?? "", /\$1\.50/);
  }
  assert.doesNotMatch(JSON.stringify(p), /—/);
  // the alpaca artist asked to stay anonymous: the registry holds only allow-listed keys (a neutral id, no name)
  assert.deepEqual(Object.keys(artists).sort(), ["alpaca-artist", "janette-garcia", "mop", "sunshine-austina"]);
  assert.equal(artists["alpaca-artist"].name, "an artist who prefers to stay anonymous");
  assert.equal(creditText(designs["smoking-alpaca"]), "Original sketch by an artist who prefers to stay anonymous, Colour & design by MOP");
  assert.equal(p.artistSections.find((s) => s.piece === "The alpaca")?.royalty, "A royalty of $1.50 is set aside for the artist on every item that carries the alpaca.");
  // JCM has no registry entry (it would start accruing royalties)
  assert.equal(Object.keys(artists).some((k) => /jcm/i.test(k)), false);
});

test("royalty accrual does not depend on the artists registry: an alpaca item still accrues $1.50 to the same ledger key", async () => {
  const { royaltyRows, rulesFor } = await import("../lib/orders/royalties.ts");
  const rules = rulesFor("alpaca-tank");
  assert.deepEqual(rules.map((r) => [r.artist, r.perItem]), [["austin", 1.5]]);
  const rec = { session_id: "s", order_ref: "mop-x", items: [{ slug: "alpaca-tank", qty: 2, opts: {} }] } as never;
  assert.deepEqual(royaltyRows(rec, "2026-12-06T00:00:00Z", {}).map((r) => [r.artist, r.amount]), [["austin", 3]]);
});

test("custom-hero shop pages: own mock first, price line, 3-4 tee designs, unlisted, older pages unchanged", async () => {
  const { existsSync } = await import("node:fs");
  const { sitemapPaths } = await import("../lib/sitemap.ts");
  const heroes = shopEntries.filter((e: { hero?: string }) => e.hero);
  assert.equal(heroes.length, 21);
  for (const e of heroes as { slug: string; shop: string; hero: string; six?: boolean; designs: string[]; extra?: { name: string } }[]) {
    const p = getPreview(e.slug)!;
    assert.equal(p.hero!.caption, `An idea for ${e.shop}`);
    assert.ok(existsSync(path.join(ROOT, "public/preview", e.slug, e.six ? "hero-ivory-2.webp" : "hero.webp")));
    assert.ok(e.designs.length >= 3 && e.designs.length <= 4, e.shop);
    if (e.six) assert.match(p.terms!, /made just for .*6 shirts with your name.*\$120, shipping included.*\$20 each.*\$40.*nothing is printed until you okay the design and your name on it.*john@mopclothing\.com/i);
    else assert.match(p.terms!, /12 shirts for \$180, shipping included.*\$15 each\. 4 have .* on them.*two of our other designs.*\$28.*30 days.*swap.*nothing is printed until you like the design.*john@mopclothing\.com/i);
    assert.doesNotMatch(p.terms!, /wholesale|\$25|\$12\b|consign/i);
    assert.equal(p.offer, true);
    assert.doesNotMatch(JSON.stringify(p.options!.map((o) => [o.section, o.tier])), /wholesale|\$12|\$25/i);
    assert.doesNotMatch([p.line, p.terms, p.hero!.alt].join(" "), /—|–|already carry/);
    assert.ok(!sitemapPaths().some((x) => x.includes(e.slug)));
  }
  assert.equal(heroes.filter((e: { six?: boolean }) => e.six).length, 18);
  const cove = heroes.find((e: { shop: string }) => e.shop === "Pelican Cove Inn") as { slug: string };
  assert.equal(getPreview(cove.slug)!.inWorks!.caption, "Carlsbad, in the works");
  for (const e of shopEntries.filter((x: { hero?: string }) => !x.hero)) assert.equal(getPreview((e as { slug: string }).slug)!.hero, undefined);
});

test("shop pages show the current shirts (John 12/29): no retired design, new file names, Milky Way credit, no town on the wrong shop", () => {
  const items = previews.filter((p) => p.layout === "simple" && p.slug !== "morro-bay-0b7d6793");
  for (const p of items) {
    for (const i of p.options!.flatMap((o) => o.images)) {
      assert.match(i.src, /-r6\.webp$/, i.src);
      assert.doesNotMatch(i.src, /\/(star|alpaca-allover|pelican-allover|orbital-sunset-allover)-r6/);
    }
    const names = p.options!.map((o) => o.name).join("|");
    if (/Milky Way/.test(names)) assert.match(p.credit!, /ESO\/B\. Tafreshi .*CC BY 4\.0/, p.slug);
    if (/desert-mischief|homeboys|boss-dog|music-heals|palm-springs|l-oasis/.test(p.slug)) assert.doesNotMatch(names, /Joshua Tree/, p.slug);
    if (/jt-trading|hey-there|mojave|coyote|desert-nest/.test(p.slug)) assert.doesNotMatch(names, /Palm Springs/, p.slug);
  }
});
