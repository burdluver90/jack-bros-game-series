// ---------- the attic (z 104 to 134). Its walls move: see 59-attic.js ----------
Object.assign(ROOMS, {
  atop: { n: 'Top of the Ladder', r: [-6, 124, 6, 134], H: 3.5, wp: 'woodOld', fl: 'floor', ce: 'woodOld', plain: 1 },
  dolls: { n: 'The Dolls\' House', r: [-6, 114, 6, 124], H: 3.9, wp: 'woodOld', fl: 'floorDark', ce: 'woodOld', plain: 1 },
  chim: { n: 'Chimney Loft', r: [-18, 114, -6, 124], H: 3.4, wp: 'woodOld', fl: 'floor', ce: 'woodOld', plain: 1 },
  coats: { n: 'Loft of Coats', r: [-18, 104, -6, 114], H: 3.3, wp: 'woodOld', fl: 'floorDark', ce: 'woodOld', plain: 1 },
  faces: { n: 'Loft of Faces', r: [-6, 104, 6, 114], H: 3.4, wp: 'wpGallery', fl: 'floorDark', ce: 'woodOld' },
  birds: { n: 'Bird Loft', r: [6, 104, 18, 114], H: 3.6, wp: 'wpNursery', fl: 'floor', ce: 'woodOld' },
  rock: { n: 'Rocking Loft', r: [6, 114, 18, 124], H: 3.4, wp: 'woodOld', fl: 'floor', ce: 'woodOld', plain: 1 },
  tank: { n: 'Behind the Water Tank', r: [-18, 124, -6, 134], H: 3.2, wp: 'brick', fl: 'floor', ce: 'woodOld', plain: 1 },
});
for (const d of [
  { id: 'at0', a: 'dolls', b: 'atop', axis: 'x', x: 0, z: 124, lock: 'Pull at the door', no: 'Roots have grown across it. It is not a way out anymore.' }, { id: 'atn', a: 'faces', b: 'dolls', axis: 'x', x: 0, z: 114, sealed: 1, lock: 'Try the door' },
  { id: 'atw', a: 'chim', b: 'dolls', axis: 'z', x: -6, z: 119 }, { id: 'atnw', a: 'coats', b: 'chim', axis: 'x', x: -12, z: 114 }, { id: 'atpw', a: 'coats', b: 'faces', axis: 'z', x: -6, z: 109 },
  { id: 'ate', a: 'dolls', b: 'rock', axis: 'z', x: 6, z: 119 }, { id: 'atne', a: 'birds', b: 'rock', axis: 'x', x: 12, z: 114 }, { id: 'atpe', a: 'faces', b: 'birds', axis: 'z', x: 6, z: 109 },
  { id: 'ats', a: 'chim', b: 'tank', axis: 'x', x: -12, z: 124 }, { id: 'ata', a: 'tank', b: 'atop', axis: 'z', x: -6, z: 129 },
]) { const plain2 = d.lock; d.w = plain2 ? 1.3 : 1.6; d.h = plain2 ? 2.4 : 2.3; d.kind = plain2 ? 'door' : 'arch'; d.t = 0; d.open = false; if (!plain2) d.turns = 1; DOORS.push(d); }
Object.assign(WINDOWS, { atop: [['s', 3.6, 1.2, 1.5]], birds: [['e', 110.4, 1.2, 1.7]] });
// a roof that leans in over the outside walls, with rafters
F.slope = (b, side, a0, a1, at, H) => { const y0 = 1.75, D = 1.7, L = hyp(D, H - y0), an = Math.atan2(H - y0, D), n = Math.round((a1 - a0) / 1.5); for (let i = 0; i <= n; i++) { const a = lerp(a0 + 0.12, a1 - 0.12, i / n), s = side === 'w' || side === 'n' ? 1 : -1, c = at + s * (D / 2 + 0.08), y = (y0 + H) / 2; if (side === 'w' || side === 'e') { b.box(M.wood, c, y - 0.07, a, L, 0.13, 0.1, 0, 0, s * an); if (i < n) b.box(M.woodOld, c, y, a + (a1 - a0) / n / 2, L, 0.03, (a1 - a0) / n, 0, 0, s * an); } else { b.box(M.wood, a, y - 0.07, c, 0.1, 0.13, L, 0, -s * an); if (i < n) b.box(M.woodOld, a + (a1 - a0) / n / 2, y, c, (a1 - a0) / n, 0.03, L, 0, -s * an); } } };
F.beams = (b, x0, x1, z0, z1, H) => { for (let z = z0 + 1.6; z < z1 - 0.5; z += 2.3) b.box(M.wood, (x0 + x1) / 2, H - 0.1, z, x1 - x0 - 0.2, 0.18, 0.16); };
F.web = (b, x, y, z, s, ry) => { for (let i = 0; i < 5; i++) b.at(x, y, z, ry, (q) => q.cyl(M.linen, (i - 2) * s * 0.12, -s * 0.25, 0, 0.0015, 0.0015, s * (0.6 + (i % 2) * 0.3), 3, 0, 0, (i - 2) * 0.35)); };
Object.assign(FURN, {
  atop(b) {
    F.beams(b, -6, 6, 124, 134, 3.5); F.slope(b, 'e', 124, 134, 6, 3.5); b.box(M.black, 0, 0.012, 132.6, 1.0, 0.02, 1.3); for (const s of [-1, 1]) { b.box(M.woodOld, s * 0.56, 0.05, 132.6, 0.1, 0.1, 1.5); b.cyl(M.woodPale, s * 0.26, 0.4, 132.2, 0.03, 0.03, 1.3, 8, 0.28); } b.box(M.woodOld, 0, 0.05, 133.32, 1.2, 0.1, 0.1); for (const y of [0.25, 0.6]) b.cyl(M.woodPale, 0, y, 132.12 + y * 0.25, 0.02, 0.02, 0.52, 8, 0, 0, PI / 2); b.solid(0, 132.75, 1.2, 1.3, 1);
    F.crate(b, -4.6, 0, 132.6, 0.9, 0.2); F.crate(b, -4.7, 0.9, 132.5, 0.5, 0.6); F.candelabra(b, -4.0, 0, 131.4, true, 1.15); F.crate(b, 3.9, 0, 127.0, 0.8, -0.2); F.chest(b, 4.3, 129.2, -PI / 2 + 0.15); F.rug(b, M.rugGreen, 0, 127.6, 1.7, 4.4); F.wardrobe(b, -5.55, 126.2, PI / 2, M.woodOld); for (let i = 0; i < 4; i++) F.web(b, -5 + i * 3, 3.35, 125 + i * 2, 0.8, i);
  },
  dolls(b) {
    F.beams(b, -6, 6, 114, 116.4, 3.9); F.beams(b, -6, 6, 120.4, 124, 3.9); F.rug(b, M.rugRed, 0, 119, 4.6, 4.2);
    // the table, and the lower floors of the little house
    b.box(M.woodRed, 0, 0.27, 119, 2.0, 0.06, 1.75); for (const s of [-1, 1]) for (const e of [-1, 1]) b.at(s * 0.88, 0, 119 + e * 0.76, 0, (q) => F.leg(q, M.woodRed, 0, 0, 0.25, 0.05)); b.solid(0, 119, 2.0, 1.75, 1.05); b.box(M.brick, 0, 0.6, 119, 1.56, 0.62, 1.32); for (const y of [0.32, 0.61, 0.9]) b.box(M.gilt, 0, y, 119, 1.6, 0.022, 1.36);
    for (const y of [0.46, 0.76]) for (let i = 0; i < 6; i++) { for (const e of [-1, 1]) { const X = -0.62 + i * 0.248; b.box(M.woodPale, X, y, 119 + e * 0.662, 0.12, 0.18, 0.008); b.box((i * 5 + (y > 0.6 ? 2 : 0)) % 3 ? M.black : M.dwin, X, y, 119 + e * 0.667, 0.09, 0.15, 0.006); b.box(M.woodPale, X, y, 119 + e * 0.671, 0.008, 0.15, 0.004); } if (i < 5) for (const s of [-1, 1]) { const Z = 119 - 0.5 + i * 0.25; b.box(M.woodPale, s * 0.782, y, Z, 0.008, 0.18, 0.12); b.box((i + (y > 0.6 ? 1 : 0)) % 3 ? M.black : M.dwin, s * 0.787, y, Z, 0.006, 0.15, 0.09); } } b.box(M.woodRed, 0.0, 0.41, 119.672, 0.13, 0.2, 0.012); b.ball(M.brass, 0.045, 0.41, 119.682, 0.007);
    // its roof has been lifted off, and leans on the wall
    b.at(-3.9, 0.02, 114.62, 0.1, (q) => { for (const s of [-1, 1]) q.box(M.slate, s * 0.44, 0.72, 0, 0.96, 1.36, 0.04, s * 0.5); q.box(M.brick, 0.35, 1.2, 0.22, 0.13, 0.3, 0.13); }); b.solid(-3.9, 114.6, 1.8, 0.7, 1.3);
    // the desk
    b.at(4.4, 0, 123.35, PI, (q) => { q.box(M.woodRed, 0, 0.74, 0, 1.5, 0.05, 0.66); for (const i of [-1, 1]) q.box(M.woodRed, i * 0.54, 0.36, 0, 0.36, 0.72, 0.6); q.box(M.woodRed, 0, 0.98, -0.28, 1.5, 0.44, 0.08); q.solid(0, 0, 1.5, 0.68, 1.1); F.candelabra(q, 0.55, 0.765, 0, true, 1.2); q.lathe(M.black, -0.5, 0.765, -0.08, [[0.001, 0], [0.045, 0], [0.05, 0.05], [0.02, 0.07]], 12); q.cyl(M.linen, -0.48, 0.88, -0.08, 0.004, 0.002, 0.2, 5, 0.3, 0, 0.3); }); F.chair(b, 4.5, 122.4, 0.3, M.woodRed, M.leather); F.shelf(b, -4.6, 123.6, PI, 1.7, 2.3); F.wardrobe(b, 4.6, 114.5, 0, M.woodOld); for (let i = 0; i < 3; i++) F.web(b, -4 + i * 4, 3.75, 121, 0.9, i * 2);
  },
  chim(b) {
    F.beams(b, -18, -6, 114, 124, 3.4); F.slope(b, 'w', 114, 124, -18, 3.4); b.box(M.brick, -13.6, 1.7, 119.2, 2.1, 3.4, 1.9); b.box(M.brick, -13.6, 0.16, 119.2, 2.35, 0.32, 2.15); b.box(M.brick, -13.6, 2.5, 119.2, 2.3, 0.16, 2.1); b.solid(-13.6, 119.2, 2.2, 2.0, 9); b.box(M.iron, -12.53, 1.12, 119.2, 0.03, 0.78, 0.7); b.box(M.soot, -12.52, 1.12, 119.2, 0.03, 0.6, 0.54);
    F.crate(b, -16.2, 0, 122.8, 0.9, 0.2); F.crate(b, -15.1, 0, 123.1, 0.7, 0.5); F.crate(b, -16.1, 0.9, 122.9, 0.5, 0.9); F.wardrobe(b, -8.2, 123.45, PI, M.woodOld); F.chest(b, -16.6, 115.6, 0.4); F.candelabra(b, -8.0, 0, 115.2, true, 1.0); for (let i = 0; i < 26; i++) b.geo(new THREE.DodecahedronGeometry(0.03 + (i % 5) * 0.012, 0), M.soot, -12.3 + Math.sin(i * 7) * 0.35, 0.02, 119.2 + Math.cos(i * 5) * 0.7, i, i, 0); F.pipe(b, [[-14, 2.9, 118.2], [-14, 2.9, 114.2]], 0.07);
  },
  coats(b) {
    F.beams(b, -18, -6, 104, 114, 3.3); F.slope(b, 'w', 104, 114, -18, 3.3); F.slope(b, 'n', -18, -6, 104, 3.3); for (const z of [106.9, 110.4]) { b.cyl(M.iron, -12.3, 2.22, z, 0.018, 0.018, 9.4, 8, 0, 0, PI / 2); for (const x of [-16.9, -12.3, -7.7]) b.cyl(M.iron, x, 2.75, z, 0.012, 0.012, 1.1, 6); } F.candelabra(b, -16.9, 0, 113.2, true, 0.9); F.wardrobe(b, -8.9, 113.45, PI, M.woodOld); F.chest(b, -7.3, 105.4, -0.6); F.rug(b, M.rugBlue, -11.5, 108.65, 8.6, 1.7);
  },
  faces(b) { F.beams(b, -6, 6, 104, 114, 3.4); F.table(b, 0, 108.8, 2.0, 1.0, 0.78, M.woodRed); b.box(M.sheet, 0, 0.79, 108.8, 2.1, 0.02, 1.1); for (const e of [-1, 1]) b.box(M.sheet, 0, 0.6, 108.8 + e * 0.55, 2.1, 0.38, 0.012); F.candelabra(b, 0.5, 0.8, 108.8, false, 1.0); F.under(b, 0, 108.8, 0, 'covered table'); F.rug(b, M.rugRed, 0, 109, 8, 2.2, 2); F.chair(b, -4.9, 112.6, 2.4, M.woodRed, M.velvet); },
  birds(b) {
    F.beams(b, 6, 18, 104, 114, 3.6); F.slope(b, 'n', 6, 18, 104, 3.6); for (const [x, z, h] of [[8.2, 105.8, 1.5], [15.8, 106.0, 1.7], [9.0, 112.4, 1.3]]) { b.lathe(M.iron, x, 0, z, [[0.24, 0], [0.2, 0.04], [0.02, 0.08], [0.02, h]], 12); b.cyl(M.brass, x, h, z, 0.24, 0.24, 0.03, 20); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; b.cyl(M.brass, x + Math.sin(a) * 0.23, h + 0.25, z + Math.cos(a) * 0.23, 0.005, 0.005, 0.5, 4); } b.geo(new THREE.SphereGeometry(0.235, 14, 8, 0, TAU, 0, PI / 2), M.brass, x, h + 0.5, z, 0, 0, 0, 1, 0.75, 1); b.solid(x, z, 0.5, 0.5, 2); } F.wardrobe(b, 17.45, 106.8, -PI / 2, M.woodPale); F.table(b, 14.8, 113.2, 1.5, 0.7, 0.74, M.woodPale); F.candelabra(b, 14.4, 0.74, 113.2, true, 0.95); for (let i = 0; i < 12; i++) b.box(M.paper, 14.9 + Math.sin(i * 3) * 0.3, 0.745 + i * 0.002, 113.2 + Math.cos(i * 5) * 0.2, 0.16, 0.002, 0.16, i);
  },
  rock(b) {
    F.beams(b, 6, 18, 114, 124, 3.4); F.slope(b, 'e', 114, 124, 18, 3.4); F.rug(b, M.rugBlue, 12.2, 119.2, 5, 4.2); F.table(b, 9.0, 122.6, 1.2, 0.7, 0.72, M.woodPale); F.candelabra(b, 8.6, 0.72, 122.7, true, 0.95); F.wardrobe(b, 12.4, 123.45, PI, M.wood); F.crate(b, 16.6, 0, 123.0, 0.9, 0.2); F.crate(b, 7.2, 0, 115.0, 0.8, 0.3); F.crate(b, 7.2, 0.8, 115.0, 0.5, 0.8); for (let i = 0; i < 8; i++) { b.box([M.red, M.toyBlue, M.china, M.leaf][i % 4], 10.2 + Math.sin(i * 9) * 0.8, 0.07, 116.4 + Math.cos(i * 4) * 0.5, 0.13, 0.13, 0.13, i); } F.chest(b, 15.4, 114.7, 0, M.velvetGreen);
  },
  tank(b) { F.beams(b, -18, -6, 124, 134, 3.2); F.slope(b, 'w', 124, 134, -18, 3.2); b.cyl(M.rust, -14.9, 1.2, 130.6, 1.45, 1.45, 2.2, 34); for (const y of [0.3, 1.2, 2.1]) b.geo(new THREE.TorusGeometry(1.47, 0.03, 8, 40), M.iron, -14.9, y, 130.6, PI / 2); b.solid(-14.9, 130.6, 2.7, 2.7, 2.4); F.pipe(b, [[-14.9, 2.3, 129.4], [-14.9, 2.9, 128.6], [-8, 2.9, 128.6], [-8, 2.9, 124.3]], 0.07, M.copper); F.crate(b, -16.8, 0, 125.2, 0.9, 0.2); F.crate(b, -7.2, 0, 133.0, 0.9, 0.1); F.crate(b, -8.2, 0, 133.2, 0.7, 0.5); F.wardrobe(b, -10.2, 133.45, PI, M.woodOld); F.candelabra(b, -8.3, 0, 125.3, true, 0.9); },
});
FURN.trunkOld = FURN.trunk; FURN.trunk = (b) => { FURN.trunkOld(b); b.box(M.wood, -9.4, 3.27, 23.05, 1.2, 0.06, 1.4); b.box(M.woodPale, -9.4, 3.235, 23.05, 1.0, 0.03, 1.2); };
