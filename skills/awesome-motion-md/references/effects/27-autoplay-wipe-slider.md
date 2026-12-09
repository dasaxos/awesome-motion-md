# 27 · Autoplay wipe slider

> A thin progress bar fills under the active title; when it's full, the current image is wiped off sideways to uncover the next one already waiting underneath.

| | |
|---|---|
| Category | Cards and galleries |
| Trigger | load (autoplay), click |
| Intensity | medium |
| Difficulty | easy |
| Stack | GSAP (core only) |
| Seen on | [LxL Creative](https://www.lxlcreative.co.uk/) ([SOTD Sep 17, 2026](https://www.awwwards.com/sites/lxl-creative)) |
| Demo | [`demos/27-autoplay-wipe-slider.html`](../../demos/27-autoplay-wipe-slider.html) |

## What happens
1. A full-width featured image with a big title and a row of project names. The bar under the active name fills from left to right over 5 s, linearly.
2. At 100 % the image is wiped off: its right edge sweeps to the left (`clip-path: inset(0 0 0 0) → inset(0 100% 0 0)`, 0.8 s, slow-fast-slow), drifting 8 % left as it goes.
3. The next image is already underneath, so it's uncovered, not faded in. It settles from scale 1.12 to 1 over 1.5 s.
4. The old bar empties out to the right, the big title rolls up through a mask, and the next bar starts filling.
5. Clicking any name wipes straight to that project and restarts the clock there.

## Use it when / skip it when
- Use it for a featured work block, a "bestsellers" or campaign hero, case-study highlights: 3 to 6 items that each deserve a full-size image.
- Use it when images must stay sharp. Nothing is squashed or cross-faded, so both images are crisp all through the change.
- Skip it for more than about 6 items (nobody waits 30 s); use 22 drag-strip or 20 grid-list-switch.
- Skip it if the block sits under a long text: autoplay pulls the eye away from reading. Start paused there.

## Motion values
- Hold: 5.0 s per slide, bar `ease: none` (LxL measured exactly 5.0 s with a linear fill).
- Wipe: 0.8 s, `power3.inOut` = `cubic-bezier(0.645, 0.045, 0.355, 1)`. LxL's clip measured 2.3 % at 113 ms, 7 % at 200 ms, 36 % at 330 ms, 95 % at 660 ms, which sits between power2 and power3 inOut.
- Direction: the right inset grows (`inset(0% 100% 0% 0%)`), so the edge travels right to left.
- Outgoing image drift: `xPercent: -8` over the wipe (a curtain feel). Incoming image: scale 1.12 → 1, 1.5 s, `expo.out` = `cubic-bezier(0.16, 1, 0.3, 1)`.
- Caption: old title `yPercent → -110` in 0.5 s `power3.in`, new title from 110 in 0.7 s `power3.out`, starting 0.4 s in.
- Old bar: `scaleX → 0` toward the right in 0.5 s `power2.inOut`.

## Build it
Slides are stacked. The current one is on top (z 3), the next right under it (z 2), the rest below. A paused-or-playing GSAP tween on the active bar is the clock; its `onComplete` starts the wipe.

### HTML
```html
<section class="wipe" data-wipe aria-roledescription="carousel" aria-label="Featured projects">
  <div class="wipe__slides">
    <div class="wipe__slide"><img src="baths.jpg" alt="Harbour Baths" width="1400" height="875"></div>
    <div class="wipe__slide"><img src="kiln.jpg" alt="Kiln House" width="1400" height="875"></div>
    <div class="wipe__slide"><img src="library.jpg" alt="Lantern Library" width="1400" height="875"></div>
  </div>
  <button class="wipe__toggle" data-toggle>Pause</button>
  <div class="wipe__caption" aria-live="polite">
    <div class="wipe__stack wipe__title"><span>Harbour Baths</span><span>Kiln House</span><span>Lantern Library</span></div>
  </div>
  <div class="wipe__nav">
    <button class="wipe__item is-active"><span class="wipe__bar"><i></i></span>Harbour Baths</button>
    <button class="wipe__item"><span class="wipe__bar"><i></i></span>Kiln House</button>
    <button class="wipe__item"><span class="wipe__bar"><i></i></span>Lantern Library</button>
  </div>
</section>
```

### CSS
```css
:root { --wipe-ink: #f6f3ee; --wipe-bg: #0e0e10; }

.wipe { position: relative; height: 85vh; min-height: 460px; overflow: hidden; color: var(--wipe-ink); background: var(--wipe-bg); }
.wipe__slides { position: absolute; inset: 0; }
.wipe__slide { position: absolute; inset: 0; overflow: hidden; will-change: clip-path; }
.wipe__slide img { width: 100%; height: 100%; object-fit: cover; will-change: transform; }
.wipe__slide:not(:first-child) { visibility: hidden; }   /* without JS only the first shows */
.is-ready .wipe__slide { visibility: visible; }
.wipe::after { content: ""; position: absolute; inset: 30% 0 0; pointer-events: none;
  background: linear-gradient(rgba(8,8,10,0), rgba(8,8,10,.25) 40%, rgba(8,8,10,.72)); }

.wipe__caption { position: absolute; left: 32px; right: 32px; bottom: 112px; z-index: 5; }
.wipe__stack { display: grid; overflow: hidden; }
.wipe__stack > * { grid-area: 1 / 1; }
.wipe__stack > :not(:first-child) { visibility: hidden; }
.is-ready .wipe__stack > * { visibility: visible; }
.wipe__title { font-size: clamp(52px, 8.4vw, 124px); font-weight: 600; letter-spacing: -0.05em;
  line-height: 0.95; padding-bottom: 0.14em; margin-bottom: -0.08em; }  /* room for descenders */

.wipe__toggle { position: absolute; top: 20px; right: 20px; z-index: 6; color: inherit; cursor: pointer;
  background: rgba(8,8,10,.25); border: 1px solid rgba(246,243,238,.5); border-radius: 99px; padding: 8px 14px; }
.wipe__nav { position: absolute; left: 32px; right: 32px; bottom: 28px; z-index: 5;
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.wipe__item { all: unset; cursor: pointer; display: block; padding-top: 14px; opacity: .55; transition: opacity .3s; }
.wipe__item.is-active, .wipe__item:hover, .wipe__item:focus-visible { opacity: 1; }
.wipe__item:focus-visible { outline: 2px solid currentColor; outline-offset: 6px; }
.wipe__bar { display: block; height: 2px; margin-bottom: 14px; background: rgba(246,243,238,.28); overflow: hidden; }
.wipe__bar i { display: block; height: 100%; background: var(--wipe-ink); transform: scaleX(0); transform-origin: left; }
```

### JS
```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
```
```js
function initWipeSlider(root, opts = {}) {
  const o = Object.assign({ hold: 5, wipe: 0.8, ease: 'power3.inOut' }, opts);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slides = [...root.querySelectorAll('.wipe__slide')];
  const imgs = slides.map((s) => s.querySelector('img'));
  const items = [...root.querySelectorAll('.wipe__item')];
  const bars = items.map((b) => b.querySelector('.wipe__bar i'));
  const stacks = [...root.querySelectorAll('.wipe__stack')].map((s) => [...s.children]);
  const toggle = root.querySelector('[data-toggle]');
  const n = slides.length;
  const FULL = 'inset(0% 0% 0% 0%)', GONE = 'inset(0% 100% 0% 0%)';  // wiped off toward the left
  let index = 0, countdown = null, wiping = null, paused = reduced, visible = true;

  const layer = (top, under) => slides.forEach((s, i) => { s.style.zIndex = i === top ? 3 : i === under ? 2 : 1; });
  gsap.set(slides, { clipPath: FULL });
  stacks.forEach((spans) => spans.forEach((s, i) => gsap.set(s, { yPercent: i ? 110 : 0 })));
  layer(0, 1);
  root.classList.add('is-ready');

  function startCountdown(i) {
    if (countdown) countdown.kill();
    gsap.set(bars[i], { transformOrigin: '0% 50%' });
    countdown = gsap.fromTo(bars[i], { scaleX: 0 }, { scaleX: 1, duration: o.hold, ease: 'none',
      onComplete: () => go((i + 1) % n) });
    if (paused || !visible) countdown.pause();
  }

  function go(next) {
    if (wiping) wiping.progress(1);                 // a click during a wipe finishes it first
    if (next === index) return;
    if (countdown) countdown.kill();
    const cur = index; index = next;
    items.forEach((b, i) => { b.classList.toggle('is-active', i === next); b.setAttribute('aria-current', i === next); });
    layer(cur, next);                               // the next slide waits right underneath
    gsap.set(slides[next], { clipPath: FULL });
    const tl = gsap.timeline({ onComplete: () => {
      gsap.set(slides[cur], { clipPath: FULL }); gsap.set(imgs[cur], { xPercent: 0 });
      layer(next, (next + 1) % n); wiping = null; startCountdown(next);
    } });
    if (reduced) {
      tl.set(slides[next], { zIndex: 4 }, 0).fromTo(slides[next], { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0); // plain cross-fade
    } else {
      tl.to(slides[cur], { clipPath: GONE, duration: o.wipe, ease: o.ease }, 0)
        .to(imgs[cur], { xPercent: -8, duration: o.wipe, ease: o.ease }, 0);          // slight parallax as it leaves
      gsap.fromTo(imgs[next], { scale: 1.12 }, { scale: 1, duration: o.wipe + 0.7, ease: 'expo.out' }); // settles after
    }
    tl.to(bars[cur], { scaleX: 0, transformOrigin: '100% 50%', duration: 0.5, ease: 'power2.inOut' }, 0);
    stacks.forEach((spans) => {                     // caption rolls up through its mask
      tl.to(spans[cur], { yPercent: -110, duration: reduced ? 0 : 0.5, ease: 'power3.in' }, 0)
        .fromTo(spans[next], { yPercent: 110 }, { yPercent: 0, duration: reduced ? 0 : 0.7, ease: 'power3.out' }, reduced ? 0 : 0.4);
    });
    wiping = tl;
  }

  items.forEach((b, i) => b.addEventListener('click', () => go(i)));
  toggle.addEventListener('click', () => {
    paused = !paused; toggle.textContent = paused ? 'Play' : 'Pause';
    if (countdown) paused ? countdown.pause() : visible && countdown.resume();
  });
  if (reduced) toggle.textContent = 'Play';
  new IntersectionObserver(([e]) => {               // don't run the clock off-screen
    visible = e.isIntersecting;
    if (countdown) visible && !paused ? countdown.resume() : countdown.pause();
  }).observe(root);
  startCountdown(0);
  return { go, get index() { return index; }, restart() { if (wiping) wiping.progress(1); startCountdown(index); } };
}

initWipeSlider(document.querySelector('[data-wipe]'));
```

## Variants
- **Vertical wipe**: `GONE = 'inset(0% 0% 100% 0%)'` and `yPercent: -8` instead of `xPercent`, so the image lifts off upward like a blind. Good for tall portrait heroes.
- **Wipe toward the click**: when a name is clicked, wipe in the direction of travel. Pick `GONE` per call: `next > cur ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)'`.
- **Pause on hover**: add `root.addEventListener('pointerenter', () => countdown.pause())` and resume on leave, for blocks where people stop to read a caption.
- **Video slides**: put a muted `<video playsinline loop>` in the slide and `play()` it in `go()` for the incoming slide, `pause()` the outgoing one in `onComplete`.

## Accessibility and performance
- Reduced motion: the clock starts paused (the toggle says "Play"), and changes are a 0.3 s cross-fade with the caption switched in place. Names still jump straight to a project.
- Autoplay control: the visible Pause/Play button satisfies WCAG 2.2.2. The clock also stops whenever the block is off-screen.
- No-JS / failure: the first slide and title are visible from CSS alone; the names are buttons that do nothing, which is harmless. Use links to the case pages if you want them to work without JS.
- Mobile and touch: keep the bars, hide the names and keep only the numbers at 390 px. Tapping a number jumps.
- Keyboard: the names are buttons with a focus ring, `aria-current` marks the active one, and the caption is an `aria-live` region.
- Performance: `clip-path: inset()` and transforms are composited cheaply. Set `width`/`height` on images, preload the next slide's image, and keep stacked slides to the visible set (3 to 6).

## Common mistakes
- Cross-fading instead of uncovering. A fade softens both images; the wipe looks expensive because the next image is already there, sharp, underneath.
- A non-linear progress bar. The bar is a clock; easing it makes the wait feel random.
- Building the wipe into one long timeline whose `onComplete` waits for the slow image settle. The next countdown then starts late; keep the settle tween separate.
- Forgetting to reset the outgoing slide's `clip-path` after the wipe. The next time it comes round it's invisible.
- No pause control on an autoplaying hero.

## Pairs well with
- 26 squash-swap-slider: a squash row for products under a wipe hero gives two different rhythms on one page.
- 06 line-mask-reveal: the title roll uses the same masked rise as the rest of the page's headings.
- 35 brush-stroke-wipe: LxL pairs this slider with a stroke page transition; both "uncover" rather than fade.
