# 38 · Scroll-driven 3D product

> A 3D product turns from a front view to a three-quarter angle as you scroll, slides apart into its layers along one axis, and thin leader lines draw out to labels for each part.

| | |
|---|---|
| Category | WebGL, 3D and physics |
| Trigger | scroll |
| Intensity | signature |
| Difficulty | hard |
| Stack | three.js + GSAP ScrollTrigger + Lenis |
| Seen on | [Prägen Hätlen](https://www.pragenhatlen.com/) ([SOTD Nov 27, 2026](https://www.awwwards.com/sites/pragen-hatlen)) · [Ciao Energy](https://www.ciaoenergy.com/) ([SOTD Jul 30, 2026](https://www.awwwards.com/sites/ciao-energy-launch-website)) · [PX PUSH](https://pxpush.com/) ([SOTD Aug 15, 2026](https://www.awwwards.com/sites/px-push)) |
| Demo | [`demos/38-scroll-3d-product.html`](../../demos/38-scroll-3d-product.html) |

## What happens
1. The product sits front-on beside the hero headline, floating slightly and tilting toward the cursor.
2. Over the first 30% of a ~4-viewport pinned section it turns to a three-quarter angle and moves to the centre; the headline fades up and out.
3. From 30% to 56% the layers slide apart along the product's own axis (crystal, bezel, hands, dial, case, movement, rotor, caseback), so every layer stays readable.
4. Once it's fully apart, leader lines draw from each part's rim to mono labels on both sides, 80 ms apart (0.5 s each). The model keeps turning slowly while you read.
5. Past 84% the labels clear, the parts close back up and the product swings to the other side for the closing line.

## Use it when / skip it when
- Use it for a product launch or a single hero product with real inner structure: watches, headphones, cans, shoes, devices, furniture joints.
- Use it when the parts are the story ("seven layers", "three materials").
- Skip it for catalogues with many products, or when you don't have a clean part breakdown. Use 12 (media grows to full-bleed) with a product film instead.
- Skip it if the audience is mostly on low-end phones; use 16 (sticky scenes with a progress rail) with stills.

## Motion values
- Section: 520vh tall with a sticky 100vh stage, so about 4 viewports (2,900 px at 720 px tall) of scrub. Prägen Hätlen scrubs each 3D sequence over 3,000 to 4,000 px; Ciao Energy uses about 1,125 px per camera "shot".
- Scrub: linear progress from ScrollTrigger, smoothed twice: Lenis `lerp: 0.1`, then `progress += (target - progress) * 0.12` per frame.
- Keyframes (progress → pose): 0 front; 0.07 hold; 0.30 turned (`rx -0.55, ry 0.78` rad) and centred; 0.56 fully exploded; 0.80 still exploded, drifting to `ry 1.02`; 1.0 reassembled on the other side. Smoothstep between keys (`t * t * (3 - 2t)`), the scrubbed version of `power1.inOut`.
- Explode distances along the local axis, in units of the 1-unit case radius: crystal +2.1, bezel +1.6, hands +1.15, dial +0.72, movement −0.8, rotor −1.3, caseback −1.85. One axis only (Prägen Hätlen).
- Labels: line draw 0.5 s `expo.out` (`cubic-bezier(0.16, 1, 0.3, 1)`), 80 ms stagger (Prägen Hätlen), text fades 150 ms after its line.
- Pointer tilt: ±0.12 rad on x, ±0.17 rad on y, lerped at 0.06 per frame.

## Build it
Everything is built from three.js primitives (lathe, cylinders, rings, extruded gears) plus one canvas texture for the dial. No model files.

### HTML
```html
<section class="product" data-product>
  <div class="stage" data-stage>
    <canvas role="img" aria-label="3D model of the watch"></canvas>
    <svg class="leaders" data-leaders aria-hidden="true"></svg>
    <ul class="callouts" data-callouts>
      <li data-part="crystal">[+] Sapphire crystal</li>
      <li data-part="bezel">[+] Ceramic bezel</li>
      <li data-part="hands">[+] Hand stack</li>
      <li data-part="dial">[+] Paper-white dial</li>
      <li data-part="movement">[+] Automatic movement</li>
      <li data-part="rotor">[+] Tungsten rotor</li>
      <li data-part="caseback">[+] Exhibition caseback</li>
    </ul>
  </div>
</section>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js"></script>
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/" } }
</script>
<script type="module" src="product-3d.js"></script>
```

### CSS
```css
:root { --stage-bg: #0e0e10; --label: #f1eee8; --line: rgba(241, 238, 232, .5); --accent: #ff5b1f; }
.product { height: 520vh; }
.stage { position: sticky; top: 0; height: 100vh; overflow: hidden; background: var(--stage-bg); color: var(--label); }
.stage canvas, .leaders { position: absolute; inset: 0; width: 100%; height: 100%; }
.leaders { pointer-events: none; overflow: visible; }
.leaders polyline { fill: none; stroke: var(--line); stroke-dasharray: 1; stroke-dashoffset: 1;
  transition: stroke-dashoffset .5s cubic-bezier(0.16, 1, 0.3, 1) calc(var(--i) * 80ms); }
.callouts { list-style: none; margin: 0; padding: 0; font: 11px/1.3 ui-monospace, monospace; text-transform: uppercase; letter-spacing: .05em; }
/* Without WebGL the labels stay a readable list */
.has-3d .callouts li { position: absolute; left: 0; top: 0; white-space: nowrap; opacity: 0;
  transition: opacity .4s calc(var(--i) * 80ms + 150ms); }
.stage.is-labelled .callouts li { opacity: 1; }
.stage.is-labelled .leaders polyline { stroke-dashoffset: 0; }
@media (prefers-reduced-motion: reduce) { .product { height: auto; } .stage { position: relative; } }
```

### JS
```js
// product-3d.js
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = document.querySelector('[data-stage]');
const renderer = new THREE.WebGLRenderer({ canvas: stage.querySelector('canvas'), antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.NeutralToneMapping;
document.documentElement.classList.add('has-3d');
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5; // the room is bright; metal looks white without this
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(3, 5, 6); scene.add(sun);

// ---- Model from primitives ----
const mat = (color, metalness, roughness, extra) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
const steel = mat(0xd6d4cf, 1, 0.2), brushed = mat(0xa9a7a2, 1, 0.45), gold = mat(0xd8c08c, 1, 0.34);
const accent = mat(0xff5b1f, 0.2, 0.4), ink = mat(0x1b2a4a, 0.8, 0.3), ceramic = mat(0x17171b, 0.3, 0.3);
const disc = (r, h, m) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 72), m); o.rotation.x = Math.PI / 2; return o; };
const group = (...kids) => { const g = new THREE.Group(); g.add(...kids); return g; };

function dialTexture() {
  const c = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 });
  const g = c.getContext('2d');
  g.translate(512, 512);
  g.fillStyle = '#f3eee6'; g.fillRect(-512, -512, 1024, 1024);
  g.fillStyle = '#111';
  for (let i = 0; i < 60; i++) { // minute ticks, and an hour index every fifth
    g.save(); g.rotate((i * Math.PI) / 30); g.fillRect(-2, -500, 4, i % 5 ? 16 : 30);
    if (i % 5 === 0) g.fillRect(-11, -440, 22, 100);
    g.restore();
  }
  g.textAlign = 'center'; g.font = '700 50px system-ui'; g.fillText('MERID', 0, -200);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function gear(r, teeth, m) {
  const s = new THREE.Shape(), n = teeth * 4, depth = r * 0.16;
  for (let i = 0; i <= n; i++) { // square teeth: inner, outer, outer, inner
    const a = (i / n) * Math.PI * 2, rr = i % 4 === 1 || i % 4 === 2 ? r : r - depth;
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr);
  }
  return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), m);
}

const watch = new THREE.Group();
const parts = {};
// baseZ: assembled position; explodeZ: extra offset at full explode; rim: radius the callout line attaches to
function layer(name, obj, baseZ, explodeZ, rim) { obj.userData = { baseZ, explodeZ, rim }; parts[name] = obj; watch.add(obj); }
const profile = [[0.87, 0.2], [1, 0.2], [1.07, 0], [1, -0.2], [0.87, -0.2], [0.87, 0.2]].map(([x, y]) => new THREE.Vector2(x, y));
const shell = new THREE.Mesh(new THREE.LatheGeometry(profile, 96), steel);
shell.rotation.x = Math.PI / 2;
// an open cylinder makes a band that loops behind the case like a strap on a wrist
const strap = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.7, 96, 1, true), mat(0x2b211c, 0, 0.75, { side: THREE.DoubleSide }));
strap.rotation.z = Math.PI / 2; strap.position.z = -1.75;
const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.17, 24), brushed);
crown.rotation.z = Math.PI / 2; crown.position.x = 1.15;
layer('case', group(shell, strap, crown), 0, 0, 1.07);
layer('crystal', disc(0.88, 0.04, mat(0xcfe3ff, 0, 0.02, { transparent: true, opacity: 0.15 })), 0.24, 2.1, 0.88);
layer('bezel', new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.08, 12, 96), ceramic), 0.2, 1.6, 1.02);
const hour = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.48, 0.012).translate(0, 0.2, 0), ink);
const minute = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.012).translate(0, 0.31, 0.02), ink);
const second = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.9, 0.012).translate(0, 0.29, 0.04), accent);
hour.rotation.z = -2.66; minute.rotation.z = -0.94;
layer('hands', group(hour, minute, second), 0.15, 1.15, 0.5);
layer('dial', group(new THREE.Mesh(new THREE.CircleGeometry(0.87, 96), mat(0xffffff, 0, 0.55, { map: dialTexture() }))), 0.12, 0.72, 0.87);
const gears = [[0.34, 30, -0.28, 0.2], [0.22, 22, 0.32, 0.3], [0.16, 16, 0.18, -0.38]].map(([r, t, x, y]) => {
  const g = gear(r, t, steel); g.position.set(x, y, 0.04); return g;
});
layer('movement', group(disc(0.84, 0.08, gold), ...gears), -0.04, -0.8, 0.84);
const rotor = group(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.045, 64, 1, false, 0, Math.PI), mat(0x46464d, 1, 0.3)));
rotor.children[0].rotation.x = Math.PI / 2;
layer('rotor', rotor, -0.13, -1.3, 0.8);
layer('caseback', group(disc(1, 0.07, brushed)), -0.22, -1.85, 1);
scene.add(watch);

// ---- Scroll keyframes ----
const keys = [
  { p: 0, rx: 0, ry: 0, rz: 0, x: 0.95, s: 1, e: 0 },
  { p: 0.07, rx: 0, ry: -0.12, rz: 0, x: 0.95, s: 1, e: 0 },
  { p: 0.3, rx: -0.55, ry: 0.78, rz: -0.12, x: -0.1, s: 0.9, e: 0 },
  { p: 0.56, rx: -0.6, ry: 0.86, rz: -0.12, x: -0.25, s: 0.8, e: 1 },
  { p: 0.8, rx: -0.62, ry: 1.02, rz: -0.1, x: -0.25, s: 0.8, e: 1 },
  { p: 1, rx: -0.15, ry: -0.5, rz: 0.05, x: -0.95, s: 1, e: 0 },
];
const smooth = (t) => t * t * (3 - 2 * t);
function pose(p) {
  let i = 0; while (i < keys.length - 2 && p > keys[i + 1].p) i++;
  const a = keys[i], b = keys[i + 1], t = smooth(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))));
  const out = {}; for (const k in a) out[k] = a[k] + (b[k] - a[k]) * t; return out;
}

let target = reduce ? 0.62 : 0, progress = target; // reduced motion: hold the labelled exploded view
if (!reduce) {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  ScrollTrigger.create({ trigger: '[data-product]', start: 'top top', end: 'bottom bottom', onUpdate: (st) => { target = st.progress; } });
}

// ---- Callouts: pick the rim point furthest toward each label column ----
const svg = stage.querySelector('[data-leaders]');
const callouts = [...stage.querySelectorAll('[data-callouts] li')].map((li, i) => {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
  line.setAttribute('pathLength', '1'); line.style.setProperty('--i', i); li.style.setProperty('--i', i); svg.append(line);
  return { li, line, obj: parts[li.dataset.part] };
});
const v = new THREE.Vector3();
function layoutCallouts(w, h) {
  const cols = { 1: [], '-1': [] };
  for (const c of callouts) {
    const { rim, explodeZ } = c.obj.userData, side = explodeZ > 0 ? 1 : -1;
    let best = -Infinity;
    for (let k = 0; k < 24; k++) {
      v.set(Math.cos(k * 0.2618) * rim, Math.sin(k * 0.2618) * rim, 0);
      c.obj.localToWorld(v).project(camera);
      const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h, score = side * sx - side * sy * 0.25;
      if (score > best) { best = score; c.ax = sx; c.ay = sy; }
    }
    cols[side].push(c);
  }
  const gap = Math.min(h * 0.56, w * 0.3);
  for (const side of [1, -1]) {
    let y = -Infinity;
    for (const c of cols[side].sort((a, b) => a.ay - b.ay)) {
      y = Math.max(c.ay, y + 40); // keep labels at least 40 px apart
      const lw = c.li.offsetWidth;
      const x = side > 0 ? Math.min(w / 2 + gap, w - 24 - lw) : Math.max(w / 2 - gap, 24 + lw);
      c.li.style.transform = `translate(${side > 0 ? x : x - lw}px, ${y - 8}px)`;
      const end = x - side * 10;
      c.line.setAttribute('points', `${c.ax},${c.ay} ${end - side * 34},${y} ${end},${y}`);
    }
  }
}

// ---- Resize, tilt, render ----
let w = 1, h = 1;
function resize() {
  w = stage.clientWidth; h = stage.clientHeight; renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.z = w / h < 1 ? (9.6 / Math.max(w / h, 0.5)) * 0.62 : 9.6; // pull back on portrait screens
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => { tilt.tx = (e.clientY / innerHeight - 0.5) * 0.25; tilt.ty = (e.clientX / innerWidth - 0.5) * 0.35; });
let onScreen = true;
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(stage);

function render() {
  progress += (target - progress) * 0.12;
  const s = pose(progress);
  tilt.x += (tilt.tx - tilt.x) * 0.06; tilt.y += (tilt.ty - tilt.y) * 0.06;
  watch.rotation.set(s.rx + tilt.x, s.ry + tilt.y, s.rz);
  watch.position.x = w / h < 1 ? 0 : s.x;
  watch.scale.setScalar(s.s * (w / h < 1 ? 0.7 : 1));
  for (const o of Object.values(parts)) o.position.z = o.userData.baseZ + s.e * o.userData.explodeZ;
  if (!reduce) {
    const t = performance.now() / 1000;
    second.rotation.z = (-t * Math.PI) / 30; rotor.rotation.z = t * 0.5;
    gears.forEach((g, i) => { g.rotation.z = (t * (i % 2 ? 0.6 : -0.4)) / (i + 1); });
  }
  watch.updateMatrixWorld(); renderer.render(scene, camera);
  const labelled = progress > 0.54 && progress < 0.84;
  stage.classList.toggle('is-labelled', labelled);
  if (labelled) layoutCallouts(w, h);
}
if (reduce) document.fonts.ready.then(render);
else gsap.ticker.add(() => onScreen && render());
```

## Variants
- **Camera operator** (seen on [Ciao Energy](https://www.ciaoenergy.com/)): keep the model still and keyframe `camera.position`, a `lookAt` target and the background colour per section instead of rotating parts. Add `{ p, cx, cy, cz, tx, ty, tz }` keys and call `camera.lookAt(tx, ty, tz)` each frame.
- **Docking logo** (seen on [PX PUSH](https://pxpush.com/)): render a small spinning mark in its own canvas, then scrub the canvas wrapper's `x`, `y` and `scale` from the hero slot into the header with a ScrollTrigger `scrub: true` tween.
- **Drinks can**: lathe one profile for the body (narrow neck, rolled rim), a cylinder for the lid and a torus for the tab. Explode only lid, tab and a label sleeve (an open cylinder with the label texture), and add a slow `rotation.y` spin instead of the layer drift.

## Accessibility and performance
- Reduced motion: no scrub. The section becomes one screen tall and shows the labelled, exploded pose as a still; the hands and gears don't move.
- No-JS / failure: the callouts are a plain `<ul>` that stays readable until `has-3d` is added after the renderer starts. Wrap `new WebGLRenderer` in try/catch and leave the list if it throws.
- Mobile and touch: the camera pulls back on portrait screens and the model scales to 0.7. Below about 0.8 aspect, list the labels under the model instead of drawing leader lines (the demo does this). Tilt is pointer-only; on touch the scroll pose is enough.
- Performance: one draw call per mesh, so keep repeated parts in an `InstancedMesh` (the demo's bracelet is 150 links in two draws). Cap DPR at 2, render only while the stage is on screen, and build canvas textures after `document.fonts.ready` if they use web fonts. Don't use `MeshPhysicalMaterial` transmission for glass; a transparent standard material with a strong environment reads as glass for a fraction of the cost.

## Common mistakes
- Exploding along several axes at once. Parts drift into a cloud and the "layers" story is lost; keep one axis (the product's own) and rotate the whole group.
- A bright environment with no `environmentIntensity` control, so all the steel renders flat white.
- Labels placed at fixed screen spots. They drift off the parts as the model turns; project a rim point every frame and only relax the labels vertically.
- Scrubbing labels in and out with the scroll. They flicker mid-scroll; trigger them with a class at a threshold and let CSS transitions finish.
- Too many shots. More than five or six poses turns a reveal into a slow tour.

## Pairs well with
- 16 (sticky scenes with a progress rail): add a rail or chapter label beside the stage so people know how far the sequence goes.
- 06 (line mask reveal): reveal the hero and closing headlines around the 3D sequence.
- 17 (theme shift): shift the stage background between chapters, as Ciao Energy does.
- 01 (counter preloader): cover the model and texture build with a short counter.
