// Private gift pages: data, slugs, live designs and real sizes, the submit handler (email mocked), noindex.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { giftPages, giftDesign, getGiftPage } from "../lib/gift-pages.ts";
import { handleGift, CLAIMS_DIR, esc } from "../lib/gift-server.ts";
import { sitemapPaths } from "../lib/sitemap.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const SHINS = giftPages[0];

test("gift slugs end in 8 hex and are unique; every design is live, has a picture and sizes", () => {
  assert.equal(new Set(giftPages.map((g) => g.slug)).size, giftPages.length);
  for (const g of giftPages) {
    assert.match(g.slug, /^[a-z]+(-[a-z]+)*-[0-9a-f]{8}$/);
    assert.ok(g.others.length >= 4 && g.others.length <= 6);
    for (const k of [g.featured, ...g.others]) {
      const d = giftDesign(k)!;
      assert.ok(d && d.live, k);
      assert.ok(d.sizes.length > 0, k);
      assert.ok(existsSync(path.join(ROOT, "public", d.image)), d.image);
      assert.doesNotMatch(d.label + d.alt + d.image, /smok|alpaca/i);
    }
  }
});

test("The Shins: featured is the all-over shooting star", () => {
  assert.equal(SHINS.name, "The Shins");
  assert.equal(giftDesign(SHINS.featured)!.label, "Shooting Star All-Over Tee");
});

test("gift pages are noindex and not in the sitemap", () => {
  assert.match(readFileSync(path.join(ROOT, "next.config.ts"), "utf8"), /source: "\/gift\/:path\*"/);
  assert.match(readFileSync(path.join(ROOT, "app/gift/[slug]/page.tsx"), "utf8"), /index: false/);
  assert.ok(!sitemapPaths().some((p) => p.includes("gift")));
});

test("page copy has no dashes, prices or endorsement claims", () => {
  const src = readFileSync(path.join(ROOT, "app/gift/[slug]/page.tsx"), "utf8") + readFileSync(path.join(ROOT, "components/GiftForm.tsx"), "utf8");
  const strings = Array.from(src.matchAll(/>([^<>{}]{12,})</g), (m) => m[1]).join(" ");
  assert.doesNotMatch(strings, /[–—]/);
  assert.doesNotMatch(src, /custom made|endorse|\$\d/i);
});

const mk = () => {
  const sent: { subject: string; body: string; html: string }[] = [];
  const dir = mkdtempSync(path.join(tmpdir(), "gift-"));
  const logs: string[] = [];
  const deps = { dir, allow: () => true, notify: async (e: { subject: string; body: string; html: string }) => (sent.push(e), { ok: true }), log: (m: string) => logs.push(m) };
  return { sent, dir, logs, deps };
};
const good = { slug: SHINS.slug, design: SHINS.featured, size: "M", name: "Pat <b>Smith</b>", address: "1 Main St\nTown, CA 90000", note: "hi" };

test("a valid claim emails John once, escapes HTML, logs no address", async () => {
  const { sent, deps, logs } = mk();
  const r = await handleGift(good, { ip: "1" }, deps);
  assert.equal(r.status, 200);
  assert.equal(sent.length, 1);
  assert.match(sent[0].html, /&lt;b&gt;Smith/);
  assert.ok(!sent[0].html.includes("<b>Smith"));
  assert.ok(!sent[0].subject.includes("Pat"));
  assert.ok(!logs.join("\n").includes("Main St"));
});

test("second claim for the same page is refused; the marker holds no address", async () => {
  const { sent, deps, dir } = mk();
  await handleGift(good, { ip: "1" }, deps);
  const r = await handleGift(good, { ip: "1" }, deps);
  assert.equal(r.status, 409);
  assert.equal(sent.length, 1);
  assert.deepEqual(readdirSync(path.join(dir, CLAIMS_DIR)), [SHINS.slug]);
  assert.equal(readFileSync(path.join(dir, CLAIMS_DIR, SHINS.slug), "utf8"), "");
});

test("a failed send fails visibly and releases the claim", async () => {
  const { deps, dir } = mk();
  const r = await handleGift(good, { ip: "1" }, { ...deps, notify: async () => ({ ok: false, error: "x" }) });
  assert.equal(r.status, 502);
  assert.equal(r.body.ok, false);
  assert.deepEqual(readdirSync(path.join(dir, CLAIMS_DIR)), []);
  assert.equal((await handleGift(good, { ip: "1" }, deps)).status, 200);
});

test("validation: slug, design, size for that design, lengths, honeypot, rate limit", async () => {
  const { sent, deps } = mk();
  const run = (x: object, d = deps) => handleGift({ ...good, ...x }, { ip: "1" }, d);
  assert.equal((await run({ slug: "nope-00000000" })).status, 404);
  assert.equal((await run({ design: "pineapple" })).status, 400);
  assert.equal((await run({ size: "4XL" })).status, 400);
  assert.equal((await run({ name: "" })).status, 400);
  assert.equal((await run({ name: "x".repeat(81) })).status, 400);
  assert.equal((await run({ address: "short" })).status, 400);
  assert.equal((await run({ address: "x".repeat(301) })).status, 400);
  assert.equal((await run({ note: "x".repeat(501) })).status, 400);
  assert.equal((await run({ website: "spam.com" })).status, 200);
  assert.equal((await run({}, { ...deps, allow: () => false })).status, 429);
  assert.equal(sent.length, 0);
  // a size only one design has is refused on another (classic tees stop at 2XL, all-overs start at XS)
  assert.equal((await run({ design: "rabbit-navy", size: "XS" })).status, 400);
  assert.equal((await run({ design: "rabbit-navy", size: "S" })).status, 200);
});

test("esc escapes the five HTML characters", () => assert.equal(esc(`<&>"'`), "&lt;&amp;&gt;&quot;&#39;"));
test("getGiftPage is exact", () => assert.equal(getGiftPage("the-shins"), null));

test("the thank-you state carries John's note, and the form state does not", () => {
  const src = readFileSync(path.join(ROOT, "components/GiftForm.tsx"), "utf8");
  const [form, thanks] = [src.slice(src.indexOf("return (\n    <>")), src.slice(src.indexOf("if (done)"), src.indexOf("return (\n    <>"))];
  assert.match(thanks, /make a shirt together, I&apos;d love to send you some ideas/);
  assert.doesNotMatch(form, /make a shirt together/);
});

test("an optional second pick is offered and accepted, and the page copy is first person", async () => {
  const page = { slug: "test-band-00000000", name: "Test Band", featured: "star-allover" as const, second: "rabbit-navy" as const, others: ["milky-way-allover" as const] };
  giftPages.push(page);
  try {
    const { deps } = mk();
    assert.equal((await handleGift({ ...good, slug: page.slug, design: "rabbit-navy", size: "S" }, { ip: "1" }, deps)).status, 200);
    // a design not on that page is refused
    assert.equal((await handleGift({ ...good, slug: page.slug, design: "otter-allover" }, { ip: "1" }, mk().deps)).status, 400);
  } finally {
    giftPages.pop();
  }
  const src = readFileSync(path.join(ROOT, "components/GiftForm.tsx"), "utf8");
  for (const s of ["I make shirts in LA", "I picked this one for you", "No purchase, no post needed.", "is on the list", "John, MOP Clothing"]) assert.ok(src.includes(s), s);
  assert.match(readFileSync(path.join(ROOT, "components/BagButton.tsx"), "utf8"), /startsWith\("\/gift\/"\)/);
});
