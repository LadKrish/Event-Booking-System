import { FormEvent, useEffect, useState } from "react";
import { api, EventItem } from "../api/client";
import { CATEGORIES, Category } from "../config";
import { useCurrency } from "../hooks/useCurrency";
import { formatPrice } from "../lib/currency";

interface Props {
  onToast: (msg: string, type?: "error" | "success") => void;
}

const EMPTY_FORM = {
  code: "",
  name: "",
  venue: "",
  city: "",
  category: "concert" as Category,
  starts_at: "",
  price: "",
  seats_available: 50,
};

export function AdminPage({ onToast }: Props) {
  const { currency } = useCurrency();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = async () => {
    try {
      setEvents(await api.getEvents());
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDrawerOpen(true);
  };

  const openEdit = (ev: EventItem) => {
    setEditing(ev);
    setForm({
      code: ev.code,
      name: ev.name,
      venue: ev.venue,
      city: ev.city,
      category: ev.category,
      starts_at: ev.starts_at.slice(0, 16),
      price: ev.price,
      seats_available: ev.seats_available,
    });
    setDrawerOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        starts_at: new Date(form.starts_at).toISOString(),
        seats_available: Number(form.seats_available),
      };
      if (editing) {
        await api.updateEvent(editing.id, payload);
        onToast("Updated", "success");
      } else {
        await api.createEvent(payload);
        onToast("Created", "success");
      }
      setDrawerOpen(false);
      load();
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleAddSeats = async (ev: EventItem) => {
    const raw = window.prompt("Seats to add:", "10");
    if (!raw) return;
    try {
      await api.addSeats(ev.id, parseInt(raw, 10));
      onToast("Seats added", "success");
      load();
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete event?")) return;
    try {
      await api.deleteEvent(id);
      onToast("Deleted", "success");
      load();
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 pb-24 pt-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">Admin</h1>
        <button
          type="button"
          onClick={openNew}
          className="rounded-xl bg-vermilion px-4 py-2 text-xs font-bold uppercase text-white"
        >
          New Event
        </button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/15">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/15 font-mono text-xs uppercase text-muted">
            <tr>
              <th className="p-3">Event</th>
              <th className="p-3">City</th>
              <th className="p-3">Price</th>
              <th className="p-3">Seats</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((ev) => (
              <tr key={ev.id} className="border-b border-ink/10 last:border-0">
                <td className="p-3 font-bold text-ink">{ev.name}</td>
                <td className="p-3 font-mono text-xs text-muted">{ev.city}</td>
                <td className="p-3 font-mono text-xs">{formatPrice(ev.price, currency)}</td>
                <td className="p-3 font-mono text-xs">{ev.seats_available}</td>
                <td className="p-3 text-right font-mono text-xs">
                  <button type="button" onClick={() => handleAddSeats(ev)} className="mr-3 text-ink underline">
                    +Seats
                  </button>
                  <button type="button" onClick={() => openEdit(ev)} className="mr-3 text-ink underline">
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(ev.id)} className="text-vermilion underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/40">
          <form
            onSubmit={handleSave}
            className="h-full w-full max-w-md overflow-y-auto border-l border-ink/20 bg-cream p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{editing ? "Edit Event" : "New Event"}</h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="font-mono text-xs">
                ✕
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {(["code", "name", "venue", "city", "price"] as const).map((field) => (
                <input
                  key={field}
                  required
                  placeholder={field.toUpperCase()}
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  className="w-full rounded-xl border border-ink/20 bg-cream px-3 py-2 text-sm"
                />
              ))}
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
                className="w-full rounded-xl border border-ink/20 bg-cream px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                required
                type="datetime-local"
                value={form.starts_at}
                onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
                className="w-full rounded-xl border border-ink/20 bg-cream px-3 py-2 font-mono text-sm"
              />
              <input
                required
                type="number"
                min={0}
                placeholder="SEATS"
                value={form.seats_available}
                onChange={(e) => setForm({ ...form, seats_available: Number(e.target.value) })}
                className="w-full rounded-xl border border-ink/20 bg-cream px-3 py-2 font-mono text-sm"
              />
            </div>
            <button
              type="submit"
              className="mt-6 w-full rounded-xl bg-vermilion py-3 text-xs font-bold uppercase text-white"
            >
              Save
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
