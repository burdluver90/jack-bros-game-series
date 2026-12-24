// photos of your own hand, as you see it and close up: node dev/hand.js <folder>
const { open } = require('./lib'); const OUT = process.argv[2] || '/tmp/ph';
(async () => { const { b, p, errs, snap } = await open(); await p.evaluate(() => { const d = window.__dbg; d.begin(0); d.skipScene(); fr(5); d.G.stage = 'memories'; const hold = () => { Object.assign(d.P, { x: -12, z: 12.6, yaw: 0.15, pitch: -0.05, fear: 0 }); d.mon.st = 'off'; }; window.hold = hold; fr(30, hold); }); await snap(OUT + '/hand_game.jpg');
  await p.evaluate(() => { const c = window.__dbg.camera; c.setViewOffset(innerWidth, innerHeight, innerWidth * 0.58, innerHeight * 0.52, innerWidth * 0.42, innerHeight * 0.48); c.updateProjectionMatrix(); fr(2, window.hold); }); await snap(OUT + '/hand_close.jpg');
  await p.evaluate(() => { const d = window.__dbg; d.P.light = false; fr(40, window.hold); }); await snap(OUT + '/hand_dark.jpg'); console.log('ERRS', errs.slice(0, 5)); await b.close(); })();
