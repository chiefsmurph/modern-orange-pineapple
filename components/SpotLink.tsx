"use client";
import type { ComponentProps } from "react";
import Link from "next/link";
import { rememberSpot } from "@/lib/home-scroll";

/** A link that remembers where on the page it was clicked, so the next page's back link can return here. */
export default function SpotLink({ href, ...rest }: Omit<ComponentProps<typeof Link>, "href" | "onClick"> & { href: string }) {
  return <Link href={href} {...rest} onClick={() => rememberSpot(href, window.scrollY, window.location.pathname)} />;
}
