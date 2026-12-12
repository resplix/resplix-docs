#!/usr/bin/env bash
set -euo pipefail

docs="$(cd "$(dirname "$0")/.." && pwd)"
radixip="$(realpath "${1:?Pass the RadixIP checkout}")"
storefront="$(realpath "${2:?Pass the Storefront checkout}")"
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
export GOWORK=off

mkdir "$scratch/radixip" "$scratch/storefront"
cd "$scratch/radixip"
go mod init resplix.example/docs-radixip
radix_base=github.com/Mwangi-Derrick/radixip
for dir in "$radixip"/lib/go/{engine,config,policy,adapters/*}; do
  # The adapter paths come from the checkout, since older revisions used
  # "interceptor" as the directory for the "grpc-interceptor" module.
  [[ -f "$dir/go.mod" ]] || continue
  module="$(go -C "$dir" list -m -f '{{.Path}}')"
  go mod edit -require="$module@v0.0.0" -replace="$module=$dir"
done

module="$radix_base/proto/radixip"
if [[ ! -f "$radixip/proto/radixip/go.mod" ]]; then
  mkdir -p "$scratch/proto/v1"
  cp "$radixip/proto/radixip/v1/go.mod" "$scratch/proto/"
  cp "$radixip"/proto/radixip/v1/*.pb.go "$scratch/proto/v1/"
  go mod edit -require="$module@v0.0.0" -replace="$module=$scratch/proto"
else
  go mod edit -require="$module@v0.0.0" -replace="$module=$radixip/proto/radixip"
fi
go mod edit -require=github.com/go-chi/chi/v5@v5.3.2

for example in "$docs"/examples/radixip/*.go; do
  [[ "$example" != *_test.go ]] || continue
  name="$(basename "$example" .go)"
  go build -mod=mod -o "$scratch/$name" "$example"
done
"$scratch/engine"
cp "$docs"/examples/radixip/{net-http.go,net-http_test.go,policy.yaml} .
go test -mod=mod
if [[ -n "${DOCS_TEST_REDIS:-}" ]]; then "$scratch/redis"; fi

cd "$scratch/storefront"
go mod init resplix.example/docs-storefront
go mod edit -require=github.com/resplix/storefront/go@v0.0.0 \
  -replace="github.com/resplix/storefront/go=$storefront/go"
for example in "$docs"/examples/storefront/*.go; do
  name="$(basename "$example" .go)"
  go build -mod=mod -o "$scratch/$name" "$example"
done
"$scratch/local"
"$scratch/transfers"
if [[ -n "${DOCS_TEST_S3:-}" ]]; then
  STOREFRONT_S3_ENDPOINT="$DOCS_TEST_S3" "$scratch/transfers"
fi
