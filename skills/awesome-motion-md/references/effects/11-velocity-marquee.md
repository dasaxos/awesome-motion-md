# 11 · Velocity marquee

> An endless band of big type drifts sideways, races when you scroll, and turns around when you scroll back up.

| | |
|---|---|
| Category | Text |
| Trigger | scroll |
| Intensity | medium |
| Difficulty | medium |
| Stack | GSAP (ticker, quickSetter) + Lenis; CSS keyframes for the inline word loop |
| Seen on | [SweetTape](https://sweet-tape.com/) ([SOTD Nov 17, 2026](https://www.awwwards.com/sites/sweet-tape)) · [premotio](https://premotio.com/) ([SOTD Dec 7, 2026](https://www.awwwards.com/sites/premotio)) · [Signal-A Studio](https://signal-a.studio/) ([SOTD Oct 18, 2026](https://www.awwwards.com/sites/signal-a-studio)) |
| Demo | [`demos/11-velocity-marquee.html`](../../demos/11-velocity-marquee.html) |

## What happens
1. At rest, each band drifts at a slow constant speed (about 55 to 70 px/s). Neighbouring bands run in opposite directions.
2. When you scroll down, the bands speed up in proportion to scroll speed (up to 5 to 8 times their resting speed) and lean slightly in the direction of travel (skew up to 8°).
3. When you stop, they ease back to the resting speed in about 0.4 s and keep drifting the way they were last going.
4. When you scroll up, every band slows, turns around over about 0.4 s, and races the other way.
5. The loop is seamless. The content is cloned until it covers the band twice and wraps without a visible jump.

## Use it when / skip it when
- Use it for a band between hero and content, a slogan strip, a client or press list, a footer wordmark, or a launch page that needs energy without another image.
- Use the scroll reaction when the page is long and you want scrolling itself to feel responsive.
- Skip it for important information. Moving text is hard to read, so keep the copy short and repeatable.
- Skip it if the page already has a moving hero (video, WebGL). Two loops fight for attention. For a still band, use plain type, or 09 (scroll-lit paragraph) for a statement.

## Motion values
- Resting speed: `55`–`70` px/s. Signal-A's footer wordmark loops at about 110 px/s and doesn't react to scroll.
- Scroll boost: `speed = base + |scrollVelocity| × 0.5` (px/s). SweetTape's wave text measured about 0.6 px/ms while scrolling down.
- Turnaround: the direction value lerps toward the scroll direction at `dt × 6`, about 0.4 s to reverse (SweetTape).
- Velocity smoothing: `v += (raw - v) × min(1, dt × 10)`, so short spikes don't jerk the band.
- Skew: `clamp(-8°, 8°, v × -0.004)`. Keep it subtle. It's a lean, not a smear.
- Direction memory: only update the direction when `|raw velocity| > 30` px/s, so the band keeps going the last way you scrolled.
- Inline word loop (premotio): one word width every 2.6 s, `linear`, CSS keyframes.

## Build it
One shared ticker measures scroll velocity, and each band moves its own track by `base + boost` in the current direction, wrapping by the width of one group.

### HTML
```html
<div class="marquee band" data-velocity-marquee data-speed="70">
  <div class="marquee-track">
    <div class="marquee-group">
      <span>Mono Runner</span><span class="dot"></span>
      <span>The long way home</span><span class="dot"></span>
    </div>
  </div>
</div>
<div class="marquee band band-alt" data-velocity-marquee data-speed="55" data-direction="right">
  <div class="marquee-track">
    <div class="marquee-group">
      <span>recycled knit upper</span><span class="dot"></span>
      <span>foam that comes back</span><span class="dot"></span>
    </div>
  </div>
</div>
<button class="marquee-toggle" type="button" aria-pressed="false">Pause motion</button>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js"></script>
```

### CSS
```css
:root {
  --band-bg: #ff5b1f;
  --band-ink: #111111;
  --band-alt-bg: #111111;
  --band-alt-ink: #f1eee8;
}
.marquee { overflow: hidden; white-space: nowrap; user-select: none; }
.marquee-track { display: flex; width: max-content; will-change: transform; }
.marquee-group { display: flex; align-items: center; gap: 0.4em; padding-right: 0.4em; } /* padding = gap, so the seam matches */

.band {
  background: var(--band-bg);
  color: var(--band-ink);
  font: 750 clamp(40px, 7.2vw, 120px) / 1 "Inter Tight", system-ui, sans-serif;
  letter-spacing: -0.04em;
  text-transform: uppercase;
  padding: 0.16em 0 0.12em;
}
.band-alt { background: var(--band-alt-bg); color: var(--band-alt-ink); font-family: "Instrument Serif", Georgia, serif; font-weight: 400; font-style: italic; text-transform: none; }
.dot { width: 0.22em; height: 0.22em; border-radius: 50%; background: currentColor; }

/* If a grid or flex parent holds the bands, let it shrink, or the track's max-content width stretches the page */
.band-parent { min-width: 0; }

html.lenis, html.lenis body { height: auto; }
```

### JS
```js
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

// Shared scroll velocity in px/s. Reading scrollY works with or without Lenis.
const scroll = { v: 0, dir: 1, lastY: scrollY };
gsap.ticker.add((time, dtMs) => {
  const dt = Math.max(dtMs, 1) / 1000;
  const raw = (scrollY - scroll.lastY) / dt;
  scroll.lastY = scrollY;
  scroll.v += (raw - scroll.v) * Math.min(1, dt * 10);
  if (Math.abs(raw) > 30) scroll.dir = Math.sign(raw); // remember the last direction
});

let paused = reduceMotion;

function initVelocityMarquee(row) {
  const track = row.querySelector('.marquee-track');
  const group = track.querySelector('.marquee-group');
  const base = parseFloat(row.dataset.speed) || 60;
  const sign = row.dataset.direction === 'right' ? 1 : -1;
  let groupW = 0, x = 0, dir = 1;

  function fill() { // clone until the track covers the row plus one group
    track.querySelectorAll('[data-clone]').forEach((n) => n.remove());
    groupW = group.offsetWidth;
    const copies = Math.ceil(row.offsetWidth / groupW) + 1;
    for (let i = 0; i < copies; i++) {
      const c = group.cloneNode(true);
      c.dataset.clone = '';
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    }
  }
  fill();
  addEventListener('resize', () => { clearTimeout(fill.t); fill.t = setTimeout(fill, 200); });

  const setX = gsap.quickSetter(track, 'x', 'px');
  const setSkew = gsap.quickSetter(track, 'skewX', 'deg');

  gsap.ticker.add((time, dtMs) => {
    if (paused) return;
    const dt = Math.min(dtMs, 50) / 1000;
    dir += (scroll.dir - dir) * Math.min(1, dt * 6);          // ~0.4 s turnaround
    const speed = (base + Math.abs(scroll.v) * 0.5) * dir * sign;
    x = gsap.utils.wrap(-groupW, 0, x + speed * dt);
    setX(x);
    setSkew(gsap.utils.clamp(-8, 8, scroll.v * -0.004 * sign));
  });
}

document.fonts.ready.then(() => {
  document.querySelectorAll('[data-velocity-marquee]').forEach(initVelocityMarquee);
});

// A pause control: auto-moving content needs one (WCAG 2.2.2)
const toggle = document.querySelector('.marquee-toggle');
function setPaused(p) {
  paused = p;
  toggle.textContent = p ? 'Play motion' : 'Pause motion';
  toggle.setAttribute('aria-pressed', String(p));
}
setPaused(paused);
toggle.addEventListener('click', () => setPaused(!paused));
```

## Variants
- **Wave tape** (seen on [SweetTape](https://sweet-tape.com/)): draw one wavy `<path>` twice, once with a thick stroke as the tape and once as a `<textPath>`. Repeat the phrase about 6 times, measure one copy with `getComputedTextLength()` before repeating, then on each tick `offset = wrap(0, phraseLen, offset + (base + |v| × 0.45) × dir × dt)` and `textPath.setAttribute('startOffset', -offset)`. Make the path extend about half a screen past both edges.
- **Inline word loop** (seen on [premotio](https://premotio.com/)): a word inside a headline loops in its own clipped box. Markup: `<span class="word-loop" aria-label="move"><span class="sizer">move</span><span class="loop" aria-hidden="true"><span>move</span><span>move</span></span></span>`. CSS: `.word-loop{position:relative;display:inline-block;overflow:hidden}.sizer{visibility:hidden}.loop{position:absolute;inset:0 auto auto 0;display:flex;animation:loop 2.6s linear infinite}.loop span{padding-right:.25em}@keyframes loop{to{transform:translateX(-50%)}}`.
- **Constant footer wordmark** (seen on [Signal-A Studio](https://signal-a.studio/)): skip the scroll boost and alternate type styles per item (condensed serif, italic, heavy grotesk, mono). Pure CSS works too: two copies and `@keyframes { to { transform: translateX(-50%) } }` over about 20 s.
- **Crossed tapes**: rotate two bands in opposite directions (`-3deg` and `1deg`) and give them negative side margins (`margin: 0 -4vw`) so the rotated ends never show a gap.
- **Hover brake**: on `pointerenter`, tween a `hoverScale` from 1 to 0.2 and multiply it into `speed`, so people can read the band.

## Accessibility and performance
- Reduced motion: the bands start paused and the word loop's animation is off. The text stays in place, fully readable, and a "Play motion" button lets people opt in.
- Pause control: anything that moves on its own for more than 5 s needs a way to stop it (WCAG 2.2.2). Keep the toggle visible and keyboard-reachable.
- No-JS / failure: the first group is plain inline text, so without JS it's a static, readable band. Clones are added by JS and marked `aria-hidden="true"`, so screen readers read the phrase once.
- Mobile and touch: the same code works with touch scrolling (Lenis or native). Lower the font size so a phrase fits about one and a half screens. On very slow devices, cap the boost (`Math.min(|v| × 0.5, 900)`).
- Performance: transforms only (`x` and `skewX` through `quickSetter`), one ticker callback per band, no layout reads per frame. `getComputedTextLength` and `offsetWidth` are read only on init and resize. Pause bands that are off-screen with an IntersectionObserver if you have more than three.

## Common mistakes
- Tweening the track with a long `repeat: -1` tween and changing `timeScale` on scroll. That works until the direction flips, then it stutters. Integrate position yourself each tick.
- Not cloning enough copies. On wide screens the end of the track slides into view. Clone until the track covers `row width + group width`.
- A mismatched seam (gap between groups different from the gap inside a group), which causes a visible hitch every loop.
- Snapping direction instantly on scroll reversal. Lerp it, because the slow-down and turnaround is the nice part.
- Forgetting `min-width: 0` on a grid or flex parent. The track's `max-content` width blows up the layout and rotated bands pivot around a point far off-screen.

## Pairs well with
- 10 (proximity variable font): expressive type in the hero, then type in motion lower down.
- 39 (physics letters): SweetTape follows its wave tape with a physics footer, playful from band to bottom.
- 18 (footer reveal): end the page on a slow constant wordmark marquee inside the revealed footer.
- 12 (media grows to full-bleed): a marquee band is a good breather right after a full-screen media moment.
