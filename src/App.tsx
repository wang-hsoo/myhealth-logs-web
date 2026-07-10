import { useEffect, useState } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";

import { supabase } from "./lib/supabase";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";

export default function App() {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSessionEmail(data.session?.user.email ?? null);
      setBooting(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user.email ?? null);
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
  }

  if (booting) {
    return <div className="auth-shell"><p className="muted">Loading...</p></div>;
  }

  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<LoginPage sessionEmail={sessionEmail} />} />
        <Route
          path="/"
          element={
            sessionEmail ? (
              <DashboardPage sessionEmail={sessionEmail} onSignOut={() => void signOut()} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
