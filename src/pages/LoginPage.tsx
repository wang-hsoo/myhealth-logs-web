import { type FormEvent, useState } from "react";
import { Navigate } from "react-router-dom";

import { isSupabaseConfigured, supabase } from "../lib/supabase";

type Props = {
  sessionEmail: string | null;
};

export default function LoginPage({ sessionEmail }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (sessionEmail) {
    return <Navigate to="/" replace />;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (signInError) {
      setError(signInError.message);
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="auth-shell">
        <div className="panel">
          <h1>MyHealth Logs</h1>
          <p className="muted">
            `.env`에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 설정하세요.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-shell">
      <form className="panel" onSubmit={onSubmit}>
        <h1>MyHealth Logs</h1>
        <p className="muted">Supabase admin 계정으로 로그인</p>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error ? <p className="error">{error}</p> : null}

        <button type="submit" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
