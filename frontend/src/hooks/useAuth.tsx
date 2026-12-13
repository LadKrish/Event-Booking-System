import { createContext, ReactNode, useContext, useState } from "react";
import { api, User } from "../api/client";

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem("krowd_user");
    return raw ? JSON.parse(raw) : null;
  });

  const saveSession = (token: string, u: User) => {
    localStorage.setItem("krowd_token", token);
    localStorage.setItem("krowd_user", JSON.stringify(u));
    setUser(u);
  };

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    saveSession(res.access, res.user);
  };

  const register = async (email: string, password: string) => {
    const res = await api.register(email, password);
    saveSession(res.access, res.user);
  };

  const logout = () => {
    localStorage.removeItem("krowd_token");
    localStorage.removeItem("krowd_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
