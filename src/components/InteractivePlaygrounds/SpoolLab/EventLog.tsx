import { useState } from "react";
import { Terminal, Pause, Play } from "lucide-react";
import { sequence } from "./Flow";
import type { LogEntry } from "./pipeline";
const filters = [
  ["All events", /.*/],
  ["Failures", /RETRY|LOSS|DUPLICATE|CRASH|LINK|FLOW|EARLY/],
  ["Recovery", /REPLAY|RECOVER|DEDUP/],
  ["Commits", /DECIDE|ACK|COMMIT|FREE|APPLY/],
] as const;
function color(type: string) {
  if (/RETRY|LOSS|CRASH|DUPLICATE|EARLY/.test(type)) return "red";
  if (/ACK|APPLY|COMMIT|FREE|DEDUP/.test(type)) return "green";
  return /DECIDE|PREPARE|REPLAY/.test(type) ? "purple" : "blue";
}
type Props = {
  events: LogEntry[];
  inspect: (id: number, entries: LogEntry[]) => void;
};
export function EventLog({ events, inspect }: Props) {
  const [filter, setFilter] = useState(0);
  const [snapshot, freeze] = useState<LogEntry[] | null>(null);
  const source = snapshot ?? events;
  const rows = source
    .filter((e) => filters[filter][1].test(e.type))
    .slice(0, 100);
  return (
    <section className="log">
      <div className="row head">
        <h2>
          <Terminal />
          Event log
        </h2>
        <select
          className="push"
          aria-label="Filter events"
          value={filter}
          onChange={(e) => setFilter(Number(e.currentTarget.value))}
        >
          {filters.map(([label], i) => (
            <option key={label} value={i}>
              {label}
            </option>
          ))}
        </select>
        <button type="button" onClick={() => freeze(snapshot ? null : events)}>
          {snapshot ? (
            <>
              <Play />
              Resume
            </>
          ) : (
            <>
              <Pause />
              Freeze
            </>
          )}
        </button>
      </div>
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>Time (s)</th>
              <th>Event</th>
              <th>Sequence</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((e) => (
                <tr key={e.key}>
                  <td>{e.time.toFixed(2)}</td>
                  <td className={color(e.type)}>{e.type}</td>
                  <td>
                    {e.id ? (
                      <button
                        type="button"
                        className="seq"
                        onClick={() =>
                          inspect(
                            e.id,
                            source
                              .filter((entry) => entry.id === e.id)
                              .reverse(),
                          )
                        }
                      >
                        {sequence(e.id)}
                      </button>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>{e.msg}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4}>No matching events in the last 400 records.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
