# 04 · Layered curtain lift

> A stack of coloured layers lifts off the screen one after another, their bottom edges bending into a curve as they speed up; the same stack drops back down as the page transition.

| | |
|---|---|
| Category | Loading and intro |
| Trigger | load / click |
| Intensity | signature |
| Difficulty | easy |
| Stack | GSAP (core) |
| Seen on | [SweetTape](https://sweet-tape.com/) ([SOTD Nov 17, 2026](https://www.awwwards.com/sites/sweet-tape)) · [Hildén & Kaira](https://www.hildenkaira.fi/) ([SOTD Jul 5, 2026](https://www.awwwards.com/sites/hilden-kaira)) · [FORMAT](https://format.obys.agency/) ([SOTD Oct 19, 2026](https://www.awwwards.com/sites/format)) · [Pensatori Irrazionali](https://pensatori-irrazionali.com/) ([SOTD Sep 20, 2026](https://www.awwwards.com/sites/pensatori-irrazionali)) · [Ten Years Away](https://ten.375.studio/en) ([SOTD Jun 26, 2026](https://www.awwwards.com/sites/ten-years-away)) |
| Demo | [`demos/04-layered-curtain-lift.html`](../../demos/04-layered-curtain-lift.html) |

## What happens
1. Load: a dark sheet with the brand name covers the screen. The name rolls up out of its mask (0.45 s).
2. The sheet lifts (1.25 s, power4.inOut). Its bottom edge bends into a smile-shaped curve that is deepest at full speed and flat again at rest.
3. 0.35 s later five colour layers follow, 80 ms apart, each with its own swatch label near the edge, so a fan of curved bands sweeps up the screen. The stack is clear about 2 s after it started.
4. As the last layer clears, the hero headline rises out of line masks and the image settles from 1.2 to 1.
5. Click an internal link: the layers drop back from the top in reverse order (bottom of the stack first, sheet last, 60 ms apart, 0.75 s each) with the destination's name on the sheet. The page swaps under the cover, then step 2 plays again.

## Use it when / skip it when
- Use it for brands with a real palette (paint, food, fashion, studios) where colour is the identity, as a loader plus page transition so the site feels like one object.
- Use one layer (the sheet alone) when the brand has a single colour.
- Skip it on content sites where people click many links in a row; the cover phase costs ~1 s per click. Use 36 (shared-element morph) for fast navigation, or 35 (brush-stroke wipe) for a hand-made feel.

## Motion values
- Lift: `yPercent 0 -> -100`, sheet 1.25 s, layers 1.15 s, `power4.inOut` (CSS `cubic-bezier(0.83, 0, 0.17, 1)`). SweetTape's sheet takes ~1.3 s.
- Gap after the sheet: 0.35 s (SweetTape: ~0.4 s). Layer stagger: 0.07 to 0.08 s (SweetTape: ~70 ms across 6 layers). Whole stack: ~2 to 2.3 s.
- Curve: layer height `100% + 18vh`; bend depth `sin(PI * timeProgress) * 18vh`, applied as `border-radius: 0 0 50% 50% / 0 0 bend bend`. Because the ease is in-out, the bend peaks with the speed.
- Cover: reverse order, `yPercent -100 -> 0`, 0.75 s power4.inOut, stagger 0.06 s, about 1 s in total. Keep the cover under ~1 s or it feels like a reload (SweetTape's note).
- Hero after the lift: starts 0.75 s before the stack finishes; lines 1 s expo.out, stagger 0.08 s; image scale 1.2 to 1 over 1.4 s.
- Layer count: 1 to 7. More than 7 or slower than 2.5 s starts to block.

## Build it
A fixed stack of full-width layers taller than the viewport. One function lifts them, one drops them; links call `cover()`, then navigate, and every page calls `lift()` on load. The stack starts covered in CSS so the first paint is already the loader.

### HTML
```html
<div class="curtain" aria-hidden="true">
  <!-- bottom of the stack first; the sheet (last) sits on top and lifts first -->
  <div class="curtain-layer" style="--c: var(--curtain-5)"></div>
  <div class="curtain-layer" style="--c: var(--curtain-4)"></div>
  <div class="curtain-layer" style="--c: var(--curtain-3)"></div>
  <div class="curtain-layer" style="--c: var(--curtain-2)"></div>
  <div class="curtain-layer" style="--c: var(--curtain-1)"></div>
  <div class="curtain-layer curtain-sheet" style="--c: var(--curtain-sheet)">
    <div class="sheet-name"><span>Ochre House</span></div>
  </div>
</div>

<main>
  <h1 class="hero-title">
    <span class="line"><span>Paint that</span></span>
    <span class="line"><span>remembers the wall.</span></span>
  </h1>
  <a href="/colours" data-label="Colours">Colours</a>
</main>
```

### CSS
```css
:root {
  --curtain-sheet: #0e0e10;
  --curtain-1: #ff5b1f;
  --curtain-2: #e6a43c;
  --curtain-3: #d9c8a9;
  --curtain-4: #7d8a5f;
  --curtain-5: #26357a;
  --curtain-fg: #f1eee8;
}
.curtain {
  --bend-max: 18vh;
  position: fixed; inset: 0; z-index: 100; overflow: hidden;
  display: none; pointer-events: none;
}
.js .curtain { display: block; animation: curtain-failsafe 0s 5s forwards; }
.js .curtain.is-ready { animation: none; }
.curtain.is-covering { pointer-events: auto; }   /* block clicks while covered */
@keyframes curtain-failsafe { to { visibility: hidden; } }

.curtain-layer {
  position: absolute; left: 0; top: 0; width: 100%;
  height: calc(100% + var(--bend-max));           /* the curve hides below the fold at rest */
  background: var(--c);
  border-radius: 0 0 50% 50% / 0 0 var(--bend, 0px) var(--bend, 0px);
  will-change: transform;
}
.curtain-sheet { color: var(--curtain-fg); }
.sheet-name {
  position: absolute; left: 0; right: 0; top: 50vh; transform: translateY(-50%);
  text-align: center; font: italic 400 clamp(56px, 12vw, 200px)/1 Georgia, serif;
  overflow: hidden;
}
.sheet-name span { display: block; }

.line { display: block; overflow: hidden; }
.line > span { display: block; }
```

### JS
```html
<script>document.documentElement.classList.add('js');</script> <!-- in <head> -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script>
const curtain = document.querySelector('.curtain');
const layers = [...curtain.querySelectorAll('.curtain-layer')].reverse(); // sheet first
const sheetName = curtain.querySelector('.sheet-name span');

// flat at rest, deepest at full speed: bend follows sin() of the tween's time progress
function bendWith(layer) {
  return function () {
    const max = layer.offsetHeight - innerHeight;
    layer.style.setProperty('--bend', Math.sin(Math.PI * this.progress()) * max + 'px');
  };
}

function lift() {
  curtain.classList.add('is-covering');
  const tl = gsap.timeline({ onComplete: () => curtain.classList.remove('is-covering') });
  tl.to(sheetName, { yPercent: -110, duration: 0.45, ease: 'power3.in' })
    .to(layers[0], { yPercent: -100, duration: 1.25, ease: 'power4.inOut', onUpdate: bendWith(layers[0]) }, 0.12);
  layers.slice(1).forEach((layer, i) => {
    tl.to(layer, { yPercent: -100, duration: 1.15, ease: 'power4.inOut', onUpdate: bendWith(layer) },
      `<${i === 0 ? 0.35 : 0.08}`);
  });
  tl.fromTo('.hero-title .line > span', { yPercent: 110 },
    { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, '-=0.75');
  return tl;
}

function cover(label) {
  curtain.classList.add('is-covering');
  if (label) sheetName.textContent = label;
  const tl = gsap.timeline();
  [...layers].reverse().forEach((layer, i) => {   // bottom of the stack drops first, sheet lands last
    tl.fromTo(layer, { yPercent: -100 },
      { yPercent: 0, duration: 0.75, ease: 'power4.inOut', onUpdate: bendWith(layer) }, i * 0.06);
  });
  tl.fromTo(sheetName, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' }, '-=0.25');
  return tl;
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce) {
  curtain.remove();
} else {
  gsap.set('.hero-title .line > span', { yPercent: 110 });
  curtain.classList.add('is-ready');   // GSAP loaded: cancel the CSS failsafe
  document.fonts.ready.then(lift);

  // internal links: cover, then navigate; the next page lifts on load
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download') || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    e.preventDefault();
    cover(a.dataset.label || a.textContent.trim()).then(() => { location.href = url.href; });
  });

  // back/forward cache restores the page covered: lift it again
  addEventListener('pageshow', (e) => { if (e.persisted) lift(); });
}
</script>
```
For a single-page app, swap your route's content between `await cover()` and `lift()` instead of setting `location.href`.

## Variants
- **Single panel** (seen on [Hildén & Kaira](https://www.hildenkaira.fi/) and [FORMAT](https://format.obys.agency/)): keep only the sheet, in the brand colour, with the wordmark on it. Hildén & Kaira leaves the wordmark in place and lifts only the colour (`yPercent: -100`, power4.inOut, done ~2.3 s after it starts).
- **Fixed arc-cut layers** (seen on [SweetTape](https://sweet-tape.com/)): skip `bendWith` and give every layer a permanent curve (`border-radius: 0 0 50% 50% / 0 0 18vh 18vh`). Simpler, and the bands read like the edge of a tape roll.
- **Striped curtain** (seen on [Pensatori Irrazionali](https://pensatori-irrazionali.com/)): five horizontal bars, each 20vh tall, that wipe in from the left (`scaleX 0 -> 1`, origin left, 0.4 s, 60 ms apart) to cover, then wipe out to the right.
- **Organic blob flood** (seen on [Ten Years Away](https://ten.375.studio/en)): instead of layers, grow a lumpy paper-coloured blob from the click point. A noise displacement filter on the container gives the cloud-like edge.
  ```html
  <svg width="0" height="0" aria-hidden="true"><filter id="lumpy"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="140"/></filter></svg>
  <div class="flood" style="position:fixed;inset:-15%;pointer-events:none;filter:url(#lumpy)"><i style="position:absolute;width:10px;height:10px;margin:-5px;border-radius:50%;background:var(--curtain-fg);transform:scale(0)"></i></div>
  <script>
  addEventListener('click', (e) => {
    const dot = document.querySelector('.flood i');
    gsap.set(dot, { left: e.clientX + innerWidth * 0.15, top: e.clientY + innerHeight * 0.15, scale: 0 });
    gsap.to(dot, { scale: Math.hypot(innerWidth, innerHeight) / 4, duration: 1.4, ease: 'power2.inOut' });
  });
  </script>
  ```

## Accessibility and performance
- Reduced motion: the curtain is removed; links navigate normally (no cover). If you keep a transition, use a 0.2 s opacity fade of `<main>` instead.
- No-JS / failure: the curtain only renders under `.js`, and a CSS animation hides it after 5 s if the script never cancels it. Links are plain `<a href>`, so navigation always works.
- Keyboard and screen readers: the curtain is `aria-hidden`. While covered it blocks pointer events; keep the cover short so focus moves to the new page quickly, and move focus to the new page's `<h1>` after a client-side swap.
- Mobile and touch: works the same. On small screens drop to 3 or 4 layers so the bands stay readable.
- Performance: each layer moves with `transform`; only the border-radius of the moving layers repaints. Six full-screen layers are cheap; don't add box-shadows or blur to them.

## Common mistakes
- Layers exactly 100vh tall with a fixed curve: the curve shows at rest as a gap at the bottom. Make them taller by the curve depth.
- Equal stagger and equal duration with a linear ease: the bands stay the same width the whole time and the stack reads as one flat wipe. Use an in-out ease so the bands open in the middle of the move.
- A colourful stack for a muted brand. Pull the layers from the real palette, or use one or two layers.
- Blocking the page for 2.5 s on every click. Cover fast (~1 s), lift slow.
- Forgetting `pageshow`: going Back lands on a page frozen behind the cover.

## Pairs well with
- 06 Line mask reveal: the hero headline rises as the last band clears.
- 01 Counter preloader: count on the sheet, then lift the stack at 100.
- 17 Theme shift: give each page the colour of the last layer that left.
- 34 Smart nav pill: the nav stays fixed above content, below the curtain.
