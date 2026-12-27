'use strict';
/* Every small movement and sound that makes the room feel good, each with its own switch and its numbers in one place.
   Patterns and starting values follow "Second Nature" by Sunil Pai (MIT): github.com/threepointone/second-nature */
const FEEL = {
  steps: true, start: false, look: false, lean: false, idle: true, marker: true, robot: true, plants: true, land: true, mate: true, count: true, menus: true,
  T: {
    startRate: 28, turnRate: 46, stopRate: 44,        // per second, higher is quicker
    leanMaxDeg: 1.1, leanRate: 9,
    breathM: .0065, breathHz: .24,
    stepPitchVary: .09, stepGain: 1,
    markerS: .42,
    plantReachM: 1.0, plantBendRad: .5, plantSpring: 70, plantDamp: 7,
    robotNoticeM: 2.5, robotGlanceS: 2.6, robotNeckRad: 2.1,
    landSquash: .36, landSpring: 560, landDamp: 19,
    mateStyle: 'roll', matePushIn: .13,
    countS: .55
  }
};
if (matchMedia('(prefers-reduced-motion:reduce)').matches) for (const k of ['lean', 'idle', 'plants', 'land', 'mate', 'menus']) FEEL[k] = false;
/* where the visitor is, for things that notice them */
const WALKER = { x: 99, z: 99, vx: 0, vz: 0 };
/* foliage that gives way and springs back: returns an update function for one plant */
const bendy = (node, x, z, soft = 1) => { let ax = 0, az = 0, vx = 0, vz = 0; const T = FEEL.T; return dt => { let tx = 0, tz = 0; if (FEEL.plants) { const dx = x - WALKER.x, dz = z - WALKER.z, d = Math.hypot(dx, dz), k = Math.max(0, 1 - d / T.plantReachM), s = Math.min(1, Math.hypot(WALKER.vx, WALKER.vz) / 2); if (k > 0) { const push = k * (.35 + .65 * s) * T.plantBendRad * soft; tx = (dz / (d || 1)) * push; tz = -(dx / (d || 1)) * push; } } vx += ((tx - ax) * T.plantSpring - vx * T.plantDamp) * dt; vz += ((tz - az) * T.plantSpring - vz * T.plantDamp) * dt; ax += vx * dt; az += vz * dt; return [ax, az]; }; };

/* a button whose words change keeps the width of its longest wording, so nothing beside it moves */
const steady = (b, ...L) => { if (!b) return; let at = 0; const f = () => { if (!b.offsetWidth || at === innerWidth) return; at = innerWidth; const t = b.textContent; b.style.minWidth = ''; let w = 0; for (const s of [t, ...L]) { b.textContent = s; w = Math.max(w, b.getBoundingClientRect().width); } b.textContent = t; b.style.minWidth = Math.ceil(w) + 'px'; }; new ResizeObserver(f).observe(b); document.fonts?.ready.then(() => { at = 0; f(); }); };
