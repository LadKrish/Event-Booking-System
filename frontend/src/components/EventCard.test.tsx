import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EventItem } from "../api/client";
import { CurrencyProvider } from "../hooks/useCurrency";
import { EventCard } from "./EventCard";

const BASE: EventItem = {
  id: 1,
  code: "E1",
  name: "Show",
  venue: "V",
  city: "Delhi",
  category: "theatre",
  starts_at: new Date(Date.now() + 86400000).toISOString(),
  price: "299.00",
  seats_available: 10,
};

describe("EventCard", () => {
  it("disables Book button when sold out", () => {
    render(
      <CurrencyProvider>
        <EventCard event={{ ...BASE, seats_available: 0 }} onBook={vi.fn()} />
      </CurrencyProvider>
    );
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
  });

  it("disables Book button when event has started", () => {
    render(
      <CurrencyProvider>
        <EventCard
          event={{ ...BASE, starts_at: new Date(Date.now() - 60000).toISOString() }}
          onBook={vi.fn()}
        />
      </CurrencyProvider>
    );
    expect(screen.getByRole("button", { name: "Started" })).toBeDisabled();
  });
});
