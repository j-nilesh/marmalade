#!/usr/bin/env bash
set -euo pipefail

PORT="${MARMALADE_PORT:-4120}"
URL="http://localhost:${PORT}"
IMAGE="${MARMALADE_IMAGE:-ghcr.io/j-nilesh/marmalade:latest}"
CONTAINER_NAME="marmalade-demo-${PORT}"

open_browser() {
  if command -v open >/dev/null 2>&1; then
    open "$URL" >/dev/null 2>&1 || true
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1 || true
  fi
}

wait_and_open() {
  for _ in $(seq 1 40); do
    if curl -fsS "http://127.0.0.1:${PORT}/api/bootstrap" >/dev/null 2>&1; then
      open_browser
      return 0
    fi
    sleep 0.5
  done
}

# Prefer Docker when available (works with only Docker installed)
if command -v docker >/dev/null 2>&1 && [ "${MARMALADE_DEMO_LOCAL_NODE:-0}" != "1" ]; then
  docker rm -f "$CONTAINER_NAME" >/dev/null 2>&1 || true
  cleanup() {
    docker rm -f "$CONTAINER_NAME" >/dev/null 2>&1 || true
  }
  trap cleanup EXIT INT TERM

  echo "Starting Marmalade local demo container on ${URL}..."
  wait_and_open &
  docker run --rm --name "$CONTAINER_NAME" \
    -p "127.0.0.1:${PORT}:4120" \
    -e MARMALADE_DEMO=true \
    "$IMAGE"
else
  echo "Starting Marmalade local demo with Node.js on ${URL}..."
  wait_and_open &
  MARMALADE_DEMO=true MARMALADE_PORT="$PORT" npx tsx src/server/index.ts
fi
