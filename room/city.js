'use strict';
/* The city outside: real buildings at real distances, so they shift the way a street does when you walk up to the glass.
   Windows, ledges and brick are drawn per pixel from the building's own measurements, so they stay sharp at any distance. The sky stays painted. */
const City = (() => {
  const T = THREE, VS = `attribute vec3 col;attribute vec4 bd;attribute vec3 loc;varying vec3 vc,vl,vn,vw;varying vec4 vb;void main(){vc=col;vb=bd;vl=loc;vn=normal;vec4 w=modelMatrix*vec4(position,1.);vw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    FS = `varying vec3 vc,vl,vn,vw;varying vec4 vb;uniform float time;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float bx(vec2 p,vec2 b,vec2 w){vec2 d=smoothstep(b+w,b-w,abs(p));return d.x*d.y;}
    void main(){
      vec3 n=normalize(vn),c=vc;float seed=vb.x,H=vb.y,kind=vb.z,dist=length(vw-cameraPosition);
      /* the light: morning sun from the left front, blue in the shade */
      float sun=max(dot(n,normalize(vec3(.62,.52,.58))),0.);vec3 lit=mix(vec3(.50,.52,.74),vec3(1.10,1.02,.90),smoothstep(.0,.55,sun));
      if(abs(n.y)<.5&&kind<2.5){
        float u=abs(n.x)>.5?vl.z:vl.x,W=abs(n.x)>.5?vb.w:vb.w*.8,y=vl.y,top=H-y;float fl=kind>1.5?3.6:3.25,bay=kind>1.5?1.75:2.45;float nb=max(2.,floor(W/bay)),bw=W/nb;vec2 g=vec2(u/bw+nb*.5,top/fl-.32),id=floor(g),q=(fract(g)-.5)*vec2(bw,fl);vec2 px=vec2(fwidth(u),fwidth(y))*.75+.004;
        float far=smoothstep(.20,.75,max(px.x,px.y));
        c*=.95+.09*ns(vec2(u,y)*.5+seed)+.05*ns(vec2(u*.4,y*3.)+seed);
        if(kind<1.5){float br=(1.-far)*smoothstep(.09,.03,px.y);float row=y/.24;float jt=max(smoothstep(.40,.5,abs(fract(row)-.5)),smoothstep(.46,.5,abs(fract(u/.72+.5*mod(floor(row),2.))-.5)));c*=1.-.13*jt*br;c*=1.+.10*(h(vec2(floor(u/.72+.5*mod(floor(row),2.)),floor(row)))-.5)*br;}
        c*=lit;
        float in1=step(.35,top/fl)*step(0.,id.x)*step(id.x,nb-1.);
        vec2 wb=kind>1.5?vec2(bw*.40,fl*.36):vec2(min(.62,bw*.29),.92);
        float r=h(id+seed*17.),w=bx(q,wb,px)*in1,fr=bx(q,wb+vec2(.11,.12),px)*in1;
        float sill=bx(q+vec2(0.,wb.y+.17),vec2(wb.x+.22,.09),px)*in1,lin=bx(q-vec2(0.,wb.y+.22),vec2(wb.x+.16,.12),px)*in1,sh=bx(q+vec2(0.,wb.y+.34),vec2(wb.x+.2,.10),px)*in1;
        if(kind<1.5){c=mix(c,c*.72,sh*(1.-far));c=mix(c,vc*lit*1.16+.03,max(sill,lin));c=mix(c,vec3(.93,.90,.84)*lit,fr);}else c=mix(c,vc*lit*.86,fr);
        /* glass: sky above, neighbours below, a blind here and there, and the odd lamp */
        float gy=(q.y/wb.y)*.5+.5;vec3 gl=mix(vec3(.20,.27,.40),vec3(.52,.68,.86),smoothstep(.1,1.,gy*.55+.45*ns(vec2(u*.35+seed,y*.12))));gl=mix(gl,vec3(.80,.88,.95),.5*smoothstep(.05,.0,abs(fract(q.x*.42+q.y*.30+r*3.)-.5)-.10)*step(.4,r));
        gl=mix(gl,vec3(.90,.86,.76)*mix(.75,1.,sun),step(.66,r)*smoothstep(-px.y,px.y,q.y-wb.y*(1.-2.*fract(r*7.3)*.8)));gl=mix(gl,vec3(1.,.82,.48),step(.90,r)*.85);gl*=mix(.80,1.05,smoothstep(0.,.5,sun));gl*=1.-.35*smoothstep(wb.y*.55,wb.y,q.y)*(1.-far);
        float mu=kind>1.5?0.:max(smoothstep(.055+px.y,.055-px.y,abs(q.y)),smoothstep(.03+px.x,.03-px.x,abs(q.x))*step(0.,q.y)*step(.5,fract(seed*3.7)));gl=mix(gl,vec3(.90,.87,.80)*lit,mu*(1.-far*.7));
        c=mix(c,gl,w);
        /* roofline: a deep ledge with a shadow under it */
        float cor=smoothstep(.62+px.y,.62-px.y,top);c=mix(c,c*.66,smoothstep(1.15,.62,top)*(1.-cor)*.8*step(kind,1.5));c=mix(c,vc*lit*1.12+.02,cor);c*=1.-.35*smoothstep(px.y,-px.y,abs(top-.62)-.04);c*=1.-.28*smoothstep(px.y,-px.y,abs(top-.18)-.02);
        c*=mix(.62,1.,smoothstep(-2.,16.,y));
      }else if(kind>2.5&&kind<3.5){/* leaves */float k=ns(vw.xz*2.2+vw.y*1.7)+.5*ns(vw.zy*5.);c*=mix(vec3(.42,.52,.62),vec3(1.16,1.12,.80),smoothstep(.35,1.05,k*.6+sun*.6));}
      else if(kind>5.5){/* the park floor: mown lawn, worn paths and a pond */
        vec2 p=vw.xz-vec2(-4.6,.35);float g=ns(p*.16)*.6+ns(p*.9)*.25+ns(p*4.)*.15;c=mix(vec3(.36,.55,.24),vec3(.62,.76,.36),g);c*=.95+.07*step(.5,fract((p.x*.6+p.y*.8)*.16));
        float d1=abs(p.y-(sin(p.x*.055)*15.+4.)),d2=abs(p.x+46.+sin(p.y*.05)*9.),d3=abs(p.y+30.+sin(p.x*.04+2.)*12.);float pa=min(min(d1,d2),d3),w=1.7+.3*ns(p*.6),e=fwidth(pa)+.05;c=mix(c,c*.80,smoothstep(w+.8,w,pa));c=mix(c,vec3(.90,.83,.70)*(.92+.12*ns(p*1.7)),smoothstep(w+e,w-e,pa));
        vec2 q=(p-vec2(-78.,-14.))/vec2(17.,25.);float a0=atan(q.y,q.x),l=length(q)*(1.+.10*sin(a0*3.+1.)+.06*sin(a0*5.)),f=fwidth(l)+.004;c=mix(c,vec3(.72,.68,.52),smoothstep(1.07+f,1.07-f,l));vec3 wt=mix(vec3(.36,.56,.74),vec3(.74,.86,.95),smoothstep(-.9,.9,q.x*-.8+.5*ns(vec2(p.x*.25,p.y*1.6+time*.35))));wt+=.16*step(.80,ns(vec2(p.x*.7,p.y*3.+time*.6)));c=mix(c,wt,smoothstep(1.+f,1.-f,l));c*=vec3(1.04,1.0,.90);
      }
      else if(kind>3.5&&kind<4.5){/* wooden tanks */c*=lit*(.86+.18*step(.12,fract(atan(vl.z,vl.x)*3.2)));c*=1.-.35*smoothstep(.05,.02,abs(fract(vl.y*1.1)-.5));}
      else c*=lit*(.92+.10*ns(vw.xz*1.3));
      /* the air between here and there */
      float a=1.-exp(-max(0.,dist-14.)/150.);c=mix(c,vec3(.70,.79,.93),a*.86);
      gl_FragColor=vec4(pow(max(c,0.),vec3(2.2)),1.);
      #include <colorspace_fragment>
    }`;
  function build(parent, { x = -4.6, z = .35, ground = -27 } = {}) {
    let n = 77; const rn = () => (n = (n * 16807) % 2147483647) / 2147483647, P = [], N = [], C = [], B = [], L = [], I = [], col = new T.Color();
    const add = (geo, m, c, kind, seed, H, W, base) => { const g = geo.index ? geo : geo, p = g.attributes.position, no = g.attributes.normal, o = P.length / 3, v = new T.Vector3(), q = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(m); col.set(c).convertLinearToSRGB(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); q.copy(v).applyMatrix4(m); P.push(q.x, q.y, q.z); v.fromBufferAttribute(no, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(col.r, col.g, col.b); B.push(seed, H, kind, W); L.push(q.x - base[0], q.y - base[1], q.z - base[2]); } if (g.index) for (const k of g.index.array) I.push(o + k); else for (let i = 0; i < p.count; i++) I.push(o + i); };
    const M = (x, y, z, sx = 1, sy = 1, sz = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion(), new T.Vector3(sx, sy, sz)), cube = new T.BoxGeometry(1, 1, 1), cy = new T.CylinderGeometry(1, 1, 1, 18), cone = new T.ConeGeometry(1, 1, 18), leaf = new T.IcosahedronGeometry(1, 2);
    /* a block: front toward the window is +x */
    const tower = (bx, bz, w, d, H, c, kind) => { const s = rn(); add(cube, M(bx, ground + H / 2, bz, d, H, w), c, kind, s, H, w, [bx, ground, bz]); return ground + H; };
    const tank = (bx, y, bz, k = 1) => { for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) add(cube, M(bx + a * .8 * k, y + .9 * k, bz + b * .8 * k, .16, 1.8 * k, .16), '#4a3a33', 5, 0, 1, 1, [0, 0, 0]); add(cy, M(bx, y + 3.1 * k, bz, 1.25 * k, 2.7 * k, 1.25 * k), '#a8683e', 4, 0, 1, 1, [bx, y, bz]); add(cone, M(bx, y + 5.0 * k, bz, 1.42 * k, 1.15 * k, 1.42 * k), '#6b4a3a', 5, 0, 1, 1, [0, 0, 0]); };
    /* foliage: every crown is a few hundred small sprays of leaves, lit from the crown's own roundness */
    const LP = [], LN = [], LC = [], LS = [], spray = (x, y, z, nx, ny, nz, c, s) => { LP.push(x, y, z); LN.push(nx, ny, nz); col.set(c).convertLinearToSRGB(); const k = .88 + rn() * .24; LC.push(col.r * k, col.g * k, col.b * k); LS.push(s, rn() * 6.283); };
    const crown = (cx, y, cz, rx, ry, k, C, sz) => { for (let q = 0; q < k; q++) { const u = rn() * 1.75 - .75, a = rn() * 6.283, h = Math.sqrt(Math.max(0, 1 - u * u)), r = .74 + .30 * rn(), nx = Math.cos(a) * h, nz = Math.sin(a) * h; spray(cx + nx * rx * r, y + u * ry * r, cz + nz * rx * r, nx, u, nz, C[rn() * C.length | 0], sz * (.75 + rn() * .5)); } };
    const G1 = ['#6fa044', '#5b9140', '#82b04e', '#4f8440'], G2 = ['#94b84f', '#a9c65c', '#7fa945'], G3 = ['#3f7446', '#4c8350', '#5c9458'], G4 = ['#efb0c2', '#f7cbd3', '#e79ab4'], G5 = ['#c9a23f', '#dcb653', '#b98a35'];
    const bush = (bx, y, bz, s) => { const C = [G1, G2, G3][rn() * 3 | 0]; for (let i = 0; i < 3; i++) crown(bx + (rn() - .5) * s, y + s * .45, bz + (rn() - .5) * s * 1.5, s * (.55 + rn() * .25), s * (.5 + rn() * .3), 34, C, s * .5); };
    /* a planted roof: long boxes of shrubs and grasses along the edge, and a small tree in a tub */
    const garden = (bx, y, bz, w, d) => { for (const e of [-1, 1]) { add(cube, M(bx + d * .36, y + .35, bz + e * w * .23, 1.1, .7, w * .36), '#8a6a4c', 5, 0, 1, 1, [0, 0, 0]); for (let k = 0; k < 6; k++) bush(bx + d * .36, y + .7, bz + e * w * .23 + (k / 5 - .5) * w * .32, .75 + rn() * .45); } add(cy, M(bx + d * .1, y + .5, bz - w * .30, .7, 1, .7), '#b06a48', 5, 0, 1, 1, [0, 0, 0]); tree(bx + d * .1, y + .9, bz - w * .30, .30, 1); };
    const shade = new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
    const tree = (tx, y, tz, k, tub, far) => { const H = (12 + rn() * 5) * k, C = [G1, G1, G2, G3, G1, G2, G4, G5][tub ? 0 : rn() * 7.35 | 0], R = (3.6 + rn() * 1.8) * k, n = far ? 26 : 62; add(cy, M(tx, y + H * .27, tz, .26 * k, H * .54, .26 * k), '#5b4636', 5, 0, 1, 1, [0, 0, 0]); if (!tub) add(shade, M(tx - 1.5 * k, y + .06, tz - 1.8 * k, R * 1.15, 1, R * 1.15), '#4d7436', 5, 0, 1, 1, [0, 0, 0]); crown(tx, y + H * .66, tz, R, H * .27, n, C, (far ? 2.5 : 1.75) * k); for (let i = 0; i < 4; i++) { const a = i * 1.57 + rn(), q = R * .62; crown(tx + Math.cos(a) * q, y + H * (.52 + rn() * .22), tz + Math.sin(a) * q, R * .58, H * .17, n * .42 | 0, C, (far ? 2.2 : 1.5) * k); } };
    const roof = (bx, y, bz, w, d, big) => { add(cube, M(bx, y + .02, bz, d - .7, .1, w - .7), '#8d8794', 5, 0, 1, 1, [0, 0, 0]); add(cube, M(bx - d * .18, y + 1.3, bz + w * .2, 3, 2.6, 3.4), '#b8aba3', 5, 0, 1, 1, [0, 0, 0]); if (big) tank(bx + d * .05, y, bz - w * .22, .95); else garden(bx, y, bz, w, d); for (let i = 0; i < 3; i++) if (rn() > .4) add(cube, M(bx + (rn() - .5) * d * .5, y + .5, bz + (rn() - .5) * w * .6, 1.1, 1, 1.3), '#cfc8c4', 5, 0, 1, 1, [0, 0, 0]); };
    const BR = ['#c9785a', '#e3cba6', '#d8a98f', '#efe2c8', '#b9614a', '#dcb48a', '#cfc0b4', '#e8c79c'];
    let i = 0, zz; const inPond = (px, pz, m) => ((px + 78) / (17 + m)) ** 2 + ((pz + 14) / (25 + m)) ** 2 < 1.12, onPath = (px, pz) => Math.min(Math.abs(pz - (Math.sin(px * .055) * 15 + 4)), Math.abs(px + 46 + Math.sin(pz * .05) * 9), Math.abs(pz + 30 + Math.sin(px * .04 + 2) * 12)) < 2.9;
    /* the street below, then the park, which fills the middle of the view */ add(cube, M(x - 9, ground - .5, z, 13, 1, 320), '#8c8a95', 5, 0, 1, 1, [0, 0, 0]); add(cube, M(x - 17, ground - .3, z, 4, 1, 320), '#c9c1b6', 5, 0, 1, 1, [0, 0, 0]); add(cube, M(x - 84, ground - .5, z, 131, 1, 420), '#7fa54a', 6, 0, 1, 1, [0, 0, 0]); add(cube, M(x - 240, ground - 1, z, 190, 1, 800), '#9a95a0', 5, 0, 1, 1, [0, 0, 0]);
    /* two old buildings frame it, one either side */ for (const [dz, w, H, c] of [[33, 17, 24, '#c9785a'], [50.1, 16, 29, '#efe2c8'], [-45, 16, 23, '#e3cba6'], [-61.1, 16, 28, '#b9614a']]) { const y = tower(x - 27, z + dz, w, 14, H, c, 1); roof(x - 27, y, z + dz, w, 14, H > 26); }
    /* street trees in a row, then the park proper: clumps, clearings, a few in blossom */ for (let k = -7; k < 8; k++) if (Math.abs(k * 9 + 2) < 27) tree(x - 16.8 - rn(), ground, z + k * 9 + 2 + rn() * 2, .72 + rn() * .12);
    for (let k = 0, t = 0; k < 118 && t < 900; t++) { const px = -23 - rn() * 118, pz = (rn() - .5) * (90 + -px * 1.5), cl = Math.sin(px * .085 + 1) * Math.cos(pz * .075) + rn() * .9; if (cl < .15 || inPond(px, pz, 4) || onPath(px, pz) || (px > -38 && (pz > 22 || pz < -34))) continue; tree(x + px, ground, z + pz, .82 + rn() * .5, 0, px < -70); k++; }
    for (let k = 0; k < 16; k++) { const a = k * .393, px = -78 + Math.cos(a) * 19.5, pz = -14 + Math.sin(a) * 27.5; if (k % 5) bush(x + px, ground, z + pz, 1.5 + rn()); }
    /* and the skyline on the far side, with sky between the towers */ zz = z - 300; while (zz < z + 300) { const w = 15 + rn() * 12, tall = rn() > .82, H = tall ? 62 + rn() * 34 : 25 + rn() * 17, X = x - 160 - rn() * 34, k = tall && rn() > .4 ? 2 : 1, c = k > 1 ? ['#8fa6c4', '#a9b7c9', '#7d95b8'][i % 3] : ['#d9c9b4', '#cf9c84', '#e2d6c4', '#cbb6a8'][i % 4], y = tower(X, zz + w / 2, w, w, H, c, k); if (tall) { const y2 = tower(X, zz + w / 2, w * .62, w * .62, H + 13, c, k); if (i % 2) add(cone, M(X, y2 + 8, zz + w / 2, .9, 16, .9), '#b9bccb', 5, 0, 1, 1, [0, 0, 0]); } else if (i % 3 === 0) tank(X, y, zz + w / 2, 1.3); zz += w + (tall ? 8 : 1) + rn() * 13; i++; }
    const g = new T.BufferGeometry(), at = (k, a, s) => g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), s)); at('position', P, 3); at('normal', N, 3); at('col', C, 3); at('bd', B, 4); at('loc', L, 3); g.setIndex(I); const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { time: { value: 0 } }, vertexShader: VS, fragmentShader: FS })); m.frustumCulled = false; parent.add(m);
    /* one spray of leaves, drawn once and used for all of them */
    const lc = document.createElement('canvas'); lc.width = lc.height = 256; { const q = lc.getContext('2d'); q.translate(128, 128); for (let k = 0; k < 96; k++) { const a = rn() * 6.283, d = Math.sqrt(rn()) * 104, v = 150 + (rn() * 105 | 0); q.save(); q.translate(Math.cos(a) * d, Math.sin(a) * d); q.rotate(rn() * 6.283); q.fillStyle = `rgb(${v},${v},${v})`; q.beginPath(); q.moveTo(-19, 0); q.quadraticCurveTo(0, -11, 19, 0); q.quadraticCurveTo(0, 11, -19, 0); q.fill(); q.restore(); } }
    const lt = new T.CanvasTexture(lc); lt.anisotropy = 4; const lg = new T.InstancedBufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); lg.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, a, s] of [['ip', LP, 3], ['inn', LN, 3], ['ic', LC, 3], ['is', LS, 2]]) lg.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(a), s)); lg.instanceCount = LP.length / 3;
    const U = m.material.uniforms, leafM = w => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { map: { value: lt }, time: U.time }, vertexShader: `attribute vec3 ip,inn,ic;attribute vec2 is;varying vec2 vu;varying vec3 vn,vc,vw;uniform float time;void main(){vu=position.xy*.5+.5;vn=inn;vc=ic;float a=is.y+sin(time*1.1+ip.x*.3+ip.z*.4+is.y)*.10,c=cos(a),s=sin(a);vec2 q=mat2(c,s,-s,c)*position.xy*is.x;vec4 v=viewMatrix*vec4(ip,1.);vec3 nv=mat3(viewMatrix)*normalize(inn);v.xyz+=vec3(q,0.)+vec3(0.,0.,-dot(q,nv.xy)*.6);vw=ip;gl_Position=projectionMatrix*v;}`, fragmentShader: `varying vec2 vu;varying vec3 vn,vc,vw;uniform sampler2D map;void main(){vec4 t=texture2D(map,vu);if(t.a<.42)discard;${w ? 'gl_FragColor=vec4(1.);' : `float s=dot(normalize(vn),normalize(vec3(.52,.66,.54)))*.5+.5,d=length(vw-cameraPosition);vec3 c=vc*mix(vec3(.36,.46,.60),vec3(1.24,1.18,.90),smoothstep(.22,.92,s+(t.r-.78)*.55));c=mix(c,vec3(.70,.79,.93),(1.-exp(-max(0.,d-14.)/150.))*.72);gl_FragColor=vec4(pow(max(c,0.),vec3(2.2)),1.);\n#include <colorspace_fragment>\n`}}` });
    const lm = new T.Mesh(lg, leafM(0)); lm.userData.mask = leafM(1); lm.frustumCulled = false; lm.raycast = () => { }; parent.add(lm); m.userData.leaves = lm; m.userData.count = LP.length / 3; return m;
  }
  return { build };
})();
