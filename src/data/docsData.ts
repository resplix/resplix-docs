import { DocPage } from '../types';
import { RECOVERY_PAGES } from './recoveryDocs';

export const DOC_PAGES: DocPage[] = [
  {
    id: 'overview', title: 'Resplix developer documentation', slug: 'overview',
    category: 'overview', categoryLabel: 'Documentation',
    summary: 'Build, operate, and recover data infrastructure with Resplix open-source tools.',
    readTime: '', sections: [],
  },
  // ==================== STOREFRONT ====================
  {
    id: 'storefront-overview',
    title: 'Storefront: Polyglot Storage Abstraction',
    slug: 'storefront',
    category: 'storefront',
    categoryLabel: 'Storefront',
    summary: 'A high-performance storage layer abstracting AWS S3, Cloudflare R2, Google Cloud Storage, Azure Blob, and MinIO across 6 programming languages.',
    readTime: '6 min read',
    badge: 'Apache-2.0',
    badgeVariant: 'purple',
    githubRepo: 'https://github.com/resplix/storefront',
    license: 'Apache-2.0',
    sections: [
      {
        id: 'why-storefront',
        title: 'Why Storefront?',
        content: `Modern backend systems frequently suffer from cloud vendor lock-in and inconsistent storage path conventions across distributed services. A media service in Go might write to one S3 bucket format, while a Python ML worker or Rust transcoder writes to a different directory hierarchy.

Storefront resolves this with:
- **Polyglot parity**: Identical API behaviors in Go, Rust, Node.js, Python, C/C++, and Zig.
- **Deterministic path schemas**: Enforces uniform, auditable tenant paths across every service.
- **Multi-provider agility**: Swap between Cloudflare R2 (zero egress), AWS S3, GCS, and Azure Blob with one configuration line.
- **Direct client uploads**: Built-in presigned URL generation with strict TTLs and cryptographic checksum validation.
- **Lifecycle tier routing**: Automatic transition to cold/archive storage with zero application downtime.`,
      },
      {
        id: 'supported-providers',
        title: 'Multi-Provider Matrix',
        content: `Provider availability depends on the runtime, build features, and the operation. Use the native Go or Rust client for provider-specific access and check the capability APIs for the backend in use.`,
        codeSnippets: [
          {
            language: 'go',
            label: 'Multi-Provider Switch',
            code: `package main

import (
    "context"
    "os"
    "github.com/resplix/storefront/go/storage"
)

func main() {
    // Zero-cost migration: Cloudflare R2 for zero-egress media
    r2Cfg := storage.NewConfig(storage.ProviderR2, "media-prod").
        WithCredentials(map[string]string{
            "account_id": os.Getenv("R2_ACCOUNT_ID"),
            "access_key": os.Getenv("R2_ACCESS_KEY"),
            "secret_key": os.Getenv("R2_SECRET_KEY"),
        })

    // Automatic Failover Client: Tries R2 first, falls back to GCS on outage
    gcsCfg := storage.NewConfig(storage.ProviderGCS, "media-backup")
    client, err := storage.NewWithFallback(context.Background(), r2Cfg, gcsCfg)
    if err != nil {
        panic(err)
    }
    _ = client
}`
          },
          {
            language: 'rust',
            label: 'Rust Configuration',
            code: `use storefront::{Client, Config, Provider, Credentials, R2Credentials};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let config = Config {
        provider: Provider::R2,
        bucket: "media-prod".to_string(),
        credentials: Credentials::R2(R2Credentials {
            account_id: std::env::var("R2_ACCOUNT_ID")?,
            access_key: std::env::var("R2_ACCESS_KEY")?,
            secret_key: std::env::var("R2_SECRET_KEY")?,
        }),
    };

    let client = Client::new(config).await?;
    println!("Storefront initialized with R2 provider");
    Ok(())
}`
          }
        ]
      }
    ],
    relatedPages: ['storefront-installation', 'storefront-quickstart', 'storefront-path-schema', 'storefront-lifecycle']
  },

  {
    id: 'storefront-installation',
    title: 'Storefront: Installation & Bindings',
    slug: 'storefront/installation',
    category: 'storefront',
    categoryLabel: 'Storefront',
    summary: 'Install Storefront across Go, Rust, Node.js, Python, C ABI, and Zig runtimes.',
    readTime: '3 min read',
    badge: '6 Runtimes',
    badgeVariant: 'info',
    githubRepo: 'https://github.com/resplix/storefront',
    license: 'Apache-2.0',
    sections: [
      {
        id: 'binding-quickstarts',
        title: 'Call a path helper',
        content: 'The bindings expose provider-independent path helpers. Rust and Go have native provider clients. Node.js and Python exports depend on the binding version. The C ABI also supports C++ and Zig through its shipped headers.',
        codeSnippets: [
          { language: 'rust', label: 'Rust', code: 'use storefront::storefront_core::category::normalize_category_name;\n\nfn main() {\n    println!("{}", normalize_category_name("USER-avatars").unwrap());\n}' },
          { language: 'node', label: 'Node.js', code: "import { generatePathJs } from '@resplix/storefront-node';\n\nconsole.log(generatePathJs('user-123', 'uploads', 'report.pdf'));" },
          { language: 'python', label: 'Python', code: "from storefront_py import generate_path\n\nprint(generate_path('user-123', 'uploads', 'report.pdf'))" },
        ],
      },
      {
        id: 'dart',
        title: 'Dart binding',
        content: 'The Dart FFI binding lives in bindings/dart and is source-only. The supplied smoke test expects the Windows Storefront C ABI DLL under bindings/cabi/target/release. For other platforms, pass the path to the compiled shared library to the Dart client.',
        codeSnippets: [{
          language: 'bash', label: 'Windows source checkout',
          code: 'cargo build --release --manifest-path bindings/cabi/Cargo.toml\ncd bindings/dart\ndart pub get\ndart run example/smoke_test.dart'
        }]
      },
      {
        id: 'package-managers',
        title: 'Installing the Client Library',
        content: `Choose your language ecosystem below to install the native driver:`,
        codeSnippets: [
          {
            language: 'go',
            label: 'Go',
            code: `# Install Go package
go get github.com/resplix/storefront/go@v1.0.0`
          },
          {
            language: 'rust',
            label: 'Rust (Cargo.toml)',
            code: `# Add to Cargo.toml
[dependencies]
storefront = { git = "https://github.com/resplix/storefront", package = "storefront-rs" }
tokio = { version = "1.0", features = ["full"] }`
          },
          {
            language: 'node',
            label: 'Node.js / Bun',
            code: `# npm
npm install @resplix/storefront-node

# pnpm
pnpm add @resplix/storefront-node

# bun
bun add @resplix/storefront-node`
          },
          {
            language: 'python',
            label: 'Python',
            code: `# pip / uv
pip install storefront-py
# or
uv add storefront-py`
          },
          {
            language: 'cabi',
            label: 'C / C++ (C ABI)',
            code: `# Download latest precompiled shared library
curl -LO https://github.com/resplix/storefront/releases/download/v1.0.0/libstorefront.so
curl -LO https://github.com/resplix/storefront/releases/download/v1.0.0/storefront.h

# Compile with gcc
gcc -o my_app main.c -L. -lstorefront -Wl,-rpath=.`
          },
          {
            language: 'zig',
            label: 'Zig',
            code: `// build.zig or root source
const std = @import("std");
const storefront = @cImport({
    @cInclude("storefront.h");
});

pub fn main() !void {
    var client = storefront.storefront_client_new("r2", "media-prod");
    defer storefront.storefront_client_free(client);
}`
          }
        ]
      }
    ],
    relatedPages: ['storefront-quickstart', 'storefront-path-schema']
  },

  {
    id: 'storefront-quickstart',
    title: 'Storefront: Quick Start Guide',
    slug: 'storefront/quick-start',
    category: 'storefront',
    categoryLabel: 'Storefront',
    summary: 'Step-by-step tutorial on generating deterministic paths, presigning upload URLs, and uploading files.',
    readTime: '5 min read',
    badge: 'Tutorial',
    badgeVariant: 'success',
    githubRepo: 'https://github.com/resplix/storefront',
    license: 'Apache-2.0',
    sections: [
      {
        id: 'step-1-init',
        title: 'Step 1: Initialize Storage Client',
        content: `Create a storage instance with your target provider credentials and bucket identifier.`,
        codeSnippets: [
          {
            language: 'go',
            label: 'Go',
            code: `package main

import (
    "context"
    "fmt"
    "time"
    "github.com/resplix/storefront/go/storage"
)

func main() {
    ctx := context.Background()
    cfg := storage.NewConfig(storage.ProviderR2, "media-production").
        WithCredentials(map[string]string{
            "account_id": "cf_account_123",
            "access_key": "cf_access_key",
            "secret_key": "cf_secret_key",
        })

    client, err := storage.NewClient(ctx, cfg)
    if err != nil {
        panic(err)
    }

    // 1. Generate deterministic multi-tenant path
    path, err := client.PathFor("user_987", storage.CategoryAvatars, "profile.png")
    fmt.Println("Generated Path:", path)
    // Output: user_987/avatars/2026-08/9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d.png

    // 2. Generate direct browser upload presigned URL (1 hour expiry)
    presignRes, err := client.PresignUpload(ctx, path, time.Hour)
    fmt.Println("Upload URL:", presignRes.URL)

    // 3. Or upload buffer directly from server
    data := []byte("binary image bytes here")
    err = client.Upload(ctx, path, data, &storage.UploadOptions{
        ContentType: "image/png",
    })
}`
          },
          {
            language: 'rust',
            label: 'Rust',
            code: `use storefront::{Client, Config, Category, UploadOptions};
use std::time::Duration;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = Client::from_env("media-production").await?;

    // 1. Generate path
    let path = client.path_for("user_987", Category::Avatars, "profile.png")?;
    println!("Deterministic path: {}", path);

    // 2. Presigned URL
    let presigned = client.presign_upload(&path, Duration::from_secs(3600)).await?;
    println!("Presigned URL: {}", presigned.url);

    // 3. Direct streaming upload
    let file = tokio::fs::File::open("profile.png").await?;
    client.upload_stream(&path, file, UploadOptions::default()).await?;

    Ok(())
}`
          },
          {
            language: 'node',
            label: 'Node.js (TypeScript)',
            code: `import { StorefrontClient, StorageCategory } from '@resplix/storefront-node';

const client = new StorefrontClient({
  provider: 'r2',
  bucket: 'media-production',
  credentials: {
    accountId: process.env.R2_ACCOUNT_ID!,
    accessKey: process.env.R2_ACCESS_KEY!,
    secretKey: process.env.R2_SECRET_KEY!,
  },
});

// Deterministic path:
const path = client.pathFor('user_987', StorageCategory.AVATARS, 'profile.png');
console.log('Path:', path);

// Presign upload:
const { url, headers } = await client.presignUpload(path, { expiresInSeconds: 3600 });
console.log('Direct upload URL:', url);`
          }
        ]
      }
    ],
    relatedPages: ['storefront-path-schema', 'storefront-lifecycle']
  },

  {
    id: 'storefront-path-schema',
    title: 'Storefront: Deterministic Path Schema',
    slug: 'storefront/path-schema',
    category: 'storefront',
    categoryLabel: 'Storefront',
    summary: 'Specification of the multi-tenant, UTC-partitioned deterministic storage schema.',
    readTime: '4 min read',
    badge: 'Spec',
    badgeVariant: 'info',
    githubRepo: 'https://github.com/resplix/storefront',
    license: 'Apache-2.0',
    sections: [
      {
        id: 'schema-breakdown',
        title: 'The Universal Path Hierarchy',
        content: `Storefront enforces a strict, mathematical hierarchy for every object stored across all providers:

\`\`\`
{bucket}/
  └── {tenant_or_user_id}/
        └── {category}/
              └── {yyyy-mm}/
                    └── {uuid-v4}.{ext}
\`\`\`

### Structural Components:
- **\`tenant_or_user_id\`**: Isolated namespace for multi-tenant security and RBAC policy scoping.
- **\`category\`**: Standardized categorization (\`avatars\`, \`uploads\`, \`models\`, \`exports\`, \`temporary\`, or custom registered domain categories).
- **\`yyyy-mm\`**: UTC month partition. Facilitates high-efficiency prefix-based lifecycle sweeps (e.g. archiving all 2024 objects).
- **\`uuid-v4\`**: Cryptographically collision-resistant identifier preventing hot-partitioning on S3 key hashes.
- **\`ext\`**: Canonical MIME-mapped file extension.`,
      },
      {
        id: 'custom-categories',
        title: 'Registering Custom Domain Categories',
        content: `You can extend the default categories with custom lifecycle expiration rules:`,
        codeSnippets: [
          {
            language: 'go',
            label: 'Go Custom Category',
            code: `client.RegisterCategory("invoices", storage.CategoryConfig{
    Subdirectory: "finance/invoices",
    DefaultTTL:   365 * 24 * time.Hour,
    AllowPublicRead: false,
})`
          },
          {
            language: 'rust',
            label: 'Rust Custom Category',
            code: `client.register_category("invoices", CategoryConfig {
    subdirectory: "finance/invoices".to_string(),
    default_ttl: Some(Duration::from_secs(31536000)),
    allow_public_read: false,
});`
          }
        ]
      }
    ],
    relatedPages: ['storefront-lifecycle', 'storefront-overview']
  },

  {
    id: 'storefront-lifecycle',
    title: 'Storefront: Lifecycle & Tier Routing',
    slug: 'storefront/lifecycle',
    category: 'storefront',
    categoryLabel: 'Storefront',
    summary: 'Automate tier transitions between Hot (Standard), Warm (Infrequent Access), and Cold (Archive/Glacier) storage tiers.',
    readTime: '4 min read',
    badge: 'Enterprise',
    badgeVariant: 'warning',
    githubRepo: 'https://github.com/resplix/storefront',
    license: 'Apache-2.0',
    sections: [
      {
        id: 'tier-management',
        title: 'Zero-Downtime Object Tiering',
        content: `Manage petabyte storage costs by transitioning older partitions to Glacier/Archive tiers while keeping metadata indexes intact.`,
        codeSnippets: [
          {
            language: 'rust',
            label: 'Rust Tier Routing',
            code: `use storefront::{LifecycleService, TierRouting, StorageTier, TransitionRequest};

let lifecycle = LifecycleService::new(
    &client,
    TierRouting {
        archive_bucket: Some("media-archive-glacier".to_string()),
        ..Default::default()
    },
);

// 1. Transition object to Deep Archive
lifecycle.transition_object(TransitionRequest {
    path: "user-123/uploads/2024-01/video-4k.mp4".to_string(),
    to_tier: StorageTier::Archive,
}).await?;

// 2. Expedited restore request
lifecycle.restore_object(RestoreRequest {
    path: "user-123/uploads/2024-01/video-4k.mp4".to_string(),
    from_tier: StorageTier::Archive,
    tier_priority: RestorePriority::Expedited,
}).await?;`
          },
          {
            language: 'go',
            label: 'Go Lifecycle',
            code: `lifecycle := storage.NewLifecycleService(client, &storage.TierRouting{
    ArchiveBucket: "media-archive-glacier",
})

err := lifecycle.Transition(ctx, &storage.TransitionRequest{
    Path:   "user-123/uploads/2024-01/video-4k.mp4",
    ToTier: storage.TierArchive,
})`
          }
        ]
      }
    ],
    relatedPages: ['storefront-overview', 'storefront-path-schema']
  },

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

  // ==================== DATABASE CONNECTORS (PG-STREAM) ====================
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

  ...RECOVERY_PAGES,

  // ==================== DEPLOYMENT ====================
  {
    id: 'deployment-guide',
    title: 'Deployment & Subdomain Setup',
    slug: 'deployment',
    category: 'deployment',
    categoryLabel: 'Deployment',
    summary: 'Deploy resplix-docs to Cloudflare Pages, configure docs.resplix.com custom domains, and set up CI/CD.',
    readTime: '4 min read',
    badge: 'Ops Guide',
    badgeVariant: 'info',
    githubRepo: 'https://github.com/resplix/resplix-docs',
    license: 'Apache-2.0',
    sections: [
      {
        id: 'cloudflare-deployment',
        title: 'Deploy to Cloudflare Pages',
        content: `Deploy your static docs build to Cloudflare Pages in 3 quick steps:`,
        codeSnippets: [
          {
            language: 'bash',
            label: 'Cloudflare Wrangler Deployment',
            code: `# 1. Build the documentation app
npm run build

# 2. Deploy dist folder to Cloudflare Pages
wrangler pages deploy dist --project-name=resplix-docs

# 3. Add custom domain docs.resplix.com
wrangler pages domain add --project-name=resplix-docs docs.resplix.com`
          },
          {
            language: 'yaml',
            label: 'GitHub Actions Workflow (.github/workflows/deploy.yml)',
            code: `name: Deploy Docs to Cloudflare Pages

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build docs
        run: npm run build

      - name: Publish to Cloudflare Pages
        uses: cloudflare/pages-action@v1
        with:
          apiToken: \${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: \${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          projectName: resplix-docs
          directory: dist
          gitHubToken: \${{ secrets.GITHUB_TOKEN }}`
          }
        ]
      }
    ],
    relatedPages: ['overview', 'storefront-overview', 'radixip-overview']
  }
];
