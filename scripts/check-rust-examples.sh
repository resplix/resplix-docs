#!/usr/bin/env bash
set -euo pipefail

docs="$(cd "$(dirname "$0")/.." && pwd)"
radixip="$(realpath "${1:?Pass the RadixIP checkout}")"
storefront="$(realpath "${2:?Pass the Storefront checkout}")"
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT

mkdir -p "$scratch/engine/src" "$scratch/http/src/bin" "$scratch/storefront/src"
cp "$docs/examples/radixip/engine.rs" "$scratch/engine/src/main.rs"
cp "$docs"/examples/radixip/{actix,axum,tonic,tower}.rs "$scratch/http/src/bin/"
cp "$docs/examples/radixip/policy.yaml" "$scratch/http/"
cp "$docs/examples/storefront/local.rs" "$scratch/storefront/src/main.rs"

cat > "$scratch/engine/Cargo.toml" <<'TOML'
[package]
name = "docs-radixip-engine"
version = "0.1.0"
edition = "2021"

[dependencies]
radixip_rs = "=1.2.1"
TOML

cat > "$scratch/http/Cargo.toml" <<TOML
[package]
name = "docs-radixip-http"
version = "0.1.0"
edition = "2021"

[dependencies]
radixip_rs = { path = "$radixip/lib/rust/engine" }
radixip-policy = { path = "$radixip/lib/rust/policy" }
radixip-tower = { path = "$radixip/lib/rust/adapters/radixip-tower" }
radixip-axum = { path = "$radixip/lib/rust/adapters/radixip-axum" }
radixip-actix = { path = "$radixip/lib/rust/adapters/radixip-actix" }
radixip-grpc-interceptor = { path = "$radixip/lib/rust/adapters/interceptor" }
actix-web = "4"
axum = "0.7"
http = "1"
tokio = { version = "1", features = ["full"] }
tonic = "0.11"
tonic-health = "0.11"
tower = { version = "0.5", features = ["util"] }
TOML

cat > "$scratch/storefront/Cargo.toml" <<TOML
[package]
name = "docs-storefront"
version = "0.1.0"
edition = "2021"

[dependencies]
storefront-rs = { path = "$storefront/rust/storefront-rs" }
serde_json = "1"
tempfile = "3"
tokio = { version = "1", features = ["full"] }
TOML

export CARGO_TARGET_DIR="${CARGO_TARGET_DIR:-$scratch/target}"
cargo run --manifest-path "$scratch/engine/Cargo.toml"
cargo check --manifest-path "$scratch/http/Cargo.toml" --bins
(cd "$scratch/http" && cargo run --bin tower)
cargo run --manifest-path "$scratch/storefront/Cargo.toml"
