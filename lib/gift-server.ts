// POST /api/gift: validate, claim the page once, email John. The address is never stored or logged:
// the only thing kept is an empty marker file named after the page's slug (so a page can be used once).
import { promises as fs } from "node:fs";
import path from "node:path";
import { getGiftPage, giftDesign, LIMITS } from "./gift-pages.ts";

export const CLAIMS_DIR = "gift-claims";

export type GiftInput = { slug?: unknown; design?: unknown; size?: unknown; name?: unknown; address?: unknown; note?: unknown; website?: unknown };
export type GiftDeps = {
  dir: string;
  allow: (ip: string) => boolean;
  notify: (email: { subject: string; body: string; html: string }) => Promise<{ ok: boolean; error?: string }>;
  log: (msg: string) => void;
};
export type GiftResult = { status: number; body: { ok: boolean; error?: string; field?: string } };

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
// strip control characters (keep newlines when asked), trim
const clean = (v: unknown, multiline: boolean) =>
  typeof v === "string" ? v.replace(multiline ? /[\u0000-\u0009\u000b\u000c\u000e-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, "").trim() : "";

export async function handleGift(input: GiftInput, req: { ip: string }, deps: GiftDeps): Promise<GiftResult> {
  if (!deps.allow(req.ip)) return { status: 429, body: { ok: false, error: "Too many tries. Please wait a few minutes and try again." } };
  // honeypot: looks like a normal thank-you, nothing claimed or sent
  if (typeof input.website === "string" && input.website.trim()) return { status: 200, body: { ok: true } };

  const page = typeof input.slug === "string" ? getGiftPage(input.slug) : null;
  if (!page) return { status: 404, body: { ok: false, error: "This page was not found." } };
  const allowed = [page.featured, ...(page.second ? [page.second] : []), ...page.others];
  const design = typeof input.design === "string" && allowed.includes(input.design as never) ? giftDesign(input.design) : null;
  if (!design || !design.live) return { status: 400, body: { ok: false, field: "design", error: "Please pick one of the shirts shown." } };
  const size = typeof input.size === "string" && design.sizes.includes(input.size) ? input.size : null;
  if (!size) return { status: 400, body: { ok: false, field: "size", error: "Please pick a size." } };
  const name = clean(input.name, false);
  if (!name || name.length > LIMITS.name) return { status: 400, body: { ok: false, field: "name", error: `Please enter a name (up to ${LIMITS.name} characters).` } };
  const address = clean(input.address, true);
  if (address.length < 10 || address.length > LIMITS.address) return { status: 400, body: { ok: false, field: "address", error: "Please enter your full mailing address." } };
  const note = clean(input.note, true);
  if (note.length > LIMITS.note) return { status: 400, body: { ok: false, field: "note", error: `Please keep the note under ${LIMITS.note} characters.` } };

  // One claim per page: an empty marker file, created exclusively. No address in it.
  const claimDir = path.join(deps.dir, CLAIMS_DIR);
  const claimFile = path.join(claimDir, page.slug);
  try {
    await fs.mkdir(claimDir, { recursive: true, mode: 0o750 });
    await (await fs.open(claimFile, "wx", 0o640)).close();
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "EEXIST") return { status: 409, body: { ok: false, error: "This gift has already been claimed. Thank you!" } };
    deps.log(`[gift] could not record claim for ${page.slug}`);
    return { status: 500, body: { ok: false, error: "Something went wrong. Please try again in a little while." } };
  }

  const lines = [
    `Free shirt request from the ${page.name} gift page`,
    "",
    `Shirt: ${design.label}${design.key === page.featured ? " (the one we picked)" : " (their own pick)"}`,
    `Size: ${size}`,
    "",
    "Mail to:",
    name,
    address,
    "",
    note ? `Note: ${note}` : "No note.",
  ];
  const body = lines.join("\n");
  const html = `<div style="font-family:system-ui,sans-serif;font-size:14px;line-height:1.5">${lines.map((l) => (l ? `<div>${esc(l)}</div>` : "<br>")).join("")}</div>`;
  let sent: { ok: boolean; error?: string };
  try {
    sent = await deps.notify({ subject: `MOP free shirt request: ${page.name}`, body, html });
  } catch {
    sent = { ok: false, error: "send failed" };
  }
  if (!sent.ok) {
    // let them try again, and say so (nothing about the visitor is logged)
    await fs.unlink(claimFile).catch(() => {});
    deps.log(`[gift] email failed for ${page.slug}`);
    return { status: 502, body: { ok: false, error: "We could not send your request just now. Nothing was lost on your side; please try again in a little while." } };
  }
  deps.log(`[gift] request sent for ${page.slug}`);
  return { status: 200, body: { ok: true } };
}
