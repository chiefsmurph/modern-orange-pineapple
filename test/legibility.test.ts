// Standing rule (John 12/28): check every shirt colour we allow, and never offer one where any lettering is hard to read.
import { test } from "node:test";
import assert from "node:assert/strict";
import legacy, { getProductImages } from "../public/products.ts";
import { places } from "../lib/places.ts";
import { legibility } from "../scripts/legibility.mjs";

const pub = (src: string) => new URL(`../public${src}`, import.meta.url).pathname;

test("the check catches the two that started the rule: orange lettering on Light Gold", async () => {
  for (const f of ["palm-springs-gold", "joshua-tree-gold"]) {
    const r: { weakText: unknown[] } = await legibility(new URL(`./fixtures/legibility/${f}.jpg`, import.meta.url).pathname);
    assert.ok(r.weakText.length >= 5, `${f}: ${r.weakText.length}`);
  }
});

test("every colour and text of every Classic Tee has readable lettering", { timeout: 120_000 }, async () => {
  const shots = new Map<string, string>();
  for (const p of legacy.products.filter((x) => x.collection === "classic-tees" && !x.retired)) {
    const sets: [string, string[]][] = p.textImages
      ? Object.entries(p.textImages)
      : (p.options.color ?? ["the only colour"]).map((c) => [c, getProductImages(p, p.options.color ? c : undefined)]);
    for (const [name, images] of sets) {
      const flat = images.find((i) => !/model|real/.test(i));
      assert.ok(flat, `${p.id} ${name}: needs a flat front photo, so its lettering can be checked`);
      shots.set(`${p.id} ${name}`, flat!);
    }
  }
  for (const c of places) for (const it of c.items.filter((i) => i.kind === "classic")) shots.set(`${c.slug} ${it.id}`, (it.images.find((i) => !/model/.test(i.src)) ?? it.images[0]).src);
  assert.ok(shots.size > 20);
  const bad: string[] = [];
  for (const [name, src] of Array.from(shots)) { const r: { weakText: unknown[] } = await legibility(pub(src)); if (r.weakText.length) bad.push(`${name}: ${r.weakText.length} letters under contrast (${src})`); }
  assert.deepEqual(bad, []);
});
