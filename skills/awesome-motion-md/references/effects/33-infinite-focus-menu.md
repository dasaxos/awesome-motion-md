# 33 · Infinite focus menu

> A big list that loops forever under the wheel or a drag; whichever row sits on the focus line turns full ink, slides right to make room for an arrow, and swaps the preview beside it.

| | |
|---|---|
| Category | Navigation |
| Trigger | scroll (wheel), drag, keys, click |
| Intensity | medium |
| Difficulty | medium |
| Stack | vanilla JS (rAF lerp) + Web Animations API for the preview |
| Seen on | [Kiss Branding](https://kissbranding.co.uk/) ([SOTD Dec 3, 2026](https://www.awwwards.com/sites/kiss-branding)) · [Hildén & Kaira](https://www.hildenkaira.fi/) ([SOTD Jul 5, 2026](https://www.awwwards.com/sites/hilden-kaira)) · [premotio](https://premotio.com/) ([SOTD Dec 7, 2026](https://www.awwwards.com/sites/premotio)) |
| Demo | [`demos/33-infinite-focus-menu.html`](../../demos/33-infinite-focus-menu.html) |

## What happens
1. Seven project names in big type fill a one-screen column. The row on the vertical centre line is near-black with an accent arrow before it; rows above and below fade by distance (about 0.56, 0.34, 0.23...).
2. One wheel notch moves the list exactly one row. It glides there with a lerp (0.1 per frame, settled in about 1 s) and snaps to the row when the wheel stops.
3. As a new row reaches the line it slides right by the arrow's width and the previous one slides back; the preview image wipes in from the direction of travel (0.8 s, expo.out) and the meta line updates.
4. Past the last project the first comes round again with no seam. Dragging throws the list with a little inertia; arrow keys step one row; clicking a row brings it to the line, and clicking the focused row opens it.

## Use it when / skip it when
- Use it for short, curated lists: a 4 to 10 item fullscreen menu, a studio's project index, chapters, a team list.
- Use it when one item at a time deserves a big preview (image, video, stat).
- Skip it for long or searchable lists (shops, archives); a dial is slow to reach item 40. Use 20 (grid to list switch) or 29 (list hover preview).
- Skip it on pages that must scroll normally; it takes over the wheel for the whole area it covers.

## Motion values
- Row glide: `offset += (target - offset) * 0.1` per frame (Kiss Branding ~0.08, about 1.3 s to settle; premotio uses an expo.out tween of ~0.8 s).
- Wheel: one row per notch (`deltaY / 100`, clamped to ±1 per event), snap to the nearest row 140 ms after the last event.
- Drag: 1 px = 1/rowHeight rows; on release add `velocity (px/ms) * 6` rows, then round.
- Focus slide: `x = arrowWidth * max(0, 1 - |distance|)` (premotio slides the active row +111 px; Kiss slides +20 px).
- Opacity by distance: `0.12 + 0.88 * 0.5^|distance|` (premotio: about 0.55, 0.4, 0.25, 0.15 going away; Kiss: 1 vs 0.3).
- Hover nudge on other rows: +14 px, 0.5 s `cubic-bezier(0.16, 1, 0.3, 1)` (Kiss: +20 px, 500 ms ease-out).
- Preview: clip-path wipe plus scale 1.15 → 1, 0.8 s `cubic-bezier(0.16, 1, 0.3, 1)` (expo.out).

## Build it
Rows are absolutely placed around the centre line every frame. The list is cloned until it overfills the viewport, and each row's position wraps with a modulo, so it never ends.

### HTML
```html
<nav class="focus-menu" data-focus-menu aria-label="Projects">
  <div class="focus-menu__line"></div>
  <a class="focus-menu__row" href="/work/harbour-house" data-img="/img/harbour.jpg">Harbour House</a>
  <a class="focus-menu__row" href="/work/salt-pavilion" data-img="/img/salt.jpg">Salt Pavilion</a>
  <a class="focus-menu__row" href="/work/kiln-studio" data-img="/img/kiln.jpg">Kiln Studio</a>
  <a class="focus-menu__row" href="/work/orchard-row" data-img="/img/orchard.jpg">Orchard Row</a>
  <a class="focus-menu__row" href="/work/tidewater" data-img="/img/tidewater.jpg">Tidewater Baths</a>
  <span class="focus-menu__arrow" aria-hidden="true">&rarr;</span>
</nav>
<figure class="focus-preview" data-focus-preview><img src="/img/harbour.jpg" alt=""></figure>
```

### CSS
```css
:root { --fm-ink: #111; --fm-accent: #ff5b1f; --fm-line: rgba(17, 17, 17, .14); --fm-row: clamp(56px, 13vh, 104px); }
/* On phones, size rows by width so the longest name fits on one line */
@media (max-width: 720px) { :root { --fm-row: clamp(40px, 11vw, 72px); } }
.focus-menu { position: relative; height: 100vh; overflow: hidden; cursor: grab; touch-action: none;
  mask-image: linear-gradient(transparent, #000 22%, #000 78%, transparent); }
.focus-menu__row { position: absolute; left: 0; top: 50%; height: var(--fm-row); margin-top: calc(var(--fm-row) / -2);
  font: 600 calc(var(--fm-row) * .8)/1.2 system-ui, sans-serif; letter-spacing: -.05em;
  color: var(--fm-ink); text-decoration: none; white-space: nowrap; will-change: transform, opacity;
  -webkit-user-drag: none; user-select: none; }
.focus-menu__row > span { display: inline-block; transition: translate .5s cubic-bezier(0.16, 1, 0.3, 1); }
.focus-menu__row:hover:not(.is-active) > span { translate: 14px 0; }
.focus-menu__line { position: absolute; inset: 50% 0 auto; height: 1px; background: var(--fm-line); }
.focus-menu__arrow { position: absolute; left: 0; top: 50%; translate: 0 -50%; color: var(--fm-accent);
  font-size: calc(var(--fm-row) * .62); line-height: 1; pointer-events: none; }
.focus-preview { position: relative; aspect-ratio: 4 / 5; overflow: hidden; margin: 0; }
.focus-preview img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
/* Until JS takes over, the rows are a normal stacked list */
.focus-menu:not(.is-ready) { height: auto; mask-image: none; }
.focus-menu:not(.is-ready) .focus-menu__row { position: static; display: block; margin: 0; }
.focus-menu:not(.is-ready) .focus-menu__arrow { display: none; }
```

### JS
```js
function focusMenu(menu, onFocus) {
  const source = [...menu.querySelectorAll('.focus-menu__row')];
  source.forEach((a) => { a.innerHTML = `<span>${a.innerHTML}</span>`; }); // inner span takes the hover nudge
  const N = source.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LERP = reduce ? 1 : 0.1;
  let rows = [], rowH = 0, arrowW = 0, L = 0, offset = 0, target = 0, active = -1;

  function build() {
    rows.filter((r) => r.clone).forEach((r) => r.el.remove());
    menu.classList.add('is-ready');
    rowH = source[0].offsetHeight;
    arrowW = menu.querySelector('.focus-menu__arrow').offsetWidth + 24;
    const copies = Math.max(2, Math.ceil((menu.clientHeight / rowH + 2) / N) + 1);
    rows = source.map((el, i) => ({ el, i, clone: false }));
    for (let c = 1; c < copies; c++) source.forEach((el, i) => {
      const k = el.cloneNode(true);
      k.setAttribute('aria-hidden', 'true'); k.tabIndex = -1; // screen readers and Tab see one copy
      menu.insertBefore(k, menu.querySelector('.focus-menu__arrow'));
      rows.push({ el: k, i, clone: true });
    });
    rows.forEach((r, j) => { r.j = j; });
    L = rows.length;
  }

  const wrap = (v) => ((v % L) + L) % L;
  const slotOf = (j, at) => { let s = wrap(j - at); if (s > L / 2) s -= L; return s; }; // signed rows from the line

  function render() {
    offset += (target - offset) * LERP;
    if (Math.abs(target - offset) < 0.0005) offset = target;
    for (const r of rows) {
      const s = slotOf(r.j, offset), d = Math.abs(s);
      r.el.style.transform = `translate3d(${Math.max(0, 1 - d) * arrowW}px, ${s * rowH}px, 0)`;
      r.el.style.opacity = (0.12 + 0.88 * Math.pow(0.5, d)).toFixed(3);
    }
    const now = ((Math.round(offset) % N) + N) % N;
    if (now !== active) {
      const dir = Math.sign(target - offset) || 1, first = active < 0;
      active = now;
      rows.forEach((r) => r.el.classList.toggle('is-active', r.i === now));
      if (!first) onFocus?.(source[now], dir);
    }
    requestAnimationFrame(render);
  }

  let snapT;
  menu.addEventListener('wheel', (e) => {
    e.preventDefault();
    const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY; // Firefox can report lines
    target += Math.max(-1, Math.min(1, dy / 100));
    clearTimeout(snapT); snapT = setTimeout(() => { target = Math.round(target); }, 140);
  }, { passive: false });

  let drag = null, moved = false;
  menu.addEventListener('pointerdown', (e) => { drag = { y: e.clientY, t: target, last: e.clientY, time: performance.now(), v: 0 }; moved = false; });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const now = performance.now();
    drag.v = (e.clientY - drag.last) / Math.max(1, now - drag.time);
    drag.last = e.clientY; drag.time = now;
    if (Math.abs(e.clientY - drag.y) > 5) moved = true;
    target = drag.t - (e.clientY - drag.y) / rowH;
  });
  // Flick: velocity (px per ms) carries on as extra rows, capped so a fast mouse can't spin the list
  const endDrag = () => { if (drag) target = Math.round(target - Math.max(-6, Math.min(6, drag.v * 6))); drag = null; };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);
  menu.addEventListener('dragstart', (e) => e.preventDefault()); // rows are links: block the native link drag

  menu.addEventListener('click', (e) => {
    const row = e.target.closest('.focus-menu__row');
    if (!row) return;
    const s = Math.round(slotOf(rows.find((r) => r.el === row).j, target));
    if (moved || s !== 0) { e.preventDefault(); if (!moved) target += s; } // first click focuses, second opens
  });
  menu.addEventListener('focusin', (e) => {
    const r = rows.find((x) => x.el === e.target);
    if (r && !drag) target += Math.round(slotOf(r.j, target)); // keyboard focus only; clicks are handled above
  });
  menu.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    target = Math.round(target) + (e.key === 'ArrowDown' ? 1 : -1);
  });

  let resizeT;
  addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(build, 150); });
  document.fonts.ready.then(() => { build(); render(); });
}

// Preview: the new image wipes in from the direction of travel
const preview = document.querySelector('[data-focus-preview]');
focusMenu(document.querySelector('[data-focus-menu]'), (row, dir) => {
  const img = new Image();
  img.src = row.dataset.img; img.alt = '';
  preview.append(img);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    img.animate([{ clipPath: dir > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)', scale: 1.15 }, { clipPath: 'inset(0)', scale: 1 }],
      { duration: 800, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  }
  while (preview.children.length > 3) preview.firstElementChild.remove();
});
```

## Variants
- **Travelling arrow on a fixed list** (seen on [premotio](https://premotio.com/)): don't wrap or move the rows. Quantise scroll progress into an index and, on change, tween the arrow `y` to `index * rowHeight` (0.8 s, `expo.out`), slide the old row's letters back to 0 and the new row's letters +arrow width with a 0.03 s per-letter stagger (0.5 s, `power3.out`), and re-rank row opacity.
- **Full-bleed backdrop** (seen on [Kiss Branding](https://kissbranding.co.uk/)): instead of a side card, stack one full-screen image or video per row behind the list, dimmed to about 60%, and cross-fade opacity over 0.4 s on focus change. Play only the focused video.
- **Inline icon and tags** (seen on [Hildén & Kaira](https://www.hildenkaira.fi/)): put a small logo `<img>` inside each row at `scale(0)` and spring it to `scale(1)` on `.is-active` (`transition: scale .5s cubic-bezier(.34, 1.56, .64, 1)`), with tags that fade in on the left.

## Accessibility and performance
- Reduced motion: the lerp becomes 1, so each step jumps straight to the row and the preview swaps without a wipe. Wheel, keys and click all still work.
- No-JS / failure: the rows are normal links in a stacked list until `is-ready` is added.
- Keyboard and screen readers: clones are `aria-hidden` and `tabindex="-1"`, so Tab walks the real rows once, and focusing a row moves it to the line. Arrow keys step one row while the menu has focus. Give the preview `aria-live="polite"` only if its text matters.
- Mobile and touch: `touch-action: none` lets a vertical swipe drive the list. Shrink rows with `clamp()` so 5 to 7 fit, and put the preview above or as a small thumbnail.
- Performance: transforms and opacity only, one rAF loop. Stop writing styles once `offset === target` if the list sits on a long page.

## Common mistakes
- Moving the list by raw `deltaY`. Trackpads fire dozens of small events and a mouse wheel fires 100 px jumps, so the list either crawls or skips rows; clamp to one row per event and snap when the input stops.
- Too few clones. A gap opens at the top or bottom on tall screens; compute copies from the viewport height on every resize.
- Animating `top` or `margin` per row. Use one `translate3d` per row.
- Sizing rows by viewport height alone. On a tall phone the names run off the right edge; size them by width below 720px.
- Swapping the preview on every intermediate row while flicking fast. Keep a short stack (3 images) and remove the oldest, or wait until the list settles.
- Forgetting that the rows are links. A mouse drag that starts on an `<a>` turns into the browser's native link drag, which fires `pointercancel` and freezes the list; block `dragstart` and set `-webkit-user-drag: none`.

## Pairs well with
- 29 (list hover preview): the same index, mouse-driven, for pages that scroll normally.
- 04 (layered curtain lift): open the fullscreen menu with stacked colour layers, then hand the wheel to the focus list.
- 08 (scramble decode): decode the meta line (location, year) when a new row takes focus.
- 19 (card opens into the page): open the focused project from its preview card.
