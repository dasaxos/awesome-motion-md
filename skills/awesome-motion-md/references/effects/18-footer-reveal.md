# 18 · Footer reveal

> At the end of the page the content lifts away like a sheet of paper, uncovering a dark footer underneath whose giant wordmark rises into place and leaves a stepped trail of ghost copies above it.

| | |
|---|---|
| Category | Scroll |
| Trigger | scroll |
| Intensity | medium |
| Difficulty | easy |
| Stack | CSS `position: sticky` + GSAP ScrollTrigger (scrub) + Lenis |
| Seen on | [PX PUSH](https://pxpush.com/) ([SOTD Aug 15, 2026](https://www.awwwards.com/sites/px-push)) · [Serotoninn](https://serotoninn.com/) ([SOTD Aug 4, 2026](https://www.awwwards.com/sites/serotoninn)) · [Hildén & Kaira](https://www.hildenkaira.fi/) ([SOTD Jul 5, 2026](https://www.awwwards.com/sites/hilden-kaira)) |
| Demo | [`demos/18-footer-reveal.html`](../../demos/18-footer-reveal.html) |

## What happens
1. The page content scrolls normally. Its bottom edge has rounded corners and a soft shadow, but you don't notice them yet.
2. When the content's bottom reaches the bottom of the screen, it keeps moving up while the footer underneath stays put: the page seems to lift off the footer (over one full screen of scrolling).
3. While it lifts, the footer comes out of shadow (a black veil fades from 75% to 0) and its content rises 12% into place, a little slower than the page, which adds depth.
4. From about 30% of the reveal, the giant wordmark rises 30% of its height into place. From 45%, three ghost copies step out from behind it in even steps (25%, 50%, 75% of its height), each showing only the top quarter of its letters, so a stepped trail builds up above the wordmark.
5. Everything is scrubbed: scroll back up and the page settles back over the footer, and the trail folds away.

## Use it when / skip it when
- Use it on marketing sites, shops, studios and portfolios that end on a strong brand moment: a giant wordmark, a big call to action, contact details.
- Use it when the footer fits in one screen (it is exactly one screen tall here).
- Skip it on short pages, where the footer is visible from the start and the trick is wasted, and on pages with infinite scroll or "load more" at the bottom.
- Skip the echo trail if your wordmark is long or thin; it needs chunky letters. Do the reveal alone.
- Pair it with **17 theme shift** if the last section is already dark; otherwise the dark footer is the contrast.

## Motion values
- Reveal length: one footer height (100svh) of scroll, scrubbed linearly (`ease: 'none'`, `scrub: true`). Lenis `lerp: 0.1` gives it its glide.
- Footer content: `yPercent: 12 → 0` over the whole reveal. Veil opacity `0.75 → 0`.
- Wordmark: `yPercent: 30 → 0` from 30% to 90% of the reveal.
- Echo trail (PX PUSH): copies move to -25%, -50%, -75% of the wordmark's height (PX PUSH: -66, -133, -200 px) and their clip opens from `inset(0 0 100% 0)` to `inset(0 0 74% 0)` (PX PUSH: from about 90-100% to 65-75%), staggered 10% of the reveal apart. Opacity steps 0.38, 0.26, 0.14.
- Page edge: 32 px bottom radius and a `0 40px 80px -40px` shadow, so the lifting sheet reads as paper.

## Build it
The reveal itself needs no JS: the footer comes after the page in the DOM, is one screen tall, and is `position: sticky; bottom: 0` with a lower z-index, so it waits under the page. GSAP only scrubs the depth and the wordmark trail. The final state of the trail is written in CSS, so it is correct without JS.

### HTML
```html
<div class="page">
  <!-- all page content -->
</div>

<footer class="reveal-footer">
  <div class="reveal-footer__inner">
    <nav class="reveal-footer__links">
      <a href="/shop">Shop</a> <a href="/journal">Journal</a> <a href="/contact">Contact</a>
    </nav>
    <div class="wordmark" aria-label="Mono Runner">
      <span class="echo" aria-hidden="true">Mono Runner</span>
      <span class="echo" aria-hidden="true">Mono Runner</span>
      <span class="echo" aria-hidden="true">Mono Runner</span>
      <span class="solid" aria-hidden="true">Mono Runner</span>
    </div>
  </div>
  <div class="reveal-footer__veil"></div>
</footer>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js"></script>
```

### CSS
```css
:root { --page-bg: #f1eee8; --footer-bg: #0e0e10; --footer-ink: #f1eee8; }
body { margin: 0; background: var(--footer-bg); }          /* no flash of page colour below the footer */

.page {
  position: relative; z-index: 1; background: var(--page-bg);
  border-radius: 0 0 32px 32px; box-shadow: 0 40px 80px -40px rgb(0 0 0 / 0.6);
}
.reveal-footer {
  position: sticky; bottom: 0; z-index: 0;                  /* waits under the page, stuck to the viewport bottom */
  height: 100vh; height: 100svh; overflow: hidden;
  background: var(--footer-bg); color: var(--footer-ink);
}
.reveal-footer__inner { height: 100%; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; padding: 64px 40px 40px; }
.reveal-footer__links { display: flex; gap: 32px; font-size: 18px; }
.reveal-footer__links a { color: inherit; text-decoration: none; }
.reveal-footer__veil { position: absolute; inset: 0; background: #000; opacity: 0; pointer-events: none; }

.wordmark {
  position: relative; display: grid; white-space: nowrap; text-transform: uppercase;
  font: 650 11.6vw/0.8 system-ui, sans-serif; letter-spacing: -0.05em;
}
.wordmark > span { grid-area: 1 / 1; }                     /* all copies stacked in one cell */
.wordmark .solid { position: relative; }
.wordmark .echo {                                          /* final state: no-JS and reduced motion get this */
  --k: 1; color: rgb(241 238 232 / calc(0.5 - var(--k) * 0.12));
  transform: translateY(calc(var(--k) * -25%)); clip-path: inset(0% 0% 74% 0%);
}
.wordmark .echo:nth-child(2) { --k: 2; }
.wordmark .echo:nth-child(3) { --k: 3; }
@media (max-width: 760px) { .wordmark { font-size: 13vw; white-space: normal; } .reveal-footer__inner { padding: 40px 20px 32px; } }
```

### JS
```js
gsap.registerPlugin(ScrollTrigger);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion) {
  const lenis = new Lenis({ lerp: 0.1, autoRaf: false });   // standard Lenis + ScrollTrigger hookup
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  const page = document.querySelector('.page');     // measure the page, not the sticky footer
  const footer = document.querySelector('.reveal-footer');
  const echoes = gsap.utils.toArray('.wordmark .echo');
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: page, start: 'bottom bottom', end: () => '+=' + footer.offsetHeight, scrub: true },
  })
    .from('.reveal-footer__inner', { yPercent: 12, duration: 1 }, 0)    // content rises a little slower than the page
    .from('.reveal-footer__veil', { opacity: 0.75, duration: 1 }, 0)    // and comes out of the shadow
    .from('.wordmark .solid', { yPercent: 30, duration: 0.6 }, 0.3)
    // ghost copies step out from behind the wordmark in even steps, their slices opening as they go
    .fromTo(echoes, { y: 0, yPercent: 0, clipPath: 'inset(0% 0% 100% 0%)' },   // y: 0 drops the CSS fallback offset
      { y: 0, yPercent: (i) => -25 * (i + 1), clipPath: 'inset(0% 0% 74% 0%)', stagger: 0.1, duration: 0.35 }, 0.45);
}
```

## Variants
- **Torn edge** (seen on [Serotoninn](https://serotoninn.com/)): give the page a ragged bottom instead of rounded corners: `.page { border-radius: 0; -webkit-mask: url(torn-edge.svg) bottom / 100% auto no-repeat, linear-gradient(#000, #000) top / 100% calc(100% - 40px) no-repeat; }` (an SVG strip of a jagged edge, 40 px tall).
- **Wordmark straightening in 3D** (seen on [Hildén & Kaira](https://www.hildenkaira.fi/)): replace the echo tween with `.from('.wordmark', { rotationX: 40, yPercent: 40, scale: 0.9, transformPerspective: 900, transformOrigin: '50% 100%', duration: 0.7 }, 0.3)`, so the logo starts tilted back and stands up as the page lifts.
- **Outlined echoes**: for a lighter trail, use `color: transparent; -webkit-text-stroke: 1.5px rgb(241 238 232 / 0.4)` on `.echo`.
- **Footer slides up instead**: if the footer can't be one screen tall, drop the sticky trick and animate the footer in with `gsap.from(footer, { yPercent: -30, scrollTrigger: { trigger: footer, start: 'top bottom', end: 'bottom bottom', scrub: true } })` on a footer in normal flow.

## Accessibility and performance
- Reduced motion: no Lenis and no scrubbed tweens. The sticky reveal still happens because it is just the page scrolling, and the wordmark and trail sit in their final CSS state.
- No-JS / failure: same as reduced motion. The footer is a normal, fully readable section; nothing is hidden waiting for JS.
- Mobile and touch: `100svh` keeps the footer exactly one screen tall when browser bars appear and disappear. The wordmark wraps to two lines and the links stack. Nothing depends on hover.
- Screen readers: the four wordmark copies are `aria-hidden`; the container carries one `aria-label`.
- Performance: only `transform`, `opacity` and `clip-path` are scrubbed, on five elements. The sticky positioning is handled by the browser.

## Common mistakes
- Using the sticky footer as the ScrollTrigger trigger. A stuck element reports its stuck position, so start and end come out wrong and the trail plays instantly; measure the page before it instead.
- A footer taller than the viewport. Sticky can't hold it, and the top part of the footer scrolls past before the page has lifted; keep it at most one screen.
- Forgetting the body background. On overscroll (or rubber-banding on macOS and iOS) a light strip shows under a dark footer.
- Echo copies with the wrong slice. A thin slice of lowercase letters shows only ascenders; use capitals or open the clip until every letter shows.
- Overflow on an ancestor (`overflow: hidden` on `body` or a wrapper) silently disables `position: sticky`.

## Pairs well with
- **17 theme shift**: blend the last chapter towards the footer colour before the lift.
- **03 wordmark build and dock**: bookend the page with the same wordmark, built on load and revealed again at the end.
- **28 cursor label**: a "Back to top" label on the wordmark.
