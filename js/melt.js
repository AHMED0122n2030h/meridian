/* MERIDIAN hero: raymarched signed-distance scene in a WebGL fragment shader.
   Three architectural forms share one material and one studio. They melt with a
   smooth-union (metaball style) puddle, ripples and a swell, then rise as the
   next form. Nothing is faded or scaled as an image: the geometry itself deforms. */
(function () {
  var M = (window.Meridian = window.Meridian || {});

  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

  var FS = [
    'precision highp float;',
    'uniform vec2 uRes;uniform float uTW;uniform vec2 uA;uniform vec2 uB;',
    'uniform float uPW;uniform float uRip;uniform float uSwell;uniform float uShift;uniform float uFocal;uniform float uAng;',

    'float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}',
    'float sdBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}',
    'vec3 rotY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}',

    /* form 0: slender tower with a crown and floor-band grooves */
    'float sdTower(vec3 p){',
    '  float d=sdBox(p-vec3(0.,1.3,0.),vec3(.30,1.3,.30),.015);',
    '  d=min(d,sdBox(p-vec3(0.,2.66,0.),vec3(.20,.08,.20),.012));',
    '  d=min(d,sdBox(p-vec3(0.,.06,0.),vec3(.40,.06,.40),.02));',
    '  d+=.006*smoothstep(.38,.5,abs(fract(p.y*5.)-.5))*step(.12,p.y)*step(p.y,2.58);',
    '  return d;}',
    /* form 1: low villa with a cantilevered upper volume */
    'float sdVilla(vec3 p){',
    '  float d=sdBox(p-vec3(0.,.07,0.),vec3(1.45,.07,.80),.015);',
    '  d=min(d,sdBox(p-vec3(-.45,.46,-.05),vec3(.85,.32,.52),.018));',
    '  d=min(d,sdBox(p-vec3(.38,1.0,.02),vec3(1.30,.22,.50),.018));',
    '  d=min(d,sdBox(p-vec3(.38,1.27,.02),vec3(1.38,.045,.58),.01));',
    '  d=max(d,-sdBox(p-vec3(-.45,.52,.60),vec3(.52,.12,.12),.01));',
    '  return d;}',
    /* form 2: stepped terraced block */
    'float sdTerrace(vec3 p){',
    '  float d=sdBox(p-vec3(0.,.17,0.),vec3(1.50,.17,.90),.015);',
    '  d=min(d,sdBox(p-vec3(.10,.55,-.10),vec3(1.22,.21,.74),.015));',
    '  d=min(d,sdBox(p-vec3(.22,.97,-.22),vec3(.92,.21,.58),.015));',
    '  d=min(d,sdBox(p-vec3(.34,1.39,-.34),vec3(.62,.21,.42),.015));',
    '  d=min(d,sdBox(p-vec3(.46,1.73,-.44),vec3(.30,.13,.26),.012));',
    '  return d;}',

    'float formD(float i,vec3 q){if(i<.5)return sdTower(q);if(i<1.5)return sdVilla(q);return sdTerrace(q);}',
    'float formF(float i){if(i<.5)return .40;if(i<1.5)return 1.5;return 1.5;}',

    /* a form under melt amount e: squashed toward the floor, spread, wobbling */
    'float meltForm(vec3 p,float i,float e){',
    '  float f=formF(i);',
    '  float w=mix(1.,.95/f,e);',
    '  float s=mix(1.,.018,e);',
    '  float act=e*(1.-e)*4.;',
    '  vec3 q=p;',
    '  q.x+=sin(p.y*4.+uTW*3.)*.11*act;',
    '  q.z+=cos(p.y*3.-uTW*2.)*.09*act;',
    '  q.xz/=w;q.y/=s;',
    '  float d=formD(i,q)*max(min(w,s),.28);',
    '  d=max(d,length(p.xz)-mix(6.,.85,smoothstep(.55,1.,e)));',
    '  d=max(d,length(p.xz)-f*max(w,1.)*1.45-.06);',
    '  d=max(d,p.y-2.8*s-.05);',
    '  return d;}',

    'float puddle(vec3 p){',
    '  float rad=length(p.xz);float th=atan(p.z,p.x);',
    '  float R=uPW*(1.18+.10*sin(3.*th+uTW*.7)+.07*sin(5.*th-uTW)+.05*uRip*sin(2.*th+uTW*2.));',
    '  float hh=.03+.035*uPW;',
    '  float y=p.y-hh-uRip*.055*sin(rad*9.-uTW*3.)*exp(-rad*.8)*smoothstep(0.,.3,uPW);',
    '  float rr=.04;',
    '  vec2 dd=vec2(rad-R+rr,abs(y)-hh+rr);',
    '  return (min(max(dd.x,dd.y),0.)+length(max(dd,0.))-rr)*.8;}',

    'float map(vec3 p0){',
    '  vec3 p=rotY(p0,uAng);',
    '  float d=10.;',
    '  if(uA.y<.999)d=meltForm(p,uA.x,uA.y);',
    '  if(uB.y<.999)d=smin(d,meltForm(p,uB.x,uB.y),.22);',
    '  if(uPW>.01)d=smin(d,puddle(p),.16+.12*uPW);',
    '  if(uSwell>.01){float sw=(length(p/vec3(1.,.55,1.)-vec3(0.,.02,0.))-.62*uSwell)*.55;d=smin(d,sw,.3);}',
    '  return d;}',

    'vec3 calcN(vec3 p){vec2 e=vec2(1.,-1.)*.0015;',
    '  return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}',

    'float bar(float x,float c,float w){return 1.-smoothstep(w,w+.05,abs(x-c));}',
    /* studio environment: dark overhead, bright floor bounce, strip lights */
    'vec3 env(vec3 d){',
    '  float h=d.y;',
    '  vec3 c=mix(vec3(.34),vec3(.012),smoothstep(-.35,.05,h));',
    '  float top=smoothstep(.55,.66,h)*(1.-smoothstep(.80,.9,h))*(1.-smoothstep(.55,1.15,abs(d.x)));',
    '  c+=vec3(2.1)*top;',
    '  float side=(bar(d.x,-.78,.07)+bar(d.x,.80,.05))*smoothstep(.02,.2,h)*(1.-smoothstep(.45,.6,h));',
    '  c+=vec3(1.5)*side;',
    '  c+=vec3(.9)*bar(d.z,-.55,.10)*smoothstep(.05,.2,h)*(1.-smoothstep(.3,.45,h))*.5;',
    '  return c;}',

    'float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',

    'float softShadow(vec3 ro,vec3 rd){',
    '  float res=1.;float t=.05;',
    '  for(int i=0;i<30;i++){float h=map(ro+rd*t);res=min(res,7.*h/t);t+=clamp(h,.04,.5);if(res<.002||t>7.)break;}',
    '  return clamp(res,0.,1.);}',

    'vec3 wallCol(vec2 uv){return vec3(.90,.895,.885)-.06*smoothstep(.0,.9,length(uv*vec2(.8,1.)));}',

    'void main(){',
    '  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;',
    '  uv.y-=uShift;',
    '  vec3 ro=vec3(0.,1.95,7.3);vec3 ta=vec3(0.,1.05,0.);',
    '  vec3 ww=normalize(ta-ro);vec3 uu=normalize(cross(ww,vec3(0.,1.,0.)));vec3 vv=cross(uu,ww);',
    '  vec3 rd=normalize(uv.x*uu+uv.y*vv+uFocal*ww);',
    '  vec3 L=normalize(vec3(-.45,1.,.42));',
    '  vec3 col;',
    '  vec3 wall=wallCol(uv);',
    '  float tf=rd.y<-.0005?-ro.y/rd.y:1e5;',
    '  float fog=1.-exp(-tf*.085);',
    '  vec3 floorC=vec3(.86,.855,.845);',
    '  col=wall;',
    '  if(tf<1e4){',
    '    vec3 fp=ro+rd*tf;',
    '    float g=1.-.09*smoothstep(1.,10.,length(fp.xz));',
    '    vec3 fc=floorC*g;',
    '    if(length(fp.xz)<5.2){',
    '      float sh=softShadow(fp,L);',
    '      float ct=smoothstep(0.,.9,map(fp+vec3(0.,.12,0.)));',
    '      fc*=mix(.50,1.,sh)*mix(.55,1.,ct);',
    '    }',
    '    col=mix(fc,wall,fog);',
    '  }',
    /* bounding sphere for the object */
    '  vec3 oc=ro-vec3(0.,1.3,0.);float b=dot(oc,rd);float cc=dot(oc,oc)-8.4;float disc=b*b-cc;',
    '  if(disc>0.){',
    '    float sq=sqrt(disc);float t=max(-b-sq,0.);float tmax=-b+sq;',
    '    float hit=-1.;',
    '    for(int i=0;i<84;i++){',
    '      vec3 pp=ro+rd*t;float h=map(pp);',
    '      if(h<.0012*t){hit=t;break;}',
    '      t+=h*.9;',
    '      if(t>tmax)break;',
    '    }',
    '    if(hit>0.){',
    '      vec3 p=ro+rd*hit;vec3 n=calcN(p);',
    '      vec3 r=reflect(rd,n);',
    '      float ndv=max(dot(-rd,n),0.);',
    '      float fr=pow(1.-ndv,4.);',
    '      float F=.045+.955*fr;',
    '      float ao=clamp(.5+.5*map(p+n*.18)/.18,0.,1.);',
    '      vec3 refl=env(r)*mix(.55,1.,ao);',
    '      float sp=pow(max(dot(r,L),0.),90.)*1.2;',
    '      vec3 c=vec3(.012)+refl*F*1.05+vec3(sp)*.6;',
    '      c+=vec3(.02)*max(dot(n,L),0.);',
    '      col=c;',
    '    }',
    '  }',
    '  col=pow(col,vec3(.4545));',
    '  vec2 q=gl_FragCoord.xy/uRes;',
    '  col*=1.-.10*pow(length(q-.5)*1.25,2.2);',
    '  col+=(hash(gl_FragCoord.xy+fract(uTW))-.5)/190.;',
    '  gl_FragColor=vec4(col,1.);',
    '}'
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

    var U = {};
    ['uRes', 'uTW', 'uA', 'uB', 'uPW', 'uRip', 'uSwell', 'uShift', 'uFocal', 'uAng'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

    var clock = opts.startAt || 0;
    var paused = false;
    var frozen = opts.freezeAt != null;
    if (frozen) clock = opts.freezeAt;
    var scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.85;
    var maxScale = Math.min(window.devicePixelRatio || 1, 1.5);
    var avg = 16, slow = 0, fast = 0;
    var cssW = 1, cssH = 1;
    var lastPhase = '';
    var dirty = true;
    var self = { active: false, isStatic: !!opts.isStatic };

    function resize() {
      var r = canvas.getBoundingClientRect();
      cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
      var w = Math.max(2, Math.round(cssW * scale)), h = Math.max(2, Math.round(cssH * scale));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      dirty = true;
    }

    function draw() {
      var tw = clock % WRAP;
      var st = state(clock);
      var aspect = canvas.width / canvas.height;
      var focal = 1.72 * Math.min(1, Math.max(0.5, aspect / 1.15));
      var shift = aspect < 0.9 ? -0.09 : 0.0;
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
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
        if (slow > 20 && scale > 0.45) { scale = Math.max(0.45, scale * 0.82); slow = 0; avg = 20; resize(); }
        else if (fast > 240 && scale < maxScale * 0.95) { scale = Math.min(maxScale, scale * 1.12); fast = 0; resize(); }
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
        gl.deleteBuffer(buf); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
        var ext = gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext();
      } catch (e) { /* noop */ }
    };

    M.loop.add(self);
    return self;
  };
})();
