import { useState } from "react";
import { EventItem } from "../api/client";
import { useCurrency } from "../hooks/useCurrency";
import { formatPrice } from "../lib/currency";

interface Props {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: number, tickets: number) => Promise<void>;
}

export function BookingSheet({ event, onClose, onConfirm }: Props) {
  const { currency } = useCurrency();
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const maxSeats = Math.max(1, event.seats_available);
  const totalInr = parseFloat(event.price) * tickets;

  const handleBook = async () => {
    setSubmitting(true);
    try {
      await onConfirm(event.id, tickets);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={`Book ${event.name}`}
    >
      <div className="w-full max-w-md rounded-t-2xl border border-ink/20 bg-cream p-5 sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
              {event.city} · {event.venue}
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-ink">
              {event.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg border border-ink/15 px-2.5 py-1 font-mono text-xs text-ink"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-xl border border-ink/15 p-3">
          <span className="font-mono text-xs uppercase text-muted">Tickets</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Decrease tickets"
              disabled={tickets <= 1}
              onClick={() => setTickets((t) => Math.max(1, t - 1))}
              className="h-8 w-8 rounded-lg border border-ink/20 font-mono text-sm disabled:opacity-40"
            >
              -
            </button>
            <span className="w-6 text-center font-mono text-base font-medium" data-testid="ticket-count">
              {tickets}
            </span>
            <button
              type="button"
              aria-label="Increase tickets"
              disabled={tickets >= maxSeats}
              onClick={() => setTickets((t) => Math.min(maxSeats, t + 1))}
              className="h-8 w-8 rounded-lg border border-ink/20 font-mono text-sm disabled:opacity-40"
            >
              +
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="font-mono text-xs uppercase text-muted">Total</span>
          <span className="font-mono text-lg font-medium text-ink" data-testid="booking-total">
            {formatPrice(totalInr, currency)}
          </span>
        </div>

        <button
          type="button"
          disabled={submitting || event.seats_available <= 0}
          onClick={handleBook}
          className="mt-5 w-full rounded-xl bg-vermilion py-3.5 text-sm font-bold uppercase tracking-wider text-white disabled:opacity-40"
        >
          {submitting ? "Booking..." : "Book"}
        </button>
      </div>
    </div>
  );
}
