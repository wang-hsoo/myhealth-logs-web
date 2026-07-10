import type { EnrichedClientEvent } from "../types/events";

type Props = {
  event: EnrichedClientEvent | null;
  onClose: () => void;
};

function JsonBlock({ value }: { value: unknown }) {
  if (value == null) {
    return <p className="muted">—</p>;
  }

  return (
    <pre className="json-block">{JSON.stringify(value, null, 2)}</pre>
  );
}

export default function EventDetailPanel({ event, onClose }: Props) {
  if (!event) {
    return null;
  }

  return (
    <aside className="detail-panel">
      <div className="detail-header">
        <h2>Event Detail</h2>
        <button type="button" className="ghost" onClick={onClose}>
          Close
        </button>
      </div>

      <dl className="detail-grid">
        <dt>Time</dt>
        <dd>{new Date(event.occurred_at).toLocaleString()}</dd>
        <dt>Kind</dt>
        <dd>{event.kind}</dd>
        <dt>Severity</dt>
        <dd>{event.severity}</dd>
        <dt>Message</dt>
        <dd>{event.message}</dd>
        <dt>Screen</dt>
        <dd>{event.screen ?? "—"}</dd>
        <dt>Device</dt>
        <dd>
          {event.device_model ?? "—"} / {event.os} {event.os_version}
        </dd>
        <dt>App</dt>
        <dd>
          {event.app_version ?? "—"} ({event.build_number ?? "—"})
        </dd>
        <dt>HTTP</dt>
        <dd>
          {event.http_method ?? "—"} {event.http_url ?? event.http_path ?? "—"}{" "}
          {event.http_status ?? ""}
        </dd>
        <dt>Server code</dt>
        <dd>{event.server_code ?? "—"}</dd>
        <dt>Error code</dt>
        <dd>{event.error_code ?? "—"}</dd>
        <dt>Duration</dt>
        <dd>{event.duration_ms != null ? `${event.duration_ms}ms` : "—"}</dd>
      </dl>

      <section>
        <h3>Request body</h3>
        <JsonBlock value={event.request_body} />
      </section>

      <section>
        <h3>Response body</h3>
        <JsonBlock value={event.response_body} />
      </section>
    </aside>
  );
}
