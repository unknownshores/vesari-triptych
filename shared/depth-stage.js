/* ==========================================================================
   Unknown Shores — WebGL 2.5D Depth-Parallax & Dynamic Lighting Stage
   Consumes real canon paintings + 2.5D depth maps (upgradable via Colab Pro+
   Depth-Anything-V2). Zero text over artwork; graceful 2D fallback if WebGL off.
   ========================================================================== */
(function () {
  "use strict";

  const VERT = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uImg;
    uniform sampler2D uDepth;
    uniform vec2 uOffset;
    uniform float uTime;
    uniform float uMood;      // 0=lantern/silentDark, 1=storm/vesari, 2=candle/goddess
    uniform float uFlash;     // lightning or candle pulse
    uniform float uStrength;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }

    void main() {
      // Iterative parallax lookup for crisp, non-swimmy 2.5D displacement
      vec2 uv = vUv;
      float d0 = texture2D(uDepth, uv).r;
      vec2 shift = uOffset * (d0 - 0.42) * uStrength;
      vec2 uv1 = clamp(uv + shift * 0.5, vec2(0.015), vec2(0.985));
      float d1 = texture2D(uDepth, uv1).r;
      // Gentle zoom-in so borders never expose clamping
      vec2 finalUv = (uv - 0.5) * (1.0 - uStrength * 1.45) + 0.5 + uOffset * (d1 - 0.42) * uStrength;
      finalUv = clamp(finalUv, vec2(0.002), vec2(0.998));

      vec4 col = texture2D(uImg, finalUv);

      // Subtle depth-derived surface normal for realistic grazing light
      vec2 px = vec2(0.004, 0.004);
      float dL = texture2D(uDepth, clamp(finalUv - vec2(px.x, 0.0), 0.0, 1.0)).r;
      float dR = texture2D(uDepth, clamp(finalUv + vec2(px.x, 0.0), 0.0, 1.0)).r;
      float dD = texture2D(uDepth, clamp(finalUv - vec2(0.0, px.y), 0.0, 1.0)).r;
      float dU = texture2D(uDepth, clamp(finalUv + vec2(0.0, px.y), 0.0, 1.0)).r;
      vec3 norm = normalize(vec3((dL - dR) * 2.2, (dD - dU) * 2.2, 0.65));

      vec3 lightDir = normalize(vec3(uOffset.x * 1.4 + 0.15, uOffset.y * 1.4 + 0.25, 0.95));
      float spec = pow(max(dot(norm, lightDir), 0.0), 6.0);
      float rim = smoothstep(0.45, 0.92, d1);

      if (uMood < 0.5) {
        // Silent Dark: warm amber-violet breathing lantern rim + subtle mist depth
        float breathe = 0.5 + 0.5 * sin(uTime * 0.85);
        vec3 warmGlow = vec3(0.96, 0.76, 0.48) * (0.045 + 0.035 * breathe) * spec * rim;
        vec3 mistTint = vec3(0.28, 0.16, 0.44) * (1.0 - d1) * 0.08 * (0.6 + 0.4 * noise(finalUv * 4.0 + vec2(uTime * 0.06, 0.0)));
        col.rgb += warmGlow + mistTint;
      } else if (uMood < 1.5) {
        // Vesari: cool storm sky specular + lightning rim reflection
        vec3 stormRim = vec3(0.62, 0.76, 0.94) * (0.03 + 0.22 * uFlash) * spec * rim;
        col.rgb += stormRim;
      } else {
        // Goddess Vesari: warm flickering candlelight sheen
        float flick = 0.82 + 0.18 * noise(vec2(uTime * 3.1, 4.7)) + 0.12 * uFlash;
        vec3 candle = vec3(1.0, 0.68, 0.34) * 0.085 * flick * spec * (0.4 + 0.6 * rim);
        col.rgb += candle;
      }

      // Very gentle edge vignette for gallery depth (never dims the artwork)
      float edge = smoothstep(0.96, 0.42, length((vUv - 0.5) * vec2(1.08, 1.12)));
      col.rgb *= mix(0.88, 1.0, edge);

      gl_FragColor = vec4(col.rgb, 1.0);
    }
  `;

  const instances = new Set();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let globalPaused = reduced.matches;
  let globalFlash = 0;

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("DepthStage shader:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  function makeTexture(gl, img) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    return tex;
  }

  function makeFallbackDepth(img) {
    const c = document.createElement("canvas");
    const w = 160;
    const h = Math.max(80, Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * w));
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(w * 0.5, h * 0.55, w * 0.08, w * 0.5, h * 0.5, w * 0.72);
    g.addColorStop(0, "#dedede");
    g.addColorStop(0.65, "#787878");
    g.addColorStop(1, "#1e1e1e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    return c;
  }

  function mount(container, opts) {
    const src = opts.src;
    const depthSrc = opts.depth || null;
    const moodName = opts.mood || "lantern";
    const mood = moodName === "storm" ? 1.0 : moodName === "candle" ? 2.0 : 0.0;
    const strength = typeof opts.strength === "number" ? opts.strength : 0.024;

    container.innerHTML = "";
    container.classList.add("us-depth-stage");

    // Always mount real fallback <img> (also determines natural aspect ratio & supports unobstructed lightbox)
    const img = document.createElement("img");
    img.src = src;
    img.alt = opts.alt || "";
    img.decoding = "async";
    img.className = "us-depth-fallback";
    container.appendChild(img);

    const canvas = document.createElement("canvas");
    canvas.className = "us-depth-canvas";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const state = {
      container,
      canvas,
      img,
      gl: null,
      prog: null,
      u: null,
      imgTex: null,
      depthTex: null,
      ready: false,
      mood,
      strength,
      tx: 0,
      ty: 0,
      cx: 0,
      cy: 0,
      hovering: false,
      destroyed: false,
    };

    const onMove = (e) => {
      const r = container.getBoundingClientRect();
      if (!r.width || !r.height) return;
      state.tx = ((e.clientX - r.left) / r.width - 0.5) * 2.0;
      state.ty = -((e.clientY - r.top) / r.height - 0.5) * 2.0;
      state.hovering = true;
    };
    const onLeave = () => {
      state.tx = 0;
      state.ty = 0;
      state.hovering = false;
    };
    container.addEventListener("pointermove", onMove, { passive: true });
    container.addEventListener("pointerleave", onLeave, { passive: true });

    if (opts.onInspect) {
      container.style.cursor = "zoom-in";
      container.addEventListener("click", () => opts.onInspect(src, opts.alt || ""));
    }

    function initGL() {
      if (state.destroyed) return;
      const gl = canvas.getContext("webgl", { alpha: false, antialias: true, powerPreference: "high-performance" });
      if (!gl) return;
      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return;
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      state.gl = gl;
      state.prog = prog;
      state.u = {
        uImg: gl.getUniformLocation(prog, "uImg"),
        uDepth: gl.getUniformLocation(prog, "uDepth"),
        uOffset: gl.getUniformLocation(prog, "uOffset"),
        uTime: gl.getUniformLocation(prog, "uTime"),
        uMood: gl.getUniformLocation(prog, "uMood"),
        uFlash: gl.getUniformLocation(prog, "uFlash"),
        uStrength: gl.getUniformLocation(prog, "uStrength"),
      };

      const onBothLoaded = (depthSource) => {
        if (state.destroyed) return;
        try {
          state.imgTex = makeTexture(gl, img);
          state.depthTex = makeTexture(gl, depthSource);
          state.ready = true;
          canvas.classList.add("is-ready");
          resizeOne(state);
          drawOne(state, performance.now() / 1000);
        } catch (err) {
          console.warn("DepthStage texture bind fallback:", err);
        }
      };

      if (depthSrc) {
        const dImg = new Image();
        dImg.decoding = "async";
        dImg.onload = () => onBothLoaded(dImg);
        dImg.onerror = () => onBothLoaded(makeFallbackDepth(img));
        dImg.src = depthSrc;
      } else {
        onBothLoaded(makeFallbackDepth(img));
      }
    }

    if (img.complete && img.naturalWidth > 0) {
      initGL();
    } else {
      img.addEventListener("load", initGL, { once: true });
    }

    state.destroy = () => {
      state.destroyed = true;
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      instances.delete(state);
      if (state.gl) {
        const ext = state.gl.getExtension("WEBGL_lose_context");
        if (ext) ext.loseContext();
      }
    };

    instances.add(state);
    return state;
  }

  function resizeOne(s) {
    if (!s.gl || !s.ready) return;
    const r = s.container.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (s.canvas.width !== w || s.canvas.height !== h) {
      s.canvas.width = w;
      s.canvas.height = h;
      s.gl.viewport(0, 0, w, h);
    }
  }

  function drawOne(s, t) {
    if (!s.gl || !s.ready) return;
    const gl = s.gl;
    // Gentle autonomous breathing drift when not hovering
    const idleX = globalPaused ? 0 : Math.sin(t * 0.42) * 0.24;
    const idleY = globalPaused ? 0 : Math.cos(t * 0.31) * 0.16;
    const targetX = s.hovering ? s.tx : idleX;
    const targetY = s.hovering ? s.ty : idleY;
    s.cx += (targetX - s.cx) * 0.08;
    s.cy += (targetY - s.cy) * 0.08;

    gl.useProgram(s.prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, s.imgTex);
    gl.uniform1i(s.u.uImg, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, s.depthTex);
    gl.uniform1i(s.u.uDepth, 1);

    gl.uniform2f(s.u.uOffset, s.cx, s.cy);
    gl.uniform1f(s.u.uTime, t);
    gl.uniform1f(s.u.uMood, s.mood);
    gl.uniform1f(s.u.uFlash, globalFlash);
    gl.uniform1f(s.u.uStrength, globalPaused ? 0.0 : s.strength);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  let rafId = null;
  function tick(ts) {
    const t = ts / 1000;
    for (const s of instances) {
      if (!s.ready) continue;
      const r = s.container.getBoundingClientRect();
      if (r.bottom < -120 || r.top > window.innerHeight + 120) continue;
      resizeOne(s);
      drawOne(s, t);
    }
    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener("resize", () => {
    for (const s of instances) resizeOne(s);
  }, { passive: true });

  rafId = requestAnimationFrame(tick);

  window.UnknownShoresDepthStage = {
    mount,
    setPaused(val) {
      globalPaused = !!val;
      const t = performance.now() / 1000;
      for (const s of instances) drawOne(s, t);
    },
    setFlash(val) {
      globalFlash = val;
    },
  };
})();
