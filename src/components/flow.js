/* Slow moving light behind the Altrion Connect corners, from the Fable Creative site. One small WebGL painter shared by every [data-flow] box:
   "folds" is silk in deep pine, "mesh" is a flowing blue mesh gradient, "lines" is a field of fine contours with light running along them.
   Only runs while a box is on screen; one still frame for reduced motion; without WebGL, or if it fails, the box shows a still picture of the same light (public/img/showcase/flow-*.webp, set in the CSS). */
(() => {
  const boxes = [...document.querySelectorAll("[data-flow]")]; if (!boxes.length) return;
  const HEAD = `precision highp float; uniform vec2 r; uniform float t;
    float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    vec3 ramp(vec3 a, vec3 b, vec3 c, vec3 d, float x){ x = clamp(x, 0., 1.) * 3.; return x < 1. ? mix(a, b, smoothstep(0., 1., x)) : x < 2. ? mix(b, c, smoothstep(0., 1., x - 1.)) : mix(c, d, smoothstep(0., 1., x - 2.)); }
    void main(){ vec2 p = gl_FragCoord.xy / r.y; vec3 c;`, TAIL = ` c += (h(gl_FragCoord.xy + 7.) - .5) * .014; gl_FragColor = vec4(c, 1.); }`;
  const ART = {
    folds: [`float cloth(vec2 p){ p = mat2(.86, .51, -.51, .86) * p; p.x += .34 * sin(p.y * 1.7 + t * .16) + .13 * sin(p.y * 3.9 - t * .11 + p.x); return .5 * sin(p.x * 4.6 + t * .10) + .24 * sin(p.x * 9.1 - p.y * 1.3 - t * .13) + .10 * sin(p.x * 15.7 + p.y * 2.2 + t * .09); }`,
      `float e = .006, a = cloth(p); vec2 g = vec2(cloth(p + vec2(e, 0.)) - a, cloth(p + vec2(0., e)) - a) / e; vec3 m = normalize(vec3(-g * .155, 1.));
       float lit = dot(m, normalize(vec3(-.55, .62, .56))), sheen = pow(max(dot(m, normalize(vec3(-.35, .50, .80))), 0.), 22.);
       c = ramp(vec3(.070,.215,.185), vec3(.135,.340,.290), vec3(.330,.560,.480), vec3(.740,.875,.800), .13 + lit * .60 + a * .08); c += vec3(.30,.36,.30) * sheen * .34;`],
    mesh: [`vec2 turn(vec2 p, float a){ float s = sin(a), k = cos(a); return vec2(k * p.x - s * p.y, s * p.x + k * p.y); }`,
      `vec2 q = turn(p - vec2(.8, .5), -.42) * vec2(1.05, 1.5); float T = t * .125;                                       // colours folded into each other by a few slow waves
       for (float i = 1.; i < 5.; i++) { q.x += .42 / i * sin(i * 1.55 * q.y + T * 1.1 + i * 1.7); q.y += .36 / i * cos(i * 1.35 * q.x - T * .9 + i * 2.3); }
       float a = .5 + .5 * sin(q.x * 1.9 + q.y * .8), b = .5 + .5 * sin(q.y * 2.6 - q.x * .7 + 1.4), k = .5 + .5 * sin((q.x + q.y) * 1.7 + 3.1 + T * .5);
       c = mix(vec3(.030,.090,.420), vec3(.075,.290,.930), smoothstep(.05, .80, a)); c = mix(c, vec3(.250,.620,1.), smoothstep(.40, .95, b) * .85);
       c = mix(c, vec3(.400,.330,.960), smoothstep(.55, 1., k) * .55); c = mix(c, vec3(.830,.930,1.), smoothstep(.74, 1.02, a * b) * .80 * (.45 + .55 * sin(q.x * 3.2 - q.y * 2.4))); c += (h(gl_FragCoord.xy * 1.3) - .5) * .035;`],
    lines: [`float field(vec2 p){ float w = sin(p.x * 1.55 + t * .13 + 1.1 * sin(p.y * 1.3 - t * .07)), v = sin(p.x * 3.1 - p.y * 2.0 - t * .11); return p.y + .19 * w + .055 * v + .10 * sin(p.x * .7 - p.y * 2.6 + t * .09); }`,
      `float N = 34., e = .003, a = field(p); vec2 g = vec2(field(p + vec2(e, 0.)) - a, field(p + vec2(0., e)) - a) / e; float s = max(length(g), .12) * N, f = a * N;
       float d = abs(fract(f) - .5) / s * r.y, id = floor(f), px = max(1., r.y / 900.);                                    // distance to the nearest line, in pixels
       float line = 1. - smoothstep(.35 * px, 1.25 * px, d), glow = exp(-d / (5. * max(.5, r.y / 900.)));
       float swell = .5 + .5 * sin(p.x * 1.9 - t * .20 + id * .16), run = pow(.5 + .5 * sin(p.x * 2.4 - t * .42 + h(vec2(id, 3.)) * 6.283), 14.);   // broad light across the field, and a pulse along each line
       float shade = smoothstep(.45, 1.7, length(g));
       c = mix(vec3(.030,.040,.052), vec3(.062,.085,.100), smoothstep(1.1, -.1, p.y) * .8 + shade * .2);
       vec3 tint = mix(vec3(.50,.60,.66), vec3(.62,.95,.83), swell);
       c += tint * line * (.16 + .50 * swell * swell) + tint * glow * .05 * swell; c += vec3(.86,1.,.95) * run * (line * .75 + glow * .16);`],
  };
  const paint = document.createElement("canvas"), gl = paint.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!gl) return;
  const make = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, prog = {};
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  let dead = false; paint.addEventListener("webglcontextlost", () => { dead = true; document.querySelectorAll("[data-flow] canvas").forEach((c) => c.remove()); });   // the still picture is behind it
  const get = (k) => { if (prog[k]) return prog[k]; const [fn, body] = ART[k], g = gl.createProgram(); gl.attachShader(g, make(gl.VERTEX_SHADER, "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }")); gl.attachShader(g, make(gl.FRAGMENT_SHADER, HEAD.replace("void main", fn + "\n void main") + body + TAIL)); gl.bindAttribLocation(g, 0, "a"); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) return prog[k] = { bad: true }; return prog[k] = { g, r: gl.getUniformLocation(g, "r"), t: gl.getUniformLocation(g, "t") }; };
  const still = matchMedia("(prefers-reduced-motion: reduce)"), seen = new Set(); let raf = 0, last = 0;
  const live = () => [...seen].filter((b) => { const w = b.closest(".under"); return !w || w.querySelector(".is-on"); });   // a design wall is fixed behind the page, so ask it whether it is showing
  const cv = (b) => b.querySelector("canvas") || b.insertBefore(document.createElement("canvas"), b.firstChild);
  function draw(kind, list, s) {
    if (dead || get(kind).bad) return;
    const w = Math.max(...list.map((b) => b.clientWidth)), scale = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(Math.min(1800, w * scale)), H = Math.round(W * list[0].clientHeight / list[0].clientWidth); if (!W || !H) return;
    if (paint.width !== W || paint.height !== H) { paint.width = W; paint.height = H; }
    const p = get(kind); gl.viewport(0, 0, W, H); gl.useProgram(p.g); gl.uniform2f(p.r, W, H); gl.uniform1f(p.t, s); gl.drawArrays(gl.TRIANGLES, 0, 3);
    list.forEach((b) => { const c = cv(b); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } c.getContext("2d").drawImage(paint, 0, 0); });
  }
  function frame(ms) { raf = 0; if (ms - last > 30) { last = ms; const by = {}; live().forEach((b) => (by[b.dataset.flow] ||= []).push(b)); for (const k in by) draw(k, by[k], 30 + ms / 1000); } if (live().length && !dead && !still.matches && !document.hidden) raf = requestAnimationFrame(frame); }   // about 30 pictures a second is plenty
  const eye = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) { if (!seen.has(e.target)) { seen.add(e.target); draw(e.target.dataset.flow, [e.target], 30 + performance.now() / 1000 * !still.matches); } } else seen.delete(e.target); }); raf ||= requestAnimationFrame(frame); }, { rootMargin: "10%" });
  const watch = () => { eye.disconnect(); seen.clear(); document.querySelectorAll("[data-flow]").forEach((b) => eye.observe(b)); };
  document.addEventListener("visibilitychange", () => { raf ||= requestAnimationFrame(frame); }); addEventListener("resize", watch); document.addEventListener("flow:watch", watch); watch();
})();
