"use client";
// Phones only: a "Shop" button that stays at the bottom of the screen once the section links at the
// top have scrolled away (John 1/1/2027). Tap it for the same links, tap one to jump there.
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/umami";
import styles from "./ShopJump.module.css";

export type JumpLink = { id: string; label: string };

export default function ShopJump({ links, watch, until }: { links: JumpLink[]; watch: string; until: string }) {
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nav = document.getElementById(watch);
    const end = document.getElementById(until);
    if (!nav || !("IntersectionObserver" in window)) return;
    // shown between the two: links scrolled away, and the end of the shop not reached yet (it would cover the footer links)
    let past = false;
    let ended = false;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === nav) past = !e.isIntersecting && e.boundingClientRect.bottom < 0;
        else ended = e.isIntersecting || e.boundingClientRect.top < 0;
      }
      setShown(past && !ended);
      if (!past || ended) setOpen(false);
    });
    io.observe(nav);
    if (end) io.observe(end);
    return () => io.disconnect();
  }, [watch, until]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const outside = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  if (!shown || links.length === 0) return null;
  return (
    <div ref={wrap} className={styles.wrap}>
      {open && (
        <nav id="shop-jump-menu" className={styles.menu} aria-label="Jump to a section">
          {links.map((l) => (
            <a key={l.id} href={`#${l.id}`} className={styles.link} onClick={() => { setOpen(false); track("shop-jump", { to: l.id }); }}>{l.label}</a>
          ))}
        </nav>
      )}
      <button ref={button} type="button" className={styles.button} aria-expanded={open} aria-controls={open ? "shop-jump-menu" : undefined} onClick={() => setOpen((o) => !o)}>
        {open ? "Close" : "Shop"}
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
    </div>
  );
}
