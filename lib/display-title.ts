/**
 * The product title as shown on the site: "Day · Pelican All-Over" -> "Pelican All-Over: Day".
 * Display only. The catalog title stays as it is because it is the order-line name, the lookup key for
 * past orders (lib/orders/item-display.ts), royalty rows and the short slip name (lib/item-codes.ts).
 */
export const displayTitle = (title: string): string => {
  const [lead, ...rest] = title.split(" · ");
  return rest.length ? `${rest.join(" · ")}: ${lead}` : title;
};
