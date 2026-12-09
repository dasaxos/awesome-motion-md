# 22 · Drag strip with inertia

> An endless strip of cards you grab and throw: on press the cards spread out, they shrink a little with speed, glide to a stop and snap so the nearest card grows back to the centre.

| | |
|---|---|
| Category | Cards and galleries |
| Trigger | drag |
| Intensity | medium |
| Difficulty | medium |
| Stack | GSAP + Draggable + InertiaPlugin |
| Seen on | [Made With GSAP](https://madewithgsap.com/) ([SOTD Jul 29, 2026](https://www.awwwards.com/sites/made-with-gsap-1)) · [PSP Production](https://productionportugal.com/) ([SOTD Nov 18, 2026](https://www.awwwards.com/sites/psp-production)) |
| Demo | [`demos/22-drag-strip.html`](../../demos/22-drag-strip.html) |

## What happens
1. At rest one card sits in the centre at 1.3x; its neighbours are smaller (0.88x) and tucked part-way behind it, like a hand of cards.
2. Press anywhere on the strip: in 0.4 s (`expo.inOut`) the cards spread to their true spacing and all drop to 1x. The page background darkens a step and the headline dims, so the strip is the only thing in focus.
3. Drag: the strip follows the pointer 1:1. Each image drifts a little inside its card (parallax), and the faster the strip moves, the smaller the cards get (down to 0.84x).
4. Release: the strip keeps its momentum, slows down and lands exactly on a card (inertia with snap, 0.4 to 1.4 s). Then the cards tuck back in and the new centre card grows to 1.3x (0.6 s). The caption and a tick bar update to the centred card.
5. Clicking a side card brings it to the centre (0.75 s, `expo.inOut`); clicking the centre card opens its link. Arrow keys, Tab and horizontal trackpad swipes work too, and the strip loops forever.

## Use it when / skip it when
- Use it for a hero or section where browsing is the point: back issues, a lookbook, product colourways, a film reel, a team.
- Use it for 6 to 20 items of the same shape. The loop needs at least enough cards to fill the screen plus two.
- Skip it for content people need to compare side by side (a grid is better: **20 grid to list switch**), or for 3 items (a plain row is clearer).
- For a 3D version, use **21 ring carousel**. For hover-driven rows, use **24 neighbour push**.

## Motion values
- Press spread 0.4 s and settle 0.6 s, both `expo.inOut` (CSS `cubic-bezier(0.87, 0, 0.13, 1)`). Made With GSAP uses 0.4 s for its press-to-expand and 0.75 s `expo.inOut` for a one-card step.
- Resting scales: centre 1.3, neighbours 0.88 (Made With GSAP: 1.4 vs 1). Tuck: neighbours move 0.3 of a card pitch toward the centre.
- Velocity: scale x (1 - 0.16 x min(1, |v| / 3200 px/s)). Velocity is smoothed per frame (`vel += (instant - vel) * 0.25`).
- Inertia: `snap` to the card pitch, `minDuration 0.4`, `maxDuration 1.4`, `overshootTolerance 0` (lands without bouncing past).
- Parallax: the image is 124% of the card width and drifts up to 9% of its own width, only for cards within one pitch of the centre.
- Card size: `min(35vh, 58vw, 336px)` wide, 4:5, 28 px gap.

## Build it
The cards are absolutely positioned on one line. Draggable moves an invisible proxy element, and one `render()` function turns the proxy's x into every card's position, scale and stacking. That keeps the loop, the tuck and the velocity scaling in one place.

### HTML
```html
<section class="ds" aria-label="Back issues">
  <div class="ds-strip">
    <a class="ds-card" href="/issues/01" data-title="Salt Flat"><img src="cover-01.jpg" alt=""><span class="ds-card__no">No. 01</span></a>
    <a class="ds-card" href="/issues/02" data-title="Low Tide"><img src="cover-02.jpg" alt=""><span class="ds-card__no">No. 02</span></a>
    <a class="ds-card" href="/issues/03" data-title="Ember"><img src="cover-03.jpg" alt=""><span class="ds-card__no">No. 03</span></a>
    <!-- at least 8 cards so the loop never shows a gap -->
  </div>
  <p class="ds-caption" aria-live="polite"></p>
</section>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/Draggable.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/InertiaPlugin.min.js"></script>
```

### CSS
```css
.ds { --ds-accent: #ff5b1f; --ds-card-bg: #e6e1d8; --w: min(35vh, 58vw, 336px); --h: calc(var(--w) * 1.25); }
.ds-strip {
  position: relative; height: calc(var(--h) * 1.36);
  overflow: hidden; overflow: clip;              /* clip: focus can't scroll the strip sideways */
  touch-action: pan-y;                           /* vertical page scroll still works on touch */
  user-select: none; -webkit-user-select: none; cursor: grab;
}
.ds-strip.is-pressed { cursor: grabbing; }
.ds-card {
  position: absolute; left: 50%; top: 50%; width: var(--w); height: var(--h);
  margin: calc(var(--h) / -2) 0 0 calc(var(--w) / -2);
  border-radius: 6px; overflow: hidden; background: var(--ds-card-bg); color: #fff; text-decoration: none;
  will-change: transform; box-shadow: 0 24px 50px -30px rgb(0 0 0 / 0.5);
}
.ds-card img {
  display: block; width: 124%; max-width: none; height: 100%; margin-left: -12%; object-fit: cover;
  pointer-events: none; -webkit-user-drag: none;  /* no native image drag */
}
.ds-card__no { position: absolute; left: 12px; top: 11px; font: 600 11px/1 ui-monospace, monospace; text-transform: uppercase; }
.ds-card:focus-visible { outline: 3px solid var(--ds-accent); outline-offset: 4px; }
.ds-caption { text-align: center; font-size: 28px; font-weight: 600; letter-spacing: -0.03em; }

/* no JS: a normal scroll-snap row */
html:not(.js) .ds-strip { display: flex; gap: 16px; height: auto; padding: 20px; overflow-x: auto; scroll-snap-type: x mandatory; }
html:not(.js) .ds-card { position: relative; left: auto; top: auto; margin: 0; flex: 0 0 auto; scroll-snap-align: center; }
```

### JS
```js
document.documentElement.classList.add('js');
gsap.registerPlugin(Draggable, InertiaPlugin);

const DragStrip = (() => {
  const strip = document.querySelector('.ds-strip');
  const caption = document.querySelector('.ds-caption');
  const cards = [...strip.querySelectorAll('.ds-card')];
  const imgs = cards.map((c) => c.querySelector('img'));
  const N = cards.length;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CFG = { gap: 28, activeScale: 1.3, sideScale: 0.88, tuck: 0.3, velShrink: 0.16, velMax: 3200, parallax: 9 };
  const proxy = document.createElement('div');   // Draggable moves this; render() reads its x
  const st = { open: 0 };                         // 0 = resting (tucked), 1 = pressed (spread)
  let pitch = 1, lastX = 0, vel = 0, active = -1, target = 0, seeking = false, moved = false, running = false, wheelTimer;

  const getX = () => gsap.getProperty(proxy, 'x');
  const nearest = (x) => Math.round(x / pitch) * pitch;

  function render() {
    const x = getX(), half = (pitch * N) / 2, rest = 1 - st.open;
    const speed = reduceMotion ? 0 : Math.min(1, Math.abs(vel) / CFG.velMax);
    cards.forEach((card, i) => {
      const pos = gsap.utils.wrap(-half, half, i * pitch + x);   // endless loop
      const d = pos / pitch, near = Math.min(1, Math.abs(d));
      let s = 1 + rest * ((CFG.activeScale - 1) * (1 - near) - (1 - CFG.sideScale) * near);
      s *= 1 - CFG.velShrink * speed;
      const tx = pos - Math.sign(d) * near * CFG.tuck * pitch * rest;   // tuck neighbours behind the centre
      card.style.transform = `translate3d(${tx.toFixed(1)}px,0,0) scale(${s.toFixed(4)})`;
      card.style.zIndex = 100 - Math.round(Math.abs(d) * 10);
      imgs[i].style.transform = `translate3d(${(-gsap.utils.clamp(-1, 1, d) * CFG.parallax).toFixed(2)}%,0,0)`;
    });
    const idx = gsap.utils.wrap(0, N, Math.round(-x / pitch));
    if (idx !== active) { active = idx; caption.textContent = cards[idx].dataset.title; }
  }

  // render every frame while anything moves, then stop the ticker
  const busy = () => drag.isPressed || drag.isThrowing || gsap.isTweening(proxy) || gsap.isTweening(st);
  function tick(time, dt) {
    const x = getX();
    vel += ((x - lastX) / Math.max(dt, 1) * 1000 - vel) * 0.25;
    lastX = x;
    render();
    if (!busy() && Math.abs(vel) < 2) { vel = 0; render(); gsap.ticker.remove(tick); running = false; }
  }
  function wake() { if (!running) { running = true; lastX = getX(); gsap.ticker.add(tick); } }

  function spread(open) {
    strip.classList.toggle('is-pressed', !!open);
    if (reduceMotion) return;
    gsap.to(st, { open, duration: open ? 0.4 : 0.6, ease: 'expo.inOut', overwrite: true, onUpdate: wake });
  }
  function goTo(i, duration = 0.75) {
    target = gsap.utils.wrap(0, N, i); seeking = true;
    const base = -target * pitch, loop = pitch * N;
    const x = base + Math.round((getX() - base) / loop) * loop;   // shortest way round the loop
    gsap.to(proxy, { x, duration: reduceMotion ? 0 : duration, ease: 'expo.inOut', overwrite: true,
      onUpdate: wake, onComplete: () => { seeking = false; drag.update(); wake(); } });
  }
  const current = () => (seeking ? target : active);   // fast key presses add up

  const drag = Draggable.create(proxy, {
    type: 'x', trigger: strip, dragClickables: true, inertia: !reduceMotion,
    snap: nearest, maxDuration: 1.4, minDuration: 0.4, overshootTolerance: 0,
    onPress() { gsap.killTweensOf(proxy); seeking = moved = false; spread(1); wake(); },
    onDragStart() { moved = true; },
    onDrag: wake,
    onThrowUpdate: wake,
    onRelease() {
      if (reduceMotion) gsap.set(proxy, { x: nearest(getX()) });
      if (!this.isThrowing) { spread(0); drag.update(); }
      wake();
    },
    onThrowComplete() { spread(0); },
  })[0];

  // a plain click on a side card centres it; the centre card follows its link; a drag never clicks
  strip.addEventListener('click', (e) => {
    const card = e.target.closest('.ds-card');
    if (!card) return;
    if (moved) { e.preventDefault(); return; }
    const i = cards.indexOf(card);
    if (i !== active) { e.preventDefault(); goTo(i); }
  }, true);

  // keyboard: Tab focuses cards (and centres them), arrows step
  cards.forEach((card, i) => card.addEventListener('focus', () => { if (!drag.isPressed) goTo(i); }));
  strip.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    cards[gsap.utils.wrap(0, N, current() + (e.key === 'ArrowRight' ? 1 : -1))].focus({ preventScroll: true });
  });

  // horizontal trackpad swipes move the strip, then snap
  strip.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    gsap.killTweensOf(proxy); seeking = false;
    gsap.set(proxy, { x: getX() - e.deltaX });
    wake();
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => goTo(Math.round(-getX() / pitch)), 140);
  }, { passive: false });

  function measure() {
    pitch = cards[0].offsetWidth + CFG.gap;
    gsap.set(proxy, { x: -Math.max(active, 0) * pitch });
    drag.update();
    render();
  }
  measure();
  addEventListener('resize', measure);
  return { goTo, next: () => goTo(current() + 1), prev: () => goTo(current() - 1) };
})();
```

## Variants
- **Autoplay idle state** (seen on [Made With GSAP](https://madewithgsap.com/)): step one card every 3 s while nobody touches the strip. `setInterval(() => { if (!document.hidden) DragStrip.next(); }, 3000)`, cleared on the first `pointerdown` and restarted after a few seconds of no input.
- **Vertical strip**: Made With GSAP's hero runs the same idea in a column. Use `type: 'y'`, read `gsap.getProperty(proxy, 'y')`, position with `translate3d(0, ty, 0)`, swap `pitch` to `offsetHeight + gap`, and set `touch-action: pan-x`.
- **Labels on press**: Made With GSAP fades in small mono labels (index, tag, total) while the strip is spread. Style them with `.ds-strip.is-pressed ~ .labels { opacity: 1 }`.
- **Bulged logo wall** (seen on [PSP Production](https://productionportugal.com/)): a 2D grid you drag in both directions with a barrel distortion. That one needs a WebGL plane (`uv * (1.0 + k * dot(uv, uv))`); the drag and inertia part stays the same with `type: 'x,y'`.

## Accessibility and performance
- Reduced motion: no throw (inertia off), no spread, scale or velocity effects. Dragging still moves the strip and it snaps instantly on release; clicks and keys jump straight to the card.
- No-JS / failure: the cards fall back to a native horizontal scroll-snap row of links.
- Keyboard: every card is a link, so Tab walks through them and centres each one; Left and Right arrows step. The caption is an `aria-live` region that announces the centred title.
- Mobile and touch: `touch-action: pan-y` lets vertical swipes scroll the page while horizontal swipes drag the strip. Cards shrink to 58vw so the centre card plus slivers of its neighbours fit at 390 px.
- Performance: only transforms change, written straight to `style.transform`. The ticker runs only while something moves and stops itself once the strip is still. `measure()` runs on load and resize.

## Common mistakes
- Forgetting `dragClickables: true`. Draggable ignores presses that start on links, so a strip made of `<a>` cards won't move.
- Letting a drag end in a click. Track whether the pointer moved and cancel the click, or every throw opens a page.
- Moving the cards with `left` or a scrolling container. Scroll snapping fights the inertia and the loop can't wrap; keep one proxy x and derive everything from it.
- An overshooting snap. With the default `overshootTolerance` the strip springs past the card and back, which looks loose; set it to 0.
- Fewer cards than the screen holds plus two. The loop seam (cards jumping from one end to the other) becomes visible.

## Pairs well with
- **28 cursor label**: a "Drag" label on the strip tells desktop visitors it can be thrown.
- **19 card to page**: open the centred card into its full page with Flip.
- **11 velocity marquee**: the same "speed changes the shape" language on a text band elsewhere on the page.
