import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EventItem } from "../api/client";
import { CurrencyProvider } from "../hooks/useCurrency";
import { BookingSheet } from "./BookingSheet";

const SAMPLE_EVENT: EventItem = {
  id: 1,
  code: "EVT-1",
  name: "Indie Night",
  venue: "Club",
  city: "Mumbai",
  category: "concert",
  starts_at: new Date(Date.now() + 86400000).toISOString(),
  price: "500.00",
  seats_available: 3,
};

describe("BookingSheet", () => {
  it("updates ticket count and total, then confirms booking", () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(
      <CurrencyProvider>
        <BookingSheet event={SAMPLE_EVENT} onClose={vi.fn()} onConfirm={onConfirm} />
      </CurrencyProvider>
    );

    expect(screen.getByTestId("ticket-count")).toHaveTextContent("1");
    expect(screen.getByTestId("booking-total")).toHaveTextContent("₹500");

    fireEvent.click(screen.getByLabelText("Increase tickets"));
    expect(screen.getByTestId("ticket-count")).toHaveTextContent("2");
    expect(screen.getByTestId("booking-total")).toHaveTextContent("₹1,000");

    fireEvent.click(screen.getByRole("button", { name: "Book" }));
    expect(onConfirm).toHaveBeenCalledWith(1, 2);
  });
});
