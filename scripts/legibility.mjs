// Standing rule (John 12/28): no shirt colour is offered if any of the print is hard to read on it.
// Reads the flat front photo: finds the shirt colour, then every separate piece of the print (a letter is a piece),
// and measures its contrast against the shirt (WCAG ratio). Used by test/legibility.test.ts on every colour we sell.
//   node scripts/legibility.mjs <flat-front.png|webp|jpg> [...]
// It cannot see a piece that is the same colour as the shirt: always look at the photo too.
import sharp from "sharp";
import { pathToFileURL } from "node:url";

export const MIN_CONTRAST = 1.6; // orange or teal lettering on Light Gold measures under this
const N = 1000;
const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const lab = (r, g, b) => {
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};

export async function legibility(file) {
  const { data } = await sharp(file).flatten({ background: "#fff" }).resize(N, N, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const [X0, X1, Y0, Y1] = [270, 730, 200, 880];
  const at = (x, y) => { const i = (y * N + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  // shirt colour: the most common colour on the torso
  const bins = new Map();
  for (let y = Y0; y < Y1; y += 2) for (let x = X0; x < X1; x += 2) { const k = at(x, y).map((v) => v >> 4).join(); bins.set(k, (bins.get(k) ?? 0) + 1); }
  const top = [...bins].sort((a, b) => b[1] - a[1])[0][0];
  const own = []; for (let y = Y0; y < Y1; y += 2) for (let x = X0; x < X1; x += 2) { const p = at(x, y); if (p.map((v) => v >> 4).join() === top) own.push(p); }
  const shirt = [0, 1, 2].map((c) => own.map((p) => p[c]).sort((a, b) => a - b)[own.length >> 1]);
  const sLab = lab(...shirt), sLum = lum(...shirt);
  const W = X1 - X0, H = Y1 - Y0, ink = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const l = lab(...at(x + X0, y + Y0)); if (Math.hypot(l[0] - sLab[0], l[1] - sLab[1], l[2] - sLab[2]) > 18) ink[y * W + x] = 1; }
  const seen = new Uint8Array(W * H), weak = [], pieces = [];
  for (let s = 0; s < W * H; s++) {
    if (!ink[s] || seen[s]) continue;
    const px = [s]; seen[s] = 1;
    for (let q = 0; q < px.length; q++) {
      const p = px[q], x = p % W;
      for (const n of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (n >= 0 && n < W * H && ink[n] && !seen[n]) { seen[n] = 1; px.push(n); }
    }
    if (px.length < 40) continue; // specks
    // the colour a reader sees against the shirt: the piece's edge, a few pixels in (past the blur); a thin letter is all edge
    const inP = new Set(px); const near = px.filter((p) => { for (const d of [5, -5, 5 * W, -5 * W]) if (!inP.has(p + d)) return true; return false; });
    const r = near.map((p) => ratio(lum(...at((p % W) + X0, ((p / W) | 0) + Y0)), sLum)).sort((a, b) => a - b);
    const c = r[Math.floor(r.length * 0.75)], xs = px.map((p) => p % W), ys = px.map((p) => (p / W) | 0);
    const piece = { contrast: +c.toFixed(2), area: px.length, x: Math.min(...xs) + X0, y: Math.min(...ys) + Y0, w: Math.max(...xs) - Math.min(...xs) + 1, h: Math.max(...ys) - Math.min(...ys) + 1 };
    pieces.push(piece); if (c < MIN_CONTRAST) weak.push(piece);
  }
  // lettering = three or more weak pieces of about the same height on one line. Loose weak pieces (little stars, a badge) are only reported.
  const weakText = weak.filter((a) => weak.filter((b) => Math.abs(a.y + a.h - b.y - b.h) <= 5 && Math.abs(a.h - b.h) <= 0.3 * Math.max(a.h, b.h)).length >= 3);
  return { shirt, pieces, weak, weakText };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  for (const f of process.argv.slice(2)) {
    const r = await legibility(f);
    console.log(`${r.weakText.length ? "HARD TO READ" : "ok          "} ${f.split("/").slice(-2).join("/")} shirt rgb(${r.shirt}) pieces ${r.pieces.length} weak ${r.weak.length} lowest ${Math.min(...r.pieces.map((p) => p.contrast))}`);
    for (const w of r.weak.slice(0, 6)) console.log("     ", JSON.stringify(w));
  }
}
