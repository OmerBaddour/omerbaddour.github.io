'use strict';
/* The host: Omer's own scan, head and shoulders, in the painted look. Drawn off screen, then given the room's cream sticker border. */
const Host = (() => {
  const W = 1120, H = 1080, PI = Math.PI, T = THREE, V = [{ name: '', note: '' }], mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const tex = new T.TextureLoader().load('img/omer-paint.jpg', () => { ready = true; }); let ready = false, R = null, S, C, G, B, E; tex.anisotropy = 8;
  function setup() {
    const dec = (s, A) => new A(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), g = new T.BufferGeometry(), set = (n, a, k, d) => g.setAttribute(n, new T.BufferAttribute(Float32Array.from(a, x => x / d), k));
    set('position', dec(BUST.p, Int16Array), 3, 30000); set('normal', dec(BUST.n, Int8Array), 3, 127); set('uv', dec(BUST.u, Uint16Array), 2, 65535); g.setIndex(new T.BufferAttribute(dec(BUST.i, Uint32Array), 1));
    R = new T.WebGLRenderer({ canvas: mkc(W, H), alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = T.LinearSRGBColorSpace;
    S = new T.Scene(); G = new T.Group(); S.add(G); C = new T.PerspectiveCamera(24, W / H, .1, 20); C.position.set(0, .085, 2.02); C.lookAt(0, .076, 0);
    G.add(new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { b: { value: tex } }, vertexShader: 'varying vec2 u;varying vec3 n,w,p;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);p=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `varying vec2 u;varying vec3 n,w,p;uniform sampler2D b;
vec3 fix(vec3 c){float l=dot(c,vec3(.3,.59,.11));float h=smoothstep(.12,.2,p.y)*smoothstep(-.03,.05,c.b-c.r+.05);return mix(c,vec3(.13,.10,.09)*(.6+l),h);}
void main(){vec3 N=normalize(n),E=normalize(cameraPosition-w),L=normalize(vec3(-.55,.65,.75));float k=dot(N,L)*.5+.5,rim=pow(1.-max(dot(N,E),0.),3.);vec3 s=pow(fix(texture2D(b,u).rgb),vec3(.76))*1.2;float q=smoothstep(.36,.46,k)*.5+smoothstep(.66,.76,k)*.5;vec3 c=s*mix(vec3(.60,.52,.74),vec3(1.14,1.06,.94),q)+rim*.12;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.18);gl_FragColor=vec4(c,1.);}` })));
    B = mkc(W, H); E = mkc(W, H);
  }
  function draw(cv, t, talk, turn) {
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } if (!ready) return; if (!R) setup(); const g = cv.getContext('2d'), a = R.domElement, b = B.getContext('2d'), s = E.getContext('2d');
    /* a slow look from side to side; a small nod while a line is being said */
    G.rotation.set(.03 + Math.sin(t * .55) * .012 + (talk ? Math.sin(t * 5.2) * .010 : 0), turn + Math.sin(t * .42) * .22, 0); R.render(S, C);
    b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, W, H); b.drawImage(a, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#fffaf0'; b.fillRect(0, 0, W, H); s.clearRect(0, 0, W, H); for (let i = 0; i < 18; i++) { const q = i / 18 * PI * 2; s.drawImage(B, Math.cos(q) * 12, Math.sin(q) * 12); }
    g.clearRect(0, 0, W, H); g.save(); g.filter = 'brightness(0)'; g.globalAlpha = .82; g.drawImage(E, 10, 12); g.restore(); g.drawImage(E, 0, 0); g.drawImage(a, 0, 0);
  }
  return { V, make(cv, turn = -.2) { return { draw(t, topic, talk) { draw(cv, t, talk, turn); } }; } };
})();
