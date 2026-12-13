import { createContext, ReactNode, useContext, useState } from "react";
import { Currency, DEFAULT_CURRENCY } from "../config";

interface CurrencyContextValue {
  currency: Currency;
  toggleCurrency: () => void;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem("krowd_currency");
    return saved === "USD" || saved === "INR" ? saved : DEFAULT_CURRENCY;
  });

  const toggleCurrency = () => {
    setCurrency((prev) => {
      const next = prev === "INR" ? "USD" : "INR";
      localStorage.setItem("krowd_currency", next);
      return next;
    });
  };

  return (
    <CurrencyContext.Provider value={{ currency, toggleCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
