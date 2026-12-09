# 39 · Physics letters

> The letters of a word rain into a pit, bounce and pile up with real collisions, and you can grab a letter and throw it.

| | |
|---|---|
| Category | WebGL, 3D and physics |
| Trigger | scroll (into view), then drag |
| Intensity | signature |
| Difficulty | medium |
| Stack | matter-js 0.20 + a 2D canvas (links stay DOM) |
| Seen on | [Made With GSAP](https://madewithgsap.com/) ([SOTD Jul 29, 2026](https://www.awwwards.com/sites/made-with-gsap-1)) · [Creative Reference Library](https://crl-2026.webflow.io/) ([SOTD Nov 10, 2026](https://www.awwwards.com/sites/creative-reference-library)) · [Grids](https://grids03.obys.agency/) ([SOTD Nov 2, 2026](https://www.awwwards.com/sites/grids-1)) · [SweetTape](https://sweet-tape.com/) ([SOTD Nov 17, 2026](https://www.awwwards.com/sites/sweet-tape)) |
| Demo | [`demos/39-physics-letters.html`](../../demos/39-physics-letters.html) |

## What happens
1. The footer scrolls into view. The letters of the brand name drop in from above, left to right, 70 ms apart, each with a small random tilt and spin.
2. They land, bounce once or twice and tumble into a pile along the floor (about 2 s to settle).
3. The footer links fall last as pill-shaped bodies, so they land on top of the pile and stay clickable.
4. Brushing the cursor through the pile flicks letters along. Pressing on a letter grabs it on a spring: it dangles from the grab point, and releasing throws it with the pointer's speed.
5. "Drop again" opens the floor: the pile falls out of view and a fresh set rains in.

## Use it when / skip it when
- Use it for footers, contact pages, 404s and "about" endings: a toy at the end of a page rewards people who scroll all the way down.
- Use it when the brand name or a short word is the hero, set big and bold.
- Skip it for body copy or anything people need to read in order; the text gets scrambled by design.
- Skip it on footers dense with links (legal, sitemaps). Keep those in a normal list and use 18 (footer reveal) instead.

## Motion values
- Gravity: `{ y: 1, scale: 0.0012 }` (about 1,200 px/s²), so a 700 px fall takes about 1 s.
- Bodies: `restitution 0.32`, `friction 0.35`, `frictionAir 0.012`, `density 0.002`; the ball gets `restitution 0.6`. Chamfer letter boxes by 12% of their short side.
- Spawn: 70 ms stagger, left to right, from just above the top edge; start angle ±0.25 rad, angular velocity ±0.03.
- Grab: `Constraint` with `stiffness 0.2`, `damping 0.08`, `angularStiffness 0`, `length 0` (letters swing from the grab point).
- Brush flick: add 25% of the pointer delta to the body's velocity, plus a 1.5 px/step lift, capped at 7 px/step, at most once per body every 160 ms.
- Steps: fixed 60 Hz (`1000 / 60` ms) with an accumulator, never a variable delta.
- Settle time about 2 s (CRL); keep under about 40 bodies on phones (CRL keeps theirs under 80).

## Build it
Letters are drawn on a canvas so each body can hug the glyph's ink box (measured with `measureText`). Links stay real `<a>` elements positioned from their bodies, so they keep focus, hover and click.

### HTML
```html
<footer class="pit" data-pit>
  <h2 class="pit__word" data-word>North Office</h2>
  <nav class="pit__links" aria-label="Contact">
    <a class="pill pill--hot" href="mailto:hello@example.com">hello@example.com</a>
    <a class="pill" href="/instagram">Instagram</a>
  </nav>
  <button class="pit__again" type="button" data-drop>Drop again</button>
</footer>
<script src="https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js"></script>
```

### CSS
```css
:root { --pit-bg: #0e0e10; --glyph: #f1eee8; --hot: #ff5b1f; }
.pit { position: relative; height: 100vh; overflow: hidden; background: var(--pit-bg); color: var(--glyph);
  touch-action: none; user-select: none; -webkit-user-select: none; }
.pit canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
/* Static layout: what people see without JS or with reduced motion */
.pit__word { position: absolute; left: 0; right: 0; bottom: 18vh; margin: 0; text-align: center;
  font: 800 min(17vw, 30vh)/.8 "Inter Tight", system-ui, sans-serif; letter-spacing: -.04em; }
.pit__links { position: absolute; left: 0; right: 0; bottom: 6vh; display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.pill { padding: .85em 1.4em; border-radius: 99px; border: 1.5px solid currentColor; color: inherit;
  font: 600 16px/1 system-ui, sans-serif; text-decoration: none; white-space: nowrap; cursor: grab; }
.pill--hot { background: var(--hot); border-color: var(--hot); color: #111; }
.pit__again { position: absolute; right: 24px; top: 24px; z-index: 3; }
/* Live: the word is drawn on the canvas (kept for screen readers), the pills follow their bodies */
.pit.is-live .pit__word { width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.pit.is-live .pit__links { inset: 0; display: block; pointer-events: none; }
.pit.is-live .pill { position: absolute; left: 0; top: 0; pointer-events: auto; will-change: transform; }
```

### JS
```js
const { Engine, Bodies, Body, Composite, Constraint, Query } = Matter;
const pit = document.querySelector('[data-pit]');
const word = pit.querySelector('[data-word]').textContent.toUpperCase();
const pills = [...pit.querySelectorAll('.pill')];
const css = getComputedStyle(pit);
const GLYPH = css.getPropertyValue('--glyph').trim(), HOT = css.getPropertyValue('--hot').trim();
const FONT = (s) => `800 ${s}px "Inter Tight", system-ui, sans-serif`;
const physics = { restitution: 0.32, friction: 0.35, frictionAir: 0.012, density: 0.002 };

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) initPit();

function initPit() {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  pit.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.0012 } });
  let W, H, size, walls = [], items = [], grab = null, timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  function setup() {
    W = pit.clientWidth; H = pit.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    size = Math.round(Math.min(W * 0.17, H * 0.3));
    Composite.remove(engine.world, walls);
    const t = 400, o = { isStatic: true }; // thick walls so fast throws can't tunnel through
    walls = [Bodies.rectangle(W / 2, H + t / 2, W + t * 2, t, o), Bodies.rectangle(-t / 2, 0, t, H * 4, o), Bodies.rectangle(W + t / 2, 0, t, H * 4, o)];
    Composite.add(engine.world, walls);
  }

  // The ink box and its centre relative to the text origin, so bodies hug the glyph
  function glyph(ch) {
    ctx.font = FONT(size);
    const m = ctx.measureText(ch);
    return { w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent,
      cx: (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, cy: (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2 };
  }

  function drop() {
    timers.splice(0).forEach(clearTimeout);
    items.forEach((it) => Composite.remove(engine.world, it.body));
    items = [];
    const letters = [...word].map((ch) => (ch === ' ' ? null : { ch, ...glyph(ch) }));
    const total = letters.reduce((s, g) => s + (g ? g.w + size * 0.05 : size * 0.28), 0);
    let x = Math.max(0, (W - total) / 2), row = 0, n = 0;
    letters.forEach((g) => {
      if (!g) { x += size * 0.28; return; }
      if (x + g.w > W) { x = 0; row++; } // too wide: wrap onto a second row that spawns higher
      const px = x + g.w / 2, py = -size * (0.7 + row * 1.1);
      x += g.w + size * 0.05;
      const body = g.ch === 'O'
        ? Bodies.circle(px, py, Math.max(g.w, g.h) / 2, physics)
        : Bodies.rectangle(px, py, g.w + 4, g.h + 4, { ...physics, chamfer: { radius: Math.min(g.w, g.h) * 0.12 } });
      later(n++ * 70, () => {
        Body.setAngle(body, (Math.random() - 0.5) * 0.5);
        Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.06);
        Composite.add(engine.world, body);
        items.push({ body, g, color: g.ch === 'O' ? HOT : GLYPH });
      });
    });
    pills.forEach((el, i) => { // links land last, on top of the pile
      const w = el.offsetWidth, h = el.offsetHeight;
      const body = Bodies.rectangle(W * (0.3 + i * 0.2), -h, w, h, { ...physics, chamfer: { radius: h / 2 } });
      later(n * 70 + 250 + i * 160, () => { Composite.add(engine.world, body); items.push({ body, el, w, h }); });
    });
  }

  function refill() { // open the floor, let the pile fall out, then drop a new set
    if (!items.length) return drop();
    Composite.remove(engine.world, walls[0]);
    later(650, () => { Composite.add(engine.world, walls[0]); drop(); });
  }

  // Grab, throw and brush
  const local = (e) => { const r = pit.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  let downAt = null, dragged = false, prev = null;
  pit.addEventListener('pointerdown', (e) => {
    const p = local(e), hit = Query.point(items.map((it) => it.body), p)[0];
    downAt = p; dragged = false;
    if (!hit) return;
    grab = Constraint.create({ pointA: p, bodyB: hit, pointB: { x: p.x - hit.position.x, y: p.y - hit.position.y },
      stiffness: 0.2, damping: 0.08, angularStiffness: 0, length: 0 });
    Composite.add(engine.world, grab);
    try { pit.setPointerCapture(e.pointerId); } catch (_) {}
  });
  addEventListener('pointermove', (e) => {
    const p = local(e);
    if (downAt && Math.hypot(p.x - downAt.x, p.y - downAt.y) > 6) dragged = true;
    if (grab) grab.pointA = p;
    else if (prev) {
      const now = performance.now(), dx = p.x - prev.x, dy = p.y - prev.y;
      for (const b of Query.point(items.map((it) => it.body), p)) {
        if (now - (b.kicked || 0) < 160) continue; // one flick per brush, not one per pointermove
        b.kicked = now;
        const vx = b.velocity.x + dx * 0.25, vy = b.velocity.y + dy * 0.25 - 1.5, k = Math.min(1, 7 / Math.hypot(vx, vy));
        Body.setVelocity(b, { x: vx * k, y: vy * k });
      }
    }
    prev = p;
  });
  addEventListener('pointerup', () => { if (grab) Composite.remove(engine.world, grab); grab = null; downAt = null; });
  pit.addEventListener('pointerleave', () => { prev = null; });
  pit.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); dragged = false; } }, true); // a throw is not a click
  pit.querySelector('[data-drop]').addEventListener('click', refill);

  // Fixed 60 Hz physics, drawn every frame, paused off-screen
  let running = false, last = 0, acc = 0;
  function frame(now) {
    if (!running) return;
    acc += Math.min(now - last, 100); last = now;
    while (acc >= 1000 / 60) { Engine.update(engine, 1000 / 60); acc -= 1000 / 60; }
    ctx.clearRect(0, 0, W, H);
    ctx.font = FONT(size);
    for (const it of items) {
      const { x, y } = it.body.position, a = it.body.angle;
      if (it.el) { it.el.style.transform = `translate(${x - it.w / 2}px, ${y - it.h / 2}px) rotate(${a}rad)`; continue; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.fillStyle = it.color; ctx.fillText(it.g.ch, -it.g.cx, -it.g.cy);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }

  document.fonts.load(FONT(100)).then(() => {
    setup();
    pit.classList.add('is-live');
    pills.forEach((el) => { el.style.transform = 'translate(-999px, 0)'; });
    let started = false;
    new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      if (!running) return;
      if (!started) { started = true; drop(); }
      last = performance.now(); requestAnimationFrame(frame);
    }, { threshold: 0.3 }).observe(pit);
    let lastW = W;
    addEventListener('resize', () => {
      clearTimeout(setup.t);
      setup.t = setTimeout(() => { setup(); if (Math.abs(W - lastW) > 40) { lastW = W; drop(); } }, 200);
    });
  });
}
```

## Variants
- **Zero-gravity burst** (seen on [Made With GSAP](https://madewithgsap.com/)): split a paragraph into chars, give each a body with `frictionAir: 0.08` in an engine with `gravity.y = 0`, and set velocities pointing away from the paragraph centre (plus a slight upward bias) when the next section arrives. After 0.4 s pop chars out in random order (`scale: 0.8`, `back.in(2)`, 0.2 s, 6 ms apart). Scrolling back resets them.
- **Knock-out** (seen on [Grids](https://grids03.obys.agency/)): keep the headline as DOM chars and switch to physics only for the chars a moving block touches: on contact give the char an upward velocity of 6 to 10 px/step and an angular velocity of 0.1 to 0.3, and let gravity take it.
- **Product discs** (seen on [SweetTape](https://sweet-tape.com/)): replace letters with `Bodies.circle` product images (DOM `<img>` positioned like the pills) and drop them as the footer enters.
- **Brand glyph pile** (seen on [Creative Reference Library](https://crl-2026.webflow.io/)): repeat two or three logo letters 30 to 60 times; for exact outlines build bodies with `Bodies.fromVertices` (needs poly-decomp for concave glyphs).

## Accessibility and performance
- Reduced motion: no engine at all. The footer keeps its static layout: the word set big at the bottom, the links in a row.
- No-JS / failure: the same static layout. `is-live` is only added after fonts load and the canvas exists.
- Screen readers: the canvas is `aria-hidden`; the real heading stays in the DOM (visually hidden while live) and the links stay real links in tab order.
- Mobile and touch: `touch-action: none` on the pit blocks page scrolling over it, so keep it to one screen and leave room above it to scroll past. Letter size follows the viewport (`min(17vw, 30vh)`).
- Performance: one canvas, about 15 bodies, a fixed timestep, and the loop stops while the pit is off-screen. Cap DPR at 2.

## Common mistakes
- Using the font's line box for the body. Bodies are then taller than the letters, which float above the floor and above each other; measure the ink box with `actualBoundingBox*`.
- Stepping the engine with the frame delta. Physics speeds up on 120 Hz screens and explodes after a tab switch; use a fixed step with an accumulator.
- Matter's `MouseConstraint` on the whole footer. It swallows wheel and touch scrolling; a small pointer-events grab like the one above does the same job without that.
- Thin walls. A hard throw tunnels straight through a 20 px wall; make them a few hundred pixels thick.
- Resetting by deleting every body at once. The pile vanishes in one frame; open the floor and let it fall out first.

## Pairs well with
- 18 (footer reveal): reveal the pit from under the page, then drop the letters.
- 07 (blur-in words): a calm heading above the pit, so the chaos is the only loud thing on screen.
- 28 (cursor with a label): a "Grab" label over the pit tells people they can throw things.
