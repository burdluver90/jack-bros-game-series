#!/bin/bash
# bash dev/ship.sh "what changed": builds, plays it once, pushes one commit and waits for the website
set -e; [ -n "$1" ]; cd "$(dirname "$0")/.."; export NODE_PATH=$(npm root -g); bash dev/build.sh; [ "$2" = fast ] || { node dev/live.js | grep "errors \[\]"; node dev/play.js calm | tee /tmp/ship.txt | tail -2; grep -q '"end":"end"' /tmp/ship.txt; grep -q 'ERRS \[\]' /tmp/ship.txt; }; cd ../..
git add crew-remaining source/crew-remaining index.html; git commit -qm "$1"; git pull -q --rebase; git push -q origin HEAD:main; S=$(git rev-parse HEAD); echo "pushed $S"
for i in $(seq 1 25); do sleep 10; q=$(gh api repos/burdluver90/jack-bros-game-series/commits/$S/check-runs --jq '.check_runs[]|.name+" "+.status+" "+(.conclusion//"")' 2>/dev/null || true); echo "$q" | grep -q "deploy completed success" && { echo LIVE; exit 0; }; done; echo "pushed, not confirmed"; echo "$q"
