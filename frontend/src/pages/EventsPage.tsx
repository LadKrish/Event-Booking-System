import { useEffect, useState } from "react";
import { api, EventItem } from "../api/client";
import { BookingSheet } from "../components/BookingSheet";
import { EventCard } from "../components/EventCard";
import { FilterSheet, FilterValues } from "../components/FilterSheet";
import { CATEGORIES, Category } from "../config";
import { useAuth } from "../hooks/useAuth";

interface Props {
  onRequireAuth: () => void;
  onToast: (msg: string, type?: "error" | "success") => void;
}

export function EventsPage({ onRequireAuth, onToast }: Props) {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [filters, setFilters] = useState<FilterValues>({
    min_price: "",
    max_price: "",
    date_from: "",
    date_to: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const hasQuery =
        search ||
        category ||
        filters.min_price ||
        filters.max_price ||
        filters.date_from ||
        filters.date_to;
      const data = hasQuery
        ? await api.searchEvents({ name: search, category, ...filters })
        : await api.getEvents();
      setEvents(data);
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [category, filters]);

  const handleBookClick = (event: EventItem) => {
    if (!user) {
      onRequireAuth();
      return;
    }
    setSelectedEvent(event);
  };

  const handleConfirmBook = async (eventId: number, tickets: number) => {
    try {
      await api.bookEvent(eventId, tickets);
      setSelectedEvent(null);
      onToast("Booked", "success");
      loadEvents();
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 pt-6">
      <p className="font-mono text-xs uppercase tracking-widest text-muted">
        Live across India
      </p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        Find your <span className="text-vermilion">next</span> night out
      </h1>

      <div className="mt-5 flex gap-2">
        <input
          type="search"
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadEvents()}
          className="flex-1 rounded-xl border border-ink/20 bg-cream px-4 py-2.5 text-sm placeholder:text-muted focus:border-ink focus:outline-none"
        />
        <button
          type="button"
          onClick={loadEvents}
          className="rounded-xl bg-ink px-4 py-2.5 font-mono text-xs uppercase text-cream"
        >
          Go
        </button>
        <button
          type="button"
          onClick={() => setShowFilters(true)}
          className="rounded-xl border border-ink/20 px-4 py-2.5 font-mono text-xs uppercase text-ink"
        >
          Filter
        </button>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCategory("")}
          className={`shrink-0 rounded-full border border-ink/20 px-4 py-1.5 font-mono text-xs uppercase ${
            category === "" ? "bg-ink text-cream" : "bg-cream text-ink"
          }`}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={`shrink-0 rounded-full border border-ink/20 px-4 py-1.5 font-mono text-xs uppercase ${
              category === c.id ? "bg-vermilion text-white" : "bg-cream text-ink"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-2xl border border-ink/10 bg-ink/5" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <p className="mt-12 text-center font-mono text-sm text-muted">No events found.</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => (
            <EventCard key={ev.id} event={ev} onBook={handleBookClick} />
          ))}
        </div>
      )}

      {selectedEvent && (
        <BookingSheet
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={handleConfirmBook}
        />
      )}

      {showFilters && (
        <FilterSheet
          initial={filters}
          onClose={() => setShowFilters(false)}
          onApply={(v) => {
            setFilters(v);
            setShowFilters(false);
          }}
        />
      )}
    </section>
  );
}
