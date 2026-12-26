#!/bin/bash
# joins src/ into the playable page, the-inspection/index.html at the top of the repository
cd "$(dirname "$0")/.."; OUT=../../the-inspection/index.html; mkdir -p ../../the-inspection
cat src/00-head.html src/10-core.js src/20-house.js src/25-floors.js src/26-attic-rooms.js src/27-far-rooms.js src/30-people.js src/40-audio.js src/45-hand.js src/50-game.js src/55-dread.js src/56-lights.js src/57-bones.js src/58-quest.js src/59-attic.js src/60-scenes.js src/62-scenes2.js src/63-grounds.js src/64-other.js src/65-save.js src/66-tubes.js src/67-photos.js src/68-party.js src/69-hour.js src/69b-shadow.js src/69c-lift.js src/69d-walls.js src/69e-caller.js src/69f-sale.js src/70-main.js src/99-tail.html > $OUT
python3 - "$OUT" <<'PY'
import re,subprocess,sys
h=open(sys.argv[1]).read(); s=re.findall(r'<script>(.*?)</script>',h,re.S)
d=re.findall(r'^(?:async )?function (\w+)',chr(10).join(s),re.M); d+=re.findall(r'(?<=[;}] )function (\w+)(?=\([^)]*\) \{)',chr(10).join(l for l in chr(10).join(s).split(chr(10)) if l.startswith('function'))); two=sorted({x for x in d if d.count(x)>1}); print('SAME NAME TWICE',two) if two else 0; two and sys.exit(1)
open('/tmp/insp.js','w').write('\n'.join(s)); r=subprocess.run(['node','--check','/tmp/insp.js'],capture_output=True,text=True); print('checked' if not r.returncode else 'BROKEN '+r.stderr[:900], len(h)//1024,'KB'); sys.exit(r.returncode)
PY
