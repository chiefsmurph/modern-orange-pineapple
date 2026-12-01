"use client";
// The Cyber Week sale banner, across the top of every page while the sale runs
// (lib/sale.ts). It renders nothing on the server and on the first client render
// (so there is never a hydration mismatch, and static pages need no rebuild), then
// shows itself if the sale is on. Cyber Monday's label on Mon 11/30 (Pacific), Cyber
// Week after. The page reloads itself when the sale starts or ends while it's open,
// so every price on screen follows the clock.
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SALE_END_MS, SALE_START_MS, saleActive, saleClockNow, saleLabels } from "@/lib/sale";
import styles from "./SaleBanner.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

/** "6d 23h 14m 05s" (days only while there are any). */
export function countdownText(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d > 0 ? `${d}d ` : ""}${pad(h)}h ${pad(m)}m ${pad(s % 60)}s`;
}

export default function SaleBanner() {
  const [now, setNow] = useState<number | null>(null);
  // Private wholesale previews (/preview/...) quote shop prices; the retail sale never shows there.
  const onPreview = (usePathname() ?? "").startsWith("/preview/");

  useEffect(() => {
    setNow(saleClockNow());
    const tick = setInterval(() => setNow(saleClockNow()), 1000);
    // switch every price on the page at the boundary
    const t0 = saleClockNow();
    const edge = t0 < SALE_START_MS ? SALE_START_MS : t0 < SALE_END_MS ? SALE_END_MS : null;
    const reload = edge !== null ? setTimeout(() => window.location.reload(), Math.min(edge - t0 + 500, 2 ** 31 - 1)) : undefined;
    return () => {
      clearInterval(tick);
      if (reload) clearTimeout(reload);
    };
  }, []);

  if (onPreview || now === null || !saleActive(now)) return null;
  const { headline, detail } = saleLabels(now);
  return (
    <div className={styles.banner} role="region" aria-label="Sale">
      <p className={styles.headline}>
        {headline} <span className={styles.dash}>—</span> <span className={styles.detail}>{detail}</span>
      </p>
      <p className={styles.countdown}>
        Ends Sunday 11:59 PM PT · <b>{countdownText(SALE_END_MS - now)}</b> left
      </p>
    </div>
  );
}
