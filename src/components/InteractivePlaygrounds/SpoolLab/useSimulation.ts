import { useEffect, useReducer } from "react";
import { Pipeline, type Config, type Mode, type Setting } from "./pipeline";
export type Action =
  | { type: "advance"; ticks: number }
  | { type: "step" | "reset" | "crash" | "outage" | "drop" | "toggle" }
  | { type: "setting"; key: Setting; value: number }
  | { type: "mode"; value: Mode }
  | { type: "pace"; value: number };
type Options = {
  initialConfig?: Partial<Config>;
  autoPlay?: boolean;
  warmupSeconds?: number;
};
function init({ initialConfig, autoPlay = true, warmupSeconds = 8 }: Options) {
  const sim = new Pipeline(initialConfig);
  for (let i = 0; i < Math.min(60, Math.max(0, warmupSeconds)) * 20; i++)
    sim.tick();
  return { sim, running: autoPlay, pace: 1, runId: 0 };
}
type State = ReturnType<typeof init>;
function reducer(state: State, a: Action): State {
  if (a.type === "toggle") return { ...state, running: !state.running };
  if (a.type === "pace") return { ...state, pace: a.value };
  if (a.type === "reset" || a.type === "mode") {
    const { cap, rate, speed, reliability, mode } = state.sim;
    return {
      ...state,
      sim: new Pipeline({
        cap,
        rate,
        speed,
        reliability,
        mode: a.type === "mode" ? a.value : mode,
      }),
      running: false,
      runId: state.runId + 1,
    };
  }
  const sim = state.sim.copy();
  switch (a.type) {
    case "advance":
      if (!state.running) return state;
      for (let i = 0; i < a.ticks; i++) sim.tick();
      break;
    case "step":
      sim.tick();
      sim.tick();
      return { ...state, sim, running: false };
    case "setting":
      sim.configure(a.key, a.value);
      break;
    case "crash":
      if (sim.dead) sim.restart();
      else sim.crash();
      break;
    case "outage":
      sim.outage();
      break;
    case "drop":
      sim.drop = !sim.drop;
      break;
  }
  return { ...state, sim };
}
export function useSimulation(options: Options, dialogOpen: boolean) {
  const [state, dispatch] = useReducer(reducer, options, init);
  const { running, pace } = state;
  useEffect(() => {
    if (!running || dialogOpen) return;
    const interval = window.setInterval(
      () => dispatch({ type: "advance", ticks: Math.max(1, 2 * pace) }),
      pace === 0.25 ? 200 : 100,
    );
    return () => window.clearInterval(interval);
  }, [running, pace, dialogOpen]);
  return { ...state, dispatch };
}
export type Controls = ReturnType<typeof useSimulation>;
