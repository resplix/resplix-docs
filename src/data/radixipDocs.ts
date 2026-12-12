import type { DocPage } from '../types';

export const RADIXIP_PAGES: DocPage[] = [
  // ==================== RADIXIP ====================
  {
    id: 'radixip-overview',
    title: 'RadixIP: Zero-Allocation IP Engine',
    slug: 'radixip',
    category: 'radixip',
    categoryLabel: 'RadixIP',
    summary: 'IP prefix matching, policy enforcement, and rate limiting for applications and gRPC sidecars.',
    readTime: '5 min read',
    badge: 'MIT Licensed',
    badgeVariant: 'purple',
    githubRepo: 'https://github.com/resplix/radixip',
    license: 'MIT',
    sections: [
      {
        id: 'radixip-intro',
        title: 'One Engine. Zero Allocations.',
        content: `RadixIP is an ultra-high performance routing, IP policy, and rate limiting engine written for edge gateways, reverse proxies, and DDoS mitigation fabrics.

While standard hash maps or linear CIDR scans experience severe latency spikes (500ns–15µs) and heavy garbage collection pressure under load, RadixIP utilizes a compressed contiguous 32-bit/128-bit Radix Tree (Patricia Trie) that executes longest-prefix matching directly in L1/L2 CPU cache:
- **60–72 nanosecond** mean lookup time across 1,000,000 active BGP routes.
- **0 heap allocations** per lookup (\`0 B/op\`).
- Dual-stack **IPv4 & IPv6** native support.
- Built-in **sliding window token bucket** rate limiters with atomic CAS operations.
- Dynamic runtime updates with **lock-free RCU** (Read-Copy-Update) concurrency.`,
      },
      {
        id: 'radixip-benchmarks-preview',
        title: 'Engine Micro-Benchmark Comparison',
        content: `Benchmarked on AMD EPYC 7763 (Single Core, 1M CIDRs, 10M lookups):`,
        codeSnippets: [
          {
            language: 'bash',
            label: 'Benchmark Results (go test -bench=.)',
            code: `BenchmarkRadixIP_LookupIPv4-32      18294819        64.2 ns/op        0 B/op       0 allocs/op
BenchmarkRadixIP_LookupIPv6-32      15829104        71.8 ns/op        0 B/op       0 allocs/op
BenchmarkStandard_Trie-32            2849102       412.5 ns/op      128 B/op       3 allocs/op
BenchmarkStandard_HashMap-32         1204910       834.1 ns/op      312 B/op       8 allocs/op`
          }
        ]
      }
    ],
    relatedPages: ['radixip-quickstart', 'radixip-architecture', 'radixip-benchmarks']
  },

  {
    id: 'radixip-quickstart',
    title: 'RadixIP: Quick Start & First Lookup',
    slug: 'radixip/quick-start',
    category: 'radixip',
    categoryLabel: 'RadixIP',
    summary: 'Initialize RadixIP, populate CIDR routing tables, and perform sub-100ns IP policy lookups.',
    readTime: '4 min read',
    badge: 'Quickstart',
    badgeVariant: 'success',
    githubRepo: 'https://github.com/resplix/radixip',
    license: 'MIT',
    sections: [
      {
        id: 'radixip-code-examples',
        title: 'Building Your First IP Filter',
        content: `Add CIDR rules and execute instant classification in Go or Rust:`,
        codeSnippets: [
          {
            language: 'go',
            label: 'Go',
            code: `package main

import (
    "fmt"
    "net/netip"
    "github.com/resplix/radixip"
)

type RoutePolicy struct {
    Action   string
    Country  string
    ASN      uint32
    MaxRPS   int
}

func main() {
    // Initialize lock-free engine
    engine := radixip.New[RoutePolicy]()

    // Insert CIDR blocks
    engine.InsertCIDR("192.168.0.0/16", RoutePolicy{Action: "ALLOW", Country: "LAN", ASN: 0, MaxRPS: 10000})
    engine.InsertCIDR("103.21.244.0/22", RoutePolicy{Action: "ALLOW", Country: "US", ASN: 13335, MaxRPS: 5000})
    engine.InsertCIDR("185.220.100.0/22", RoutePolicy{Action: "BLOCK", Country: "TOR", ASN: 60729, MaxRPS: 0})

    // Sub-70ns lookup
    targetIP := netip.MustParseAddr("185.220.101.45")
    policy, matched, ok := engine.Lookup(targetIP)

    if ok {
        fmt.Printf("Matched Prefix: %s | Action: %s | Country: %s\n", matched, policy.Action, policy.Country)
        // Output: Matched Prefix: 185.220.100.0/22 | Action: BLOCK | Country: TOR
    }
}`
          },
          {
            language: 'rust',
            label: 'Rust',
            code: `use radixip::{RadixTree, Action};
use std::net::IpAddr;

#[derive(Clone, Debug)]
struct Policy {
    action: Action,
    country: &'static str,
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut tree = RadixTree::<Policy>::new();

    tree.insert_cidr("192.168.0.0/16", Policy { action: Action::Allow, country: "LAN" })?;
    tree.insert_cidr("185.220.100.0/22", Policy { action: Action::Block, country: "TOR" })?;

    let ip: IpAddr = "185.220.101.45".parse()?;
    if let Some((prefix, policy)) = tree.lookup(ip) {
        println!("Hit prefix {} -> {:?}", prefix, policy);
    }
    Ok(())
}`
          }
        ]
      }
    ],
    relatedPages: ['radixip-architecture', 'radixip-benchmarks']
  },

  {
    id: 'radixip-architecture',
    title: 'RadixIP: Architecture & Memory Layout',
    slug: 'radixip/architecture',
    category: 'radixip',
    categoryLabel: 'RadixIP',
    summary: 'Deep dive into cache line alignment, bit-level node branching, and lock-free RCU memory reclamation.',
    readTime: '6 min read',
    badge: 'Deep Dive',
    badgeVariant: 'info',
    githubRepo: 'https://github.com/resplix/radixip',
    license: 'MIT',
    sections: [
      {
        id: 'memory-layout',
        title: 'Contiguous Node Packing & Cache Alignment',
        content: `Traditional Patricia tries allocate individual node structs on the heap via pointers, causing frequent CPU branch mispredictions and L3 cache misses during tree traversals.

RadixIP packs nodes into a contiguous linear memory arena (64-byte aligned to fit standard x86-64 / ARM Neoverse CPU cache lines). Each bit comparison in an IPv4 (32-bit) or IPv6 (128-bit) address navigates index offsets rather than dereferencing dynamic pointers.

### Concurrency Model:
- **Read Path**: Completely lock-free. Reads require zero mutexes, atomics, or channels, allowing linear scaling across hundreds of worker CPU threads.
- **Write Path**: Single-writer or copy-on-write RCU. Updates swap atomic root pointers seamlessly while in-flight lookups continue uninterrupted.`,
      }
    ],
    relatedPages: ['radixip-benchmarks', 'radixip-overview']
  },

  {
    id: 'radixip-benchmarks',
    title: 'RadixIP: Performance Benchmarks',
    slug: 'radixip/benchmarks',
    category: 'radixip',
    categoryLabel: 'RadixIP',
    summary: 'Comparative micro-benchmarks against hash maps, IPTables, Linux IPSet, and standard Patricia trees.',
    readTime: '4 min read',
    badge: 'Verified',
    badgeVariant: 'success',
    githubRepo: 'https://github.com/resplix/radixip',
    license: 'MIT',
    sections: [
      {
        id: 'benchmark-tables',
        title: 'Micro-Benchmark Results',
        content: `Comprehensive test suite executed over 10 million random IP lookups across 1,000,000 real-world BGP and GeoIP routing prefixes:`,
        codeSnippets: [
          {
            language: 'bash',
            label: 'Benchmark Comparison',
            code: `| Lookup Implementation   | Mean Latency (ns) | Allocations/Op | Throughput (Ops/sec) | Memory Footprint |
|-------------------------|-------------------|----------------|----------------------|------------------|
| RadixIP (v1.0.0)        | 64.2 ns           | 0 allocs       | 15,576,324 ops/s     | 18.4 MB          |
| Linux IPSet (Kernel)    | 210.4 ns          | N/A (Syscall)  | 4,752,000 ops/s      | Kernel Table     |
| Standard Radix / Trie   | 412.5 ns          | 3 allocs       | 2,424,000 ops/s      | 64.2 MB          |
| Linear CIDR Scan        | 8,920.0 ns        | 12 allocs      | 112,000 ops/s        | 22.0 MB          |`
          }
        ]
      }
    ],
    relatedPages: ['radixip-quickstart', 'radixip-overview']
  },

  {
    id: 'radixip-distributed', slug: 'radixip/distributed', title: 'RadixIP: Shared Redis quotas',
    category: 'radixip', categoryLabel: 'RadixIP',
    summary: 'Coordinate Go and Rust gRPC quota decisions through a Redis primary.',
    readTime: '4 min read', githubRepo: 'https://github.com/Mwangi-Derrick/radixip',
    sections: [
      {
        id: 'configure', title: 'Configure the sidecar',
        content: 'For a build with the shared quota backend, set the quota Redis URL and a common deployment namespace. The application supplies rules in the usual RadixIP policy YAML. The Redis quota endpoint is independent of XDP blocklist synchronization.',
        codeSnippets: [{ language: 'bash', label: 'Environment', code: 'export RADIXIP_RATE_LIMIT_REDIS_URL=redis://redis.internal:6379/0\nexport RADIXIP_RATE_LIMIT_NAMESPACE=payments\nexport RADIXIP_RATE_LIMIT_MODE=atomic' }],
      },
      { id: 'modes', title: 'Choose an admission mode', content: 'Atomic mode charges quota through Redis for each decision and can charge both IP and subnet. Reserved mode uses expiring allowances for token bucket and fixed window with one bucket key. Keep each deployment on one mode and use the same rules on every instance.' },
      { id: 'failover', title: 'Redis Sentinel', content: 'Set RADIXIP_RATE_LIMIT_SENTINELS to comma-separated seed addresses and RADIXIP_RATE_LIMIT_SENTINEL_MASTER to the monitored service name. Use a Redis operator primary service as a direct endpoint on Kubernetes. Rehearse quota behaviour during promotion because asynchronous replication can lose counter writes.' },
    ],
    relatedPages: ['radixip-overview', 'radixip-quickstart'],
  },
  {
    id: 'radixip-bindings',
    slug: 'radixip/bindings',
    title: 'RadixIP: Python, Node, and C policy bindings',
    category: 'radixip',
    categoryLabel: 'RadixIP',
    summary: 'Embed the local RadixIP policy engine in Python, Node.js, C, and C++ applications.',
    readTime: '3 min read',
    githubRepo: 'https://github.com/Mwangi-Derrick/radixip',
    sections: [
      {
        id: 'install-bindings',
        title: 'Install the binding',
        content: 'Install the Python 3.12 wheel from PyPI, the Node package from npm, or the [C and C++ libraries from GitHub](https://github.com/Mwangi-Derrick/radixip/releases/tag/c-lib-v1.3.1). All three distributions support Linux and macOS on x86-64 and ARM64, and Windows on x86-64.',
        codeSnippets: [
          { language: 'bash', label: 'Python', code: 'python3.12 -m pip install radixip==1.3.1' },
          { language: 'bash', label: 'Node.js', code: 'npm install radixip@1.1.1' },
        ],
      },
      {
        id: 'configure-policy',
        title: 'Configure a local rate limit',
        content: 'Choose token bucket, leaky bucket, fixed window counter, sliding window log, or sliding window counter in the shared YAML. Reuse one policy instance per application process so requests share its local state.',
        codeSnippets: [
          { language: 'yaml', label: 'radixip.yaml', code: 'radixip:\n  rate_limit:\n    enabled: true\n    algorithm: fixed_window_counter\n    capacity: 100\n    window_seconds: 60' },
          { language: 'python', label: 'Python', code: "from radixip import RadixPolicy\n\npolicy = RadixPolicy.from_yaml('radixip.yaml')\nresult = policy.check_ip('203.0.113.5')\nprint(result['decision'])" },
          { language: 'node', label: 'Node.js', code: "const { RadixPolicy } = require('radixip');\n\nconst policy = RadixPolicy.fromYaml('radixip.yaml');\nconst result = policy.checkIp('203.0.113.5');\nconsole.log(result.decision);" },
        ],
      },
      {
        id: 'c-policy',
        title: 'Call the policy from C or C++',
        content: 'Include radixip_policy.h and link against radixip_policy_ffi. Initialize the handle from the YAML policy and reuse it for checks. IPv4 uses family 4 and the first four bytes. IPv6 uses family 6 and all sixteen bytes. See the [C and C++ integration guide](https://github.com/Mwangi-Derrick/radixip/blob/main/lib/cpp/README.md) for build and linker commands.',
        codeSnippets: [
          { language: 'cabi', label: 'C', code: `#include "radixip_policy.h"

int main(void) {
    int error = 0;
    RadixPolicyHandle *policy = radix_policy_new_from_yaml("radixip.yaml", &error);
    if (!policy) return 1;

    RadixIpValue ip = { .family = 4, .bytes = {203, 0, 113, 5} };
    RadixPolicyResult result;
    int status = radix_policy_check(policy, &ip, &result);
    radix_policy_free(policy);
    return status == 0 && result.decision == RADIX_POLICY_ALLOW ? 0 : 1;
}` },
        ],
      },
      {
        id: 'policy-requests',
        title: 'Apply route rules',
        content: 'When the policy includes per-route limits, use check_request in Python or checkRequest in Node and supply the client IP, HTTP method, and route path. Use the distributed gRPC sidecars when quotas must be shared between processes.',
      },
    ],
    relatedPages: ['radixip-distributed', 'radixip-quickstart'],
  },
];
