import { FormEvent, useState } from "react";
import { useAuth } from "../hooks/useAuth";

interface Props {
  onSuccess: () => void;
  onToast: (msg: string, type?: "error" | "success") => void;
}

export function AuthPage({ onSuccess, onToast }: Props) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "login") await login(email, password);
      else await register(email, password);
      onSuccess();
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto mt-12 max-w-sm px-4 pb-24">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-ink/20 bg-cream p-6"
      >
        <p className="font-mono text-xs uppercase tracking-widest text-muted">
          Krowd Account
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-ink">
          {mode === "login" ? "Sign in" : "Create account"}
        </h1>

        <div className="mt-5 space-y-3">
          <input
            required
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-ink/20 bg-cream px-3 py-2.5 text-sm"
          />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-ink/20 bg-cream px-3 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="mt-5 w-full rounded-xl bg-vermilion py-3 text-xs font-bold uppercase tracking-wider text-white disabled:opacity-40"
        >
          {busy ? "Wait..." : mode === "login" ? "Login" : "Register"}
        </button>

        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="mt-4 w-full text-center font-mono text-xs text-muted underline"
        >
          {mode === "login" ? "Need an account? Register" : "Have an account? Login"}
        </button>
      </form>
    </div>
  );
}
