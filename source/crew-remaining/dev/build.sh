#!/bin/bash
cd "$(dirname "$0")/.."; cat src/00-head.html src/10-core.js src/15-engine.js src/20-ship.js src/24-below.js src/25-spine.js src/28-shapes.js src/45-hand.js src/29-suit.js src/30-crew.js src/40-audio.js src/41-ship-audio.js src/42-music.js src/50-game.js src/55-gatling.js src/57-climb.js src/60-story.js src/61-more.js src/64-journey.js src/62-scenes.js src/63-scares.js src/66-choices.js src/67-guide.js src/80-flight.js src/81-fly.js src/82-eye.js src/83-crowd.js src/84-survive.js src/85-arms.js src/68-phone.js src/70-main.js src/99-tail.html > ../../crew-remaining/index.html
python3 - <<'PY'
import re,subprocess,sys
h=open('../../crew-remaining/index.html').read(); s=re.findall(r'<script>(.*?)</script>',h,re.S); open('/tmp/crew.js','w').write('\n'.join(s)); r=subprocess.run(['node','--check','/tmp/crew.js'],capture_output=True,text=True); import collections; two=[k for k,v in collections.Counter(re.findall(r'\bfunction (\w+)\(','\n'.join(s))).items() if v>1]; print('checked' if not r.returncode else 'BROKEN '+r.stderr[:900], len(h)//1024,'KB'); two and print('TWO FUNCTIONS WITH ONE NAME (the first one is lost):',two); sys.exit(r.returncode or (1 if two else 0))
PY
