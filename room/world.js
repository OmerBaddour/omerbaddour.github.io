'use strict';
/* The room: art directions, materials and every object in it. Units are metres. */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;

const STYLES = {
  painted2: {
    name: 'Painted', id: 5, toon: true, normals: true, ui: ['#fff6e4', '#1b1226', '#ffd23f'], bg: '#c9c0cc', burst: ['#ff6a3c', '#ffb23e'],
    sun: ['#ffc98c', 4.1], hemi: ['#eaeeff', '#f0b294', 1.95], lamp: ['#ffc070', 4], env: 0, shaft: .13, bloom: .16, ao: .7, exposure: 1.02,
    sky: ['#4f82e8', '#a9cbf7', '#8fa6dd', '#7084c4', '#5a66a4'],
    c: { wall: '#e8dece', wall2: '#e0d4c3', floor: '#dba363', floor2: '#8a5534', rug: '#d9452f', rug2: '#ffd98a', wood: '#a9613a', shelf: '#7d4630', dark: '#241c2c', metal: '#cfcbd8', cloth: '#f0a596', paper: '#fff3da', white: '#fff8ea', a1: '#ff5a36', a2: '#ffc23c', a3: '#3f6be0', skin: '#dd9d72', leaf: '#3f8f58', pot: '#e87449', ebony: '#231a2c', ivory: '#fff6e0', box: '#ff9fc0', dough: '#e2a35a', trim: '#fbf0e2', boardL: '#ffe6c2', boardD: '#c07a4e', sideW: '#ffffff', sideB: '#122a2e', keycap: '#fff3df', keymod: '#ff6a3d', robot: '#a9c9e6', drape: '#f4d9b8' }
  },
  comic: {
    name: 'Comic', id: 4, toon: true, normals: true, ui: ['#fff6e4', '#1b1226', '#ffd23f'], bg: '#c9c0cc', burst: ['#ff8a3d', '#ffd23f'],
    sun: ['#ffc98c', 4.1], hemi: ['#eaeeff', '#f0b294', 1.95], lamp: ['#ffc070', 4], env: 0, shaft: .13, bloom: .16, ao: .7, exposure: 1.02,
    sky: ['#4f82e8', '#a9cbf7', '#8fa6dd', '#7084c4', '#5a66a4'],
    c: { wall: '#e8dece', wall2: '#e0d4c3', floor: '#dba363', floor2: '#8a5534', rug: '#d9452f', rug2: '#ffd98a', wood: '#a9613a', shelf: '#7d4630', dark: '#241c2c', metal: '#cfcbd8', cloth: '#f0a596', paper: '#fff3da', white: '#fff8ea', a1: '#ff5a36', a2: '#ffc23c', a3: '#3f6be0', skin: '#dd9d72', leaf: '#3f8f58', pot: '#e87449', ebony: '#231a2c', ivory: '#fff6e0', box: '#ff9fc0', dough: '#e2a35a', trim: '#fbf0e2', boardL: '#ffe6c2', boardD: '#c07a4e', sideW: '#ffffff', sideB: '#122a2e', keycap: '#fff3df', keymod: '#ff6a3d', robot: '#a9c9e6', drape: '#f4d9b8' }
  },
  painted: {
    name: 'Painted', note: 'Flat gouache light, brush edges, sticker cut-outs. Closest to the Street Fantasy clip.',
    id: 0, toon: true, normals: true, ui: ['#fff6ea', '#2b1838', '#d6f24a'],
    bg: '#f6a06a', burst: ['#ff8a3d', '#ffd23f'],
    sun: ['#fff0d0', 2.5], hemi: ['#d9d4ff', '#f7a98a', 1.75], lamp: ['#ffc46b', 5], env: 0, shaft: .10, bloom: .10, ao: .4, exposure: 1.22,
    sky: ['#8fc9f2', '#ffe3c2', '#f0a7b5', '#7f8ede', '#5f62b8'],
    c: { wall: '#8e9ae6', wall2: '#7c88d8', floor: '#ee8f63', floor2: '#dd7a52', rug: '#f7c3d2', rug2: '#d6f24a', wood: '#c96a4a', shelf: '#6a4a8e', dark: '#2b1f42', metal: '#b9b6e0', cloth: '#d6f24a', paper: '#fff3df', white: '#fff6ea', a1: '#ff6a3d', a2: '#ffcf3f', a3: '#4b62d8', skin: '#6d7be8', leaf: '#4fae7a', pot: '#ff8a5c', ebony: '#33245a', ivory: '#fff3dc', box: '#ff9fc0', dough: '#eeb06a', trim: '#fff0dc', boardL: '#ffe9c9', boardD: '#5b6bd8', sideW: '#fff3dc', sideB: '#3a2560', keycap: '#fff3df', keymod: '#ff6a3d', robot: '#8fd0e8' }
  },
  golden: {
    name: 'Golden hour', note: 'Physical materials, image-based light, contact shadows, bloom and depth of field.',
    id: 1, ui: ['#f7efe4', '#21312f', '#ffb45c'],
    bg: '#24383a', burst: ['#c8562a', '#f3b660'],
    sun: ['#ffb066', 9], hemi: ['#b9d0d8', '#b08060', 1.5], lamp: ['#ffb469', 4], env: .7, shaft: .30, bloom: .42, ao: .85, exposure: .92,
    sky: ['#e9a562', '#ffe0a6', '#e88f5c', '#8a6a6c', '#54525e'],
    c: { wall: '#7d9a96', wall2: '#6f8d89', floor: '#b98556', floor2: '#a57246', rug: '#a23f34', rug2: '#e3c79a', wood: '#8a5733', shelf: '#6b4128', dark: '#24211f', metal: '#c9c4ba', cloth: '#c9773a', paper: '#efe6d4', white: '#ece6da', a1: '#c2492b', a2: '#dda23c', a3: '#33616b', skin: '#e2a883', leaf: '#4b7a48', pot: '#b9694a', ebony: '#15110f', ivory: '#f0e6d2', box: '#e79aa9', dough: '#cf934f', trim: '#e6dcc8', boardL: '#e5c896', boardD: '#6d3f25', sideW: '#ead8b4', sideB: '#2c1c15', keycap: '#e4ddcf', keymod: '#c2492b', robot: '#d8d2c4' }
  },
  midnight: {
    name: 'Rainy midnight', note: 'Lamps, wet glass and a city out of focus. The coziest one, and the darkest to read in.',
    id: 2, night: true, ui: ['#1d1430', '#ffe9d6', '#ff9d7a'],
    bg: '#120c20', burst: ['#6a2f7a', '#ff9d7a'],
    sun: ['#7f9bff', 1.5], hemi: ['#8e92e0', '#6a4a70', 1.7], lamp: ['#ffb887', 15], env: .4, shaft: .05, bloom: .5, ao: .9, exposure: 1.2,
    sky: ['#161a40', '#3a2a5e', '#241c48', '#1b1738', '#120f28'],
    c: { wall: '#5a4a78', wall2: '#4c3e68', floor: '#7d6070', floor2: '#5c4454', rug: '#7e3f6a', rug2: '#d98a72', wood: '#7a4a3a', shelf: '#573446', dark: '#1a1626', metal: '#9a96b8', cloth: '#3f7f86', paper: '#e8dcd0', white: '#e2d8dc', a1: '#e8615a', a2: '#f0b35c', a3: '#5a78d8', skin: '#e2a883', leaf: '#3f7a62', pot: '#b0604f', ebony: '#17121f', ivory: '#ecdcc8', box: '#d77fa0', dough: '#c98d55', trim: '#8d7a9c', boardL: '#d8bfa4', boardD: '#5d3550', sideW: '#ecd9c0', sideB: '#2b1a34', keycap: '#d8ccd4', keymod: '#e8615a', robot: '#a9b6d8' }
  },
  onebit: {
    name: 'One bit', note: 'Two colours, ordered dither, hard edges. Runs on anything and looks like nobody else.',
    id: 3, normals: true, toon: true, ui: ['#e9efdc', '#1f2a3d', '#e9efdc'],
    bg: '#0a0a0a', burst: ['#555555', '#dddddd'],
    sun: ['#ffffff', 2.6], hemi: ['#ffffff', '#888888', .75], lamp: ['#ffffff', 5], env: 0, shaft: .08, bloom: 0, ao: .8, exposure: .95,
    sky: ['#777777', '#eeeeee', '#999999', '#666666', '#333333'],
    c: { wall: '#6b6b6b', wall2: '#606060', floor: '#a8a8a8', floor2: '#8c8c8c', rug: '#454545', rug2: '#e8e8e8', wood: '#707070', shelf: '#4a4a4a', dark: '#1c1c1c', metal: '#bdbdbd', cloth: '#9a9a9a', paper: '#f4f4f4', white: '#f4f4f4', a1: '#8a8a8a', a2: '#d5d5d5', a3: '#4a4a4a', skin: '#dddddd', leaf: '#6a6a6a', pot: '#b0b0b0', ebony: '#141414', ivory: '#ffffff', box: '#c4c4c4', dough: '#bbbbbb', trim: '#dcdcdc', boardL: '#f4f4f4', boardD: '#444444', sideW: '#ffffff', sideB: '#1a1a1a', keycap: '#eeeeee', keymod: '#777777', robot: '#d0d0d0' }
  }
};

/* ---------- textures ---------- */
/* roughen a surface without tearing it: points that sit on top of each other (every shape that wraps round has them where its two ends meet) are always moved together */
const rough = (geo, f) => { const P = geo.attributes.position, seen = new Map(); for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 1e5)).join(); if (!seen.has(k)) seen.set(k, f(i)); const d = seen.get(k); P.setXYZ(i, P.getX(i) + d[0], P.getY(i) + d[1], P.getZ(i) + d[2]); } geo.computeVertexNormals(); return geo; };
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); c._t = t; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grey = v => { const n = Math.round(v * 255); return `rgb(${n},${n},${n})`; };
const TEX = {
  planks: canvasTex(1024, 1024, (g, w, h) => {
    const cw = 256, n = 14, p = h / n; g.fillStyle = grey(.8); g.fillRect(0, 0, w, h);
    for (let c = 0; c < 4; c++) for (let i = -5; i < n + 5; i++) { const x = c * cw, up = c % 2 ? 1 : -1, q = (i + n * 3) % n, b = .74 + ((q * 37 + c * 53) % 27) / 100, y0 = i * p + (up > 0 ? 0 : cw * .62), y1 = y0 + up * cw * .62; seed = 100 + q * 91 + c * 17; const shp = () => { g.beginPath(); g.moveTo(x, y0); g.lineTo(x + cw, y1); g.lineTo(x + cw, y1 + p); g.lineTo(x, y0 + p); g.closePath(); }; shp(); g.fillStyle = `rgb(${b * 255 | 0},${b * 246 | 0},${b * 236 | 0})`; g.fill(); g.save(); g.clip(); for (let k = 0; k < 11; k++) { const o = rnd() * p; g.strokeStyle = rnd() > .3 ? `rgba(60,22,10,${.05 + rnd() * .16})` : `rgba(255,240,215,${.06 + rnd() * .14})`; g.lineWidth = .8 + rnd() * 2.4; g.beginPath(); g.moveTo(x, y0 + o); g.quadraticCurveTo(x + cw / 2, (y0 + y1) / 2 + o + rnd() * 8 - 4, x + cw, y1 + o); g.stroke(); } g.restore(); shp(); g.strokeStyle = 'rgba(45,14,8,.6)'; g.lineWidth = 2.2; g.stroke(); }
    for (let c = 0; c < 4; c++) { g.fillStyle = 'rgba(45,14,8,.5)'; g.fillRect(c * cw - 1, 0, 2.5, h); }
  }, [.5, .5]),
  grain: canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = grey(.93); g.fillRect(0, 0, w, h);
    for (let k = 0; k < 130; k++) { g.strokeStyle = `rgba(40,18,8,${.03 + rnd() * .1})`; g.lineWidth = .6 + rnd() * 2.2; const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd() * 22 - 11, w * .7, y + rnd() * 22 - 11, w, y); g.stroke(); }
  }, [1.1, 1.1]),
  plaster: canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = grey(.94); g.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '60,60,60'},${rnd() * .02})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 34, 4 + rnd() * 10, rnd() * 3, 0, 7); g.fill(); }
  }, [.5, .5]),
  cloth: canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = grey(.92); g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { g.fillStyle = `rgba(0,0,0,${((x + y) / 4 % 2) * .1 + rnd() * .06})`; g.fillRect(x, y, 4, 4); }
  }, [5, 5])
};

/* ---------- materials: every mesh keeps a spec, a style turns it into a material ---------- */
const S = (c, r = .75, o = {}) => ({ c, r, ...o });
const SP = {
  drape: S('drape', .95), wall: S('wall', .95, { map: TEX.plaster, bump: TEX.plaster, bs: 1.2 }), wall2: S('wall2', .95, { map: TEX.plaster }), floor: S('floor', .42, { map: TEX.planks, bump: TEX.planks, bs: 1.5 }),
  slab: S('floor2', .9), trim: S('trim', .55), wood: S('wood', .48, { map: TEX.grain }), shelf: S('shelf', .5, { map: TEX.grain }), dark: S('dark', .45), black: S('dark', .22, { m: .2 }),
  metal: S('metal', .28, { m: .9 }), brass: S('a2', .3, { m: .85 }), cloth: S('cloth', .98, { map: TEX.cloth, bump: TEX.cloth, bs: 1 }), rug: S('rug', 1, { map: TEX.cloth }), rug2: S('rug2', 1, { map: TEX.cloth }),
  paper: S('paper', .9), white: S('white', .5), a1: S('a1', .55), a2: S('a2', .55), a3: S('a3', .55), skin: S('skin', .7), leaf: S('leaf', .65, { side: 2 }), pot: S('pot', .8), ebony: S('ebony', .14), ivory: S('ivory', .3),
  box: S('box', .8), dough: S('dough', .8), boardL: S('boardL', .4, { map: TEX.grain }), boardD: S('boardD', .4, { map: TEX.grain }), sideW: S('sideW', .38), sideB: S('sideB', .3), keycap: S('keycap', .6), keymod: S('keymod', .6), robot: S('robot', .3, { m: .35 }),
  bulb: S('a2', 1, { e: 'lamp', ei: 2.4 }), eye: S('white', 1, { e: 'white', ei: 1.4 }), led: S('a1', .5, { e: 'a1', ei: 1.2 })
};
let STYLE = STYLES.painted2;
const gradient = (() => { const t = new THREE.DataTexture(new Uint8Array([95, 95, 175, 175, 235, 255, 255, 255]), 8, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const matCache = new Map();
/* polished surfaces mirror what is really around them: the floor below, the pale walls, the bright ceiling, and the lights where they actually stand. Nothing here moves by itself; it changes only when you do */
const MIRROR = `vec3 gv = normalize(vViewPosition), gr = (vec4(reflect(-gv, normal), 0.) * viewMatrix).xyz, gw = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz; float lit = clamp(dot(outgoingLight, vec3(.3, .59, .11)) * 1.9, .5, 1.), hs = 0., hb = 0.;
    vec3 L[4]; L[0] = vec3(-1.33, 2.05, 4.05); L[1] = vec3(1.33, 2.05, 4.05); L[2] = vec3(4.1, 1.7, 3.1); L[3] = vec3(-4.6, 1.9, .35);
    for (int i = 0; i < 4; i++) { if ((L[i].z - 3.57) * (gw.z - 3.57) < 0.) continue; float d = max(dot(gr, normalize(L[i] - gw)), 0.); hs += pow(d, i == 3 ? 40. : 110.); hb += pow(d, 7.); }`;
/* light from the two wall lamps, falling on the stone itself, so it follows every block and never lies over the lamps */
const LIT = { pos: { value: [new THREE.Vector3(0, 0, 99), new THREE.Vector3(0, 0, 99)] }, k: { value: 1 } }, lampLight = s => { s.uniforms.lampP = LIT.pos; s.uniforms.lampK = LIT.k; s.fragmentShader = 'uniform vec3 lampP[2]; uniform float lampK;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 gw = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz, wn = (vec4(normal, 0.) * viewMatrix).xyz; for (int i = 0; i < 2; i++) { vec3 dl = lampP[i] - gw; float d2 = dot(dl, dl), nl = .38 + .62 * max(dot(normalize(dl), wn), 0.); outgoingLight += diffuseColor.rgb * vec3(1., .50, .17) * lampK * nl * (2.3 / (1. + 13. * d2) + .62 / (1. + 2.4 * d2)); } }\n#include <opaque_fragment>`); };
const gild = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ ${MIRROR} vec3 c = mix(mix(vec3(.40, .125, .014), vec3(.98, .43, .055), smoothstep(-.75, .05, gr.y)), vec3(1.10, .62, .16), smoothstep(.05, .85, gr.y)); outgoingLight = c * lit + vec3(1., .82, .46) * (hs * .9 + hb * .16); }\n#include <opaque_fragment>`); };
const gloss = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ ${MIRROR} float fr = .10 + .7 * pow(1. - abs(dot(gv, normal)), 3.), out1 = step(3.57, gw.z); /* outside, a tall landing window stands behind you */ vec3 q = gr / max(abs(gr.z), .001), w0 = gw + q * 5.; float pane = out1 * smoothstep(.10, .55, w0.x + 2.3) * smoothstep(.10, .55, -.3 - w0.x) * smoothstep(.2, .9, w0.y - 1.2) * smoothstep(.2, 1.4, 5.4 - w0.y); outgoingLight += vec3(.16, .24, .46) * smoothstep(-.25, .55, gr.y) * fr * 1.1 + vec3(.55, .66, .95) * pane * .085 + vec3(1., .84, .60) * (hs * .34 + hb * .05); }\n#include <opaque_fragment>`); };
function material(spec, st) {
  let m = matCache.get(spec) || {}; matCache.set(spec, m); if (m[st.id]) return m[st.id];
  const col = k => new THREE.Color(st.c[k] || k), p = { color: col(spec.c), map: spec.map || null, side: spec.side ?? THREE.FrontSide };
  if (spec.map && st.toon && (spec.map === TEX.cloth || spec.map === TEX.plaster)) p.map = null;
  if (spec.e) { p.emissive = spec.e === 'lamp' ? new THREE.Color(st.lamp[0]) : col(spec.e); p.emissiveIntensity = spec.ei * (st.night ? 1.6 : st.toon ? .5 : 1); if (spec.emap) p.emissiveMap = spec.map; }
  const mat = st.toon ? new THREE.MeshToonMaterial({ ...p, gradientMap: gradient })
    : new THREE.MeshStandardMaterial({ ...p, roughness: spec.r, metalness: spec.m || 0, bumpMap: spec.bump || null, bumpScale: spec.bs || 1 });
  if (spec.gold) mat.onBeforeCompile = gild; if (spec.gloss) mat.onBeforeCompile = gloss; if (spec.lamps) mat.onBeforeCompile = lampLight;
  mat.shadowSide = spec.shadowSide ?? null;
  return m[st.id] = mat;
}
const styled = [], CUTS = [];
/* flat sticker standing in the 3D room: chess pieces and Omer */
function cutout(geo, map, parent) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, alphaTest: .5, side: THREE.DoubleSide })); m.userData.mask = new THREE.MeshBasicMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, color: '#fff', }); m.userData.mask.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.rgb=vec3(1.);'); }; m.castShadow = true; parent.add(m); CUTS.push(m); return m; }
function mesh(geo, spec, x = 0, y = 0, z = 0, parent, o = {}) {
  const m = new THREE.Mesh(geo, material(spec, STYLE)); m.position.set(x, y, z);
  m.castShadow = o.cast ?? true; m.receiveShadow = o.receive ?? true; m.userData.spec = spec; styled.push(m);
  if (o.r) m.rotation.set(...o.r); (parent || scene).add(m); return m;
}

/* ---------- geometry ---------- */
const geoCache = {};
const memo = (k, f) => geoCache[k] || (geoCache[k] = f());
function rbox(w, h, d, r = .02, taper = 0) {
  return memo(['b', w, h, d, r, taper].join(), () => {
    const s = 5; r = Math.min(r, w / 2, h / 2, d / 2);
    const g = new THREE.BoxGeometry(1, 1, 1, s, s, s).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, v = V3(), n = V3(), a = V3();
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); a.fromBufferAttribute(N, i);
      const sg = V3(Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)); n.copy(v).addScaledVector(sg, -.5 / s).normalize();
      v.set(sg.x * (w / 2 - r), sg.y * (h / 2 - r), sg.z * (d / 2 - r)).addScaledVector(n, r);
      if (taper) { const k = 1 - taper * (v.y / h + .5); v.x *= k; v.z *= k; }
      P.setXYZ(i, v.x, v.y, v.z); N.setXYZ(i, n.x, n.y, n.z);
      if (Math.abs(a.x) > .5) U.setXY(i, v.z, v.y); else if (Math.abs(a.y) > .5) U.setXY(i, v.x, v.z); else U.setXY(i, v.x, v.y);
    }
    return g;
  });
}
const cyl = (a, b, h, n = 24) => memo(['c', a, b, h, n].join(), () => new THREE.CylinderGeometry(a, b, h, n));
const ball = (r, n = 24) => memo(['s', r, n].join(), () => new THREE.SphereGeometry(r, n, Math.ceil(n * .7)));
const torus = (R, r, arc = PI * 2, n = 40) => memo(['t', R, r, arc, n].join(), () => new THREE.TorusGeometry(R, r, 14, n, arc));
const lathe = (k, pts, n = 28) => memo('l' + k, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n));
const group = (x, y, z, ry = 0, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; (parent || scene).add(g); return g; };

const merged = gs => { const P = [], N = [], U = [], I = []; for (const g of gs) { const b = P.length / 3, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, ix = g.index; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); } if (ix) for (let i = 0; i < ix.count; i++) I.push(b + ix.getX(i)); else for (let i = 0; i < p.count; i++) I.push(b + i); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setIndex(I); return o; };
/* a stuffed cushion: pinched seam, pointed corners, a few soft dents */
const clamp01 = x => Math.max(0, Math.min(1, x));
const cushion = (w, h, d, dent = 1) => { const n = 26, P = [], U = [], I = []; for (const s of [1, -1]) for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, v = j / n * 2 - 1, k = Math.pow(Math.max(0, (1 - u ** 4) * (1 - v ** 4)), .42), pin = 1 - .07 * (1 - Math.abs(u) ** 2) * v * v - .0, pi2 = 1 - .07 * (1 - Math.abs(v) ** 2) * u * u, wr = (Math.sin(u * 5 + v * 3) * .05 + Math.sin(v * 7 - u * 4) * .04) * dent * k; P.push(u * w / 2 * pi2, v * h / 2 * pin, s * d / 2 * (k + wr)); U.push(i / n * w * 2.2, j / n * h * 2.2); } const q = (n + 1) * (n + 1); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b, q + a, q + b, q + a + 1, q + a + 1, q + b, q + b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
/* raised jacquard: rows of long lozenges built from little loops, on worn velvet */
const kilim = (base, hi, lo) => { const t = canvasTex(1536, 1536, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); seed = 17;
  /* washed cloth: soft upright bands and cloudy patches */
  for (let x = 0; x < w; x += 4) { const a = .16 * Math.sin(x / w * PI * 4 + .6) + .10 * Math.sin(x / w * PI * 10) + .05 * Math.sin(x / w * PI * 26); g.fillStyle = a > 0 ? hi : lo; g.globalAlpha = Math.abs(a) * 1.5; g.fillRect(x, 0, 4, w); }
  for (let i = 0; i < 60; i++) { const x = rnd() * w, y = rnd() * w, r = 60 + rnd() * 170, q = g.createRadialGradient(x, y, 0, x, y, r); g.globalAlpha = .13 + rnd() * .1; q.addColorStop(0, rnd() > .5 ? hi : lo); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) if (x + dx + r > 0 && x + dx - r < w && y + dy + r > 0 && y + dy - r < w) { g.save(); g.translate(dx, dy); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); } }
  /* ground weave */
  for (let i = 0; i < 42000; i++) { g.globalAlpha = .08 + rnd() * .2; g.fillStyle = rnd() > .5 ? hi : lo; rnd() > .5 ? g.fillRect(rnd() * w, rnd() * w, 2, 5 + rnd() * 7) : g.fillRect(rnd() * w, rnd() * w, 5 + rnd() * 7, 2); }
  /* raised stitches, each with its own shadow and lit top */
  const st = (x, y, r, L, k) => { L *= 1.3; for (const X of x < 20 ? [x, x + w] : x > w - 20 ? [x, x - w] : [x]) { g.save(); g.translate(X, (y + w) % w); g.rotate(r); g.lineCap = 'round'; g.globalAlpha = .9 * k; g.strokeStyle = lo; g.lineWidth = 11; g.beginPath(); g.moveTo(-L / 2 + 1, 5); g.lineTo(L / 2 + 1, 5); g.stroke(); g.globalAlpha = k; g.strokeStyle = base; g.lineWidth = 9; g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(L / 2, 0); g.stroke(); g.globalAlpha = .92 * k; g.strokeStyle = hi; g.lineWidth = 5.4; g.beginPath(); g.moveTo(-L / 2, -1.6); g.lineTo(L / 2 - 1, -1.4); g.stroke(); g.restore(); } };
  const NX = 4, NY = 5, LW = w / NX, RH = w / NY;
  for (let j = 0; j < NY; j++) { const y0 = (j + .5) * RH, off = j % 2 ? LW / 2 : 0;
    /* six-sided medallions: rings of slanted stitches around a small cross */
    for (let i = 0; i < NX; i++) { const cx = i * LW + off + LW / 2, hw = LW * .47, hh = RH * .36; for (let ring = 0; ring < 4; ring++) { const s = 1 - ring * .25, n = Math.round(10 * s) + 1; for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (let k = 0; k < n; k++) { if (rnd() < .06) continue; const u = (k + .5) / n; st((cx + sx * (1 - u * .72) * hw * s + rnd() * 3 + w) % w, y0 + sy * u * hh * s + rnd() * 2, sx * sy * -.62 + rnd() * .16 - .08, 15, .72 + rnd() * .28); } for (const sy of [-1, 1]) for (let k = -1; k <= 1; k++) if (ring < 3) st((cx + k * 17 * s + w) % w, y0 + sy * hh * s, 0, 12, .8); } for (const a of [0, PI / 2]) st(cx % w, y0, a, 16, 1);
      /* little diamonds where the medallions meet */
      const dx = (cx + LW / 2) % w; for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) for (const m of [1, 2]) st((dx + a * 13 * m + w) % w, y0 + (j % 2 ? 0 : 0) + b * 11 * m + RH * .30 * (i % 2 ? 1 : -1), a ? PI / 2 : 0, 10, .8); }
    /* between the rows: a broken line of knots and a zigzag */
    const yb = j * RH; for (let x = 8; x < w; x += 21) { if (rnd() > .12) st(x, yb - 9 + rnd() * 2, .5 * (Math.round(x / 21) % 2 ? 1 : -1), 13, .7 + rnd() * .3); if (rnd() > .45) st(x + 9, yb + 11 + rnd() * 3, 0, 9, .5 + rnd() * .3); } }
  g.globalAlpha = 1; }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/* a feather pillow with a velvet edge. n picks its own slump, sides, dents and creases; the back is pressed flatter where it leans */
const pillow = (w, h, d, tex, edge, x, y, z, parent, r, n) => { const g = group(x, y, z, 0, parent); g.rotation.set(...r); seed = 90 + n * 37; const R = () => rnd() * 2 - 1, side = [0, 1, 2, 3].map(() => .035 + rnd() * .055), ear = [0, 1, 2, 3].map(() => R() * .035), lump = Array.from({ length: 7 }, () => [R() * .6, R() * .6, .22 + rnd() * .3, R() * .085]), fold = Array.from({ length: 9 }, (_, i) => { const c = i % 4, a = Math.atan2(c < 2 ? 1 : -1, c % 3 ? 1 : -1) + PI + R() * .5; return [c % 3 ? .94 : -.94, c < 2 ? .94 : -.94, Math.cos(a), Math.sin(a), .5 + rnd() * .4, .05 + rnd() * .05]; }), chop = n % 2 ? [.16, .16, 3.2] : [-.24, .055, 2.2], fat = R() * .12, p1 = rnd() * 6, p2 = rnd() * 6;
  const O = (u, v) => { const X = u * (1 - (u > 0 ? side[0] : side[1]) * (1 - v * v) * Math.abs(u) ** 1.5 + ear[(u > 0 ? 1 : 0) + (v > 0 ? 2 : 0)] * u * u * v * v), Y = v * (1 - (v > 0 ? side[2] : side[3]) * (1 - u * u) * Math.abs(v) ** 1.5) - chop[1] * Math.exp(-(((u - chop[0]) * chop[2]) ** 2)) * Math.max(0, v) ** 2.2; return V3(X * w / 2 + Math.sin(v * 5 + p1) * .006 * u * u, Y * h / 2 + Math.sin(u * 6 + p2) * .006 * v * v, 0); };
  const Z = (u, v) => { let k = Math.pow(Math.max(0, (1 - Math.abs(u) ** 2.5) * (1 - Math.abs(v) ** 2.5)), .56) * (1 + fat * u - .10 * v); const e = Math.min(1, k * 2.2); for (const [a, b, s, q] of lump) k += q * e * Math.exp(-((u - a) ** 2 + (v - b) ** 2) / (s * s)); k *= 1 - 2.1 * chop[1] * Math.exp(-(((u - chop[0]) * chop[2]) ** 2)) * Math.max(0, v); for (const [cx, cy, dx, dy, L, q] of fold) { const s = (u - cx) * dx + (v - cy) * dy, o = (u - cx) * dy - (v - cy) * dx; if (s > 0 && s < L) k -= q * Math.sin(s / L * PI) * Math.exp(-((o / .055) ** 2)) * e; } return k * d; };
  const N = 56, P = [], U = [], I = [], Q = (N + 1) ** 2; for (const s of [1, -1]) for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = Math.sin((i / N * 2 - 1) * PI / 2), v = Math.sin((j / N * 2 - 1) * PI / 2), p = O(u, v); P.push(p.x, p.y, s > 0 ? Z(u, v) * .64 : -Z(-u, v) * .36); U.push((u + 1) / 2 * w * 2.2, (v + 1) / 2 * h * 2.2); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b, Q + a, Q + b, Q + a + 1, Q + a + 1, Q + b, Q + b + 1); } const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); cg.setIndex(I); cg.computeVertexNormals(); mesh(cg, S('#ffffff', 1, { map: tex, bump: tex, bs: 5 }), 0, 0, 0, g);
  const E = []; for (let i = 0; i < 104; i++) { const q = i / 26, k = (q % 1) * 2 - 1, p = q < 1 ? O(k, 1) : q < 2 ? O(1, -k) : q < 3 ? O(-k, -1) : O(-1, k); p.multiplyScalar(1.012); p.z = Math.sin(i * .9 + p1) * .004 + Math.sin(i * .37 + p2) * .005; E.push(p); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(E, true), 260, .0075, 6, true), S(edge, 1), 0, 0, 0, g); mesh(rbox(.052, .014, .004, .002), S('#6b4a34', .8), w / 2 - .005, -h / 2 + .002, .008, g, { r: [0, .3, -.5] }); return g; };
const weave = (base, a, b, kind) => { const t = canvasTex(256, 256, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); seed = 31; if (kind === 'ribs') for (let y = 0; y < w; y += 5) { for (let x = 0; x < w; x += 3) { g.fillStyle = rnd() > .5 ? a : b; g.globalAlpha = .25 + rnd() * .5; g.fillRect(x, y + rnd() * 2, 3 + rnd() * 5, 3.2); } } else for (let y = 0; y < w; y += 4) for (let x = 0; x < w; x += 4) { g.fillStyle = (x / 4 + y / 4) % 2 ? a : b; g.globalAlpha = .2 + rnd() * .5; g.fillRect(x, y, 4, 4); } g.globalAlpha = 1; }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const scene = new THREE.Scene();
const ROOM = { x: 4.6, z: 3.6, h: 3.3 };
const HOT_DOOR = {}, MAPPIC = {}, HOT = {};           // hotspots by id
const TICK = [];          // per-frame animation callbacks
const colliders = [];     // [x0,z0,x1,z1]
const block = (x, z, w, d) => colliders.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);

/* ---------- shell ---------- */
const WIN = { z: .35, w: 4.3, y0: .5, y1: 2.95 }, SKY = { x: .1, z: -.35, w: 5.6, d: 3.9 }, CLOUDS = [];
{
  const { x: X, z: Z, h: H } = ROOM, two = { cast: true };
  const oneSide = s => ({ ...s, shadowSide: THREE.DoubleSide });
  const W = oneSide(SP.wall), W2 = oneSide(SP.wall2);
  const plane = (w, h, spec, x, y, z, r) => { const g = new THREE.PlaneGeometry(w, h); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * h); return mesh(g, spec, x, y, z, null, { r, ...two }); };
  plane(X * 2, Z * 2, SP.floor, 0, 0, 0, [-PI / 2, 0, 0]);
  mesh(rbox(X * 2 + .3, .3, Z * 2 + .3, .03), SP.slab, 0, -.16, 0, null, { cast: false });
  plane(X * 2, H, W, 0, H / 2, -Z, [0, 0, 0]);
  plane(X * 2, H, W2, 0, H / 2, Z, [0, PI, 0]);
  plane(Z * 2, H, W2, X, H / 2, 0, [0, -PI / 2, 0]);
  { const { x, z, w, d } = SKY, c = oneSide(SP.trim), x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2; plane(X + x0, Z * 2, c, (x0 - X) / 2, H, 0, [PI / 2, 0, 0]); plane(X - x1, Z * 2, c, (x1 + X) / 2, H, 0, [PI / 2, 0, 0]); plane(w, Z + z0, c, x, H, (z0 - Z) / 2, [PI / 2, 0, 0]); plane(w, Z - z1, c, x, H, (z1 + Z) / 2, [PI / 2, 0, 0]);
    for (const q of [z0, z1]) mesh(rbox(w + .16, .34, .08, .02), SP.trim, x, H + .12, q); for (const q of [x0, x1]) mesh(rbox(.08, .34, d, .02), SP.trim, q, H + .12, z); for (const q of [-1.5, -.5, .5, 1.5]) mesh(rbox(.05, .07, d, .01), SP.trim, x + q * w / 5, H + .1, z); for (const q of [-1, 1]) mesh(rbox(w, .07, .05, .01), SP.trim, x, H + .1, z + q * d / 6); }
  /* crown and wall panels */
  for (const z of [-Z + .05, Z - .05]) mesh(rbox(X * 2, .14, .1, .04), SP.trim, 0, H - .07, z); for (const x of [-X + .05, X - .05]) mesh(rbox(.1, .14, Z * 2, .04), SP.trim, x, H - .07, 0);
  for (const q of [-1, 1]) mesh(rbox(X - .87, .16, .05, .012), SP.trim, q * (X + .87) / 2, .08, Z - .02); mesh(rbox(.05, .16, Z * 2, .012), SP.trim, X - .02, .08, 0);
  const frame = (x, y, w, h, z, ry) => { const g = group(x, y, z, ry); for (const q of [-1, 1]) { mesh(rbox(w, .035, .02, .008), SP.trim, 0, q * h / 2, .01, g, { cast: false }); mesh(rbox(.035, h, .02, .008), SP.trim, q * w / 2, 0, .01, g, { cast: false }); } };
  for (const x of [-3.55, -1.95, -.35, 1.25, 2.9]) frame(x, .52, 1.35, .6, -Z, 0); for (const x of [-3.4, -1.7, 1.7, 3.4]) { frame(x, .52, 1.4, .6, Z, PI); frame(x, 1.95, 1.4, 1.9, Z, PI); }
  for (const x of [1.35, 2.95]) frame(x, 1.95, 1.4, 1.9, -Z, 0);
  CLOUDS.curt = [];
  // window wall, built around the hole
  const zA = WIN.z - WIN.w / 2, zB = WIN.z + WIN.w / 2;
  plane(Z * 2, WIN.y0, W2, -X, WIN.y0 / 2, 0, [0, PI / 2, 0]);
  plane(Z * 2, H - WIN.y1, W2, -X, (H + WIN.y1) / 2, 0, [0, PI / 2, 0]);
  plane(zA + Z, WIN.y1 - WIN.y0, W2, -X, (WIN.y0 + WIN.y1) / 2, (-Z + zA) / 2, [0, PI / 2, 0]);
  plane(Z - zB, WIN.y1 - WIN.y0, W2, -X, (WIN.y0 + WIN.y1) / 2, (Z + zB) / 2, [0, PI / 2, 0]);
  // visible cut edge of the two far walls
  mesh(rbox(X * 2 + .3, .1, .15, .02), SP.trim, 0, H + .02, -Z - .07); mesh(rbox(.15, .1, Z * 2 + .3, .02), SP.trim, -X - .07, H + .02, 0);
  mesh(rbox(.14, H, .14, .02), SP.trim, X + .07, H / 2, -Z - .07); mesh(rbox(.14, H, .14, .02), SP.trim, -X - .07, H / 2, Z + .07);
  mesh(rbox(X * 2, .16, .05, .012), SP.trim, 0, .08, -Z + .02); mesh(rbox(.05, .16, Z * 2, .012), SP.trim, -X + .02, .08, 0);
  // frame, mullions, sill
  const ym = (WIN.y0 + WIN.y1) / 2, wh = WIN.y1 - WIN.y0;
  for (const z of [zA, zB]) mesh(rbox(.18, wh + .16, .1, .02), SP.dark, -X, ym, z);
  for (const z of [WIN.z - WIN.w / 6, WIN.z + WIN.w / 6]) mesh(rbox(.07, wh, .05, .01), SP.dark, -X, ym, z);
  mesh(rbox(.18, .1, WIN.w + .1, .02), SP.dark, -X, WIN.y1, WIN.z); mesh(rbox(.07, .05, WIN.w, .01), SP.dark, -X, ym + .3, WIN.z);
  mesh(rbox(.62, .07, WIN.w + .3, .02), SP.dark, -X + .2, WIN.y0 - .02, WIN.z);
  block(-X + .26, WIN.z, .54, WIN.w + .3);
  // door, seen from inside in first person
  const d = group(0, 0, Z - .03, PI), leaf = new THREE.Group(), leaf2 = new THREE.Group(), fix = new THREE.Group(), hall = new THREE.Group(); d.add(leaf, leaf2, fix); scene.add(hall);
  /* two leaves on hinges, the fixed arch above them, and the landing, which is only there while you arrive. hall.js draws them all */
  Object.assign(HOT_DOOR, { g: d, leaf, leaf2, fix, hall, Z, swing(a) { leaf.rotation.y = -a; leaf2.rotation.y = a; } }); Hall.build(Hall.cfg('home'));
}

/* outside the window: painted by source/paint_view.py. Sky at the back, clouds drifting across it, the city in front of them */
const rain = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w, WIN.y1 - WIN.y0), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 u;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  void main(){float a=0.;for(float i=0.;i<3.;i++){vec2 p=u*vec2(26.+i*14.,3.+i);float c=floor(p.x);float s=.25+h(vec2(c,i))*.6;p.y+=t*s+h(vec2(c,i+3.))*9.;vec2 f=fract(p)-.5;float r=h(vec2(c,floor(p.y)+i));
  float drop=smoothstep(.22,.05,length(f*vec2(1.,3.2)))*step(.45,r);float trail=smoothstep(.16,.0,abs(f.x))*smoothstep(-.05,.5,f.y)*step(.45,r)*.35;a+=drop*.8+trail*.6;}
  gl_FragColor=vec4(vec3(.75,.82,1.),a*.5);}` }));
rain.position.set(-ROOM.x + .03, (WIN.y0 + WIN.y1) / 2, WIN.z); rain.rotation.y = PI / 2; scene.add(rain);
/* light shafts and dust */
const SUN_DIR = V3(-1, .62, .16).normalize();
const shaftMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { a: { value: .2 }, c: { value: new THREE.Color() }, t: { value: 0 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 u;uniform float a,t;uniform vec3 c;void main(){float e=smoothstep(0.,.25,u.x)*smoothstep(1.,.75,u.x);float s=.75+.05*sin(u.x*5.+t*.3);/* seen from the room, not laid over the view when you stand at the glass */gl_FragColor=vec4(c*e*s*smoothstep(0.,.10,u.y)*pow(1.-u.y,1.4)*a*smoothstep(-3.4,-1.,cameraPosition.x),1.);}'
});
for (let k = 0; k < 9; k++) {
  const g = new THREE.BufferGeometry(), wz = WIN.w / 3 * .9, z0 = WIN.z + (Math.floor(k / 3) - 1) * WIN.w / 3 - wz / 2, y = WIN.y0 + .3 + (k % 3) * .62, L = 5, d = SUN_DIR.clone().multiplyScalar(-L), x = -ROOM.x + .05;
  g.setAttribute('position', new THREE.Float32BufferAttribute([x, y, z0, x, y, z0 + wz, x + d.x, y + d.y, z0 + d.z, x + d.x, y + d.y, z0 + wz + d.z], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex([0, 1, 2, 1, 3, 2]); scene.add(new THREE.Mesh(g, shaftMat));
}
const dust = (() => {
  const n = 240, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = -4.4 + Math.random() * 6; p[i * 3 + 1] = .2 + Math.random() * 2.6; p[i * 3 + 2] = -2 + Math.random() * 4.5; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: .022, map: canvasTex(32, 32, g => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }), transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(m); return m;
})();
TICK.push((t, dt) => { rain.material.uniforms.t.value = t; shaftMat.uniforms.t.value = t; const p = dust.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + Math.sin(t * .3 + i) * .0006 + dt * .012; if (y > 2.9) y = .1; p.setY(i, y); } p.needsUpdate = true; });

/* ---------- lights ---------- */
const sun = new THREE.DirectionalLight(); sun.position.copy(SUN_DIR).multiplyScalar(9).add(V3(-1, .6, .4)); sun.target.position.set(-1, .6, .4); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 4.5, bottom: -4.5, near: 1, far: 18 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 4;
const hemi = new THREE.HemisphereLight(); scene.add(hemi);
const deskLamp = new THREE.PointLight('#fff', 1, 6, 1.6); deskLamp.position.set(-3.25, 1.60, -2.85); scene.add(deskLamp);
const floorLamp = new THREE.PointLight('#fff', 1, 8, 1.5); floorLamp.position.set(4.1, 1.75, 3.1); scene.add(floorLamp); floorLamp.castShadow = true; floorLamp.shadow.mapSize.set(512, 512); floorLamp.shadow.bias = -.004; floorLamp.shadow.radius = 5;
/* the lamp stands close to the door wall and shines along it: without this the wall shadows itself in fine vertical stripes */ floorLamp.shadow.mapSize.set(1024, 1024); floorLamp.shadow.bias = -.004; floorLamp.shadow.normalBias = .09;
const pianoLamp = new THREE.PointLight('#fff', 1, 4, 1.6); pianoLamp.position.set(4.2, 1.8, -3.1); scene.add(pianoLamp);
let envRT = null;
function applyStyle(key, renderer) {
  const st = STYLE = STYLES[key]; for (const m of styled) m.material = material(m.userData.spec, st);
  scene.background = new THREE.Color(st.bg);
  sun.color.set(st.sun[0]); sun.intensity = st.sun[1]; hemi.color.set(st.hemi[0]); hemi.groundColor.set(st.hemi[1]); hemi.intensity = st.hemi[2];
  [deskLamp, floorLamp, pianoLamp].forEach((l, i) => { l.color.set(st.lamp[0]); l.intensity = st.lamp[1] * [.35, .75, .3][i]; });
  rain.visible = !!st.night; dust.visible = !st.night; dust.material.color.set(st.sun[0]); shaftMat.uniforms.a.value = st.shaft; shaftMat.uniforms.c.value.set(st.sun[0]);
  if (envRT) return dirty();
  if (st.env) {
    const e = new THREE.Scene(), add = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new THREE.Color(st.c.wall).multiplyScalar(.45 * st.env * 1.6); add(st.sun[0], 9 * st.env, 5, 3, -5, 1.5, 0); add(st.lamp[0], 5 * st.env, 1.2, 1.2, 4, 2, 3); add(st.c.trim, 1.2 * st.env, 8, 8, 0, 5, 0); add(st.c.floor, .5 * st.env, 10, 10, 0, -4, 0);
    const p = new THREE.PMREMGenerator(renderer); envRT = p.fromScene(e, .03); scene.environment = envRT.texture; p.dispose();
  }
  dirty();
}
