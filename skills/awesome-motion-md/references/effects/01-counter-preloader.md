# 01 · Counter preloader

> A big number climbs from 0 to 100 in uneven, odometer-style jumps while it rises up the edge of the screen, then the loader lifts away to show the hero.

| | |
|---|---|
| Category | Loading and intro |
| Trigger | load |
| Intensity | medium |
| Difficulty | easy |
| Stack | GSAP (core); ScrollTrigger only for the stat-counter variant |
| Seen on | [Carter Ogunsola](https://carterogunsola.com/) ([SOTD Nov 19, 2026](https://www.awwwards.com/sites/carter-ogunsola)) · [premotio](https://premotio.com/) ([SOTD Dec 7, 2026](https://www.awwwards.com/sites/premotio)) · [Julien Calot](https://www.juliencalot.com/) ([SOTD Jul 8, 2026](https://www.awwwards.com/sites/julien-calot)) · [Ten Years Away](https://ten.375.studio/en) ([SOTD Jun 26, 2026](https://www.awwwards.com/sites/ten-years-away)) · [TRIONN](https://trionn.com/) ([SOTD Jul 27, 2026](https://www.awwwards.com/sites/trionn-2)) · [Hildén & Kaira](https://www.hildenkaira.fi/) ([SOTD Jul 5, 2026](https://www.awwwards.com/sites/hilden-kaira)) |
| Demo | [`demos/01-counter-preloader.html`](../../demos/01-counter-preloader.html) |

## What happens
1. A dark screen with small mono labels. A large number sits in the bottom-right corner at `0`.
2. The number jumps forward in uneven steps (0, 9, 27, 41, 66, 88, 100) every 150 to 380 ms. Each changed digit rolls: the old digit slides up out of a mask while the new one slides in from below (0.5 s, expo.out).
3. With each step the whole number climbs the right edge (bottom at 0, top at 100), and a 3 px accent bar along the bottom fills to match.
4. At 100 it holds for 0.3 s, then the digits roll up out of their mask (0.55 s).
5. The loader panel lifts off the top (1.1 s, power4.inOut). Under it the hero image settles from 1.25 to 1 and the headline lines rise.

## Use it when / skip it when
- Use it for portfolios, launches and brand sites where the first load really takes 2 s or more (WebGL, video, big images), and the number can carry meaning (a year, a percentage, a count).
- Use the same roller on stat numbers further down the page (see Variants) so the loader and the content share one motif.
- Skip it on shops, docs and any page people revisit often. Skip it when the page is fast; a fake 3 s wait is worse than none. Use 04 (layered curtain lift) for a short brand wipe or 03 (wordmark build and dock) when the logo should be the star.

## Motion values
- Counter steps: random jumps of 6 to 26 points every 150 to 380 ms, never ahead of real load progress (Carter Ogunsola and premotio both jump unevenly; a smooth tween reads as fake).
- Minimum time: 2.2 s, so a cached page still shows the count. Carter Ogunsola's runs about 3 s.
- Digit roll: 0.5 s, `expo.out` (CSS `cubic-bezier(0.16, 1, 0.3, 1)`), travel 100% of the digit height.
- Climb: `y = -(progress) * (viewport height - number height - margins)`, 0.6 s expo.out per step (Carter Ogunsola ties the number's position to progress).
- Hold at 100: 0.3 s. Exit roll: 0.55 s `power3.in`.
- Panel lift: `yPercent: -100`, 1.1 s `power4.inOut` (CSS `cubic-bezier(0.83, 0, 0.17, 1)`). Hildén & Kaira's lift ends about 2.3 s after it starts; keep yours around 1 to 1.3 s.
- Hero after the lift: image scale 1.25 to 1 over 1.6 s expo.out, headline lines `yPercent 110 -> 0`, 1 s expo.out, stagger 0.08 s.

## Build it
A fixed loader with one masked slot per digit. Real load progress (images and fonts) caps the counter; a minimum time keeps it readable.

### HTML
```html
<div class="loader" role="status" aria-label="Loading">
  <div class="loader-count"><div class="loader-num" aria-hidden="true"></div></div>
  <p class="loader-note">Warming the drum</p>
  <div class="loader-bar"></div>
</div>

<main>
  <section class="hero">
    <h1 class="hero-title">
      <span class="line"><span>Roasted slow,</span></span>
      <span class="line"><span>poured honest.</span></span>
    </h1>
    <figure class="hero-media"><img src="hero.jpg" alt=""></figure>
  </section>
</main>
```

### CSS
```css
:root {
  --loader-bg: #0e0e10;
  --loader-fg: #f1eee8;
  --loader-accent: #ff5b1f;
}
.loader {
  position: fixed; inset: 0; z-index: 100;
  display: none;                                   /* only shown when JS runs */
  background: var(--loader-bg); color: var(--loader-fg);
}
.js .loader { display: block; animation: loader-failsafe 0s 6s forwards; }
.js .loader.is-ready { animation: none; }          /* JS cancels the failsafe */
@keyframes loader-failsafe { to { visibility: hidden; } }
.is-loading { overflow: hidden; }

.loader-note { position: absolute; left: 4vw; bottom: 30px; margin: 0; }
.loader-count { position: absolute; right: 4vw; bottom: 22px; overflow: hidden; }
.loader-num {
  display: flex;
  font-size: clamp(96px, 18vw, 260px); font-weight: 600;
  letter-spacing: -0.06em; line-height: 1;
  font-variant-numeric: tabular-nums;              /* equal-width digits: no jitter */
}
.loader-bar {
  position: absolute; left: 0; bottom: 0; width: 100%; height: 3px;
  background: var(--loader-accent);
  transform-origin: 0 50%; transform: scaleX(0);
}

/* one slot per character: the hidden ghost sets the width, digits roll inside */
.roll-slot { position: relative; display: inline-block; height: 1em; overflow: hidden; }
.roll-ghost { visibility: hidden; font-style: normal; }
.roll-slot > span { position: absolute; left: 0; top: 0; }

.line { display: block; overflow: hidden; }
.line > span { display: block; }
.hero-media { overflow: hidden; }
```

### JS
```html
<script>document.documentElement.classList.add('js');</script> <!-- in <head> -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script>
const loader = document.querySelector('.loader');
const numEl = loader.querySelector('.loader-num');
const countEl = loader.querySelector('.loader-count');
const MIN_TIME = 2.2; // seconds

function roll(slot, ch, dur = 0.5) {
  const old = slot.querySelector('span:last-of-type');
  if ((old ? old.textContent : '') === ch) return;
  if (ch) {
    const el = document.createElement('span');
    el.textContent = ch;
    slot.appendChild(el);
    gsap.fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: dur, ease: 'expo.out' });
  }
  if (old) gsap.to(old, { yPercent: -100, duration: dur, ease: 'expo.out', onComplete: () => old.remove() });
}

// finalText fixes the slot widths; shorter values are right-aligned into the same slots
function createRoller(el, finalText) {
  el.textContent = '';
  const slots = [...finalText].map((ch) => {
    const slot = document.createElement('span');
    slot.className = 'roll-slot';
    slot.innerHTML = `<i class="roll-ghost">${ch}</i>`;
    el.appendChild(slot);
    return slot;
  });
  return (text, dur) => {
    const pad = slots.length - text.length;
    slots.forEach((slot, i) => roll(slot, i < pad ? '' : text[i - pad], dur));
  };
}

// real progress: every image plus the fonts
let realProgress = 0;
const imgs = [...document.images];
let done = 0;
const tick = () => { realProgress = ++done / (imgs.length + 1); };
imgs.forEach((img) => img.complete ? tick()
  : (img.addEventListener('load', tick, { once: true }), img.addEventListener('error', tick, { once: true })));
document.fonts.ready.then(tick);

function countUp() {
  return new Promise((resolve) => {
    const set = createRoller(numEl, '100');
    const range = () => innerHeight - countEl.offsetHeight - 104;
    const t0 = performance.now();
    let shown = 0;
    set('0', 0.01);
    (function step() {
      const elapsed = (performance.now() - t0) / 1000;
      const cap = Math.min(realProgress, elapsed / MIN_TIME) * 100;
      const next = Math.min(Math.floor(cap), shown + Math.round(6 + Math.random() * 20));
      if (next > shown) {
        shown = next;
        set(String(shown));
        gsap.to(countEl, { y: -range() * (shown / 100), duration: 0.6, ease: 'expo.out' });
        gsap.to('.loader-bar', { scaleX: shown / 100, duration: 0.6, ease: 'expo.out' });
      }
      if (shown >= 100) return resolve();
      setTimeout(step, 150 + Math.random() * 230);
    })();
  });
}

async function intro() {
  document.documentElement.classList.add('is-loading');
  gsap.set('.hero-title .line > span', { yPercent: 110 });
  gsap.set('.hero-media img', { scale: 1.25 });
  loader.classList.add('is-ready');   // the script works: cancel the CSS failsafe
  await countUp();
  gsap.timeline({ onComplete: () => document.documentElement.classList.remove('is-loading') })
    .to(numEl, { yPercent: -105, duration: 0.55, ease: 'power3.in' }, '+=0.3')
    .to('.loader-note, .loader-bar', { autoAlpha: 0, duration: 0.3 }, '<')
    .to(loader, { yPercent: -100, duration: 1.1, ease: 'power4.inOut' }, '-=0.1')
    .to('.hero-media img', { scale: 1, duration: 1.6, ease: 'expo.out' }, '<0.45')
    .to('.hero-title .line > span', { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, '<0.1')
    .set(loader, { display: 'none' });
}

if (matchMedia('(prefers-reduced-motion: reduce)').matches) loader.remove();
else intro();
</script>
```

## Variants
- **Stat numbers on scroll** (seen on [Hildén & Kaira](https://www.hildenkaira.fi/)): reuse `createRoller` on each stat and step through a few values when it enters the viewport. Fixed slot widths keep `1,240` from jumping.
  ```js
  document.querySelectorAll('[data-count]').forEach((el) => {
    const final = el.dataset.count;            // "1,240"
    const set = createRoller(el, final);
    const target = parseInt(final.replace(/\D/g, ''), 10);
    set('0', 0.01);
    ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () =>
      [0.08, 0.24, 0.45, 0.66, 0.84, 0.95, 1].forEach((f, i) =>
        gsap.delayedCall(i * 0.13, () => set(Math.round(target * f).toLocaleString('en-US'), 0.45))) });
  });
  ```
- **Year counter** (seen on [Ten Years Away](https://ten.375.studio/en)): show `2015 + Math.round(progress * 10)` instead of a percentage, with a small `%` readout underneath. The number tells the story before any content.
- **Counter beside a drawn mark** (seen on [Julien Calot](https://www.juliencalot.com/)): keep the counter small and zero-padded (`String(n).padStart(3, '0') + '%'`) at the bottom centre while an SVG signature draws over the same time (see 40).
- **Counter inside a frame that grows** (seen on [TRIONN](https://trionn.com/)): at 100, instead of lifting the panel, tween a 250 px centred box to the full viewport (`clip-path: inset()`, 1 s power3.inOut) while it darkens.

## Accessibility and performance
- Reduced motion: the loader is removed before it paints a single number; stats show their final values. Nothing waits.
- No-JS / failure: the loader only displays under `.js`, and a CSS animation hides it after 6 s if the script never cancels it (`.is-ready`). Scroll locking is added by JS, never in the HTML.
- Screen readers: the loader is `role="status"` with a plain label; the rolling digits are `aria-hidden`. Give stat numbers an `aria-label` with the final value.
- Mobile and touch: works as is; the number shrinks with `clamp()`. Keep the minimum time short on mobile networks, real progress already makes it longer.
- Performance: digits move with `transform` only, inside `overflow: hidden` slots. Remove the loader (`display: none`) after the lift so it doesn't keep a full-screen layer alive.

## Common mistakes
- A smooth linear tween from 0 to 100 that ignores loading. It reads as a fake wait. Step unevenly and cap at real progress.
- Proportional digits. Without `tabular-nums` and fixed slot widths the number wobbles sideways on every change.
- Holding at 100 too long, or a lift slower than 1.3 s. The page is ready; get out of the way.
- Leaving `overflow: hidden` on `<html>` if the timeline is killed. Remove the lock in `onComplete` and in your skip handler.
- Playing it on every route change. Run it on first load only (a `sessionStorage` flag), use 04 for route changes.

## Pairs well with
- 03 Wordmark build and dock: count first, then let the logo fly into the nav instead of lifting a panel.
- 06 Line mask reveal: the hero headline rises out of line masks right as the panel clears.
- 12 Media grows to full-bleed: the hero image can keep growing on scroll after the loader.
- 40 Scribble draw: draw a signature or mark while the counter runs.
