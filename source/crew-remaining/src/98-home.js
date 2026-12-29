// ================================================================================================
// MONSTER TAG: every monster has one or two maps where it is stronger, and one or two where it is weaker (Lee's idea)
// Lee's rule: with every new map, go through ALL of them again. What still makes sense stays. dev/home.js complains if a map has too few
// ================================================================================================
const HOMEL = {
  Crusher: [[['dome', 'metal boxes to smash']], [['garden', 'soft moss swallows its stomps']]],
  Howler: [[['school', 'long halls that echo'], ['cave', 'its howl runs through every tunnel']], [['carn', 'the organ is louder than its howl']]],
  Skitter: [[['back', 'walls everywhere']], [['harbor', 'the walls are wet']]],
  Ember: [[['garden', 'dry leaves']], [['harbor', 'rain and water']]],
  Hopper: [[['museum', 'high halls']], [['cave', 'it bumps its head in the tunnels']]],
  Frost: [[['harbor', 'everything wet freezes']], [['garden', 'it is warm in there']]],
  Stalker: [[['garden', 'it hunts in the tall grass']], [['back', 'bright light everywhere'], ['carn', 'coloured lamps in every corner']]],
  Spitter: [[['dome', 'acid eats metal']], [['harbor', 'the rain washes it away']]],
  Razor: [[['school', 'long halls to dash through']], [['garden', 'thick stems in the way']]],
  Giga: [[['harbor', 'room for something so big']], [['cave', 'it gets stuck in the tunnels'], ['back', 'too many small rooms']]],
  Alpha: [[['garden', 'the wild is its home']], [['carn', 'smoke and old sugar: no scent to follow']]],
  Harpooner: [[['harbor', 'cranes and chains']], [['museum', 'smooth marble']]],
  Burrower: [[['cave', 'it was born under the ground'], ['garden', 'soft ground']], [['dome', 'a steel floor']]],
  Mimic: [[['carn', 'who is a doll, and who is not?'], ['museum', 'it is one of the statues']], [['dome', 'nothing to hide among']]],
  Volt: [[['harbor', 'water conducts'], ['carn', 'a thousand old light bulbs']], [['garden', 'wood does not conduct']]],
  Void: [[['back', 'endless emptiness']], [['garden', 'too much life']]],
  Puppeteer: [[['school', 'a place you trust, crawling with puppets'], ['carn', 'its old stage is still there']], [['harbor', 'wet strings']]],
  Tempest: [[['harbor', 'the storm feeds it']], [['cave', 'no wind under the ground'], ['back', 'the air stands still']]],
  Phantom: [[['school', 'the halls are haunted anyway'], ['carn', 'the ghost train is its train']], [['dome', 'thick steel walls']]],
  Colossus: [[['museum', 'stone among stone']], [['back', 'it hardly fits'], ['school', 'the doors are too small']]],
  Eon: [[['museum', 'the old clock tower']], [['back', 'there is no time in there']]],
  Briar: [[['garden', 'everything grows for it']], [['back', 'nothing grows under neon light']]],
  Lodestone: [[['cave', 'iron ore in every wall'], ['dome', 'metal everywhere']], [['garden', 'hardly any metal']]],
  Rift: [[['back', 'space is thin there'], ['carn', 'every mirror is a door']], [['museum', 'old stone holds together']]],
  Fuse: [[['cave', 'every tunnel makes the boom bigger']], [['harbor', 'wet fuses']]],
  Abyss: [[['cave', 'it is always dark down there'], ['harbor', 'deep black water']], [['dome', 'bright lights'], ['carn', 'too many lamps']]],
  Lullaby: [[['carn', 'the old waltz is on its side'], ['school', 'everybody gets sleepy in class']], [['dome', 'loud machines']]],
  Orbit: [[['dome', 'close to the stars']], [['cave', 'no sky at all']]],
  Comet: [[['dome', 'the sky is right outside']], [['harbor', 'rain cools it down'], ['cave', 'a comet needs the sky']]],
  Hive: [[['garden', 'flowers for the swarm']], [['museum', 'cold stone']]],
  Omega: [[['back', 'even the walls obey it']], [['school', 'the Headmaster obeys nobody']]],
}, /* in the order of KIND: [strong, weak], and each of them a list of [map, why] */ HOMES = KIND.map((K) => HOMEL[K.n] || [[], []]);
/* 1 = at home, -1 = far from home. Puppets and shadows have no home */ const homeOf = (k, id) => { const h = HOMES[k]; return !h ? 0 : h[0].some((e) => e[0] === id) ? 1 : h[1].some((e) => e[0] === id) ? -1 : 0; }, homeK = (p) => (p.hunt && !p.pup && !p.sh ? homeOf(p.k, DM.id) : 0), homeSp = (p) => [0.94, 1, 1.07][homeK(p) + 1], homeRe = (p) => [-0.2, 0, 0.3][homeK(p) + 1], homeCd = (p) => [1.2, 1, 0.8][homeK(p) + 1];
function homeLobby(on) { const e = $('tlH'), h = HOMES[TG.sel]; e.classList.toggle('hidden', !on); if (!on) return; e.textContent = ''; h.forEach((L2, w) => L2.forEach(([id, t]) => { const i = document.createElement('span'); i.className = (w ? 'dn' : 'up') + (TS.map === id ? ' now' : ''); i.textContent = (w ? '▼ Weak: ' : '▲ Strong: ') + MAPS[id].n + ' (' + t + ')'; e.appendChild(i); })); }
function homeSay() { const me = TG.me; if (!TG.on || TG.mode === 'mine' || !me) return; if (me.hunt) { const h = homeK(me); if (h) tagNote(h > 0 ? 'You are at home here: faster, longer reach' : 'You are weaker on this map'); return; } for (const p of TG.P) { const h = homeK(p); if (h) tagNote(KIND[p.k].n + (h > 0 ? ' is stronger on this map' : ' is weaker on this map')); } }
/* Lee's idea: at home, Briar and the Puppeteer get one more flower or puppet for every second catch of their own, and Comet three more sparks */ const homeTwo = (p) => homeK(p) > 0 && !((p.hmc = (p.hmc || 0) + 1) % 2);
function homePup(v, by) { if (by.pup || by.sh || TG.mode === 'inf' || TG.mode === 'hunted' || TG.ph !== 'seek' || !homeTwo(by)) return; const a = Math.random() * TAU, s = freeSpot(clamp(v.x + Math.sin(a) * 2, DX - DR + 1, DX + DR - 1), clamp(v.z + Math.cos(a) * 2, -DR + 1, DR - 1), 1); puppetMake({ n: v.n, acc: v.acc, x: s[0], z: s[1], F: v.F }, by); const q = TG.P[TG.P.length - 1]; /* nobody is inside this one */ if (q && q.pup && q.sh && q.own === by) q.src = null; if (by.me) tagNote('Home turf: an extra puppet'); }
