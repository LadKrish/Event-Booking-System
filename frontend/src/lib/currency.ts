import { Currency, USD_PER_INR } from "../config";

export function formatPrice(amountInInr: number | string, currency: Currency): string {
  const num = typeof amountInInr === "string" ? parseFloat(amountInInr) : amountInInr;
  if (currency === "USD") {
    const usd = num * USD_PER_INR;
    return `$${usd.toFixed(2)}`;
  }
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}
