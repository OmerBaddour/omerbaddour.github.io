'use strict';
/* Shows the doormat and the door as soon as they are built, then fetches and builds the room behind that still picture. game.js takes over from the same picture. */
const Boot = (() => {
  const c = document.querySelector('#c'), o = { t0: 0, late: false }, wait = [];
  o.sharp = () => Math.min(devicePixelRatio || 1, matchMedia('(hover: none)').matches ? 2 : 1.75);
  try { o.renderer = new THREE.WebGLRenderer({ canvas: c, powerPreference: 'high-performance' }); } catch (e) { document.querySelector('#hint').textContent = '3D graphics are switched off in this browser'; document.body.classList.remove('sel', 'out'); throw e; }
  const R = o.renderer; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; applyStyle('painted2', R);
  const draw = () => { const w = innerWidth, h = innerHeight, d = o.sharp(), a = w / h, cam = new THREE.PerspectiveCamera(a < 1 ? 78 : 66, a, .08, 620), z = HOT_DOOR.Z + (a < 1 ? 2.55 : 1.3) + (Hall.now.back || 0), hide = [...CUTS]; o.w = w; o.h = h; R.setPixelRatio(d); R.setSize(w, h, false); Post.size(R, Math.floor(w * d), Math.floor(h * d)); scene.traverse(m => { if (m.isPoints || (m.isMesh && (m.material.transparent || m.material === shaftMat))) hide.push(m); });
    cam.position.set(0, 1.5, z); cam.setViewOffset(w, h, 0, 0, w, h); { const p = a < 1 ? -.47 : -.6; cam.lookAt(0, 1.5 + Math.sin(p), z - Math.cos(p)); } cam.updateMatrixWorld(); HOT_DOOR.round(cam); R.shadowMap.needsUpdate = true; Post.render(scene, cam, STYLES.painted2, { ex: Hall.now.dim, t: 0, fr: 0, ol: 0, dof: 0, foc: 3, rad: 0, flash: 0, ctr: new THREE.Vector2(.5, .5), bt: new THREE.Texture(), dpr: d, hide, gm: 2 }); };
  const add = L => Promise.all(L.map(src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = () => no(new Error(src)); document.body.append(s); })));
  /* what only the things you open need: fetched once the room is running. Anything opened sooner waits on its title card */
  o.rest = () => add(['https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js', 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js', 'bust.js', 'mapgame.js']).then(() => { o.late = true; wait.splice(0).forEach(f => f()); });
  /* the visitor knocks. It has to be their own tap or key: browsers keep a page silent until then, so this is also what switches the sound on */
  o.knock = () => { if (o.knocked) return; o.knocked = performance.now(); document.body.classList.remove('wait'); sfx.ready(); sfx.knock(); };
  addEventListener('click', o.knock, true); addEventListener('keydown', e => { if (!/^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) o.knock(); }, true);
  o.when = f => o.late ? f() : wait.push(f);
  draw(); try { sfx.warm(new OfflineAudioContext(1, 1, 44100)).catch(() => { }); } catch (e) { } const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm) o.knocked = 1;
  requestAnimationFrame(() => requestAnimationFrame(async () => { o.t0 = performance.now(); if (!calm) document.body.classList.remove('sel');
    await Promise.race([Promise.all(['400 40px "Dela Gothic One"', '700 40px "Familjen Grotesk"'].map(f => document.fonts.load(f).catch(() => { }))), new Promise(r => setTimeout(r, 700))]);
    add(['games', 'score', 'content', 'more', 'pages', 'fx', 'looks', 'host', 'chessui', 'readers', 'land50', 'city', 'room1', 'room2', 'room3', 'room4', 'room5', 'game'].map(x => x + '.js')); }));
  return o;
})();
