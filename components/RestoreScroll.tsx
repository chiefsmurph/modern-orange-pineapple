"use client";
import { useEffect } from "react";
import { takeRestore } from "@/lib/home-scroll";

/**
 * Back from a page opened here: return to the same spot (lib/home-scroll.ts).
 * Applied now and again once late layout has settled, so it holds whatever the
 * router or the browser does with scroll on its own.
 */
export default function RestoreScroll() {
  useEffect(() => {
    let y: number | null = null;
    try {
      y = takeRestore(window.sessionStorage, window.location.pathname);
    } catch {}
    if (y == null) return;
    const go = () => window.scrollTo(0, y!);
    go();
    const raf = requestAnimationFrame(go);
    const timers = [60, 250].map((ms) => setTimeout(go, ms));
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, []);
  return null;
}
