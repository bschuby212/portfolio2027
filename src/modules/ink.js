// @ts-nocheck
/* Closing wave: the page dissolves into ink as it scrolls, and back out above the footer.
   Ported from the Fable Creative site (js/shaders.js, "rise" only). One canvas, drawn only while on screen.
   Reduced motion: follows the scroll but doesn't animate. No WebGL: a CSS gradient. */
(function () {
  const COMMON = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec3 uBg; uniform float uDark;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*noise(p); p = p*2.02 + vec2(1.7, 9.2); a *= .5; } return v; }
// 0 on the copy side (left), 1 toward the right edge
float weight(vec2 uv, float a, float b){ return smoothstep(a, b, uv.x + .12*(uv.y-.5)); }
// portrait screens: copy runs full width, so keep the shader lighter
float portrait(){ return uRes.x < uRes.y ? .6 : 1.; }
// soft fade into the page along the bottom edge
vec3 edgeFade(vec3 c, vec2 uv){ return mix(uBg, c, smoothstep(.0, .14, uv.y)); }
vec3 grain(vec3 c){ return c + (hash(gl_FragCoord.xy) - .5) * .012; }
`;

  const SRC = {
    // the closing section: a soft wave of ink that climbs over the page as it scrolls.
    // uTop, uEnd = the section's top and bottom edges, in screens from the top of the window.
    // Its last stretch (--ink-out in the CSS, 0.8 of a screen) is blank, and the ink dissolves there.
    rise: `
uniform float uTop; uniform float uEnd;
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float y = 1. - uv.y, t = uTime * .6;
  float go = clamp((.6 - uTop) / 1.1, 0., 1.);
  float amp = mix(.17, .03, go) * portrait(), band = mix(.20, .44, go);   // steep and tight at first, then flat and wide
  float wave = (cos(6.283*(1.45*(uv.x - .07) - t*.022)) + .42*cos(6.283*(.62*(uv.x - .62) + t*.031))) / 1.42;
  float edge = .34 + uTop * (uTop > 0. ? 1.35 : 1.55) - max(uTop, 0.);
  float d = (y - edge + amp*wave) / band;                    // 0 where colour starts, 1 where it is all ink
  float out_ = (cos(6.283*(1.15*(uv.x - .62) + t*.020)) + .42*cos(6.283*(.55*(uv.x - .1) - t*.029))) / 1.42;
  d = min(d, (uEnd - y - .11 + .08*portrait()*out_) / .58);  // the way out: the same colours in reverse, clear before the footer
  vec3 deep = vec3(.020,.051,.200), navy = vec3(.075,.200,.660), mid = vec3(.184,.424,1.), light = vec3(.60,.74,1.);
  vec3 col = mix(light, mid, smoothstep(.10, .46, d));
  col = mix(col, navy, smoothstep(.42, .70, d));
  col = mix(col, deep, smoothstep(.62, 1.02, d));
  // the ink stays alive once it fills the screen
  vec2 p = (gl_FragCoord.xy - .5*uRes) / uRes.y;
  vec2 q = vec2(fbm(p*1.1 + vec2(0., -t*.05)), fbm(p*1.1 + vec2(4.1, t*.04)));
  float f = fbm(p*1.1 + 2.4*q + t*.03);
  vec3 alive = mix(deep, navy, .85*smoothstep(.34, .70, f)) + mid*.22*smoothstep(.56, .84, f);
  col = mix(col, alive, smoothstep(.85, 1.7, d));
  float a = smoothstep(0., .40, d);
  gl_FragColor = vec4(clamp(grain(col), 0., 1.) * a, a);
}`,
  };

  const html = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const mounts = [];

  const hexToRgb = (hex) => {
    let v = hex.trim().replace("#", "");
    if (v.length === 3) v = v.split("").map((c) => c + c).join("");
    return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255);
  };
  function theme(el) {
    const v = getComputedStyle(el).getPropertyValue("--shader-bg") || getComputedStyle(html).getPropertyValue("--bg");
    return { bg: /^\s*#/.test(v) ? hexToRgb(v) : [0.98, 0.98, 0.98], dark: html.dataset.theme === "dark" ? 1 : 0 };
  }

  function mount(el) {
    const src = SRC[el.dataset.shader];
    if (!src) return;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    el.prepend(canvas);
    // try the cheapest context first, then anything the browser will give us
    const rise = el.dataset.shader === "rise";   // see-through, and driven by the scroll
    const ctxOpts = rise ? [{ antialias: false, alpha: true, premultipliedAlpha: true }] : [
      { antialias: false, alpha: false, powerPreference: "low-power" },
      { antialias: false, alpha: false },
      {},
    ];
    let gl = null;
    for (const o of ctxOpts) {
      gl = canvas.getContext("webgl", o) || canvas.getContext("experimental-webgl", o);
      if (gl) break;
    }
    const fail = (why) => {
      console.warn("[shader] falling back to CSS:", why);
      el.classList.remove("is-live"); el.classList.add("is-fallback"); el.dataset.shaderError = String(why).slice(0, 200); canvas.remove();
    };
    if (!gl) return fail("no WebGL context");
    let log = "";
    const sh = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o);
      if (gl.getShaderParameter(o, gl.COMPILE_STATUS)) return o; log = gl.getShaderInfoLog(o) || "compile failed"; return null; };
    const vs = sh(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }");
    // some GPUs reject highp in fragment shaders: retry at mediump
    let fs = sh(gl.FRAGMENT_SHADER, COMMON + src);
    if (!fs) fs = sh(gl.FRAGMENT_SHADER, COMMON.replace("precision highp float;", "precision mediump float;") + src);
    if (!vs || !fs) return fail(log);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, "p");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return fail(gl.getProgramInfoLog(prog) || "link failed");
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const U = {};
    ["uRes", "uTime", "uBg", "uDark", "uPtr", "uTop", "uEnd"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));

    const m = { el, t: 20, visible: false, running: false, last: 0, th: theme(el) };
    // shaders that use the pointer follow it softly across their zone
    const ptr = { x: 0.7, y: 0.6, z: 0, tx: 0.7, ty: 0.6, tz: 0 };
    if (U.uPtr) {
      const zone = el.closest("[data-shader-zone]") || el;
      zone.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        ptr.tx = (e.clientX - r.left) / r.width; ptr.ty = 1 - (e.clientY - r.top) / r.height; ptr.tz = 1;
      }, { passive: true });
      zone.addEventListener("pointerleave", () => { ptr.tz = 0; });
    }
    m.draw = () => {
      if (U.uPtr) gl.uniform3f(U.uPtr, ptr.x, ptr.y, ptr.z);
      if (rise) {
        const r = el.parentElement.getBoundingClientRect(), h = el.offsetHeight || 1;
        gl.uniform1f(U.uTop, r.top / h); gl.uniform1f(U.uEnd, r.bottom / h);
      }
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform1f(U.uTime, m.t);
      gl.uniform3f(U.uBg, m.th.bg[0], m.th.bg[1], m.th.bg[2]);
      gl.uniform1f(U.uDark, m.th.dark);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const MAX = 1100000;
    m.resize = () => {
      const r = el.getBoundingClientRect();
      const s = Math.min(devicePixelRatio || 1, 1.5) * 0.75;
      let w = r.width * s, h = r.height * s;
      const over = Math.sqrt((w * h) / MAX);
      if (over > 1) { w /= over; h /= over; }
      canvas.width = Math.max(1, Math.round(w));
      canvas.height = Math.max(1, Math.round(h));
      gl.viewport(0, 0, canvas.width, canvas.height);
      m.draw();
    };
    const frame = (now) => {
      if (!m.running) return;
      m.t += Math.min(0.05, (now - m.last) / 1000);
      m.last = now;
      ptr.x += (ptr.tx - ptr.x) * 0.07; ptr.y += (ptr.ty - ptr.y) * 0.07; ptr.z += (ptr.tz - ptr.z) * 0.05;
      m.draw();
      requestAnimationFrame(frame);
    };
    m.update = () => {
      const want = playing && m.visible && !document.hidden;
      if (want && !m.running) { m.running = true; m.last = performance.now(); requestAnimationFrame(frame); }
      if (!want) m.running = false;
    };
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); m.running = false; fail("context lost"); });
    new ResizeObserver(m.resize).observe(el);
    new IntersectionObserver(([e]) => { m.visible = e.isIntersecting; if (rise) m.draw(); m.update(); }).observe(el);
    if (rise) {
      el.classList.add("is-live");
      // it follows the scroll even while the animations are paused
      addEventListener("scroll", () => { if (m.visible && !m.running) m.draw(); }, { passive: true });
    }
    m.resize();
    mounts.push(m);
  }

  /* One play state for every shader; still for people who ask for reduced motion */
  let playing = !reduce.matches;
  function setPlaying(v) {
    playing = v;
    mounts.forEach((m) => m.update());
  }
  reduce.addEventListener?.("change", (e) => setPlaying(!e.matches));
  document.addEventListener("visibilitychange", () => mounts.forEach((m) => m.update()));
  new MutationObserver(() => mounts.forEach((m) => { m.th = theme(m.el); m.draw(); }))
    .observe(html, { attributes: true, attributeFilter: ["data-theme"] });

  document.querySelectorAll("[data-shader]").forEach(mount);
  setPlaying(playing);

  // capture hook: hold every shader at a given time
  window.__shaders = { set(t) { setPlaying(false); mounts.forEach((m) => { m.t = t; m.draw(); }); } };
})();

export {};
