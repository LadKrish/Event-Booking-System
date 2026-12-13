import { API_BASE_URL, Category } from "../config";

export interface User {
  id: number;
  email: string;
  role: "USER" | "ADMIN";
}

export interface EventItem {
  id: number;
  code: string;
  name: string;
  venue: string;
  city: string;
  category: Category;
  starts_at: string;
  price: string;
  seats_available: number;
}

export interface BookingItem {
  id: number;
  event: EventItem;
  tickets: number;
  total_price: string;
  booked_at: string;
  status: "CONFIRMED" | "CANCELLED";
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("krowd_token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (res.status === 204) return undefined as T;
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || "Request failed");
  }
  return data as T;
}

export const api = {
  register: (email: string, password: string) =>
    request<{ access: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  login: (email: string, password: string) =>
    request<{ access: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  getEvents: () => request<EventItem[]>("/events"),
  searchEvents: (params: Record<string, string>) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== "")
    ).toString();
    return request<EventItem[]>(`/events/search${qs ? `?${qs}` : ""}`);
  },
  createEvent: (payload: Omit<EventItem, "id">) =>
    request<EventItem>("/events", { method: "POST", body: JSON.stringify(payload) }),
  updateEvent: (id: number, payload: Omit<EventItem, "id">) =>
    request<EventItem>(`/events/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteEvent: (id: number) =>
    request<void>(`/events/${id}`, { method: "DELETE" }),
  addSeats: (id: number, seats: number) =>
    request<EventItem>(`/events/${id}/add-seats`, {
      method: "POST",
      body: JSON.stringify({ seats }),
    }),
  bookEvent: (id: number, tickets: number) =>
    request<BookingItem>(`/events/${id}/book`, {
      method: "POST",
      body: JSON.stringify({ tickets }),
    }),
  getMyBookings: () => request<BookingItem[]>("/bookings/me"),
  cancelBooking: (id: number) =>
    request<BookingItem>(`/bookings/${id}/cancel`, { method: "POST" }),
};
