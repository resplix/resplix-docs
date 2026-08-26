import { useState } from 'react';
import { BarChart3, Zap, Shield, Database, Cpu } from 'lucide-react';

export function BenchmarksExplorer() {
  const [selectedSuite, setSelectedSuite] = useState<'radixip' | 'pgstream'>('radixip');

  const radixData = [
    { name: 'RadixIP (Resplix)', latency: 64.2, allocs: 0, throughput: 15.58, color: 'bg-emerald-500', note: 'Zero heap allocations, contiguous L1 cache arena' },
    { name: 'Linux IPSet (Kernel)', latency: 210.4, allocs: 0, throughput: 4.75, color: 'bg-blue-500', note: 'Kernel space syscall boundary overhead' },
    { name: 'Standard Patricia Trie', latency: 412.5, allocs: 3, throughput: 2.42, color: 'bg-amber-500', note: 'Pointer dereference branch misses & GC churn' },
    { name: 'Go sync.Map / Hash', latency: 834.1, allocs: 8, throughput: 1.20, color: 'bg-rose-500', note: 'High lock contention & frequent hash collision buckets' },
  ];

  const pgStreamData = [
    { dataset: '100 GB Postgres DB', pgdump: '38 minutes (Single-thread)', pgstream: '3.2 minutes (16 Workers)', speedup: '11.8x faster' },
    { dataset: '1.0 TB Production Cluster', pgdump: '6.4 hours (Lock risk)', pgstream: '24 minutes (Distributed)', speedup: '16.0x faster' },
    { dataset: '10.0 TB Enterprise Core', pgdump: 'Failed (OOM / Bloat)', pgstream: '3.8 hours (Checkpoint Resumable)', speedup: 'Production Proven' },
  ];

  return (
    <div className="my-8 p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121824] shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
              Official Benchmark Explorer
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Rigorous performance tests executed on standardized bare-metal hardware.
            </p>
          </div>
        </div>

        <div className="flex rounded-lg border border-neutral-200 dark:border-neutral-800 p-0.5 bg-neutral-100 dark:bg-neutral-900">
          <button
            onClick={() => setSelectedSuite('radixip')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
              selectedSuite === 'radixip'
                ? 'bg-white dark:bg-[#1c2433] text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            RadixIP Engine (ns)
          </button>
          <button
            onClick={() => setSelectedSuite('pgstream')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
              selectedSuite === 'pgstream'
                ? 'bg-white dark:bg-[#1c2433] text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            pg-stream vs pg_dump
          </button>
        </div>
      </div>

      {selectedSuite === 'radixip' ? (
        <div className="my-4 space-y-4">
          <div className="text-xs text-neutral-500">
            Target: 1,000,000 active BGP routes &middot; 10M lookups &middot; Single Core AMD EPYC 7763
          </div>

          <div className="space-y-3">
            {radixData.map((item, idx) => {
              const maxLatency = 850;
              const barWidth = Math.min(100, Math.max(8, (item.latency / maxLatency) * 100));

              return (
                <div key={idx} className="p-3 rounded-lg bg-neutral-50 dark:bg-[#0e131d] border border-neutral-200 dark:border-neutral-800">
                  <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                    <span className="font-semibold text-neutral-900 dark:text-white">{item.name}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      {item.latency} ns/op &middot; {item.allocs} allocs
                    </span>
                  </div>

                  <div className="w-full h-2.5 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden mb-1.5">
                    <div
                      className={`h-full ${item.color}`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-neutral-500 font-sans">
                    <span>{item.note}</span>
                    <span className="font-mono font-medium text-neutral-700 dark:text-neutral-300">
                      {item.throughput}M ops/sec
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="my-4 space-y-3">
          <div className="text-xs text-neutral-500 mb-2">
            Comparison on 16-Core AWS EC2 \`c6i.4xlarge\` streaming to AWS S3 us-west-2
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-left text-neutral-500">
                  <th className="pb-2 font-medium">Dataset Scale</th>
                  <th className="pb-2 font-medium text-rose-500">Standard pg_dump</th>
                  <th className="pb-2 font-medium text-emerald-500">Resplix pg-stream</th>
                  <th className="pb-2 font-medium text-right">Advantage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {pgStreamData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-neutral-50 dark:hover:bg-neutral-900/40">
                    <td className="py-3 font-semibold text-neutral-900 dark:text-white">{row.dataset}</td>
                    <td className="py-3 text-neutral-600 dark:text-neutral-400">{row.pgdump}</td>
                    <td className="py-3 text-emerald-600 dark:text-emerald-400 font-bold">{row.pgstream}</td>
                    <td className="py-3 text-right">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
                        {row.speedup}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
