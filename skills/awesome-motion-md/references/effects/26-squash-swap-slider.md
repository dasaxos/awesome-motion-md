# 26 · Squash-swap slider

> The current image squashes to a thin line against one edge, and the next image springs out of that same edge, like a shutter snapping shut and open.

| | |
|---|---|
| Category | Cards and galleries |
| Trigger | load (autoplay), click |
| Intensity | medium |
| Difficulty | easy |
| Stack | GSAP (core only) |
| Seen on | [Serotoninn](https://serotoninn.com/) ([SOTD Aug 4, 2026](https://www.awwwards.com/sites/serotoninn)) |
| Demo | [`demos/26-squash-swap-slider.html`](../../demos/26-squash-swap-slider.html) |

## What happens
1. A row of product columns sits still while a thin progress bar fills over 5 s.
2. When it's full, each image collapses sideways (`scaleX 1 → 0`, 0.45 s, accelerating) against its left edge until it's a hairline.
3. The next product opens out of that same edge (`scaleX 0 → 1`, 0.55 s, decelerating). Columns follow each other 60 ms apart, so the swap ripples across the row.
4. Names and prices roll up through a mask in step with the images.
5. "Previous" mirrors it: images collapse to the right edge and the earlier product opens from the right. Hovering the row (or the arrows) holds the timer, so shoppers can look.

## Use it when / skip it when
- Use it for a best-seller or new-in row of 2 to 4 products, a lookbook column, or a split hero that should feel alive without anyone scrolling.
- Use the vertical version (`scaleY` from the bottom edge) for a full-height hero image.
- Skip it for photography that must never look distorted (fine art reproductions, faces in close-up). Use 27 autoplay-wipe-slider, which uncovers instead of squashing.
- Skip short holds. Under about 3 s the products are hard to look at.

## Motion values
- Hold: 5 s per page with a linear progress bar (Serotoninn holds about 5 to 6 s).
- Out: `scaleX 1 → 0`, 0.45 s, `power2.in` = `cubic-bezier(0.55, 0.085, 0.68, 0.53)`. Serotoninn measured 1 → 0.555 → 0.014 → 0 over its swap, so most of the travel is in the second half.
- In: `scaleX 0 → 1`, 0.55 s, `power3.out` = `cubic-bezier(0.215, 0.61, 0.355, 1)`, starting when the out ends. Total about 1 s.
- Transform origin: the left edge (`0% 50%`) for next, the right edge for previous.
- Column stagger: 0.06 s (Serotoninn swaps its three columns together; a small stagger reads better at row width).
- Text: old label `yPercent → −105` in 0.4 s `power2.in`, new label from `105 → 0` in 0.6 s `power3.out`.

## Build it
Every column holds all its slides stacked; only the active one is visible. One GSAP timeline runs the whole row, and a paused tween doubles as the countdown and the progress bar.

### HTML
```html
<section class="squash" data-squash>
  <div class="squash__controls">
    <button class="squash__btn" data-prev aria-label="Previous products">←</button>
    <span class="squash__count" aria-live="polite"><b>01</b> / 03</span>
    <button class="squash__btn" data-next aria-label="Next products">→</button>
    <button class="squash__toggle" data-toggle>Pause</button>
    <div class="squash__timer" aria-hidden="true"><i></i></div>
  </div>
  <ul class="squash__row" aria-roledescription="carousel" aria-label="Best sellers">
    <li class="squash__col">
      <a class="squash__media" href="/p/ember-disc">
        <img class="squash__slide is-active" src="ember.jpg" alt="Ember Disc print" width="800" height="1000">
        <img class="squash__slide" src="ring.jpg" alt="Gold Ring print" width="800" height="1000">
        <img class="squash__slide" src="arch.jpg" alt="Violet Door print" width="800" height="1000">
      </a>
      <div class="squash__info">
        <span class="squash__text"><span class="is-active">Ember Disc</span><span>Gold Ring</span><span>Violet Door</span></span>
        <span class="squash__text squash__price"><span class="is-active">€48</span><span>€52</span><span>€56</span></span>
      </div>
    </li>
    <!-- repeat .squash__col for each column, same number of slides in each -->
  </ul>
</section>
```

### CSS
```css
:root { --sq-ink: #111; --sq-paper: #f1eee8; --sq-well: #e6e1d8; --sq-accent: #ff5b1f; --sq-line: rgba(17,17,17,.14); }

.squash__controls { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.squash__btn { width: 46px; height: 46px; border-radius: 50%; border: 1.5px solid var(--sq-ink);
  background: none; color: var(--sq-ink); cursor: pointer; }
.squash__btn:hover { background: var(--sq-ink); color: var(--sq-paper); }
.squash__count { font: 13px ui-monospace, monospace; min-width: 64px; text-align: center; }
.squash__toggle { background: none; border: 0; font: 11px ui-monospace, monospace; text-transform: uppercase; cursor: pointer; }
.squash__timer { flex-basis: 100%; height: 2px; background: var(--sq-line); overflow: hidden; }
.squash__timer i { display: block; height: 100%; background: var(--sq-accent); transform-origin: left; transform: scaleX(0); }

.squash__row { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.squash__media { position: relative; display: block; aspect-ratio: 4 / 5; overflow: hidden; background: var(--sq-well); }
.squash__slide { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  visibility: hidden; will-change: transform; }
.squash__slide.is-active { visibility: visible; }   /* first slide shows without JS */
.squash__info { display: flex; justify-content: space-between; gap: 12px; margin-top: 14px; }
.squash__text { position: relative; overflow: hidden; display: grid; }
.squash__text > span { grid-area: 1 / 1; transform: translateY(105%); }
.squash__text > span.is-active { transform: none; }
.squash__price > span { justify-self: end; }
```

### JS
```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
```
```js
function initSquashSlider(root, opts = {}) {
  const o = Object.assign({ hold: 5, out: 0.45, in: 0.55, stagger: 0.06 }, opts);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rowEl = root.querySelector('.squash__row');
  const controls = root.querySelector('.squash__controls');
  const cols = [...rowEl.children].map((li) => ({
    slides: [...li.querySelectorAll('.squash__slide')],
    texts: [...li.querySelectorAll('.squash__text')].map((t) => [...t.children]),
  }));
  const total = cols[0].slides.length;
  const count = controls.querySelector('.squash__count');
  const bar = controls.querySelector('.squash__timer i');
  const toggle = controls.querySelector('[data-toggle]');
  let index = 0, busy = null, paused = reduced, hovering = false;
  cols.forEach((c) => c.texts.forEach((spans) => spans.forEach((s, k) => gsap.set(s, { y: 0, yPercent: k ? 105 : 0 }))));
  const pad = (n) => String(n).padStart(2, '0');
  const setCount = (i) => { count.innerHTML = `<b>${pad(i + 1)}</b> / ${pad(total)}`; };

  function swap(next, dir) {
    if (next === index) return;
    if (busy) busy.progress(1);                      // finish a running swap at once
    timer.pause(0);                                  // no stale countdown can fire mid-swap
    const prev = index; index = next; setCount(next);
    const origin = dir > 0 ? '0% 50%' : '100% 50%';  // next collapses left, prev collapses right
    const tl = gsap.timeline({ onComplete: () => { busy = null; restartTimer(); } });
    cols.forEach((c, i) => {
      const from = c.slides[prev], to = c.slides[next], at = i * o.stagger;
      from.classList.remove('is-active'); to.classList.add('is-active');
      if (reduced) {
        tl.fromTo(to, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, at).set(from, { autoAlpha: 0 });
      } else {
        tl.set(to, { autoAlpha: 1, scaleX: 0, transformOrigin: origin, zIndex: 2 }, at)
          .set(from, { zIndex: 1, transformOrigin: origin }, at)
          .to(from, { scaleX: 0, duration: o.out, ease: 'power2.in' }, at)
          .to(to, { scaleX: 1, duration: o.in, ease: 'power3.out' }, at + o.out)
          .set(from, { autoAlpha: 0, scaleX: 1 });
      }
      c.texts.forEach((spans) => {                   // name and price roll in the same direction
        spans[prev].classList.remove('is-active'); spans[next].classList.add('is-active');
        if (reduced) return void tl.set(spans[prev], { yPercent: 105 }, at).set(spans[next], { yPercent: 0 }, at);
        tl.to(spans[prev], { yPercent: -105 * dir, duration: 0.4, ease: 'power2.in' }, at + 0.1)
          .fromTo(spans[next], { yPercent: 105 * dir }, { yPercent: 0, duration: 0.6, ease: 'power3.out' }, at + o.out);
      });
    });
    busy = tl;
  }

  const timer = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: o.hold, ease: 'none', paused: true,
    onComplete: () => api.next() });
  function restartTimer() { timer.restart(); if (paused || hovering) timer.pause(); }

  const api = {
    next: () => swap((index + 1) % total, 1),
    prev: () => swap((index - 1 + total) % total, -1),
    goTo(i, instant) {
      if (!instant) return swap(i, i > index ? 1 : -1);
      if (busy) busy.progress(1);
      cols.forEach((c) => {
        c.slides.forEach((s, k) => { s.classList.toggle('is-active', k === i); gsap.set(s, { autoAlpha: k === i ? 1 : 0, scaleX: 1 }); });
        c.texts.forEach((spans) => spans.forEach((s, k) => { s.classList.toggle('is-active', k === i); gsap.set(s, { yPercent: k === i ? 0 : 105 }); }));
      });
      index = i; setCount(i); restartTimer();
    },
    timer,
    get index() { return index; },
  };

  controls.querySelector('[data-next]').addEventListener('click', api.next);
  controls.querySelector('[data-prev]').addEventListener('click', api.prev);
  toggle.addEventListener('click', () => {
    paused = !paused; toggle.textContent = paused ? 'Play' : 'Pause';
    paused ? timer.pause() : !hovering && timer.resume();
  });
  if (reduced) toggle.textContent = 'Play';
  [rowEl, controls].forEach((el) => {               // hold still while someone looks or reaches for an arrow
    el.addEventListener('pointerenter', () => { hovering = true; timer.pause(); });
    el.addEventListener('pointerleave', () => { hovering = false; if (!paused && !busy) timer.resume(); });
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') api.next();
    if (e.key === 'ArrowLeft') api.prev();
  });
  new IntersectionObserver(([en]) => {              // never count down off-screen
    en.isIntersecting && !paused && !hovering && !busy ? timer.resume() : timer.pause();
  }).observe(rowEl);
  restartTimer();
  return api;
}

initSquashSlider(document.querySelector('[data-squash]'));
```

## Variants
- **Vertical shutter hero** (seen on [Serotoninn](https://serotoninn.com/), hero): one big slide box, origin at the edges instead of the sides. Outgoing `scaleY → 0` with `transformOrigin: '50% 0%'` (it shuts upward), incoming `scaleY 0 → 1` with `transformOrigin: '50% 100%'` (it opens from the bottom), about 0.8 s `power3.inOut` overall.
- **Simultaneous squash**: start the incoming tween at `at` instead of `at + o.out` with `transformOrigin` on the opposite edges, so one image is pushed out while the next pushes in. Faster (0.6 s) and more mechanical.
- **Hover detail** (seen on Serotoninn product cards): on hover show the back view and a size row. In the demo a `.squash__sizes` strip slides up from the bottom of the image with a CSS transform transition.

## Accessibility and performance
- Reduced motion: no autoplay (the toggle starts on "Play"), and swaps become a 0.3 s cross-fade with labels switched in place. Arrows and keys still work.
- Autoplay control: a visible Pause/Play button (WCAG 2.2.2 for anything that moves for more than 5 s), and the timer holds while the row or the arrows are hovered and whenever the row is off-screen.
- No-JS / failure: the first slide of each column and its label are visible from CSS alone (`.is-active`), so the row reads as a normal product grid.
- Mobile and touch: show two columns at 390 px and keep the arrows; there's no hover pause on touch, so keep the hold at 5 s or more.
- Keyboard: arrows are real buttons, Left/Right keys work when focus is inside the section, and the count is an `aria-live` region.
- Performance: only `transform` and `opacity`/`visibility` change. Use the same aspect ratio for all slides and set `width`/`height` on images so nothing shifts.

## Common mistakes
- Using one transform origin for both directions. "Previous" must collapse toward the opposite edge, or the slider feels like it only goes one way.
- Letting the outgoing and incoming images overlap with the same origin. The new image covers the old one before the squash reads; run them back to back.
- An ease that's soft at the end of the collapse. The hairline moment is the whole point, so the out tween must accelerate into it (`power2.in` or stronger).
- Forgetting to cancel the countdown when someone clicks. A stale timer then fires right after a manual swap and skips a page.
- Mixing image ratios. A squashed portrait next to a squashed landscape looks like a bug.

## Pairs well with
- 27 autoplay-wipe-slider: use the wipe for the hero, the squash for the product row below, so the two blocks don't feel the same.
- 28 cursor-label: a "View" or "Shop" label on the cursor over the product images.
- 06 line-mask-reveal: the same masked roll for the section headline ties it to the name and price labels.
