# 31 · Pixel gooey trail

> The screen is an invisible grid; cells light up white along the mouse path and shrink away, while a goo filter melts neighbouring squares into one blob that inverts whatever it passes over.

| | |
|---|---|
| Category | Cursor and hover |
| Trigger | hover (pointer move) |
| Intensity | signature |
| Difficulty | easy |
| Stack | Vanilla JS (Web Animations API) + an SVG goo filter + `mix-blend-mode: difference` |
| Seen on | [PX PUSH](https://pxpush.com/) ([SOTD Aug 15, 2026](https://www.awwwards.com/sites/px-push)) |
| Demo | [`demos/31-pixel-gooey-trail.html`](../../demos/31-pixel-gooey-trail.html) |

## What happens
1. The viewport is cut into about 20 square columns (64 px cells at 1280 px wide). Nothing is visible.
2. When the pointer enters a new cell, that cell turns solid white at once. A fast move that skips cells fills every cell on the line between, so the trail never breaks.
3. Each cell holds for about 130 ms, then shrinks to nothing (450 ms in total), so the trail tapers to a point behind the cursor.
4. An SVG filter blurs the layer and sharpens its alpha again, so touching squares fuse into one rounded, blocky blob.
5. The layer blends with `difference`: on a dark page the blob is white, over light type it turns the letters dark, over colour it shows the negative.

## Use it when / skip it when
- Use it on a studio, agency, product or tech landing page with big type on a dark background, especially when the brand already speaks in pixels, grids or screens.
- Use it as the one cursor effect for the hero; switch it off over buttons and rows that have their own hover (`data-no-trail`).
- Skip it on light, text-heavy pages: the inversion strobes over paragraphs and hurts reading.
- Skip it on product photography. For a softer mask over an image use 32 gooey-blob-reveal; for real images in the trail use 30 image-trail.

## Motion values
- Grid: `cols = max(8, round(innerWidth / 64))`. PX PUSH uses 20 columns (72 px cells at 1440 wide).
- Cell life: 450 ms total, full size for the first 30 %, then `scale → 0` on `cubic-bezier(0.55, 0, 1, 0.45)` (power-in, so it holds and then drops). PX PUSH switches cells off flat after 0.2 s; use `ttl: 200` and remove the scale keyframe for that crisper, blinkier look.
- Goo: `feGaussianBlur stdDeviation 9`, then alpha x 24 − 11 (`feColorMatrix ... 0 0 0 24 -11`). Roughly `cell / 7` for the blur keeps the blocky shape while rounding corners and bridging diagonals. PX PUSH uses a lighter blur of about 3 with alpha x 20 − 7.
- Blend: `mix-blend-mode: difference` with white cells.
- Colour variant: random colour per cell from the brand palette and random scale 0.5 to 2 (PX PUSH has this behind a data attribute).

## Build it
A fixed grid of empty `<i>` cells under a goo filter. Each pointer move works out the cell index; a new index triggers a one-off Web Animation on that cell.

### HTML
```html
<div class="pixel-trail" aria-hidden="true"></div>

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <filter id="pixel-goo" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur"/>
    <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"/>
  </filter>
</svg>

<!-- anything with its own hover opts out -->
<button data-no-trail>Start a project</button>
```

### CSS
```css
:root { --trail-cell: #fff; }

.pixel-trail {
  position: fixed; inset: 0; z-index: 30; pointer-events: none;
  display: grid; grid-template-columns: repeat(var(--cols), 1fr); grid-auto-rows: calc(100vw / var(--cols));
  filter: url(#pixel-goo);
  mix-blend-mode: difference;
}
.pixel-trail i { background: var(--cell, var(--trail-cell)); opacity: 0; }
```

### JS
```js
function initPixelTrail(layer, opts = {}) {
  const o = Object.assign({
    cell: 64,          // target cell size in px (px-push: 20 columns, 72 px at 1440)
    ttl: 450,          // ms a cell lives (px-push: 200 ms, no shrink)
    colors: null,      // e.g. ['#ff5b1f', '#3d5afe', '#18a058'] for the colour variant
    randomScale: false,
  }, opts);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;  // no flashing for reduced motion
  let cols = 0, rows = 0, cells = [], lastIndex = -1, lastCol = -1, lastRow = -1;

  function build() {
    cols = Math.max(8, Math.round(innerWidth / o.cell));
    const size = innerWidth / cols;
    rows = Math.ceil(innerHeight / size);
    layer.style.setProperty('--cols', cols);
    layer.innerHTML = '<i></i>'.repeat(cols * rows);
    cells = [...layer.children];
    lastIndex = -1;
  }

  function light(col, row) {
    if (col < 0 || row < 0 || col >= cols || row >= rows) return;
    const cell = cells[row * cols + col];
    const s = o.randomScale ? 0.5 + Math.random() * 1.5 : 1;
    if (o.colors) cell.style.setProperty('--cell', o.colors[(Math.random() * o.colors.length) | 0]);
    cell.animate([                                   // on at once, hold, then shrink to nothing
      { opacity: 1, transform: `scale(${s})` },
      { opacity: 1, transform: `scale(${s})`, offset: 0.3 },
      { opacity: 1, transform: 'scale(0)' },
    ], { duration: o.ttl, easing: 'cubic-bezier(0.55, 0, 1, 0.45)' });
  }

  function onMove(e) {
    if (e.target.closest && e.target.closest('[data-no-trail]')) { lastIndex = -1; return; }
    const size = innerWidth / cols;
    const col = Math.floor(e.clientX / size), row = Math.floor(e.clientY / size);
    const index = row * cols + col;
    if (index === lastIndex) return;
    if (lastIndex === -1) light(col, row);
    else {                                           // fast moves skip cells: fill the gap along the line
      const steps = Math.max(Math.abs(col - lastCol), Math.abs(row - lastRow));
      for (let k = 1; k <= steps; k++) {
        light(Math.round(lastCol + ((col - lastCol) * k) / steps), Math.round(lastRow + ((row - lastRow) * k) / steps));
      }
    }
    lastIndex = index; lastCol = col; lastRow = row;
  }

  build();
  addEventListener('resize', build);
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { lastIndex = -1; });
  return { options: o, rebuild: build };
}

initPixelTrail(document.querySelector('.pixel-trail'));
```
The options object is live, so a toggle can switch variants on the fly: `trail.options.colors = ['#ff5b1f', '#3d5afe', '#18a058']; trail.options.randomScale = true;`.

## Variants
- **Original blink** (seen on [PX PUSH](https://pxpush.com/)): `{ cell: 72, ttl: 200 }` and keyframes `[{ opacity: 1 }, { opacity: 1, offset: 0.99 }, { opacity: 0 }]`: one or two square cells lit at a time, switching off flat. Pair it with a lighter goo (`stdDeviation="3"`, `0 0 0 20 -7`) so the squares stay almost square.
- **Colour confetti**: `colors` from the brand palette plus `randomScale: true`. The goo mixes neighbouring colours at the seams; drop `mix-blend-mode` if the brand colours must stay exact.
- **Section-only trail**: make the layer `position: absolute; inset: 0` inside one section, listen on that section, and subtract its `getBoundingClientRect()` from `clientX/Y` (and use the section width instead of `innerWidth`).
- **Ink on paper**: on a light page use `--trail-cell: #000` with `mix-blend-mode: normal` for a black pixel snake, or keep white plus `difference` for a negative.

## Accessibility and performance
- Reduced motion: the trail is off (no layer animation at all), since rapid blinking cells are exactly what reduced-motion users want gone. The page is unchanged otherwise.
- No-JS / failure: the layer stays empty and click-through; nothing is hidden.
- Mobile and touch: there's no hover. Taps light one cell and drags light a few cells until the browser starts scrolling. The grid falls back to at least 8 columns (about 49 px cells at 390 px wide). Consider skipping it on `(hover: none)` entirely.
- Firefox: SVG filters on large HTML layers are slower there; PX PUSH skips the filter in Firefox. Detect it and drop `filter` (`if (/firefox/i.test(navigator.userAgent)) layer.style.filter = 'none'`), which leaves clean squares.
- Performance: no canvas and no per-frame loop. Work happens only when the pointer enters a new cell (a handful of WAAPI animations a second). The grid is about 240 empty elements at 1280 x 720; rebuild it on resize only.
- Contrast: `difference` can push text into mid-greys. Keep the life short so letters are only inverted for a moment.

## Common mistakes
- No gap filling. A quick flick lights two cells far apart and the "snake" turns into scattered dots.
- A long time-to-live. Past about 0.6 s the screen stays covered in blobs and the headline is unreadable; this effect lives on short tails.
- Too much blur for the cell size. The squares melt into round balls and lose the pixel character; keep `stdDeviation` around cell / 7.
- Lighting cells over buttons and links that have their own hover; the two effects fight. Mark them `data-no-trail`.
- Putting the filter on a layer with `inset: 0` but the filter region at the default 120 %. Set `x="0" y="0" width="100%" height="100%"` so the blur isn't computed over extra area.

## Pairs well with
- 08 scramble-decode: a scrambling headline speaks the same digital language as the pixel trail.
- 37 shader-gradient-frame: a moving gradient frame plus the pixel trail makes a hero that feels like a screen.
- 30 image-trail: one trail per page; use this one on a dark tech section and the image trail on a gallery-style one.
