# 32 · Gooey blob reveal

> A soft, liquid-edged blob follows the cursor over an image and cuts through it, showing a second layer underneath (here, the construction drawing on graph paper).

| | |
|---|---|
| Category | Cursor and hover |
| Trigger | hover |
| Intensity | medium |
| Difficulty | medium |
| Stack | Vanilla JS + inline SVG (mask + goo filter) |
| Seen on | [Grids, DES Season 03](https://grids03.obys.agency/) ([SOTD Nov 2, 2026](https://www.awwwards.com/sites/grids-1)) |
| Demo | [`demos/32-gooey-blob-reveal.html`](../../demos/32-gooey-blob-reveal.html) |

## What happens
1. Entering an image grows a blob under the pointer (about 0.3 s). Inside it you see the second layer: graph paper with the line drawing of the exact shape in the picture.
2. The blob trails the pointer by about 0.25 s. A chain of smaller circles chases it, so the blob stretches into a teardrop along the direction you move, and it swells a little with speed.
3. Three lumps orbit slowly inside it, so even when you stop, the edge keeps wobbling like liquid.
4. Rest for half a second and it relaxes to 80 % of its size; leave the image and it melts away in about 0.4 s.

## Use it when / skip it when
- Use it to show "what's underneath" in one gesture: sketch under render, plan under photo, before under after, the X-ray of a product, the raw texture under a finish.
- Use it on 1 to 4 large images per screen, around 280 px wide or bigger.
- Skip it on thumbnails and on images whose content must be seen in full (product photos on a PDP); the blob hides what people came for.
- For a whole-screen cursor effect use 31 pixel-gooey-trail; to swap the entire image on hover use 29 list-hover-preview.

## Motion values
- Blob: head radius 230 units on an 800-unit-wide card (about 29 % of the card width), so about 150 to 190 px across on a 290 px card. Grids shows a 150 to 250 px blob.
- Follow: exponential smoothing, time constant 0.07 s (about 0.25 s to catch up). Grids trails by about 0.2 to 0.3 s.
- Tail: 5 circles, each chasing the previous with a 0.04 s time constant, radii 82 % down to 30 % of the head.
- Speed swell: radius x (0.85 + 0.35 x energy), energy = speed / 1600 units per second, smoothed.
- Wobble: 3 lumps at 50 % ± 18 % of the radius from the centre, radius 52 % ± 12 %, orbiting at 0.8 to 1.3 rad/s.
- Grow 0.12 s, shrink 0.16 s time constants (about 0.3 s in, 0.4 s out); idle size 0.8 after 500 ms still. Grids melts the blob fully about 0.5 s after you stop (`idle: 0`).
- Goo: `feGaussianBlur stdDeviation 26`, alpha x 30 − 13.

## Build it
The image is a normal `<img>`. Over it sits an SVG with the same 4:5 viewBox; the second layer is drawn inside that SVG and masked. The mask holds a handful of white circles under a goo filter, and JS moves those circles. Everything stays in one SVG, so the filtered mask behaves the same in every browser (a CSS mask on an HTML element pointing at a filtered SVG mask does not).

### HTML
```html
<!-- once per page: the goo filter and the graph-paper pattern -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <filter id="reveal-goo" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1200" height="1400" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="26"/>
      <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -13"/>
    </filter>
    <pattern id="bp-grid" width="100" height="100" patternUnits="userSpaceOnUse">
      <path class="bp-minor" d="M20 0V100M40 0V100M60 0V100M80 0V100M0 20H100M0 40H100M0 60H100M0 80H100"/>
      <path class="bp-major" d="M100 0H0V100"/>
    </pattern>
  </defs>
</svg>

<!-- per image: unique mask id; draw the hidden layer in 800 x 1000 image coordinates -->
<a class="reveal" href="/studies/arch" data-reveal>
  <img src="arch.jpg" alt="Arch study, a blue arch on a soft blue field" width="800" height="1000">
  <svg viewBox="0 0 800 1000" aria-hidden="true">
    <mask id="reveal-m1" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="1000">
      <g filter="url(#reveal-goo)" fill="#fff"></g>
    </mask>
    <g data-reveal-layer mask="url(#reveal-m1)">
      <rect class="bp-paper" width="800" height="1000"/>
      <rect width="800" height="1000" fill="url(#bp-grid)"/>
      <path class="bp-ink" d="M200 920V480A200 200 0 0 1 600 480V920Z"/>
      <path class="bp-dim" d="M200 962H600M200 946v32M600 946v32"/>
      <text class="bp-text" x="400" y="994">4 000</text>
    </g>
  </svg>
</a>
```

### CSS
```css
.reveal { position: relative; display: block; aspect-ratio: 4 / 5; overflow: hidden; cursor: crosshair; touch-action: pan-y;
  --bp-paper: #f4f1ea; --bp-ink: #111; --bp-dim: #ff5b1f; }
.reveal > img { width: 100%; height: 100%; object-fit: cover; }
.reveal > svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.reveal:focus-visible { outline: 3px solid #3d5afe; outline-offset: 4px; }

.bp-paper { fill: var(--bp-paper); }
.bp-major { fill: none; stroke: var(--bp-ink); stroke-opacity: .3; stroke-width: 2.5; }
.bp-minor { fill: none; stroke: var(--bp-ink); stroke-opacity: .14; stroke-width: 2; }
.bp-ink { fill: none; stroke: var(--bp-ink); stroke-width: 4; stroke-linejoin: round; }
.bp-dim { fill: none; stroke: var(--bp-dim); stroke-width: 3; }
.bp-text { fill: var(--bp-dim); font: 600 30px ui-monospace, monospace; text-anchor: middle; }

@media (prefers-reduced-motion: reduce) {   /* no blob: the layer fades in over the whole image */
  .reveal [data-reveal-layer] { mask: none; opacity: 0; transition: opacity .3s; }
  .reveal:is(:hover, :focus-visible) [data-reveal-layer] { opacity: 1; }
}
```

### JS
```js
function initBlobReveal(selector = '[data-reveal]', opts = {}) {
  const o = Object.assign({
    radius: 230,       // head radius in viewBox units (card is 800 wide)
    follow: 0.07,      // s, time constant of the head (about 0.25 s lag)
    tail: 5,           // trailing circles: they stretch the blob along the movement
    wobble: 3,         // orbiting circles that keep the edge alive
    idle: 0.8,         // size while resting still (Grids melts fully: use 0)
  }, opts);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;  // CSS fades the layer instead
  const NS = 'http://www.w3.org/2000/svg';
  const cards = [...document.querySelectorAll(selector)].map((el) => {
    const g = el.querySelector('mask g');
    const dots = Array.from({ length: 1 + o.tail + o.wobble }, () => g.appendChild(document.createElementNS(NS, 'circle')));
    dots.forEach((d) => d.setAttribute('r', 0));
    return { el, dots, x: 400, y: 500, tx: 400, ty: 500, chain: Array.from({ length: o.tail }, () => ({ x: 400, y: 500 })),
      size: 0, target: 0, energy: 0, lastMove: 0, rect: null };
  });
  let raf = 0, last = 0;

  const toLocal = (c, e) => {
    const r = c.rect || (c.rect = c.el.getBoundingClientRect());
    return [((e.clientX - r.left) / r.width) * 800, ((e.clientY - r.top) / r.height) * 1000];
  };
  cards.forEach((c) => {
    c.el.addEventListener('pointerenter', (e) => {
      c.rect = c.el.getBoundingClientRect();
      [c.tx, c.ty] = toLocal(c, e);
      if (c.size < 0.05) { c.x = c.tx; c.y = c.ty; c.chain.forEach((p) => { p.x = c.x; p.y = c.y; }); }  // start under the pointer
      c.target = 1; c.lastMove = performance.now(); wake();
    });
    c.el.addEventListener('pointermove', (e) => { [c.tx, c.ty] = toLocal(c, e); c.target = 1; c.lastMove = performance.now(); wake(); });
    c.el.addEventListener('pointerleave', () => { c.target = 0; c.rect = null; wake(); });
    c.el.addEventListener('focus', () => { c.tx = 400; c.ty = 500; c.target = 1; c.lastMove = performance.now() + 1e9; wake(); });
    c.el.addEventListener('blur', () => { c.target = 0; wake(); });
  });
  addEventListener('scroll', () => cards.forEach((c) => (c.rect = null)), { passive: true });

  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now;  // rAF time can precede the wake time
    const t = now / 1000, k = 1 - Math.exp(-dt / o.follow), kc = 1 - Math.exp(-dt / 0.04);
    let busy = false;
    for (const c of cards) {
      const goal = c.target && now - c.lastMove > 500 ? o.idle : c.target;           // rest smaller, melt on leave
      c.size += (goal - c.size) * (1 - Math.exp(-dt / (goal > c.size ? 0.12 : 0.16)));
      const px = c.x, py = c.y;
      c.x += (c.tx - c.x) * k; c.y += (c.ty - c.y) * k;
      const speed = Math.hypot(c.x - px, c.y - py) / Math.max(dt, 0.001);         // units per second
      c.energy += (Math.min(1, speed / 1600) - c.energy) * 0.1;
      if (c.size < 0.002 && !c.target) { c.dots.forEach((d) => d.setAttribute('r', 0)); continue; }
      busy = true;
      const R = o.radius * c.size * (0.85 + 0.35 * c.energy);
      let prev = c;                                                                  // the tail chases the head
      c.chain.forEach((p, i) => {
        p.x += (prev.x - p.x) * kc; p.y += (prev.y - p.y) * kc; prev = p;
        const d = c.dots[1 + i];
        d.setAttribute('cx', p.x.toFixed(1)); d.setAttribute('cy', p.y.toFixed(1));
        d.setAttribute('r', (R * Math.max(0.2, 0.82 - i * 0.13)).toFixed(1));
      });
      c.dots[0].setAttribute('cx', c.x.toFixed(1)); c.dots[0].setAttribute('cy', c.y.toFixed(1)); c.dots[0].setAttribute('r', R.toFixed(1));
      for (let i = 0; i < o.wobble; i++) {                                          // slow orbiting lumps
        const a = t * (0.8 + i * 0.25) + i * 2.1, dist = R * (0.5 + 0.18 * Math.sin(t * 1.7 + i));
        const d = c.dots[1 + o.tail + i];
        d.setAttribute('cx', (c.x + Math.cos(a) * dist).toFixed(1)); d.setAttribute('cy', (c.y + Math.sin(a) * dist).toFixed(1));
        d.setAttribute('r', (R * (0.52 + 0.12 * Math.sin(t * 2.3 + i * 1.3))).toFixed(1));
      }
    }
    raf = busy ? requestAnimationFrame(tick) : 0;
  }
  return { cards };
}

initBlobReveal();
```
For a different image ratio, change the viewBox (for example `0 0 1400 875`) and the `800` / `1000` in `toLocal` to match.

## Variants
- **Melt when still** (as on [Grids](https://grids03.obys.agency/)): `initBlobReveal('[data-reveal]', { idle: 0 })`. The blob only exists while you move, which makes it feel more like a brush.
- **Photo under photo**: replace the drawing with `<image href="before.jpg" width="800" height="1000" preserveAspectRatio="xMidYMid slice"/>` inside `[data-reveal-layer]` for a before/after or day/night reveal.
- **Plain spotlight, no goo**: if the wobble isn't needed, skip the SVG and use a CSS mask that follows two custom properties: `.layer { mask: radial-gradient(circle 110px at var(--x) var(--y), #000 98%, transparent 100%); }`, updating `--x`/`--y` with `quickTo` or a lerp. Cheaper, but perfectly round.
- **WebGL version** (how Grids does it): images are textured planes; each frame a small render target fades a little and gets a soft circle splatted at the mouse; the fragment shader thresholds it with `smoothstep` for the gooey edge and mixes the photo with a procedural grid. Worth it only if the page already runs WebGL.

## Accessibility and performance
- Reduced motion: the function returns early and the CSS above fades the hidden layer in over the whole image on hover or focus (0.3 s), so the content is still reachable.
- No-JS / failure: the mask has no circles, so only the image shows. Nothing is lost except the reveal.
- Mobile and touch: touching an image starts the blob under the finger and dragging sideways moves it; `touch-action: pan-y` keeps vertical scrolling. Lifting the finger melts it.
- Keyboard: images are links; focusing one opens the blob in the centre, so keyboard users see the drawing too. Put a real `alt` on the image and keep the SVG `aria-hidden`; if the hidden layer carries information, say it in a caption as well.
- Performance: one rAF loop, running only while a blob is visible; 9 circles per image; the filter works on a single 800 x 1000 user space. Cache the card rect (cleared on scroll and leave) instead of measuring on every move.

## Common mistakes
- Using CSS `mask: url(#mask)` to point an HTML layer at a filtered SVG mask. Browser support for that is patchy and the goo often disappears; keep the hidden layer inside the same SVG as the mask.
- A perfect circle. Without the tail and the orbiting lumps it reads as a cheap spotlight, not liquid.
- A blob that's too small for the image. Under about 25 % of the image width you can't read the layer underneath.
- Mismatched coordinates: an SVG viewBox that doesn't match the image ratio, or `object-fit: cover` cropping the photo differently from the drawing. Use the image's own pixel size as the viewBox.
- Leaving the default filter region (bounding box + 10 %). The blur clips into a hard square at the blob's edges; set an explicit user-space region.

## Pairs well with
- 28 cursor-label: a small "Hover to see the plan" hint as the cursor label before the first reveal.
- 12 media-grow: the same image can grow to full-bleed on scroll, with the reveal still working at full size.
- 06 line-mask-reveal: masked text lines for the captions echo the masked image layer.
