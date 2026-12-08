#!/usr/bin/env bash
# Fails when a frontend source file exceeds the line limit (ADR 0003).
set -euo pipefail

dir="${1:-$(dirname "$0")/../frontend/src}"
max=200
target=150
status=0

while IFS= read -r -d '' file; do
	lines=$(awk 'END { print NR }' "$file")
	if ((lines > max)); then
		echo "ERROR: $file has $lines lines (max $max). Split it." >&2
		status=1
	elif ((lines > target)); then
		echo "warning: $file has $lines lines (target $target)." >&2
	fi
done < <(find "$dir" -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.jsx' -o -name '*.css' \) -print0)

exit "$status"
