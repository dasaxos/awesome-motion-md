# 02 · Kinetic word intro

> Huge single words hard-cut one after another over black and full-bleed footage, like a film title sequence, then the last frame becomes the hero.

| | |
|---|---|
| Category | Loading and intro |
| Trigger | load |
| Intensity | signature |
| Difficulty | easy |
| Stack | GSAP (core) |
| Seen on | [Kiss Branding](https://kissbranding.co.uk/) ([SOTD Dec 3, 2026](https://www.awwwards.com/sites/kiss-branding)) · [PSP Production](https://productionportugal.com/) ([SOTD Nov 18, 2026](https://www.awwwards.com/sites/psp-production)) · [Wolverine Worldwide](https://www.wolverineworldwide.com/) ([SOTD Jun 24, 2026](https://www.awwwards.com/sites/wolverine-worldwide)) |
| Demo | [`demos/02-kinetic-word-intro.html`](../../demos/02-kinetic-word-intro.html) |

## What happens
1. Black screen. A small serif label ("made for") appears in the centre.
2. Every 0.42 s the frame hard-cuts: a giant uppercase word that fills ~88% of the width ("MILES"), sometimes over a full-bleed image, sometimes on black ("NOT").
3. Each word punches in from scale 1.1 to 1 over ~0.7 s (expo.out) and each image drifts from 1.12 to 1, so every cut lands with energy but never cross-fades.
4. A small label can sit across the middle of a giant word; `mix-blend-mode: difference` inverts it where it crosses the letters.
5. The last frame uses the hero's own image. Its word lifts away (0.45 s), the overlay disappears and the hero headline rises out of line masks over the same picture. Total: about 4 s.

## Use it when / skip it when
- Use it for launches, campaigns, film and fashion brands, event sites: anywhere a 3 to 5 word manifesto is the message.
- Use it when you have strong imagery and a short line that reads well one word at a time.
- Skip it for repeat visitors (play once per session), for SaaS and shops, and for anything with more than ~8 beats. Use 06 (line mask reveal) for a calm headline entrance or 03 (wordmark build and dock) to lead with the logo.

## Motion values
- Beat: 0.42 s per word (Kiss Branding swaps words every ~0.4 to 0.7 s). That is about 2.4 cuts per second, under the 3 flashes per second accessibility limit.
- Word punch-in: `scale 1.1 -> 1`, `yPercent 6 -> 0`, duration 1.6 x beat (~0.67 s), `expo.out` (CSS `cubic-bezier(0.16, 1, 0.3, 1)`).
- Image drift: `scale 1.12 -> 1`, 3 x beat, `power2.out`.
- Word size: fit to 88% of the viewport width, capped at ~46% of the viewport height (Kiss Branding's giant words sit at ~15% of the height in a condensed face; with a wide grotesk, fill the width instead).
- Settle: last word `yPercent -30` and fade, 0.45 s `power3.in`; hero lines `yPercent 110 -> 0`, 1.1 s expo.out, stagger 0.09 s (Wolverine Worldwide's lines take ~0.6 s each).
- Whole sequence: 3.5 to 5 s. Wolverine keeps its build under ~5 s; Kiss runs a baked 8.5 s film, which is the upper limit.

## Build it
One absolutely positioned frame per beat; a GSAP timeline toggles them with `set` calls (hard cuts) and adds a short punch-in to each.

### HTML
```html
<div class="kw" aria-hidden="true">
  <div class="kw-frame"><span class="kw-label">made for</span></div>
  <div class="kw-frame"><img src="frame-1.jpg" alt=""><p class="kw-word">Miles</p></div>
  <div class="kw-frame"><p class="kw-word">not</p></div>
  <div class="kw-frame"><img src="frame-2.jpg" alt=""><p class="kw-word">Minutes</p></div>
  <div class="kw-frame"><img src="hero.jpg" alt=""><p class="kw-word">Runner</p></div>
  <button class="kw-skip" type="button">Skip intro</button>
</div>

<section class="hero">
  <img class="hero-bg" src="hero.jpg" alt="">
  <h1 class="hero-title">
    <span class="line"><span>Built for the</span></span>
    <span class="line"><span>long way home.</span></span>
  </h1>
</section>
```

### CSS
```css
:root { --kw-bg: #0e0e10; --kw-fg: #f1eee8; }
.kw {
  position: fixed; inset: 0; z-index: 100; overflow: hidden;
  display: none; background: var(--kw-bg); color: var(--kw-fg);
}
.js .kw { display: block; animation: kw-failsafe 0s 6s forwards; }
.js .kw.is-ready { animation: none; }
@keyframes kw-failsafe { to { visibility: hidden; } }

.kw-frame { position: absolute; inset: 0; display: grid; place-items: center; visibility: hidden; }
.kw-frame img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: brightness(.8); }
.kw-word {
  position: relative; margin: 0;
  font-weight: 800; letter-spacing: -0.055em; line-height: 0.8;
  text-transform: uppercase; white-space: nowrap;
}
.kw-label {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  font-family: Georgia, serif; font-style: italic; font-size: clamp(22px, 2.6vw, 38px);
  mix-blend-mode: difference;                      /* inverts where it crosses a word */
}
.kw-skip { position: absolute; right: 4vw; top: 24px; z-index: 2; color: inherit; background: none;
  border: 1px solid currentColor; border-radius: 99px; padding: 8px 13px; cursor: pointer; }

.hero { position: relative; height: 100vh; overflow: hidden; color: var(--kw-fg); }
.hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: brightness(.8); }
.hero-title { position: absolute; left: 4vw; bottom: 6vh; margin: 0; }
.line { display: block; overflow: hidden; }
.line > span { display: block; }
```

### JS
```html
<script>document.documentElement.classList.add('js');</script> <!-- in <head> -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script>
const intro = document.querySelector('.kw');
const frames = [...intro.querySelectorAll('.kw-frame')];
const BEAT = 0.42;

function fitWords() {
  intro.querySelectorAll('.kw-word').forEach((w) => {
    w.style.fontSize = '100px';
    const k = (innerWidth * 0.88) / w.scrollWidth;
    w.style.fontSize = Math.min(100 * k, (innerHeight * 0.46) / 0.8) + 'px';
  });
}

function playIntro() {
  fitWords();
  const tl = gsap.timeline();
  intro.classList.add('is-ready');   // the script works: cancel the CSS failsafe
  tl.set(frames, { autoAlpha: 0 })
    .set('.hero-title .line > span', { yPercent: 110 });
  frames.forEach((frame, i) => {
    const at = 0.15 + i * BEAT;
    const word = frame.querySelector('.kw-word');
    const img = frame.querySelector('img');
    tl.set(frame, { autoAlpha: 1 }, at);
    if (i > 0) tl.set(frames[i - 1], { autoAlpha: 0 }, at);
    if (word) tl.fromTo(word, { scale: 1.1, yPercent: 6 }, { scale: 1, yPercent: 0, duration: BEAT * 1.6, ease: 'expo.out' }, at);
    if (img) tl.fromTo(img, { scale: 1.12 }, { scale: 1, duration: BEAT * 3, ease: 'power2.out' }, at);
  });
  const last = frames[frames.length - 1];
  tl.to(last.querySelector('.kw-word'), { yPercent: -30, autoAlpha: 0, duration: 0.45, ease: 'power3.in' }, '+=0.35')
    .set(intro, { display: 'none' })
    .to('.hero-title .line > span', { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09 });
  intro.querySelector('.kw-skip').addEventListener('click', () => tl.progress(1));
  return tl;
}

const seen = sessionStorage.getItem('intro-seen');
if (matchMedia('(prefers-reduced-motion: reduce)').matches || seen) {
  intro.remove();
} else {
  sessionStorage.setItem('intro-seen', '1');
  document.fonts.ready.then(playIntro);   // measure words with the real font
}
</script>
```

## Variants
- **Difference-blended giant words** (seen on [Kiss Branding](https://kissbranding.co.uk/)): put `mix-blend-mode: difference` on `.kw-word` too, so paper-white type turns into the inverse of the footage (white on pink becomes cyan). Loud; pick images whose inverse still looks good.
- **Words that accumulate** (seen on [Kiss Branding](https://kissbranding.co.uk/)): "BRANDS", "BRANDS THAT", "BRANDS THAT KISS". Make each frame contain the previous words plus one, and drop the punch-in on the words that stay so only the new word moves.
- **Lines synced to video cuts** (seen on [Wolverine Worldwide](https://www.wolverineworldwide.com/)): one background `<video>`, three headline lines that rise through masks at the clip's cut times. Drive the timeline from `video.currentTime` (`gsap.ticker.add(() => tl.time(video.currentTime))`) and fade a white veil from 0.8 to 0 over the first seconds.
- **Baked film** (seen on [Kiss Branding](https://kissbranding.co.uk/)): render the sequence as an MP4, play it full-screen, swap to the loop video on `ended`. Pixel-perfect and cheap, but the words are not text, so keep the real headline in the DOM.

## Accessibility and performance
- Reduced motion: the overlay is removed and the hero shows at once. Hard cuts are exactly what vestibular and photosensitive users ask to avoid.
- Flashing: keep cuts at or below 3 per second (beat 0.33 s minimum) and avoid full-screen black and white alternation; 0.42 s beats over mid-tone images are safe.
- No-JS / failure: the overlay only shows under `.js`, and a CSS animation hides it after 6 s if the script never runs.
- Screen readers: the overlay is `aria-hidden`; the real headline is in the hero. Always give a visible Skip button and make it the first focusable element.
- Mobile and touch: words refit on resize; portrait screens get taller words because the height cap is relative. Preload frame images (`<link rel="preload" as="image">`) or the first cuts land on empty frames.
- Performance: only `transform`, `opacity` and `visibility` change. Remove the overlay after the settle.

## Common mistakes
- Cross-fading between words. The cut is the point; fades turn a title sequence into a slideshow.
- Words of very different sizes because each is set to the same font-size. Fit each word to the width.
- More than ~8 beats or over 5 s. People came for the site; offer Skip and remember they've seen it.
- Forgetting the hand-off. If the last frame doesn't match the hero (same image, same colour), the end feels like a second page load.

## Pairs well with
- 06 Line mask reveal: the hero headline enters with the same masked rise.
- 11 Velocity marquee: carry the same giant uppercase words into a scrolling band below the hero.
- 05 Zoom through the type: end the sequence by diving through a letter of the last word.
- 34 Smart nav pill: bring the nav in only after the intro settles.
