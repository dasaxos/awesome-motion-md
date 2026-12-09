# 05 · Zoom through the type

> A giant word fills the screen with an image glowing through the counter of its O, then the camera dives through that hole and lands in the hero.

| | |
|---|---|
| Category | Loading and intro |
| Trigger | load (or scroll, see Variants) |
| Intensity | signature |
| Difficulty | medium |
| Stack | GSAP (core); ScrollTrigger for the scroll-scrubbed variant |
| Seen on | [PSP Production](https://productionportugal.com/) ([SOTD Nov 18, 2026](https://www.awwwards.com/sites/psp-production)) · [Creative Reference Library](https://crl-2026.webflow.io/) ([SOTD Nov 10, 2026](https://www.awwwards.com/sites/creative-reference-library)) · [Griflan Labs](https://labs.griflan.com/) ([SOTD Dec 9, 2026](https://www.awwwards.com/sites/griflan-labs)) |
| Demo | [`demos/05-zoom-through-type.html`](../../demos/05-zoom-through-type.html) |

## What happens
1. Dark screen with a thin frame and four corner labels. The word "STONE" builds letter by letter out of a mask (0.9 s each, 70 ms apart).
2. The O's counter lights up: the hero image fades in behind a hole cut exactly to the letter's inner shape (0.6 s).
3. After a 0.35 s beat the camera dives: everything scales up around the counter (about 8x at 1280 px), drifts so the hole reaches the centre, and rolls -6°. It starts slow and accelerates (1.25 s, power2.in on a log scale).
4. The O's stroke sweeps past the screen edges, the labels and frame fly off, and the image fills the screen as it settles from 1.3 to 1 (1.8 s expo.out).
5. The overlay is gone; the hero headline rises out of line masks over the same image. Whole sequence: ~4 s.

## Use it when / skip it when
- Use it for an intro where one word carries the brand (a name, a material, a verb) and the hero is a strong image or video.
- Use it scroll-scrubbed between a type-only opening section and the first image section.
- Skip it when the word has no closed counter (O, D, B, P, Q, A, 0, 6, 8, 9 work), when the hero is text-only, or when the page must be readable in the first second. Use 02 (kinetic word intro) or 03 (wordmark build and dock) instead.

## Motion values
- Letter build: `yPercent 108 -> 0`, 0.9 s `power4.out` (CSS `cubic-bezier(0.22, 1, 0.36, 1)`), stagger 0.07 s.
- Counter reveal: image `opacity 0 -> 1`, 0.6 s power2.out.
- Dive: 1.25 s, `power2.in` applied to `log(scale)`, so `scale = S ** p`. PSP's zoom is ~0.8 s expo.in into expo.out and scales the headline ~40 to 60x into one letter; scale only as far as you need: `S = (half the viewport diagonal / smallest counter radius) * 1.1`.
- Drift: the counter's centre moves to the viewport centre with the same progress `p`. Roll: `rotation: -6 * p` (Creative Reference Library adds a slight rotation to its logo zoom).
- Landing: image `scale 1.3 -> 1`, 1.8 s `expo.out` (CSS `cubic-bezier(0.16, 1, 0.3, 1)`), starting 0.45 s before the dive ends.
- Hero copy: lines `yPercent 110 -> 0`, 1 s expo.out, stagger 0.08 s.

## Build it
The overlay is a dark field with a hole, plus the word in paper colour on top. The hole is traced from the real glyph: draw the letter on a canvas, cast rays from its centre and keep the middle of the stroke on each ray, then cut that polygon out of the field with `clip-path: path(evenodd, ...)`. The letter's stroke covers the hole's edge, so it fits any font. The stage scales around the counter with 2D transforms (re-rastered each frame, so the type stays sharp).

### HTML
```html
<div class="zt" aria-hidden="true">
  <div class="zt-stage">
    <div class="zt-field"></div>
    <p class="zt-word"><span>S</span><span>T</span><span class="zt-portal">O</span><span>N</span><span>E</span></p>
  </div>
</div>

<section class="hero">
  <img class="hero-img" src="hero.jpg" alt="">
  <h1 class="hero-title">
    <span class="line"><span>Houses cut</span></span>
    <span class="line"><span>from the hillside.</span></span>
  </h1>
</section>
```

### CSS
```css
:root { --zt-bg: #0e0e10; --zt-fg: #f1eee8; }
.zt { position: fixed; inset: 0; z-index: 100; overflow: hidden; display: none; color: var(--zt-fg); }
.js .zt { display: block; animation: zt-failsafe 0s 6s forwards; }
.js .zt.is-ready { animation: none; }
@keyframes zt-failsafe { to { visibility: hidden; } }
.is-intro { overflow: hidden; }                  /* no scrolling until the dive has landed */

.zt-stage { position: absolute; inset: 0; }
.zt-field { position: absolute; inset: 0; background: var(--zt-bg); }
.zt-word {
  position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%);
  margin: 0; text-align: center; white-space: nowrap;
  font-size: min(30vw, 60vh); font-weight: 700; letter-spacing: -0.05em; line-height: 1;
  overflow: hidden; padding: 0.06em 0;           /* mask for the letter build */
}
.zt-word span { display: inline-block; }

.hero { position: relative; height: 100vh; overflow: hidden; background: var(--zt-bg); color: var(--zt-fg); }
.hero-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.hero-title { position: absolute; left: 40px; bottom: 44px; margin: 0; }
.line { display: block; overflow: hidden; }
.line > span { display: block; }
```

### JS
```html
<script>document.documentElement.classList.add('js');</script> <!-- in <head> -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script>
const zt = document.querySelector('.zt');
const stage = zt.querySelector('.zt-stage');
const field = zt.querySelector('.zt-field');
const portal = zt.querySelector('.zt-portal');

// Trace the letter's counter: rays from the glyph centre, keep the middle of the stroke on each ray.
function traceCounter(el) {
  const cs = getComputedStyle(el);
  const F = 400, pad = 80, RAYS = 72;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const font = `${cs.fontWeight} ${F}px ${cs.fontFamily}`;
  ctx.font = font;
  const m = ctx.measureText(el.textContent);
  c.width = Math.ceil(m.width + pad * 2);
  c.height = Math.ceil(F * 1.6);
  const base = Math.round(F * 1.2);
  ctx.font = font;                                // resizing the canvas resets the context
  ctx.fillText(el.textContent, pad, base);
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  const ink = (x, y) => data[(Math.round(y) * c.width + Math.round(x)) * 4 + 3] > 127;
  const gx = pad + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
  const gy = base - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  const pts = [];
  let rMin = Infinity;
  for (let i = 0; i < RAYS; i++) {
    const a = (i / RAYS) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
    let r = 0;
    while (r < F && !ink(gx + dx * r, gy + dy * r)) r += 0.5;
    const inner = r;
    while (r < F && ink(gx + dx * r, gy + dy * r)) r += 0.5;
    rMin = Math.min(rMin, inner);
    pts.push([gx + dx * (inner + r) / 2, gy + dy * (inner + r) / 2]);
  }
  // canvas -> stage px: the span's left edge is the pen position; a 0-height probe marks the baseline
  const probe = document.createElement('i');
  probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  el.appendChild(probe);
  const sr = stage.getBoundingClientRect(), er = el.getBoundingClientRect();
  const baseY = probe.getBoundingClientRect().top - sr.top;
  probe.remove();
  const k = parseFloat(cs.fontSize) / F;
  const toStage = ([x, y]) => [er.left - sr.left + (x - pad) * k, baseY + (y - base) * k];
  return { poly: pts.map(toStage), center: toStage([gx, gy]), rMin: rMin * k };
}

function cutPortal() {
  const { poly, center, rMin } = traceCounter(portal);
  const w = stage.offsetWidth, h = stage.offsetHeight;
  const hole = poly.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ');
  field.style.clipPath = `path(evenodd, "M0 0 H${w} V${h} H0 Z M${hole} Z")`;
  return { center, scale: (Math.hypot(w, h) / 2 / rMin) * 1.1 };
}

function playIntro() {
  document.documentElement.classList.add('is-intro');
  const { center: [cx, cy], scale } = cutPortal();   // measure with the letters at rest
  const dx = innerWidth / 2 - cx, dy = innerHeight / 2 - cy;
  const lnS = Math.log(scale);
  const dive = { p: 0 };
  gsap.set(stage, { transformOrigin: `${cx}px ${cy}px`, force3D: false }); // 2D: sharp type at any scale
  zt.classList.add('is-ready');   // the script works: cancel the CSS failsafe
  gsap.set('.zt-word span', { yPercent: 108 });
  gsap.set('.hero-img', { autoAlpha: 0, scale: 1.3 });
  gsap.set('.hero-title .line > span', { yPercent: 110 });

  return gsap.timeline({ delay: 0.15 })
    .to('.zt-word span', { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.07 })
    .to('.hero-img', { autoAlpha: 1, duration: 0.6, ease: 'power2.out' }, 0.75)
    .to(dive, {
      p: 1, duration: 1.25, ease: 'power2.in',
      onUpdate: () => gsap.set(stage, {
        x: dx * dive.p, y: dy * dive.p,
        scale: Math.exp(lnS * dive.p),           // log space: constant perceived speed
        rotation: -6 * dive.p,
      }),
    }, '+=0.35')
    .to('.hero-img', { scale: 1, duration: 1.8, ease: 'expo.out' }, '-=0.45')
    .set(zt, { display: 'none' }, '<0.45')
    .call(() => document.documentElement.classList.remove('is-intro'), null, '<')
    .to('.hero-title .line > span', { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, '<0.05');
}

if (matchMedia('(prefers-reduced-motion: reduce)').matches) zt.remove();
else document.fonts.ready.then(playIntro);    // trace the real font, not the fallback
</script>
```

## Variants
- **Scroll-scrubbed dive** (between sections): give `.zt` `position: relative; height: 100vh` so it is a normal section with the hero image behind it, and drive the same `dive.p` from scroll instead of time.
  ```js
  const applyDive = () => gsap.set(stage, { x: dx * dive.p, y: dy * dive.p, scale: Math.exp(lnS * dive.p), rotation: -6 * dive.p });
  gsap.to(dive, { p: 1, ease: 'none', onUpdate: applyDive,
    scrollTrigger: { trigger: '.zt', start: 'top top', end: '+=150%', pin: true, scrub: 0.6 } });
  ```
  Keep the log-scale mapping; with `ease: 'none'` the zoom speed follows the scroll.
- **Image inside the letters** (seen on [PSP Production](https://productionportugal.com/)): invert the roles: cut every glyph out of the field (`-webkit-background-clip: text` on the hero image, or an SVG `<mask>` with the text in black) so the footage plays inside the word, then zoom into a thick stroke of one letter until it fills the screen.
- **Logo blow-up as background** (seen on [Creative Reference Library](https://crl-2026.webflow.io/)): scale the mark ~6x with a slight rotation (0.8 s expo.inOut) and stop while a giant cropped letter still frames the hero, instead of passing all the way through.
- **3D camera dive** (seen on [Griflan Labs](https://labs.griflan.com/)): in a WebGL scene, tween the camera distance and field of view (~1.2 s expo.out) so a small object becomes the world. Use this only if the site is already WebGL.

## Accessibility and performance
- Reduced motion: the overlay is removed and the hero shows at once. A 10x zoom with a roll is a classic vestibular trigger, so don't replace it with a slower zoom.
- No-JS / failure: the overlay only renders under `.js`, and a CSS animation hides it after 6 s if the script never runs. The scroll lock is added by JS.
- Screen readers: the overlay is `aria-hidden`; the hero `<h1>` is the real heading.
- Mobile and touch: the trace runs at the real font size, so the hole fits at any width; the required scale is computed from the viewport (about 16x at 390 px). Re-run `cutPortal()` on resize before the dive starts.
- Performance: one stage element with a 2D transform, re-rastered each frame (keep `force3D: false`; a 3D layer would scale a 1x bitmap and blur). The trace is a single 400 px canvas read, a few milliseconds, once.

## Common mistakes
- Interpolating `scale` linearly. The zoom crawls, then lurches at the end. Interpolate `log(scale)`.
- Zooming to the glyph's bounding-box centre without moving it to the screen centre: the hole leaves the screen before it covers it.
- An ellipse or circle as the hole. Real O's are squarer; the edge pokes out of the stroke at the diagonals. Trace the glyph.
- Tracing before fonts load, or on a letter that has been moved by its intro transform. Measure with the letters at rest.
- A busy image behind a small counter. Frame something readable in the hole (an edge, a shape), so it reads as a window.

## Pairs well with
- 02 Kinetic word intro: end the word sequence on the word you dive through.
- 06 Line mask reveal: the hero headline enters with the same masked rise as the letters.
- 12 Media grows to full-bleed: carry on with another scale move on scroll.
- 01 Counter preloader: run the count on the dark field before the word builds.
