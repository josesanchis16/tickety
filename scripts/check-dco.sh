#!/usr/bin/env bash
# Fails when a commit lacks a Signed-off-by line from its author (TKY-LIC-08).
# Usage: check-dco.sh <base> [head]
set -euo pipefail

base="${1:?usage: check-dco.sh <base> [head]}"
head="${2:-HEAD}"
status=0

# Assigned first so that a bad revision fails the script instead of checking nothing.
commits=$(git rev-list --no-merges "$base..$head")

for commit in $commits; do
	email=$(git log -1 --format='%ae' "$commit")
	signers=$(git log -1 --format='%(trailers:key=Signed-off-by,valueonly)' "$commit")


	if ! grep -qiF -- "<$email>" <<<"$signers"; then
		echo "ERROR: $(git log -1 --format='%h %s' "$commit") is not signed off by $email" >&2
		status=1
	fi
done

if ((status)); then
	echo "Sign your commits with: git rebase --signoff $base" >&2
fi

exit "$status"
