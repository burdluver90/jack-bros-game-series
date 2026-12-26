#!/bin/bash
# builds, then runs every test; must end with ALL CLEAN
cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g); bash build.sh || { echo "NOT CLEAN: build"; exit 1; }; T=$(mktemp -d); bad=0
run() { n="$1"; shift; timeout 420 node "$@" > $T/$n.txt 2>&1; grep -q "ERRS \[\]" $T/$n.txt || { echo "NOT CLEAN: $n"; tail -25 $T/$n.txt | cut -c1-600; bad=1; }; }
run calm play.js calm; grep -q "mode end" $T/calm.txt || { echo "NOT CLEAN: the game cannot be finished"; cut -c1-300 $T/calm.txt; bad=1; }
run real play.js real 0; run less play.js real 1 less; run calm2 calm.js $T; run breath breath.js; run chairs chairs.js $T; run gfx gfx.js $T; run hand hand.js $T; run save save.js; run slots slots.js $T; run far far.js $T photos; run chase chase.js $T; grep -q "stand still \[ 'dead'" $T/chase.txt || { echo "NOT CLEAN: chase"; bad=1; }; run lights lights.js $T; run bones bones.js $T; run quest quest.js $T; run intro scenes.js $T intro; run angel scenes.js $T angel; run attic attic.js $T play 1; run attic0 attic.js $T play 0 slow; run atticless attic.js $T play 1 less; run atticlook attic.js $T photos; run soak attic-soak.js $T; run tubes tubes.js $T; run photos photos.js $T; run party party.js $T; run hour hour.js $T; run shade shade.js $T; run lift lift.js $T; run walls walls.js $T; run ada ada.js $T; run sale sale.js $T
[ $bad = 0 ] && echo "ALL CLEAN" || exit 1
