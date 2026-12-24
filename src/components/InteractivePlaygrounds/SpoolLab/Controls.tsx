import {
  Pause,
  Play,
  StepForward,
  RotateCcw,
  SlidersHorizontal,
  Zap,
  ServerCrash,
  MailX,
  WifiOff,
  Wifi,
} from "lucide-react";
import { useId } from "react";
import type { Controls } from "./useSimulation";
import { bounds, type Setting, type Mode } from "./pipeline";

function clock(seconds: number) {
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    Math.floor(seconds) % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
export function Playback({ sim: m, dispatch, running, pace }: Controls) {
  return (
    <div className="row title">
      <h1>Pipeline overview</h1>
      <span
        className="badge"
        style={{ color: m.dead ? "#ff8989" : running ? undefined : "#ffca78" }}
      >
        {m.dead ? "Crashed" : running ? "Running" : "Paused"}
      </span>
      <div className="actions push">
        <span className="clock mono">{clock(m.t / 20)}</span>
        <select
          aria-label="Simulation speed"
          value={pace}
          onChange={(e) =>
            dispatch({ type: "pace", value: Number(e.currentTarget.value) })
          }
        >
          {[0.25, 1, 2, 5].map((speed) => (
            <option key={speed} value={speed}>
              {speed}×
            </option>
          ))}
        </select>
        <button
          type="button"
          className="primary"
          onClick={() => dispatch({ type: "toggle" })}
        >
          {running ? (
            <>
              <Pause />
              Pause
            </>
          ) : (
            <>
              <Play />
              Run
            </>
          )}
        </button>
        <button
          type="button"
          title="Pause and advance 100 ms"
          onClick={() => dispatch({ type: "step" })}
        >
          <StepForward />
          Step
        </button>
        <button type="button" onClick={() => dispatch({ type: "reset" })}>
          <RotateCcw />
          Reset
        </button>
      </div>
    </div>
  );
}
const fields: [Setting, string, string][] = [
  ["cap", "Spool capacity", " MiB"],
  ["rate", "Ingestion rate", " chunks/s"],
  ["speed", "Downstream throughput", " chunks/s"],
  ["reliability", "Network reliability", "%"],
];
export function Settings({ sim: m, dispatch }: Controls) {
  const id = useId();
  return (
    <aside>
      <section>
        <h2>
          <SlidersHorizontal />
          Configuration
        </h2>
        {fields.map(([key, name, unit]) => {
          const [min, max] = bounds[key];
          return (
            <div key={key}>
              <label htmlFor={id + key}>
                {name}
                <span className="reading">
                  {m[key]}
                  {unit}
                </span>
              </label>
              <input
                id={id + key}
                aria-label={name}
                type="range"
                min={min}
                max={max}
                value={m[key]}
                aria-valuetext={m[key] + unit}
                style={{
                  background:
                    "linear-gradient(to right,#518cff " +
                    (100 * (m[key] - min)) / (max - min) +
                    "%,#2b3649 0)",
                }}
                onChange={(e) =>
                  dispatch({
                    type: "setting",
                    key,
                    value: e.currentTarget.valueAsNumber,
                  })
                }
              />
            </div>
          );
        })}
        <label htmlFor={id + "mode"}>Destination semantics</label>
        <select
          id={id + "mode"}
          value={m.mode}
          onChange={(e) =>
            dispatch({ type: "mode", value: e.currentTarget.value as Mode })
          }
        >
          <option value="safe">Durable deduplication</option>
          <option value="unsafe">No deduplication</option>
          <option value="early">ACK before durability</option>
        </select>
        <div className="verdict">
          {m.mode === "safe" ? (
            <>
              <span className="green">Exactly-once effects</span> · conditional
            </>
          ) : (
            <span className="amber">
              {m.mode === "early"
                ? "Data loss possible"
                : "Duplicate effects possible"}
            </span>
          )}
        </div>
        <small style={{ display: "block", marginTop: 5, fontSize: 12 }}>
          Changing semantics resets the run.
        </small>
      </section>
      <section className="fault">
        <h2>
          <Zap />
          Fault injection
        </h2>
        <button
          type="button"
          className={m.dead ? "active" : ""}
          onClick={() => dispatch({ type: "crash" })}
        >
          {m.dead ? (
            <>
              <RotateCcw />
              Restart sender
            </>
          ) : (
            <>
              <ServerCrash />
              Crash sender
            </>
          )}
        </button>
        <button
          type="button"
          className={m.drop ? "active" : ""}
          onClick={() => dispatch({ type: "drop" })}
        >
          {<MailX />}
          {m.drop ? "ACK drop armed · cancel" : "Drop next ACK"}
        </button>
        <button
          type="button"
          className={m.offline ? "active" : ""}
          onClick={() => dispatch({ type: "outage" })}
        >
          {m.offline ? (
            <>
              <Wifi />
              Restore destination
            </>
          ) : (
            <>
              <WifiOff />
              Destination outage
            </>
          )}
        </button>
        <div className="muted mono trace">
          Effects {m.effects} · Dedup hits {m.hits}
          <br />
          Duplicates {m.duplicates} · Missing {m.loss}
        </div>
      </section>
    </aside>
  );
}
