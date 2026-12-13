import { useState } from "react";
import { BottomNav } from "./components/BottomNav";
import { Header, Tab } from "./components/Header";
import { Toast } from "./components/Toast";
import { AuthProvider } from "./hooks/useAuth";
import { CurrencyProvider } from "./hooks/useCurrency";
import { ThemeProvider } from "./hooks/useTheme";
import { AdminPage } from "./pages/AdminPage";
import { AuthPage } from "./pages/AuthPage";
import { BookingsPage } from "./pages/BookingsPage";
import { EventsPage } from "./pages/EventsPage";

function AppShell() {
  const [tab, setTab] = useState<Tab>("events");
  const [toast, setToast] = useState<{ msg: string; type: "error" | "success" } | null>(
    null
  );

  const showToast = (msg: string, type: "error" | "success" = "error") => {
    setToast({ msg, type });
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Header activeTab={tab} onNavigate={setTab} />
      <main>
        {tab === "events" && (
          <EventsPage onRequireAuth={() => setTab("auth")} onToast={showToast} />
        )}
        {tab === "bookings" && (
          <BookingsPage onRequireAuth={() => setTab("auth")} onToast={showToast} />
        )}
        {tab === "admin" && <AdminPage onToast={showToast} />}
        {tab === "auth" && (
          <AuthPage onSuccess={() => setTab("events")} onToast={showToast} />
        )}
      </main>
      <BottomNav activeTab={tab} onNavigate={setTab} />
      {toast && (
        <Toast
          message={toast.msg}
          type={toast.type}
          onDismiss={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CurrencyProvider>
          <AppShell />
        </CurrencyProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
