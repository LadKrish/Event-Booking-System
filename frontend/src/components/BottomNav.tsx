import { useAuth } from "../hooks/useAuth";
import { Tab } from "./Header";

interface Props {
  activeTab: Tab;
  onNavigate: (tab: Tab) => void;
}

export function BottomNav({ activeTab, onNavigate }: Props) {
  const { user } = useAuth();
  const thirdTab: Tab = user?.role === "ADMIN" ? "admin" : "auth";
  const thirdLabel = user?.role === "ADMIN" ? "Admin" : user ? "Account" : "Login";

  const btnClass = (tab: Tab) =>
    `flex-1 py-3 text-center font-mono text-xs uppercase tracking-wider ${
      activeTab === tab ? "font-medium text-vermilion" : "text-muted"
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-30 flex border-t border-ink/15 bg-cream sm:hidden"
    >
      <button type="button" onClick={() => onNavigate("events")} className={btnClass("events")}>
        Events
      </button>
      <button type="button" onClick={() => onNavigate("bookings")} className={btnClass("bookings")}>
        Bookings
      </button>
      <button type="button" onClick={() => onNavigate(thirdTab)} className={btnClass(thirdTab)}>
        {thirdLabel}
      </button>
    </nav>
  );
}
