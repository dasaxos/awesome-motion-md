# 09 · Scroll-lit paragraph

> A big statement paragraph sits dim on the page, and its words turn to full ink one by one as you scroll through it.

| | |
|---|---|
| Category | Text |
| Trigger | scroll |
| Intensity | medium |
| Difficulty | easy |
| Stack | GSAP + ScrollTrigger + SplitText (Lenis optional) |
| Seen on | [Casa Momo](https://www.casamomo.at/) ([SOTD Dec 2, 2026](https://www.awwwards.com/sites/casa-momo)) |
| Demo | [`demos/09-scroll-lit-paragraph.html`](../../demos/09-scroll-lit-paragraph.html) |

## What happens
1. A large statement (3 to 6 lines, 40 to 72 px) enters from below. Every word is at about 16% opacity, so you can see the shape of the text but not read it comfortably.
2. Once the top of the paragraph passes about 85% of the viewport height, words start lighting in reading order.
3. The lit edge is soft: about five words are part-way through their fade at any moment, so it reads as a glow moving through the sentence, not a hard cursor.
4. The last word reaches full ink when the bottom of the paragraph gets to about 60% of the viewport, roughly one viewport of scroll for the whole text.
5. Scrolling back up dims the words again in reverse. It's fully scrubbed and has no timing of its own.

## Use it when / skip it when
- Use it for the one brand or mission statement on a page, an "about" intro straight after the hero, or a manifesto line before a case study.
- Use it when the words matter more than the picture and you want people to read them at your pace.
- Skip it for body copy, long paragraphs or anything people need to skim. They'd be scrolling to read, which is tiring. Use 06 (line mask reveal) instead.
- Skip it if the page already has a pinned or scrubbed text moment nearby. Keep one per page.

## Motion values
- Dim opacity: `0.16` on dark backgrounds, `0.18` to `0.22` on light ones (thin type needs a bit more).
- Scroll range: `start: 'top 85%'`, `end: 'bottom 60%'`. That's roughly one viewport of scroll, the pace Casa Momo uses for its stair-stepped statement.
- Per word: `duration: 0.5`, `stagger: 0.1` inside the scrubbed tween, so about 5 words are mid-fade at once.
- Easing: `ease: 'none'` (linear). The scrub follows the scroll, and Lenis supplies the smoothing.
- Smoothing: Lenis `lerp: 0.1` with `scrub: true`. Without Lenis, use `scrub: 0.6` so the lighting trails the scrollbar slightly.
- Type: 4 to 4.6 vw, line-height 1.05, tracking -0.035em. Big type is part of the effect.
- Layout (Casa Momo): lines stair-step in and out in steps of about 1.4em, so the block reads like a poem, not a column.

## Build it
Split the paragraph into words, then scrub one staggered opacity tween across them with ScrollTrigger.

### HTML
```html
<section class="statement">
  <p class="scroll-lit" data-scroll-lit>
    We roast twice a week in an old boathouse on Harbour Road. Small batches,
    long cooling, no shortcuts. Every bag leaves with the day it was roasted
    and the name of whoever <em>tasted it last.</em>
  </p>
</section>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/SplitText.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js"></script>
```

### CSS
```css
:root {
  --statement-bg: #0e0e10;
  --statement-ink: #f1eee8;
  --statement-accent: #ff5b1f;
}
.statement {
  background: var(--statement-bg);
  color: var(--statement-ink);
  padding: 14vh 5vw 26vh;
}
.scroll-lit {
  --lit-dim: 0.16;               /* opacity of words that aren't lit yet */
  max-width: 1180px;
  margin: 0;
  font: 500 clamp(30px, 4.4vw, 72px) / 1.06 "Inter Tight", system-ui, sans-serif;
  letter-spacing: -0.035em;
}
.scroll-lit em {
  font-family: "Instrument Serif", Georgia, serif;
  font-weight: 400;
  color: var(--statement-accent);
}
.lit-word { will-change: opacity; }

/* Lenis recommended CSS (only if you use Lenis) */
html.lenis, html.lenis body { height: auto; }
.lenis:not(.lenis-autoToggle).lenis-stopped { overflow: clip; }
```

### JS
```js
gsap.registerPlugin(ScrollTrigger, SplitText);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Optional smooth scroll. Remove these 4 lines and use scrub: 0.6 below if you skip Lenis.
const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

function initScrollLit(para) {
  const dim = parseFloat(getComputedStyle(para).getPropertyValue('--lit-dim')) || 0.16;
  const split = SplitText.create(para, { type: 'words', wordsClass: 'lit-word' });
  if (reduceMotion) return; // leave every word fully lit

  gsap.fromTo(split.words, { opacity: dim }, {
    opacity: 1,
    ease: 'none',
    duration: 0.5,  // each word's share of the scroll...
    stagger: 0.1,   // ...overlapping, so ~5 words are mid-fade at once
    scrollTrigger: {
      trigger: para,
      start: 'top 85%',
      end: 'bottom 60%',
      scrub: true,
    },
  });
}

// Wait for the web font, otherwise the trigger positions are measured with fallback metrics
document.fonts.ready.then(() => {
  document.querySelectorAll('[data-scroll-lit]').forEach(initScrollLit);
  ScrollTrigger.refresh();
});
```

The dim state is set by JS (`fromTo`), so if the script fails the paragraph is simply fully readable.

## Variants
- **Stair-stepped lines** (seen on [Casa Momo](https://www.casamomo.at/)): wrap each line in `<span class="ln">` with `display: block; white-space: nowrap` and indent some lines (`padding-left: 1.4em` or `2.8em`). Under 760 px, switch the spans back to `display: inline` so the text wraps naturally.
- **Colour instead of opacity**: tween `color` from a muted tone to the ink, for example `{ color: '#5b6b4f' }` to `{ color: '#f3ead7' }`. This is useful when the dim words need a tint, like olive on forest green. It costs a repaint per word, which is fine for one paragraph.
- **Pinned**: keep the statement centred while it lights by adding `pin: true` and `end: '+=120%'` and setting `start: 'center center'`. This works better with short statements (2 to 3 lines) and on small screens.
- **CSS only** (Chromium and Safari 26+): give the paragraph `view-timeline: --para`, give each word `animation: lit linear both; animation-timeline: --para;` and spread the ranges in JS: `word.style.animationRange = \`cover ${20 + i * k}% cover ${30 + i * k}%\``. Keep the GSAP version as the fallback with `@supports not (animation-timeline: view())`.
- **Accent sweep**: to send a coloured band along the lit edge, add a second scrubbed tween on the same words with the same ScrollTrigger settings: `gsap.to(split.words, { keyframes: { color: ['#f1eee8', '#ff5b1f', '#f1eee8'] }, ease: 'none', duration: 0.5, stagger: 0.1, scrollTrigger: {...} })`. Use it sparingly.

## Accessibility and performance
- Reduced motion: words stay at full opacity, and no tween or ScrollTrigger is created. The paragraph is plain, readable text.
- No-JS / failure: nothing is dimmed in CSS. JS sets the dim state, so a failed script leaves the text fully readable.
- Screen readers: SplitText (3.13+) adds `aria-label` with the full text to the paragraph and hides the word spans, so it's read as one sentence, not word by word.
- Mobile and touch: the effect works the same with touch scrolling. Drop the stair-step indents under about 760 px and let lines wrap. Keep the dim value at 0.16 or higher, because phone screens in sunlight wash out low-contrast text.
- Performance: one tween, one ScrollTrigger, opacity only (compositor-friendly). It's fine for up to about 120 words. Beyond that, split by lines instead of words.

## Common mistakes
- Dimming to `0` or `0.05`. Then the reader can't see what's coming, and the paragraph looks broken before it loads. You want the shape visible.
- A hard lit edge (`duration` equal to `stagger`). One word at a time snaps like a typewriter. Overlap the fades.
- Too short a scroll range. If the whole paragraph lights in 200 px, it flickers past. Give it about one viewport.
- Splitting before fonts load. The words reflow when the web font arrives and the trigger ends up in the wrong place. Wait for `document.fonts.ready`, then `ScrollTrigger.refresh()`.
- Using it on several paragraphs in a row. The second one feels like a chore. Keep one per page.

## Pairs well with
- 12 (media grows to full-bleed): let the hero media fill the screen, then hand over to the lit statement on a dark ground, as Casa Momo does.
- 17 (theme shift): the background can darken as the statement arrives, so the lit words glow.
- 06 (line mask reveal): use line reveals for the normal headings around it, so the lit paragraph stays the one special text moment.
- 40 (scribble draw): an underline that draws itself under the accent word once the paragraph is fully lit.
