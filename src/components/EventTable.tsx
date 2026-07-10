import type { EnrichedClientEvent } from "../types/events";

type Props = {
  events: EnrichedClientEvent[];
  selectedId: string | null;
  onSelect: (event: EnrichedClientEvent) => void;
};

export default function EventTable({ events, selectedId, onSelect }: Props) {
  if (events.length === 0) {
    return <p className="muted empty">No events found.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Kind</th>
            <th>Device / OS</th>
            <th>App</th>
            <th>HTTP</th>
            <th>Message</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr
              key={event.id}
              className={selectedId === event.id ? "selected" : undefined}
              onClick={() => onSelect(event)}
            >
              <td>{new Date(event.occurred_at).toLocaleString()}</td>
              <td>
                <span className={`badge badge-${event.kind}`}>{event.kind}</span>
              </td>
              <td>
                {event.device_model ?? "—"}
                <br />
                <span className="muted">
                  {event.os} {event.os_version}
                </span>
              </td>
              <td>{event.app_version ?? "—"}</td>
              <td>
                {event.http_method ? `${event.http_method} ` : ""}
                {event.http_path ?? "—"}
                {event.http_status ? ` (${event.http_status})` : ""}
              </td>
              <td className="message-cell">{event.message}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
