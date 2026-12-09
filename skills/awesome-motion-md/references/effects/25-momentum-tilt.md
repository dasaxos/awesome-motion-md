# 25 · Momentum tilt cards

> Cards lean toward the cursor, and when the cursor brushes past fast they get knocked aside, swing and spring back like paper.

| | |
|---|---|
| Category | Cards and galleries |
| Trigger | hover |
| Intensity | medium |
| Difficulty | medium |
| Stack | Vanilla JS (one rAF spring loop) + a CSS transition |
| Seen on | [Hildén & Kaira](https://www.hildenkaira.fi/) ([SOTD Jul 5, 2026](https://www.awwwards.com/sites/hilden-kaira)) · [Made With GSAP](https://madewithgsap.com/) ([SOTD Jul 29, 2026](https://www.awwwards.com/sites/made-with-gsap-1)) |
| Demo | [`demos/25-momentum-tilt.html`](../../demos/25-momentum-tilt.html) |

## What happens
1. At rest the cards sit still. A slow hover only leans the card in 3D toward the cursor (up to about 9° at the edge) with a soft 0.4 s lag, and the image inside zooms to 1.06 with a small overshoot.
2. A fast pass knocks the card in the direction of travel: it slides up to about 28 px and turns a few degrees. Where you hit it matters. Brushing the top edge to the right turns it clockwise, the bottom edge counter-clockwise.
3. The card springs back to rest over about a second, with one or two small wobbles.
4. Speed is what counts. The push grows with speed squared, so a slow pass barely moves anything and a flick sends the whole row swinging one card after the other.

## Use it when / skip it when
- Use it for 2 to 4 call-to-action or offer cards (contact options, plans, a featured product trio) where you want people to play with the block without adding a blinking button.
- Skip it on dense product grids or long lists: a dozen cards wobbling at once is noise. Use the plain 3D tilt alone (the `push: 0` variant) or 24 neighbour-push.
- Skip it on cards with long text. Tilted paragraphs are hard to read.

## Motion values
- Lean: max 9° (Made With GSAP uses ±10° at the edges; above about 12° it looks like a toy), time constant 0.12 s so it settles in about 0.4 s, like their 0.4 s power3 follow.
- Image zoom on enter: scale 1.06, 0.5 s, back.out(2.5) feel = `cubic-bezier(0.34, 1.56, 0.64, 1)` (Made With GSAP: 1.04 with back.out(2.5)).
- Knock spring: stiffness 150, damping 9 (about 30 % overshoot, settled in about 1 s, matching the Hildén & Kaira cards that "spring back over about a second").
- Push: velocity added per move event = pointer delta x speed (px/ms) x 0.024 x 60. Torque = (nx · dy − ny · dx) x the same factor x 0.9.
- Caps: slide about 28 px, turn about 10° (velocity is capped, not position, so a hard hit still swings smoothly).
- Perspective: 900 px on the card, so the lean reads at card size.

## Build it
Each card has two layers: the outer link gets the 2D knock (translate + rotate), the inner body gets the 3D lean. Keeping them separate means the two motions never fight.

### HTML
```html
<div class="tilt-row">
  <a class="tilt-card tilt-card--accent" href="/call" data-momentum>
    <div class="tilt-card__body">
      <span class="tilt-card__meta">01 · 20 min</span>
      <div><h2>Book a call</h2><p>No deck needed. Bring the problem.</p></div>
    </div>
  </a>
  <a class="tilt-card" href="/contact" data-momentum>
    <div class="tilt-card__body">
      <span class="tilt-card__meta">02 · Any time</span>
      <div><h2>Write to us</h2><p>hello@example.com</p></div>
    </div>
  </a>
  <a class="tilt-card" href="/visit" data-momentum>
    <div class="tilt-card__body">
      <img class="tilt-card__media" src="studio.jpg" alt="" width="800" height="1000">
      <span class="tilt-card__meta">03 · Thu 4–7 pm</span>
      <div><h2>Visit the studio</h2><p>Kanalgatan 14</p></div>
    </div>
  </a>
</div>
```

### CSS
```css
:root { --card-ink: #f1eee8; --card-bg: #111; --card-accent: #ff5b1f; --focus: #3d5afe; }

.tilt-row { display: flex; gap: 18px; }
.tilt-card {
  position: relative; flex: 1 1 0; max-width: 280px; aspect-ratio: 5 / 7;
  color: var(--card-ink); text-decoration: none;
  perspective: 900px;                 /* depth for the inner lean */
  will-change: transform;
}
.tilt-card__body {
  position: absolute; inset: 0; overflow: hidden; border-radius: 14px;
  background: var(--card-bg); padding: 20px;
  display: flex; flex-direction: column; justify-content: space-between;
  will-change: transform;
}
.tilt-card__body > :not(img) { position: relative; }  /* text above the image */
.tilt-card--accent .tilt-card__body { background: var(--card-accent); color: #111; }
.tilt-card__media {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.tilt-card:is(:hover, :focus-visible) .tilt-card__media { transform: scale(1.06); }
.tilt-card:focus-visible { outline: none; }
.tilt-card:focus-visible .tilt-card__body { outline: 3px solid var(--focus); outline-offset: 4px; }
```

### JS
```js
function initMomentumTilt(selector = '[data-momentum]', opts = {}) {
  const o = Object.assign({
    tiltMax: 9,        // deg of 3D lean at the card edge
    tiltLag: 0.12,     // s, time constant of the lean (about 0.4 s to settle)
    stiffness: 150,    // spring: higher = snappier return
    damping: 9,        // spring: lower = more wobble
    push: 0.024,       // how hard a moving cursor shoves the card
    twist: 0.9,        // how much the shove turns into rotation
    maxShift: 28,      // px, largest slide a single brush can cause
    maxTurn: 10,       // deg, largest turn
  }, opts);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  const cards = [...document.querySelectorAll(selector)].map((el) => ({
    el, body: el.firstElementChild,
    x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0,     // knock spring state
    tx: 0, ty: 0, rx: 0, ry: 0, over: false,   // lean target and current
  }));
  const ptr = { x: 0, y: 0, t: 0, speed: 0, dx: 0, dy: 0 };
  const omega = Math.sqrt(o.stiffness);
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  let raf = 0, last = 0;

  addEventListener('pointermove', (e) => {
    const now = performance.now();
    const dt = Math.max(8, now - ptr.t);
    const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
    ptr.speed = ptr.t ? Math.min(6, Math.hypot(dx, dy) / dt) : 0; // px per ms
    ptr.dx = dx; ptr.dy = dy;
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = now;
  }, { passive: true });

  cards.forEach((c) => {
    c.el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') { c.over = true; wake(); } });
    c.el.addEventListener('pointerleave', () => { c.over = false; c.tx = c.ty = 0; wake(); });
    c.el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const b = c.el.getBoundingClientRect();
      const nx = ((e.clientX - b.left) / b.width) * 2 - 1;  // -1 .. 1 across the card
      const ny = ((e.clientY - b.top) / b.height) * 2 - 1;
      c.tx = -ny * o.tiltMax;                                // the edge under the cursor dips away
      c.ty = nx * o.tiltMax;
      // Shove: drag force grows with speed squared, so slow passes barely move the card.
      const k = ptr.speed * o.push * 60;
      c.vx += ptr.dx * k; c.vy += ptr.dy * k;
      c.vr += (nx * ptr.dy - ny * ptr.dx) * k * o.twist;      // torque = r x F
      limit(c);
      wake();
    });
    c.el.addEventListener('pointerdown', (e) => {            // touch: a tap gives a small wobble
      if (e.pointerType === 'touch') { c.vr += (Math.random() < 0.5 ? -1 : 1) * 90; limit(c); wake(); }
    });
  });

  // Cap velocities (not positions) so a hard shove still swings smoothly, never sticks at a limit.
  function limit(c) {
    c.vx = clamp(c.vx, o.maxShift * omega); c.vy = clamp(c.vy, o.maxShift * omega);
    c.vr = clamp(c.vr, o.maxTurn * omega);
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  function tick(now) {
    const dt = Math.min(1 / 30, Math.max(0, now - last) / 1000); last = now;  // rAF time can precede the wake time
    const ease = 1 - Math.exp(-dt / o.tiltLag);
    let moving = false;
    for (const c of cards) {
      // damped spring back to rest (semi-implicit Euler)
      c.vx += (-o.stiffness * c.x - o.damping * c.vx) * dt;
      c.vy += (-o.stiffness * c.y - o.damping * c.vy) * dt;
      c.vr += (-o.stiffness * c.r - o.damping * c.vr) * dt;
      c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt;
      c.rx += (c.tx - c.rx) * ease;
      c.ry += (c.ty - c.ry) * ease;
      c.el.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0) rotate(${c.r.toFixed(2)}deg)`;
      c.body.style.transform = `rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg)`;
      const energy = Math.abs(c.x) + Math.abs(c.y) + Math.abs(c.r) + Math.abs(c.vx) / 20 + Math.abs(c.vy) / 20 + Math.abs(c.vr) / 20
        + Math.abs(c.tx - c.rx) + Math.abs(c.ty - c.ry);
      if (c.over || energy > 0.02) moving = true;
    }
    raf = moving ? requestAnimationFrame(tick) : 0;   // sleeps when every card is at rest
  }
  return { cards, pointer: ptr };
}

initMomentumTilt();
```

## Variants
- **Lean only** (seen on [Made With GSAP](https://madewithgsap.com/)): `initMomentumTilt('[data-momentum]', { push: 0 })`. Calm enough for a showcase grid of 6 to 12 cards.
- **Knock only** (seen on [Hildén & Kaira](https://www.hildenkaira.fi/)): `{ tiltMax: 0 }`. Flat paper cards that only react to speed; good for chunky CTA tiles.
- **Inertia knock with GSAP** (seen on [Extrafazant](https://www.extrafazant.nl/), [SOTD Nov 8, 2026](https://www.awwwards.com/sites/extrafazant), team stickers): if GSAP and InertiaPlugin are already on the page, replace the spring with one tween per entry: `gsap.to(card, { inertia: { x: { velocity: dx * 30, end: 0 }, y: { velocity: dy * 30, end: 0 }, rotation: { velocity: torque * 20, end: 0 }, resistance: 200 } })`. It glides out and back in about 0.8 s with no wobble.
- **Wobblier paper**: `{ stiffness: 110, damping: 6 }` for a looser, sillier swing on a playful brand.

## Accessibility and performance
- Reduced motion: the function returns early, so there is no lean and no knock. Also drop the image zoom: `@media (prefers-reduced-motion: reduce) { .tilt-card__media { transition: none; transform: none !important; } }`. Cards stay ordinary links.
- No-JS / failure: nothing is hidden; the cards are plain links that just don't move.
- Mobile and touch: touch pointers are ignored for the lean and the knock (there is no hover), and a tap gives one small wobble as feedback. On narrow screens put the cards in a horizontal scroll-snap strip.
- Keyboard: cards are focusable links with a visible outline; the lean is a pointer bonus, not the only hover feedback.
- Performance: only `transform` is written, one rAF loop for all cards, and it stops itself when every card is at rest. `getBoundingClientRect` runs only while the pointer is over a card.

## Common mistakes
- Pushing by position instead of speed. Then a slow hover shoves the card and it feels broken; the push must scale with pointer speed (here speed squared).
- Putting the lean and the knock on the same element. The 3D rotate and the 2D rotate fight and the card skews. Use an outer and an inner layer.
- Clamping position instead of velocity. The card hits an invisible wall and sticks there for a frame.
- Big angles. Past about 12° the card looks like a toy and the text goes unreadable.
- Running it on every card on the page. Keep it to the few cards that are the point of the section.

## Pairs well with
- 28 cursor-label: a "Book" or "Write" label on the cursor tells people the card is a link while it wobbles.
- 24 neighbour-push: use neighbour-push on the portfolio grid and momentum tilt on the contact cards at the end, so each block has its own feel.
- 06 line-mask-reveal: the headline above the cards rises in line by line, then the cards take over as the playful part.
