import type { DocPage } from '../types';

export const STOREFRONT_PAGES: DocPage[] = [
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
];
