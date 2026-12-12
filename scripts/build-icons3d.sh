#!/usr/bin/env bash
# Rebuild public/icons3d/*.glb from assets-src/icons3d/*.sculta (strict: watertight or fail).
set -euo pipefail
cd "$(dirname "$0")/.."
for src in assets-src/icons3d/*.sculta; do
  name="$(basename "$src" .sculta)"
  npx sculta eval --strict --scene --out "public/icons3d/${name}.glb" "$src" > /dev/null
  echo "built public/icons3d/${name}.glb"
done
