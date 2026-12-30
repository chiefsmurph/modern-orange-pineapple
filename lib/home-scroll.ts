// "← Home" (or "← Back") returns to the exact spot the visitor clicked from:
// the home grid, the Places row, the Places page or a single place page.
//
// - A click on one of those links remembers { from, to, y } in memory (it lives
//   across client-side navigation, and is gone after a reload or fresh visit).
//   It is a small trail, so home > a place > a shirt steps back one at a time.
// - The back link on that same page: the entry before this one in history is
//   where they came from, so go BACK, and leave { path, y } in sessionStorage
//   for that page to restore on mount. That works whatever the browser's own
//   scroll restoration does (iOS Safari included).
// - Anyone who arrived another way (a shared link, a reload, a typed URL, a new
//   tab) gets a plain link to "/" at the top.
// Pure functions over a Storage, so they can be tested without a browser.

const RESTORE = "mop:home-restore";

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type Spot = { from: string; to: string; y: number };

let trail: Spot[] = [];

/** On a click that opens another page: where we were, and what we're opening. */
export function rememberSpot(to: string, y: number, from = "/") {
  // drop steps the visitor already backed out of with the browser's own button
  while (trail.length && trail[trail.length - 1].to !== from) trail.pop();
  trail.push({ from, to: to.split("?")[0], y: Math.max(0, Math.round(y)) });
}

/** The click that opened `pathname`, if it happened on this visit. */
export const spotFor = (pathname: string): Spot | null => trail.filter((t) => t.to === pathname).pop() ?? null;

export type ReturnPlan = "back" | "push-top";

/**
 * What the back link should do on `pathname`. "back" also leaves the scroll
 * position in storage for the page they came from to restore.
 */
export function planReturn(
  storage: Store,
  pathname: string,
  historyLength: number,
  spot: Spot | null = spotFor(pathname)
): ReturnPlan {
  try {
    storage.removeItem(RESTORE);
  } catch {}
  if (!spot || spot.to !== pathname || historyLength < 2) return "push-top";
  const at = trail.lastIndexOf(spot);
  if (at >= 0) trail = trail.slice(0, at);
  try {
    storage.setItem(RESTORE, JSON.stringify({ path: spot.from, y: spot.y }));
  } catch {
    // no storage: going back still works; the browser may restore the scroll itself
  }
  return "back";
}

/** On mount: the scroll position to restore on `pathname` (once), or null. */
export function takeRestore(storage: Store, pathname = "/"): number | null {
  try {
    const raw = storage.getItem(RESTORE);
    storage.removeItem(RESTORE);
    const v = raw == null ? null : JSON.parse(raw);
    return v && v.path === pathname && Number.isFinite(v.y) && v.y >= 0 ? v.y : null;
  } catch {
    return null;
  }
}
