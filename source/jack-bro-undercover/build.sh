#!/bin/bash
cd "$(dirname "$0")";
python3 dev/names.py || exit 1
{ cat src/00-head.html src/05-base.js src/06-gfx.js src/07-post.js src/10-body.js src/19-shops.js src/20-city.js src/21-places.js src/22-world.js src/23-spots.js src/24-props.js src/25-skin.js src/28-jacket.js src/29-gun.js src/30-people.js src/35-cars.js src/36-garage.js src/38-physics.js src/40-play.js src/45-systems.js src/50-story.js src/54-pepper.js src/55-life.js src/56-halvern.js src/60-tools.js src/60b-sea.js src/60c-pizza.js src/60d-sky.js src/60e-den.js src/60f-big.js src/60g-under.js src/60h-metro.js src/60i-tune.js src/61-long.js src/62-rocket.js src/63-lab.js src/64-track.js src/65-isles.js src/66-chase.js src/67-snow.js src/68-home.js src/69-air.js src/70-money.js src/71-stocks.js src/72-quiet.js src/73-birds.js src/74-zoo.js; printf '})();\n</script></body></html>\n'; } > ${1:-/tmp/jbu.html}
sed -n '/^(() => {/,/^})();/p' ${1:-/tmp/jbu.html} > /tmp/jbu.js && node --check /tmp/jbu.js && echo built
