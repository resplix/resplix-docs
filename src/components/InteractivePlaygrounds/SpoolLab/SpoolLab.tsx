import { useEffect, useId, useRef, useState } from "react";
import { BookOpen } from "lucide-react";
import { Playback, Settings } from "./Controls";
import { EventLog } from "./EventLog";
import { Flow, sequence } from "./Flow";
import { Guide } from "./Guide";
import { useSimulation } from "./useSimulation";
import type { Config, LogEntry } from "./pipeline";
import "./spool-lab.css";

export interface SpoolLabProps {
  initialConfig?: Partial<Config>;
  autoPlay?: boolean;
  warmupSeconds?: number;
  showHeader?: boolean;
  className?: string;
}
type Detail = "guide" | { id: number; entries: LogEntry[] };
function DetailDialog({
  detail,
  close,
}: {
  detail: Detail;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = useId();
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={title} onCancel={close}>
      <div className="row">
        <h2 id={title}>
          {detail === "guide"
            ? "Protocol guide"
            : "Sequence " + sequence(detail.id)}
        </h2>
        <button type="button" className="push" onClick={close}>
          Close
        </button>
      </div>
      {detail === "guide" ? (
        <Guide />
      ) : (
        <>
          <p>Retained events in chronological order</p>
          <div className="timeline">
            {detail.entries.map((e) => (
              <div key={e.key}>
                <span className="blue mono">
                  {e.time.toFixed(2)}s {e.type}
                </span>
                {e.msg}
              </div>
            ))}
          </div>
        </>
      )}
    </dialog>
  );
}
export function SpoolLab({
  showHeader = true,
  className = "",
  ...options
}: SpoolLabProps) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const controls = useSimulation(options, detail !== null);
  const guide = (
    <button
      type="button"
      className="plain push"
      onClick={() => setDetail("guide")}
    >
      <BookOpen />
      Protocol guide
    </button>
  );
  return (
    <div className={"spool-lab " + className}>
      {showHeader && (
        <div className="topbar">
          <div className="bar">
            <div className="brand">
              <svg
                width="33"
                height="34"
                viewBox="0 0 34 34"
                aria-hidden="true"
              >
                <path fill="#3567ed" d="M1 23l16-8 16 8-16 9z" />
                <path
                  fill="#578aff"
                  stroke="#0e131d"
                  strokeWidth="2"
                  d="M0 17l17-9 17 9-17 9z"
                />
                <path
                  fill="#82afff"
                  stroke="#0e131d"
                  strokeWidth="2"
                  d="M0 10l17-9 17 9-17 9z"
                />
              </svg>
              Spool Lab
            </div>
            <span className="sub">WAL pipeline simulator</span>
            {guide}
          </div>
        </div>
      )}
      <div className="workspace">
        {!showHeader && guide}
        <Playback {...controls} />
        <div className="grid">
          <div className="left">
            <Flow sim={controls.sim} />
            <EventLog
              key={controls.runId}
              events={controls.sim.events}
              inspect={(id, entries) => setDetail({ id, entries })}
            />
          </div>
          <Settings {...controls} />
        </div>
      </div>
      {detail && <DetailDialog detail={detail} close={() => setDetail(null)} />}
    </div>
  );
}
