#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT=$(mktemp -d); PORT="${SCHULTE_TEST_PORT:-18765}"
trap 'if [[ -n "${PID:-}" ]]; then kill "$PID" 2>/dev/null || true; fi; rm -rf "$ROOT"' EXIT
chmod 700 "$ROOT"
SCHULTE_ALLOW_HTTP=1 SCHULTE_SYNC_ENABLED=1 SCHULTE_SYNC_REGISTER=1 SCHULTE_SYNC_DIR="$ROOT" php -S "127.0.0.1:$PORT" -t . >"$ROOT/server.log" 2>&1 & PID=$!
URL="http://127.0.0.1:$PORT/sync.php"
for i in {1..30}; do if curl -s -o /dev/null "$URL"; then break; fi; sleep .1; done
request(){ local expected=$1 body=$2 token=${3:-}; local code; local -a auth=(); if [[ -n "$token" ]]; then auth=(-H "Authorization: Bearer $token"); fi; code=$(curl -sS -o "$ROOT/result" -w '%{http_code}' -H 'Content-Type: application/json' "${auth[@]}" -d "$body" "$URL"); [[ "$code" == "$expected" ]] || { echo "Expected $expected, got $code"; exit 1; }; }
request 401 '{"action":"merge","rows":[]}'
request 404 '{"action":"merge","rows":[]}' "$(printf 'a%.0s' {1..64})"
request 201 '{"action":"register"}'
KEY=$(php -r 'echo json_decode(file_get_contents($argv[1]),true)["key"];' "$ROOT/result")
request 200 '{"action":"merge","rows":[]}' "$KEY"
request 422 '{"action":"merge","rows":[{}]}' "$KEY"
request 200 '{"action":"rotate"}' "$KEY"
NEW=$(php -r 'echo json_decode(file_get_contents($argv[1]),true)["key"];' "$ROOT/result")
request 404 '{"action":"merge","rows":[]}' "$KEY"
request 200 '{"action":"delete"}' "$NEW"
request 404 '{"action":"merge","rows":[]}' "$NEW"
request 400 '{}'
request 400 '{}'
request 400 '{}'
# Seed the private rate counter to test the boundary without flooding the service.
# Retry only if the fixed window changed between seeding and the request.
rate_ok=0
for attempt in 1 2 3; do
  php -r '$ip=hash("sha256","127.0.0.1");file_put_contents($argv[1],json_encode(["window"=>intdiv(time(),60),"total"=>12,"ips"=>[$ip=>12]]));' "$ROOT/rate.json"
  code=$(curl -sS -o "$ROOT/result" -w '%{http_code}' -H 'Content-Type: application/json' -d '{}' "$URL")
  if [[ "$code" == 429 ]]; then rate_ok=1; break; fi
  [[ "$code" == 400 ]] || { echo "Unexpected rate response: $code"; exit 1; }
done
[[ "$rate_ok" == 1 ]] || { echo "Rate limit check failed"; exit 1; }
[[ $(find "$ROOT" -maxdepth 1 -name '*.lock' | wc -l) -eq 1 ]]
echo "API integration cases passed"
