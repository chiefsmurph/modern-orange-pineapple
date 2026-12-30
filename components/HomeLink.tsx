"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { planReturn, spotFor } from "@/lib/home-scroll";

// The back link on product and place pages: back to the same spot when the
// visitor came from the home page or a Places page (lib/home-scroll.ts), else a
// plain link to the top of the home page. Reads "Back" when it leads elsewhere than home.
export default function HomeLink({ className }: { className?: string }) {
  const router = useRouter();
  const [label, setLabel] = useState("Home");
  useEffect(() => {
    const spot = spotFor(window.location.pathname);
    if (spot && spot.from !== "/" && window.history.length > 1) setLabel("Back");
  }, []);
  return (
    <Link
      href="/"
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // new tab etc.
        let plan;
        try {
          plan = planReturn(window.sessionStorage, window.location.pathname, window.history.length);
        } catch {
          return; // no storage: plain link
        }
        if (plan === "back") {
          e.preventDefault();
          router.back();
        }
      }}
    >
      {/* the arrow on its own, so a page can nudge it on hover (app/[productId]/ProductClientView.module.css) */}
      <span>←&nbsp;</span>{label}
    </Link>
  );
}
