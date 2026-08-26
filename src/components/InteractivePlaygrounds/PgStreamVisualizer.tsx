import { useState, useEffect } from 'react';
import { Layers, CheckCircle2, Play, Pause, RotateCcw, ArrowRight, ShieldCheck, Database, HardDrive } from 'lucide-react';

interface WorkerState {
  id: number;
  range: string;
  progress: number;
  status: 'streaming' | 'completed' | 'checkpointed';
  currentCtid: string;
  s3Part: string;
}

export function PgStreamVisualizer() {
  const [isRunning, setIsRunning] = useState(false);
  const [totalBackedUpGb, setTotalBackedUpGb] = useState(482.4);
  const [workers, setWorkers] = useState<WorkerState[]>([
    { id: 1, range: 'CTID: 0 - 25,000', progress: 84, status: 'streaming', currentCtid: '(21040, 14)', s3Part: 'part-0001.parquet' },
    { id: 2, range: 'CTID: 25,001 - 50,000', progress: 76, status: 'streaming', currentCtid: '(38102, 9)', s3Part: 'part-0002.parquet' },
    { id: 3, range: 'CTID: 50,001 - 75,000', progress: 92, status: 'checkpointed', currentCtid: '(69201, 32)', s3Part: 'part-0003.parquet' },
    { id: 4, range: 'CTID: 75,001 - 100,000', progress: 100, status: 'completed', currentCtid: '(100000, 0)', s3Part: 'part-0004.parquet' },
  ]);

  useEffect(() => {
    let interval: any;
    if (isRunning) {
      interval = setInterval(() => {
        setWorkers((prev) =>
          prev.map((w) => {
            if (w.progress >= 100) {
              return { ...w, status: 'completed', progress: 100 };
            }
            const nextProg = Math.min(100, w.progress + Math.floor(Math.random() * 4) + 1);
            return {
              ...w,
              progress: nextProg,
              status: nextProg >= 100 ? 'completed' : nextProg % 10 === 0 ? 'checkpointed' : 'streaming',
            };
          })
        );
        setTotalBackedUpGb((prev) => parseFloat((prev + 1.2).toFixed(1)));
      }, 600);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const resetSimulation = () => {
    setIsRunning(false);
    setTotalBackedUpGb(482.4);
    setWorkers([
      { id: 1, range: 'CTID: 0 - 25,000', progress: 20, status: 'streaming', currentCtid: '(5000, 14)', s3Part: 'part-0001.parquet' },
      { id: 2, range: 'CTID: 25,001 - 50,000', progress: 15, status: 'streaming', currentCtid: '(28000, 9)', s3Part: 'part-0002.parquet' },
      { id: 3, range: 'CTID: 50,001 - 75,000', progress: 35, status: 'streaming', currentCtid: '(58000, 32)', s3Part: 'part-0003.parquet' },
      { id: 4, range: 'CTID: 75,001 - 100,000', progress: 10, status: 'streaming', currentCtid: '(77000, 2)', s3Part: 'part-0004.parquet' },
    ]);
  };

  return (
    <div className="my-8 p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121824] shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
              pg-stream: Distributed CTID Engine
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-medium">
                WAL + Checkpointed
              </span>
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Live visualization of physical page block range distribution streaming directly to S3 Parquet.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="pg-stream-run-btn"
            onClick={() => setIsRunning(!isRunning)}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              isRunning
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                : 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
            }`}
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? 'Pause Stream' : 'Start Stream Workers'}
          </button>
          <button
            onClick={resetSimulation}
            className="p-1.5 rounded-md border border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
            title="Reset Simulation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Cluster telemetry banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
        <div className="p-2.5 rounded bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800">
          <span className="text-[11px] text-neutral-500">Active Workers</span>
          <span className="text-sm font-bold font-mono text-neutral-900 dark:text-white block mt-0.5">4 Distributed Nodes</span>
        </div>
        <div className="p-2.5 rounded bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800">
          <span className="text-[11px] text-neutral-500">Backed Up Volume</span>
          <span className="text-sm font-bold font-mono text-indigo-600 dark:text-indigo-400 block mt-0.5">{totalBackedUpGb} GB</span>
        </div>
        <div className="p-2.5 rounded bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800">
          <span className="text-[11px] text-neutral-500">Locking Mode</span>
          <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400 block mt-0.5">Zero-Lock (Non-blocking)</span>
        </div>
        <div className="p-2.5 rounded bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800">
          <span className="text-[11px] text-neutral-500">Storage Format</span>
          <span className="text-sm font-bold font-mono text-neutral-900 dark:text-white block mt-0.5">S3 Zstd Parquet</span>
        </div>
      </div>

      {/* Distributed Workers Grid */}
      <div className="space-y-2.5 my-4">
        {workers.map((worker) => (
          <div
            key={worker.id}
            className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0f141d]"
          >
            <div className="flex items-center justify-between text-xs font-mono mb-1.5">
              <span className="font-semibold text-neutral-900 dark:text-white flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-blue-500" />
                Worker #{worker.id} &middot; <span className="text-neutral-500">{worker.range}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="text-neutral-400">Current: {worker.currentCtid}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    worker.status === 'completed'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : worker.status === 'checkpointed'
                      ? 'bg-indigo-500/20 text-indigo-400'
                      : 'bg-blue-500/20 text-blue-400 animate-pulse'
                  }`}
                >
                  {worker.status.toUpperCase()}
                </span>
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  worker.status === 'completed'
                    ? 'bg-emerald-500'
                    : 'bg-gradient-to-r from-blue-500 to-indigo-500'
                }`}
                style={{ width: `${worker.progress}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500 mt-1">
              <span>Streaming &rarr; {worker.s3Part}</span>
              <span>{worker.progress}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
