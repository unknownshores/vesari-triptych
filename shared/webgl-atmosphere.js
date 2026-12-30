/* ==========================================================================
   Unknown Shores — Real WebGL Atmospheric Backdrops
   Synthesized directly from Unknown Shores' `journey-weather-v5.js` storm engine
   and Brian's 288-Pen CodePen archive:
     - `storm-sky`        -> Unknown Shores WebGL FBM storm clouds + lightning + mist
     - `planar-threshold` -> Storm sky dissolving into warm Silent Dark mist + dust + watching eyes
     - `candle-sanctuary` -> `John Dee's Candlelight` procedural WebGL altar flames + incense smoke
   ========================================================================== */
(function () {
  "use strict";

  const VERT = `attribute vec2 xy; void main() { gl_Position = vec4(xy, 0.0, 1.0); }`;

  /* MODE 1: Unknown Shores Storm Sky (ported directly from journey-weather-v5.js) */
  const FRAG_STORM = `
    precision mediump float;
    uniform vec2 uRes;
    uniform float uTime;
    uniform float uFlash;
    uniform float uOriginX;

    float hash(vec2 p) {
      p = fract(p * vec2(0.1031, 0.11369));
      p += dot(p, p.yx + 19.19);
      return fract((p.x + p.y) * p.x);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    float fbm(vec2 p) {
      float s = 0.0, a = 0.52;
      mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
      for (int i = 0; i < 5; i++) {
        s += noise(p) * a;
        p = m * p * 2.03 + vec2(11.0, 7.0);
        a *= 0.51;
      }
      return s;
    }
    void main() {
      vec2 st = gl_FragCoord.xy / uRes;
      float aspect = uRes.x / max(1.0, uRes.y);
      vec2 p = vec2((st.x - 0.5) * aspect, st.y - 0.48);
      float tm = uTime * 0.055;
      vec2 flow = vec2(fbm(p * 1.35 + vec2(tm * 0.36, tm * 0.11)),
                       fbm(p * 1.35 + vec2(7.0 - tm * 0.20, 4.0)));
      float rear  = fbm(p * 2.8 + flow * 1.5 + vec2(-tm * 0.62, 0.0));
      float front = fbm(p * 4.6 + flow * 2.2 + vec2(-tm * 0.88, tm * 0.06));
      float wisps = fbm(p * 8.1 + vec2(-tm * 1.20, tm * 0.15) + flow);
      float density = smoothstep(0.27, 0.77, rear * 0.55 + front * 0.45 + (0.48 - st.y) * 0.15);
      float ridges  = smoothstep(0.26, 0.81, rear * 0.72 + wisps * 0.28);
      float soft    = smoothstep(0.15, 0.85, front);

      vec3 base = mix(vec3(0.025, 0.052, 0.088), vec3(0.125, 0.168, 0.232), ridges);
      vec3 c = mix(base, vec3(0.30, 0.36, 0.45), density * soft * 0.68);
      c *= 0.64 + 0.42 * (1.0 - st.y * 0.72);

      // Subtle warm pelagic horizon glow
      c += vec3(0.08, 0.11, 0.14) * exp(-pow((st.y - 0.12) * 3.2, 2.0)) * 0.45;

      // Real volumetric cloud lightning plume
      float plume = exp(-pow((st.x - uOriginX) * 2.65, 2.0) - pow((st.y - 0.58) * 2.8, 2.0));
      float lit = uFlash * plume * (0.14 + (0.85 * density + 0.25 * wisps));
      c += vec3(0.55, 0.68, 0.90) * lit;

      gl_FragColor = vec4(c, 1.0);
    }
  `;

  /* MODE 2: The Silent Dark — Planar Threshold (Storm -> Warm Amethyst-Gold Stillness) */
  const FRAG_SILENT = `
    precision mediump float;
    uniform vec2 uRes;
    uniform float uTime;
    uniform float uDepth;    // 0.0 = waking outer storm, 1.0 = deep Silent Dark
    uniform float uFlash;
    uniform float uOriginX;

    float hash(vec2 p) {
      p = fract(p * vec2(0.1031, 0.11369));
      p += dot(p, p.yx + 19.19);
      return fract((p.x + p.y) * p.x);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    float fbm(vec2 p) {
      float s = 0.0, a = 0.52;
      mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
      for (int i = 0; i < 5; i++) {
        s += noise(p) * a;
        p = m * p * 2.03 + vec2(11.0, 7.0);
        a *= 0.51;
      }
      return s;
    }

    void main() {
      vec2 st = gl_FragCoord.xy / uRes;
      float aspect = uRes.x / max(1.0, uRes.y);
      vec2 p = vec2((st.x - 0.5) * aspect, st.y - 0.5);

      // Smooth, clearly perceptible rolling planar mist (gently deepens without ever freezing)
      float speed = mix(0.18, 0.11, uDepth);
      float tm = uTime * speed;

      vec2 flow = vec2(fbm(p * 1.4 + vec2(tm * 0.55, tm * 0.22)),
                       fbm(p * 1.4 + vec2(5.2 - tm * 0.38, 3.1 + tm * 0.16)));
      float n1 = fbm(p * 2.6 + flow * 1.55 + vec2(-tm * 0.78, tm * 0.14));
      float n2 = fbm(p * 4.8 + flow * 1.95 + vec2(-tm * 1.05, -tm * 0.18));

      // Waking storm palette (pelagic slate + teal lightning)
      vec3 stormBase = mix(vec3(0.024, 0.052, 0.088), vec3(0.13, 0.21, 0.29), smoothstep(0.24, 0.80, n1));
      stormBase = mix(stormBase, vec3(0.28, 0.38, 0.48), smoothstep(0.20, 0.84, n2) * 0.60);
      float plume = exp(-pow((st.x - uOriginX) * 2.4, 2.0) - pow((st.y - 0.55) * 2.5, 2.0));
      stormBase += vec3(0.48, 0.72, 0.88) * uFlash * plume * (0.25 + 0.85 * n1);

      // Silent Dark sanctuary palette (velvet obsidian + dream violet + warm lantern amber)
      vec3 darkBase = mix(vec3(0.030, 0.020, 0.052), vec3(0.15, 0.082, 0.225), smoothstep(0.24, 0.82, n1));
      float emberPocket = smoothstep(0.40, 0.84, n2) * exp(-length(p * vec2(0.82, 1.02)) * 1.25);
      darkBase += vec3(0.44, 0.25, 0.10) * emberPocket * 0.72;
      darkBase += vec3(0.28, 0.15, 0.40) * smoothstep(0.32, 0.84, n1) * 0.42;
      // Warm distant violet-amber planar pulse inside the Silent Dark
      darkBase += vec3(0.56, 0.34, 0.68) * uFlash * plume * (0.18 + 0.65 * n2) * 0.65;

      // Organic luminance-field dissolve across the veil
      float veilNoise = fbm(p * 2.1 + vec2(3.4 + tm * 0.18, 1.9));
      float blend = smoothstep(veilNoise - 0.24, veilNoise + 0.24, uDepth * 1.22 - 0.06);
      vec3 col = mix(stormBase, darkBase, blend);

      // Subtle threshold gold seam right along the dissolve frontier
      float seam = exp(-pow((uDepth * 1.22 - 0.06 - veilNoise) * 7.0, 2.0)) * (0.35 + 0.65 * sin(uDepth * 3.14159));
      col += vec3(0.88, 0.65, 0.32) * seam * 0.24;

      // Warm bottom hearth vignette
      col *= 0.78 + 0.28 * (1.0 - length(st - vec2(0.5, 0.45)) * 0.7);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  /* MODE 3: The Goddess Vesari — `John Dee's Candlelight` Dual Altar Flames + Volumetric Incense */
  const FRAG_CANDLE = `
    precision highp float;
    uniform vec2 uRes;
    uniform float uTime;
    uniform float uScroll;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    float fbm(vec2 p) {
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = p * 2.03 + 13.7;
        a *= 0.5;
      }
      return v;
    }

    /* Exact four-stage heat ramp from John Dee's Candlelight */
    vec3 flameRamp(float t) {
      vec3 red    = vec3(1.000, 0.145, 0.075);
      vec3 orange = vec3(0.960, 0.376, 0.082);
      vec3 yellow = vec3(0.996, 0.714, 0.271);
      vec3 white  = vec3(1.000, 0.980, 0.920);
      vec3 c = mix(red, orange, smoothstep(0.05, 0.35, t));
      c = mix(c, yellow, smoothstep(0.30, 0.65, t));
      c = mix(c, white,  smoothstep(0.62, 0.95, t));
      return c;
    }

    vec3 renderCandle(vec2 uv, float aspect, vec2 pos, float scale, float seed) {
      float x = (uv.x - pos.x) * aspect / scale;
      float y = (uv.y - pos.y) / scale;

      float flick = 0.84 + 0.32 * fbm(vec2(uTime * 2.5 + seed, 11.1 + seed));
      float FLAME_H = 0.55;
      float fy = y / FLAME_H;

      float lean = (fbm(vec2(uTime * 0.85 + seed, 3.7)) - 0.5) * 0.22 * fy * fy;
      float fx = x - lean;
      fx += (noise(vec2(x * 9.0, y * 7.0 - uTime * 2.2 + seed)) - 0.5) * 0.05 * fy;

      float w = 0.23 * pow(max(fy, 0.0) + 0.03, 0.4) * pow(max(1.0 - fy, 0.0), 1.15);
      float d = abs(fx) / max(w, 1e-4);

      float inFlame = step(0.0, fy) * (1.0 - step(1.0, fy));
      float body = (1.0 - smoothstep(0.55, 1.0, d))
                 * smoothstep(0.0, 0.06, fy)
                 * (1.0 - smoothstep(0.90, 1.0, fy))
                 * inFlame;

      float hcurve = smoothstep(0.02, 0.16, fy) * (1.0 - smoothstep(0.40, 0.95, fy));
      float heat = pow(max(1.0 - d, 0.0), 1.6) * (0.35 + 0.65 * hcurve);

      vec3 col = vec3(0.0);
      float gd = length(vec2(x, (y - 0.16) * 0.85));
      col += vec3(0.95, 0.28, 0.12) * exp(-gd * 2.4) * 0.22 * flick;
      col += vec3(1.00, 0.56, 0.20) * exp(-gd * 6.0) * 0.18 * flick;
      col += flameRamp(heat) * body * flick * 1.15;

      /* Blue oxygen-rich combustion zone at the base */
      float bb = smoothstep(0.14, 0.02, fy) * smoothstep(1.25, 0.40, d) * inFlame;
      col += vec3(0.25, 0.45, 1.00) * bb * 0.35 * flick;

      /* Wax pillar silhouette softly beneath flame */
      float wax = (1.0 - smoothstep(0.09, 0.11, abs(x))) * step(y, -0.02) * smoothstep(-0.95, -0.04, y);
      col += vec3(0.24, 0.15, 0.09) * wax * (0.35 + 0.45 * exp((y + 0.02) * 3.5)) * flick;

      return col;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uRes;
      float aspect = uRes.x / max(1.0, uRes.y);
      vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

      /* Deep sanctuary velvet & wisteria incense smoke */
      float t = uTime * 0.045;
      vec2 drift = vec2(fbm(p * 1.6 + vec2(0.0, -t * 1.4)), fbm(p * 1.6 + vec2(4.2, -t * 1.1)));
      float smoke = fbm(p * 3.1 + drift * 1.35 + vec2(0.0, -t * 2.2));
      float smokeFine = fbm(p * 6.2 + drift * 1.6 + vec2(t * 0.4, -t * 3.0));

      vec3 col = mix(vec3(0.032, 0.016, 0.028), vec3(0.135, 0.042, 0.072), smoothstep(0.25, 0.85, smoke));
      col += vec3(0.16, 0.09, 0.24) * smoothstep(0.38, 0.88, smokeFine) * 0.42;
      col += vec3(0.22, 0.13, 0.05) * exp(-pow((uv.y - 0.18) * 2.5, 2.0)) * 0.35;

      /* Subtle flanking altar flames — quiet, framing the edges on wide viewports */
      float edgeScale = aspect > 1.1 ? 0.22 : 0.15;
      col += renderCandle(uv, aspect, vec2(0.065, 0.15), edgeScale, 0.0) * 0.82;
      col += renderCandle(uv, aspect, vec2(0.935, 0.15), edgeScale, 7.3) * 0.82;
      if (aspect > 1.25) {
        col += renderCandle(uv, aspect, vec2(0.115, 0.10), edgeScale * 0.72, 13.7) * 0.55;
        col += renderCandle(uv, aspect, vec2(0.885, 0.10), edgeScale * 0.72, 21.4) * 0.55;
      }

      col = col / (col + 0.92);
      col = pow(col, vec3(0.94));
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error("Atmosphere shader error:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  function createAtmosphere(opts) {
    const mode = opts.mode || "storm-sky";
    const bgCanvas = opts.bgCanvas;
    const fxCanvas = opts.fxCanvas; // 2D overlay for mist, drifting dust motes, and blinking eyes
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let paused = false;
    let elapsed = 4.6;
    let last = 0;
    let depth = typeof opts.initialDepth === "number" ? opts.initialDepth : 0.25;
    let targetDepth = depth;
    let flashStart = -99;
    let nextFlash = 2.6;
    let flashX = 0.58;
    let scrollNorm = 0;

    // WebGL setup (with automatic 2D atmospheric canvas fallback + context restore)
    let gl = null, prog = null, u = {};
    function setupGL() {
      try {
        const ctxGl = bgCanvas.getContext("webgl", { alpha: false, antialias: false });
        if (!ctxGl) {
          bgCanvas.style.opacity = "0";
          return false;
        }
        const fragSrc = mode === "planar-threshold" ? FRAG_SILENT : mode === "candle-sanctuary" ? FRAG_CANDLE : FRAG_STORM;
        const vs = compile(ctxGl, ctxGl.VERTEX_SHADER, VERT);
        const fs = compile(ctxGl, ctxGl.FRAGMENT_SHADER, fragSrc);
        if (!vs || !fs) {
          bgCanvas.style.opacity = "0";
          return false;
        }
        const p = ctxGl.createProgram();
        ctxGl.attachShader(p, vs);
        ctxGl.attachShader(p, fs);
        ctxGl.linkProgram(p);
        if (!ctxGl.getProgramParameter(p, ctxGl.LINK_STATUS)) {
          bgCanvas.style.opacity = "0";
          return false;
        }
        ctxGl.useProgram(p);
        const buf = ctxGl.createBuffer();
        ctxGl.bindBuffer(ctxGl.ARRAY_BUFFER, buf);
        ctxGl.bufferData(ctxGl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), ctxGl.STATIC_DRAW);
        const loc = ctxGl.getAttribLocation(p, "xy");
        ctxGl.enableVertexAttribArray(loc);
        ctxGl.vertexAttribPointer(loc, 2, ctxGl.FLOAT, false, 0, 0);
        const locs = {};
        for (const k of ["uRes", "uTime", "uFlash", "uOriginX", "uDepth", "uScroll"]) {
          locs[k] = ctxGl.getUniformLocation(p, k);
        }
        gl = ctxGl;
        prog = p;
        u = locs;
        bgCanvas.style.opacity = "1";
        gl.viewport(0, 0, bgCanvas.width, bgCanvas.height);
        return true;
      } catch (e) {
        gl = null;
        prog = null;
        bgCanvas.style.opacity = "0";
        return false;
      }
    }
    bgCanvas.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
      gl = null;
      prog = null;
      bgCanvas.style.opacity = "0";
    });
    bgCanvas.addEventListener("webglcontextrestored", () => {
      setupGL();
      resize();
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        last = 0;
        if (!gl || (gl.isContextLost && gl.isContextLost())) {
          setupGL();
          resize();
        }
      }
    });
    setupGL();

    // 2D atmospheric overlay (soft mist sprites + suspended golden motes + optional Silent Dark feline eyes)
    const ctx = fxCanvas ? fxCanvas.getContext("2d") : null;
    const mistSprite = document.createElement("canvas");
    mistSprite.width = mistSprite.height = 160;
    const sp = mistSprite.getContext("2d");
    for (let i = 0; i < 20; i++) {
      const a = i * 2.39996, r = (i % 7) * 4.0, x = 80 + Math.cos(a) * r, y = 80 + Math.sin(a) * r, sz = 28 + (i % 6) * 4;
      const g = sp.createRadialGradient(x, y, 1, x, y, sz);
      if (mode === "candle-sanctuary") {
        g.addColorStop(0, "rgba(218, 168, 128, 0.08)");
        g.addColorStop(0.45, "rgba(148, 102, 185, 0.04)");
        g.addColorStop(1, "rgba(90, 50, 120, 0)");
      } else {
        g.addColorStop(0, "rgba(182, 198, 219, 0.095)");
        g.addColorStop(0.45, "rgba(147, 170, 197, 0.048)");
        g.addColorStop(1, "rgba(110, 139, 171, 0)");
      }
      sp.fillStyle = g;
      sp.fillRect(x - sz, y - sz, sz * 2, sz * 2);
    }

    const fogParticles = Array.from({ length: 24 }, (_, i) => ({
      offset: i * 1.13,
      life: 16 + Math.random() * 12,
      x: Math.random() * 1.3 - 0.15,
      vel: 0.008 + Math.random() * 0.014,
      size: 0.16 + Math.random() * 0.24,
      tilt: Math.random() * Math.PI,
      amp: 0.03 + Math.random() * 0.05,
    }));

    const motes = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 2.0,
      vy: 0.005 + Math.random() * 0.014,
      vx: (Math.random() - 0.5) * 0.006,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.3,
    }));

    // Subtle watching amber feline eyes in the far margins of The Silent Dark ("Stare if you dare")
    const eyes = [
      { x: 0.036, y: 0.44, s: 1.0, nextBlink: 4.5, blinkAt: -9, phase: 0.4 },
      { x: 0.962, y: 0.48, s: 0.95, nextBlink: 7.4, blinkAt: -9, phase: 2.1 },
      { x: 0.042, y: 0.76, s: 0.9, nextBlink: 10.6, blinkAt: -9, phase: 4.0 },
    ];

    // Ephemeral secret particles (for Silent Dark offering)
    const secretSparks = [];

    function resize() {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const scale = Math.min(1, 1024 / w, 720 / h);
      bgCanvas.width = Math.max(1, Math.round(w * scale));
      bgCanvas.height = Math.max(1, Math.round(h * scale));
      if (gl) gl.viewport(0, 0, bgCanvas.width, bgCanvas.height);
      if (fxCanvas) {
        fxCanvas.width = w;
        fxCanvas.height = h;
      }
    }
    window.addEventListener("resize", resize, { passive: true });
    resize();

    function flashPulse(t) {
      if (mode === "candle-sanctuary" || mode === "planar-threshold") return 0;
      const d = t - flashStart;
      if (d < 0 || d > 0.85) return 0;
      return 0.69 * Math.exp(-Math.pow((d - 0.11) / 0.065, 2)) + 0.40 * Math.exp(-Math.pow((d - 0.42) / 0.15, 2));
    }

    function drawCatEyePair(c, px, py, scale, openAmt, alpha) {
      if (alpha < 0.02) return;
      c.save();
      c.translate(px, py);
      c.globalAlpha = alpha;
      const sep = 13 * scale;
      for (const dir of [-1, 1]) {
        c.save();
        c.translate(dir * sep, 0);
        c.scale(1, Math.max(0.06, openAmt));
        // Soft amber halo
        const g = c.createRadialGradient(0, 0, 1, 0, 0, 11 * scale);
        g.addColorStop(0, "rgba(252, 206, 110, 0.92)");
        g.addColorStop(0.45, "rgba(217, 152, 68, 0.35)");
        g.addColorStop(1, "rgba(217, 152, 68, 0)");
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, 11 * scale, 0, Math.PI * 2);
        c.fill();
        // Almond iris
        c.fillStyle = "#f5c469";
        c.beginPath();
        c.moveTo(-6 * scale, 0);
        c.quadraticCurveTo(0, -4.4 * scale, 6 * scale, 0);
        c.quadraticCurveTo(0, 4.4 * scale, -6 * scale, 0);
        c.fill();
        // Vertical slit pupil
        c.fillStyle = "#08060d";
        c.beginPath();
        c.ellipse(0, 0, 1.3 * scale, 3.6 * scale, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      c.restore();
    }

    function drawFallbackBackdrop(c, w, h, t, flash) {
      if (mode === "candle-sanctuary") {
        // Rich crimson-plum shrine + animated dual altar candles
        const bg = c.createRadialGradient(w * 0.5, h * 0.45, w * 0.04, w * 0.5, h * 0.45, Math.max(w, h) * 0.8);
        bg.addColorStop(0, "#2b0d1b");
        bg.addColorStop(0.55, "#15070e");
        bg.addColorStop(1, "#090307");
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        const flicker1 = 0.88 + 0.12 * Math.sin(t * 7.2) * Math.cos(t * 4.3);
        const flicker2 = 0.88 + 0.12 * Math.sin(t * 6.5 + 1.4) * Math.cos(t * 3.9);
        const candles = w > 760
          ? [{ x: w * 0.068, y: h * 0.72, fl: flicker1 }, { x: w * 0.932, y: h * 0.72, fl: flicker2 }]
          : [{ x: w * 0.12, y: h * 0.80, fl: flicker1 }];
        for (const cd of candles) {
          const halo = c.createRadialGradient(cd.x, cd.y - 30, 4, cd.x, cd.y - 30, 210 * cd.fl);
          halo.addColorStop(0, "rgba(255, 178, 86, 0.34)");
          halo.addColorStop(0.42, "rgba(196, 86, 36, 0.14)");
          halo.addColorStop(1, "rgba(120, 30, 20, 0)");
          c.fillStyle = halo;
          c.fillRect(cd.x - 240, cd.y - 260, 480, 480);

          // Wax pillar
          const wax = c.createLinearGradient(cd.x - 14, cd.y, cd.x + 14, cd.y);
          wax.addColorStop(0, "#3a251d");
          wax.addColorStop(0.45, "#7d5b44");
          wax.addColorStop(1, "#2a1813");
          c.fillStyle = wax;
          c.fillRect(cd.x - 13, cd.y, 26, h - cd.y);

          // Flame teardrop
          const sway = Math.sin(t * 4.2 + cd.x) * 3.5;
          const fl = c.createRadialGradient(cd.x + sway * 0.4, cd.y - 22, 2, cd.x + sway, cd.y - 28, 34 * cd.fl);
          fl.addColorStop(0, "rgba(255, 250, 224, 0.98)");
          fl.addColorStop(0.35, "rgba(255, 182, 74, 0.85)");
          fl.addColorStop(0.75, "rgba(218, 88, 28, 0.32)");
          fl.addColorStop(1, "rgba(180, 40, 10, 0)");
          c.fillStyle = fl;
          c.beginPath();
          c.ellipse(cd.x + sway, cd.y - 26, 14 * cd.fl, 32 * cd.fl, sway * 0.02, 0, Math.PI * 2);
          c.fill();
        }
      } else if (mode === "planar-threshold") {
        const bg = c.createRadialGradient(w * 0.5, h * 0.38, w * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
        bg.addColorStop(0, "#1d1433");
        bg.addColorStop(0.48, "#0f172a");
        bg.addColorStop(1, "#06060d");
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // Animated volumetric amethyst-amber mist plumes in 2D fallback
        for (let i = 0; i < 4; i++) {
          const cx = w * (0.2 + i * 0.22) + Math.sin(t * (0.28 + i * 0.07) + i * 1.9) * (w * 0.14);
          const cy = h * (0.3 + (i % 2) * 0.36) + Math.cos(t * (0.22 + i * 0.05) + i) * (h * 0.09);
          const r = Math.max(w, h) * (0.28 + (i % 3) * 0.06);
          const g = c.createRadialGradient(cx, cy, 8, cx, cy, r);
          if (i % 2 === 0) {
            g.addColorStop(0, "rgba(188, 128, 72, 0.18)");
            g.addColorStop(0.5, "rgba(122, 74, 178, 0.11)");
          } else {
            g.addColorStop(0, "rgba(96, 134, 178, 0.16)");
            g.addColorStop(0.5, "rgba(74, 52, 126, 0.10)");
          }
          g.addColorStop(1, "rgba(0, 0, 0, 0)");
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
        }
        if (flash > 0.02) {
          const fl = c.createRadialGradient(w * flashX, h * 0.42, 10, w * flashX, h * 0.42, w * 0.46);
          fl.addColorStop(0, `rgba(176, 152, 224, ${(flash * 0.34).toFixed(3)})`);
          fl.addColorStop(1, "rgba(90, 60, 140, 0)");
          c.fillStyle = fl;
          c.fillRect(0, 0, w, h);
        }
      } else {
        const bg = c.createRadialGradient(w * 0.5, h * 0.25, w * 0.04, w * 0.5, h * 0.45, Math.max(w, h) * 0.85);
        bg.addColorStop(0, "#1a2f44");
        bg.addColorStop(0.52, "#0c1b2a");
        bg.addColorStop(1, "#050d16");
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        if (flash > 0.02) {
          const fl = c.createRadialGradient(w * flashX, h * 0.35, 10, w * flashX, h * 0.35, w * 0.5);
          fl.addColorStop(0, `rgba(170, 206, 245, ${(flash * 0.38).toFixed(3)})`);
          fl.addColorStop(1, "rgba(100, 140, 190, 0)");
          c.fillStyle = fl;
          c.fillRect(0, 0, w, h);
        }
      }
    }

    function drawOverlay(t, dt, flash) {
      if (!ctx) return;
      const w = fxCanvas.width, h = fxCanvas.height;
      ctx.clearRect(0, 0, w, h);
      if (!gl || !prog) {
        drawFallbackBackdrop(ctx, w, h, t, flash);
      }

      // Drifting mist along bottom half
      const mistOpacity = mode === "storm-sky" ? 0.58 : mode === "planar-threshold" ? 0.62 : 0.36;
      for (const p of fogParticles) {
        const phase = ((t + p.offset) % p.life) / p.life;
        const alpha = Math.sin(phase * Math.PI) * (0.32 + p.amp * 1.5) * mistOpacity;
        const x = ((p.x + t * p.vel * 1.4 + 1.8) % 1.45 - 0.2) * w;
        const y = h * (0.96 - phase * 0.34) + Math.sin(t * 0.28 + p.offset) * h * 0.028;
        const size = Math.min(w, 1200) * p.size * (0.80 + phase * 0.72);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(p.tilt + t * 0.028);
        ctx.globalAlpha = alpha;
        ctx.drawImage(mistSprite, -size * 0.8, -size * 0.38, size * 1.6, size * 0.76);
        ctx.restore();
      }

      // Floating golden / wisteria motes
      const moteFactor = mode === "planar-threshold" ? (1.15 - depth * 0.35) : 1.0;
      const moteVis = mode === "storm-sky" ? 0.28 : mode === "planar-threshold" ? (0.68 + depth * 0.32) : 0.75;
      for (const m of motes) {
        if (!paused) {
          m.y -= m.vy * dt * moteFactor * 1.45;
          m.x += (m.vx + Math.sin(t * 0.75 + m.phase) * 0.006) * dt * moteFactor;
          if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
          if (m.x < -0.02) m.x = 1.02;
          if (m.x > 1.02) m.x = -0.02;
        }
        const tw = 0.45 + 0.55 * Math.sin(t * 1.6 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r * (mode === "planar-threshold" ? 1.15 : 1.0), 0, Math.PI * 2);
        ctx.fillStyle = m.warm
          ? `rgba(243, 202, 150, ${(0.44 * tw * moteVis).toFixed(3)})`
          : `rgba(188, 156, 240, ${(0.40 * tw * moteVis).toFixed(3)})`;
        ctx.fill();
      }

      // Subtle blinking amber feline eyes in far margins of The Silent Dark
      if (mode === "planar-threshold" && w > 980) {
        const baseVis = 0.52 + Math.min(0.48, depth * 0.48);
        for (const e of eyes) {
          if (!paused && t >= e.nextBlink) {
            e.blinkAt = t;
            e.nextBlink = t + 4.8 + Math.random() * 5.2;
          }
          const bd = t - e.blinkAt;
          let open = 1.0;
          if (bd >= 0 && bd < 0.28) {
            open = Math.abs(bd - 0.14) / 0.14;
          }
          const presence = Math.max(0.14, 0.5 + 0.5 * Math.sin(t * 0.36 + e.phase)) * 0.72 * baseVis;
          drawCatEyePair(ctx, e.x * w, e.y * h, e.s * 1.08, open, presence);
        }
      }

      // Rising golden sparks from Silent Dark / Goddess secret offerings
      for (let i = secretSparks.length - 1; i >= 0; i--) {
        const s = secretSparks[i];
        s.age += dt;
        if (s.age >= s.life) { secretSparks.splice(i, 1); continue; }
        const p = s.age / s.life;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx += Math.sin(t * 2.0 + s.seed) * 6 * dt;
        const a = Math.sin(p * Math.PI);
        ctx.save();
        ctx.globalAlpha = a * 0.9;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (1.0 - p * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function render(ts) {
      requestAnimationFrame(render);
      try {
        if (!last) last = ts;
        const dt = Math.min(0.08, Math.max(0, (ts - last) / 1000));
        last = ts;

        if (!paused) {
          elapsed += dt;
          depth += (targetDepth - depth) * Math.min(1, dt * 3.0);
          if (mode !== "candle-sanctuary" && elapsed >= nextFlash) {
            flashStart = elapsed;
            flashX = 0.22 + Math.random() * 0.56;
            nextFlash = elapsed + 5.2 + Math.random() * 4.5;
          }
        } else {
          depth = targetDepth;
        }

        const flash = paused ? 0 : flashPulse(elapsed);
        if (window.UnknownShoresDepthStage) {
          window.UnknownShoresDepthStage.setFlash(flash);
        }

        if (gl && gl.isContextLost && gl.isContextLost()) {
          gl = null;
          prog = null;
          bgCanvas.style.opacity = "0";
        }

        if (gl && prog) {
          gl.useProgram(prog);
          if (u.uRes) gl.uniform2f(u.uRes, bgCanvas.width, bgCanvas.height);
          if (u.uTime) gl.uniform1f(u.uTime, elapsed);
          if (u.uFlash) gl.uniform1f(u.uFlash, flash);
          if (u.uOriginX) gl.uniform1f(u.uOriginX, flashX);
          if (u.uDepth) gl.uniform1f(u.uDepth, depth);
          if (u.uScroll) gl.uniform1f(u.uScroll, scrollNorm);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }

        drawOverlay(elapsed, dt, flash);
      } catch (err) {
        // Keep animation loop alive even if a transient WebGL frame throws
      }
    }

    requestAnimationFrame(render);

    return {
      setDepth(v) { targetDepth = Math.max(0, Math.min(1, v)); },
      setScroll(v) { scrollNorm = Math.max(0, Math.min(1, v)); },
      setPaused(v) {
        paused = !!v;
        if (window.UnknownShoresDepthStage) window.UnknownShoresDepthStage.setPaused(paused);
      },
      isPaused() { return paused; },
      triggerFlash() {
        if (!paused) { flashStart = elapsed; flashX = 0.28 + Math.random() * 0.44; }
      },
      emitSecretSparks(originRect) {
        const cx = originRect ? originRect.left + originRect.width * 0.5 : window.innerWidth * 0.5;
        const cy = originRect ? originRect.top + originRect.height * 0.5 : window.innerHeight * 0.65;
        const spread = originRect ? originRect.width * 0.45 : 220;
        for (let i = 0; i < 64; i++) {
          secretSparks.push({
            x: cx + (Math.random() - 0.5) * spread,
            y: cy + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 28,
            vy: -(36 + Math.random() * 78),
            r: 1.4 + Math.random() * 2.6,
            age: 0,
            life: 2.2 + Math.random() * 2.0,
            seed: Math.random() * 10,
            color: Math.random() > 0.3 ? "#f3ca96" : "#b98ef0",
          });
        }
      },
    };
  }

  window.UnknownShoresAtmosphere = { create: createAtmosphere };
})();
