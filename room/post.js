'use strict';
/* Post-processing: AO, blur chain for bloom and depth of field, then one final pass that carries each art direction. */
const Post = (() => {
  const QUAD = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), QS = new THREE.Scene(), QC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); QS.add(QUAD); QUAD.frustumCulled = false;
  const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const sh = (u, f) => new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(u).map(([k, x]) => [k, { value: x }])), vertexShader: vs, fragmentShader: 'varying vec2 v;\n' + f, depthTest: false, depthWrite: false });
  const aoM = sh({ d: null, ip: new THREE.Matrix4(), p: new THREE.Matrix4(), px: new THREE.Vector2() }, `
    uniform sampler2D d;uniform mat4 ip,p;uniform vec2 px;
    vec3 P(vec2 u){vec4 q=ip*vec4(vec3(u,texture2D(d,u).r)*2.-1.,1.);return q.xyz/q.w;}
    void main(){float z=texture2D(d,v).r;if(z>=.9999){gl_FragColor=vec4(1.);return;}vec3 c=P(v);
      vec3 r=P(v+vec2(px.x,0.)),l=P(v-vec2(px.x,0.)),u=P(v+vec2(0.,px.y)),b=P(v-vec2(0.,px.y));
      vec3 dx=abs(r.z-c.z)<abs(c.z-l.z)?r-c:c-l,dy=abs(u.z-c.z)<abs(c.z-b.z)?u-c:c-b;vec3 n=normalize(cross(dx,dy));
      float a=0.,s=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;float R=.34*p[1][1]/-c.z*.5;
      for(int i=0;i<14;i++){float k=(float(i)+.5)/14.;float t=s+float(i)*2.4;vec2 o=vec2(cos(t),sin(t))*R*k*vec2(px.x/px.y,1.);vec3 w=P(v+o)-c;float L=length(w);a+=max(0.,dot(n,w/max(L,1e-4))-.12)*smoothstep(.45,.0,L);}
      gl_FragColor=vec4(vec3(clamp(1.-a/14.*2.6,0.,1.)),1.);}`);
  const blurM = sh({ t: null, o: new THREE.Vector2() }, `uniform sampler2D t;uniform vec2 o;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+o*1.385).rgb+texture2D(t,v-o*1.385).rgb)*.316;c+=(texture2D(t,v+o*3.23).rgb+texture2D(t,v-o*3.23).rgb)*.0703;gl_FragColor=vec4(min(c,vec3(30.)),1.);}`);
  const boxM = sh({ t: null, px: new THREE.Vector2() }, `uniform sampler2D t;uniform vec2 px;void main(){float a=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++)a+=texture2D(t,v+(vec2(float(x),float(y))+.5)*px).r;gl_FragColor=vec4(vec3(a/16.),1.);}`);
  const gradeM = sh({ t: null, ao: null, b1: null, b2: null, d: null, ip: new THREE.Matrix4(), aoK: 1, bl: .3, ex: 1, dof: 0, foc: 5, rad: 0, toon: 0 }, `
    uniform sampler2D t,ao,b1,b2,d;uniform mat4 ip;uniform float aoK,bl,ex,dof,foc,rad,toon;
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec3 c=texture2D(t,v).rgb;if(rad>.002){vec3 s=vec3(0.);for(int i=0;i<8;i++)s+=texture2D(t,(v-.5)*(1.-rad*float(i)/8.)+.5).rgb;c=s/8.;}
      float z=texture2D(d,v).r;vec4 q=ip*vec4(vec3(v,z)*2.-1.,1.);float dist=-q.z/q.w;
      float a=mix(1.,texture2D(ao,v).r,aoK);c*=mix(vec3(a),vec3(pow(a,.7),a,a),.4);
      vec3 l1=texture2D(b1,v).rgb,l2=texture2D(b2,v).rgb;float co=dof*smoothstep(.35,3.2,abs(dist-foc));c=mix(c,mix(l1,l2,.35),co*.9);
      c+=(max(l1-.75,0.)*.6+max(l2-.55,0.)*.9)*bl;c*=ex;c=mix(aces(c*.95),clamp(c*.9/(1.+max(max(c.r,max(c.g,c.b))*.9-.85,0.)*.55),0.,1.),toon);
      float g=dot(c,vec3(.3,.59,.11));c=mix(c,c*c*(3.-2.*c),.1*(1.-toon));c=mix(vec3(g),c,1.0);
      c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
  const finM = sh({ t: null, n: null, d: null, m: null, ip: new THREE.Matrix4(), px: new THREE.Vector2(), st: 1, time: 0, fr: 0, ol: 0, cell: 2, ctr: new THREE.Vector2(.5, .5), iv: new THREE.Matrix4(), rad: 0, A: new THREE.Color(), B: new THREE.Color(), I: new THREE.Color(), W: new THREE.Color(), asp: 1, dpr: 1, flash: 0, gm: 1 }, `
    uniform sampler2D t,n,d,m;uniform mat4 ip,iv;uniform vec2 px,ctr;uniform float rad,time,fr,ol,cell,asp,dpr,flash;uniform int st,gm;uniform vec3 A,B,I,W;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.545);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float D(vec2 u){vec4 q=ip*vec4(vec3(u,texture2D(d,u).r)*2.-1.,1.);return -q.z/q.w;}
    float edge(vec2 u,vec2 o){vec3 a=texture2D(n,u).rgb;float z=D(u),e=0.,f=0.;for(int i=0;i<4;i++){vec2 k=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);e=max(e,distance(a,texture2D(n,u+k*o).rgb));f+=D(u+k*o)-z;}return max(smoothstep(.25,.6,e),smoothstep(.02,.05,abs(f)/z));}
    float bayer(vec2 p){float r=0.,s=.5;for(int i=0;i<3;i++){vec2 q=mod(floor(p),2.);float b=q.x==q.y?q.x*1.:q.x*2.+q.y*3.;b=(q.x<.5&&q.y<.5)?0.:(q.x>.5&&q.y>.5)?1.:(q.x>.5)?2.:3.;r+=b*.25*s*2.;s*=.25;p=floor(p/2.);}return r*.76+.01;}
    vec3 kuw(vec2 u){vec3 best=vec3(0.);float mv=1e3;for(int k=0;k<4;k++){vec2 s=vec2(k==0||k==2?-1.:1.,k<2?-1.:1.);vec3 a=vec3(0.),q=vec3(0.);for(int x=0;x<4;x++)for(int y=0;y<4;y++){vec3 c=texture2D(t,u+s*vec2(float(x),float(y))*px*dpr).rgb;a+=c;q+=c*c;}a/=16.;q=abs(q/16.-a*a);float w=q.r+q.g+q.b;if(w<mv){mv=w;best=a;}}return best;}
    void main(){vec2 u=v;float cs=cell;if(st==3)u=(floor(gl_FragCoord.xy/cs)+.5)*cs*px;
      vec3 c;if(st==0){vec2 w=vec2(ns(v/px/7./dpr),ns(v/px/7./dpr+40.))-.5;c=kuw(u+w*px*dpr*3.);float e=edge(u+w*px*dpr*2.5,px*dpr*.9);c=mix(c,c*vec3(.42,.3,.5),e*.62);float gr=ns(v/px/dpr/1.6)*.6+ns(v/px/dpr/vec2(34.,5.))*.4;c*=1.+(gr-.5)*.10;}
      else c=texture2D(t,u).rgb;
      if(st==5){
        /* paint lives on the surfaces: strokes are laid in world space, so they stay put as you walk */
        vec4 q0=ip*vec4(vec3(u,texture2D(d,u).r)*2.-1.,1.);vec3 vp=q0.xyz/q0.w,wp=(iv*vec4(vp,1.)).xyz,nr=texture2D(n,u).rgb,wn=abs(mat3(iv)*(nr*2.-1.));float z=-vp.z,cut=step(2.9,nr.r+nr.g+nr.b),far=smoothstep(2.,8.,z);
        vec2 sp=wn.y>max(wn.x,wn.z)?wp.xz:wn.x>wn.z?wp.zy:wp.xy;vec2 wb=vec2(ns(sp*26.),ns(sp*26.+40.))-.5;vec2 off=wb*px*dpr*.35*(1.-cut);
        vec3 k=vec3(0.);{vec3 best=vec3(0.);float mv=1e3;for(int a=0;a<4;a++){vec2 s=vec2(a==0||a==2?-1.:1.,a<2?-1.:1.);vec3 m1=vec3(0.),m2=vec3(0.);for(int x=0;x<3;x++)for(int y=0;y<3;y++){vec3 e=texture2D(t,u+off+s*vec2(float(x),float(y))*px*dpr*.95).rgb;m1+=e;m2+=e*e;}m1/=9.;m2=abs(m2/9.-m1*m1);float w=m2.r+m2.g+m2.b;if(w<mv){mv=w;best=m1;}}k=best;}
        c=mix(mix(c,k,.30),c,cut);float l=dot(c,vec3(.3,.59,.11));
        float s1=ns(sp*vec2(7.,62.)+ns(sp*3.)*4.),s2=ns(sp*vec2(3.,19.)+9.),s3=ns(sp*1.7+3.),amt=(1.-cut)*step(z,30.);
        c*=1.+((s1-.5)*.055+(s2-.5)*.075)*amt*mix(1.,.55,far);c=mix(c,c*vec3(1.09,.97,.86),(s3-.35)*.35*amt);
        c=mix(c,c*vec3(.83,.80,1.13),smoothstep(.42,.12,l)*.5*amt);c+=vec3(.17,.10,.03)*smoothstep(.66,.95,s1)*smoothstep(.45,.75,l)*amt*.25;
        /* broken, dry line in the surface's own dark colour */
        float e=edge(u+off*.6,px*dpr*.8),br=smoothstep(.34,.60,ns(sp*vec2(15.,15.)+5.)*.65+ns(sp*70.)*.35);c=mix(c,c*vec3(.24,.17,.30),e*mix(.72,1.,br)*mix(.86,.5,far)*(1.-cut*.4));
        float hl=edge(u+vec2(1.6,-1.8)*px*dpr,px*dpr*.8)*(1.-e)*step(.6,ns(sp*20.+17.));c+=vec3(.30,.22,.13)*hl*.6*smoothstep(.2,.5,l)*(1.-cut)*(1.-far);
      }
      if(rad>.004){vec2 q=(v-.5)*vec2(asp,1.);float an=atan(q.y,q.x),r=length(q),ln=step(.86,h(vec2(floor(an*46.),floor(time*14.))))*smoothstep(.30+.25*h(vec2(floor(an*46.),3.)),.75,r)*smoothstep(.5,.0,abs(fract(an*46.)-.5));c=mix(c,vec3(1.,.98,.92),ln*min(1.,rad*16.));}
      if(st==4){float z=D(u),l=dot(c,vec3(.3,.59,.11));vec2 hp=mat2(.86,.5,-.5,.86)*gl_FragCoord.xy/dpr/5.5;float rr=clamp((.40-l)*1.5,0.,.46)*step(z,40.)*step(texture2D(n,u).r+texture2D(n,u).g+texture2D(n,u).b,2.9);c=mix(c,c*vec3(.66,.58,.72),smoothstep(.06,-.06,length(fract(hp)-.5)-rr)*.8);float e=max(edge(u,px*dpr*.75),edge(u+px*dpr*.4,px*dpr*.75))*mix(1.,.5,smoothstep(3.,8.,z));c=mix(c,vec3(.10,.063,.125),e*.94);}
      if(ol>.001||fr>.001){float me=texture2D(m,u).r,rg=0.,rs=0.;float R=mix(3.,11.,fr)*dpr;for(int i=0;i<20;i++){float a=float(i)*.314;vec2 o=vec2(cos(a),sin(a));rg=max(rg,texture2D(m,u+o*px*R).r);rs=max(rs,texture2D(m,u+o*px*(R+7.*dpr)+vec2(-6.,7.)*px*dpr).r);}
        vec2 q=(u-ctr)*vec2(asp,1.);float an=atan(q.y,q.x),ry=step(0.,sin(an*13.+time*.7+sin(length(q)*3.)*.0));vec3 bg=mix(A,B,ry);{float rr=length(q);bg=mix(bg,mix(B,vec3(1.,.95,.75),.5),smoothstep(.02,.0,abs(fract(rr*1.4-time*.22)-.5)-.03)*.35*step(.25,rr));}vec2 hp=mat2(.86,.5,-.5,.86)*u/px/dpr/11.;bg=mix(bg,I,(1.-step(.34*smoothstep(.62,1.25,length(q)),length(fract(hp)-.5)))*.55);
        vec3 z=mix(bg,I,rs);z=mix(z,vec3(1.,.985,.94),rg);z=mix(z,c,me);c=mix(c,z,step(.5,fr)*1.+0.);if(fr<.5){vec3 Y=vec3(1.,.82,.22);float ha=0.;for(int j=1;j<7;j++){float q=float(j)/6.;for(int i=0;i<10;i++){float a=float(i)*.628+q*2.;ha+=texture2D(m,u+vec2(cos(a),sin(a))*px*dpr*34.*q).r*(1.15-q);}}ha=clamp(ha/22.,0.,1.);if(gm==0)c=mix(c,Y,clamp(ol*1.4,0.,1.)*rg*(1.-me));if(gm==1){c=mix(c,Y,ol*rg*(1.-me)*.75);c+=Y*ha*(1.-me)*ol*.95;}if(gm==2){c+=Y*ha*(1.-me)*ol*.34;c=mix(c,c*1.12+Y*.15,me*ol);}}}
      c=mix(c,vec3(1.,.98,.93),flash);
      if(st==1){c+=(h(gl_FragCoord.xy+fract(time)*91.)-.5)*.028;}
      if(st==2){c+=(h(gl_FragCoord.xy+fract(time)*91.)-.5)*.035;}
      if(st==1||st==2){vec2 q=v-.5;c*=1.-dot(q,q)*(st==2?.75:.5)*(1.-step(.5,fr));}
      if(st==3){float l=dot(c,vec3(.3,.59,.11));l=clamp((l-.08)*1.18,0.,1.);float e=edge(u,px*cs)*(1.-step(.5,fr));float b=step(bayer(gl_FragCoord.xy/cs),l);if(e>.5)b=l<.3?1.:0.;c=mix(I,W,b);}
      gl_FragColor=vec4(c,1.);}`);
  let W, H, rt = {}, R;
  const HF = THREE.HalfFloatType, mk = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: HF, depthBuffer: false, ...o });
  function size(r, w, h) {
    R = r; W = w; H = h; for (const k in rt) { rt[k].depthTexture?.dispose(); rt[k].dispose(); }
    const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    rt = { s: mk(w, h, { depthBuffer: true, samples: 4, depthTexture: dt }), n: mk(w, h, { depthBuffer: true, samples: 4, type: THREE.UnsignedByteType }), m: mk(w, h, { type: THREE.UnsignedByteType }), a: mk(w / 2, h / 2, { type: THREE.UnsignedByteType }), a2: mk(w / 2, h / 2, { type: THREE.UnsignedByteType }), b1: mk(w / 4, h / 4), b1t: mk(w / 4, h / 4), b2: mk(w / 12, h / 12), b2t: mk(w / 12, h / 12), g: mk(w, h, { type: THREE.UnsignedByteType }) };
  }
  const pass = (m, to) => { QUAD.material = m; R.setRenderTarget(to); R.render(QS, QC); };
  const normM = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }), white = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide });
  const inkOf = st => st.id === 3 ? [st.ui[1], st.ui[0]] : [st.night ? st.ui[0] : '#1c1226', st.ui[2]];
  const raw = (c, hex) => c.setStyle(hex, THREE.LinearSRGBColorSpace);
  /* stickers are alpha-cut, so they are stamped into a buffer on their own instead of through an override material */
  const cuts = (sc, cam, cs) => { if (cs.length) { const om = cs.map(c => c.material); cs.forEach(c => { c.material = c.userData.mask; c.layers.enable(2); }); cam.layers.set(2); R.autoClear = false; R.render(sc, cam); R.autoClear = true; cs.forEach((c, i) => { c.material = om[i]; c.layers.disable(2); }); } cam.layers.set(0); };
  function render(sc, cam, st, o) {
    const u = finM.uniforms, g = gradeM.uniforms, ip = cam.projectionMatrixInverse, bg = sc.background;
    R.setRenderTarget(rt.s); R.render(sc, cam);
    if (st.normals) { const sh = R.shadowMap.enabled; sc.overrideMaterial = normM; sc.background = null; const h = o.hide.filter(x => x.visible); h.forEach(x => x.visible = false); R.setClearColor(0x8080ff, 1); R.setRenderTarget(rt.n); R.clear(); R.render(sc, cam); sc.overrideMaterial = null; h.forEach(x => x.visible = true); cuts(sc, cam, CUTS.filter(c => c.visible)); sc.background = bg; }
    if (o.ol > .001 || o.fr > .001) { sc.overrideMaterial = white; sc.background = null; const e = sc.environment; R.setClearColor(0, 1); cam.layers.set(1); R.setRenderTarget(rt.m); R.clear(); R.render(sc, cam); sc.overrideMaterial = null; cuts(sc, cam, CUTS.filter(c => c.userData.lit && c.visible)); sc.background = bg; }
    aoM.uniforms.d.value = rt.s.depthTexture; aoM.uniforms.ip.value.copy(ip); aoM.uniforms.p.value.copy(cam.projectionMatrix); aoM.uniforms.px.value.set(2 / W, 2 / H); pass(aoM, rt.a);
    boxM.uniforms.t.value = rt.a.texture; boxM.uniforms.px.value.set(2 / W, 2 / H); pass(boxM, rt.a2);
    const bl = (src, a, b, w, h, k = 1) => { blurM.uniforms.t.value = src.texture; blurM.uniforms.o.value.set(k / w, 0); pass(blurM, b); blurM.uniforms.t.value = b.texture; blurM.uniforms.o.value.set(0, k / h); pass(blurM, a); };
    bl(rt.s, rt.b1, rt.b1t, W / 4, H / 4); bl(rt.b1, rt.b1, rt.b1t, W / 4, H / 4, 1.4); bl(rt.b1, rt.b2, rt.b2t, W / 12, H / 12); bl(rt.b2, rt.b2, rt.b2t, W / 12, H / 12, 1.6);
    g.t.value = rt.s.texture; g.ao.value = rt.a2.texture; g.b1.value = rt.b1.texture; g.b2.value = rt.b2.texture; g.d.value = rt.s.depthTexture; g.ip.value.copy(ip); g.aoK.value = st.ao; g.bl.value = st.bloom; g.ex.value = st.exposure; g.dof.value = st.normals ? 0 : o.dof; g.foc.value = o.foc; g.rad.value = o.rad; g.toon.value = st.toon ? 1 : 0; pass(gradeM, rt.g);
    const [ink, w] = inkOf(st); u.t.value = rt.g.texture; u.n.value = rt.n.texture; u.d.value = rt.s.depthTexture; u.m.value = rt.m.texture; u.ip.value.copy(ip); u.iv.value.copy(cam.matrixWorld); u.rad.value = o.rad; u.px.value.set(1 / W, 1 / H); u.st.value = st.id; u.time.value = o.t; u.fr.value = o.fr; u.ol.value = o.ol; u.cell.value = Math.max(2, Math.round(1.6 * o.dpr)); u.dpr.value = o.dpr; u.asp.value = W / H; u.ctr.value.copy(o.ctr); u.flash.value = o.flash; u.gm.value = o.gm;
    raw(u.A.value, st.burst[0]); raw(u.B.value, st.burst[1]); raw(u.I.value, ink); raw(u.W.value, w); pass(finM, null);
  }
  return { size, render };
})();
