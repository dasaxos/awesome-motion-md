# 23 · Card fan

> A deck of cards sits in a pinned section; each scroll step deals one more card along a giant circle with a springy snap, and the whole hand re-centres itself.

| | |
|---|---|
| Category | Cards and galleries |
| Trigger | scroll |
| Intensity | medium |
| Difficulty | easy |
| Stack | GSAP + ScrollTrigger (+ Lenis for smooth scroll) |
| Seen on | [Made With GSAP](https://madewithgsap.com/) ([SOTD Jul 29, 2026](https://www.awwwards.com/sites/made-with-gsap-1)) · [Hildén & Kaira](https://www.hildenkaira.fi/) ([SOTD Jul 5, 2026](https://www.awwwards.com/sites/hilden-kaira)) |
| Demo | [`demos/23-card-fan.html`](../../demos/23-card-fan.html) |

## What happens
1. The section pins. In the middle sits a slightly messy deck; only the top card is visible.
2. Scroll a little: the deck swings one slot to the right along a huge arc, leaving the bottom card behind, with an elastic overshoot (0.9 s). The deck dips to 0.95x and springs back as it moves.
3. All cards rotate as one so the hand stays centred: with n cards dealt, they sit at -(n-1)/2 to +(n-1)/2 slots. The outer cards tilt outward and sit a little lower, like a hand of playing cards.
4. Scroll progress is quantised: you never see a half-dealt card. Each step fires a timed tween instead of scrubbing, so it feels like flicking cards, not dragging them. A counter reads "3 of 5".
5. Scrolling back gathers the cards into the deck again, one step at a time. After the last card the pin releases and the page scrolls on. Hovering a card lifts it.

## Use it when / skip it when
- Use it for 3 to 6 equal items that belong together: product range, pricing tiers, services, team, a case study's deliverables.
- Use it when the items are card-shaped (portrait, framed) and you want a playful, tactile moment.
- Skip it for more than about 6 cards; the fan gets too wide or too cramped. Use **22 drag strip** or **15 stacking cards**.
- Skip it when people need to read all cards in full; the fanned cards overlap. Give each card a link to its own page.

## Motion values
- Scroll: one step per 0.7 viewport heights (Made With GSAP pins about one viewport per card). Step = `1 + round(progress * (N - 1))`.
- Deal tween: 0.9 s `elastic.out(1, 0.55)` on rotation. Made With GSAP uses `elastic.out(0.6, 0.3)` over 0.5 s; GSAP clamps an amplitude below 1 to 1, so that is a quicker, wobblier spring.
- Deck pop: scale to 0.95 in 0.12 s (`power2.out`), back to 1 in 0.7 s (`elastic.out(1, 0.4)`). Made With GSAP pops new cards from 0.94.
- Pivot: 8 card widths below the card tops (Made With GSAP's pivot is about 1.8k px below its cards). The angle between slots comes out at about 5.6° on desktop (Made With GSAP: 6.2°), smaller when the screen is narrow.
- Spacing: card centres 0.72 card widths apart, capped so the whole hand fits the viewport.
- Hover lift: 7% of the card height, 0.5 s `cubic-bezier(0.34, 1.56, 0.64, 1)` (a small back-out).

## Build it
Every card rotates around the same far-away point by setting a tall `transformOrigin`, so no giant wrapper divs are needed. Card `i` sits in slot `min(i, n - 1)`: the cards not dealt yet share the newest slot and form the deck. Later cards stack on top, so z-order never changes mid-move.

### HTML
```html
<section class="fan" aria-label="This season's roasts">
  <h2 class="fan-title">This season's hand</h2>
  <ul class="fan-cards">
    <li class="fan-card"><a class="fan-card__face" href="/roasts/field-day">
      <span class="fan-card__head"><span>01</span><span>Light</span></span>
      <span class="fan-card__img"><img src="field-day.jpg" alt=""></span>
      <h3>Field Day</h3><p>Apricot · black tea</p></a></li>
    <li class="fan-card"><a class="fan-card__face" href="/roasts/low-sun" style="--card:#ff5b1f">
      <span class="fan-card__head"><span>02</span><span>Medium</span></span>
      <span class="fan-card__img"><img src="low-sun.jpg" alt=""></span>
      <h3>Low Sun</h3><p>Plum · brown sugar</p></a></li>
    <li class="fan-card"><a class="fan-card__face" href="/roasts/night-shift" style="--card:#111; --card-ink:#f1eee8">
      <span class="fan-card__head"><span>03</span><span>Dark</span></span>
      <span class="fan-card__img"><img src="night-shift.jpg" alt=""></span>
      <h3>Night Shift</h3><p>Cherry · smoke</p></a></li>
    <!-- 3 to 6 cards -->
  </ul>
</section>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js"></script>
```

### CSS
```css
.fan { --fan-accent: #ff5b1f; position: relative; height: 100vh; overflow: hidden; }
.fan-title { position: absolute; left: 40px; top: 40px; margin: 0; font-size: clamp(36px, 6vw, 84px); letter-spacing: -0.045em; }
.fan-cards { list-style: none; margin: 0; padding: 0; }
.fan-card {
  --w: clamp(150px, min(21vw, 37vh), 300px);
  position: absolute; left: 50%; bottom: 14vh; width: var(--w); aspect-ratio: 5 / 7; margin-left: calc(var(--w) / -2);
  container-type: inline-size;                 /* card text scales with the card (cqw units below) */
  will-change: transform;
}
.fan-card__face {
  display: flex; flex-direction: column; height: 100%; padding: 6cqw; border-radius: 6cqw;
  background: var(--card, #fbf9f4); color: var(--card-ink, #111); text-decoration: none;
  box-shadow: 0 1px 0 rgb(0 0 0 / 0.06), 0 30px 60px -34px rgb(0 0 0 / 0.55);
  transition: translate 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.5s;
}
.fan-card__face:is(:hover, :focus-visible) { translate: 0 -7%; }
.fan-card__face:focus-visible { outline: 3px solid var(--fan-accent); outline-offset: 4px; }
.fan-card__head { display: flex; justify-content: space-between; font: 600 5cqw/1 ui-monospace, monospace; text-transform: uppercase; }
.fan-card__img { flex: 1; min-height: 0; margin: 5cqw 0; border-radius: 3cqw; overflow: hidden; }
.fan-card__img img { display: block; width: 100%; height: 100%; object-fit: cover; }
.fan-card h3 { margin: 0; font: 400 12.5cqw/0.95 Georgia, serif; }
.fan-card p { margin: 2.5cqw 0 0; font: 4.4cqw/1.3 ui-monospace, monospace; text-transform: uppercase; opacity: 0.65; }

/* no JS: a wrapped row of cards */
html:not(.js) .fan { height: auto; padding: 160px 20px 60px; }
html:not(.js) .fan-cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; }
html:not(.js) .fan-card { position: relative; left: auto; bottom: auto; margin: 0; }
@media (max-width: 760px) { .fan-card { --w: 46vw; bottom: 20vh; } }
```

### JS
```js
document.documentElement.classList.add('js');
gsap.registerPlugin(ScrollTrigger);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion) {                                // smooth scroll (optional)
  const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  window.lenis = lenis;
}

const CardFan = (() => {
  const section = document.querySelector('.fan');
  const cards = [...section.querySelectorAll('.fan-card')];
  const N = cards.length;
  const CFG = {
    radius: 8,          // pivot sits this many card widths below the card tops
    spacing: 0.72,      // card centres sit this many card widths apart on the arc
    scrollPerCard: 0.7, // viewport heights of scroll per dealt card
    ease: 'elastic.out(1, 0.55)', duration: 0.9,
  };
  let step = 0, dealt = -1;

  // the angle between neighbours, from the arc radius and the room we have
  function measure() {
    const w = cards[0].offsetWidth, h = cards[0].offsetHeight, r = w * CFG.radius;
    const room = (innerWidth - 48 - w) / (N - 1);
    step = (Math.min(w * CFG.spacing, room) / (r - h / 2)) * (180 / Math.PI);
    gsap.set(cards, { transformOrigin: `50% ${r}px` });
  }

  // n cards dealt: card i sits in slot min(i, n - 1); slots are centred, so the fan stays centred
  function pose(i, n) {
    const slot = Math.min(i, n - 1), inDeck = i - slot;            // undealt cards sit under the newest one
    const jitter = inDeck ? ((i * 7) % 5 - 2) * 0.5 : 0;          // a slightly messy deck
    return { rotation: (slot - (n - 1) / 2) * step + jitter, y: -Math.min(inDeck, 4) * 2 };
  }

  function deal(n, instant = false) {
    if (n === dealt) return;
    const grew = n > dealt;
    dealt = n;
    cards.forEach((card, i) => {
      const to = pose(i, n);
      if (instant || reduceMotion) return gsap.set(card, { ...to, scale: 1 });
      gsap.to(card, { ...to, duration: CFG.duration, ease: CFG.ease, overwrite: 'auto' });
    });
    if (instant || reduceMotion || !grew) return;
    const deck = cards.slice(n - 1);                               // the moving deck pops a little
    gsap.timeline()
      .to(deck, { scale: 0.95, duration: 0.12, ease: 'power2.out' })
      .to(deck, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
  }

  measure();
  cards.forEach((card, i) => { card.style.zIndex = i + 1; });

  if (reduceMotion) {
    deal(N, true);                                                 // final state, no pin
  } else {
    deal(1, true);
    const st = ScrollTrigger.create({
      trigger: section, start: 'top top', pin: true,
      end: () => '+=' + innerHeight * CFG.scrollPerCard * (N - 1),
      onUpdate: (self) => deal(1 + Math.round(self.progress * (N - 1))),   // quantised: whole cards only
    });
    // keyboard users tab into the deck: deal the whole hand so the focused card is visible
    section.addEventListener('focusin', () => {
      if (dealt === N) return;
      if (window.lenis) window.lenis.scrollTo(st.end, { immediate: true }); else window.scrollTo(0, st.end);
    });
  }
  addEventListener('resize', () => { measure(); const n = dealt; dealt = -1; deal(n, true); });
  return { deal };
})();
```

## Variants
- **Cards pop in instead of spreading** (seen on [Made With GSAP](https://madewithgsap.com/)): hide cards beyond `n` (`autoAlpha: 0, scale: 0.94`) and pop each new one in at its slot with `elastic.out`. The group still re-centres.
- **Fanned phone cards around a centre card** (seen on [Hildén & Kaira](https://www.hildenkaira.fi/)): a static fan of 3 portrait videos that opens once on enter. Drop the pin and run `deal(N)` from a `ScrollTrigger` `onEnter` with `stagger: 0.1` on the card tweens.
- **Scrubbed fan**: for a smoother, less tactile feel, skip the rounding and the tweens. In `onUpdate`, compute a fractional `n = 1 + self.progress * (N - 1)` and `gsap.set` every card to `pose(i, n)`; `Math.min(i, n - 1)` then slides each card out continuously.
- **Fan from the bottom of the viewport**: move the cards to `bottom: -20vh` and raise `radius` to 12 for a flatter arc, so only the top half of each card shows, like a hand held below the screen.

## Accessibility and performance
- Reduced motion: no pin and no tweens; the cards render already fanned and the page scrolls normally.
- No-JS / failure: the cards sit in a wrapped row of normal links.
- Keyboard: every card is a link. Focusing any card deals the whole hand at once so the focused card is not hidden under the deck; focused cards lift like hovered ones.
- Mobile and touch: the cards grow to 46vw and the slot angle shrinks to fit 390 px, so the fan becomes a tight hand that still shows each card's number and name. Hover lift simply doesn't happen.
- Performance: only `rotation`, `y` and `scale` animate. Tweens fire only when the step changes, not on every scroll frame.

## Common mistakes
- Scrubbing the rotation straight from scroll progress. You get half-dealt cards and lose the flick; quantise the step and fire tweens.
- Rotating each card around its own centre. Without the far pivot the cards spin in place instead of travelling along an arc.
- Changing z-index mid-move. Cards pop through each other; keep later cards on top and spread the deck so z-order never changes.
- Forgetting to re-centre. A fan that only grows to the right drifts off-centre; slots must run from -(n-1)/2 to +(n-1)/2.
- Hover transforms on the element GSAP rotates. GSAP overwrites them; put the lift on an inner element (`.fan-card__face`).

## Pairs well with
- **15 stacking cards**: the same cards, read one at a time, further down the page.
- **06 line mask reveal**: reveal the section title before the first card is dealt.
- **19 card to page**: clicking a dealt card opens its full page.
