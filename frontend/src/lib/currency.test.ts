import { describe, expect, it } from "vitest";
import { formatPrice } from "./currency";

describe("formatPrice", () => {
  it("formats INR with rupee symbol and Indian grouping", () => {
    expect(formatPrice(1499, "INR")).toBe("₹1,499");
  });

  it("converts INR to USD using USD_PER_INR", () => {
    expect(formatPrice(1499, "USD")).toBe("$17.99");
  });
});
