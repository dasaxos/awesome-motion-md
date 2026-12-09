# 28 · Cursor with a label

> The cursor is a small dot that trails the pointer; over a project it swells into a disc that says "View case", over a film it turns orange and says "Play".

| | |
|---|---|
| Category | Cursor and hover |
| Trigger | hover |
| Intensity | subtle |
| Difficulty | easy |
| Stack | GSAP (`quickTo`) + CSS transitions |
| Seen on | [Casa Momo](https://www.casamomo.at/) ([SOTD Dec 2, 2026](https://www.awwwards.com/sites/casa-momo)) · [Serotoninn](https://serotoninn.com/) ([SOTD Aug 4, 2026](https://www.awwwards.com/sites/serotoninn)) · [Pacôme Pertant](https://pacomepertant.com/) ([SOTD Jun 9, 2026](https://www.awwwards.com/sites/pacome-pertant-portfolio)) · [Signal-A Studio](https://signal-a.studio/) ([SOTD Oct 18, 2026](https://www.awwwards.com/sites/signal-a-studio)) |
| Demo | [`demos/28-cursor-label.html`](../../demos/28-cursor-label.html) |

## What happens
1. The native cursor is replaced by a 10 px dot that follows the pointer with a short lag (about 0.35 s to catch up).
2. Entering a target with `data-cursor="View case"` grows the dot into a 104 px disc in 0.5 s (expo.out); the label fades in 80 ms later.
3. Moving between two targets of the same kind keeps the disc open and just glides it across. A `play` target swaps the colour to the accent and adds a play triangle.
4. Over ordinary links and buttons the dot opens into a hollow ring; pressing squeezes whatever shape it has.
5. Leaving the window fades the cursor out; coming back places it under the pointer instantly (no fly-in from the corner).

## Use it when / skip it when
- Use it on portfolio grids, case-study lists, video blocks and galleries where the whole card is clickable and a word ("View", "Play", "Drag", "Shop") explains what a click does.
- Use the label on one or two kinds of target only. Everything else gets the plain dot or ring.
- Skip it on content-heavy pages (docs, articles, checkout). A lagging cursor makes precise clicks harder.
- Skip it on touch devices; it's disabled automatically. If the preview image matters more than the word, use 29 list-hover-preview.

## Motion values
- Follow: `gsap.quickTo` x/y, 0.35 s, `power3.out` (Casa Momo's label catches up in about 0.3 s; Serotoninn lerps at about 0.15 per frame, which is the same feel).
- Grow: `scale 0.1 → 1` on a 104 px disc, 0.5 s, `cubic-bezier(0.16, 1, 0.3, 1)` (expo.out). Scaling a big disc down keeps it crisp; growing a small one blurs it.
- Label: opacity 0.2 s with an 80 ms delay, plus a 6 px rise in 0.4 s.
- Play state: `scale 1.18`, accent fill. Link state: `scale 0.46`, transparent with a 3 px inset ring. Press: `scale 0.08` (dot) or `0.9` (disc).
- Labels: one or two words. Serotoninn uses "SEE CAMPAIGN", Casa Momo "Apartment Details ↗".

## Build it
One fixed element moved with `quickTo`. The disc is always 104 px; its states are scale and colour only, so every change is a cheap transform.

### HTML
```html
<a class="tile" href="/work/halden" data-cursor="View case">…</a>
<a class="tile" href="/work/mono-film" data-cursor="Play" data-cursor-kind="play">…</a>

<div class="cursor" aria-hidden="true">
  <div class="cursor__ball">
    <span class="cursor__text">
      <svg width="16" height="18" viewBox="0 0 16 18"><path d="M2 1.5v15L15 9z" fill="currentColor"/></svg>
      <span></span>
    </span>
  </div>
</div>
```

### CSS
```css
:root { --cursor-bg: #111; --cursor-fg: #f1eee8; --cursor-accent: #ff5b1f; }

.cursor { position: fixed; left: 0; top: 0; z-index: 9000; pointer-events: none; opacity: 0; transition: opacity .3s; }
.cursor.is-on { opacity: 1; }
.cursor__ball {
  --size: 104px;
  position: absolute; left: calc(var(--size) / -2); top: calc(var(--size) / -2);
  width: var(--size); height: var(--size); border-radius: 50%;
  background: var(--cursor-bg); color: var(--cursor-fg);
  display: grid; place-items: center; text-align: center;
  transform: scale(0.1);                       /* a 10 px dot at rest */
  transition: transform .5s cubic-bezier(0.16, 1, 0.3, 1), background-color .3s, box-shadow .3s;
}
.cursor__text { font: 600 13px/1.1 system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; gap: 6px;
  opacity: 0; transform: translateY(6px); transition: opacity .2s, transform .4s cubic-bezier(0.16, 1, 0.3, 1); }
.cursor__text svg { display: none; }

.cursor.is-label .cursor__ball { transform: scale(1); }
.cursor.is-label .cursor__text { opacity: 1; transform: none; transition-delay: .08s; }
.cursor.is-play .cursor__ball { transform: scale(1.18); background: var(--cursor-accent); color: #111; }
.cursor.is-play .cursor__text svg { display: block; }
.cursor.is-link .cursor__ball { transform: scale(0.46); background: transparent; box-shadow: inset 0 0 0 3px var(--cursor-bg); }
.cursor.is-down .cursor__ball { transform: scale(0.08); }
.cursor.is-label.is-down .cursor__ball { transform: scale(0.9); }

@media (hover: hover) and (pointer: fine) {
  .has-cursor, .has-cursor a, .has-cursor button { cursor: none; }   /* only after JS runs */
}
```

### JS
```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
```
```js
function initCursorLabel(opts = {}) {
  const o = Object.assign({ lag: 0.35 }, opts);
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!fine) return null;                                       // touch: keep the native behaviour
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.querySelector('.cursor');
  const text = el.querySelector('.cursor__text span');
  const lag = reduced ? 0.05 : o.lag;
  const xTo = gsap.quickTo(el, 'x', { duration: lag, ease: 'power3.out' });
  const yTo = gsap.quickTo(el, 'y', { duration: lag, ease: 'power3.out' });
  let current = null, first = true;
  document.documentElement.classList.add('has-cursor');

  function setTarget(t) {
    if (t === current) return;
    current = t;
    const label = t && t.dataset.cursor;
    el.classList.toggle('is-label', !!label);
    el.classList.toggle('is-play', !!label && t.dataset.cursorKind === 'play');
    el.classList.toggle('is-link', !!t && !label);
    if (label) text.textContent = label;
  }

  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (first) { gsap.set(el, { x: e.clientX, y: e.clientY }); first = false; }  // no fly-in from 0,0
    xTo(e.clientX); yTo(e.clientY);
    el.classList.add('is-on');
    setTarget(e.target.closest('[data-cursor], a, button'));
  }, { passive: true });
  addEventListener('pointerdown', () => el.classList.add('is-down'));
  addEventListener('pointerup', () => el.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () => { el.classList.remove('is-on'); setTarget(null); });
  addEventListener('blur', () => el.classList.remove('is-on'));
  return { el, setTarget };
}

initCursorLabel();
```

## Variants
- **Label pill beside a 1:1 dot** (seen on [Casa Momo](https://www.casamomo.at/)): keep a small dot that follows with no lag (`gsap.set` instead of `quickTo`) and add a separate dark pill positioned 18 px right of it with its own `quickTo` at 0.3 s, so only the label trails. Fade the pill with `opacity` on `is-label`.
- **Caption chip that stays low** (seen on [Pacôme Pertant](https://pacomepertant.com/)): clamp y so the chip never leaves the bottom third: `yTo(Math.max(e.clientY, innerHeight * 0.66))`. It reads like a caption that follows you, and can hold a 20 px thumbnail plus the name.
- **The cursor becomes the image** (seen on [Signal-A Studio](https://signal-a.studio/)): over a row, swap the disc for that row's 360 px image centred on the pointer with no lag and no fade. See 29 list-hover-preview for the full build.
- **Difference blend**: `mix-blend-mode: difference` on `.cursor` with a white ball makes one cursor work on light and dark sections without colour states.

## Accessibility and performance
- Reduced motion: the follow lag drops to 0.05 s so the cursor sits under the pointer; the grow transitions are short and can stay, or set `.cursor__ball { transition-duration: .01s }` inside the media query.
- No-JS / failure: the native cursor is only hidden after JS adds `has-cursor`, so a failed script leaves a normal cursor.
- Mobile and touch: the function returns early on `(hover: none)` or coarse pointers; the element stays invisible. Make sure targets have a visible caption or button, so the label isn't the only hint.
- Keyboard: the label is decoration (`aria-hidden`). Cards keep their own focus outline and accessible names.
- Text fields: if the page has inputs, exclude them (`.has-cursor input { cursor: text }`) and hide the custom cursor over them.
- Performance: one element, `transform` only, two `quickTo` tweens. `closest()` on `pointermove` is cheap; don't call `getBoundingClientRect` per move.

## Common mistakes
- Growing a 10 px element to 100 px with `width`/`height`. That triggers layout every frame and the text reflows; scale a full-size disc instead.
- Long labels. "View the full case study" doesn't fit a cursor; one or two words.
- A lag over about 0.5 s. The cursor feels drunk and people overshoot buttons.
- Hiding the native cursor in CSS before JS runs, or on touch devices.
- Forgetting the first-move snap, so the dot flies in from the top-left corner on page load.

## Pairs well with
- 29 list-hover-preview: use the label on the grid and the floating image on the index list.
- 25 momentum-tilt: a "Book" or "Write" label over CTA cards that also wobble.
- 12 media-grow: "Play" over the inline reel before it grows to full-bleed.
