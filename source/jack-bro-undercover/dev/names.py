# all source files share one scope: two functions with the same name = the second one silently replaces the first. build.sh runs this check
import re,glob,sys
from collections import defaultdict
D=defaultdict(list)
for f in sorted(glob.glob('src/*.js')):
    for n,l in enumerate(open(f).read().split('\n'),1):
        for m in re.finditer(r'(?:^  |; |\} )(?:async )?function\*? (\w+)\(',l):
            pre=l[:m.start()+1]
            if l.startswith('  ') and not l.startswith('   ') and pre.count('{')==pre.count('}'): D[m[1]].append(f[4:]+':'+str(n))
bad={k:v for k,v in D.items() if len(v)>1 and k!='late'}
if bad: print('SAME NAME TWO TIMES:',bad); sys.exit(1)
