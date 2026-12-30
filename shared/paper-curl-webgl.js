/* ==========================================================================
   Unknown Shores — Real WebGL Cylindrical Paper-Curl Transition Shader
   Ported directly from Brian's 288-Pen CodePen archive:
   `Scroll-Curl Image Peel — Paper Curl Shader on Scroll` (codepen.io/a6ir/pen/jEmNgLL)
   Rebuilt dependency-free in pure WebGL for instant, rock-solid page turns
   on real illuminated parchment spreads.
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
    uniform sampler2D uTexture;
    uniform float uProgress;
    uniform float uDir;       // 1.0 = forward turn, -1.0 = backward turn

    const float PI = 3.141592653589793;
    const float minAmount = -0.14;
    const float maxAmount = 1.24;
    const float scale = 420.0;
    const float sharpness = 2.8;
    const float cylinderRadius = 1.0 / PI / 2.2;

    float amount;
    float cylinderCenter;
    float cylinderAngle;

    bool inRect(vec2 uv) {
      return uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0;
    }

    vec4 getPage(vec2 uv) {
      vec2 sampleUv = uDir < 0.0 ? vec2(1.0 - uv.x, uv.y) : uv;
      return texture2D(uTexture, clamp(sampleUv, 0.0, 1.0));
    }

    vec3 hitPoint(float hitAngle, vec3 point, mat3 backRotation) {
      point.y = hitAngle / (2.0 * PI);
      return backRotation * point;
    }

    vec4 antiAlias(vec4 colorA, vec4 colorB, float distance) {
      distance *= scale;
      if (distance < 0.0) return colorB;
      if (distance > 2.0) return colorA;
      float d = pow(1.0 - distance / 2.0, sharpness);
      return mix(colorA, colorB, d);
    }

    float distanceToEdge(vec3 point) {
      float dx = abs(point.x > 0.5 ? 1.0 - point.x : point.x);
      float dy = abs(point.y > 0.5 ? 1.0 - point.y : point.y);
      if (point.x < 0.0) dx = -point.x;
      if (point.x > 1.0) dx = point.x - 1.0;
      if (point.y < 0.0) dy = -point.y;
      if (point.y > 1.0) dy = point.y - 1.0;
      if ((point.x < 0.0 || point.x > 1.0) && (point.y < 0.0 || point.y > 1.0)) {
        return sqrt(dx * dx + dy * dy);
      }
      return min(dx, dy);
    }

    vec4 seeThrough(float yc, vec2 uv, mat3 rotation, mat3 backRotation) {
      float hitAngle = PI - (acos(clamp(yc / cylinderRadius, -1.0, 1.0)) - cylinderAngle);
      vec3 point = hitPoint(hitAngle, rotation * vec3(uv, 1.0), backRotation);
      if (yc <= 0.0 && !inRect(point.xy)) return vec4(0.0);
      if (yc > 0.0) return inRect(uv) ? getPage(uv) : vec4(0.0);
      vec4 color = getPage(point.xy);
      return antiAlias(color, vec4(0.0), distanceToEdge(point));
    }

    vec4 backside(float yc, vec2 pxy) {
      float lit = pow(1.0 - abs(yc / cylinderRadius), 0.28) * 0.55 + 0.45;
      // Warm antique parchment verso tint matching Unknown Shores' parchment
      vec3 warmPaper = vec3(0.86, 0.77, 0.62) * (0.72 + 0.28 * lit);
      // Subtle bleed-through of reverse sheet ink
      vec4 rev = getPage(vec2(1.0 - pxy.x, pxy.y));
      warmPaper = mix(warmPaper, rev.rgb * 0.88, 0.14);
      return vec4(warmPaper, 1.0);
    }

    void main() {
      vec2 uv = uDir < 0.0 ? vec2(1.0 - vUv.x, vUv.y) : vUv;
      amount = uProgress * (maxAmount - minAmount) + minAmount;
      cylinderCenter = amount;
      cylinderAngle = 2.0 * PI * amount;

      const float angle = 24.0 * PI / 180.0;
      float c = cos(-angle), s = sin(-angle);
      mat3 rotation = mat3(c, s, 0.0, -s, c, 0.0, 0.10, 0.20, 1.0);
      c = cos(angle); s = sin(angle);
      mat3 backRotation = mat3(c, s, 0.0, -s, c, 0.0, 0.12, -0.44, 1.0);

      vec3 point = rotation * vec3(uv, 1.0);
      float yc = point.y - cylinderCenter;
      vec4 color = vec4(0.0);

      if (yc < -cylinderRadius) {
        color = vec4(0.0);
      } else if (yc > cylinderRadius) {
        color = inRect(uv) ? getPage(uv) : vec4(0.0);
      } else {
        float hitAngle = (acos(clamp(yc / cylinderRadius, -1.0, 1.0)) + cylinderAngle) - PI;
        float hitAngleMod = mod(hitAngle, 2.0 * PI);
        if ((hitAngleMod > PI && amount < 0.5) || (hitAngleMod > PI * 0.5 && amount < 0.0)) {
          color = seeThrough(yc, uv, rotation, backRotation);
        } else {
          point = hitPoint(hitAngle, point, backRotation);
          if (!inRect(point.xy)) {
            color = seeThrough(yc, uv, rotation, backRotation);
          } else {
            vec4 paper = backside(yc, point.xy);
            vec4 below;
            if (yc < 0.0) {
              float shade = 1.0 - length(point.xy - 0.5) / 0.72;
              shade = clamp(shade, 0.0, 1.0) * pow(-yc / cylinderRadius, 2.2) * 0.42;
              below = vec4(0.05, 0.03, 0.02, shade);
            } else {
              below = inRect(uv) ? getPage(uv) : vec4(0.0);
            }
            color = antiAlias(paper, below, cylinderRadius - abs(yc));
          }
        }
      }

      if (color.a <= 0.005) discard;
      gl_FragColor = color;
    }
  `;

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("PaperCurl shader:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  function createPaperCurl(canvas, parchmentImgUrl) {
    let gl = null, prog = null, tex = null, uProgress = null, uDir = null;
    const parchmentImg = new Image();
    parchmentImg.src = parchmentImgUrl;

    try {
      gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true });
      if (gl) {
        const vs = compile(gl, gl.VERTEX_SHADER, VERT);
        const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
        if (vs && fs) {
          prog = gl.createProgram();
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            gl.useProgram(prog);
            const buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
            const loc = gl.getAttribLocation(prog, "aPos");
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
            uProgress = gl.getUniformLocation(prog, "uProgress");
            uDir = gl.getUniformLocation(prog, "uDir");
            tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          }
        }
      }
    } catch (e) {
      gl = null;
    }

    function snapshotSheet(meta) {
      const w = 720, h = 920;
      const off = document.createElement("canvas");
      off.width = w; off.height = h;
      const c = off.getContext("2d");

      // Paint authentic Unknown Shores parchment ground
      c.fillStyle = "#e6d8be";
      c.fillRect(0, 0, w, h);
      if (parchmentImg.complete && parchmentImg.naturalWidth > 0) {
        c.globalAlpha = 0.85;
        c.drawImage(parchmentImg, 0, 0, w, h);
        c.globalAlpha = 1.0;
      }

      // Subtle gilded inner frame + aged edge vignette
      const grad = c.createRadialGradient(w * 0.5, h * 0.5, w * 0.25, w * 0.5, h * 0.5, w * 0.72);
      grad.addColorStop(0, "rgba(255,248,232,0)");
      grad.addColorStop(1, "rgba(62,42,22,0.22)");
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);

      c.strokeStyle = "rgba(128, 92, 52, 0.45)";
      c.lineWidth = 2;
      c.strokeRect(24, 24, w - 48, h - 48);

      // Paint real heading & lines of outgoing sheet so the curl looks 100% genuine!
      let y = 88;
      c.fillStyle = "#261a11";
      if (meta.heading) {
        c.font = "600 30px Georgia, serif";
        c.fillText(meta.heading, 52, y, w - 104);
        y += 42;
      }
      if (meta.quote) {
        c.fillStyle = "#523822";
        c.font = "italic 19px Georgia, serif";
        y = wrapText(c, meta.quote, 52, y, w - 104, 27, 4) + 18;
      }
      c.fillStyle = "#2d2016";
      c.font = "18px Georgia, serif";
      for (const para of (meta.paragraphs || []).slice(0, 5)) {
        y = wrapText(c, para, 52, y, w - 104, 26, 4) + 16;
        if (y > h - 90) break;
      }
      c.fillStyle = "#6e563b";
      c.font = "14px Georgia, serif";
      c.fillText(String(meta.page || ""), w * 0.5 - 8, h - 38);
      return off;
    }

    function wrapText(c, text, x, y, maxW, lh, maxLines) {
      const words = text.split(/\s+/);
      let line = "";
      let count = 0;
      for (const w of words) {
        const test = line ? line + " " + w : w;
        if (c.measureText(test).width > maxW && line) {
          c.fillText(line, x, y);
          y += lh;
          line = w;
          count++;
          if (count >= maxLines) return y;
        } else {
          line = test;
        }
      }
      if (line) { c.fillText(line, x, y); y += lh; }
      return y;
    }

    let animId = null;
    function playTurn(outgoingMeta, dir, onComplete) {
      if (!gl || !prog || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        if (onComplete) onComplete();
        return;
      }
      if (animId) cancelAnimationFrame(animId);

      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);

      const snap = snapshotSheet(outgoingMeta);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, snap);

      canvas.style.opacity = "1";
      canvas.style.display = "block";

      const duration = 640;
      const start = performance.now();
      function step(now) {
        const raw = Math.min(1, (now - start) / duration);
        // Smooth cubic ease-in-out
        const eased = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uProgress, eased);
        gl.uniform1f(uDir, dir >= 0 ? 1.0 : -1.0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        if (raw < 1) {
          animId = requestAnimationFrame(step);
        } else {
          canvas.style.opacity = "0";
          canvas.style.display = "none";
          animId = null;
          if (onComplete) onComplete();
        }
      }
      animId = requestAnimationFrame(step);
    }

    return { playTurn };
  }

  window.UnknownShoresPaperCurl = { create: createPaperCurl };
})();
