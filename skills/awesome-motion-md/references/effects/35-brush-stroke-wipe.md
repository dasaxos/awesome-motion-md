# 35 · Brush-stroke wipe

> One fat marker stroke scribbles across the screen until it is solid colour, the page swaps underneath, and the stroke undraws to reveal the new page.

| | |
|---|---|
| Category | Page transitions |
| Trigger | click (route change), also load |
| Intensity | signature |
| Difficulty | medium |
| Stack | GSAP (core only) + one inline SVG path |
| Seen on | [Extrafazant](https://www.extrafazant.nl/) ([SOTD Nov 8, 2026](https://www.awwwards.com/sites/extrafazant)) · [LxL Creative](https://www.lxlcreative.co.uk/) ([SOTD Sep 17, 2026](https://www.awwwards.com/sites/lxl-creative)) · [Julien Calot](https://www.juliencalot.com/) ([SOTD Jul 8, 2026](https://www.awwwards.com/sites/julien-calot)) · [Carter Ogunsola](https://carterogunsola.com/) ([SOTD Nov 19, 2026](https://www.awwwards.com/sites/carter-ogunsola)) |
| Demo | [`demos/35-brush-stroke-wipe.html`](../../demos/35-brush-stroke-wipe.html) |

## What happens
1. The visitor clicks a link. A thin stroke touches down off-screen at the lower left and loops across the page, swelling from 4% to 32% of the screen as it goes (1 s, power1.inOut).
2. By the end of the draw the loops overlap and the screen is solid accent. The destination name fades up in the middle (0.45 s).
3. The content swaps underneath and holds for a beat (0.2 s).
4. The stroke undraws from its start, so the tail leaves the way it came, while it thins out (1.15 s). The new page shows through along the loop.
5. Halfway through the undraw the new headline lines rise from behind their masks (1 s, expo.out, 0.08 s stagger), so the page feels like it arrives with the stroke.

## Use it when / skip it when
- Use it for brand-led sites with a hand-drawn motif (a scribble logo, a signature, a marker look): studios, artists, food and drink brands, campaign microsites. It also works as the first-load loader (run only the undraw half).
- Use it when visitors move between a handful of big pages, not dozens.
- Skip it for shops, docs and dashboards where people click quickly; 2.4 s per click gets tiring. Use a quick fade, or 36 (shared-element morph) to keep context.
- Skip it if the brand is strictly geometric. Use 04 (layered curtain lift) instead.

## Motion values
- Draw: 1 s, `power1.inOut` (`cubic-bezier(0.45, 0, 0.55, 1)`), dashoffset `len → 0` (Extrafazant leave: 1 s).
- Stroke width: 40 → 320 viewBox units during the draw, then 320 → 80 during the undraw with `power2.in` (`cubic-bezier(0.55, 0, 1, 0.45)`), so it stays fat until late (Extrafazant swells 5% ↔ 30%).
- Hold: 0.2 s while covered (Extrafazant waits 0.4 s, LxL about 0.25 s).
- Undraw: 1.15 s, `power1.inOut`, dashoffset `0 → -len` (Extrafazant enter: 1.25 s; LxL about 0.75 s each way).
- New content: lines from `yPercent: 110`, 1 s `expo.out` (`cubic-bezier(0.16, 1, 0.3, 1)`), stagger 0.08 s, starting 0.55 s into the undraw.
- Total: about 2.4 s. For repeat navigation trim to about 1.4 s (0.6 s draw, 0.1 s hold, 0.7 s undraw).

## Build it
A fixed, full-screen SVG with one hand-drawn path in a `0 0 1000 1000` viewBox stretched with `preserveAspectRatio="none"`. The path makes four overlapping passes, so at 320 units wide it covers any aspect ratio (tested at 1280×720, 1920×1080 and 390×844).

### HTML
```html
<main data-page>
  <h1 class="page-title"><span class="line"><span>Slow roast,</span></span><span class="line"><span>bright cup.</span></span></h1>
  <nav><a href="/origins" data-brush-link data-title="Origins">Origins</a></nav>
</main>

<div class="brush" data-brush aria-hidden="true">
  <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
    <path d="M-260 1080C-203 1050 -18 933 80 900C178 867 253 897 330 880C407 863 495 840 540 800C585 760 610 675 600 640C590 605 510 577 480 590C450 603 407 668 420 720C433 772 493 870 560 900C627 930 727 917 820 900C913 883 1052 843 1120 800C1188 757 1250 673 1230 640C1210 607 1085 597 1000 600C915 603 813 660 720 660C627 660 530 600 440 600C350 600 273 667 180 660C87 653 -63 603 -120 560C-177 517 -200 430 -160 400C-120 370 30 377 120 380C210 383 293 425 380 420C467 415 553 353 640 350C727 347 810 403 900 400C990 397 1127 367 1180 330C1233 293 1263 203 1220 170C1177 137 1017 147 920 150C823 153 733 228 640 230C547 232 450 163 360 160C270 157 187 215 100 210C13 205 -137 168 -160 130C-183 92 -140 7 -80 -20C-20 -47 117 30 200 40C283 50 357 133 420 120C483 107 597 73 600 40C603 7 553 -58 520 -60C487 -62 393 -30 400 10C407 50 490 112 560 120C630 128 705 93 820 60C935 27 1155 -57 1250 -80"/>
  </svg>
  <p class="brush__label" data-brush-label></p>
</div>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
```

### CSS
```css
:root { --brush: #ff5b1f; --brush-ink: #111; }

.brush { position: fixed; inset: 0; z-index: 100; pointer-events: none; visibility: hidden; }
.brush.is-active { visibility: visible; pointer-events: auto; } /* blocks clicks mid-transition */
.brush svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.brush path { fill: none; stroke: var(--brush); stroke-width: 320;
  stroke-linecap: round; stroke-linejoin: round; }
.brush__label { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); margin: 0;
  color: var(--brush-ink); font: italic 400 clamp(48px, 9vw, 132px)/1 Georgia, serif; opacity: 0; }

.line { display: block; overflow: clip; padding-bottom: .06em; }
.line > span { display: block; }
```

### JS
```js
const brush = document.querySelector('[data-brush]');
const stroke = brush.querySelector('path');
const label = brush.querySelector('[data-brush-label]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MIN = 40, MAX = 320;
// Use the real length. GSAP rounds px values, so pathLength="1" would jump from 1 to 0.
const LEN = stroke.getTotalLength();
gsap.set(stroke, { strokeDasharray: `${LEN} ${LEN}`, strokeDashoffset: LEN });

function cover(text = '') {
  label.textContent = text;
  brush.classList.add('is-active');
  return gsap.timeline()
    .fromTo(stroke, { strokeDashoffset: LEN, strokeWidth: MIN },
      { strokeDashoffset: 0, strokeWidth: MAX, duration: 1, ease: 'power1.inOut' })
    .fromTo(label, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.7);
}

function uncover() {
  return gsap.timeline({ onComplete: () => brush.classList.remove('is-active') })
    .to(label, { autoAlpha: 0, y: -20, duration: 0.3, ease: 'power2.in' }, 0)
    .to(stroke, { strokeDashoffset: -LEN, duration: 1.15, ease: 'power1.inOut' }, 0.1)
    .to(stroke, { strokeWidth: MIN * 2, duration: 1.15, ease: 'power2.in' }, 0.1);
}

function revealIn(root) {
  return gsap.fromTo(root.querySelectorAll('.line > span'), { yPercent: 110 },
    { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.08 });
}

let busy = false;
// swap() replaces the content and may return a promise (fetch, router, Barba/Swup hook...)
async function brushTransition(swap, title) {
  if (busy) return;
  busy = true;
  if (reduce) {
    await swap();
  } else {
    await cover(title);
    const root = await swap();
    gsap.set(root.querySelectorAll('.line > span'), { yPercent: 110 });
    await gsap.delayedCall(0.2, () => {});
    await uncover().add(revealIn(root), 0.55);
  }
  busy = false;
}

// Example: same-origin links swap <main> with the fetched page's <main>
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-brush-link]');
  if (!link) return;
  e.preventDefault();
  brushTransition(async () => {
    const html = await (await fetch(link.href)).text();
    const next = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-page]');
    document.querySelector('[data-page]').replaceWith(next);
    history.pushState({}, '', link.href);
    window.scrollTo(0, 0);
    next.querySelector('h1')?.setAttribute('tabindex', '-1');
    next.querySelector('h1')?.focus({ preventScroll: true });
    return next;
  }, link.dataset.title);
});
```

## Variants
- **Loader** (seen on [Extrafazant](https://www.extrafazant.nl/)): start with the stroke drawn (`strokeDashoffset: 0, strokeWidth: MAX`, brush visible from first paint) and run only `uncover().add(revealIn(main), 0.55)` once fonts are ready. Add a class from an inline `<head>` script so the cover never shows without JS, and remove it after 3 s as a failsafe.
- **Signature overlay** (seen on [Julien Calot](https://www.juliencalot.com/)): cover with a plain sheet, draw a thin signature path (see 40) with a `000% → 100%` counter, then clear the sheet top-down with `clipPath: 'inset(0 0 100% 0)'` (0.5 s, expo.out).
- **Torn-paper veil** (seen on [Carter Ogunsola](https://carterogunsola.com/)): replace the SVG with a full-screen div whose `clip-path: polygon()` has about 30 jagged points along its top edge. Tween a progress value from 0 to 1 and rebuild the polygon each frame with the edge at `100% - progress * 120%`, adding a small `Math.sin(t * 6 + i)` wobble to each point.
- **Shorter repeat visits**: after the first two navigations, scale the timeline with `tl.timeScale(1.7)`.

## Accessibility and performance
- Reduced motion: no stroke at all. The content swaps instantly (or with a 0.3 s opacity fade) and focus moves to the new `h1`.
- No-JS / failure: the overlay is `visibility: hidden` by default and only shows while `.is-active` is set, so links behave as normal links if the script never runs.
- Mobile and touch: works as is. The path is in a stretched viewBox, so the loops cover portrait screens too; check coverage again if you edit the path (draw it at width 300 and look for gaps).
- Performance: only one path animates, and dashoffset plus stroke-width repaint cheaply. Don't add SVG filters (turbulence, displacement) to the full-screen stroke; they rasterise every frame. Keep `pointer-events: auto` only while active, so the overlay never eats clicks.
- Announce the route change: move focus to the new heading and update `document.title`.

## Common mistakes
- Animating a `pathLength="1"` stroke with GSAP: CSSPlugin rounds px values, so the offset jumps 1 → 0 in one frame. Use `getTotalLength()`, or GSAP's DrawSVGPlugin.
- A path with gaps between passes. At full width the loops must overlap, or slivers of the old page flash through just as the swap happens.
- Undrawing back towards the start (`len` again) instead of `-len`. The stroke then retracts into its own starting point, which looks like a rewind, not a brush leaving.
- Thinning the stroke linearly during the undraw. The whole screen opens up at once in stripes, like blinds; ease the width with `power2.in` so the tail leads the reveal.
- Running the full 2.4 s on every click of a fast-browsing site.

## Pairs well with
- 06 (line mask reveal): the new page's lines rise as the stroke clears.
- 40 (scribble draw): the same hand-drawn stroke style on underlines and nav hovers ties the site together.
- 01 (counter preloader): count alongside the first draw, as Julien Calot does with his signature.
- 03 (wordmark build and dock): use the first-load undraw to uncover the wordmark build.
