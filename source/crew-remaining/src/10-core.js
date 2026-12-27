// ---------- helpers ----------
const $ = (id) => document.getElementById(id), TAU = Math.PI * 2, PI = Math.PI;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }, hyp = Math.hypot, pick = (a) => a[Math.floor(Math.random() * a.length)], V3 = THREE.Vector3;
function rng(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const DEBUG = /[?&]debug/.test(location.search);
// ---------- settings and save ----------
const SAVE = 'crewRemaining_v1', OPTS = 'crewRemainingOpts_v1';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private window */ } } };
const TOUCH = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
const opts = Object.assign({ gfx: TOUCH ? 0 : 2, diff: 1, sens: 1, vol: 0.9, bright: 1, shake: 1, calm: 0, rt: 0, auto: 1, buzz: 1, guide: 1, mus: 1 }, store.get(OPTS) || {});
const GFX = [{ n: 'Low', px: 0.75, lights: 3, sh: 512, aa: 0, dust: 120, bloom: 1 }, { n: 'Medium', px: 1, lights: 4, sh: 1024, aa: 0, dust: 260, bloom: 1 }, { n: 'High', px: 1.25, lights: 6, sh: 2048, aa: 4, dust: 500, bloom: 1 }, { n: 'Ultra', px: 2, lights: 8, sh: 4096, aa: 8, dust: 900, bloom: 1 }, { n: 'Absolute Perfection', px: 3, lights: 10, sh: 8192, aa: 0, dust: 1600, bloom: 1, ps: 2, ao: 1 }];
/* on a phone everything is built from fewer pieces: you can not see the difference on a small screen, but the phone can feel it */ const LOWP = TOUCH && opts.gfx < 2, SQ = LOWP ? 1.8 : GFX[opts.gfx].lights < 6 ? 1.35 : 1;
// every solid thing writes how rough it is, so that ray tracing knows what is shiny
for (const k of ['standard', 'physical']) THREE.ShaderLib[k].fragmentShader = THREE.ShaderLib[k].fragmentShader.replace(/gl_FragColor\s*=\s*vec4\(\s*outgoingLight,\s*diffuseColor\.a\s*\);/, 'gl_FragColor = vec4( outgoingLight, diffuseColor.a > .999 ? clamp( roughnessFactor, .02, .98 ) : diffuseColor.a );');
const DIFF = [{ n: 'Easy', see: 0.75, sp: 0.88, dmg: 0.26 }, { n: 'Normal', see: 1, sp: 1, dmg: 0.36 }, { n: 'Nightmare', see: 1.25, sp: 1.1, dmg: 0.52 }];
// ---------- renderer ----------
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: DEBUG });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.outputEncoding = THREE.LinearEncoding;
let resK = 1; /* how sharp, 0.46 to 1. 68-phone.js changes it */ const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(72, 1, 0.05, 2400); scene.background = new THREE.Color(0x020305); scene.fog = new THREE.FogExp2(0x05080c, 0.022); scene.add(camera);
const post = (() => {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); sc.add(quad); quad.frustumCulled = false;
  const vs = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', mk = (uniforms, fs) => new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: 'varying vec2 u;' + fs, depthTest: false, depthWrite: false });
  const bright = mk({ t: { value: null }, px: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int x=-1;x<=1;x+=2) for(int y=-1;y<=1;y+=2) c+=min(texture2D(t,u+vec2(float(x),float(y))*px).rgb,vec3(12.)); c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.55,1.5,l),1.); }');
  const blur = mk({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,u).rgb*.227; c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316; c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }');
  const U = { t: { value: null }, b0: { value: null }, b1: { value: null }, time: { value: 0 }, fear: { value: 0 }, fade: { value: 0 }, white: { value: 0 }, exposure: { value: 1 }, red: { value: 0 }, warm: { value: 0 }, bars: { value: 0 }, asp: { value: 1.6 }, slat: { value: 0 }, sepia: { value: 0 }, day: { value: 0 }, beast: { value: 0 }, gi: { value: null }, rf: { value: null }, rk: { value: new THREE.Vector3() } };
  const comp = mk(U, `uniform sampler2D t,b0,b1,gi,rf; uniform vec3 rk; uniform float time,fear,fade,white,exposure,red,warm,bars,asp,slat,sepia,day,beast;
    float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){ vec2 c=u-.5; float r=dot(c,c); vec2 q=u+c*r*fear*.10+vec2(n(vec2(u.y*9.,time*1.7))-.5,n(vec2(u.x*9.,time*1.3+4.))-.5)*fear*.012;
      float ab=(.0012+.006*fear)*r*4.; vec3 col=vec3(texture2D(t,q+c*ab).r,texture2D(t,q).g,texture2D(t,q-c*ab).b);
      if(rk.x>0.){ vec4 g=texture2D(gi,q); float L0=max(col.r,max(col.g,col.b)); col*=mix(1.,mix(g.a,1.,smoothstep(.5,1.6,L0)),rk.x); vec3 al=mix(vec3(.45),col/(L0+.02),.75); col+=g.rgb*al*rk.y; vec4 f=texture2D(rf,q); float fk=clamp(f.a,0.,1.)*rk.z; col=col*(1.-fk*.4)+f.rgb*fk*3.; }
      col+=texture2D(b0,q).rgb*.5+texture2D(b1,q).rgb*.75; col*=exposure;
      float v=smoothstep(.95,.08,r*(2.0+fear*1.5-day*1.0)); col*=mix(.10,1.,v); float lum=dot(col,vec3(.3,.59,.11)); col=mix(col*vec3(.80,.95,1.06),col,smoothstep(.0,.30,lum)); col*=mix(.85,1.,smoothstep(.0,.12,lum));
      if(beast>0.){ float lm=dot(col,vec3(.3,.59,.11)); float hot=smoothstep(.0,1.,clamp((col.r-col.b*1.02)*2.1/(lm+.07),0.,1.))*smoothstep(.006,.06,lm); vec3 cold=vec3(.17,.46,1.)*pow(lm,.74)*.72+vec3(.0,.004,.012); float rg=smoothstep(.16,.5,r); cold*=1.-rg*.35; col=mix(col,mix(cold,col*vec3(1.55,1.,.6),hot),beast); }
      float edge=smoothstep(.10,.55,r)*fear; float vein=smoothstep(.52,.75,n(c*14.+vec2(0.,time*.15))*.6+n(c*37.-time*.1)*.4+edge*.35); col=mix(col,vec3(.05,0.,.006),vein*edge*.95);
      col=mix(col,col*vec3(1.5,.35,.3)+vec3(.05,0.,0.),red); col=mix(col,col*vec3(1.16,1.02,.82),warm);
      col=aces(col*1.15); float g=dot(col,vec3(.3,.59,.11)); col=mix(col,g*vec3(1.12,.98,.76),sepia); col=pow(col,vec3(1./2.2)); col=mix(col,vec3(dot(col,vec3(.3,.59,.11))),.05+fear*.24);
      col+=(h(u*vec2(917.,613.)+fract(time)*7.)-.5)*(.026+fear*.05);
      if(slat>0.){ float s=abs(fract(u.y*5.)-.5)*2.; float m=smoothstep(.76,.84,s); m=max(m,smoothstep(.40,.47,abs(u.x-.5))); col*=mix(1.,1.-m,slat*.975); }
      col=mix(col,vec3(1.,.985,.94),white); col*=1.-fade; float b=bars*.115; if(u.y<b||u.y>1.-b) col=vec3(0.); gl_FragColor=vec4(col,1.); }`);
  // ---- ray tracing: real rays, sent out from every point you can see, that travel until they hit something else on the screen
  const RT = { d: { value: null }, t: { value: null }, pr: { value: new THREE.Vector4() }, px: { value: new THREE.Vector2() }, up: { value: new V3() }, sd: { value: 0 }, big: { value: 1 } }, RH = `uniform sampler2D d,t; uniform vec4 pr; uniform vec2 px; uniform vec3 up; uniform float sd,big;
    float vz(vec2 q){ float z=texture2D(d,q).x*2.-1.; return 2.*pr.z*pr.w/(pr.w+pr.z-z*(pr.w-pr.z)); }
    vec3 P(vec2 q){ float z=vz(q); return vec3((q*2.-1.)*pr.xy*z,-z); }
    vec2 S(vec3 p){ return p.xy/(pr.xy*-p.z)*.5+.5; }
    vec3 N(vec2 q,vec3 p){ vec3 a=P(q+vec2(px.x,0.))-p,b=p-P(q-vec2(px.x,0.)),c=P(q+vec2(0.,px.y))-p,e=p-P(q-vec2(0.,px.y)); vec3 h=abs(a.z)<abs(b.z)?a:b,v=abs(c.z)<abs(e.z)?c:e; return normalize(cross(h,v)); }
    float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }\n`;
  const giM = mk(RT, RH + `void main(){ vec3 p=P(u); if(-p.z>38.){ gl_FragColor=vec4(0.,0.,0.,1.); return; } vec3 n=N(u,p); p+=n*.006*(1.-p.z*.25); float r0=ign(gl_FragCoord.xy+sd),r1=ign(gl_FragCoord.yx*1.7+31.+sd); vec3 a=normalize(abs(n.z)<.9?cross(n,vec3(0,0,1)):cross(n,vec3(1,0,0))),b=cross(n,a); vec3 L=vec3(0.); float oc=0.;
      for(int i=0;i<8;i++){ float f=(float(i)+r0)/8.,an=(float(i)*2.399963+r1*6.2831),s=sqrt(f); vec3 dir=normalize(a*cos(an)*s+b*sin(an)*s+n*sqrt(max(0.,1.-f)));
        for(int k=1;k<=9;k++){ float l=big*pow((float(k)-.5+r1*.5)/9.,1.8)*2.4; vec3 q=p+dir*l; if(q.z>-.06) break; vec2 w=S(q); if(w.x<0.||w.y<0.||w.x>1.||w.y>1.) break; float z=vz(w),df=-q.z-z; if(df>.012+l*.02&&df<.16+l*.35){ vec3 c=texture2D(t,w).rgb; L+=min(c,vec3(1.6)); oc+=1.-smoothstep(.0,.62,l); break; } } }
      gl_FragColor=vec4(L/8.,1.-.92*oc/8.); }`);
  /* corner shading for High and Ultra: how much of the sky above a point is blocked by what stands next to it? */ const aoM = mk(RT, RH + `void main(){ vec3 p=P(u); if(-p.z>60.){ gl_FragColor=vec4(0.,0.,0.,1.); return; } vec3 n=N(u,p); float r0=ign(gl_FragCoord.xy)*6.2831,R=.95,sc=min(.5*R/(-p.z)/pr.y,.22),oc=0.; for(int i=0;i<14;i++){ float f=(float(i)+.6)/14.,a=float(i)*2.399963+r0; vec2 w=u+vec2(cos(a)*pr.y/pr.x,sin(a))*sc*f; if(w.x<0.||w.y<0.||w.x>1.||w.y>1.) continue; vec3 v=P(w)-p; float d=length(v); oc+=max(0.,dot(n,v)/(d+.0001)-.17-.004*-p.z)*(1.-smoothstep(.35*R,1.5*R,d)); } gl_FragColor=vec4(0.,0.,0.,clamp(1.-oc/14.*2.9,.14,1.)); }`);
  const rfM = mk(RT, RH + `void main(){ vec4 c0=texture2D(t,u); float ro=c0.a; vec3 p=P(u); if(ro>.56||ro<=.021||-p.z>26.||-p.z<.95){ gl_FragColor=vec4(0.); return; } vec3 n=N(u,p),v=normalize(p); float nv=max(0.,-dot(n,v)); float j=ign(gl_FragCoord.xy+sd),j2=ign(gl_FragCoord.yx*1.3+17.+sd); vec3 rd=normalize(reflect(v,n)+(vec3(j,j2,fract(j+j2))-.5)*ro*ro*.3); float k=mix(.17,1.,pow(1.-nv,3.))*smoothstep(.56,.26,ro)*.95*smoothstep(26.,16.,-p.z); vec3 q=p+n*(.012-p.z*.0075); float st=.06+.06*j,l=st; vec2 w=u; float ok=0.; if(k<.004){ gl_FragColor=vec4(0.); return; }
      for(int i=0;i<40;i++){ vec3 s=q+rd*l; if(s.z>-.05) break; w=S(s); if(w.x<0.||w.y<0.||w.x>1.||w.y>1.) break; float df=-s.z-vz(w); if(df>0.&&df<st*2.2+.06){ float lo=l-st,hi=l; for(int m=0;m<5;m++){ float md=(lo+hi)*.5; vec3 e=q+rd*md; w=S(e); if(-e.z-vz(w)>0.) hi=md; else lo=md; } ok=1.; break; } st*=1.095; l+=st; }
      vec2 e=smoothstep(vec2(0.),vec2(.10),w)*smoothstep(vec2(0.),vec2(.10),1.-w); gl_FragColor=ok>0.?vec4(min(texture2D(t,w).rgb,vec3(1.8)),k*e.x*e.y):vec4(0.); }`);
  const smM = mk({ t: { value: null }, d: RT.d, pr: RT.pr, s: { value: new THREE.Vector2() } }, `uniform sampler2D t,d; uniform vec4 pr; uniform vec2 s; float vz(vec2 q){ float z=texture2D(d,q).x*2.-1.; return 2.*pr.z*pr.w/(pr.w+pr.z-z*(pr.w-pr.z)); }
    void main(){ float z=vz(u),W=0.; vec4 c=vec4(0.); for(int i=-4;i<=4;i++){ vec2 q=u+s*float(i); float w=exp(-float(i*i)*.09)*exp(-abs(vz(q)-z)*26./(1.+z*.35)); vec4 k=texture2D(t,q); c+=k*w; W+=w; } gl_FragColor=c/max(W,1e-4); }`);
  let rt, a0, a1, c0, c1, g0, g1, r0, r1, W = 0, H = 0;
  function trace() { // only when it is switched on
    const q = GFX[opts.gfx], full = opts.rt ? 1 : 0, hw = g0.width, hh = g0.height, ty = Math.tan((camera.fov * PI) / 360); RT.d.value = rt.depthTexture; RT.t.value = rt.texture; RT.pr.value.set(ty * camera.aspect, ty, camera.near, camera.far); RT.px.value.set(1 / hw, 1 / hh); RT.big.value = full ? 1 : 0.4;
    if (!q.ao && !full) { pass(aoM, g0); smM.uniforms.t.value = g0.texture; smM.uniforms.s.value.set(1.2 / hw, 0); pass(smM, g1); smM.uniforms.t.value = g1.texture; smM.uniforms.s.value.set(0, 1.2 / hh); pass(smM, g0); U.gi.value = g0.texture; U.rf.value = r0.texture; U.rk.value.set(1, 0, 0); return; }
    pass(giM, g0); smM.uniforms.t.value = g0.texture; smM.uniforms.s.value.set(1.35 / hw, 0); pass(smM, g1); smM.uniforms.t.value = g1.texture; smM.uniforms.s.value.set(0, 1.35 / hh); pass(smM, g0);
    if (full) { pass(rfM, r0); smM.uniforms.t.value = r0.texture; smM.uniforms.s.value.set(0.7 / hw, 0); pass(smM, r1); smM.uniforms.t.value = r1.texture; smM.uniforms.s.value.set(0, 0.7 / hh); pass(smM, r0); } U.gi.value = g0.texture; U.rf.value = r0.texture; U.rk.value.set(1, full ? 1.15 : 0.25, full); void q;
  }
  function size() {
    const q = GFX[opts.gfx], w = Math.max(2, Math.floor(innerWidth)), h = Math.max(2, Math.floor(innerHeight)), dp = Math.min(window.devicePixelRatio || 1, 2), deep = (q.ao || opts.rt) && renderer.capabilities.isWebGL2; let pr = dp * (q.px > 1 ? Math.min(1, 0.6 + q.px * 0.2) : q.px); if (q.ao) pr = Math.max(2, dp * 1.25); else if (opts.rt) pr = q.px >= 1.25 ? Math.max(1.5, dp) : pr; if (q.ao || opts.rt) pr = Math.min(pr, Math.sqrt((q.ao ? 9.2e6 : 5e6) / (w * h))); pr = Math.max(0.4, pr * resK);
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false); W = Math.floor(w * pr); H = Math.floor(h * pr); camera.aspect = w / h; camera.updateProjectionMatrix(); U.asp.value = w / h; for (const x of [rt, a0, a1, c0, c1, g0, g1, r0, r1]) if (x) { if (x.depthTexture) x.depthTexture.dispose(); x.dispose(); } g0 = g1 = r0 = r1 = null; U.gi.value = U.rf.value = null; U.rk.value.set(0, 0, 0);
    const P = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: THREE.HalfFloatType, stencilBuffer: false }, gl2 = renderer.capabilities.isWebGL2, lite = gl2 && !deep && q.aa && !TOUCH && opts.soft !== 0 ? 1 : 0;
    if (gl2 && q.aa && THREE.WebGLMultisampleRenderTarget) { rt = new THREE.WebGLMultisampleRenderTarget(W, H, P); rt.samples = Math.min(q.aa, 8); if (lite) rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); } else rt = new THREE.WebGLRenderTarget(W, H, P);
    if (deep) { rt.dispose(); rt = new THREE.WebGLRenderTarget(W, H, P); rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); }
    const B = Object.assign({}, P, { depthBuffer: false }); if (deep || lite) { const k = q.ao || lite ? 0.5 : 0.6, hw = Math.floor(W * k), hh = Math.floor(H * k); g0 = new THREE.WebGLRenderTarget(hw, hh, B); g1 = g0.clone(); r0 = g0.clone(); r1 = g0.clone(); } a0 = new THREE.WebGLRenderTarget(W >> 2, H >> 2, B); a1 = a0.clone(); c0 = new THREE.WebGLRenderTarget(W >> 4, H >> 4, B); c1 = c0.clone();
  }
  const pass = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(sc, cam); };
  const blurs = (x, y, s) => { const w = x.width, h = x.height; blur.uniforms.t.value = x.texture; blur.uniforms.d.value.set(s / w, 0); pass(blur, y); blur.uniforms.t.value = y.texture; blur.uniforms.d.value.set(0, s / h); pass(blur, x); };
  function draw() {
    renderer.setRenderTarget(rt); renderer.render(scene, camera); const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    bright.uniforms.t.value = rt.texture; bright.uniforms.px.value.set(1 / W, 1 / H); pass(bright, a0); blurs(a0, a1, 1); blurs(a0, a1, 1.6); quad.material = blur; blur.uniforms.t.value = a0.texture; blur.uniforms.d.value.set(0, 0); pass(blur, c0); blurs(c0, c1, 1); blurs(c0, c1, 1.8);
    if (g0) trace();
    U.t.value = rt.texture; U.b0.value = a0.texture; U.b1.value = c0.texture; pass(comp, null); renderer.shadowMap.autoUpdate = auto;
  }
  return { size, draw, U, targets: () => ({ rt, r0, g0 }) };
})();
addEventListener('resize', () => post.size());
// ---------- painted textures ----------
const TX = {};
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
function grit(g, w, h, amt, mono = 1) { const d = g.getImageData(0, 0, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) { const r = (Math.random() - 0.5) * amt; a[i] += r; a[i + 1] += mono ? r : (Math.random() - 0.5) * amt; a[i + 2] += mono ? r : (Math.random() - 0.5) * amt; } g.putImageData(d, 0, 0); }
function blots(g, w, h, n, r, col, R = Math.random) { for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, s = r * (0.3 + R()); for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (x + ox < -s || x + ox > w + s || y + oy < -s || y + oy > h + s) continue; const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x + ox - s, y + oy - s, s * 2, s * 2); } } }
function normalOf(c, k) {
  const w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data, H = new Float32Array(w * h); for (let i = 0; i < w * h; i++) H[i] = s[i * 4] / 255;
  return cv(w, h, (g) => { const d = g.createImageData(w, h), a = d.data; for (let y = 0; y < h; y++) { const yu = ((y + h - 1) % h) * w, yd = ((y + 1) % h) * w, y0 = y * w; for (let x = 0; x < w; x++) { const nx = (H[y0 + ((x + w - 1) % w)] - H[y0 + ((x + 1) % w)]) * k, ny = (H[yd + x] - H[yu + x]) * k, l = 1 / Math.sqrt(nx * nx + ny * ny + 1), i = (y0 + x) * 4; a[i] = (nx * l * 0.5 + 0.5) * 255; a[i + 1] = (ny * l * 0.5 + 0.5) * 255; a[i + 2] = (l * 0.5 + 0.5) * 255; a[i + 3] = 255; } } g.putImageData(d, 0, 0); });
}
function asTex(c, srgb = 1, wrap = 1) { const t = new THREE.CanvasTexture(c); if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.encoding = THREE.sRGBEncoding; return t; }
// f paints colour on c and height on b; s = how many metres one picture covers
function pmat(name, w, h, k, s, f, props) { const col = cv(w, h, () => {}), hgt = cv(w, h, (g) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); }); f(col.getContext('2d'), hgt.getContext('2d'), w, h); const m = new THREE.MeshStandardMaterial(Object.assign({ map: asTex(col), roughness: 0.75, metalness: 0 }, props)); if (k) { m.normalMap = asTex(normalOf(hgt, k), 0); } m.userData.s = 1 / s; m.name = name; TX[name] = col; return m; }
const M = {};
function plain(name, col, rough = 0.7, metal = 0, extra) { const m = new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(col).convertSRGBToLinear(), roughness: rough, metalness: metal }, extra)); m.userData.s = 1; m.name = name; return (M[name] = m); }
// ---------- merging many small parts into few meshes ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new V3(), _n = new THREE.Matrix3();
function boxG(w, h, d, s = 1) { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, D = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const f = D[i >> 2]; u.setXY(i, u.getX(i) * f[0] * s, u.getY(i) * f[1] * s); } return g; }
class Build {
  constructor() { this.map = new Map(); this.base = new THREE.Matrix4(); this.stack = []; this.cols = null; }
  at(x, y, z, ry = 0, f) { const old = this.base.clone(); this.base.multiply(_m.compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new V3(1, 1, 1))); f(this); this.base.copy(old); return this; }
  geo(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const g = geo.index ? geo.toNonIndexed() : geo; _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new V3(sx, sy, sz)).premultiply(this.base); _n.getNormalMatrix(_m); const n = g.attributes.position.count, p = new Float32Array(n * 3), q = new Float32Array(n * 3), u = new Float32Array(n * 2), P = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv, v = new V3();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(_m); p[i * 3] = v.x; p[i * 3 + 1] = v.y; p[i * 3 + 2] = v.z; v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); q[i * 3] = v.x; q[i * 3 + 1] = v.y; q[i * 3 + 2] = v.z; if (T) { u[i * 2] = T.getX(i); u[i * 2 + 1] = T.getY(i); } }
    if (!this.map.has(mat)) this.map.set(mat, []); this.map.get(mat).push([p, q, u]); return this;
  }
  box(mat, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) { return this.geo(boxG(w, h, d, mat.userData.s || 1), mat, x, y, z, rx, ry, rz); }
  cyl(mat, x, y, z, r1, r2, h, n = 12, rx = 0, ry = 0, rz = 0) { return this.geo(new THREE.CylinderGeometry(r1, r2, h, n), mat, x, y, z, rx, ry, rz); }
  ball(mat, x, y, z, r, sx = 1, sy = 1, sz = 1) { return this.geo(new THREE.SphereGeometry(r, 16, 12), mat, x, y, z, 0, 0, 0, sx, sy, sz); }
  lathe(mat, x, y, z, pts, n = 14, s = 1) { return this.geo(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), n), mat, x, y, z, 0, 0, 0, s, s, s); }
  // a flat piece of wall from a to b; the picture runs over the whole wall so its shading fits
  wall(mat, x0, z0, x1, z1, y0, y1, Y0, Y1, per) { const L = hyp(x1 - x0, z1 - z0), g = new THREE.PlaneGeometry(L, y1 - y0), u = g.attributes.uv, off = Math.abs(x1 - x0) > Math.abs(z1 - z0) ? Math.min(x0, x1) : Math.min(z0, z1); for (let i = 0; i < 4; i++) u.setXY(i, (off + u.getX(i) * L) / per, lerp((y0 - Y0) / (Y1 - Y0), (y1 - Y0) / (Y1 - Y0), u.getY(i))); return this.geo(g, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, Math.atan2(-(z1 - z0), x1 - x0), 0); }
  solid(x, z, w, d, h = 1) { const c = Math.cos, a = new V3(x - w / 2, 0, z - d / 2).applyMatrix4(this.base), b = new V3(x + w / 2, 0, z + d / 2).applyMatrix4(this.base), e = new V3(x - w / 2, 0, z + d / 2).applyMatrix4(this.base), f = new V3(x + w / 2, 0, z - d / 2).applyMatrix4(this.base), X = [a.x, b.x, e.x, f.x], Z = [a.z, b.z, e.z, f.z]; solids.push({ x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z), h }); return this; }
  done(parent, shadow = true) { const G = new THREE.Group(); for (const [mat, L] of this.map) { let n = 0; for (const l of L) n += l[0].length; const p = new Float32Array(n), q = new Float32Array(n), u = new Float32Array((n / 3) * 2); let o = 0; for (const l of L) { p.set(l[0], o); q.set(l[1], o); u.set(l[2], (o / 3) * 2); o += l[0].length; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); const m = new THREE.Mesh(g, mat); m.castShadow = shadow && mat !== M.pane && mat !== M.glow && !mat.transparent; m.receiveShadow = true; G.add(m); } if (parent) parent.add(G); this.map.clear(); return G; }
}
const solids = [];
const sprite = (() => { const c = cv(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.3, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }); return new THREE.CanvasTexture(c); })();
function halo(col, s, o = 1) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprite, color: col, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.scale.set(s, s, 1); return m; }
