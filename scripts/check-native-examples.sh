#!/usr/bin/env bash
set -euo pipefail

docs="$(cd "$(dirname "$0")/.." && pwd)"
scratch="$(mktemp -d)"
server=
cleanup() {
  if [[ -n "$server" ]]; then
    kill "$server" 2>/dev/null || true
    wait "$server" 2>/dev/null || true
  fi
  rm -rf "$scratch"
}
trap cleanup EXIT

python3 -m venv "$scratch/venv"
"$scratch/venv/bin/python" -m pip install radixip==1.3.1 Flask==3.1.2
npm install --prefix "$scratch" radixip@1.1.1 express@4.21.2
export NODE_PATH="$scratch/node_modules"

cd "$docs/examples/radixip"
check_server() {
  "$@" >"$scratch/server.log" 2>&1 &
  server=$!
  local first
  if ! first="$(curl --silent --retry 15 --retry-connrefused --retry-delay 1 --output /dev/null --write-out '%{http_code}' http://127.0.0.1:8080/hello)"; then
    cat "$scratch/server.log" >&2
    return 1
  fi
  local second third
  second="$(curl --silent --output /dev/null --write-out '%{http_code}' http://127.0.0.1:8080/hello)"
  third="$(curl --silent --output /dev/null --write-out '%{http_code}' http://127.0.0.1:8080/hello)"
  if [[ "$first:$second:$third" != 200:200:429 ]]; then
    cat "$scratch/server.log" >&2
    printf 'Unexpected HTTP decisions: %s, %s, %s\n' "$first" "$second" "$third" >&2
    return 1
  fi
  kill "$server"
  wait "$server" 2>/dev/null || true
  server=
}

check_server "$scratch/venv/bin/python" policy.py
check_server node policy.cjs
