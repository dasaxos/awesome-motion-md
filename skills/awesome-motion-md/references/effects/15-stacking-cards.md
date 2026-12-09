# 15 · Stacking cards

> Big cards slide up and pile onto each other as you scroll, and each card that gets covered shrinks back and darkens, so you can see the stack building.

| | |
|---|---|
| Category | Scroll |
| Trigger | scroll |
| Intensity | medium |
| Difficulty | easy |
| Stack | CSS `position: sticky` + GSAP ScrollTrigger (scrub), Lenis |
| Seen on | [Julien Calot](https://www.juliencalot.com/) ([SOTD Jul 8, 2026](https://www.awwwards.com/sites/julien-calot)) · [Hildén & Kaira](https://www.hildenkaira.fi/) ([SOTD Jul 5, 2026](https://www.awwwards.com/sites/hilden-kaira)) · [LxL Creative](https://www.lxlcreative.co.uk/) ([SOTD Sep 17, 2026](https://www.awwwards.com/sites/lxl-creative)) |
| Demo | [`demos/15-stacking-cards.html`](../../demos/15-stacking-cards.html) |

## What happens
1. A column of large cards (about 74% of the screen tall) scrolls in normally. When a card's top reaches 12% of the screen it sticks there.
2. The next card scrolls up over it and sticks 16 px lower, so the top edge of the card underneath peeks out like a tab.
3. While the next card comes up, the covered card scales down from its top edge (about 4.5% per card that will end up on top of it) and darkens (shade 0.2 rising to about 0.6).
4. With four cards, the finished pile shows three thin, receding, darkened edges above the last card.
5. Scrolling back up peels the cards off in reverse, and each one regains its size and brightness.

## Use it when / skip it when
- Use it for process steps, services, pricing tiers, chapters of a case study, or feature highlights. Use it for 3 to 6 items where each deserves a full card.
- Use it when you want "one thing at a time" without a horizontal pin. It's native scroll, so it's robust and easy to skim back.
- Skip it for more than about 6 cards. The pile gets deep and the scroll gets long. Use a grid with 24 (neighbour-push hover).
- Skip it for small cards (under about half the screen). The stacking reads as overlap, not as a deck. Use 23 (card fan) for small items.

## Motion values
- Sticky top: `calc(12vh + index × 16px)`, the 16 px step making the peeking tabs.
- Card: `height: 74vh`, `margin-bottom: 9vh`, `border-radius: 22px`.
- Scale per card underneath: `1 - depth × 0.045`, where `depth` is the number of cards that end up on top. `transform-origin: 50% 0`, so the top edge stays where it stuck.
- Shade: `min(0.62, 0.2 + depth × 0.14)` of black over the card.
- Range: from "next card's top hits the bottom of the screen" to "last card has stuck", `ease: 'none'`, `scrub: true`. One tween per card covers the whole build-up.
- Smoothing: Lenis `lerp: 0.1`.
- Full-screen variant (Julien Calot): each panel travels a full 100vh over the last, and the image inside the incoming panel moves about 30 to 40% slower than its frame.

## Build it
Let CSS `position: sticky` do the pinning, and use one scrubbed GSAP tween per card for the scale and shade.

### HTML
```html
<section class="stack" data-stack>
  <article class="stack-card" style="--i:0"><h3>Listen</h3><p>We interview your team and your customers.</p></article>
  <article class="stack-card" style="--i:1"><h3>Sketch</h3><p>Three directions, drawn fast and shown early.</p></article>
  <article class="stack-card" style="--i:2"><h3>Build</h3><p>Logo, type, colour, motion and the website as one system.</p></article>
  <article class="stack-card" style="--i:3"><h3>Launch</h3><p>We ship it with you and stay on call for a month.</p></article>
</section>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js"></script>
```

### CSS
```css
:root {
  --stack-bg: #0e0e10;
  --card-1: #f1eee8; --card-2: #ff5b1f; --card-3: #3d5afe; --card-4: #e6e1d8;
}
.stack {
  --stack-top: 12vh;     /* where the first card sticks */
  --stack-step: 16px;    /* how much of each covered card peeks out */
  position: relative;
  padding: 0 6vw 18vh;   /* bottom padding = time to see the finished pile */
  background: var(--stack-bg);
}
.stack-card {
  --shade: 0;
  position: sticky;
  top: calc(var(--stack-top) + var(--i) * var(--stack-step));
  height: 74vh;
  margin-bottom: 9vh;
  padding: 28px;
  border-radius: 22px;
  overflow: hidden;
  transform-origin: 50% 0;   /* shrink toward the top edge, so the tab stays put */
  will-change: transform;
}
.stack-card:last-child { margin-bottom: 0; }
.stack-card::after {          /* the darkening layer, driven by --shade */
  content: ""; position: absolute; inset: 0;
  background: #000; opacity: var(--shade); pointer-events: none;
}
.stack-card:nth-child(1) { background: var(--card-1); }
.stack-card:nth-child(2) { background: var(--card-2); }
.stack-card:nth-child(3) { background: var(--card-3); color: #f1eee8; }
.stack-card:nth-child(4) { background: var(--card-4); }

html.lenis, html.lenis body { height: auto; }
```

Make sure no ancestor of `.stack` has `overflow: hidden` or `overflow: auto`, because that silently disables `position: sticky`. Use `overflow-x: clip` if you need to stop horizontal overflow.

### JS
```js
gsap.registerPlugin(ScrollTrigger);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

function initStackingCards(stack) {
  const cards = gsap.utils.toArray(stack.querySelectorAll('.stack-card'));
  if (reduceMotion || cards.length < 2) return; // sticky stacking still works, just without scale and shade
  const last = cards[cards.length - 1];
  const stickyTop = (card) => parseFloat(getComputedStyle(card).top);

  cards.slice(0, -1).forEach((card, i) => {
    const depth = cards.length - 1 - i; // cards that will end up on top of this one
    gsap.to(card, {
      scale: 1 - depth * 0.045,
      '--shade': Math.min(0.62, 0.2 + depth * 0.14),
      ease: 'none',
      scrollTrigger: {
        trigger: cards[i + 1],
        start: 'top bottom',                      // the next card starts coming up
        endTrigger: last,
        end: () => `top ${stickyTop(last)}px`,    // ...until the last card has stuck
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
  });
}

document.fonts.ready.then(() => {
  document.querySelectorAll('[data-stack]').forEach(initStackingCards);
  ScrollTrigger.refresh();
});
```

One tween per card from "the next card appears" to "the last card lands" means deeper cards keep receding smoothly as the pile grows. There's no stepping, and no per-pair triggers that fight each other.

## Variants
- **Full-screen slides** (seen on [Julien Calot](https://www.juliencalot.com/)): `height: 100vh; top: 0; border-radius: 0; margin: 0` and `--stack-step: 0`. Add inner-image parallax to each incoming slide: `gsap.fromTo(img, { yPercent: -18 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top top', scrub: true } })` with the image 120% tall. Drop the scale and keep a light shade.
- **Tilt and lift off** (seen on [Hildén & Kaira](https://www.hildenkaira.fi/)): pin a stage with all cards absolutely stacked, then one scrubbed timeline per card: `.to(card, { rotation: -4, rotationX: 8, duration: 0.4 }).to(card, { yPercent: -120, rotation: -9, duration: 0.6, ease: 'power2.in' })` with `perspective: 1200px` on the stage. The next card is already lying underneath, so let its coloured edge show by giving the cards a small rotation offset.
- **Fly-off upward** (seen on [LxL Creative](https://www.lxlcreative.co.uk/)): the reverse logic. Cards don't pile up, the top one leaves: `tl.to(cards[i], { yPercent: -120, rotation: -6, ease: 'power2.in' })` for each card in a pinned timeline with equal scroll per card, while a heading stays fixed beside the stack.
- **Blur instead of shade**: tween `filter: blur(0px)` → `blur(4px)` on covered cards for a depth-of-field look. It's expensive on big cards, so use it only with 3 or 4 cards and test on a phone.
- **Count label**: add a fixed "02 / 04" that updates in each tween's `onToggle` or from the nearest stuck card.

## Accessibility and performance
- Reduced motion: no scale and no shade. The cards still stick and cover each other, because that's plain scrolling, not animation. If you'd rather avoid any overlap, set `position: relative` on `.stack-card` under `prefers-reduced-motion: reduce` so they become a normal list.
- No-JS / failure: sticky stacking is pure CSS and works without JS. Without the script you only lose the scale and darkening.
- Keyboard and screen readers: the cards are in DOM order, and covered cards are only visually covered. Links in a covered card stay focusable. When one gets focus, scroll it into view (`card.scrollIntoView({ block: 'start' })` or `lenis.scrollTo(card)`).
- Mobile and touch: works as is. Use `height: 78svh` (small viewport units) so the mobile browser's toolbar doesn't jump the sticky positions, and stack the card's columns vertically.
- Performance: transform and opacity only (the shade is an `opacity` on a pseudo-element through a CSS variable). There's one ScrollTrigger per card. Avoid box-shadows that change, and keep images inside the cards at their rendered size.

## Common mistakes
- An `overflow: hidden` on a wrapper (often `body` or a page container), which turns sticky off without any error.
- Scaling from the centre (`transform-origin: 50% 50%`). The covered card's top edge drops and the peeking tabs disappear.
- One tween per pair of cards (shrink card 1 when card 2 arrives, shrink it again when card 3 arrives). The tweens fight over the same property and jitter. Use one tween per card toward its final depth.
- No space after the last card. The pile is never seen complete before the section scrolls away. Leave 15 to 20vh of padding.
- Too many words on the cards. They spend most of their time half-covered, so the title and one line must carry the card.

## Pairs well with
- 14 (pinned horizontal scroll): alternate a sideways strip with a vertical stack for rhythm on a long case study.
- 06 (line mask reveal): reveal each card's title with a masked line rise as it sticks.
- 17 (theme shift): shift the page background to match the top card's colour as the stack builds.
- 25 (momentum tilt cards): give the finished stack a gentle cursor tilt on desktop.
