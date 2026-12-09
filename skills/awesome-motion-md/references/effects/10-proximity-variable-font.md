# 10 · Proximity variable font

> As the cursor moves over a headline, each letter changes weight by its distance from the pointer, so a soft lens of thin and bold letters travels with the mouse.

| | |
|---|---|
| Category | Text |
| Trigger | hover |
| Intensity | signature |
| Difficulty | easy |
| Stack | GSAP (quickTo) + SplitText, one variable font |
| Seen on | [Extrafazant](https://www.extrafazant.nl/) ([SOTD Nov 8, 2026](https://www.awwwards.com/sites/extrafazant)) |
| Demo | [`demos/10-proximity-variable-font.html`](../../demos/10-proximity-variable-font.html) |

## What happens
1. On load the headline rises in letter by letter from below its line (yPercent 135 to 0, 1 s, expo.out, 25 ms apart).
2. When the pointer comes within about 400 px of a letter, that letter starts changing weight, and the closer the pointer, the further it changes.
3. The two lines react in opposite directions. The heavy line thins out near the cursor (860 to 140) while the light line bulks up (120 to 880), so the contrast flips inside the lens.
4. Each letter eases to its new weight in 0.4 s (power2.out), so a fast sweep leaves a short wake that settles behind the pointer.
5. When the pointer leaves the page, every letter eases back to its resting weight.

## Use it when / skip it when
- Use it for one hero headline on a studio, type foundry, agency or product launch page, anywhere the type itself is the brand.
- Use it when you have a real variable font with a wide weight range (at least 100 to 900).
- Skip it for body copy, navigation or more than one heading per screen. Reading weight-shifting text is tiring.
- Skip it on fonts without a weight axis. Swapping static weights steps and jitters. Use 08 (scramble decode) or 07 (blur-in words) for a hover-reactive headline instead.

## Motion values
- Radius: `400` px at desktop (Extrafazant), capped to `34vw` on narrow screens.
- Falloff: `t = max(0, 1 - distance / radius)`, then smoothstep `t * t * (3 - 2t)` so the rim of the lens is soft.
- Weights: heavy line `860 → 140`, light line `120 → 880`. Opposite directions are what make it look designed (Extrafazant thins its grotesk and thickens its serif).
- Per-letter tween: `gsap.quickTo(char, '--wght', { duration: 0.4, ease: 'power2.out' })`. In CSS that's `cubic-bezier(0.25, 0.46, 0.45, 0.94)`.
- Skip updates smaller than 1 weight unit, so idle letters don't restart their tweens every frame.
- Intro: chars `yPercent: 135 → 0`, `duration: 1`, `ease: 'expo.out'` (`cubic-bezier(0.16, 1, 0.3, 1)`), `stagger: 0.025`, second line 0.12 s later.
- Type: 11 to 13 vw, line-height 1, tracking -0.035 to -0.045em.

## Build it
Split each line into characters, cache each character's centre, and on every frame map the pointer distance to a weight with one `quickTo` per character.

### HTML
```html
<h1 class="vf-headline" data-vf-proximity data-radius="400">
  <span class="vf-line" data-rest="860" data-near="140">Brands that</span>
  <span class="vf-line" data-rest="120" data-near="880">listen back.</span>
</h1>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/SplitText.min.js"></script>
```

### CSS
```css
@import url("https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,100..900;1,100..900&display=swap");

:root {
  --vf-ink: #111111;
  --vf-accent: #ff5b1f;
}
.vf-headline {
  margin: 0;
  font-family: "Inter Tight", system-ui, sans-serif;  /* any variable font with a wide wght axis */
  font-size: clamp(44px, 12.2vw, 200px);
  line-height: 1;
  letter-spacing: -0.045em;
  text-align: center;
  color: var(--vf-ink);
}
.vf-line { display: block; padding: 0.04em 0 0.08em; }
/* Resting weights in CSS too, so the headline looks right without JS */
.vf-line[data-rest="860"] { font-weight: 860; text-transform: uppercase; letter-spacing: -0.035em; }
.vf-line[data-rest="120"] { font-weight: 120; font-style: italic; color: var(--vf-accent); }

.vf-char { display: inline-block; font-weight: var(--wght); white-space: pre; }
.vf-line.is-masked { clip-path: inset(-0.3em -1em 0 -1em); } /* hides letters below the line during the intro */
```

### JS
```js
gsap.registerPlugin(SplitText);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover)').matches;

function initProximityFont(heading) {
  const baseRadius = parseFloat(heading.dataset.radius) || 400;
  const lines = [...heading.querySelectorAll('.vf-line')];
  const chars = [];

  lines.forEach((line) => {
    const rest = parseFloat(line.dataset.rest);
    const near = parseFloat(line.dataset.near);
    SplitText.create(line, { type: 'chars', charsClass: 'vf-char' }).chars.forEach((el) => {
      el.style.setProperty('--wght', rest);
      chars.push({ el, line, rest, near, x: 0, y: 0, last: rest,
        set: gsap.quickTo(el, '--wght', { duration: 0.4, ease: 'power2.out' }) });
    });
  });

  // Centres in page coordinates. x comes from the char and y from its line, so the intro transform doesn't skew them.
  let radius = baseRadius;
  function measure() {
    radius = Math.min(baseRadius, innerWidth * 0.34);
    const lineY = new Map(lines.map((l) => {
      const r = l.getBoundingClientRect();
      return [l, r.top + r.height / 2 + scrollY];
    }));
    chars.forEach((c) => {
      const r = c.el.getBoundingClientRect();
      c.x = r.left + r.width / 2 + scrollX;
      c.y = lineY.get(c.line);
    });
  }
  measure();
  addEventListener('resize', () => { clearTimeout(measure.t); measure.t = setTimeout(measure, 150); });

  const pointer = { x: -1e5, y: -1e5 };
  let dirty = false;
  const moveTo = (x, y) => { pointer.x = x; pointer.y = y; dirty = true; };

  // One pass per frame, only when the pointer moved
  gsap.ticker.add(() => {
    if (!dirty) return;
    dirty = false;
    for (const c of chars) {
      let t = Math.max(0, 1 - Math.hypot(pointer.x - c.x, pointer.y - c.y) / radius);
      t = t * t * (3 - 2 * t);
      const w = c.rest + (c.near - c.rest) * t;
      if (Math.abs(w - c.last) > 1) { c.set(w); c.last = w; }
    }
  });

  addEventListener('pointermove', (e) => moveTo(e.clientX + scrollX, e.clientY + scrollY), { passive: true });
  document.documentElement.addEventListener('pointerleave', () => moveTo(-1e5, -1e5));

  // Touch screens have no hover: let a slow ghost pointer drift over the type instead
  if (!canHover) {
    gsap.ticker.add((time) => {
      const r = heading.getBoundingClientRect();
      moveTo(r.left + scrollX + r.width * (0.5 + 0.45 * Math.sin(time * 0.6)),
             r.top + scrollY + r.height * (0.5 + 0.35 * Math.sin(time * 1.1)));
    });
  }

  // Intro: letters rise through a clip at the bottom of each line
  lines.forEach((l) => l.classList.add('is-masked'));
  const tl = gsap.timeline({ onComplete: () => lines.forEach((l) => l.classList.remove('is-masked')) });
  lines.forEach((line, i) => {
    tl.fromTo(chars.filter((c) => c.line === line).map((c) => c.el), { yPercent: 135 },
      { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.025 }, i * 0.12);
  });
}

document.fonts.ready.then(() => {
  const heading = document.querySelector('[data-vf-proximity]');
  if (!heading || reduceMotion) return; // CSS resting weights stay
  initProximityFont(heading);
});
```

## Variants
- **Width axis** (for fonts that have one, like Roboto Flex or Anybody): tween `--wdth` as well and set `font-variation-settings: "wdth" var(--wdth)`. Width changes reflow the line every frame, so give each `.vf-char` a fixed `width` measured at rest and `text-align: center`, or keep the width range small (for example 100 to 115). Extrafazant keeps width fixed for exactly this reason.
- **Same direction for both lines**: give both lines `data-near` values above `data-rest` for a simpler "bold lens", which suits a single-weight wordmark.
- **Two families** (seen on [Extrafazant](https://www.extrafazant.nl/)): set the heavy line in a condensed variable grotesk and the light line in a variable serif. The code doesn't change, because rest and near weights are per line.
- **Slant or optical size**: map `t` to any other registered axis (`slnt`, `opsz`) through another `quickTo` on a second custom property. Keep it to one extra axis.
- **Idle drift on desktop**: when the pointer has been still for 2 s, start the ghost pointer on desktop too, and stop it on the next `pointermove`, so a still page keeps breathing.

## Accessibility and performance
- Reduced motion: no intro and no proximity. The headline renders at its CSS resting weights, which is the designed look anyway.
- No-JS / failure: the resting weights live in CSS (`.vf-line[data-rest=…]`), so the headline is complete without JS. SplitText's `aria-label` keeps the heading readable as one string for screen readers.
- Mobile and touch: there's no hover, so a ghost pointer drifts on a slow Lissajous path over the type. If you'd rather keep it still, return early when `!canHover`.
- Performance: one ticker pass per frame, and only after the pointer moves. Each `quickTo` tween is reused, and updates under 1 unit are skipped. Weight changes trigger text layout, which is fine for up to about 40 characters. Don't run it on long text.
- Re-measure on resize and after fonts load. Cached centres make the per-frame loop cheap: no `getBoundingClientRect` inside `pointermove`.

## Common mistakes
- Using a font with a narrow weight range (say 400 to 700). The lens is barely visible. You need 100 to 900, or close to it.
- Calling `getBoundingClientRect()` for every letter inside `pointermove`. That forces layout at mouse rate and stutters. Cache the centres.
- A hard edge to the lens (linear falloff with no smoothstep, or a tiny radius). Letters pop between weights instead of flowing.
- Running both lines in the same direction with a big jump. It turns into a blob of bold letters following the mouse. Opposite directions read as intentional.
- Letting tracking stay tight at heavy weights, so letters collide. Loosen the heavy line by about 0.01em.

## Pairs well with
- 06 (line mask reveal): use the same masked rise for the supporting copy under the headline.
- 28 (cursor with a label): a small lerped dot makes the lens feel anchored when the native cursor is hidden.
- 11 (velocity marquee): a marquee lower on the page keeps the type-in-motion theme going without competing with the hero.
- 35 (brush-stroke wipe): Extrafazant pairs this headline with a hand-drawn page transition, so expressive type is followed by an expressive cut.
