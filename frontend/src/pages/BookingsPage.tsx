import { useEffect, useState } from "react";
import { api, BookingItem } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useCurrency } from "../hooks/useCurrency";
import { formatPrice } from "../lib/currency";
import { formatEventDate, formatEventTime, isEventStarted } from "../lib/formatters";

interface Props {
  onRequireAuth: () => void;
  onToast: (msg: string, type?: "error" | "success") => void;
}

export function BookingsPage({ onRequireAuth, onToast }: Props) {
  const { user } = useAuth();
  const { currency } = useCurrency();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setBookings(await api.getMyBookings());
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="font-mono text-sm text-muted">Sign in to view tickets.</p>
        <button
          type="button"
          onClick={onRequireAuth}
          className="mt-4 rounded-xl bg-vermilion px-6 py-2.5 text-xs font-bold uppercase text-white"
        >
          Login
        </button>
      </div>
    );
  }

  const handleCancel = async (id: number) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await api.cancelBooking(id);
      onToast("Cancelled", "success");
      load();
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-4 pb-24 pt-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">My Bookings</h1>
      {loading ? (
        <div className="mt-6 space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl border border-ink/10 bg-ink/5" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <p className="mt-12 text-center font-mono text-sm text-muted">No bookings yet.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {bookings.map((b) => {
            const canCancel =
              b.status === "CONFIRMED" && !isEventStarted(b.event.starts_at);
            return (
              <article
                key={b.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-ink/15 bg-cream p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <span
                    className={`inline-block rounded-full border border-ink/15 px-2.5 py-0.5 font-mono text-[11px] uppercase ${
                      b.status === "CONFIRMED" ? "bg-olive text-white" : "bg-cream text-muted"
                    }`}
                  >
                    {b.status}
                  </span>
                  <h2 className="mt-1.5 text-lg font-bold text-ink">{b.event.name}</h2>
                  <p className="font-mono text-xs text-muted">
                    {formatEventDate(b.event.starts_at)} · {formatEventTime(b.event.starts_at)} ·{" "}
                    {b.tickets} {b.tickets === 1 ? "ticket" : "tickets"}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <span className="font-mono text-base font-medium text-ink">
                    {formatPrice(b.total_price, currency)}
                  </span>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => handleCancel(b.id)}
                      className="rounded-xl border border-vermilion px-3 py-1.5 font-mono text-xs uppercase text-vermilion"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
