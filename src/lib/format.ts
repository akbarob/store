// Pure display helpers. Safe to import from server or client components.

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/** Format an integer amount in cents, e.g. 145000 → "$1,450". */
export const formatPrice = (cents: number) => usd.format(cents / 100);

export type StockState = "in-stock" | "low-stock" | "sold-out";

export const LOW_STOCK_THRESHOLD = 5;

export const stockState = (stock: number): StockState =>
  stock <= 0 ? "sold-out" : stock <= LOW_STOCK_THRESHOLD ? "low-stock" : "in-stock";
