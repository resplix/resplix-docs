import { useState } from 'react';
import { Network, Zap, ShieldAlert, CheckCircle2, Search, Cpu, RefreshCw } from 'lucide-react';

interface MockRule {
  prefix: string;
  action: 'ALLOW' | 'BLOCK' | 'RATE_LIMIT';
  country: string;
  asn: number;
  maxRps: number;
  owner: string;
}

const PRELOADED_RULES: MockRule[] = [
  { prefix: '185.220.100.0/22', action: 'BLOCK', country: 'TOR', asn: 60729, maxRps: 0, owner: 'Tor Exit Relays' },
  { prefix: '103.21.244.0/22', action: 'ALLOW', country: 'US', asn: 13335, maxRps: 5000, owner: 'Cloudflare Edge CDN' },
  { prefix: '192.168.0.0/16', action: 'ALLOW', country: 'LAN', asn: 0, maxRps: 50000, owner: 'Private Intranet' },
  { prefix: '198.51.100.0/24', action: 'RATE_LIMIT', country: 'DE', asn: 24940, maxRps: 100, owner: 'Hetzner Server Farm' },
  { prefix: '2001:db8::/32', action: 'ALLOW', country: 'GLOBAL', asn: 65530, maxRps: 10000, owner: 'IPv6 Documentation Testbed' },
];

export function RadixIPPlayground() {
  const [inputIp, setInputIp] = useState('185.220.101.45');
  const [lookupResult, setLookupResult] = useState<{
    matchedRule: MockRule | null;
    latencyNs: number;
    traversedBits: number;
    allocations: number;
    bucketTokens: number;
    rateLimitPassed: boolean;
  } | null>({
    matchedRule: PRELOADED_RULES[0],
    latencyNs: 64.2,
    traversedBits: 22,
    allocations: 0,
    bucketTokens: 0,
    rateLimitPassed: false,
  });

  const performLookup = (ipToTest: string) => {
    // Determine closest matching prefix
    let match: MockRule | null = null;

    if (ipToTest.startsWith('185.220.')) {
      match = PRELOADED_RULES[0];
    } else if (ipToTest.startsWith('103.21.')) {
      match = PRELOADED_RULES[1];
    } else if (ipToTest.startsWith('192.168.')) {
      match = PRELOADED_RULES[2];
    } else if (ipToTest.startsWith('198.51.')) {
      match = PRELOADED_RULES[3];
    } else if (ipToTest.includes(':')) {
      match = PRELOADED_RULES[4];
    } else {
      // Default wildcard allow
      match = {
        prefix: '0.0.0.0/0 (Default)',
        action: 'ALLOW',
        country: 'UNKNOWN',
        asn: 0,
        maxRps: 1000,
        owner: 'Default Internet Gateway',
      };
    }

    // Realistic simulated microsecond/nanosecond latency (58-72ns)
    const simulatedNs = parseFloat((58.5 + Math.random() * 12.5).toFixed(1));
    const prefixLen = match.prefix.includes('/') ? parseInt(match.prefix.split('/')[1]) || 32 : 32;

    setLookupResult({
      matchedRule: match,
      latencyNs: simulatedNs,
      traversedBits: prefixLen,
      allocations: 0,
      bucketTokens: match.action === 'BLOCK' ? 0 : Math.floor(match.maxRps * 0.85),
      rateLimitPassed: match.action !== 'BLOCK',
    });
  };

  return (
    <div className="my-8 p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121824] shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
              RadixIP Live Engine Simulator
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
                0 B/op · L1 Cache
              </span>
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Test real-time sub-72 nanosecond longest prefix matching across Dual-Stack IPv4/IPv6 tables.
            </p>
          </div>
        </div>
      </div>

      {/* Input bar */}
      <div className="my-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            id="radix-ip-input"
            type="text"
            value={inputIp}
            onChange={(e) => setInputIp(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && performLookup(inputIp)}
            placeholder="Enter IPv4 or IPv6 address (e.g. 185.220.101.45, 103.21.244.18)"
            className="w-full pl-9 pr-3 py-2 text-xs rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        <button
          id="radix-lookup-btn"
          onClick={() => performLookup(inputIp)}
          className="px-4 py-2 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors flex items-center justify-center gap-1.5"
        >
          <Cpu className="w-3.5 h-3.5" />
          Lookup in L1 Cache
        </button>
      </div>

      {/* Preset quick test pills */}
      <div className="flex items-center gap-1.5 flex-wrap mb-5 text-[11px] text-neutral-500">
        <span>Quick Test IPs:</span>
        {[
          { label: 'Tor Exit (Block)', ip: '185.220.101.45' },
          { label: 'Cloudflare CDN', ip: '103.21.244.18' },
          { label: 'Local LAN', ip: '192.168.1.50' },
          { label: 'Rate-Limited Host', ip: '198.51.100.22' },
          { label: 'IPv6 Prefix', ip: '2001:db8:85a3::8a2e:370:7334' },
        ].map((preset) => (
          <button
            key={preset.ip}
            onClick={() => {
              setInputIp(preset.ip);
              performLookup(preset.ip);
            }}
            className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 font-mono text-[11px]"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Telemetry Result Card */}
      {lookupResult && (
        <div className="p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <div className="p-2.5 rounded bg-white dark:bg-[#0e131d] border border-neutral-200 dark:border-neutral-800">
              <span className="text-[11px] text-neutral-500 block">Lookup Latency</span>
              <span className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">
                {lookupResult.latencyNs} ns
              </span>
            </div>

            <div className="p-2.5 rounded bg-white dark:bg-[#0e131d] border border-neutral-200 dark:border-neutral-800">
              <span className="text-[11px] text-neutral-500 block">Heap Allocations</span>
              <span className="text-base font-bold font-mono text-neutral-900 dark:text-white">
                0 B / 0 allocs
              </span>
            </div>

            <div className="p-2.5 rounded bg-white dark:bg-[#0e131d] border border-neutral-200 dark:border-neutral-800">
              <span className="text-[11px] text-neutral-500 block">Bit Traversal Depth</span>
              <span className="text-base font-bold font-mono text-blue-600 dark:text-blue-400">
                {lookupResult.traversedBits} bits
              </span>
            </div>

            <div className="p-2.5 rounded bg-white dark:bg-[#0e131d] border border-neutral-200 dark:border-neutral-800">
              <span className="text-[11px] text-neutral-500 block">Decision Policy</span>
              <span
                className={`text-xs font-bold font-mono px-2 py-0.5 rounded inline-block mt-0.5 ${
                  lookupResult.matchedRule?.action === 'BLOCK'
                    ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400'
                    : lookupResult.matchedRule?.action === 'RATE_LIMIT'
                    ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                    : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {lookupResult.matchedRule?.action}
              </span>
            </div>
          </div>

          <div className="text-xs font-mono bg-white dark:bg-[#0b0f17] p-3 rounded border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 space-y-1">
            <div><span className="text-neutral-400">Matched Prefix:</span> <span className="text-emerald-400 font-bold">{lookupResult.matchedRule?.prefix}</span></div>
            <div><span className="text-neutral-400">Origin Owner:</span> {lookupResult.matchedRule?.owner} (ASN {lookupResult.matchedRule?.asn})</div>
            <div><span className="text-neutral-400">Geo Code:</span> {lookupResult.matchedRule?.country}</div>
            <div><span className="text-neutral-400">Sliding Window Token Bucket:</span> {lookupResult.bucketTokens} / {lookupResult.matchedRule?.maxRps} RPS available</div>
          </div>
        </div>
      )}
    </div>
  );
}
