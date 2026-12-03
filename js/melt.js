/* MERIDIAN hero: raymarched signed-distance scene in a WebGL fragment shader.
   Three architectural forms share one material and one studio. They melt with a
   smooth-union (metaball style) puddle, ripples and a swell, then rise as the
   next form. Nothing is faded or scaled as an image: the geometry itself deforms. */
(function () {
  var M = (window.Meridian = window.Meridian || {});

  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

  var FS = [
    "precision highp float;",
    "uniform vec2 uRes;uniform float uTW;uniform vec2 uA;uniform vec2 uB;",
    "uniform float uPW;uniform float uRip;uniform float uSwell;uniform float uShift;uniform float uFocal;uniform float uAng;",
    "",
    "float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}",
    "float sdBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}",
    "vec3 rotY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}",
    "",
    "/* form 0: AXIS TOWER. Tapered glazed core with mullion grooves, projecting floor plates, setback crown, spire, podium with canopy */",
    "float sdTower(vec3 p){",
    "  float tp=1.-.17*clamp(p.y/2.7,0.,1.);",
    "  vec3 q=vec3(p.x/tp,p.y,p.z/tp);",
    "  float core=sdBox(q-vec3(0.,1.35,0.),vec3(.27,1.30,.27),.014);",
    "  vec2 m=vec2(mod(q.x+.06,.12)-.06,mod(q.z+.06,.12)-.06);",
    "  float gx=sdBox(vec3(m.x,0.,q.z-.27),vec3(.01,9.,.016),0.);",
    "  float gz=sdBox(vec3(q.x-.27,0.,m.y),vec3(.016,9.,.01),0.);",
    "  float fy=mod(q.y-.04,.13)-.065;",
    "  float plates=sdBox(vec3(q.x,fy,q.z),vec3(.325,.014,.325),.008);",
    "  plates=max(plates,abs(q.y-1.36)-1.24);",
    "  float d=min(core,plates);",
    "  d=min(d,sdBox(q-vec3(0.,2.70,0.),vec3(.20,.06,.20),.01));",
    "  d=min(d,sdBox(q-vec3(0.,2.86,0.),vec3(.115,.10,.115),.01));",
    "  d=min(d,max(length(q.xz)-.011,abs(q.y-3.2)-.34));",
    "  d=min(d,sdBox(p-vec3(0.,.09,0.),vec3(.54,.09,.54),.018));",
    "  d=min(d,sdBox(p-vec3(0.,.235,0.),vec3(.42,.025,.42),.01));",
    "  return d*.8;}",
    "",
    "/* form 1: CANTILEVER VILLA. Deck, glazed lower volume with mullions, stone fin, long cantilevered upper volume, window band, roof slab */",
    "float sdVilla(vec3 p){",
    "  float d=sdBox(p-vec3(0.,.055,0.),vec3(1.78,.055,1.0),.03);",
    "  d=min(d,sdBox(p-vec3(-.90,.79,0.),vec3(.55,.67,.50),.016));",
    "  d=min(d,sdBox(p-vec3(.15,.37,-.04),vec3(.60,.27,.40),.014));",
    "  d=min(d,sdBox(p-vec3(.62,1.0,-.04),vec3(1.05,.39,.46),.014));",
    "  d=min(d,sdBox(p-vec3(-1.58,.92,-.08),vec3(.09,.80,.36),.01));",
    "  vec3 a=p-vec3(-.90,.40,.50);vec3 b=p-vec3(-.90,1.08,.50);vec3 c=p-vec3(.15,.37,.36);vec3 e=p-vec3(.62,1.0,.42);",
    "  d=max(d,-sdBox(a,vec3(.40,.21,.09),0.));d=max(d,-sdBox(b,vec3(.40,.27,.09),0.));",
    "  d=max(d,-sdBox(c,vec3(.52,.21,.09),0.));d=max(d,-sdBox(e,vec3(.92,.27,.10),0.));",
    "  float m1=mod(a.x+.2,.4)-.2;float m2=mod(c.x+.26,.52)-.26;float m3=mod(e.x+.23,.46)-.23;",
    "  float mu=max(sdBox(vec3(m1,min(a.y,b.y+.68)-0.,a.z),vec3(.042,.21,.04),.012),abs(a.x)-.40);",
    "  mu=min(mu,max(sdBox(vec3(m1,b.y,b.z),vec3(.042,.27,.04),.012),abs(b.x)-.40));",
    "  mu=min(mu,max(sdBox(vec3(m2,c.y,c.z),vec3(.042,.21,.04),.012),abs(c.x)-.52));",
    "  mu=min(mu,max(sdBox(vec3(m3,e.y,e.z),vec3(.042,.27,.04),.012),abs(e.x)-.92));",
    "  d=min(d,mu);",
    "  vec3 r=p-vec3(.0,1.50,0.);r.y+=.04*r.x;",
    "  d=min(d,sdBox(r,vec3(1.88,.05,.68),.012));",
    "  return d*.85;}",
    "",
    "/* form 2: TERRACE BLOCK. Four stepped tiers with overhanging slabs, recessed glazing with mullions, parapets, a service core */",
    "float sdTerrace(vec3 p){",
    "  float d=sdBox(p-vec3(0.,.03,0.),vec3(1.60,.03,.96),.008);",
    "  for(int i=0;i<4;i++){",
    "    float fi=float(i);",
    "    float w=1.45-.25*fi;float dz=.85-.15*fi;float zs=-.12*fi;float xs=.15*fi;float y0=.06+.4*fi;",
    "    vec3 c=p-vec3(xs,0.,zs);",
    "    float gl=sdBox(c-vec3(0.,y0+.19,0.),vec3(w-.07,.16,dz-.07),.008);",
    "    vec3 g=c-vec3(0.,y0+.19,dz-.07);",
    "    g.x=mod(g.x+.12,.24)-.12;",
    "    gl=max(gl,-max(sdBox(g,vec3(.018,.13,.03),0.),abs(c.x)-(w-.14)));",
    "    float slab=sdBox(c-vec3(0.,y0+.375,0.),vec3(w,.028,dz),.006);",
    "    float par=sdBox(c-vec3(0.,y0+.425,dz-.012),vec3(w,.028,.011),.003);",
    "    d=min(d,min(gl,min(slab,par)));",
    "  }",
    "  d=min(d,sdBox(p-vec3(-1.05,1.20,-.40),vec3(.19,1.14,.26),.01));",
    "  d=min(d,sdBox(p-vec3(-1.05,2.36,-.40),vec3(.25,.025,.32),.006));",
    "  return d*.85;}",
    "",
    "float formD(float i,vec3 q){if(i<.5)return sdTower(q);if(i<1.5)return sdVilla(q);return sdTerrace(q);}",
    "float formF(float i){if(i<.5)return .56;if(i<1.5)return 1.9;return 1.65;}",
    "",
    "float meltForm(vec3 p,float i,float e){",
    "  float f=formF(i);",
    "  float w=mix(1.,.95/f,e);",
    "  float s=mix(1.,.018,e);",
    "  float act=e*(1.-e)*4.;",
    "  vec3 q=p;",
    "  q.x+=sin(p.y*4.+uTW*3.)*.11*act;",
    "  q.z+=cos(p.y*3.-uTW*2.)*.09*act;",
    "  q.xz/=w;q.y/=s;",
    "  float d=formD(i,q)*max(min(w,s),.25);",
    "  d=max(d,length(p.xz)-mix(6.,.85,smoothstep(.55,1.,e)));",
    "  d=max(d,length(p.xz)-f*max(w,1.)*1.5-.06);",
    "  d=max(d,p.y-3.5*s-.05);",
    "  return d;}",
    "",
    "/* puddle: height field with a meniscus lip and travelling ripples, as a distance bound */",
    "float puddle(vec3 p){",
    "  float rad=length(p.xz);float th=atan(p.z,p.x);",
    "  float R=uPW*(1.18+.10*sin(3.*th+uTW*.7)+.07*sin(5.*th-uTW)+.05*uRip*sin(2.*th+uTW*2.));",
    "  float hh=.045+.03*uPW;",
    "  float edge=clamp((R-rad)/.26,0.,1.);",
    "  float top=hh*pow(edge,.42);",
    "  float rp=uRip*(.045*sin(rad*9.-uTW*3.)+.02*sin(rad*17.-uTW*4.))*exp(-rad*.75)*smoothstep(0.,.3,uPW)*edge;",
    "  float d=max(p.y-top-rp,rad-R)*.55;",
    "  return max(d,-p.y);}",
    "",
    "float map(vec3 p0){",
    "  vec3 p=rotY(p0,uAng);",
    "  float d=10.;",
    "  if(uA.y<.999)d=meltForm(p,uA.x,uA.y);",
    "  if(uB.y<.999)d=smin(d,meltForm(p,uB.x,uB.y),.22);",
    "  if(uPW>.01)d=smin(d,puddle(p),.16+.12*uPW);",
    "  if(uSwell>.01){float sw=(length(p/vec3(1.,.55,1.)-vec3(0.,.02,0.))-.62*uSwell)*.55;d=smin(d,sw,.3);}",
    "  return d;}",
    "",
    "vec3 calcN(vec3 p,float t){vec2 e=vec2(1.,-1.)*max(.0009*(1.+t*.15),1.3*t/(uRes.y*uFocal));",
    "  return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}",
    "",
    "float bar(float x,float c,float w){return 1.-smoothstep(w,w+.16,abs(x-c));}",
    "/* studio probe: bright floor bounce with a horizon glow, strip lights, dark ceiling with a soft box */",
    "vec3 env(vec3 d){",
    "  float h=d.y;",
    "  float az=atan(d.z,d.x);",
    "  vec3 low=vec3(mix(.015,.22,smoothstep(-.75,-.04,h)))*(.75+.25*sin(az*2.+.6));",
    "  vec3 up=vec3(.012)+vec3(.30)*exp(-pow(max(h,0.)/.2,2.));",
    "  vec3 c=mix(low,up,smoothstep(-.06,.03,h));",
    "  float strips=(bar(d.x,-.72,.05)+bar(d.x,.78,.04)+bar(d.z,-.62,.05)*.7)*smoothstep(-.5,-.2,h)*(1.-smoothstep(.35,.55,h));",
    "  c+=vec3(3.0)*strips;",
    "  c+=vec3(2.2)*smoothstep(.55,.85,d.z)*smoothstep(-.1,.12,h)*(1.-smoothstep(.35,.6,h))*(1.-smoothstep(.5,1.,abs(d.x-.1)));",
    "  c*=mix(1.,.3,smoothstep(.55,.9,-d.z)*smoothstep(-.05,.1,h));",
    "  c*=mix(.35,1.,smoothstep(-.35,.1,h)+smoothstep(.2,.6,h));",
    "  float top=smoothstep(.58,.68,h)*(1.-smoothstep(.82,.92,h))*(1.-smoothstep(.5,1.1,abs(d.x)));",
    "  c+=vec3(.9)*top;",
    "  return c;}",
    "",
    "float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}",
    "",
    "float softShadow(vec3 ro,vec3 rd){",
    "  float res=1.;float t=.05;",
    "  for(int i=0;i<30;i++){float h=map(ro+rd*t);res=min(res,7.*h/t);t+=clamp(h,.04,.5);if(res<.002||t>7.)break;}",
    "  return clamp(res,0.,1.);}",
    "",
    "vec3 wallCol(vec2 uv){return vec3(.90,.895,.885)-.06*smoothstep(.0,.9,length(uv*vec2(.8,1.)));}",
    "",
    "vec3 shade(vec3 ro,vec3 rd,float t,vec3 L){",
    "  vec3 p=ro+rd*t;vec3 n=calcN(p,t);",
    "  n=normalize(n+.05*vec3(sin(p.y*2.6+p.x*1.3+p.z),0.,sin(p.y*2.1-p.z*1.7+p.x*.8))*smoothstep(.15,.6,p.y));",
    "  vec3 r=reflect(rd,n);",
    "  float ndv=max(dot(-rd,n),0.);",
    "  float fr=pow(1.-ndv,3.);",
    "  float F=.22+.78*fr;",
    "  float ao=clamp(.45+.55*map(p+n*.16)/.16,0.,1.);",
    "  vec3 refl=env(r)*mix(.5,1.,ao)*(1.+1.4*exp(-p.y*1.6));",
    "  float sp=pow(max(dot(r,L),0.),160.)*2.2+pow(max(dot(r,normalize(vec3(.6,.5,.7))),0.),60.)*.35;",
    "  vec3 c=vec3(.004)+refl*F*1.25+vec3(sp)*(.25+.75*fr);",
    "  c+=vec3(.015)*max(dot(n,L),0.);",
    "  return c;}",
    "",
    "void main(){",
    "  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;",
    "  uv.y-=uShift;",
    "  vec3 ro=vec3(0.,1.75,6.7);vec3 ta=vec3(0.,1.12,0.);",
    "  vec3 ww=normalize(ta-ro);vec3 uu=normalize(cross(ww,vec3(0.,1.,0.)));vec3 vv=cross(uu,ww);",
    "  vec3 rd=normalize(uv.x*uu+uv.y*vv+uFocal*ww);",
    "  vec3 L=normalize(vec3(-.45,1.,.42));",
    "  vec3 col;",
    "  vec3 wall=wallCol(uv);",
    "  float tf=rd.y<-.0005?-ro.y/rd.y:1e5;",
    "  float fog=1.-exp(-tf*.085);",
    "  vec3 floorC=vec3(.86,.855,.845);",
    "  col=wall;",
    "  if(tf<1e4){",
    "    vec3 fp=ro+rd*tf;",
    "    float g=1.-.09*smoothstep(1.,10.,length(fp.xz));",
    "    vec3 fc=floorC*g;",
    "    if(length(fp.xz)<5.2){",
    "      float sh=softShadow(fp,L);",
    "      float ct=smoothstep(0.,.9,map(fp+vec3(0.,.12,0.)));",
    "      fc*=mix(.50,1.,sh)*mix(.55,1.,ct);",
    "    }",
    "    col=mix(fc,wall,fog);",
    "  }",
    "  vec3 oc=ro-vec3(0.,1.4,0.);float b=dot(oc,rd);float cc=dot(oc,oc)-9.6;float disc=b*b-cc;",
    "  if(disc>0.){",
    "    float sq=sqrt(disc);float t=max(-b-sq,0.);float tmax=-b+sq;",
    "    float px=1./(uRes.y*uFocal);",
    "    float hit=-1.;float md=1e9;float tb=t;",
    "    for(int i=0;i<130;i++){",
    "      float h=map(ro+rd*t);",
    "      float rr=h/t;if(rr<md){md=rr;tb=t;}",
    "      if(h<.3*px*t){hit=t;break;}",
    "      t+=h*.7;",
    "      if(t>tmax)break;",
    "    }",
    "    float a=0.;",
    "    if(hit>0.){a=1.;tb=hit;}else{a=1.-smoothstep(.15*px,1.3*px,md);}",
    "    if(a>.002)col=mix(col,shade(ro,rd,tb,L),a);",
    "  }",
    "  col=pow(col,vec3(.4545));",
    "  vec2 q=gl_FragCoord.xy/uRes;",
    "  col*=1.-.10*pow(length(q-.5)*1.25,2.2);",
    "  gl_FragColor=vec4(col,1.);",
    "}"
  ].join('\n');

  var HOLD = 3.0, MELT = 2.4, PUD = 1.7, RISE = 2.7;
  var T = HOLD + MELT + PUD + RISE; // 9.8s per form
  var WRAP = Math.PI * 20; // all shader frequencies are multiples of 0.1 rad/s, so this wrap is seamless
  var NAMES = ['AXIS TOWER', 'CANTILEVER VILLA', 'TERRACE BLOCK'];

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { x = clamp(x); return x * x * (3 - 2 * x); }

  function state(t) {
    var cyc = Math.floor(t / T);
    var tau = t - cyc * T;
    var s = { a: cyc % 3, b: (cyc + 1) % 3, eA: 0, eB: 1, pw: 0, rip: 0, swell: 0, phase: 'hold', cur: cyc % 3 };
    var u;
    if (tau < HOLD) return s;
    tau -= HOLD;
    if (tau < MELT) {
      u = tau / MELT;
      s.phase = 'melt';
      s.eA = ease(u);
      s.pw = ease((u - 0.3) / 0.7);
      s.rip = 0.5 * s.pw;
      return s;
    }
    tau -= MELT;
    if (tau < PUD) {
      u = tau / PUD;
      s.phase = 'puddle';
      s.eA = 1; s.pw = 1;
      s.rip = 0.55 + 0.45 * Math.sin(u * Math.PI);
      s.swell = Math.pow(Math.sin(u * Math.PI * 0.5), 2) * 0.9;
      return s;
    }
    tau -= PUD;
    u = tau / RISE;
    s.phase = 'rise';
    s.eA = 1;
    s.eB = 1 - ease(u * 1.04);
    s.pw = 1 - ease((u - 0.5) / 0.5);
    s.rip = 0.7 * (1 - u);
    s.swell = 0.9 * (1 - ease(u * 1.6));
    s.cur = s.b;
    return s;
  }

  M.initHero = function (canvas, opts) {
    opts = opts || {};
    var gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve }) ||
             canvas.getContext('experimental-webgl');
    if (!gl) return null;

    function sh(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { var e = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error(e); }
      return s;
    }
    var vs, fs, prog, buf;
    try {
      vs = sh(gl.VERTEX_SHADER, VS);
      fs = sh(gl.FRAGMENT_SHADER, FS);
      prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (err) {
      return null;
    }
    gl.useProgram(prog);
    buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    var bvs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    var bfs = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,v+vec2(-.25,-.25)*d)+texture2D(t,v+vec2(.25,-.25)*d)+texture2D(t,v+vec2(-.25,.25)*d)+texture2D(t,v+vec2(.25,.25)*d);gl_FragColor=vec4(c.rgb*.25,1.);}';
    var bprog = gl.createProgram();
    var bvsS = sh(gl.VERTEX_SHADER, bvs), bfsS = sh(gl.FRAGMENT_SHADER, bfs);
    gl.attachShader(bprog, bvsS); gl.attachShader(bprog, bfsS);
    gl.bindAttribLocation(bprog, 0, 'p');
    gl.linkProgram(bprog);
    var bU = { t: gl.getUniformLocation(bprog, 't'), d: gl.getUniformLocation(bprog, 'd') };
    var tex = gl.createTexture(), fbo = gl.createFramebuffer(), iw = 0, ih = 0;
    var U = {};
    ['uRes', 'uTW', 'uA', 'uB', 'uPW', 'uRip', 'uSwell', 'uShift', 'uFocal', 'uAng'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

    var clock = opts.startAt || 0;
    var paused = false;
    var frozen = opts.freezeAt != null;
    if (frozen) clock = opts.freezeAt;
    var LEVELS = [2, 1.6, 1.3, 1, 0.8, 0.7], lvl = 0;
    var dprCap = Math.min(window.devicePixelRatio || 1, 1.5);
    var scale = dprCap;
    var avg = 16, slow = 0, fast = 0;
    var cssW = 1, cssH = 1;
    var lastPhase = '';
    var dirty = true;
    var self = { active: false, isStatic: !!opts.isStatic };

    function resize() {
      var r = canvas.getBoundingClientRect();
      cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
      var S = LEVELS[lvl];
      scale = Math.min(dprCap, S);
      var w = Math.max(2, Math.round(cssW * scale)), h = Math.max(2, Math.round(cssH * scale));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      var nw = Math.max(2, Math.min(4096, Math.round(cssW * S))), nh = Math.max(2, Math.min(4096, Math.round(cssH * S)));
      if (nw !== iw || nh !== ih) {
        iw = nw; ih = nh;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, iw, ih, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      dirty = true;
    }

    function draw() {
      var tw = clock % WRAP;
      var st = state(clock);
      var aspect = iw / ih;
      var port = aspect < 0.9;
      var F = port ? [1.05, 0.62, 0.66] : [1.25, 1.5, 1.45];
      var SH = port ? [-0.12, -0.14, -0.14] : [0, -0.02, -0.02];
      var fa = F[st.a], fb = F[st.b], sa = SH[st.a], sb = SH[st.b];
      var mix = 0;
      if (st.phase !== 'hold') {
        var tau = (clock % T) - HOLD;
        mix = ease(tau / (MELT + PUD + RISE));
      }
      var focal = fa + (fb - fa) * mix;
      var shift = sa + (sb - sa) * mix;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, iw, ih);
      gl.useProgram(prog);
      gl.uniform2f(U.uRes, iw, ih);
      gl.uniform1f(U.uTW, tw);
      gl.uniform2f(U.uA, st.a, st.eA);
      gl.uniform2f(U.uB, st.b, st.eB);
      gl.uniform1f(U.uPW, st.pw);
      gl.uniform1f(U.uRip, st.rip);
      gl.uniform1f(U.uSwell, st.swell);
      gl.uniform1f(U.uShift, shift);
      gl.uniform1f(U.uFocal, focal);
      gl.uniform1f(U.uAng, 0.55 + 0.35 * Math.sin(tw * 0.1 * 1.0) + 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(bprog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(bU.t, 0);
      gl.uniform2f(bU.d, 1 / canvas.width, 1 / canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(prog);
      var label = st.phase === 'hold' ? 'FORM 0' + (st.cur + 1) + ' / 03 \u2014 ' + NAMES[st.cur] : 'RESHAPING';
      if (label !== lastPhase) { lastPhase = label; if (opts.onLabel) opts.onLabel(label, st); }
    }

    self.tick = function (dt) {
      if (!frozen && !paused && !self.isStatic) clock += dt;
      if ((self.isStatic || frozen) && !dirty) return;
      draw();
      dirty = false;
      /* adapt render resolution to keep the loop smooth on slow GPUs */
      if (!self.isStatic && !frozen) {
        avg = avg * 0.92 + dt * 1000 * 0.08;
        if (avg > 30) { slow++; fast = 0; } else if (avg < 15) { fast++; slow = 0; } else { slow = fast = 0; }
        if (slow > 20 && lvl < LEVELS.length - 1) { lvl++; slow = 0; avg = 20; resize(); }
        else if (fast > 240 && lvl > 0) { lvl--; fast = 0; resize(); }
      }
    };

    var ro = new ResizeObserver(function () { resize(); if (self.isStatic) { self.active = true; M.loop.kick(); } });
    ro.observe(canvas);
    resize();

    self.setPaused = function (p) { paused = p; };
    self.isPaused = function () { return paused; };
    self.setStatic = function (v) { self.isStatic = v; if (v) { clock = 1.0; } dirty = true; };
    self.redraw = function () { dirty = true; };
    self.time = function () { return clock; };
    self.setTime = function (t) { clock = t; dirty = true; };

    function onLost(e) { e.preventDefault(); self.active = false; }
    function onRestored() { location.reload(); }
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    self.dispose = function () {
      self.active = false;
      M.loop.remove(self);
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      try {
        gl.deleteBuffer(buf); gl.deleteTexture(tex); gl.deleteFramebuffer(fbo); gl.deleteProgram(bprog); gl.deleteShader(bvsS); gl.deleteShader(bfsS); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
        var ext = gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext();
      } catch (e) { /* noop */ }
    };

    M.loop.add(self);
    return self;
  };
})();
