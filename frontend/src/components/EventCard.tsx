import { EventItem } from "../api/client";
import { CATEGORIES } from "../config";
import { useCurrency } from "../hooks/useCurrency";
import { formatPrice } from "../lib/currency";
import { formatEventDate, formatEventTime, isEventStarted } from "../lib/formatters";
import { PosterArt } from "./PosterArt";

interface Props {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

export function EventCard({ event, onBook }: Props) {
  const { currency } = useCurrency();
  const started = isEventStarted(event.starts_at);
  const soldOut = event.seats_available <= 0;
  const disabled = started || soldOut;

  const cat = CATEGORIES.find((c) => c.id === event.category);
  const statusLabel = started
    ? "Started"
    : soldOut
      ? "Sold out"
      : `${event.seats_available} left`;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-ink/45 bg-cream p-3">
      <div>
        <PosterArt category={event.category} />
        <div className="mt-3 flex items-center justify-between gap-2">
          <span
            className={`inline-block rounded-full border border-ink/40 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-ink ${cat?.color ?? "bg-cream"}`}
          >
            {event.category}
          </span>
          <span className="font-mono text-[11px] text-muted">{statusLabel}</span>
        </div>
        <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-tight tracking-tight text-ink">
          {event.name}
        </h3>
        <p className="mt-1 font-mono text-xs text-muted">
          {formatEventDate(event.starts_at)} · {formatEventTime(event.starts_at)}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted">
          {event.venue}, {event.city}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-ink/25 pt-3">
        <span className="font-mono text-sm font-medium text-ink">
          {formatPrice(event.price, currency)}
        </span>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onBook(event)}
          className="rounded-xl bg-vermilion px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
        >
          {soldOut ? "Sold out" : started ? "Started" : "Book"}
        </button>
      </div>
    </article>
  );
}
