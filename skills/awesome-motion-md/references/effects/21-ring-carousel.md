# 21 · 3D ring carousel

> You stand inside a ring of curved cards; drag, wheel or arrow keys spin it with inertia, and the faster it spins the more the cards bend and ripple.

| | |
|---|---|
| Category | Cards and galleries |
| Trigger | drag |
| Intensity | signature |
| Difficulty | hard |
| Stack | CSS 3D transforms + vanilla JS (no library, no WebGL) |
| Seen on | [Jesper Landberg](https://jesperlandberg.com/) ([SOTD Sep 29, 2026](https://www.awwwards.com/sites/jesper-landberg-4)) · [Creative Reference Library](https://crl-2026.webflow.io/) ([SOTD Nov 10, 2026](https://www.awwwards.com/sites/creative-reference-library)) · [Pacôme Pertant](https://pacomepertant.com/) ([SOTD Jun 9, 2026](https://www.awwwards.com/sites/pacome-pertant-portfolio)) · [Carter Ogunsola](https://carterogunsola.com/) ([SOTD Nov 19, 2026](https://www.awwwards.com/sites/carter-ogunsola)) |
| Demo | [`demos/21-ring-carousel.html`](../../demos/21-ring-carousel.html) |

## What happens
1. On load the ring spins in fast and glides to a stop on the first card in about 2 s, the cards dimmed and rippling while they move.
2. At rest you see the front card full-size, curved gently along the ring, with dimmer neighbours peeking in at both edges and a perspective floor grid below.
3. Drag: the ring follows the pointer. Release with speed and it keeps going (exponential decay, lerp 0.08 per frame) and lands exactly on a card.
4. While it moves, each card's curvature tightens (up to about 4x) and a slight vertical wave runs through it, so the cards behave like sheets of film. Both relax as the ring settles.
5. The project title under the ring rolls up out of a mask (0.6 s) whenever a new card reaches the front. Wheel and arrow keys step the ring; clicking a side card brings it to the front.

## Use it when / skip it when
- Use it for a portfolio home, a featured-projects hero, a product-colour picker, a lookbook: 8 to 14 strong images you want people to play with.
- Use it when the page is a full-screen stage (no page scroll competing with the wheel).
- Skip it for more than ~14 items, or when people need to scan everything: add a list view (**20 grid-list switch**).
- Skip it inside long scrolling pages; a carousel that eats the wheel is hostile there. Use **22 drag strip** or **14 pinned horizontal**.

## Motion values
- Ring: 12 cards, 30° apart; radius `R = clamp(480px, 82vw, 1150px)`; card width 84% of its arc; camera 22% of R behind the ring centre; perspective so the front card renders at its CSS size.
- Follow: `rot += (target - rot) * 0.08` per frame (frame-rate independent); CRL measured lerp 0.08 to 0.1, settle ~0.8 s after a drag.
- Drag: 0.075° per px. Throw: release velocity (px/ms) x 260 ms added to the target, then snapped to the nearest card.
- Wheel: 0.045° per delta px, snap after 140 ms without wheel events. Arrow keys: one card.
- Spin-in: 0.9 turn with lerp 0.04, settles in ~2 s (CRL: ~2 s deceleration).
- Bend: speed (°/s) / 300, clamped 0..1. Card bend radius `R / (1 + bend * 3.2)`. Vertical wave amplitude 6% of card height at full speed (Jesper Landberg: "bend and a slight vertical wave deepen with speed").
- Dim: side cards get `|angle| / 70` black overlay (max 0.75), plus 0.35 x bend while spinning.
- Title roll: 0.55 s out / 0.65 s in, `cubic-bezier(0.16, 1, 0.3, 1)` (expo.out).

## Build it
Each card is cut into 14 vertical strips that share one background image. Placing the strips on a circle around the card's centre lets CSS 3D draw a truly curved card, and shrinking that circle with speed gives the bend.

### HTML
```html
<main class="ring-stage" aria-roledescription="carousel" aria-label="Projects">
  <div class="ring-3d">
    <div class="ring-floor"></div>
    <a class="ring-card" href="/work/halden" data-title="Halden Coffee"><img src="halden.jpg" alt="Halden Coffee"></a>
    <a class="ring-card" href="/work/vale" data-title="Atelier Vale"><img src="vale.jpg" alt="Atelier Vale"></a>
    <!-- 8 to 14 cards -->
  </div>
</main>
<p class="ring-caption" aria-live="polite"></p>
```

### CSS
```css
:root { --ring-bg: #0e0e10; --ring-shade: #0b0b0d; --ring-line: rgb(241 238 232 / 0.07); --ring-focus: #ff5b1f; }
body { background: var(--ring-bg); }
.ring-stage { position: fixed; inset: 0; overflow: hidden; touch-action: pan-y; cursor: grab; user-select: none; }
.ring-stage.is-dragging { cursor: grabbing; }
.ring-3d { position: absolute; left: 50%; top: 44%; transform-style: preserve-3d; }
.ring-card { position: absolute; left: 0; top: 0; transform-style: preserve-3d; outline: none; -webkit-user-drag: none; }
.ring-strip { position: absolute; backface-visibility: hidden; background-repeat: no-repeat; }
.ring-strip::after { content: ""; position: absolute; inset: 0; background: var(--ring-shade); opacity: var(--dim, 0); }
.ring-card:focus-visible .ring-strip { box-shadow: inset 0 3px 0 var(--ring-focus), inset 0 -3px 0 var(--ring-focus); }
.ring-floor { position: absolute; width: 3200px; height: 3200px; margin: -1600px 0 0 -1600px; pointer-events: none;
  background: linear-gradient(var(--ring-line) 1px, transparent 1px) 0 0 / 80px 80px,
              linear-gradient(90deg, var(--ring-line) 1px, transparent 1px) 0 0 / 80px 80px;
  mask-image: radial-gradient(closest-side, #000 30%, transparent); }
/* before JS runs (or without it): a plain scrolling row of images */
.ring-3d:not(.is-ready) { position: static; display: flex; gap: 16px; overflow-x: auto; padding: 22vh 40px; }
.ring-3d:not(.is-ready) .ring-card { position: static; flex: 0 0 340px; }
.ring-3d:not(.is-ready) .ring-card img { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; border-radius: 12px; }
.ring-3d:not(.is-ready) .ring-floor { display: none; }
.ring-3d.is-ready .ring-card img { position: absolute; width: 1px; height: 1px; opacity: 0; }
```

### JS
```js
const Ring = (() => {
  const stage = document.querySelector('.ring-stage'), ring = stage.querySelector('.ring-3d');
  const floor = ring.querySelector('.ring-floor'), cards = [...ring.querySelectorAll('.ring-card')];
  const N = cards.length, STEP = 360 / N, STRIPS = 14;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CFG = { lerp: 0.08, introLerp: 0.04, drag: 0.075, throwMs: 260, wheel: 0.045, maxBend: 3.2, bendSpeed: 300, wave: 0.06 };
  let R, W, H, rot = 0, target = 0, speed = 0, active = -1, intro = false, dirty = true, last = performance.now();
  const onChange = [];
  const wrap180 = (a) => ((a % 360) + 540) % 360 - 180;

  cards.forEach((card, i) => {                       // cut every card into strips of its own image
    card.dataset.angle = i * STEP;
    const img = card.querySelector('img');
    for (let k = 0; k < STRIPS; k++) {
      const s = document.createElement('div');
      s.className = 'ring-strip'; s.setAttribute('aria-hidden', 'true');
      s.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      card.appendChild(s);
    }
    img.decode?.().catch(() => {}).finally(() => layoutCard(card));
    card.addEventListener('focus', () => goTo(i));
  });

  function layoutCard(card) {
    const img = card.querySelector('img'), ratio = img.naturalWidth / img.naturalHeight || 1.5;
    const bw = Math.max(W, H * ratio), bh = bw / ratio, sw = W / STRIPS;   // background "cover" by hand
    [...card.querySelectorAll('.ring-strip')].forEach((s, k) => Object.assign(s.style, {
      width: sw + 2 + 'px', height: H + 'px', left: -sw / 2 + 'px', top: -H / 2 + 'px',   // 2px overlap hides seams
      backgroundSize: `${bw}px ${bh}px`, backgroundPosition: `${-(bw - W) / 2 - k * sw}px ${-(bh - H) / 2}px`,
      borderRadius: k === 0 ? '12px 0 0 12px' : k === STRIPS - 1 ? '0 12px 12px 0' : '0' }));
    dirty = true;
  }

  function measure() {
    R = Math.max(480, Math.min(1150, innerWidth * 0.82));
    W = R * (STEP * Math.PI / 180) * 0.84;
    H = innerWidth < 760 ? W * 1.3 : W * 0.66;      // taller cards on phones
    const D = R * 1.22;                              // camera 22% of R behind the ring centre
    stage.style.perspective = D + 'px';
    ring.style.transform = `translateZ(${R}px)`;     // = perspective - D + R
    floor.style.transform = `translate3d(0, ${H / 2 + 70}px, ${-R * 0.2}px) rotateX(90deg)`;
    cards.forEach(layoutCard);
  }

  function render(now) {
    const dt = Math.min(64, now - last) / 1000; last = now;
    const k = reduceMotion ? 1 : 1 - Math.pow(1 - (intro ? CFG.introLerp : CFG.lerp), dt * 60);
    const prev = rot;
    rot += (target - rot) * k;
    if (Math.abs(target - rot) < 0.002) rot = target;
    if (intro && Math.abs(target - rot) < 2) intro = false;
    speed += ((dt ? Math.abs(rot - prev) / dt : 0) - speed) * 0.2;          // deg per second, smoothed
    if (rot === target && speed < 0.05 && !dirty) return requestAnimationFrame(render);
    dirty = rot !== target;
    const bend = reduceMotion ? 0 : Math.min(1, speed / CFG.bendSpeed);

    const Rb = R / (1 + bend * CFG.maxBend), sw = W / STRIPS, amp = bend * CFG.wave * H;
    cards.forEach((card) => {
      const a = wrap180(+card.dataset.angle + rot);                         // 0 = front, + = right
      card.style.visibility = Math.abs(a) < 95 ? 'visible' : 'hidden';
      if (Math.abs(a) >= 95) return;
      card.style.transform = `rotateY(${-a}deg) translateZ(${-R}px)`;
      card.style.setProperty('--dim', Math.min(0.75, Math.abs(a) / 70 + bend * 0.35).toFixed(3));
      for (let s = 0; s < STRIPS; s++) {
        const phi = ((s + 0.5 - STRIPS / 2) * sw) / Rb;                    // strip angle on the bend circle
        const arg = (a * Math.PI) / 60 + phi * 2.2;
        const y = amp * Math.sin(arg), slope = (amp * Math.cos(arg) * 2.2) / Rb;   // skew keeps strips joined
        card.children[s + 1].style.transform =                              // child 0 is the <img>
          `translate3d(${Rb * Math.sin(phi)}px,${y}px,${Rb * (1 - Math.cos(phi))}px) rotateY(${-phi}rad) skewY(${Math.atan(slope)}rad)`;
      }
    });
    const idx = ((Math.round(-rot / STEP) % N) + N) % N;
    if (idx !== active) { active = idx; onChange.forEach((fn) => fn(idx, cards[idx])); }
    requestAnimationFrame(render);
  }

  const snap = () => { target = Math.round(target / STEP) * STEP; };
  function goTo(i) { target += wrap180(-i * STEP - target); }

  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, start: target, vx: 0, lx: e.clientX, lt: e.timeStamp, moved: 0 };
    intro = false;
  });
  addEventListener('pointermove', (e) => {
    if (!drag || drag.done) return;
    const dx = e.clientX - drag.x, dt = Math.max(1, e.timeStamp - drag.lt);
    drag.vx = drag.vx * 0.6 + ((e.clientX - drag.lx) / dt) * 0.4;
    drag.lx = e.clientX; drag.lt = e.timeStamp; drag.moved = Math.max(drag.moved, Math.abs(dx));
    if (drag.moved > 4) stage.classList.add('is-dragging');
    target = drag.start + dx * CFG.drag;
  });
  const release = () => {
    if (!drag || drag.done) return;
    target += drag.vx * CFG.throwMs * CFG.drag; snap();
    stage.classList.remove('is-dragging');
    drag.done = true; setTimeout(() => { drag = null; }, 0);
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  stage.addEventListener('dragstart', (e) => e.preventDefault());   // links would start a native drag
  stage.addEventListener('click', (e) => {
    const card = e.target.closest('.ring-card');
    if (!card) return;
    const i = cards.indexOf(card), dragged = drag && drag.moved > 6;
    if (dragged || i !== active) e.preventDefault();               // only a plain click on the front card navigates
    if (!dragged && i !== active) goTo(i);
  });
  let wheelTimer;
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    target -= (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * CFG.wheel; intro = false;
    clearTimeout(wheelTimer); wheelTimer = setTimeout(snap, 140);
  }, { passive: false });
  addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') target = Math.round(target / STEP) * STEP - STEP;
    if (e.key === 'ArrowLeft') target = Math.round(target / STEP) * STEP + STEP;
  });

  measure();
  addEventListener('resize', measure);
  ring.classList.add('is-ready');
  requestAnimationFrame(render);
  if (!reduceMotion) { rot = target + 360 * 0.9; intro = true; }   // spin-in on load
  return { onChange, goTo };
})();

const caption = document.querySelector('.ring-caption');
Ring.onChange.push((i, card) => { caption.textContent = card.dataset.title; });
```

## Variants
- **Ring centred below the screen** (seen on [Creative Reference Library](https://crl-2026.webflow.io/)): a flat 2D version. Give every card `transform-origin: 50% 1.5 * 100vh` (far below) and `rotate: calc(var(--i) * 25deg + var(--rot))`; drive `--rot` with the same lerp. Three cards visible, neighbours tilted ±25°.
- **Helix** (seen on [Pacôme Pertant](https://pacomepertant.com/)): add a vertical climb per card, `translateY(${a * 2.2}px)` in the card transform, and show ±150° instead of ±95° so the spiral runs off top and bottom.
- **Idle drift** (also Pacôme Pertant): when nothing has happened for 3 s, add `target -= 0.02` per frame and skip `snap()`.
- **WebGL version** (Jesper Landberg): one `PlaneGeometry(1, 1, 32, 1)` per card and a vertex shader that bends `x` onto a circle of radius `uBend`; same lerp, same speed-to-bend mapping. Worth it only if you also want shader effects (RGB shift, video textures).

## Accessibility and performance
- Reduced motion: no spin-in, no lerp (the ring jumps straight to the chosen card), no bend or wave. Drag, wheel, keys and clicks still work.
- No-JS / failure: the cards are a horizontal scrolling row of image links, readable and clickable.
- Keyboard and screen readers: cards are real links; Tab focuses the next card and rotates it to the front; arrow keys step; the caption is `aria-live`. Strips are `aria-hidden`.
- Mobile and touch: pointer events cover touch; `touch-action: pan-y` keeps vertical page gestures. Cards turn portrait (height 1.3x width) below 760 px.
- Performance: 12 cards x 14 strips = 168 transformed divs. Only cards within ±95° are updated, and nothing is written once the ring has settled. Strips are transform-only; the dim overlay is an opacity on a pseudo-element, never a `filter` (a filter flattens `preserve-3d`).

## Common mistakes
- Letting links start a native drag. The browser swallows `pointermove` and the ring won't turn; block `dragstart` and set `-webkit-user-drag: none`.
- Offsetting strips vertically without matching skew. At speed the cards break into a staircase; the `skewY` from the wave's slope keeps them one surface.
- Rendering cards behind the camera. CSS 3D draws them mirrored and huge; hide anything beyond ±95°.
- Strips without overlap. Hairline seams appear between them; make each strip 2 px wider than its slot.
- Using `filter: brightness()` to dim side cards. It flattens the 3D context and costs a repaint per frame.

## Pairs well with
- **20 grid-list switch**: offer a plain list for people who want to scan everything (Jesper's FULL toggle, CRL's list view).
- **28 cursor label**: a "Drag" label on the stage teaches the gesture.
- **19 card to page**: open the front card into its case study.
- **01 counter preloader**: the spin-in is a natural hand-off from a loader.
