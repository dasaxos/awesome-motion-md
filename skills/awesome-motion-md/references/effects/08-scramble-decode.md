# 08 · Scramble decode

> Text resolves left to right out of flickering random glyphs: the hero decodes on load, and project titles type themselves in when you hover a row.

| | |
|---|---|
| Category | Text |
| Trigger | load / hover |
| Intensity | medium |
| Difficulty | easy |
| Stack | Vanilla JS (no library); GSAP ScrambleTextPlugin as an alternative |
| Seen on | [Signal-A Studio](https://signal-a.studio/) ([SOTD Oct 18, 2026](https://www.awwwards.com/sites/signal-a-studio)) · [TRIONN](https://trionn.com/) ([SOTD Jul 27, 2026](https://www.awwwards.com/sites/trionn-2)) |
| Demo | [`demos/08-scramble-decode.html`](../../demos/08-scramble-decode.html) |

## What happens
1. Load: the eyebrow, the hero statement and the sub-copy start empty and all decode at once. Each block types itself in at ~18 ms per character with a short tail of 5 random glyphs (in the accent colour) running ahead of the resolved text. About 1.5 to 2 s, with no movement or fade.
2. The project list shows only small mono metadata. Hover a row: its big title types in at ~70 ms per character, each new position flickering through 1 or 2 random glyphs before it locks (a 9-letter title takes ~0.6 s).
3. At the same moment the row's small labels are fully replaced by random glyphs of the same length and resolve left to right in ~0.4 s.
4. Leave the row and the title disappears instantly. Hover a nav link and its label rescrambles.
5. Glyphs change every ~30 ms, not every frame, so the noise reads as flicker rather than a blur.

## Use it when / skip it when
- Use it for tech, software, security, data, music and fashion brands, and for dense tables and indexes that need to feel alive at no layout cost.
- Use it on short strings: titles, labels, nav links, a hero statement of one or two sentences.
- Skip it for long paragraphs (it turns into noise), for calm or warm brands, and for numbers people need to read fast. Use 07 (blur-in words) for a softer entrance or 06 (line mask reveal) for headlines.

## Motion values
- Glyph refresh: every 30 ms (Signal-A Studio: a new glyph every ~16 to 35 ms).
- Hover title, type-in mode: 70 ms per resolved character, 350 ms minimum (Signal-A: ~70 ms per char; a 6-letter name in ~0.4 to 0.5 s), noise tail of 2 glyphs.
- Hover labels, rescramble mode: 300 to 450 ms total regardless of length (Signal-A: ~0.4 s for 6 to 12 characters).
- Load decode: 18 ms per character, capped at 2.2 s, tail of 5 glyphs; all blocks start together (Signal-A: ~1.5 to 3 s).
- Ease: linear, left to right. No transforms, no opacity.
- Glyph set: capitals, digits and symbols `{ } [ ] < > / \ | ~ # @ $ % & * + = ? !`. Spaces stay spaces, so word shapes hold.

## Build it
Each scrambled element gets two layers: a transparent "ghost" with the real text (it holds the layout and stays readable to screen readers) and an `aria-hidden` live layer on top that shows the noise. One function, two modes.

### HTML
```html
<section class="hero">
  <p class="eyebrow" data-scramble="load">Software studio · Rotterdam · Est. 2018</p>
  <h1 data-scramble="load">We write software for machines that measure things.</h1>
</section>

<nav><a href="/work" data-scramble="hover">Work</a><a href="/studio" data-scramble="hover">Studio</a></nav>

<section class="rows">
  <a class="row" href="/work/tidewatch">
    <span class="row-title" data-scramble="title">Tidewatch</span>
    <span class="meta" data-scramble="label">Port of Velde</span>
    <span class="meta" data-scramble="label">2026</span>
  </a>
</section>
```

### CSS
```css
:root { --bg: #0e0e10; --fg: #f1eee8; --scr-noise: #ff5b1f; }
body { background: var(--bg); color: var(--fg); }

.scr { position: relative; }
.scr-ghost { color: transparent; }                    /* real text: layout + accessibility */
.scr-live { position: absolute; left: 0; top: 0; right: 0; white-space: pre-wrap; }
.scr-live .noise { color: var(--scr-noise); }          /* unresolved glyphs */

.row { display: grid; grid-template-columns: 1fr 220px 60px; align-items: center; height: 80px; }
.row-title { font-size: clamp(28px, 3.6vw, 54px); line-height: 1; white-space: nowrap; }
.meta { font: 12px/1 ui-monospace, monospace; text-transform: uppercase; }   /* mono: no width jitter */
```

### JS
```html
<script>
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789{}[]<>/\\|~#@$%&*+=?!';
const randomGlyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
const escape = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function prepare(el) {
  if (el._scr) return el._scr;
  const text = el.textContent;
  el.textContent = '';
  const ghost = Object.assign(document.createElement('span'), { className: 'scr-ghost', textContent: text });
  const live = Object.assign(document.createElement('span'), { className: 'scr-live' });
  live.setAttribute('aria-hidden', 'true');
  el.classList.add('scr');
  if (getComputedStyle(el).display === 'inline') el.style.display = 'inline-block';   // links and spans need a box
  el.append(ghost, live);
  return (el._scr = { text, live, raf: 0 });
}

// mode 'type': resolved text + a short noise tail.  mode 'rescramble': resolved text + noise for the rest.
function scramble(el, { mode = 'rescramble', perChar = 60, min = 350, max = 1800, tail = 2, swapEvery = 30 } = {}) {
  const s = prepare(el);
  cancelAnimationFrame(s.raf);
  if (reduce) { s.live.textContent = s.text; return; }
  const { text, live } = s;
  const duration = Math.min(max, Math.max(min, text.length * perChar));
  const start = performance.now();
  let noise = '', lastSwap = 0;
  (function frame(now = performance.now()) {
    const p = Math.min(1, (now - start) / duration);
    const done = Math.floor(p * text.length);
    const rest = mode === 'type' ? Math.min(tail, text.length - done) : text.length - done;
    if (now - lastSwap > swapEvery) {
      lastSwap = now;
      noise = [...text.slice(done, done + rest)].map((c) => (c === ' ' ? ' ' : randomGlyph())).join('');
    }
    live.innerHTML = escape(text.slice(0, done)) + `<span class="noise">${escape(noise.slice(0, rest))}</span>`;
    if (p < 1) s.raf = requestAnimationFrame(frame);
    else live.textContent = text;
  })();
}
const clear = (el) => { const s = prepare(el); cancelAnimationFrame(s.raf); s.live.textContent = ''; };
const show = (el) => { const s = prepare(el); cancelAnimationFrame(s.raf); s.live.textContent = s.text; };

// load: every tagged block decodes at once
const loadEls = [...document.querySelectorAll('[data-scramble="load"]')];
loadEls.forEach(prepare);   // empties them right away, before first paint if this script is inline
document.fonts.ready.then(() =>
  loadEls.forEach((el) => scramble(el, { mode: 'type', perChar: 18, tail: 5, max: 2200 })));

// small links: rescramble on hover
document.querySelectorAll('[data-scramble="hover"]').forEach((el) => {
  show(el);
  el.addEventListener('mouseenter', () => scramble(el, { perChar: 70 }));
});

// rows: the title types in, the labels rescramble; touch screens just show the titles
document.querySelectorAll('.row').forEach((row) => {
  const title = row.querySelector('[data-scramble="title"]');
  const labels = row.querySelectorAll('[data-scramble="label"]');
  labels.forEach(show);
  if (touch) return show(title);
  clear(title);
  const enter = () => {
    scramble(title, { mode: 'type', perChar: 70 });
    labels.forEach((l) => scramble(l, { perChar: 32, min: 300, max: 450 }));
  };
  row.addEventListener('mouseenter', enter);
  row.addEventListener('focus', enter);              // keyboard users get the same reveal
  row.addEventListener('mouseleave', () => clear(title));
  row.addEventListener('blur', () => clear(title));
});
</script>
```

## Variants
- **A different typeface per title** (seen on [Signal-A Studio](https://signal-a.studio/)): give each row's title its own family (mono, editorial serif, heavy grotesk). The decode then reveals each project's voice. Keep the labels in one mono font.
- **GSAP ScrambleTextPlugin** (one-liner if GSAP is already on the page): `gsap.to(el, { duration: 0.6, scrambleText: { text: el.dataset.text, chars: 'XO#@%&', revealDelay: 0.1, speed: 0.6 } })`. Less control over the type-in tail, but zero custom code.
- **Decode on scroll into view**: run the load mode from an `IntersectionObserver` (`threshold: 0.6`, unobserve after the first run) for section labels further down.
- **Blur-decode word swap** (seen on [TRIONN](https://trionn.com/)): a calmer cousin: instead of glyph noise, the letters of one headline word blur out and back in random order. See the variant in 07.

## Accessibility and performance
- Reduced motion: `scramble()` writes the final text immediately; hover still reveals the titles, just without noise.
- No-JS / failure: the text is plain HTML; the ghost and live layers only exist after the script runs. Row titles are visible without JS.
- Screen readers: they read the transparent ghost, never the noise layer (`aria-hidden`). Rows are real links and decode on `focus` too.
- Mobile and touch: there is no hover, so titles are shown from the start (`(hover: none)`). Load decode still runs.
- Performance: one `requestAnimationFrame` loop per active element, writing a short string. Glyphs refresh every 30 ms, and the loop stops when the text resolves. Use a monospace font for anything that rescrambles in place; proportional glyphs change width and make the line jitter.

## Common mistakes
- Swapping glyphs on every frame. At 60 or 120 fps it becomes grey noise. Throttle to ~30 ms.
- Replacing `textContent` of the real element. Screen readers and copy-paste pick up garbage, and the block reflows as the text grows. Use a ghost plus a live layer.
- Scrambling paragraphs. Keep it to strings under ~20 characters on hover, and one or two sentences on load.
- Randomising spaces. Word shapes vanish and the line rewraps on every tick.
- No cancel on re-enter. Fast mouse passes start a second loop on top of the first; always `cancelAnimationFrame` before starting.

## Pairs well with
- 29 List hover preview: the title decodes while an image follows the cursor.
- 28 Cursor with a label: a mono cursor label fits the same technical voice.
- 01 Counter preloader: a decoding status line under the counter.
- 33 Infinite focus menu: decode the row that lands on the focus line.
