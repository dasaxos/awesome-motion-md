# 30 · Image trail

> Moving the mouse drops a trail of images behind it: each one pops in with a little bounce, keeps sliding the way you were going, then shrinks away.

| | |
|---|---|
| Category | Cursor and hover |
| Trigger | hover (pointer move) |
| Intensity | signature |
| Difficulty | easy |
| Stack | GSAP (core only) |
| Seen on | [Extrafazant](https://www.extrafazant.nl/) ([SOTD Nov 8, 2026](https://www.awwwards.com/sites/extrafazant)) · [Ten Years Away](https://ten.375.studio/en) ([SOTD Jun 26, 2026](https://www.awwwards.com/sites/ten-years-away)) |
| Demo | [`demos/30-image-trail.html`](../../demos/30-image-trail.html) |

## What happens
1. Nothing happens until the pointer moves. Every 110 px of travel (8.5 % of the viewport width) the next image from a pool appears centred on the pointer.
2. It pops from scale 0.45 to 1 with an elastic bounce in 0.7 s, settling at a small random angle (±6°).
3. At the same time it keeps sliding in the direction of travel for 1.5 s (power4.out), so a fast flick throws the images further than a slow drag.
4. After 0.75 s it shrinks to nothing with a slight wind-up (back.in) and a last twist, in 0.55 s.
5. Newer images stack on top, so a long gesture reads as a fanned collage that drains away behind the cursor about 1.3 s later.

## Use it when / skip it when
- Use it on an event or exhibition hero, a studio landing page, a footer CTA, a 404 page: places where the content is a mood and a big headline, and people have time to play.
- Use it with 10 to 20 strong images of the same ratio and similar weight.
- Skip it behind body text or forms; the images cover what people came to read. Keep it to one section, and don't stack it with another cursor toy in the same viewport.
- Skip it if the images are products that need to be read (prices, packaging copy). Use 29 list-hover-preview for one image at a time.

## Motion values
- Spacing: `max(80px, 8.5vw)`, about 110 px at 1280 px wide. Extrafazant drops a sticker every `innerWidth / 8` (180 px) for a sparser trail.
- Pop: scale 0.45 → 1, `elastic.out(1, 0.6)`, 0.7 s; opacity 0 → 1 in 0.12 s; start angle ±14°, rest angle ±6°.
- Drift: 3 x the last move delta (clamped to 40 px per event, so at most 120 px), 1.5 s `power4.out` = `cubic-bezier(0.165, 0.84, 0.44, 1)` (Extrafazant: 4 x the delta, 1.5 s power4.out).
- Exit: starts at 0.75 s, scale → 0 and opacity → 0, a further ±12° twist, 0.55 s `back.in(1.6)` (Extrafazant shrinks with back.in after about 1.6 s).
- Size: `clamp(120px, 14vw, 210px)` wide, 4:5.
- Pool: 16 images reused round-robin. No elements are created while moving.

## Build it
A fixed, click-through layer holds a pool of images. Pointer travel is accumulated; each time it passes the spacing, the next pool image is reset and given a three-part timeline.

### HTML
```html
<div class="trail" aria-hidden="true">
  <img class="trail__img" src="work-01.jpg" alt="">
  <img class="trail__img" src="work-02.jpg" alt="">
  <img class="trail__img" src="work-03.jpg" alt="">
  <!-- 10 to 20 images; they load up front, so keep each around 400 px wide -->
</div>
```

### CSS
```css
.trail { position: fixed; inset: 0; z-index: 40; pointer-events: none; overflow: hidden; }
.trail__img {
  position: absolute; left: 0; top: 0;
  width: clamp(120px, 14vw, 210px); aspect-ratio: 4 / 5; object-fit: cover;
  border-radius: 3px; opacity: 0; will-change: transform, opacity;
}
/* Buttons and links that should stay clickable above the trail */
.above-trail { position: relative; z-index: 60; }
```

### JS
```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
```
```js
function initImageTrail(container, opts = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const o = Object.assign({
    spacing: () => Math.max(80, innerWidth * 0.085),  // px of travel between images
    drift: 3,                                          // how far an image keeps sliding (x last move)
    life: 0.75,                                        // s before it starts to leave
  }, opts);
  const pool = [...container.querySelectorAll('.trail__img')];
  let i = 0, z = 1, travelled = 0, last = null;

  function spawn(x, y, dx = 0, dy = 0) {
    const img = pool[i++ % pool.length];
    const w = img.offsetWidth, h = img.offsetHeight;
    gsap.killTweensOf(img);
    gsap.set(img, { x: x - w / 2, y: y - h / 2, zIndex: ++z, rotation: 0, scale: 1, opacity: 0 });
    if (reduced) {                                     // no motion: appear in place, fade out
      gsap.timeline().to(img, { opacity: 1, duration: 0.2 }).to(img, { opacity: 0, duration: 0.6 }, 1.1);
      return;
    }
    const tl = gsap.timeline();
    tl.fromTo(img, { scale: 0.45, rotation: gsap.utils.random(-14, 14) },
        { scale: 1, rotation: gsap.utils.random(-6, 6), duration: 0.7, ease: 'elastic.out(1, 0.6)' }, 0)
      .to(img, { opacity: 1, duration: 0.12 }, 0)
      .to(img, { x: `+=${dx * o.drift}`, y: `+=${dy * o.drift}`, duration: 1.5, ease: 'power4.out' }, 0)
      .to(img, { scale: 0, opacity: 0, rotation: `+=${gsap.utils.random(-12, 12)}`, duration: 0.55, ease: 'back.in(1.6)' }, o.life);
  }

  function onMove(e) {
    if (e.pointerType === 'touch') return;
    const x = e.clientX, y = e.clientY;
    if (!last) { last = { x, y }; return; }
    const dx = x - last.x, dy = y - last.y;
    travelled += Math.hypot(dx, dy);
    const gap = o.spacing() * (reduced ? 2 : 1);
    if (travelled >= gap) {
      travelled = 0;
      const len = Math.hypot(dx, dy) || 1, cap = Math.min(len, 40);  // clamp the drift on very fast flicks
      spawn(x, y, (dx / len) * cap, (dy / len) * cap);
    }
    last = { x, y };
  }
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') spawn(e.clientX, e.clientY); }); // touch: tap to drop one
  return { spawn };
}

initImageTrail(document.querySelector('.trail'));
```
To limit the trail to one section, listen on that section instead of `window` and give `.trail` `position: absolute` inside it (subtract the section's `getBoundingClientRect()` from `clientX/Y`).

## Variants
- **Sticker trail** (seen on [Extrafazant](https://www.extrafazant.nl/), footer CTA): cut-out PNG stickers instead of photos, sparser (`spacing: () => innerWidth / 8`), a stronger pop (`elastic.out(2, 0.6)` from scale 1.3), drift `4` and `life: 1.6`.
- **Calm gallery trail**: `drift: 0`, no rotation, and a plain `power3.out` scale from 0.9: images appear and fade in place like a contact sheet, good for photographers.
- **Halftone ink trail** (seen on [Ten Years Away](https://ten.375.studio/en)): no images. A soft brush is stamped into a tiny offscreen canvas that fades about 5 % a frame, and every cell of a 10 px grid draws a dot sized by that canvas, so the trail is big dots near the cursor shrinking to pinpricks. The site does this in a WebGL pass; a canvas 2D version:
  ```js
  function initHalftoneTrail(cvs, { cell = 10, brush = 0.04, fade = 0.05 } = {}) {
    const ctx = cvs.getContext('2d'), buf = document.createElement('canvas');
    const bctx = buf.getContext('2d', { willReadFrequently: true }), ink = getComputedStyle(cvs).color;
    let mx = -999, my = -999, dpr = 1;
    const size = () => { dpr = Math.min(devicePixelRatio, 2); cvs.width = innerWidth * dpr; cvs.height = innerHeight * dpr;
      buf.width = Math.ceil(innerWidth / cell); buf.height = Math.ceil(innerHeight / cell); };
    size(); addEventListener('resize', size);
    addEventListener('pointermove', (e) => { mx = e.clientX / cell; my = e.clientY / cell; });
    (function frame() {
      bctx.globalCompositeOperation = 'destination-out';
      bctx.fillStyle = `rgba(0,0,0,${fade})`; bctx.fillRect(0, 0, buf.width, buf.height);
      bctx.globalCompositeOperation = 'source-over';
      const r = (innerWidth * brush) / cell, g = bctx.createRadialGradient(mx, my, 0, mx, my, r);
      g.addColorStop(0, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      bctx.fillStyle = g; bctx.fillRect(mx - r, my - r, r * 2, r * 2);
      const data = bctx.getImageData(0, 0, buf.width, buf.height).data;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.fillStyle = ink; ctx.beginPath();
      for (let y = 0; y < buf.height; y++) for (let x = 0; x < buf.width; x++) {
        const a = data[(y * buf.width + x) * 4 + 3] / 255;
        if (a < 0.06) continue;                       // 8-bit fading leaves faint pixels; skip them
        const cx = x * cell + cell / 2, cy = y * cell + cell / 2, rad = Math.min(1, a * 1.5) * cell * 0.5;
        ctx.moveTo(cx + rad, cy); ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      }
      ctx.fill(); requestAnimationFrame(frame);
    })();
  }
  ```
  Use it on `<canvas class="halftone" aria-hidden="true">` styled `position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; color: #9fe3ea`. Pause the loop when the section is off-screen.

## Accessibility and performance
- Reduced motion: images appear in place with an opacity fade, twice as far apart, with no scale, spin or drift. The trail stays as a gentle response rather than vanishing.
- No-JS / failure: the pool images are `opacity: 0` and `aria-hidden`, so a failed script leaves the page untouched.
- Mobile and touch: moving a finger scrolls, so there is no trail; a tap drops one image where you touched. Change any "move your mouse" hint to "tap".
- Keyboard: the trail is decoration; every real link sits above it (`z-index`) and keeps a focus ring.
- Performance: a fixed pool (no DOM creation), `transform` and `opacity` only, `killTweensOf` before reuse so tweens never pile up. Keep images small (about 400 px wide, 40 to 70 KB) since all of them load up front.

## Common mistakes
- Spawning on every `pointermove`. You get a smear of dozens of images at fast speeds and nothing at slow ones; spawn by distance travelled.
- Creating and removing `<img>` elements per spawn. It causes jank and decoding flashes; reuse a pool.
- An exit that starts too late. With a long life the screen fills up and the headline never comes back. Keep the whole life under about 1.5 s.
- Mixed aspect ratios and visual weights. The trail looks like a broken layout instead of a collage.
- Putting the trail above buttons without lifting the buttons. The layer is click-through, but the images still cover the label.

## Pairs well with
- 02 kinetic-word-intro: words flash in, then the trail takes over as the playful layer on the settled hero.
- 31 pixel-gooey-trail: the same "pointer leaves a trace" idea in a graphic, no-image form, for a different section or brand.
- 18 footer-reveal: Extrafazant uses its sticker trail in the footer CTA, under a giant wordmark.
