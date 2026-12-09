# 06 · Line mask reveal

> Each line of a headline slides up from behind its own invisible mask, one after another, as the block enters the screen.

| | |
|---|---|
| Category | Text |
| Trigger | load / scroll |
| Intensity | subtle |
| Difficulty | easy |
| Stack | GSAP + SplitText + ScrollTrigger (Lenis optional) |
| Seen on | [PSP Production](https://productionportugal.com/) ([SOTD Nov 18, 2026](https://www.awwwards.com/sites/psp-production)) · [Chande Bootcamp 2026](http://chandebootcamp.com/) ([SOTD Nov 30, 2026](https://www.awwwards.com/sites/chande-bootcamp-2026)) · [Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/) ([SOTD Nov 28, 2026](https://www.awwwards.com/sites/where-opportunity-takes-root)) |
| Demo | [`demos/06-line-mask-reveal.html`](../../demos/06-line-mask-reveal.html) |

## What happens
1. The headline is split into its real rendered lines; each line sits inside a mask with `overflow: clip`.
2. When the block's top reaches 85% of the viewport (or on load, in the hero), line 1 rises from 100% below its mask to its place in 1 s with a long expo tail.
3. Each next line starts 90 ms later, so the block reads top to bottom like it is being set.
4. Nothing fades and nothing moves sideways: only the vertical slide, cut cleanly by the mask edge.
5. On resize the text re-splits into the new lines and the animation stays in sync.

## Use it when / skip it when
- Use it for display headlines, section titles, pull quotes and short intro paragraphs: the default "this text is important" entrance.
- Use the staircase block wipe (Variants) for a louder, print-like entrance on dark or coloured sections, and the 3D flip for serif display type.
- Skip it on long body copy (more than ~5 lines), UI labels and anything people need to read instantly. For a softer feel use 07 (blur-in words); to tie text to scroll position use 09 (scroll-lit paragraph).

## Motion values
- Rise: `yPercent 100 -> 0`, 1 s, `expo.out` (CSS `cubic-bezier(0.16, 1, 0.3, 1)`). Where Opportunity Takes Root lines take ~0.9 s each.
- Stagger: 0.09 s per line (Where Opportunity: ~0.12 s; PSP Production: 80 to 100 ms).
- Trigger: `start: 'top 85%'`, play once. In the hero, play on load after fonts are ready.
- Mask padding: `0.1em` bottom padding with `-0.1em` margin on the mask so descenders aren't clipped.
- Block wipe (PSP Production): block `scaleX 0 -> 1` from the left, text appears, block `scaleX 1 -> 0` to the right; 0.35 s each half, `power4.inOut` (CSS `cubic-bezier(0.83, 0, 0.17, 1)`), lines 90 ms apart.
- 3D flip (Where Opportunity Takes Root): `rotationX -80 -> 0`, `yPercent 60 -> 0`, opacity 0 to 1, origin at the line's bottom, perspective 900 px, 0.9 s expo.out, stagger 0.12 s.

## Build it
SplitText measures the real lines (`autoSplit` re-splits on resize and font load) and wraps each in a mask. Text is hidden with `visibility` only while JS runs, so it is never lost.

### HTML
```html
<section class="intro">
  <h2 data-reveal>Everything we make starts as a sentence we can say out loud.</h2>
  <p data-reveal>This issue is about writing before drawing: the briefs, notes and one-line promises behind six projects.</p>
</section>
```

### CSS
```css
:root { --ink: #111; --paper: #f1eee8; }
.intro h2 { font-size: clamp(44px, 7vw, 120px); line-height: 0.95; letter-spacing: -0.045em; }

.js [data-reveal] { visibility: hidden; animation: reveal-failsafe 0s 3s forwards; }  /* only hidden when JS runs */
@keyframes reveal-failsafe { to { visibility: visible; } }   /* script failed? show the text anyway */
.reveal-line-mask { padding-bottom: 0.1em; margin-bottom: -0.1em; }   /* room for descenders */
```

### JS
```html
<script>document.documentElement.classList.add('js');</script> <!-- in <head> -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/SplitText.min.js"></script>
<script>
gsap.registerPlugin(ScrollTrigger, SplitText);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.fonts.ready.then(() => {           // split with the real font, or the lines will be wrong
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.set(el, { visibility: 'visible' });
    if (reduce) return;
    const onLoad = el.closest('.hero');     // the hero plays on load, everything else on scroll
    SplitText.create(el, {
      type: 'lines',
      linesClass: 'reveal-line',            // masks get the class "reveal-line-mask"
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) => gsap.from(self.lines, {
        yPercent: 100,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.09,
        ...(onLoad ? {} : { scrollTrigger: { trigger: el, start: 'top 85%', once: true } }),
      }),
    });
  });
});
</script>
```
Returning the tween from `onSplit` lets SplitText kill and rebuild it on every re-split, keeping its progress.

## Variants
- **Staircase block wipe** (seen on [PSP Production](https://productionportugal.com/)): split lines without a mask, make each line shrink-wrap its text, and run a cover-and-uncover block per line.
  ```css
  .wipe .reveal-line { position: relative; width: fit-content; }
  .wipe-block { position: absolute; inset: -0.04em -0.08em; background: var(--wipe, #ff5b1f); transform: scaleX(0); }
  ```
  ```js
  SplitText.create(el, { type: 'lines', linesClass: 'reveal-line', autoSplit: true, onSplit(self) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    self.lines.forEach((line, i) => {
      line.innerHTML = `<span class="wipe-text">${line.innerHTML}</span><span class="wipe-block"></span>`;
      const text = line.firstChild, block = line.lastChild;
      tl.set(text, { opacity: 0 }, 0)
        .fromTo(block, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.35, ease: 'power4.inOut' }, i * 0.09)
        .set(text, { opacity: 1 })
        .set(block, { transformOrigin: '100% 50%' })
        .to(block, { scaleX: 0, duration: 0.35, ease: 'power4.inOut' });
    });
    return tl;
  } });
  ```
- **3D flip-up** (seen on [Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/)): no mask; each line flips up from a card tilted back.
  ```js
  onSplit: (self) => gsap.from(self.lines, { rotationX: -80, yPercent: 60, opacity: 0,
    transformOrigin: '50% 100%', transformPerspective: 900, duration: 0.9, ease: 'expo.out', stagger: 0.12 })
  ```
- **Line swap in a carousel** (seen on [Chande Bootcamp 2026](http://chandebootcamp.com/)): on slide change, send the old quote's lines up (`yPercent: -100`, 0.5 s power3.in, stagger 0.04) before the new quote's lines rise in, both inside masks.

## Accessibility and performance
- Reduced motion: text is made visible and never split; it simply sits in place.
- No-JS / failure: the text is only hidden under `.js`, and a CSS animation makes it visible after 3 s if the script or the CDN never arrives.
- Screen readers: SplitText adds `aria-label` with the original text and hides the split pieces (its default `aria: 'auto'`), so the heading is read once, normally.
- Mobile and touch: works unchanged; `autoSplit` re-splits when the phone rotates. Lines are shorter on phones, so the stagger produces more steps; lower it to ~0.06 s if a heading has 6+ lines.
- Performance: `transform` only. SplitText creates one element per line, which is cheap; don't split by characters for this effect.

## Common mistakes
- Splitting before fonts load: the lines are measured in the fallback font and break in the wrong places when the real font arrives.
- Masks that clip descenders (g, y, p) because the mask is exactly one line-height tall. Add bottom padding to the mask.
- Fading the lines in as well. The mask edge is what makes it crisp; an opacity tween on top turns it into a generic fade.
- Using it on every heading on the page. The rhythm becomes predictable (PSP Production uses it almost everywhere); save it for headings that matter.
- Replaying on every scroll up and down. Use `once: true`.

## Pairs well with
- 01 Counter preloader: hero lines rise as the loader panel lifts.
- 04 Layered curtain lift: lines rise as the last colour band clears.
- 09 Scroll-lit paragraph: a masked headline, then a long statement lit by scroll.
- 12 Media grows to full-bleed: the caption lines rise as the image grows.
