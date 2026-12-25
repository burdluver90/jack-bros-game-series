#!/bin/bash
# bash dev/ship.sh "what changed": checks, then pushes one commit and waits for the website
set -e; MSG="$1"; [ -n "$MSG" ]; cd "$(dirname "$0")/.."; bash dev/check.sh; cd ../..
git add the-inspection source/the-inspection index.html; git commit -qm "$MSG"; git pull -q --rebase origin main; git push -q origin HEAD:main; S=$(git rev-parse HEAD); echo "pushed $S"
for i in $(seq 1 20); do sleep 12; q=$(gh api repos/burdluver90/jack-bros-game-series/commits/$S/check-runs --jq '.check_runs[]|.name+" "+.status+" "+(.conclusion//"")' 2>/dev/null || true); echo "$q" | grep -q "deploy completed success" && { echo "LIVE"; exit 0; }; done; echo "pushed, but the site build was not confirmed:"; echo "$q"
