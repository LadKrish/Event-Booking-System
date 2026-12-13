export type Currency = "INR" | "USD";
export type Category = "concert" | "theatre" | "sports" | "conference";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const USD_PER_INR = 0.012;
export const DEFAULT_CURRENCY: Currency = "INR";

export const CATEGORIES: { id: Category; label: string; color: string }[] = [
  { id: "concert", label: "Concert", color: "bg-pink" },
  { id: "theatre", label: "Theatre", color: "bg-orange" },
  { id: "sports", label: "Sports", color: "bg-blue" },
  { id: "conference", label: "Conference", color: "bg-olive" },
];
