import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import { AuthProvider } from "../hooks/useAuth";
import { CurrencyProvider } from "../hooks/useCurrency";
import { BookingsPage } from "./BookingsPage";

describe("BookingsPage", () => {
  it("shows Cancel only for confirmed future bookings", async () => {
    localStorage.setItem(
      "krowd_user",
      JSON.stringify({ id: 1, email: "u@example.com", role: "USER" })
    );
    vi.spyOn(api, "getMyBookings").mockResolvedValue([
      {
        id: 10,
        tickets: 2,
        total_price: "1000.00",
        booked_at: new Date().toISOString(),
        status: "CONFIRMED",
        event: {
          id: 1,
          code: "E1",
          name: "Future Gig",
          venue: "V",
          city: "Mumbai",
          category: "concert",
          starts_at: new Date(Date.now() + 86400000).toISOString(),
          price: "500.00",
          seats_available: 10,
        },
      },
      {
        id: 11,
        tickets: 1,
        total_price: "500.00",
        booked_at: new Date().toISOString(),
        status: "CANCELLED",
        event: {
          id: 2,
          code: "E2",
          name: "Cancelled Gig",
          venue: "V",
          city: "Delhi",
          category: "concert",
          starts_at: new Date(Date.now() + 86400000).toISOString(),
          price: "500.00",
          seats_available: 10,
        },
      },
    ]);

    render(
      <AuthProvider>
        <CurrencyProvider>
          <BookingsPage onRequireAuth={vi.fn()} onToast={vi.fn()} />
        </CurrencyProvider>
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByText("Future Gig")).toBeInTheDocument());
    expect(screen.getAllByRole("button", { name: "Cancel" })).toHaveLength(1);
    localStorage.clear();
  });
});
