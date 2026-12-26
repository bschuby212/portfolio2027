import * as THREE from 'three';
import type { HelixConfig } from './config';
import { poseFor, type CardPose } from './math';

export interface SceneShot {
  src: string;
}

/** left, top, right, bottom in CSS pixels */
export type Box = [number, number, number, number];

interface Card {
  group: THREE.Group;
  front: THREE.Mesh;
  back: THREE.Mesh;
  shadow: THREE.Mesh;
  frontMat: THREE.ShaderMaterial;
  backMat: THREE.ShaderMaterial;
  shadowMat: THREE.MeshBasicMaterial;
  ready: boolean;
  width: number;
  height: number;
}

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRONT_FRAG = /* glsl */ `
uniform sampler2D map;
uniform vec3 bg;
uniform float fade;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(map, vUv).rgb;
  gl_FragColor = vec4(mix(c, bg, fade), 1.0);
  #include <colorspace_fragment>
}`;

// Back of a card: the same screenshot, un-mirrored and softened, so the far
// side of the helix still reads as product work rather than blank panels.
const BACK_FRAG = /* glsl */ `
uniform sampler2D map;
uniform vec3 color;
uniform vec3 bg;
uniform float fade;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(map, vec2(1.0 - vUv.x, vUv.y)).rgb;
  c = mix(c, color, 0.35);
  gl_FragColor = vec4(mix(c, bg, fade), 1.0);
  #include <colorspace_fragment>
}`;

/** Rounded-rectangle geometry with 0..1 UVs, centred on the origin. */
function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, 10);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  uv.needsUpdate = true;
  return g;
}

/** Soft, blurred rounded-rect used as a contact shadow behind each card. */
function makeShadowTexture() {
  const size = 256, pad = 48;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  // Draw the shape off-canvas and keep only its blurred shadow (works on Safari, unlike ctx.filter).
  ctx.shadowColor = 'rgba(0,0,0,1)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetX = size;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.roundRect(pad - size, pad, size - pad * 2, size - pad * 2, 10);
  ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Loads an image and rasterises it to a canvas (SVGs at a crisp fixed width,
 * bitmaps at native resolution) with a hairline edge baked in.
 */
async function loadShot(src: string, maxTex: number) {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  await img.decode();
  const isSvg = /\.svg(\?|$)/i.test(src);
  const nw = img.naturalWidth || 1600;
  const nh = img.naturalHeight || 1000;
  const scale = isSvg ? Math.min(2400 / nw, maxTex / nh) : Math.min(1, maxTex / Math.max(nw, nh));
  const w = Math.round(nw * scale), h = Math.round(nh * scale);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);
  const lw = Math.max(1, w / 900);
  ctx.strokeStyle = 'rgba(0,0,0,0.09)';
  ctx.lineWidth = lw * 2;
  ctx.strokeRect(0, 0, w, h);
  return { canvas: c, aspect: nw / nh };
}

export class HelixScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private cards: Card[] = [];
  private shadowTex = makeShadowTexture();
  private order: { i: number; dist: number }[] = [];
  private pose: CardPose = { x: 0, y: 0, z: 0, rotY: 0, scale: 1, focus: 0, fade: 0 };
  private raf = 0;
  private last = 0;
  private dirty = true;
  private active = true;
  private width = 1;
  private height = 1;
  private bg: THREE.Color;
  private disposed = false;

  current = 0;
  target = 0;
  onFrame?: (s: number) => void;
  onReady?: () => void;

  constructor(private container: HTMLElement, private shots: SceneShot[], private cfg: HelixConfig, private safe: () => Box) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.bg = new THREE.Color(cfg.background);
    this.renderer.setClearColor(this.bg, 1);
    const canvas = this.renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    this.buildCards();
    this.resize();
    this.loadAll();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  setConfig(cfg: HelixConfig) {
    this.cfg = cfg;
    this.bg.set(cfg.background);
    this.resize();
  }

  setTarget(s: number, immediate = false) {
    this.target = s;
    if (immediate) this.current = s;
    this.dirty = true;
  }

  setActive(active: boolean) {
    this.active = active;
    if (active) this.dirty = true;
  }

  /** The focused card and its box on screen, in CSS pixels. */
  featured(): { i: number; box: Box } | null {
    const i = Math.round(this.current), card = this.cards[i];
    if (!card?.ready || !card.group.visible) return null;
    card.group.updateMatrixWorld();
    const v = new THREE.Vector3(), box: Box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      v.set((a * card.width) / 2, (b * card.height) / 2, 0).applyMatrix4(card.group.matrixWorld).project(this.camera);
      const x = ((v.x + 1) / 2) * this.width, y = ((1 - v.y) / 2) * this.height;
      box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
    }
    return { i, box };
  }

  resize() {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.width = w; this.height = h;
    const dpr = Math.min(window.devicePixelRatio || 1, this.cfg.maxDpr);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);

    const c = this.cfg;
    const cam = this.camera;
    cam.position.set(0, c.cameraHeight, c.cameraDistance);
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld();

    // Zoom and shift the view so everything the tornado ever shows fits inside the safe area.
    const [l, t, r, b] = this.safe();
    const [x0, y0, x1, y1] = this.extent();
    const px = Math.max(1, Math.min((r - l) / (x1 - x0), (b - t) / (y1 - y0)));
    cam.aspect = w / h;
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / 2 / px));
    cam.setViewOffset(w, h, w / 2 + ((x0 + x1) / 2) * px - (l + r) / 2, h / 2 + ((y0 + y1) / 2) * px - (t + b) / 2, w, h);
    cam.updateProjectionMatrix();
    this.dirty = true;
  }

  /** Bounds of every visible card over one step of the scroll, on a plane one unit from the camera (y down). */
  private extent(): Box {
    const c = this.cfg, p = this.pose, o = new THREE.Object3D(), v = new THREE.Vector3();
    const out: Box = [Infinity, Infinity, -Infinity, -Infinity];
    for (let s = 0; s < 1; s += 0.05) {
      for (let i = -3; i <= 4; i++) {
        const d = i - s;
        if (Math.abs(d) > c.visibleRange) continue;
        poseFor(d, c, p);
        if (p.fade > 0.93) continue;
        o.position.set(p.x, p.y, p.z);
        o.rotation.y = p.rotY;
        o.scale.setScalar(p.scale);
        o.updateMatrixWorld();
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          v.set((a * c.cardWidth) / 2, (b * c.cardMaxHeight) / 2, 0).applyMatrix4(o.matrixWorld).applyMatrix4(this.camera.matrixWorldInverse);
          const x = v.x / -v.z, y = -v.y / -v.z;
          out[0] = Math.min(out[0], x); out[1] = Math.min(out[1], y); out[2] = Math.max(out[2], x); out[3] = Math.max(out[3], y);
        }
      }
    }
    return out;
  }

  private buildCards() {
    const backColor = new THREE.Color(this.cfg.backColor);
    for (let i = 0; i < this.shots.length; i++) {
      const group = new THREE.Group();
      group.visible = false;
      const frontMat = new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRONT_FRAG, side: THREE.FrontSide,
        transparent: true, depthTest: false, depthWrite: false,
        uniforms: { map: { value: null }, bg: { value: this.bg }, fade: { value: 0 } },
      });
      const backMat = new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: BACK_FRAG, side: THREE.BackSide,
        transparent: true, depthTest: false, depthWrite: false,
        uniforms: { map: { value: null }, color: { value: backColor }, bg: { value: this.bg }, fade: { value: 0 } },
      });
      const shadowMat = new THREE.MeshBasicMaterial({
        map: this.shadowTex, color: 0x000000, transparent: true, depthTest: false, depthWrite: false, opacity: 0,
      });
      const placeholder = new THREE.PlaneGeometry(1, 1);
      const front = new THREE.Mesh(placeholder, frontMat);
      const back = new THREE.Mesh(placeholder, backMat);
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
      group.add(shadow, back, front);
      this.scene.add(group);
      this.cards.push({ group, front, back, shadow, frontMat, backMat, shadowMat, ready: false, width: 1, height: 1 });
    }
  }

  private async loadAll() {
    const maxTex = Math.min(4096, this.renderer.capabilities.maxTextureSize);
    const aniso = this.renderer.capabilities.getMaxAnisotropy();
    // Load nearest-to-focus first so the opening composition is ready immediately.
    const order = this.shots.map((_, i) => i).sort((a, b) => Math.abs(a - this.target) - Math.abs(b - this.target));
    let readyCount = 0;
    const firstBatch = Math.min(order.length, 6);
    await Promise.all(
      order.map(async (i, rank) => {
        try {
          const { canvas, aspect } = await loadShot(this.shots[i].src, maxTex);
          if (this.disposed) return;
          const tex = new THREE.CanvasTexture(canvas);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = aniso;
          tex.generateMipmaps = true;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          this.renderer.initTexture(tex); // upload now, not on first visible frame (no pop-in)
          this.setCardImage(i, tex, aspect);
        } catch (e) {
          console.warn('[helix] failed to load', this.shots[i].src, e);
        }
        readyCount++;
        if (readyCount === firstBatch || (rank === order.length - 1 && readyCount <= firstBatch)) this.onReady?.();
        this.dirty = true;
      }),
    );
  }

  private setCardImage(i: number, tex: THREE.Texture, aspect: number) {
    const c = this.cfg;
    let w = c.cardWidth, h = w / aspect;
    if (h > c.cardMaxHeight) { h = c.cardMaxHeight; w = h * aspect; }
    const card = this.cards[i];
    const geo = roundedRect(w, h, c.cornerRadius);
    card.front.geometry.dispose();
    card.front.geometry = geo;
    card.back.geometry = geo;
    card.frontMat.uniforms.map.value = tex;
    card.backMat.uniforms.map.value = tex;
    card.shadow.scale.set(w * 1.22, h * 1.3, 1);
    card.shadow.position.set(0, -h * 0.07, -0.06);
    card.width = w; card.height = h;
    card.ready = true;
  }

  private loop(now: number) {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    if (!this.active) return;

    const diff = this.target - this.current;
    if (Math.abs(diff) > 0.0004) {
      this.current += diff * (1 - Math.exp(-this.cfg.smoothing * dt));
      this.dirty = true;
    } else if (diff !== 0) {
      this.current = this.target;
      this.dirty = true;
    }
    if (!this.dirty) return;
    this.dirty = false;
    this.update();
    this.renderer.render(this.scene, this.camera);
    this.onFrame?.(this.current);
  }

  private update() {
    const c = this.cfg;
    const p = this.pose;
    for (let i = 0; i < this.cards.length; i++) {
      const card = this.cards[i];
      const d = i - this.current;
      if (!card.ready || Math.abs(d) > c.visibleRange) { card.group.visible = false; continue; }
      poseFor(d, c, p);
      const g = card.group;
      g.visible = p.fade <= 0.93;
      if (!g.visible) continue;
      g.position.set(p.x, p.y, p.z);
      g.rotation.y = p.rotY;
      g.scale.setScalar(p.scale);
      card.frontMat.uniforms.fade.value = p.fade;
      card.backMat.uniforms.fade.value = Math.min(1, p.fade + 0.15);
      // Shadow only reads correctly when the card faces the camera side.
      const facing = Math.max(0, Math.cos(p.rotY + Math.atan2(p.x, this.camera.position.z - p.z)));
      card.shadowMat.opacity = c.shadowOpacity * (1 - p.fade) * facing * (0.55 + 0.45 * p.focus);
      card.shadow.visible = card.shadowMat.opacity > 0.003;
    }
    // Layer cards back-to-front by distance to the camera, like sheets of paper.
    // (A depth buffer would let neighbouring cards slice through each other.)
    const cam = this.camera.position;
    this.order.length = 0;
    for (let i = 0; i < this.cards.length; i++) {
      const g = this.cards[i].group;
      if (g.visible) this.order.push({ i, dist: g.position.distanceToSquared(cam) });
    }
    this.order.sort((a, b) => b.dist - a.dist);
    this.order.forEach(({ i }, k) => {
      const card = this.cards[i];
      card.shadow.renderOrder = k * 3;
      card.back.renderOrder = k * 3 + 1;
      card.front.renderOrder = k * 3 + 2;
    });
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    for (const card of this.cards) {
      card.front.geometry.dispose();
      card.shadow.geometry.dispose();
      (card.frontMat.uniforms.map.value as THREE.Texture | null)?.dispose();
      card.frontMat.dispose(); card.backMat.dispose(); card.shadowMat.dispose();
    }
    this.shadowTex.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
