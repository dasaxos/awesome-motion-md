# 07 · Blur-in words

> Words (or characters) come into focus from a soft blur while they fade in, left to right, like a lens pulling focus.

| | |
|---|---|
| Category | Text |
| Trigger | load / scroll |
| Intensity | subtle |
| Difficulty | easy |
| Stack | GSAP + SplitText + ScrollTrigger (Lenis optional) |
| Seen on | [Pensatori Irrazionali](https://pensatori-irrazionali.com/) ([SOTD Sep 20, 2026](https://www.awwwards.com/sites/pensatori-irrazionali)) · [premotio](https://premotio.com/) ([SOTD Dec 7, 2026](https://www.awwwards.com/sites/premotio)) · [TRIONN](https://trionn.com/) ([SOTD Jul 27, 2026](https://www.awwwards.com/sites/trionn-2)) |
| Demo | [`demos/07-blur-in-words.html`](../../demos/07-blur-in-words.html) |

## What happens
1. Hero heading, on load: characters start invisible, blurred 8 px and 0.3 em low. They resolve left to right, each over 0.7 s, 30 ms apart, so mid-reveal the word is crisp on the left and soft on the right.
2. The paragraph under it follows 0.9 s later, word by word: blur 10 px to 0 and opacity 0 to 1, no movement, 20 ms apart. A 20-word sentence resolves in about 1.3 s.
3. Further down, each statement paragraph does the same when its top reaches 82% of the viewport.
4. Rows and labels use a smaller blur (8 px) with a 24 px rise, staggered 50 ms.
5. When an element is sharp, its `filter` is removed so nothing stays on a filter layer.

## Use it when / skip it when
- Use it on light, calm, premium pages (hotels, skincare, architecture, editorial) for headings and short paragraphs.
- Use the per-character version for one hero heading, the per-word version for statements up to ~40 words.
- Skip it on long body text, dense UI, and low-end mobile-heavy audiences (blur is expensive). Use 06 (line mask reveal) for a crisper, cheaper entrance, or 08 (scramble decode) for a technical voice.

## Motion values
- Per word (Pensatori Irrazionali, measured): `filter: blur(10px) -> blur(0)`, `opacity 0 -> 1`, no movement, 0.87 s, `power2.out` (CSS `cubic-bezier(0.33, 1, 0.68, 1)`), stagger 0.02 s.
- Per character (premotio): `blur(8px) -> 0`, `opacity 0 -> 1`, `yPercent 30 -> 0` (about 0.3 em), 0.7 s, `power3.out` (CSS `cubic-bezier(0.25, 1, 0.5, 1)`), stagger 0.03 s.
- Rows and labels (Pensatori Irrazionali): `blur(8px)` plus `y: 24 -> 0` (2 to 50 px on the site), 0.8 s power2.out, stagger 0.05 s.
- Word swap (TRIONN): out 0.5 s `power2.in`, in 0.7 s `power3.out`, blur 8 px, `stagger: { each: 0.04, from: 'random' }`, a new word every ~2.8 s.
- Trigger: `start: 'top 82%'`, once.

## Build it
SplitText splits after fonts load; each element picks words or characters with a data attribute. The end state clears the filter.

### HTML
```html
<section class="hero">
  <h1 data-blur="chars">Fourteen rooms for nothing.</h1>
  <p data-blur="words">A small hotel above the lake. No televisions, thick walls and breakfast until noon.</p>
</section>
<section class="statement">
  <p data-blur="words">We took the clocks out of the rooms in 2019. Guests still ask what time breakfast ends.</p>
</section>
```

### CSS
```css
:root { --ink: #111; --paper: #f1eee8; }
.js [data-blur] { visibility: hidden; animation: blur-failsafe 0s 3s forwards; }
@keyframes blur-failsafe { to { visibility: visible; } }   /* script failed? show the text anyway */
.blur-char { display: inline-block; }                       /* chars need a box to move */
```

### JS
```html
<script>document.documentElement.classList.add('js');</script> <!-- in <head> -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/SplitText.min.js"></script>
<script>
gsap.registerPlugin(ScrollTrigger, SplitText);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// sharp end state; clearProps drops the filter once the tween is done
const SHARP = { filter: 'blur(0px)', opacity: 1, yPercent: 0, clearProps: 'filter' };
const onScroll = (el) => (el.closest('.hero') ? {} :
  { scrollTrigger: { trigger: el, start: 'top 82%', once: true } });

const builders = {
  chars: (el) => SplitText.create(el, {
    type: 'words,chars',                      // words keep characters from breaking across lines
    charsClass: 'blur-char',
    autoSplit: true,
    onSplit: (self) => gsap.fromTo(self.chars,
      { filter: 'blur(8px)', opacity: 0, yPercent: 30 },
      { ...SHARP, duration: 0.7, ease: 'power3.out', stagger: 0.03, ...onScroll(el) }),
  }),
  words: (el) => SplitText.create(el, {
    type: 'words',
    autoSplit: true,
    onSplit: (self) => gsap.fromTo(self.words,
      { filter: 'blur(10px)', opacity: 0 },
      { ...SHARP, duration: 0.87, ease: 'power2.out', stagger: 0.02,
        delay: el.closest('.hero') ? 0.9 : 0, ...onScroll(el) }),
  }),
};

document.fonts.ready.then(() => {
  document.querySelectorAll('[data-blur]').forEach((el) => {
    gsap.set(el, { visibility: 'visible' });
    if (!reduce) builders[el.dataset.blur](el);
  });
});
</script>
```

## Variants
- **One word that swaps** (seen on [TRIONN](https://trionn.com/)): keep the sentence still and cycle its last word. Letters blur out in random order, then the next word's letters blur in in random order.
  ```js
  const swap = document.querySelector('.swap');           // <span class="swap">nothing.</span>
  const WORDS = ['nothing.', 'reading.', 'the view.'];
  let i = 0;
  const letters = (w) => { swap.innerHTML = [...w].map((c) =>
    `<span class="blur-char">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); return swap.children; };
  setInterval(async () => {
    await gsap.to(swap.children, { filter: 'blur(8px)', opacity: 0, duration: 0.5, ease: 'power2.in',
      stagger: { each: 0.04, from: 'random' } });
    i = (i + 1) % WORDS.length;
    gsap.fromTo(letters(WORDS[i]), { filter: 'blur(8px)', opacity: 0 },
      { filter: 'blur(0px)', opacity: 1, duration: 0.7, ease: 'power3.out',
        stagger: { each: 0.045, from: 'random' }, clearProps: 'filter' });
  }, 2800);
  ```
  Give the swapping span `aria-hidden="true"` and keep a static version of the sentence for screen readers, or the live changes are noise.
- **Rows and labels with a lift** (seen on [Pensatori Irrazionali](https://pensatori-irrazionali.com/)): no split; animate each row element with `{ filter: 'blur(8px)', opacity: 0, y: 24 }` to sharp, stagger 0.05 s.
- **Focus pull on the hero image**: `gsap.fromTo(img, { filter: 'blur(24px)', scale: 1.08 }, { filter: 'blur(0px)', scale: 1, duration: 1.6, ease: 'power2.out', clearProps: 'filter' })`. One image, once.

## Accessibility and performance
- Reduced motion: nothing is split and nothing animates; text is visible immediately. Stop the word swap too (show the first word).
- No-JS / failure: text is only hidden under `.js`, and a CSS animation reveals it after 3 s if the script never runs.
- Screen readers: SplitText labels the split element with its original text, so it is read normally.
- Mobile and touch: works unchanged, but blur is the most expensive filter. On phones keep per-character blur to one short heading and per-word blur to paragraphs under ~40 words; or drop the blur to 6 px.
- Performance: `filter: blur()` repaints every frame for every split piece; that's why the stagger is short (the whole block finishes in ~1.3 s) and `clearProps: 'filter'` removes it at the end. Never leave a resting `blur(0px)` on hundreds of spans.

## Common mistakes
- Blurring a whole long article. It's expensive and reads as a loading glitch. Headings and short statements only.
- Using `gsap.from({ filter: 'blur(10px)' })` with no explicit end. The computed end value is `none`, which GSAP can't interpolate; use `fromTo` with `blur(0px)`.
- A slow stagger on many words (0.1 s per word on a 30-word paragraph = 3 s). Keep per-word stagger at 0.02 s.
- Adding a big rise to per-word blur. The Pensatori version has no movement; the blur alone is the effect, and movement plus blur looks like a cheap slide-in.
- Splitting by characters without `words`: characters break mid-word at line ends.

## Pairs well with
- 06 Line mask reveal: masked display headline, blurred supporting paragraph.
- 09 Scroll-lit paragraph: blur in the opening line, then light the long statement with scroll.
- 04 Layered curtain lift: the hero blurs into focus as the curtain clears.
- 28 Cursor with a label: a soft cursor fits the same calm voice.
