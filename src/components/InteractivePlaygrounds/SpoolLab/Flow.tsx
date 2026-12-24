import { useId } from "react";
import { Workflow } from "lucide-react";
import type { Pipeline } from "./pipeline";

export const sequence = (id: number) => "#" + String(id).padStart(4, "0");
const colors = ["#5e9cff", "#a782ff", "#39dfb5"] as const;
function Machine({ x, index }: { x: number; index: 0 | 1 | 2 }) {
  const id = useId().replace(/:/g, "");
  const color = colors[index],
    db = index === 2;
  const top = db
    ? "M-62 0a62 24 0 1 0 124 0a62 24 0 1 0 -124 0"
    : "M-68 0L0 -33L68 0L0 33Z";
  const face = db
    ? "M-62 0v23a62 24 0 0 0 124 0V0a62 24 0 0 1 -124 0"
    : "M-68 0v22L0 55L68 22V0L0 33Z";
  return (
    <g transform={`translate(${x} 67)`} stroke={color} strokeLinejoin="round">
      <defs>
        <linearGradient id={id + "face"}>
          {[0.55, 0.22, 0.11, 0.38].map((opacity, i) => (
            <stop
              key={i}
              offset={[0, 0.48, 0.52, 1][i]}
              stopColor={color}
              stopOpacity={opacity}
            />
          ))}
        </linearGradient>
        <radialGradient id={id + "halo"}>
          <stop stopColor={color} stopOpacity=".26" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cy="57"
        rx="133"
        ry="85"
        fill={`url(#${id}halo)`}
        stroke="none"
      />
      <path
        d="M-89 74L0 31L89 74L0 117Z"
        fill={color}
        fillOpacity=".06"
        strokeOpacity=".32"
      />
      {[2, 1, 0].map((j) => (
        <g key={j} transform={`translate(0 ${j * (db ? 26 : 30)})`}>
          <path d={face} fill="#0e1829" />
          <path d={face} fill={`url(#${id}face)`} />
          <path d={top} fill="#132036" />
          <path d={top} fill={color} fillOpacity=".25" />
          {db ? (
            <circle cx="40" cy="30" r="3" fill="#9fffe4" />
          ) : (
            <>
              <path d="M0 33V55M-54 17l23 11" strokeWidth="2" />
              <circle cx="53" cy="19" r="3" fill="white" />
              <circle cx="43" cy="24" r="2" fill="currentColor" />
            </>
          )}
        </g>
      ))}
      {db ? (
        <ellipse rx="46" ry="16" fill="none" opacity=".6" />
      ) : index === 1 ? (
        <path d="M-32 0L0 -15L32 0L0 15ZM-20 0L0 -9L20 0L0 9Z" fill="none" />
      ) : (
        <path
          d="M-25 -3L-8 5L11 -4M-5 8H20"
          fill="none"
          strokeWidth="4"
          transform="skewX(-20)"
        />
      )}
    </g>
  );
}
function Connection({
  index,
  active,
  t,
}: {
  index: 0 | 1 | 2;
  active: boolean;
  t: number;
}) {
  const back = index === 2,
    y = back ? 130 : 88,
    color = colors[index],
    a = [216, 531, 684][index],
    b = [369, 684, 531][index];
  const x = a + ((b - a) * ((t + index * 6) % 20)) / 20;
  return (
    <>
      <g stroke={color}>
        <path d={`M${a} ${y}H${b}`} strokeDasharray="6 5" opacity=".72" />
        <path
          d={`M${b + (back ? 8 : -8)} ${y - 5}L${b} ${y}l${back ? 8 : -8} 5`}
          fill="none"
          strokeWidth="2"
        />
        {active && (
          <rect
            className="packet"
            x={x - 6}
            y={y - 5}
            width="12"
            height="10"
            rx="2"
            fill={color}
            style={{ filter: "drop-shadow(0 0 5px " + color + ")" }}
          />
        )}
      </g>
      <text
        x={(a + b) / 2}
        y={back ? 158 : 69}
        fill={color}
        textAnchor="middle"
        fontFamily="monospace"
        fontSize="16"
      >
        {["INGEST", "PREPARE", "ACK"][index]}
      </text>
    </>
  );
}
export function Flow({ sim: m }: { sim: Pipeline }) {
  const net = !m.offline && m.reliability > 0;
  const used = m.queue.length;
  return (
    <section>
      <div className="row head">
        <h2>
          <Workflow />
          Pipeline flow
        </h2>
        <span className={"push muted " + (m.blocked ? "amber" : "")}>
          {m.blocked ? "Backpressure active" : "Backpressure off"}
        </span>
      </div>
      <div className="flow">
        <svg
          viewBox="0 0 900 205"
          role="img"
          aria-label="Source sends data to the WAL spool. The destination receives prepares and returns acknowledgments."
        >
          <Machine x={135} index={0} />
          <Machine x={450} index={1} />
          <Machine x={765} index={2} />
          <Connection
            index={0}
            t={m.t}
            active={!m.dead && !m.blocked && m.rate > 0}
          />
          <Connection
            index={1}
            t={m.t}
            active={
              !m.dead &&
              net &&
              m.queue.some(
                (q) => q.phase === "PREPARE" || q.phase === "DECIDED",
              )
            }
          />
          <Connection
            index={2}
            t={m.t}
            active={!m.dead && net && m.queue.some((q) => q.phase === "ACK")}
          />
        </svg>
        <div className="nodes">
          <div>
            <b>Source</b>
            <small>
              {m.dead
                ? "Stopped"
                : m.blocked
                  ? "Blocked"
                  : m.rate + " chunks/s"}
            </small>
          </div>
          <div>
            <b>WAL spool</b>
            <small>{m.n ? "Last write " + sequence(m.n) : "Empty"}</small>
          </div>
          <div>
            <b>Destination</b>
            <small>
              {m.offline
                ? "Offline"
                : !net
                  ? "Unreachable"
                  : m.lastAck
                    ? "ACK " + sequence(m.lastAck)
                    : "Waiting for ACK"}
            </small>
          </div>
        </div>
      </div>
      <div className="metrics">
        <div>
          <small>Disk usage</small>
          <span className="num">
            {used}
            <small> / {m.cap} MiB</small>
          </span>
        </div>
        <div>
          <small>Committed</small>
          <span className="num green">{m.done}</span>
        </div>
        <div>
          <small>Pending</small>
          <span className="num purple">{m.n - m.done}</span>
        </div>
        <div>
          <small>Reclaimed</small>
          <span className="num">{m.freed}</span>
        </div>
      </div>
      <div className="spool">
        <div className="row">
          <h2>Spool occupancy</h2>
          <small className="push mono">
            {((100 * used) / m.cap).toFixed(1)}% used
          </small>
        </div>
        <div
          className="slots"
          style={{
            gridTemplateColumns: "repeat(" + Math.min(m.cap, 32) + ",1fr)",
          }}
        >
          {Array.from({ length: m.cap }, (_, i) => {
            const q = m.queue[i];
            return (
              <div
                key={i}
                title={q ? sequence(q.id) + " · " + q.phase : "Free"}
                className={
                  "slot " +
                  (!q
                    ? ""
                    : q.phase === "DONE"
                      ? "done"
                      : q.phase === "WAL"
                        ? "data"
                        : "flight")
                }
              />
            );
          })}
        </div>
        <div className="legend">
          <span>
            <i className="data" />
            Durable
          </span>
          <span>
            <i className="flight" />
            In flight
          </span>
          <span>
            <i className="done" />
            Committed
          </span>
          <span>
            <i className="slot" />
            Free
          </span>
          <span className="push">1 slot = 1 MiB</span>
        </div>
      </div>
    </section>
  );
}
