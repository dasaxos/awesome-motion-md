# 29 · List hover preview

> Hovering a row of a big type index brings up a floating image under the cursor that trails it, leans into the movement and wipes to the next project as you slide down the list.

| | |
|---|---|
| Category | Cursor and hover |
| Trigger | hover |
| Intensity | signature |
| Difficulty | medium |
| Stack | GSAP (`quickTo`, clip-path tweens) |
| Seen on | [Signal-A Studio](https://signal-a.studio/) ([SOTD Oct 18, 2026](https://www.awwwards.com/sites/signal-a-studio)) · [Kiss Branding](https://kissbranding.co.uk/) ([SOTD Dec 3, 2026](https://www.awwwards.com/sites/kiss-branding)) · [Partizan](https://partizan.com/) ([SOTD Jul 26, 2026](https://www.awwwards.com/sites/partizan)) · [Hildén & Kaira](https://www.hildenkaira.fi/) ([SOTD Jul 5, 2026](https://www.awwwards.com/sites/hilden-kaira)) |
| Demo | [`demos/29-list-hover-preview.html`](../../demos/29-list-hover-preview.html) |

## What happens
1. Entering the list pops a 280 x 350 image card in under the pointer (scale 0.6 → 1, 0.55 s expo.out). The hovered row slides 22 px right, its number turns accent, and every other row dims to 28 %.
2. The card follows the pointer with a 0.55 s lag and leans up to 10° into horizontal speed, settling upright when the pointer stops.
3. Moving to another row wipes the new image in from the direction you travelled: down the list it rises from the bottom edge, up the list it drops from the top (clip-path, 0.7 s expo.out), with the picture inside settling from 1.18 scale and a 22 % offset.
4. Leaving the list shrinks the card away (0.35 s) and all rows return to full strength.
5. Keyboard focus on a row parks the card at the right side of that row.

## Use it when / skip it when
- Use it for a portfolio or case-study index, a client list, an artist roster, a collection or "all products" list where names come first and images are the reward.
- Use it when there are 5 to 20 rows and each one has a strong image.
- Skip it for long text tables or anything people scan to compare values. The card covers the columns.
- Skip it on touch: the demo swaps to inline thumbnails automatically. For a grid of cards use 28 cursor-label or 24 neighbour-push.

## Motion values
- Follow: `quickTo` x/y 0.55 s `power3.out`. Signal-A uses no lag at all (the image *is* the cursor); Hildén & Kaira's focus changes take 0.3 to 0.5 s.
- Tilt: rotation = horizontal pointer delta per frame x 0.5, clamped to ±10°, via `quickTo` 0.6 s `power3.out`.
- Show: scale 0.6 → 1 + opacity, 0.55 s `expo.out` = `cubic-bezier(0.16, 1, 0.3, 1)`. Hide: 0.35 s `power3.in`.
- Swap: `clip-path: inset(100% 0 0 0) → inset(0)` (or from the top), 0.7 s expo.out; inner image `yPercent ±22 → 0`, `scale 1.18 → 1`, 0.9 s expo.out.
- Rows: others dim to 0.28 (Partizan drops to about 20 %, Kiss uses 0.3), active row `translateX(22px)` (Kiss slides about 20 px), 0.45 to 0.6 s expo.out.
- Card: 280 x 350 at 1280 px wide (Signal-A uses about 360 px wide).

## Build it
Each row carries its own thumbnail. JS builds one stacked image layer per row inside a single fixed card, so swaps never load anything and the newest layer is always on top.

### HTML
```html
<ul class="plist" data-preview-list>
  <li class="plist__row">
    <a class="plist__link" href="/work/halden">
      <span class="plist__num">01</span><span class="plist__name">Halden Coffee</span>
      <span class="plist__tag">Identity</span><span class="plist__year">2026</span>
      <img class="plist__thumb" src="halden.jpg" alt="" width="800" height="1000">
    </a>
  </li>
  <!-- more rows -->
</ul>
<div class="preview" aria-hidden="true"><div class="preview__inner"></div></div>
```

### CSS
```css
:root { --list-ink: #f1eee8; --list-bg: #0e0e10; --list-line: rgba(241,238,232,.16); --list-accent: #ff5b1f; }

body { background: var(--list-bg); color: var(--list-ink); }
.plist { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--list-line); }
.plist__row { border-bottom: 1px solid var(--list-line); transition: opacity .45s cubic-bezier(0.16, 1, 0.3, 1); }
.plist__link { display: grid; grid-template-columns: 70px 1fr 220px 80px; align-items: center; padding: 15px 0;
  text-decoration: none; color: inherit; }
.plist__num, .plist__tag, .plist__year { font: 12px ui-monospace, monospace; text-transform: uppercase; }
.plist__num { transition: color .3s; }
.plist__name { font-size: clamp(34px, 5vw, 66px); font-weight: 600; letter-spacing: -0.045em; line-height: 1;
  transition: transform .6s cubic-bezier(0.16, 1, 0.3, 1); }
.plist__year { text-align: right; }
.plist__link:focus-visible { outline: 2px solid var(--list-accent); outline-offset: -2px; }
.plist.is-active .plist__row { opacity: .28; }
.plist.is-active .plist__row.is-current { opacity: 1; }
.plist__row.is-current .plist__name { transform: translateX(22px); }
.plist__row.is-current .plist__num { color: var(--list-accent); }

.preview { position: fixed; left: 0; top: 0; z-index: 50; width: 280px; aspect-ratio: 4 / 5; margin: -175px 0 0 -140px;
  pointer-events: none; visibility: hidden; opacity: 0; will-change: transform; }
.preview__inner { position: absolute; inset: 0; overflow: hidden; border-radius: 4px; background: #1a1a1d; }
.preview__layer { position: absolute; inset: 0; overflow: hidden; }
.preview__layer img { width: 100%; height: 100%; object-fit: cover; will-change: transform; }

/* No JS, or no hover: small inline thumbnails instead */
.plist__thumb { display: none; }
.plist:not(.has-preview) .plist__thumb { display: block; width: 56px; height: 70px; object-fit: cover;
  justify-self: end; grid-column: 4; grid-row: 1; }
.plist:not(.has-preview) .plist__year { display: none; }
```

### JS
```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
```
```js
function initListPreview(list, opts = {}) {
  const o = Object.assign({ lag: 0.55, tilt: 0.5, maxTilt: 10 }, opts);
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return null;  // touch keeps inline thumbs
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const preview = document.querySelector('.preview');
  const inner = preview.querySelector('.preview__inner');
  const rows = [...list.querySelectorAll('.plist__row')];
  const layers = rows.map((row) => {                   // one image layer per row, built from its thumbnail
    const layer = document.createElement('div');
    layer.className = 'preview__layer';
    const img = new Image(); img.src = row.querySelector('.plist__thumb').src; img.alt = '';
    layer.append(img); inner.append(layer);
    return layer;
  });
  list.classList.add('has-preview');

  const lag = reduced ? 0 : o.lag;
  const xTo = gsap.quickTo(preview, 'x', { duration: lag, ease: 'power3.out' });
  const yTo = gsap.quickTo(preview, 'y', { duration: lag, ease: 'power3.out' });
  const rTo = gsap.quickTo(preview, 'rotation', { duration: 0.6, ease: 'power3.out' });
  let active = -1, shown = false, z = 1, px = 0, py = 0, lastX = 0;

  function show(x, y) {
    shown = true;
    gsap.set(preview, { x, y, rotation: 0 }); xTo(x, x); yTo(y, y);
    gsap.fromTo(preview, { autoAlpha: 0, scale: reduced ? 1 : 0.6 },
      { autoAlpha: 1, scale: 1, duration: reduced ? 0.15 : 0.55, ease: 'expo.out', overwrite: 'auto' });
    gsap.ticker.add(tilt);
  }
  function hide() {
    if (!shown) return;
    shown = false; active = -1;
    list.classList.remove('is-active');
    rows.forEach((r) => r.classList.remove('is-current'));
    gsap.to(preview, { autoAlpha: 0, scale: reduced ? 1 : 0.6, duration: reduced ? 0.15 : 0.35, ease: 'power3.in', overwrite: 'auto' });
    gsap.ticker.remove(tilt); rTo(0);
  }
  function activate(i, x, y) {
    if (i === active) return;
    const dir = i > active ? 1 : -1;                    // moving down the list wipes up from the bottom
    const layer = layers[i], img = layer.firstChild;
    layer.style.zIndex = ++z;
    rows.forEach((r, k) => r.classList.toggle('is-current', k === i));
    list.classList.add('is-active');
    if (!shown || reduced) {
      gsap.set(layer, { clipPath: 'inset(0% 0% 0% 0%)' }); gsap.set(img, { yPercent: 0, scale: 1 });
    } else {
      gsap.fromTo(layer, { clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'expo.out', overwrite: true });
      gsap.fromTo(img, { yPercent: 22 * dir, scale: 1.18 }, { yPercent: 0, scale: 1, duration: 0.9, ease: 'expo.out', overwrite: true });
    }
    active = i;
    if (!shown) show(x, y);
  }
  function tilt() {                                     // lean into horizontal speed, settle when still
    const vx = px - lastX; lastX = px;
    if (!reduced) rTo(gsap.utils.clamp(-o.maxTilt, o.maxTilt, vx * o.tilt));
  }

  list.addEventListener('pointermove', (e) => {
    px = e.clientX; py = e.clientY;
    const row = e.target.closest('.plist__row');
    if (row) activate(rows.indexOf(row), px, py);
    xTo(px); yTo(py);
  });
  list.addEventListener('pointerleave', hide);
  rows.forEach((row, i) => {                            // keyboard: park the preview at the row's right side
    const link = row.querySelector('a');
    link.addEventListener('focus', () => {
      const r = row.getBoundingClientRect();
      const x = r.right - 300, y = r.top + r.height / 2;
      activate(i, x, y); xTo(x); yTo(y); px = lastX = x;
    });
    link.addEventListener('blur', () => { if (!list.matches(':hover')) hide(); });
  });
  addEventListener('scroll', hide, { passive: true });  // rows move under a fixed preview; hide until next move
  return { hide };
}

initListPreview(document.querySelector('[data-preview-list]'));
```

## Variants
- **The image is the cursor** (seen on [Signal-A Studio](https://signal-a.studio/)): `initListPreview(list, { lag: 0, maxTilt: 0 })`, a 360 px card, and swap layers with `gsap.set` instead of the wipe. Add `.plist { cursor: none }`. Sharp and instant; best on rows with short labels, since it hides the text under it.
- **Full-bleed backdrop** (seen on [Kiss Branding](https://kissbranding.co.uk/) and [Partizan](https://partizan.com/)): make `.preview` `position: fixed; inset: 0; width: auto; margin: 0; z-index: -1` and drop the follow and tilt. Swap with `gsap.fromTo(layer, { autoAlpha: 0, filter: 'blur(20px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: 0.3 })`, dim the media to about 60 % brightness, and keep the hovered name white while the others drop to 20 %.
- **Direction-aware row fill** (seen on [PX PUSH](https://pxpush.com/), [SOTD Aug 15, 2026](https://www.awwwards.com/sites/px-push)): no image; a bar fills the row from the bottom on enter and leaves through the top:
  ```css
  .plist__row { position: relative; }
  .plist__row::before { content: ""; position: absolute; inset: 0; background: #fff; mix-blend-mode: difference;
    transform: scaleY(0); transform-origin: 50% 100%; transition: transform .2s cubic-bezier(.25,.46,.45,.94); }
  .plist__row:hover::before { transform: scaleY(1); }
  .plist__row.is-leaving::before { transform-origin: 50% 0%; transition-duration: .1s; }
  ```
  Add `is-leaving` on `pointerleave` and remove it on the next `pointerenter`.

## Accessibility and performance
- Reduced motion: the card snaps to the pointer (no lag, no tilt, no scale-in) and swaps with a cut. Rows still dim and highlight, which carries the meaning.
- No-JS / failure: the list is plain links; the inline thumbnails show because `.has-preview` is never added.
- Mobile and touch: the function returns early, the list keeps 56 x 70 thumbnails in the last column, and tapping goes straight to the project.
- Keyboard: focusing a row shows its image parked at the row's right side; blurring hides it. The card is `aria-hidden` and images in it have empty alt, since the row name is the accessible label.
- Performance: transforms, opacity and `clip-path` only; one ticker callback that runs only while the card is visible. Thumbnails double as preloads. Use images around 600 px wide for a 280 px card on retina.

## Common mistakes
- Creating a new `<img>` on every hover. The first hover of each row flashes empty while it loads; build the layers once.
- Cross-fading between previews. A directional wipe tells you which way you moved; a fade just blurs two images together.
- Letting the card fly in from its last position when you re-enter the list. Snap it to the pointer on show (`xTo(x, x)`).
- Too much lag or tilt. Past about 0.7 s and 12° the card swims and feels detached.
- Leaving the fixed card visible while the page scrolls. Rows move under it and it points at the wrong project.

## Pairs well with
- 33 infinite-focus-menu: the same rows, but driven by the wheel with a focus line, for an index with no mouse aiming.
- 28 cursor-label: the label cursor on the grid view, the floating preview on the list view.
- 20 grid-list-switch: switch between a grid of cards and this list with Flip.
- 08 scramble-decode: Signal-A scrambles the row text on hover while the image follows.
