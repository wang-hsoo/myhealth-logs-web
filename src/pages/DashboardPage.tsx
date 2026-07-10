import { useCallback, useEffect, useMemo, useState } from "react";

import EventDetailPanel from "../components/EventDetailPanel";
import EventTable from "../components/EventTable";
import { supabase } from "../lib/supabase";
import type { ApiErrorSummary, ClientEventKind, EnrichedClientEvent } from "../types/events";

const KIND_OPTIONS: Array<ClientEventKind | "all"> = [
  "all",
  "api_error",
  "api_timeout",
  "crash",
  "sync_failure",
  "native_error",
  "state_anomaly",
];

type Props = {
  sessionEmail: string;
  onSignOut: () => void;
};

export default function DashboardPage({ sessionEmail, onSignOut }: Props) {
  const [events, setEvents] = useState<EnrichedClientEvent[]>([]);
  const [summary, setSummary] = useState<ApiErrorSummary[]>([]);
  const [kind, setKind] = useState<ClientEventKind | "all">("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<EnrichedClientEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    let query = supabase
      .from("client_events_enriched")
      .select("*")
      .order("occurred_at", { ascending: false })
      .limit(200);

    if (kind !== "all") {
      query = query.eq("kind", kind);
    }

    const [eventsResult, summaryResult] = await Promise.all([
      query,
      supabase
        .from("client_api_error_by_os_app")
        .select("*")
        .order("error_count", { ascending: false })
        .limit(20),
    ]);

    if (eventsResult.error) {
      setError(eventsResult.error.message);
      setEvents([]);
    } else {
      setEvents((eventsResult.data ?? []) as EnrichedClientEvent[]);
    }

    if (!summaryResult.error) {
      setSummary((summaryResult.data ?? []) as ApiErrorSummary[]);
    }

    setLoading(false);
  }, [kind]);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      return events;
    }

    return events.filter((event) => {
      return (
        event.message.toLowerCase().includes(q) ||
        (event.http_path ?? "").toLowerCase().includes(q) ||
        (event.server_code ?? "").toLowerCase().includes(q) ||
        (event.device_model ?? "").toLowerCase().includes(q)
      );
    });
  }, [events, search]);

  return (
    <div className="dashboard">
      <header className="topbar">
        <div>
          <h1>MyHealth Client Logs</h1>
          <p className="muted">{sessionEmail}</p>
        </div>
        <div className="topbar-actions">
          <button type="button" className="ghost" onClick={() => void load()}>
            Refresh
          </button>
          <button type="button" className="ghost" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </header>

      <section className="filters">
        <label>
          Kind
          <select value={kind} onChange={(e) => setKind(e.target.value as ClientEventKind | "all")}>
            {KIND_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="grow">
          Search
          <input
            type="search"
            placeholder="path, message, server_code, device"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </section>

      {error ? <p className="error banner">{error}</p> : null}
      {loading ? <p className="muted">Loading...</p> : null}

      <div className="layout">
        <div className="main-column">
          <EventTable
            events={filteredEvents}
            selectedId={selected?.id ?? null}
            onSelect={setSelected}
          />

          <section className="summary-card">
            <h2>API errors by OS / App (7d rollup view)</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>OS</th>
                    <th>App</th>
                    <th>Path</th>
                    <th>Code</th>
                    <th>Count</th>
                    <th>Last seen</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.map((row, index) => (
                    <tr key={`${row.http_path}-${row.server_code}-${index}`}>
                      <td>
                        {row.os} {row.os_version}
                      </td>
                      <td>{row.app_version}</td>
                      <td>{row.http_path}</td>
                      <td>{row.server_code ?? row.http_status}</td>
                      <td>{row.error_count}</td>
                      <td>{new Date(row.last_seen_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <EventDetailPanel event={selected} onClose={() => setSelected(null)} />
      </div>
    </div>
  );
}
