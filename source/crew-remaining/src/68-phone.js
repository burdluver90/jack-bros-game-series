// ---------- be kind to phones: speed, vibration, full screen, and what happens when somebody calls you ----------
// The game measures itself. When pictures come too slowly it draws a little less sharp, and sharp again when there is room.
const PERF = { q: [], sum: 0, fps: 0, wait: 2500, last: 0, prev: 1, bad: 0, good: 0, top: 1, topT: 0, lite: 0, steps: 0 };
function setSharp(k) { resK = clamp(k, 0.46, 1); post.size(); PERF.steps++; PERF.wait = 700; }
function perfStep(raw) {
  if (DEBUG && !window.__auto) return; if (document.hidden || raw > 450 || raw <= 0) { PERF.q.length = 0; PERF.sum = 0; return; } if (PERF.wait > 0) { PERF.wait -= raw; return; }
  PERF.q.push(raw); PERF.sum += raw; if (PERF.sum < 1300 || PERF.q.length < 12) return;
  const q = PERF.q.slice().sort((a, b) => a - b), a = Math.floor(q.length * 0.1), z = Math.ceil(q.length * 0.85); let s = 0; for (let i = a; i < z; i++) s += q[i]; const ms = s / (z - a); PERF.q.length = 0; PERF.sum = 0; PERF.fps = 1000 / ms; PERF.topT -= 1.3;
  if (!opts.auto || opts.gfx > 3 || opts.rt) { if (resK !== 1) setSharp(1); return; }
  if (PERF.last) { const was = PERF.last; PERF.last = 0; if (ms > was * 0.94) { /* being less sharp did not help, so it is something else: put it back and leave it alone for a while */ PERF.bad++; setSharp(PERF.prev); PERF.wait = 12000 * Math.pow(3, Math.min(4, PERF.bad - 1)); return; } PERF.bad = 0; }
  const low = ms > 36 ? 0.46 : 0.62;
  if (ms > 24 && resK > low + 0.01 && !(ms > 38 && resK <= 0.56 && !PERF.lite)) { PERF.good = 0; if (PERF.up) { /* that was one step too many: back to where it was good */ PERF.up = 0; PERF.top = PERF.from; PERF.topT = 90; setSharp(PERF.from); return; } PERF.last = ms; PERF.prev = resK; setSharp(Math.max(low, resK * (ms > 29 ? 0.72 : 0.84))); return; }
  if (ms > 38 && resK <= 0.56 && !PERF.lite && !ALIENS.some((m) => m.st === 'hunt')) { /* still too slow: one lamp less, and no dust */ PERF.lite = 1; L.pool.forEach((p, i) => { p.l.visible = i < Math.max(2, GFX[opts.gfx].lights - 1); if (!p.l.visible) { p.src = null; p.k = 0; } }); L.dust.visible = false; PERF.wait = 2500; return; }
  PERF.up = 0; if (PERF.topT <= 0) PERF.top = 1; if (ms < 18.4) PERF.good++; else PERF.good = 0; if (PERF.good > 7 && resK < PERF.top - 0.02) { PERF.good = 0; PERF.up = 1; PERF.from = resK; setSharp(Math.min(PERF.top, resK * 1.13)); }
}
// nobody has to be drawn behind a closed door
function cullStep() {
  const all = G.mode === 'cut' || !!G.cam0 || G.seeAll; for (const k in mates) { const m = mates[k]; if (!m.inn) { m.inn = new THREE.Group(); while (m.g.children.length) m.inn.add(m.g.children[0]); m.g.add(m.inn); } m.inn.visible = all || seeRooms.has(roomAt(m.g.position.x, m.g.position.z)); }
  for (const m of ALIENS) m.body.visible = all || m.st === 'enter' || m.st === 'ride' || !roomAt(m.x, m.z) || seeRooms.has(roomAt(m.x, m.z));
}
// everything the graphics card has to learn, it learns while the game loads, and not when the first monster comes in
function warmUp() { const seen = new Set(); L.spot.shadow.needsUpdate = true; renderer.compile(scene, camera); scene.traverse((o) => { for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap', 'alphaMap']) if (m[k] && !seen.has(m[k])) { seen.add(m[k]); renderer.initTexture(m[k]); } }); if (!window.__nodraw) post.draw(); return seen.size; }
// ---------- you can feel it ----------
const FEEL = { p: 0, end: 0 }, canBuzz = TOUCH && !!navigator.vibrate;
function buzz(ms, p = 1) { if (!canBuzz || !opts.buzz) return; const t = performance.now(); if (t < FEEL.end && p < FEEL.p) return; const a = (Array.isArray(ms) ? ms : [ms]).map((v) => Math.round(v * (opts.calm ? 0.6 : 1))); if (a[0] < 7) return; FEEL.p = p; FEEL.end = t + a.reduce((x, y) => x + y, 0); try { navigator.vibrate(a); } catch (e) { /* not allowed here */ } }
{ const B = { slam: ['p', 42, 2], bang: ['p', 46, 2], stomp: ['p', 20, 1], shriek: ['p', 60, 2], goo: ['p', 16, 1], sting: ['v', 70, 3], groan: ['v', 80, 2], boom: ['v', 170, 3], rip: ['n', 130, 4], gat: ['n', 11, 1], heart: ['v', [15, 175, 12], 0], knock: ['p', [28, 390, 28, 390, 28], 2], flat: ['n', 240, 3] };
  for (const k in B) { const f = S[k], [how, ms, p] = B[k]; S[k] = (...a) => { f(...a); if (!canBuzz) return; let v = how === 'p' ? (a[1] === undefined ? 1 : a[1]) : how === 'v' ? (a[0] === undefined ? 1 : a[0]) : 1; if (how === 'p' && a[0]) v *= clamp(1.15 - hyp(a[0].x - P.x, a[0].z - P.z) / 11, 0, 1); if (v < 0.12) return; const w = clamp(v, 0.35, 1.3); buzz(Array.isArray(ms) ? ms.map((q, i) => (i % 2 ? q : q * w)) : ms * w, p); }; } }
// ---------- full screen, and a screen that stays awake ----------
const canFull = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function fullGo() { try { if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const e = document.documentElement, r = (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' }); if (r && r.catch) r.catch(() => {}); } } catch (e) { /* not allowed here */ } }
let awake = null; function stayAwake(on) { try { if (on && !awake && navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { awake = w; w.addEventListener('release', () => { awake = null; }); }, () => {}); else if (!on && awake) { awake.release(); awake = null; } } catch (e) { /* never mind */ } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G.mode === 'play' && !DEBUG) { save(); pauseShow(); } if (A.ctx && A.ctx.state === 'running') A.ctx.suspend(); try { if (canBuzz) navigator.vibrate(0); } catch (e) { /* never mind */ } } else { if (A.ctx) A.ctx.resume(); if (G.mode !== 'title') stayAwake(1); PERF.q.length = 0; PERF.sum = 0; PERF.wait = 1200; } });
const speedText = () => (PERF.fps ? 'Speed: ' + Math.round(PERF.fps) + ' pictures a second' + (resK < 0.99 ? ', sharpness ' + Math.round(resK * 100) + '%' : '') : '');
