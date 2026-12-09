# 37 · Shader gradient frame

> A slow, flowing shader gradient plays as the loader, darkens with a debossed wordmark, then the page slides up over it and leaves the gradient alive as a thin rounded frame around the screen.

| | |
|---|---|
| Category | Loading and intro |
| Trigger | load, then always on |
| Intensity | signature |
| Difficulty | medium |
| Stack | raw WebGL (one fragment shader) + GSAP core + CSS `clip-path: path()` |
| Seen on | [Partizan](https://partizan.com/) ([SOTD Jul 26, 2026](https://www.awwwards.com/sites/partizan)) · [Chande Bootcamp](http://chandebootcamp.com/) ([SOTD Nov 30, 2026](https://www.awwwards.com/sites/chande-bootcamp-2026)) |
| Demo | [`demos/37-shader-gradient-frame.html`](../../demos/37-shader-gradient-frame.html) |

## What happens
1. The screen starts as plain paper. A pale, liquid gradient fades in over it and keeps flowing (0.6 s fade, the noise warp never stops).
2. The palette shifts from pale grey to night and deep teal, with an ember glow rising at the bottom (1.1 s, power2.inOut).
3. A debossed wordmark presses into the gradient in the middle of the screen (0.8 s fade, starting 0.45 s into the palette shift).
4. The page sheet slides up from below the screen and stops one frame-width (12 px) from every edge, so the gradient stays visible as a rounded frame (0.85 s, power3.inOut). The header rides up with the sheet.
5. The headline lines rise and the content tiles fade up, one after another (0.9 s expo.out, 60–80 ms stagger).
6. The frame keeps flowing while you use the page and speeds up slightly while you scroll.

## Use it when / skip it when
- Use it for studios, production companies, events and portfolios where the first second should feel like the brand, and where you want one motif that stays on every page.
- Use it when the page itself is calm (white sheet, image grid). The frame is the only moving colour, so it needs space around it.
- Skip it for content-heavy sites (news, docs, shops) where a 2.4 s intro and a permanently moving edge get in the way.
- Skip it if your visitors are on low-end phones and the site already uses WebGL elsewhere. Use 04 (layered curtain lift) for a cheap intro instead.

## Motion values
- Gradient fade in: 0.6 s, `power1.out` (Partizan: about 2 s on its first visit; trim it for repeat visits).
- Palette shift light → dark: 1.1 s, `power2.inOut` (`cubic-bezier(0.45, 0, 0.55, 1)`), starting at 0.3 s (Partizan about 1 s).
- Wordmark: 0.8 s fade at 0.75 s; deboss = 14% darker inside, 6% shadow on the top-left inner edge, 9% light on the bottom-right inner edge.
- Sheet slide: from `100vh + 40px` to `0`, 0.85 s, `power3.inOut` (`cubic-bezier(0.65, 0, 0.35, 1)`), at 1.55 s (Partizan: about 0.6 s).
- Frame: 12 px wide with a 16 px inner radius (8 px / 12 px on phones; Partizan uses about 10 px).
- Content: lines from `yPercent: 110`, 0.9 s `expo.out`, stagger 0.08 s; tiles from `y: 40` with stagger 0.06 s, starting at 2.25 s.
- Flow speed: time × 0.05 in the shader; scroll speed (px per frame, capped at 60) adds up to about 7× and eases back at 8% per frame.
- Total intro: about 3.2 s until the last tile lands, with the page readable at 2.4 s.

## Build it
One fixed canvas sits on top of the page with `pointer-events: none`. A full-screen triangle draws a domain-warped noise gradient at 60% resolution (the gradient is soft, so the browser's upscale is invisible). The canvas is clipped to "screen minus a rounded hole" with `clip-path: path(evenodd, ...)`, so the frame edge stays crisp at any resolution. The intro moves the hole and the page together.

### HTML
```html
<!-- In <head>, before the stylesheet: hide the page until the loader runs; show it anyway after 3 s. -->
<script>
  document.documentElement.classList.add('js-frame');
  setTimeout(() => { if (!window.frameReady) document.documentElement.classList.remove('js-frame'); }, 3000);
</script>

<canvas class="frame-gl" aria-hidden="true"></canvas>
<main class="page">
  <header class="bar"><a class="logo" href="/" data-in>kessel</a><a href="/work" data-in>Work</a></header>
  <h1 class="title"><span class="ln"><span>Films for people who</span></span><span class="ln"><span>stay for the credits.</span></span></h1>
  <section class="grid">
    <a class="tile" href="/work/tidewater" data-tile><img src="/img/tidewater.jpg" alt="Tidewater, brand film"></a>
    <a class="tile" href="/work/night-bus" data-tile><img src="/img/night-bus.jpg" alt="Night Bus, music video"></a>
    <a class="tile" href="/work/gold-hour" data-tile><img src="/img/gold-hour.jpg" alt="Gold Hour, documentary"></a>
  </section>
</main>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
```

### CSS
```css
:root { --frame: 12px; --radius: 16px; --sheet: #f1eee8; }
body { margin: 0; background: var(--sheet); color: #111; font-family: system-ui, sans-serif; }

/* The loader canvas covers everything; JS clips a hole in it. The CSS gradient shows if WebGL is missing. */
.frame-gl { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 50; pointer-events: none; display: none;
  background: radial-gradient(120% 90% at 35% 110%, #5a2a14, transparent 55%), linear-gradient(160deg, #0e0e10 30%, #0b2a30); }
.js-frame .frame-gl { display: block; }
.js-frame .page { visibility: hidden; }
.frame-ready .page { visibility: visible; }

/* The page padding equals the frame, so nothing important hides under it. */
.page { padding: var(--frame); min-height: 100vh; }
.bar { position: sticky; top: var(--frame); z-index: 5; display: flex; justify-content: space-between; padding: 16px 20px;
  background: var(--sheet); border-radius: var(--radius) var(--radius) 0 0; }
.title { margin: 0; padding: 32px 20px 24px; font-size: clamp(38px, 5.4vw, 84px); letter-spacing: -0.05em; line-height: .92; }
.ln { display: block; overflow: clip; padding-bottom: .08em; margin-bottom: -.08em; }
.ln > span { display: block; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 10px; padding: 0 10px; }
.tile { border-radius: 10px; overflow: hidden; }
.tile img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; }

@media (max-width: 720px) { :root { --frame: 8px; --radius: 12px; } }
```

### JS
```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const canvas = document.querySelector('.frame-gl');
const page = document.querySelector('.page');
const RES = 0.6;                       // render the soft gradient at 60% size
const WORD = 'kessel';
const PALETTE = { lightA: '#f1eee8', lightB: '#ccd5d9', darkA: '#08080b', darkB: '#042930', glow: '#ff5b1f' };
const S = { p: 0, word: 0, fade: 0, hole: 1 }; // p: light -> dark, hole: 1 = below the screen, 0 = docked
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

const FRAG = `precision mediump float;
varying vec2 vUv;
uniform vec2 uRes; uniform float uTime, uP, uWord; uniform sampler2D uText;
uniform vec3 uLightA, uLightB, uDarkA, uDarkB, uGlow;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return v; }
void main(){
  vec2 p = (vUv - .5) * vec2(uRes.x / uRes.y, 1.);
  float t = uTime * .05;
  vec2 q = vec2(fbm(p * 1.1 + t), fbm(p * 1.1 - t + 4.2));          // domain warp
  float n = fbm(p * .9 + q * 1.7 + vec2(t * .6, -t * .4));
  vec3 light = mix(uLightA, uLightB, smoothstep(.35, .85, n + p.x * .35 + p.y * .2));
  vec3 dark = mix(uDarkA, uDarkB, smoothstep(.3, .9, n + p.x * .55 + p.y * .25));
  float glow = smoothstep(.85, 0., length((vUv - vec2(.36 + .08 * sin(t * 4.), -.08)) * vec2(1., 1.5)) - .25 * n);
  dark += uGlow * glow * glow * (.55 + .35 * n);
  vec3 col = mix(light, dark, uP);
  vec2 d = vec2(-2., 2.) / uRes;                                   // light from the top left
  float m = texture2D(uText, vUv).r, tl = texture2D(uText, vUv + d).r, br = texture2D(uText, vUv - d).r;
  col *= 1. - .14 * m * uWord;
  col += (.09 * max(m - br, 0.) - .06 * max(m - tl, 0.)) * uWord;
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * .04; // film grain
  gl_FragColor = vec4(col, 1.);
}`;

const gl = canvas.getContext('webgl', { antialias: false });
const U = {}, textCanvas = document.createElement('canvas');
if (gl) {
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 vUv; void main(){ vUv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one big triangle
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  ['uRes', 'uTime', 'uP', 'uWord', 'uText', 'uLightA', 'uLightB', 'uDarkA', 'uDarkB', 'uGlow'].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
  Object.entries(PALETTE).forEach(([k, v]) => gl.uniform3fv(U['u' + k[0].toUpperCase() + k.slice(1)], rgb(v)));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
}

// Draw the wordmark once into a blurred 2D mask; the shader debosses it.
function drawWordmark() {
  if (!gl) return;
  const w = (textCanvas.width = canvas.width), h = (textCanvas.height = canvas.height), c = textCanvas.getContext('2d');
  const size = Math.min(w * 0.2, h * 0.34);
  c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
  c.filter = `blur(${Math.max(1, size * 0.012)}px)`;
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `700 ${size}px system-ui, sans-serif`;
  c.fillText(WORD, w / 2, h / 2);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, textCanvas);
}

const cssPx = (name) => parseFloat(getComputedStyle(root).getPropertyValue(name));
// Clip the canvas to "screen minus a rounded hole". The hole is the page; S.hole slides both up from below.
function clip() {
  const W = innerWidth, H = innerHeight, f = cssPx('--frame'), r = cssPx('--radius');
  const off = S.hole * (H + 40), x0 = f, x1 = W - f, y0 = f + off, y1 = H - f + off;
  canvas.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z M${x0 + r} ${y0}H${x1 - r}A${r} ${r} 0 0 1 ${x1} ${y0 + r}` +
    `V${y1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}H${x0 + r}A${r} ${r} 0 0 1 ${x0} ${y1 - r}V${y0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}Z")`;
  page.style.transform = off ? `translateY(${off}px)` : '';
}

function resize() {
  canvas.width = Math.round(innerWidth * RES);
  canvas.height = Math.round(innerHeight * RES);
  if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
  drawWordmark(); clip(); draw();
}

let time = 7, last = performance.now(), speed = 1, lastY = scrollY, running = false;
function draw() {
  canvas.style.opacity = S.fade;
  if (!gl) return;
  gl.uniform2f(U.uRes, canvas.width, canvas.height);
  gl.uniform1f(U.uTime, time); gl.uniform1f(U.uP, S.p); gl.uniform1f(U.uWord, S.word);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const v = Math.min(Math.abs(scrollY - lastY), 60); lastY = scrollY;
  speed += (1 + v * 0.12 - speed) * 0.08;    // flow speeds up while scrolling
  time += dt * speed;
  draw();
  if (running) requestAnimationFrame(tick);
}
function start() { if (!running && !reduce) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else start(); });
addEventListener('resize', resize);

function intro() {
  const bar = page.querySelectorAll('[data-in]'), lines = page.querySelectorAll('.ln > span'), tiles = page.querySelectorAll('[data-tile]');
  gsap.set(bar, { autoAlpha: 0, y: 10 });
  gsap.set(lines, { yPercent: 110 });
  gsap.set(tiles, { autoAlpha: 0, y: 40 });
  return gsap.timeline({ onUpdate: clip })
    .to(S, { fade: 1, duration: 0.6, ease: 'power1.out' }, 0)
    .to(S, { p: 1, duration: 1.1, ease: 'power2.inOut' }, 0.3)
    .to(S, { word: 1, duration: 0.8, ease: 'power1.out' }, 0.75)
    .to(S, { hole: 0, duration: 0.85, ease: 'power3.inOut' }, 1.55)
    .to(bar, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.03 }, 1.6)
    .to(lines, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 2.25)
    .to(tiles, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, 2.35);
}

window.frameReady = true;
if (reduce) Object.assign(S, { p: 1, word: 1, fade: 1, hole: 0 }); // static final frame, no loop
resize();
root.classList.add('frame-ready');
if (!reduce) { start(); intro(); }
document.fonts.ready.then(() => { drawWordmark(); draw(); });
```

## Variants
- **Mosaic field** (seen on [Chande Bootcamp](http://chandebootcamp.com/)): sample the same gradient in tiles. Before computing `p`, snap to a cell: `vec2 cell = floor(gl_FragCoord.xy / 14.); vec2 uv = (cell + .5) * 14. / uRes;`, then cut each cell into a rounded square with a small SDF (`step(length(max(abs(fract(gl_FragCoord.xy / 14.) - .5) - .3, 0.)), .12)`). Chande slides the cells slowly and shows the page background in the gaps.
- **Full-bleed background** (seen on [Partizan](https://partizan.com/) inner pages): skip the hole and put the canvas behind the content with `z-index: -1`; run only the palette shift on load.
- **Frame that appears on scroll**: start with `--frame: 0` and grow it to 12 px over the first 300 px of scroll; call `clip()` from the scroll handler. The page then starts full-bleed and gets framed as you leave the hero.
- **Per-section palette**: keep two palettes as uniforms and tween a `uMix` value with ScrollTrigger as sections pass (see 17), so the frame changes colour with the content.

## Accessibility and performance
- Reduced motion: no loop and no intro. The script draws one frame with the final dark palette and the hole docked, then stops; the page is readable at once.
- No-JS / failure: the `js-frame` class comes from the inline head script and is removed after 3 s if the main script never runs, so the page always shows. Without WebGL the canvas falls back to its CSS gradient, still clipped to a frame.
- Mobile and touch: the frame drops to 8 px. `pointer-events: none` keeps the canvas from eating taps. Recompute the clip on `resize` (mobile toolbars change `innerHeight`).
- Performance: render at 60% size (or less on 4K screens), use 4 fbm octaves at most, pause on `visibilitychange`, and avoid `preserveDrawingBuffer`. The hole region is still shaded under the clip, so keep the shader cheap rather than adding scissor tricks. Don't put a second WebGL canvas on the same page.
- Keep the intro under about 2.5 s to readable content, and skip it on repeat visits in the same session (store a flag in `sessionStorage`).

## Common mistakes
- Clipping with a CSS mask or an inset border instead of `path(evenodd, ...)`: you lose the rounded inner corners or the crisp edge at low render resolution.
- Moving the hole and the page separately. Tween one value and set both the clip and the page `transform` from it, or the page lags behind its own sheet.
- Leaving `transform` on the page after the intro. It breaks `position: fixed` and `sticky` children; clear it when the offset reaches 0.
- Drawing the wordmark before the web font loads. Redraw the mask on `document.fonts.ready`, or the loader shows the fallback font.
- Letting the gradient move fast. At more than about 0.1 noise units per second it reads as a screensaver; the frame should feel like weather, not a light show.

## Pairs well with
- 06 (line mask reveal): the headline lines rise as the sheet docks.
- 01 (counter preloader): put a small counter on the gradient while assets load.
- 18 (footer reveal): the frame and a fixed footer make the page feel like a card lifted off the background.
- 17 (theme shift): shift the frame palette with the sections.
