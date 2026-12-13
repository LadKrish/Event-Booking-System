import { useAuth } from "../hooks/useAuth";
import { useCurrency } from "../hooks/useCurrency";
import { useTheme } from "../hooks/useTheme";

export type Tab = "events" | "bookings" | "admin" | "auth";

interface Props {
  activeTab: Tab;
  onNavigate: (tab: Tab) => void;
}

export function Header({ activeTab, onNavigate }: Props) {
  const { user, logout } = useAuth();
  const { currency, toggleCurrency } = useCurrency();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 border-b border-ink/15 bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <button
          type="button"
          onClick={() => onNavigate("events")}
          className="flex items-center gap-2 text-left"
        >
          <span className="h-3 w-3 rounded-full bg-vermilion" aria-hidden="true" />
          <span className="text-lg font-extrabold tracking-tight text-ink">
            KROWD
          </span>
        </button>

        <nav className="hidden items-center gap-6 sm:flex">
          <button
            type="button"
            onClick={() => onNavigate("events")}
            className={`text-sm font-bold ${activeTab === "events" ? "text-vermilion" : "text-ink"}`}
          >
            Events
          </button>
          <button
            type="button"
            onClick={() => onNavigate("bookings")}
            className={`text-sm font-bold ${activeTab === "bookings" ? "text-vermilion" : "text-ink"}`}
          >
            Bookings
          </button>
          {user?.role === "ADMIN" && (
            <button
              type="button"
              onClick={() => onNavigate("admin")}
              className={`text-sm font-bold ${activeTab === "admin" ? "text-vermilion" : "text-ink"}`}
            >
              Admin
            </button>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg border border-ink/30 px-2.5 py-1 font-mono text-xs font-medium text-ink"
          >
            {theme === "light" ? "Dark" : "Light"}
          </button>
          <button
            type="button"
            onClick={toggleCurrency}
            aria-label="Toggle currency"
            className="rounded-lg border border-ink/30 px-2.5 py-1 font-mono text-xs font-medium text-ink"
          >
            {currency === "INR" ? "₹ INR" : "$ USD"}
          </button>
          {user ? (
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-ink/20 px-3 py-1 font-mono text-xs text-ink"
            >
              Logout
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate("auth")}
              className="rounded-lg bg-ink px-3 py-1 font-mono text-xs text-cream"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
