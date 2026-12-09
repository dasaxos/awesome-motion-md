# 17 · Theme shift

> As you scroll from chapter to chapter, the whole page's background, text and accent colours blend into the next section's palette, so the colour itself marks the new chapter.

| | |
|---|---|
| Category | Scroll |
| Trigger | scroll |
| Intensity | subtle |
| Difficulty | easy |
| Stack | CSS `color-mix()` + 30 lines of vanilla JS (Lenis optional) |
| Seen on | [Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/) ([SOTD Nov 28, 2026](https://www.awwwards.com/sites/where-opportunity-takes-root)) · [Kiss Branding](https://kissbranding.co.uk/) ([SOTD Dec 3, 2026](https://www.awwwards.com/sites/kiss-branding)) · [Extrafazant](https://www.extrafazant.nl/) ([SOTD Nov 8, 2026](https://www.awwwards.com/sites/extrafazant)) |
| Demo | [`demos/17-theme-shift.html`](../../demos/17-theme-shift.html) |

## What happens
1. Each section declares a palette (background, ink, accent). The page starts on the first one.
2. As the boundary between two sections crosses the middle of the screen, the page background blends from one palette to the next over about half a screen of scrolling, with an ease in and out.
3. The text colour flips faster, in the middle third of the blend, so text never sits grey-on-grey for long. Accents (kickers, rules, buttons) follow the text.
4. Fixed elements (the header, a chapter label) change with the page because they use the same colour variables. The chapter label in the header rolls up to the new chapter name.
5. Scrolling back blends back. Nothing is time-based: the colour is a pure function of scroll position, so it can never get out of sync.

## Use it when / skip it when
- Use it on long editorial pages, case studies, about pages and reports with 3 to 5 clear chapters.
- Use it when the brand has a small family of strong colours and you want each chapter to own one.
- Skip it on short pages or pages with more than 5 to 6 palettes: it reads as a light show. Where Opportunity Takes Root uses only two or three tones.
- Skip it for pages with lots of embedded images on transparent backgrounds (logos, PNG icons) that only work on one background.
- For colour changes inside one sticky panel (not the whole page), see the Extrafazant variant below or **16 sticky scenes rail**.

## Motion values
- Blend zone: 45% of the viewport height, centred on the moment a section's top edge crosses the middle of the screen (Where Opportunity Takes Root: about 600 px of scroll).
- Easing: smoothstep (`t * t * (3 - 2t)`) on the blend, which is the scroll equivalent of `power1.inOut` / CSS `ease-in-out`.
- Ink: blends only between 35% and 65% of the zone (smoothstep too), so contrast dips for about 100 px of scroll instead of 300.
- Colour space: `oklab`. Mixing in sRGB makes orange-to-black go through a muddy grey; oklab keeps the hue and goes through a warm brown.
- Chapter label roll: 0.45 s, `cubic-bezier(0.16, 1, 0.3, 1)` (expo.out).
- Smooth scroll: Lenis `lerp: 0.1` (all three reference sites) makes the blend glide, but the effect itself only reads `scrollY`.

## Build it
Each section gets `data-theme`. CSS defines the palettes as custom properties; JS reads them, works out which two palettes the middle of the screen sits between and how far, and writes three pairs of colours plus a mix amount to `:root`. CSS does the actual mixing.

### HTML
```html
<header class="site-header">Atelier Vale <span class="chapter-now"><span>Intro</span></span></header>
<main>
  <section data-theme="paper" data-chapter="Intro">
    <h1>Buildings that age well.</h1>
  </section>
  <section data-theme="clay" data-chapter="01 Material">
    <p class="kicker">01 — Material</p>
    <h2>We build with what the ground gives us.</h2>
  </section>
  <section data-theme="night" data-chapter="02 Light">
    <p class="kicker">02 — Light</p>
    <h2>Every room starts with one window.</h2>
  </section>
  <section data-theme="paper" data-chapter="Contact">
    <a class="btn" href="/contact">Start a project</a>
  </section>
</main>
```

### CSS
```css
/* palettes: swap these for your brand */
[data-theme="paper"] { --theme-bg: #f1eee8; --theme-ink: #111111; --theme-accent: #ff5b1f; }
[data-theme="clay"]  { --theme-bg: #b2441f; --theme-ink: #fbeee4; --theme-accent: #1a0d08; }
[data-theme="night"] { --theme-bg: #0e0e10; --theme-ink: #f1eee8; --theme-accent: #ffb35c; }

:root {
  --from-bg: #f1eee8; --to-bg: #f1eee8; --from-ink: #111; --to-ink: #111;
  --from-accent: #ff5b1f; --to-accent: #ff5b1f; --theme-t: 0; --ink-t: 0;
  --bg-now: color-mix(in oklab, var(--from-bg), var(--to-bg) calc(var(--theme-t) * 100%));
  --ink-now: color-mix(in oklab, var(--from-ink), var(--to-ink) calc(var(--ink-t) * 100%));
  --accent-now: color-mix(in oklab, var(--from-accent), var(--to-accent) calc(var(--ink-t) * 100%));
}
html.js body { background: var(--bg-now); color: var(--ink-now); }
html.js [data-theme] { background: none; color: inherit; }        /* sections are see-through */
html:not(.js) [data-theme] { background: var(--theme-bg); color: var(--theme-ink); }   /* no JS: hard edges */

section { min-height: 110vh; padding: 20vh 40px; }
.kicker { color: var(--accent-now, var(--theme-accent)); }
.btn { background: var(--ink-now); color: var(--bg-now); }
.site-header { position: fixed; inset: 0 0 auto; z-index: 10; display: flex; justify-content: space-between; padding: 22px 40px; background: var(--bg-now); }
.chapter-now { display: block; height: 1.2em; overflow: hidden; }
.chapter-now span { display: block; }
```

### JS
```js
document.documentElement.classList.add('js');

const ThemeShift = (() => {
  const root = document.documentElement.style;
  const sections = [...document.querySelectorAll('[data-theme]')];
  const CFG = { line: 0.5, zone: 0.45 };   // blend while a boundary crosses mid-screen, over 45% of a screen
  let tops = [], themes = [], last = '', current = -1;
  const onChange = [];

  function measure() {
    tops = sections.map((s) => s.getBoundingClientRect().top + scrollY);
    themes = sections.map((s) => {
      const cs = getComputedStyle(s);
      return ['bg', 'ink', 'accent'].map((k) => cs.getPropertyValue('--theme-' + k).trim());
    });
    update();
  }

  function update() {
    const line = scrollY + innerHeight * CFG.line, zone = innerHeight * CFG.zone;
    let from = 0, to = 0, t = 0;
    tops.forEach((top, k) => {                // the last boundary we have reached wins
      if (top - zone / 2 <= line) { from = Math.max(0, k - 1); to = k; t = Math.min(1, (line - (top - zone / 2)) / zone); }
    });
    const smooth = (v) => v * v * (3 - 2 * v);
    const inkT = smooth(Math.min(1, Math.max(0, (t - 0.35) / 0.3)));   // text flips in the middle third
    t = smooth(t);
    const key = `${from}|${to}|${t.toFixed(3)}`;
    if (key === last) return;                 // nothing changed: don't touch the styles
    last = key;
    ['bg', 'ink', 'accent'].forEach((k, j) => {
      root.setProperty(`--from-${k}`, themes[from][j]);
      root.setProperty(`--to-${k}`, themes[to][j]);
    });
    root.setProperty('--theme-t', t.toFixed(3));
    root.setProperty('--ink-t', inkT.toFixed(3));
    const active = t >= 0.5 ? to : from;
    if (active !== current) { current = active; onChange.forEach((fn) => fn(sections[active], active)); }
  }

  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  }, { passive: true });
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);   // late images and fonts move the sections
  measure();
  return { onChange, measure };
})();

// optional: roll the chapter name in the header
(() => {
  const box = document.querySelector('.chapter-now');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ThemeShift.onChange.push((section) => {
    box.getAnimations({ subtree: true }).forEach((a) => a.cancel());   // fast scrolls: drop rolls in flight
    while (box.children.length > 1) box.firstElementChild.remove();
    const old = box.firstElementChild, next = document.createElement('span');
    next.textContent = section.dataset.chapter;
    if (reduceMotion || !old) { box.replaceChildren(next); return; }
    box.append(next);
    const opts = { duration: 450, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' };
    old.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], opts);
    const roll = next.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], opts);
    roll.onfinish = () => { old.remove(); roll.cancel(); };
  });
})();
```
For smooth scrolling add Lenis (`new Lenis({ lerp: 0.1, autoRaf: true })`); the effect needs no changes because Lenis moves the real scroll position.

## Variants
- **Status swap with CSS transitions** (seen on [Extrafazant](https://www.extrafazant.nl/)): instead of a scroll-linked blend, set `data-status="before|active|after"` on the item nearest the viewport centre and let `transition: background-color 0.6s` do the change. Simpler, time-based, good for a sticky colour panel next to scrolling copy.
- **Blur between chapters** (seen on [Kiss Branding](https://kissbranding.co.uk/)): while `t` is between 0.2 and 0.8, blur the content: `main { filter: blur(calc(var(--blur) * 1px)); }` with `--blur = 12 * (1 - Math.abs(t - 0.5) * 2)`. Use sparingly; it is heavy on large pages.
- **One quiet warm-up** (seen on [Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/)): two palettes only (near-white to warm beige), same ink, used once to mark the move from intro to body.
- **CSS only**: in browsers with scroll-driven animations you can give each section `animation-timeline: view()` with `@keyframes` on a registered `--theme-t` (`@property`). It needs `timeline-scope` to drive `body` from a child, so the JS version above is the more portable default.

## Accessibility and performance
- Reduced motion: the blend stays (it is a colour change tied to your own scrolling, not movement), Lenis is skipped, and the chapter label swaps without rolling.
- Contrast: check every palette pair at both ends (aim for 4.5:1 for body text). The fast ink flip keeps the low-contrast moment short; never leave a page resting mid-blend.
- No-JS / failure: each section paints its own palette with hard edges, so everything is readable.
- Mobile and touch: works the same; the blend zone is relative to the viewport height. Nothing depends on hover.
- Performance: JS writes at most 8 custom properties once per frame, and only when the values change. `measure()` reads layout on load, resize and when the body size changes, never per scroll frame.

## Common mistakes
- Mixing in sRGB. Complementary colours go through grey mud; use `in oklab` (or `in oklch` for more saturated mid-points).
- Blending the text at the same rate as the background. Dark-on-light to light-on-dark passes through grey-on-grey; flip the ink faster.
- Painting backgrounds on the sections as well as the body. The section's own colour covers the blend; make sections transparent once JS runs.
- Measuring `offsetTop` once on load. Images and fonts arrive later and every boundary moves; re-measure on resize and body size changes.
- Too many palettes. Past 5 the page feels unstable; reuse colours.

## Pairs well with
- **09 scroll-lit paragraph**: a chapter's intro paragraph lights up word by word on the new colour.
- **06 line mask reveal**: chapter headings rise in just after the colour lands.
- **18 footer reveal**: end the last chapter on a dark footer that the page lifts away from.
- **16 sticky scenes rail**: a sticky media panel whose scenes change with the same chapters.
