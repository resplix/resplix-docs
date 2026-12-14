import { useEffect, useState, type FormEvent } from 'react';

type Rule = { prefix: string; decision: string };
type LookupResult = { address: string; matched: string | null; decision: string | null };
type RadixIpWasmEngine = {
  insert(prefix: string, decision: string): void;
  remove(prefix: string): boolean;
  clear(): void;
  size(): number;
  lookup(address: string): string;
};
type RadixIpWasmModule = {
  default(input?: string | URL): Promise<unknown>;
  PlaygroundEngine: new () => RadixIpWasmEngine;
};

let wasmModulePromise: Promise<RadixIpWasmModule> | undefined;

const starterRules: Rule[] = [
  { prefix: '192.0.2.0/24', decision: 'Allow' },
  { prefix: '192.0.2.128/25', decision: 'Rate limit' },
  { prefix: '198.51.100.0/24', decision: 'Block' },
  { prefix: '2001:db8::/32', decision: 'Allow' },
  { prefix: '2001:db8:42::/48', decision: 'Block' },
];
const sampleAddresses = ['192.0.2.5', '192.0.2.150', '198.51.100.2', '2001:db8:42::1', '2001:db9::1'];

async function loadEngine() {
  wasmModulePromise ??= import('../../generated/radixip-wasm/radixip_playground.js').then(async (loaded) => {
    const module = loaded as RadixIpWasmModule;
    await module.default();
    return module;
  });
  const module = await wasmModulePromise;
  return new module.PlaygroundEngine();
}

function loadRules(engine: RadixIpWasmEngine, rules: Rule[]) {
  for (const rule of rules) engine.insert(rule.prefix, rule.decision);
}

export function RadixIPPlayground() {
  const [engine, setEngine] = useState<RadixIpWasmEngine | null>(null);
  const [loadError, setLoadError] = useState('');
  const [rules, setRules] = useState(starterRules);
  const [address, setAddress] = useState('192.0.2.150');
  const [prefix, setPrefix] = useState('203.0.113.0/24');
  const [decision, setDecision] = useState('Block');
  const [result, setResult] = useState<LookupResult | null>(null);
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    let active = true;
    loadEngine()
      .then((loaded) => {
        loadRules(loaded, starterRules);
        if (active) {
          setEngine(loaded);
          setResult(JSON.parse(loaded.lookup('192.0.2.150')) as LookupResult);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(`The RadixIP WebAssembly module could not be loaded: ${error instanceof Error ? error.message : String(error)}`);
        }
      });
    return () => { active = false; };
  }, []);

  function runLookup(value = address) {
    if (!engine) return;
    try {
      setResult(JSON.parse(engine.lookup(value.trim())) as LookupResult);
      setLookupError('');
    } catch (error) {
      setResult(null);
      setLookupError(error instanceof Error ? error.message : String(error));
    }
  }

  function submitLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runLookup();
  }

  function addRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!engine) return;
    try {
      engine.insert(prefix.trim(), decision);
      setRules((current) => {
        const next = current.filter((rule) => rule.prefix !== prefix.trim());
        return [...next, { prefix: prefix.trim(), decision }].sort((left, right) => left.prefix.localeCompare(right.prefix));
      });
      setLookupError('');
      runLookup();
    } catch (error) {
      setLookupError(error instanceof Error ? error.message : String(error));
    }
  }

  function removeRule(cidr: string) {
    if (!engine) return;
    try {
      engine.remove(cidr);
      setRules((current) => current.filter((rule) => rule.prefix !== cidr));
      runLookup();
      setLookupError('');
    } catch (error) {
      setLookupError(error instanceof Error ? error.message : String(error));
    }
  }

  function resetRules() {
    if (!engine) return;
    engine.clear();
    loadRules(engine, starterRules);
    setRules(starterRules);
    runLookup();
    setLookupError('');
  }

  return (
    <section className="my-6 space-y-5 rounded-lg border border-border bg-card p-4 sm:p-6">
      <div>
        <p className="text-sm text-muted-foreground">
          Runs the RadixIP compressed trie in your browser through WebAssembly. Your rules stay on this device.
        </p>
        <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">
          {loadError || (engine ? `Engine ready · ${engine.size()} prefixes loaded` : 'Loading RadixIP WebAssembly engine…')}
        </p>
      </div>

      <form onSubmit={submitLookup} className="space-y-2">
        <label htmlFor="radix-ip-input" className="block font-semibold">Look up an IPv4 or IPv6 address</label>
        <div className="flex flex-wrap gap-2">
          <input id="radix-ip-input" className="min-w-0 flex-1 rounded border border-border bg-background p-2 font-mono"
            value={address} onChange={(event) => setAddress(event.target.value)} placeholder="192.0.2.150" />
          <button disabled={!engine} className="rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50" type="submit">
            Find longest match
          </button>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Sample IP addresses">
          {sampleAddresses.map((ip) => (
            <button key={ip} type="button" className="rounded border border-border px-2 py-1 font-mono text-xs"
              onClick={() => { setAddress(ip); runLookup(ip); }}>{ip}</button>
          ))}
        </div>
      </form>

      <div className="rounded bg-muted p-3" aria-live="polite">
        {lookupError ? <p className="font-mono text-sm text-destructive">{lookupError}</p> : result ? (
          <div className="space-y-1 font-mono text-sm">
            <p>Address: <strong>{result.address}</strong></p>
            {result.matched ? <>
              <p>Longest match: <strong>{result.matched}</strong></p>
              <p>Decision: <strong>{result.decision}</strong></p>
            </> : <p>No matching prefix.</p>}
          </div>
        ) : <p className="text-sm text-muted-foreground">Enter an address to run a lookup.</p>}
      </div>

      <form onSubmit={addRule} className="space-y-2 border-t border-border pt-4">
        <h3 className="font-semibold">Add or replace a rule</h3>
        <div className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="radix-ip-prefix">CIDR prefix</label>
          <input id="radix-ip-prefix" className="min-w-0 flex-1 rounded border border-border bg-background p-2 font-mono"
            value={prefix} onChange={(event) => setPrefix(event.target.value)} placeholder="203.0.113.0/24" />
          <label className="sr-only" htmlFor="radix-ip-decision">Decision</label>
          <select id="radix-ip-decision" className="rounded border border-border bg-background p-2" value={decision}
            onChange={(event) => setDecision(event.target.value)}>
            {['Allow', 'Rate limit', 'Block'].map((value) => <option key={value}>{value}</option>)}
          </select>
          <button disabled={!engine} className="rounded border border-border px-4 py-2 disabled:opacity-50" type="submit">Add rule</button>
          <button disabled={!engine} className="rounded border border-border px-4 py-2 disabled:opacity-50" type="button" onClick={resetRules}>Reset</button>
        </div>
      </form>

      <div>
        <h3 className="mb-2 font-semibold">Loaded prefixes <span className="font-normal text-muted-foreground">({rules.length})</span></h3>
        <ul className="divide-y divide-border rounded border border-border">
          {rules.map((rule) => (
            <li key={rule.prefix} className="flex items-center justify-between gap-3 p-2 font-mono text-sm">
              <span><code>{rule.prefix}</code><span className="ml-2 font-sans text-muted-foreground">{rule.decision}</span></span>
              <button type="button" disabled={!engine} className="rounded px-2 py-1 font-sans text-xs text-muted-foreground hover:bg-muted disabled:opacity-50"
                onClick={() => removeRule(rule.prefix)} aria-label={`Remove ${rule.prefix}`}>Remove</button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
