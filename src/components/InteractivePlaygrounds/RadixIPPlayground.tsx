import { useState } from 'react';

const rules = [
  { prefix: '192.0.2.0/24', decision: 'Allow' },
  { prefix: '192.0.2.128/25', decision: 'Rate limit' },
  { prefix: '198.51.100.0/24', decision: 'Block' },
  { prefix: '2001:db8::/32', decision: 'Allow' },
  { prefix: '2001:db8:42::/48', decision: 'Block' },
];

function parseAddress(value: string): { bits: bigint; width: number } | undefined {
  const ipv4 = value.split('.');
  if (ipv4.length === 4 && ipv4.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255)) {
    return { bits: ipv4.reduce((bits, part) => (bits << 8n) | BigInt(part), 0n), width: 32 };
  }
  if (!/^[a-f0-9.:]+$/i.test(value) || !value.includes(':')) return;
  try {
    const canonical = new URL(`http://[${value}]/`).hostname.slice(1, -1);
    const [left, right] = canonical.split('::');
    const start = left ? left.split(':') : [];
    const end = right ? right.split(':') : [];
    const groups = right === undefined ? start : [...start, ...Array<string>(8 - start.length - end.length).fill('0'), ...end];
    return { bits: groups.reduce((bits, group) => (bits << 16n) | BigInt(`0x${group}`), 0n), width: 128 };
  } catch {
    return undefined;
  }
}

function lookup(value: string) {
  const address = parseAddress(value.trim());
  if (!address) return 'Enter a valid IPv4 or IPv6 address.';
  let match: (typeof rules)[number] | undefined;
  let bestLength = -1;
  for (const rule of rules) {
    const [prefix, length] = rule.prefix.split('/');
    const network = parseAddress(prefix);
    if (!network || network.width !== address.width || Number(length) <= bestLength) continue;
    const shift = BigInt(address.width - Number(length));
    if (address.bits >> shift === network.bits >> shift) {
      match = rule;
      bestLength = Number(length);
    }
  }
  return match ? `${match.prefix} → ${match.decision}` : 'No matching prefix.';
}

export function RadixIPPlayground() {
  const [address, setAddress] = useState('192.0.2.150');
  const [result, setResult] = useState(() => lookup('192.0.2.150'));
  return (
    <section className="my-6 rounded-lg border border-border bg-card p-4">
      <form onSubmit={(event) => { event.preventDefault(); setResult(lookup(address)); }}>
        <label htmlFor="radix-ip-input" className="mb-1 block font-semibold">IP address</label>
        <div className="flex flex-wrap gap-2">
          <input id="radix-ip-input" className="min-w-0 flex-1 rounded border border-border bg-background p-2 font-mono"
            value={address} onChange={(event) => setAddress(event.target.value)} />
          <button className="rounded bg-primary px-4 py-2 text-primary-foreground" type="submit">Find longest match</button>
        </div>
      </form>
      <div className="my-3 flex flex-wrap gap-2">
        {['192.0.2.5', '192.0.2.150', '198.51.100.2', '2001:db8:42::1', '2001:db9::1'].map((ip) => (
          <button key={ip} type="button" className="rounded border border-border px-2 py-1 font-mono text-xs"
            onClick={() => { setAddress(ip); setResult(lookup(ip)); }}>{ip}</button>
        ))}
      </div>
      <output className="block rounded bg-muted p-3 font-mono" aria-live="polite">{result}</output>
      <ul className="mt-3">
        {rules.map((rule) => <li key={rule.prefix}><code>{rule.prefix}</code> {rule.decision}</li>)}
      </ul>
    </section>
  );
}
