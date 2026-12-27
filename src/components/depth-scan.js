import { reducedMotion } from '../motion/spring.js';

/** Buddy's photo with a green line that scans it by depth: once when the page opens, then with the pointer.
    Same shader and settings as the live site (gradient mode), without three.js. */
const PHOTO = '/img/4BLyCM0S4CNYGQnDdPdzvy17CIY.webp', DEPTH = '/img/vIKR2ZVZeVtcxyLOY9QVdvh5R3Y.webp';
const SETTINGS = { color: [36 / 255, 140 / 255, 90 / 255], width: 0.2, bloom: 0.2, radius: 0.003, intensity: 2, seconds: 2 };

const VERTEX = `attribute vec2 p; uniform vec2 cover; varying vec2 uv;
void main() { uv = p * cover * 0.5 + 0.5; gl_Position = vec4(p, 0., 1.); }`;
const FRAGMENT = `precision highp float;
uniform sampler2D photo, depthMap; uniform float progress, width, bloom, radius, intensity; uniform vec3 color; varying vec2 uv;
void main() {
  float depth = texture2D(depthMap, uv).r;
  float band = width * 0.1 * (1.0 + max(intensity - 1.0, 0.0) * 0.15 + bloom * (1.0 + radius * 50.0));
  float over = band * 2.2;
  float away = abs(depth - (progress * (1.0 + 2.0 * over) - over));
  float size = radius * 100.0;
  float line = 1.0 - smoothstep(0.0, band, away);
  float core = (1.0 - smoothstep(0.0, band + size * 0.5, away)) * bloom;
  float mid = (1.0 - smoothstep(0.0, band + size, away)) * bloom * 0.6;
  float wide = (1.0 - smoothstep(0.0, band + size * 2.0, away)) * bloom * 0.3;
  float glow = max(max(core, mid), wide) * (1.0 + intensity * 0.5);
  float a = max(line, glow) * smoothstep(0.0, 0.05, progress) * (1.0 - smoothstep(0.95, 1.0, progress));
  gl_FragColor = vec4(texture2D(photo, uv).rgb + color * a * intensity * a, 1.0);
}`;

const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
/** cubic-bezier(.12,.23,.5,1) */
function ease(x) {
  const at = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0, hi = 1;
  for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (at(0.12, 0.5, mid) < x) lo = mid; else hi = mid; }
  return at(0.23, 1, lo);
}

export async function depthScan(canvas, zone) {
  const gl = canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: true });
  const [photo, depth] = await Promise.all([image(PHOTO), image(DEPTH)]).catch(() => []);
  if (!photo) return;                                 // the card still reads without its picture
  if (!gl) { canvas.replaceWith(Object.assign(photo, { alt: '', style: 'width:100%;height:100%;object-fit:cover;display:block' })); return; }

  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(program, s);
  });
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const u = (name) => gl.getUniformLocation(program, name);
  [['photo', photo], ['depthMap', depth]].forEach(([name, img], i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.uniform1i(u(name), i);
  });
  gl.uniform3fv(u('color'), SETTINGS.color);
  for (const k of ['width', 'bloom', 'radius', 'intensity']) gl.uniform1f(u(k), SETTINGS[k]);

  let progress = 0, playing = 0;
  const draw = () => { gl.uniform1f(u('progress'), progress); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const size = () => {
    const box = canvas.parentElement, w = box.clientWidth, h = box.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (!w || !h) return;
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const view = w / h, img = depth.naturalWidth / depth.naturalHeight;
    gl.uniform2f(u('cover'), img > view ? view / img : 1, img > view ? 1 : img / view);
    draw();
  };
  const play = (from) => {
    const id = ++playing, start = performance.now(), ms = SETTINGS.seconds * 1000 * (1 - from);
    const tick = (now) => {
      if (id !== playing) return;
      const t = ms ? Math.min(1, Math.max(0, (now - start) / ms)) : 1;
      progress = from + (1 - from) * ease(t);
      draw();
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  new ResizeObserver(size).observe(canvas.parentElement);
  size();
  if (reducedMotion()) { progress = 1; draw(); } else play(0);

  let entered = 0, was = 0;
  zone.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; playing++; entered = performance.now(); was = progress; });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = zone.getBoundingClientRect(), to = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
    const t = Math.min(1, (performance.now() - entered) / 300), k = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    progress = was + (to - was) * k;
    draw();
  });
  zone.addEventListener('pointerleave', () => play(progress));
}
