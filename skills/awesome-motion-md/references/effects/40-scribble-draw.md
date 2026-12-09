# 40 · Scribble draw

> Hand-drawn circles, underlines, highlights and a signature write themselves onto the page as it scrolls into view, as if someone marked up the layout with a pen.

| | |
|---|---|
| Category | Text |
| Trigger | scroll into view, hover, load |
| Intensity | subtle to medium |
| Difficulty | easy |
| Stack | inline SVG + CSS transitions + IntersectionObserver (no library) |
| Seen on | [LxL Creative](https://www.lxlcreative.co.uk/) ([SOTD Sep 17, 2026](https://www.awwwards.com/sites/lxl-creative)) · [Julien Calot](https://www.juliencalot.com/) ([SOTD Jul 8, 2026](https://www.awwwards.com/sites/julien-calot)) · [Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/) ([SOTD Nov 28, 2026](https://www.awwwards.com/sites/where-opportunity-takes-root)) · [Chande Bootcamp](http://chandebootcamp.com/) ([SOTD Nov 30, 2026](https://www.awwwards.com/sites/chande-bootcamp-2026)) |
| Demo | [`demos/40-scribble-draw.html`](../../demos/40-scribble-draw.html) |

## What happens
1. On load, a loose orange loop circles one word of the headline, starting at the top right and overshooting its own start like a real pen (0.3 s delay, 0.95 s).
2. A wavy underline follows under a second word (0.6 s), then a small arrow draws from a margin note to the circle, shaft first and head second (0.45 s + 0.2 s).
3. Hovering a nav link draws a short wobbly underline from left to right (0.45 s, expo.out); leaving retracts it faster (0.28 s, ease-in).
4. Scrolling to a key number: an orange pill pops in and a thin circle draws around it with a small dot riding the tip of the stroke (1.4 s, ease-in-out). The caption fades up 0.5 s later.
5. In body copy, a translucent marker sweeps behind one phrase (0.7 s) and a thin line underlines another.
6. At the end of the letter, a signature writes itself stroke by stroke with short pen lifts (1.8 s in total, each stroke timed by its length).

## Use it when / skip it when
- Use it for editorial pages, founder letters, annual reports, portfolios and brand sites with a handmade voice. It points the eye at two or three words that matter.
- Use the hover underline on any site; it is small and cheap.
- Skip heavy use on dense product pages. More than three or four marks per screen turns emphasis into noise.
- Skip the signature if it isn't a real person's sign-off; a fake signature on a corporate page reads as gimmick.

## Motion values
- Headline circle: 0.95 s, `cubic-bezier(.45, .05, .55, .95)` (a pen-like in-out), delay 0.3 s after fonts load. The path runs about 1.15 turns so the end crosses the start.
- Underline / squiggle: 0.5–0.6 s, same curve, 0.4–0.8 s after its circle.
- Arrow: shaft 0.45 s, head 0.2 s starting 0.05 s after the shaft ends.
- Nav hover: draw 0.45 s `cubic-bezier(0.16, 1, 0.3, 1)` (expo.out); retract 0.28 s `cubic-bezier(.55, 0, 1, .45)` (LxL: about 0.4 s).
- Stat ring: 1.4 s, cubic ease-in-out; dot radius 4.5 in a 200-unit viewBox; the pill pops with `cubic-bezier(.34, 1.56, .64, 1)` (back.out) in 0.7 s.
- Marker highlight: 0.7 s, stroke-width about 75% of the line height, 32% opacity.
- Signature: 1.8 s split across strokes by length, 0.06 s pen lift between strokes, linear inside each stroke (Julien Calot: about 2 s; Chande: about 1 s).
- Trigger: when the mark's top passes 82% of the viewport height (`rootMargin: 0px 0px -18% 0px`); each mark draws once.

## Build it
Every mark is an inline SVG positioned over its word, with `pathLength="1"` on each path. That makes `stroke-dasharray: 1 1` and `stroke-dashoffset: 1 → 0` work for any shape without measuring. A class flips the offset and a CSS transition does the drawing. JS only observes visibility, staggers the signature strokes and drives the riding dot.

### HTML
```html
<nav class="nav">
  <a href="/notes">Field notes<svg class="scribble u" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength="1" d="M2 5C22 7.5 40 3 60 5.6S88 6.8 98 4.4"/></svg></a>
</nav>

<h1>We planted <span class="mark mark--circle">more<svg class="scribble" data-draw viewBox="0 0 300 140" preserveAspectRatio="none" style="--d:.3s; --t:.95s" aria-hidden="true">
  <path pathLength="1" d="M236 22C188 6 98 6 44 26 8 40 4 92 40 112 92 138 214 136 266 110 302 92 296 40 250 22 214 8 150 8 112 14"/></svg></span><br>than we sold.</h1>

<div class="ring" data-ring>
  <svg class="scribble" viewBox="0 0 200 200" aria-hidden="true">
    <path pathLength="1" d="M150 34C122 12 68 14 38 46 8 80 16 146 64 172 112 196 172 172 186 120 196 82 176 46 136 30"/>
    <circle r="4.5" cx="150" cy="34"/>
  </svg>
  <span class="pill">67%</span>
</div>

<p>Most of it went to <span class="hl"><svg class="scribble" data-draw viewBox="0 0 300 30" preserveAspectRatio="none" style="--t:.7s" aria-hidden="true">
  <path pathLength="1" d="M4 16C80 13 200 18 296 14"/></svg>kids who had never grown anything.</span></p>

<svg class="scribble sign" data-draw data-sign viewBox="0 0 420 150" role="img" aria-label="Signature of Ines Marlow">
  <path pathLength="1" d="M30 52C40 30 70 22 78 34 84 46 62 90 52 118 48 128 36 130 32 122"/>
  <path pathLength="1" d="M70 96C78 84 86 80 88 92 89 100 86 108 88 108 94 96 102 84 110 88 116 92 108 108 116 108 124 106 130 94 138 92 146 90 146 100 136 102 128 104 132 112 142 110 152 108 160 96 168 94 176 92 170 104 164 108"/>
  <path pathLength="1" d="M60 134C160 122 300 118 410 112 300 128 200 136 150 140"/>
</svg>
```

### CSS
```css
:root { --scribble: #ff5b1f; --ink: #111; --pen: cubic-bezier(.45, .05, .55, .95); }

.scribble { position: absolute; overflow: visible; pointer-events: none; fill: none;
  stroke: var(--scribble); stroke-linecap: round; stroke-linejoin: round; }
.scribble path { stroke-dasharray: 1 1; }
/* Hidden only when JS is running (the head script adds .js), so no-JS visitors see every mark drawn. */
.js .scribble path { stroke-dashoffset: 1; transition: stroke-dashoffset var(--t, .9s) var(--pen) var(--d, 0s); }
.js .scribble.is-drawn path { stroke-dashoffset: 0; }

/* Marks sit around their word */
.mark { position: relative; display: inline-block; }
.mark--circle .scribble { left: -9%; top: -14%; width: 118%; height: 128%; stroke-width: 4; }
.hl { position: relative; z-index: 0; white-space: nowrap; }
.hl .scribble { left: -1.5%; top: 12%; width: 103%; height: 84%; z-index: -1; stroke-width: 22; stroke-opacity: .32; }
.sign { position: relative; width: min(360px, 80%); height: auto; stroke: var(--ink); stroke-width: 2.4; }

/* Nav underline: CSS only. Base state = retract transition, hover state = draw transition. */
.nav a { position: relative; text-decoration: none; }
.u { left: -4px; bottom: -6px; width: calc(100% + 8px); height: 10px; stroke-width: 2.2; }
.js .u path { transition: stroke-dashoffset .28s cubic-bezier(.55, 0, 1, .45); }
.js .nav a:is(:hover, :focus-visible, [aria-current="page"]) .u path {
  stroke-dashoffset: 0; transition: stroke-dashoffset .45s cubic-bezier(.16, 1, .3, 1); }

/* Stat ring: JS drives this path, so no transition */
.ring { position: relative; width: clamp(220px, 28vw, 380px); aspect-ratio: 1; display: grid; place-items: center; }
.ring .scribble { inset: 0; width: 100%; height: 100%; stroke: currentColor; stroke-width: 2; }
.ring .scribble path { transition: none; }
.ring circle { fill: currentColor; opacity: 0; }
.ring.is-on circle { opacity: 1; }
.pill { background: var(--scribble); border-radius: 99px; padding: .12em .42em; font-size: clamp(44px, 5.4vw, 80px);
  transform: scale(.4); opacity: 0; transition: transform .7s cubic-bezier(.34, 1.56, .64, 1), opacity .3s; }
.ring.is-on .pill { transform: none; opacity: 1; }

@media (prefers-reduced-motion: reduce) {
  .js .scribble path, .pill { transition: none !important; }
}
```
Add `<script>document.documentElement.classList.add('js')</script>` to the `<head>`.

### JS
```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function tween(ms, fn) {
  return new Promise((done) => {
    const t0 = performance.now();
    requestAnimationFrame(function step(now) {
      const k = Math.min(1, (now - t0) / ms);
      fn(easeInOut(k));
      k < 1 ? requestAnimationFrame(step) : done();
    });
  });
}

// Signature: give each stroke a share of 1.8 s by its real length, with a short pen lift between strokes.
document.querySelectorAll('[data-sign]').forEach((sign) => {
  const strokes = [...sign.querySelectorAll('path')];
  const lens = strokes.map((p) => p.getTotalLength());
  const total = lens.reduce((a, b) => a + b, 0);
  let at = 0.2;
  strokes.forEach((p, i) => {
    const t = Math.max(0.12, (lens[i] / total) * 1.8);
    p.style.setProperty('--d', `${at.toFixed(2)}s`);
    p.style.setProperty('--t', `${t.toFixed(2)}s`);
    p.style.transitionTimingFunction = 'linear';
    at += t + 0.06;
  });
});

// Stat ring: one progress value drives both the stroke and the dot on its tip.
const ring = document.querySelector('[data-ring]');
const ringPath = ring.querySelector('path'), dot = ring.querySelector('circle');
const ringLen = ringPath.getTotalLength();      // real length; pathLength does not apply to getPointAtLength
function setRing(k) {
  ringPath.style.strokeDashoffset = 1 - k;
  const pt = ringPath.getPointAtLength(k * ringLen);
  dot.setAttribute('cx', pt.x);
  dot.setAttribute('cy', pt.y);
}

const marks = document.querySelectorAll('[data-draw]');
if (reduce) {
  marks.forEach((el) => el.classList.add('is-drawn'));
  ring.classList.add('is-on');
  setRing(1);
} else {
  setRing(0);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);                     // draw once
      if (e.target === ring) { ring.classList.add('is-on'); tween(1400, setRing); }
      else e.target.classList.add('is-drawn');
    });
  }, { rootMargin: '0px 0px -18% 0px' });
  // Wait for web fonts so the marks are sized to the final word widths before they draw.
  document.fonts.ready.then(() => { marks.forEach((el) => io.observe(el)); io.observe(ring); });
}
```

## Variants
- **Scrubbed ring** (seen on [Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/)): pin the stat panel and tie the ring to scroll instead of time: `ScrollTrigger.create({ trigger: '.stat', start: 'top top', end: '+=800', pin: true, scrub: true, onUpdate: (s) => setRing(s.progress) })`. Their dashed comparison boxes use the same trick on `<rect pathLength="1">`.
- **Signature loader with counter** (seen on [Julien Calot](https://www.juliencalot.com/)): put the signature in the middle of a white cover, run a 000% → 100% counter in step with it (see 01), then clear the cover top-down with `clip-path: inset(0 0 100% 0)` in 0.5 s.
- **Signature after a quote** (seen on [Chande Bootcamp](http://chandebootcamp.com/)): in a testimonial carousel, remove `.is-drawn` on slide change, wait for the quote lines to rise (see 06), then add it back; shorten the total to 1 s.
- **Section squiggles** (seen on [LxL Creative](https://www.lxlcreative.co.uk/)): one long wavy path behind a section heading, `stroke-width` 6–10, drawn as the section enters. Pair it with the same hover underline in the nav so the hand-drawn motif repeats.
- **Retract forward**: for hover underlines that leave to the right instead of rewinding, animate the offset `0 → -1` on leave, then reset to `1` with `transition: none` once it ends.

## Accessibility and performance
- Reduced motion: every mark is shown fully drawn from the start, and the ring sits at 100% with the dot at its end. Hover underlines appear without a transition.
- No-JS: the marks are only hidden under `.js`, so without the script the page shows every mark drawn.
- Mobile and touch: nothing depends on hover except the nav underline, which also shows on `:focus-visible` and on the current page. Margin notes positioned beside the headline should drop below it on narrow screens.
- Performance: dashoffset changes repaint only the small SVG, so dozens of marks are fine. Avoid SVG filters (turbulence for a "rough" edge) on large marks; draw the wobble into the path instead.
- Decorative marks get `aria-hidden="true"`. A signature that stands in for a name gets `role="img"` and an `aria-label`, or a visible name next to it.

## Common mistakes
- Animating `pathLength="1"` paths with GSAP's CSS tweening: CSSPlugin rounds px, so the stroke jumps from hidden to drawn. Use CSS transitions, set `style.strokeDashoffset` yourself, or use real lengths from `getTotalLength()`.
- Using `getPointAtLength(k)` with the normalised 0–1 value. `pathLength` doesn't apply there; multiply by `getTotalLength()`.
- Perfect geometric shapes (an SVG `<ellipse>`, a straight line). The effect sells itself through wobble and overshoot: let the circle cross its own start and keep underlines slightly tilted.
- Drawing before web fonts load. The word changes width after the swap and the circle no longer fits; observe after `document.fonts.ready`.
- Giving every stroke of a signature the same duration. Short strokes then crawl and long ones rush; split the time by length.

## Pairs well with
- 06 (line mask reveal): lines rise first, then the circle lands on the key word.
- 35 (brush-stroke wipe): the same hand-drawn stroke at full-screen size for page transitions.
- 01 (counter preloader): the signature loader variant.
- 09 (scroll-lit paragraph): light up the paragraph, then highlight one phrase.
