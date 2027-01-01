// POST /api/gift — the private gift pages (lib/gift-server.ts). JSON in, JSON out.
import { NextRequest, NextResponse } from "next/server";
import { handleGift, type GiftInput } from "@/lib/gift-server";
import { clientIp, createRateLimiter } from "@/lib/subscribers";
import { dataDir } from "@/lib/orders/store";
import { sendEmail } from "@/lib/orders/notify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allow = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

export async function POST(req: NextRequest) {
  let input: GiftInput;
  try {
    input = (await req.json()) as GiftInput;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid request" }, { status: 400 });
  }
  const result = await handleGift(input ?? {}, { ip: clientIp(req.headers) }, {
    dir: dataDir(),
    allow,
    // the helper the order emails use (retries once); the email holds the address, so never echo it
    notify: (email) =>
      sendEmail(email, {
        env: process.env,
        fetch: (u, i) => fetch(u, i),
        log: (m) => console.log(m.includes("DRY-RUN") ? "[gift] DRY-RUN: email not sent (contents not logged)" : m.split("\n")[0]),
      }),
    log: (m) => console.log(m),
  });
  return NextResponse.json(result.body, { status: result.status });
}
