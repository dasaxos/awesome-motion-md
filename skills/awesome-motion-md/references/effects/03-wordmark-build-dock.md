# 03 · Wordmark build and dock

> The brand name builds letter by letter out of a mask at full width, then shrinks and flies into its slot in the nav while the nav bar draws in around it.

| | |
|---|---|
| Category | Loading and intro |
| Trigger | load |
| Intensity | medium |
| Difficulty | easy |
| Stack | GSAP (core) |
| Seen on | [FORMAT](https://format.obys.agency/) ([SOTD Oct 19, 2026](https://www.awwwards.com/sites/format)) · [premotio](https://premotio.com/) ([SOTD Dec 7, 2026](https://www.awwwards.com/sites/premotio)) · [Casa Momo](https://www.casamomo.at/) ([SOTD Dec 2, 2026](https://www.awwwards.com/sites/casa-momo)) · [Grids](https://grids03.obys.agency/) ([SOTD Nov 2, 2026](https://www.awwwards.com/sites/grids-1)) |
| Demo | [`demos/03-wordmark-build-dock.html`](../../demos/03-wordmark-build-dock.html) |

## What happens
1. Plain page colour. The wordmark's letters rise one by one from below a baseline mask, each travelling 108% of its height in 0.9 s, 60 ms apart. A hairline draws under it and two small credits fade in.
2. Short hold (~0.35 s), the rule and credits fade.
3. The big wordmark shrinks and travels to the logo slot in the nav (0.95 s, expo.inOut). It lands pixel-exact, then the real nav logo swaps in.
4. The nav pill draws in from the left edge under the arriving logo (0.9 s), its links fade in last.
5. The hero headline rises line by line and the images come up. Whole sequence: ~3.2 s.

## Use it when / skip it when
- Use it when the name is the brand (studios, products, editorial titles) and you want the first second to teach the logo, then get it out of the way.
- Use it as the second half of a loader: count with 01, then dock the mark instead of lifting a panel.
- Skip it for long names that won't fit one line at display size, and for repeat visits. Use 02 (kinetic word intro) when the message matters more than the name, or 04 (layered curtain lift) for a colour-led brand.

## Motion values
- Letter rise: `yPercent 108 -> 0` (FORMAT measured 108% of letter height), 0.9 s, `power4.out` (CSS `cubic-bezier(0.22, 1, 0.36, 1)`), stagger 0.085 s on FORMAT's 6 letters; 0.06 s for 10+ letters so the build stays under ~1.6 s.
- Hairline: `scaleX 0 -> 1`, 1.1 s `expo.inOut`, starting 0.15 s in.
- Dock: 0.95 s `expo.inOut` (CSS `cubic-bezier(0.87, 0, 0.13, 1)`); premotio's logo flight is ~0.8 s expo.inOut.
- Nav pill: `scaleX 0 -> 1` from the left, 0.9 s `expo.inOut`, starting 0.15 s after the dock; links `y 8 -> 0`, 0.5 s power3.out, stagger 0.05 s.
- Hero: lines `yPercent 110 -> 0`, 1 s expo.out, stagger 0.08 s; cards `y 40 -> 0` with fade.

## Build it
The big mark and the nav logo use the same font, weight and em-based tracking, so a single uniform scale maps one onto the other. Measure both boxes at runtime and tween `x`, `y` and `scale` with `transform-origin: 0 0`.

### HTML
```html
<div class="wm-intro" aria-hidden="true">
  <div class="wm-block">
    <div class="wm">North Office</div>
    <div class="wm-rule"></div>
    <div class="wm-credits"><span>Design office</span><span>Oslo · Est. 2016</span></div>
  </div>
</div>

<header class="nav">
  <div class="nav-bg"></div>
  <a class="nav-logo" href="/">North Office</a>
  <nav class="nav-links"><a href="/work">Work</a><a href="/office">Office</a><a href="/journal">Journal</a></nav>
</header>

<main class="hero">
  <h1 class="hero-title">
    <span class="line"><span>Objects, interfaces</span></span>
    <span class="line"><span>and the quiet systems</span></span>
  </h1>
</main>
```

### CSS
```css
:root { --page: #f1eee8; --ink: #111; --nav-bg: #e6e1d8; }
body { background: var(--page); color: var(--ink); }

.wm-intro { position: fixed; inset: 0; z-index: 60; pointer-events: none; display: none; place-items: center; }
.js .wm-intro { display: grid; animation: wm-failsafe 0s 6s forwards; }
@keyframes wm-failsafe { to { visibility: hidden; } }
@keyframes wm-failsafe-logo { to { visibility: visible; } }
.wm-block { width: 92vw; }

/* identical type settings on both, so one scale maps the big mark onto the small one */
.wm, .nav-logo {
  font-weight: 600; letter-spacing: -0.05em; line-height: 1;
  font-kerning: none;               /* split letters and unsplit text must have the same width */
  white-space: pre;
}
.wm { display: inline-block; font-size: clamp(56px, 18vw, 300px); overflow: hidden; transform-origin: 0 0; }
.wm-char { display: inline-block; }
.wm-rule { height: 1px; background: currentColor; margin-top: 2.4vh; transform-origin: 0 50%; }
.wm-credits { display: flex; justify-content: space-between; margin-top: 12px; font-size: 12px; text-transform: uppercase; }

.nav { position: fixed; top: 16px; left: 16px; right: 16px; z-index: 50; height: 54px;
  display: flex; align-items: center; gap: 32px; padding: 0 22px; }
.nav-bg { position: absolute; inset: 0; z-index: -1; background: var(--nav-bg); border-radius: 99px; transform-origin: 0 50%; }
.nav-logo { font-size: 19px; color: inherit; text-decoration: none; }
.js .nav-logo { visibility: hidden; animation: wm-failsafe-logo 0s 6s forwards; }
.wm-ready .wm-intro, .wm-ready .nav-logo { animation: none; }
.is-docked .nav-logo { visibility: visible; }
.nav-links { display: flex; gap: 26px; margin-left: auto; }

.line { display: block; overflow: hidden; }
.line > span { display: block; }
```

### JS
```html
<script>document.documentElement.classList.add('js');</script> <!-- in <head> -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script>
const root = document.documentElement;
const intro = document.querySelector('.wm-intro');
const mark = intro.querySelector('.wm');
const logo = document.querySelector('.nav-logo');

mark.innerHTML = [...mark.textContent].map((c) => `<span class="wm-char">${c}</span>`).join('');
const chars = mark.querySelectorAll('.wm-char');

function playIntro() {
  gsap.set(chars, { yPercent: 108 });
  root.classList.add('wm-ready');   // the script works: cancel the CSS failsafe
  gsap.set('.wm-rule', { scaleX: 0 });
  gsap.set('.wm-credits', { autoAlpha: 0 });
  gsap.set('.nav-bg', { scaleX: 0 });
  gsap.set('.nav-links a', { autoAlpha: 0, y: 8 });
  gsap.set('.hero-title .line > span', { yPercent: 110 });

  return gsap.timeline({ delay: 0.1 })
    .to(chars, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.06 })
    .to('.wm-rule', { scaleX: 1, duration: 1.1, ease: 'expo.inOut' }, 0.15)
    .to('.wm-credits', { autoAlpha: 1, duration: 0.5 }, 0.7)
    .to('.wm-rule, .wm-credits', { autoAlpha: 0, duration: 0.3 }, '+=0.35')
    .add(() => {
      // measure at the moment of the flight, so it works at any viewport size
      const from = mark.getBoundingClientRect();
      const to = logo.getBoundingClientRect();
      gsap.to(mark, {
        x: to.left - from.left, y: to.top - from.top, scale: to.width / from.width,
        duration: 0.95, ease: 'expo.inOut',
        onComplete: () => { root.classList.add('is-docked'); intro.remove(); },
      });
    })
    .to('.nav-bg', { scaleX: 1, duration: 0.9, ease: 'expo.inOut' }, '<0.15')
    .to('.nav-links a', { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05 }, '>-0.2')
    .to('.hero-title .line > span', { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, '<-0.25');
}

if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  intro.remove();
  root.classList.add('is-docked');
} else {
  document.fonts.ready.then(playIntro);   // the measurements need the real font
}
</script>
```

## Variants
- **Rise inside a panel** (seen on [FORMAT](https://format.obys.agency/)): put the wordmark in a dark panel that slides up from the bottom (`y: innerHeight -> 0`, 1.2 s expo.out) while the letters build, and leave the mark pinned full width at the top instead of docking it small.
- **Icon flight from a counter** (seen on [premotio](https://premotio.com/)): run 01 under a small app icon, roll the digits away at 100, then fly the icon (not the word) to the nav slot with the same measure-and-tween code.
- **Split to the corners** (seen on [Casa Momo](https://www.casamomo.at/)): wrap each word in its own element, then tween word one to the top-left and word two to the bottom-right (`x`, `y`, `scale ~1.6`, 0.8 s power3.out) so the name frames the hero instead of docking.
- **Stretch and squash** (seen on [Grids](https://grids03.obys.agency/)): before docking, `scaleY` the mark to fill the viewport (1 -> 4, 0.8 s power4.inOut, `transform-origin: 50% 0`), hold, then squash it to a band (`scaleY 0.25`). Works best with a blocky, geometric mark.

## Accessibility and performance
- Reduced motion: the intro is removed and the logo sits in the nav from the first paint; nothing moves.
- No-JS / failure: the intro only shows under `.js`; CSS failsafes hide it and reveal the nav logo after 6 s if the script never runs.
- Screen readers: the big mark is `aria-hidden`; the nav logo is the real, focusable link.
- Mobile and touch: the dock is measured at runtime, so it lands correctly at any width. Use `clamp()` so a long name still fits on one line at 390 px.
- Performance: the flight is one element with `transform` only. Remove the intro node after it lands.

## Common mistakes
- Different type settings between the big mark and the nav logo (weight, tracking in px instead of em, kerning on one but not the other). The swap then jumps by a few pixels. Use em tracking and `font-kerning: none` on both.
- Measuring before fonts load. The fallback font has different widths, so the mark flies to the wrong spot.
- Linear or ease-out flights. A dock needs an in-out ease so it leaves gently and lands gently.
- Building letters with a fade. The mask is the point; letters should come up out of an edge.

## Pairs well with
- 01 Counter preloader: count, then dock the mark.
- 06 Line mask reveal: the hero headline uses the same masked rise as the letters.
- 34 Smart nav pill: the docked logo lives in a pill that hides and returns on scroll.
- 04 Layered curtain lift: use the curtain for later route changes, keep the dock for first load.
