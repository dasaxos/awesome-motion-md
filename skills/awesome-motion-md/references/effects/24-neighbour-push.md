# 24 · Neighbour-push hover

> The hovered card grows and straightens while its neighbours shrink, tilt away and slide aside just far enough to make room.

| | |
|---|---|
| Category | Cards and galleries |
| Trigger | hover |
| Intensity | medium |
| Difficulty | easy |
| Stack | CSS transitions + 40 lines of vanilla JS (no library) |
| Seen on | [Extrafazant](https://www.extrafazant.nl/) ([SOTD Nov 8, 2026](https://www.awwwards.com/sites/extrafazant)) |
| Demo | [`demos/24-neighbour-push.html`](../../demos/24-neighbour-push.html) |

## What happens
1. At rest the cards sit in a loose, slightly overlapping row, each with its own small tilt (±1.5 to 4°) and vertical offset, like prints dropped on a table.
2. The cursor enters a card: over 0.8 s with a sharp ease-out it scales to 1.075, rotates to 0° and lifts about 12 px. Its media slowly zooms in and a small arrow button pops in.
3. At the same moment its neighbours shrink (0.90 next door, about 0.86 two away), lean away from it (up to 5°) and drift toward the row's centre line.
4. Each neighbour is pushed sideways just enough to clear the card before it, plus a 12 px gap, so nothing overlaps and the layout grid never changes.
5. Moving to another card re-flows everything from wherever it is (transitions retarget mid-flight). Leaving the row returns every card to its rest pose.

## Use it when / skip it when
- Use it for a row of 3 to 6 equal cards: services, product categories, team members, pricing tiers, case-study teasers on a home page.
- Use it when the cards are chunky and colourful enough to read as physical objects.
- Skip it for long grids or carousels (far cards twitch for no reason). Use **25 momentum tilt** for single cards, or **29 list hover preview** for long lists.
- Skip it on touch-only layouts: there is no hover. Fall back to a scroll-snap row (shown below).

## Motion values
- Duration 0.8 s for every property; the arrow pops in 0.5 s, the media zoom runs 4 s so it is still moving while you read.
- Easing: Extrafazant's custom "move" curve, `cubic-bezier(0.3, 0.075, 0, 1)` (GSAP: `CustomEase.create('move', 'M0,0 C0.3,0.075 0,1 1,1')`). Fast start, very long soft landing.
- Hovered card: scale 1.075, rotate 0°, y -12 px, z-index on top, deeper shadow.
- Falloff by index distance d: `fall = 1 / (1 + (d - 1)^1.2 * 0.45)` gives 1, 0.69, 0.49, 0.38. Scale `0.9 - (1 - fall) * 0.12`.
- Tilt: neighbours lean away from the hovered card, `min(5°, |restTilt| + 1.5°) * (0.5 + 0.5 * fall)`. Extrafazant measured 3 to 4.7°.
- Push: computed from the real card footprints (width, height, scale and rotation), with a 12 px gap (Extrafazant ~10 px).
- Vertical drift: neighbours keep 35% of their rest offset, so the row tidies up around the focus card.

## Build it
A row of links. CSS owns the motion (individual `translate`, `rotate`, `scale` properties with one transition); JS only decides the target pose of every card.

### HTML
```html
<div class="push-row" aria-label="Services">
  <a class="push-card" href="/services/identity" style="--r0:-4deg; --y0:10px; --card:#ff5b1f; --card-ink:#111">
    <div class="push-card__media"><img src="identity.jpg" alt=""></div>
    <h3>Identity</h3><p>Marks that outlast the trend cycle.</p>
    <span class="push-card__go" aria-hidden="true">&rarr;</span>
  </a>
  <a class="push-card" href="/services/motion" style="--r0:2.5deg; --y0:-8px; --card:#3d5afe">
    <div class="push-card__media"><img src="motion.jpg" alt=""></div>
    <h3>Motion</h3><p>Logos, loops and launch films.</p>
    <span class="push-card__go" aria-hidden="true">&rarr;</span>
  </a>
  <!-- 3 to 6 cards; give each its own --r0 (tilt) and --y0 (offset) -->
</div>
```

### CSS
```css
.push-row {
  --push-ease: cubic-bezier(0.3, 0.075, 0, 1);
  --push-dur: 0.8s;
  display: flex; justify-content: center;
}
.push-card {
  --x: 0px; --y: var(--y0, 0px); --r: var(--r0, 0deg); --s: 1;
  position: relative; flex: 0 0 auto; width: 236px; margin: 0 -6px; /* slight overlap at rest */
  display: flex; flex-direction: column; padding: 10px; border-radius: 6px;
  background: var(--card, #ff5b1f); color: var(--card-ink, #fff); text-decoration: none;
  translate: var(--x) var(--y); rotate: var(--r); scale: var(--s);
  box-shadow: 0 10px 24px -14px rgb(0 0 0 / 0.45);
  transition: translate var(--push-dur) var(--push-ease), rotate var(--push-dur) var(--push-ease),
              scale var(--push-dur) var(--push-ease), box-shadow var(--push-dur) var(--push-ease);
}
.push-card.is-active { z-index: 2; box-shadow: 0 34px 60px -26px rgb(0 0 0 / 0.55); }
.push-card__media { aspect-ratio: 1 / 1.08; overflow: hidden; border-radius: 3px; }
.push-card__media img { width: 100%; height: 100%; object-fit: cover; transition: scale 0.8s var(--push-ease); }
.push-card.is-active .push-card__media img { scale: 1.12; transition: scale 4s cubic-bezier(0.2, 0.6, 0.3, 1); }
.push-card h3 { margin: 14px 2px 2px; font-size: 32px; letter-spacing: -0.045em; line-height: 0.95; }
.push-card__go {
  position: absolute; top: 18px; right: 18px; width: 38px; height: 38px; border-radius: 50%;
  display: grid; place-items: center; background: #fff; color: #111;
  opacity: 0; scale: 0.6; transition: opacity 0.3s, scale 0.5s var(--push-ease);
}
.push-card.is-active .push-card__go { opacity: 1; scale: 1; }
.push-card:focus-visible { outline: 3px solid currentColor; outline-offset: 4px; }

@media (prefers-reduced-motion: reduce) {
  .push-card, .push-card__media img { transition: none; }
  .push-card.is-active { outline: 3px solid #111; outline-offset: 4px; }
}
@media (max-width: 760px) {          /* touch: a plain scroll-snap row, no push */
  .push-row { justify-content: flex-start; overflow-x: auto; scroll-snap-type: x mandatory; padding: 24px 20px; }
  .push-card { width: 200px; margin: 0 6px; scroll-snap-align: center; }
}
```

### JS
```js
(() => {
  const row = document.querySelector('.push-row');
  if (!row) return;
  const cards = [...row.querySelectorAll('.push-card')];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const fineHover = matchMedia('(hover: hover) and (pointer: fine)');
  const CFG = { grow: 1.075, gap: 12, tilt: 5, lift: -12 };
  let rest = [];

  const enabled = () => !reduceMotion.matches && fineHover.matches && innerWidth > 760;

  // offsetLeft/Width ignore transforms, so this is always the rest layout
  function measure() {
    rest = cards.map((c) => {
      const cs = getComputedStyle(c);
      return { cx: c.offsetLeft + c.offsetWidth / 2, w: c.offsetWidth, h: c.offsetHeight,
               r: parseFloat(cs.getPropertyValue('--r0')) || 0, y: parseFloat(cs.getPropertyValue('--y0')) || 0 };
    });
  }
  // half of a card's horizontal footprint at scale s and rotation deg
  function half(k, s, deg) {
    const a = Math.abs(deg) * Math.PI / 180;
    return s * (rest[k].w / 2 * Math.cos(a) + rest[k].h / 2 * Math.sin(a));
  }

  function focus(i) {
    if (!enabled()) { cards.forEach((c, j) => c.classList.toggle('is-active', j === i)); return; }
    const n = cards.length, s = [], rot = [], x = new Array(n).fill(0);
    for (let j = 0; j < n; j++) {
      const d = Math.abs(j - i);
      const fall = d === 0 ? 1 : 1 / (1 + Math.pow(d - 1, 1.2) * 0.45);
      s[j] = d === 0 ? CFG.grow : 0.9 - (1 - fall) * 0.12;
      rot[j] = d === 0 ? 0 : Math.sign(j - i) * Math.min(CFG.tilt, Math.abs(rest[j].r) + 1.5) * (0.5 + 0.5 * fall);
    }
    // walk outwards; push each card just far enough to clear the one before it
    let edge = rest[i].cx + half(i, s[i], 0);
    for (let j = i + 1; j < n; j++) {
      x[j] = Math.max(0, edge + CFG.gap - (rest[j].cx - half(j, s[j], rot[j])));
      edge = rest[j].cx + x[j] + half(j, s[j], rot[j]);
    }
    edge = rest[i].cx - half(i, s[i], 0);
    for (let j = i - 1; j >= 0; j--) {
      x[j] = Math.min(0, edge - CFG.gap - (rest[j].cx + half(j, s[j], rot[j])));
      edge = rest[j].cx + x[j] - half(j, s[j], rot[j]);
    }
    cards.forEach((c, j) => {
      c.classList.toggle('is-active', j === i);
      c.style.setProperty('--x', x[j].toFixed(1) + 'px');
      c.style.setProperty('--y', (j === i ? CFG.lift : rest[j].y * 0.35).toFixed(1) + 'px');
      c.style.setProperty('--r', rot[j].toFixed(2) + 'deg');
      c.style.setProperty('--s', s[j].toFixed(3));
    });
  }

  function reset() {
    cards.forEach((c) => {
      c.classList.remove('is-active');
      ['--x', '--y', '--r', '--s'].forEach((p) => c.style.removeProperty(p));
    });
  }

  cards.forEach((c, i) => {
    c.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') focus(i); });
    c.addEventListener('focus', () => focus(i));
  });
  row.addEventListener('pointerleave', reset);
  row.addEventListener('focusout', (e) => { if (!row.contains(e.relatedTarget)) reset(); });

  measure();
  addEventListener('resize', () => { measure(); reset(); });
  document.fonts?.ready.then(measure);
})();
```

## Variants
- **Video on hover** (seen on [Extrafazant](https://www.extrafazant.nl/)): put a muted `<video loop playsinline preload="none">` in `.push-card__media`; call `video.play()` in `focus(i)` for the active card and `pause()` on the others and in `reset()`.
- **Random tilt instead of lean-away**: give every card a random angle once (`(Math.random() * 2 - 1) * 5`) and use `rot[j] = randomTilt[j] * fall`. Messier, more collage-like.
- **Scattered collage**: place cards absolutely with different `--y0` (±40 px) and let neighbours pull 50 to 70% of the way to the centre line (`rest[j].y * 0.4`); Extrafazant uses the same module for its intro photo pile.
- **GSAP version**: replace the CSS transitions with `gsap.to(card, { x, y, rotation, scale, duration: 0.8, ease: 'move', overwrite: true })` if the cards already animate with GSAP elsewhere.

## Accessibility and performance
- Reduced motion: transitions are off and the JS skips the layout; the active card just gets an outline. The rest tilts stay (they are static).
- No-JS / failure: the cards render in their rest pose from inline `--r0`/`--y0` and stay normal links.
- Keyboard: focusing a card runs the same layout, and focus leaving the row resets it. Keep a visible `:focus-visible` outline.
- Mobile and touch: below 760 px (or with `hover: none`) the row becomes a horizontal scroll-snap strip and the push never runs.
- Performance: only `translate`, `rotate`, `scale` and `box-shadow` change. JS runs once per hover, never per frame. `measure()` reads layout only on load, font load and resize.

## Common mistakes
- Hard-coding the push distance. Cards of different sizes then overlap or fly too far; compute it from the footprints like above.
- Animating `width`, `margin` or `flex-basis` so the row reflows. It janks and moves the hit areas under the cursor.
- Resetting on each card's `pointerleave`. Crossing the gap between cards snaps everything back and forth; reset on the row instead.
- A slow, symmetric ease (`ease-in-out`). The effect needs the fast start and long tail of the "move" curve to feel like pushing paper.
- Too many cards. Past 6, the far cards wobble for no visible reason.

## Pairs well with
- **28 cursor label**: a "View" label on the hovered card tells people the card is a link.
- **25 momentum tilt**: use it on single CTA cards elsewhere on the page, so the card language stays consistent.
- **06 line mask reveal**: reveal the section heading above the row before the cards settle in.
