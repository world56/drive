#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

if ! command -v air >/dev/null 2>&1; then
  echo "未找到 air，请先安装："
  echo "  go install github.com/air-verse/air@latest"
  exit 1
fi

ENV_FILE="$(cd "$ROOT/../.." && pwd)/.env"
if [[ ! -f "$ENV_FILE" ]]; then
  echo "未找到 $ENV_FILE，请从 .env.example 复制并填写"
  exit 1
fi
set -a
source "$ENV_FILE"
set +a

echo "==> 启动 gateway (air) ..."
exec air -c .air.toml
