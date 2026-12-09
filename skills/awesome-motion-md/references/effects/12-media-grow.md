# 12 · Media grows to full-bleed

> A small image sitting inline in the headline grows, as you scroll, until it fills the whole screen, and then a line of copy rises over it.

| | |
|---|---|
| Category | Scroll |
| Trigger | scroll |
| Intensity | signature |
| Difficulty | medium |
| Stack | GSAP + ScrollTrigger (pin + scrub), Lenis |
| Seen on | [LxL Creative](https://www.lxlcreative.co.uk/) ([SOTD Sep 17, 2026](https://www.awwwards.com/sites/lxl-creative)) · [Serotoninn](https://serotoninn.com/) ([SOTD Aug 4, 2026](https://www.awwwards.com/sites/serotoninn)) · [Spyker Cars](https://www.spykercars.com/) ([SOTD Oct 30, 2026](https://www.awwwards.com/sites/spyker-cars)) · [Casa Momo](https://www.casamomo.at/) ([SOTD Dec 2, 2026](https://www.awwwards.com/sites/casa-momo)) |
| Demo | [`demos/12-media-grow.html`](../../demos/12-media-grow.html) |

## What happens
1. The hero is a big headline with a small rounded image set into one line, like a word ("Rooms that / [image] follow / the light.").
2. Scrolling pins the hero. The image's frame grows from its inline box toward the edges of the screen while its corner radius eases to 0. The picture inside scales from "fits the small box" to "fits the screen", so you always see the whole image, not a crop that gets bigger.
3. As it grows, the line above drifts up and the line below drifts down, both fading. The image's own line is covered by the frame.
4. At about 85% of the pin the image is full-bleed. A dark gradient fades in and a two-line statement rises from masks over it (100 ms apart), with small project labels.
5. The pin releases and the page continues. Scrolling back plays it all in reverse.

## Use it when / skip it when
- Use it for a hero with a showreel or key image, a case study opener, a product reveal, or anywhere one picture should become the page.
- Use it when you want the visitor to choose when the picture "opens", so it feels earned, not dumped.
- Skip it when the image is weak or busy at small size. The inline box has to read as a picture, not a smudge.
- Skip it on pages that already pin several sections. For a lighter touch use the reverse shrink variant, or 13 (hole-punch portal) at the end of a chapter.

## Motion values
- Pin length: `end: '+=180%'` (LxL pins a similar grow for about one and a half to two screens).
- Grow: `duration: 1` of a timeline about 1.35 long, `ease: 'power2.inOut'` (`cubic-bezier(0.45, 0, 0.55, 1)`) inside the scrub, so the start is gentle and it lands softly.
- Start box: about 1.55em × 0.74em of the headline font (around 20% of the viewport width at desktop, as on LxL), radius 0.14em.
- End: `inset(0 round 0)`. Casa Momo's version goes radius 50% → 16 px → 0.
- Surrounding lines: `yPercent: ±60`, `opacity: 0` over the first 60% of the grow.
- Overlay copy: shade `opacity 0 → 1` from 0.85, lines `yPercent: 110 → 0`, `stagger: 0.1`, `ease: 'power3.out'` (the line stagger LxL uses for its statement).
- Smoothing: Lenis `lerp: 0.1`, `scrub: true`.

## Build it
The image lives in a full-stage layer clipped to the inline slot's rectangle. One scrubbed timeline opens the clip to the full stage while scaling the image from "cover the slot" to "cover the stage".

### HTML
```html
<section class="grow" data-media-grow>
  <h1 class="grow-title">
    <span class="t-line t-top">Rooms that</span>
    <span class="t-line"><span class="grow-slot"><img src="house.jpg" alt=""></span><em>follow</em></span>
    <span class="t-line t-bottom">the light.</span>
  </h1>

  <div class="grow-media" aria-hidden="true">
    <img src="house.jpg" alt="">
    <div class="grow-shade"></div>
    <p class="grow-copy">
      <span class="mask"><span class="ln">A house in the hills</span></span>
      <span class="mask"><span class="ln">that turns with the <em>sun.</em></span></span>
    </p>
  </div>
</section>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js"></script>
```

### CSS
```css
:root { --grow-bg: #f1eee8; --grow-ink: #111111; --grow-on-media: #f1eee8; }

.grow { position: relative; height: 100vh; overflow: hidden; background: var(--grow-bg); color: var(--grow-ink); }
.grow-title {
  position: absolute; inset: 0; margin: 0;
  display: grid; place-content: center; text-align: center;
  font: 600 clamp(48px, 9.4vw, 160px) / 0.94 "Inter Tight", system-ui, sans-serif;
  letter-spacing: -0.05em;
}
.grow-title .t-line { display: block; }
.grow-slot {
  display: inline-block; width: 1.55em; height: 0.74em; margin-right: 0.12em;
  border-radius: 0.14em; overflow: hidden; vertical-align: -0.04em;
}
.grow-slot img { width: 100%; height: 100%; object-fit: cover; }

/* The stage layer only shows once JS has measured the slot; until then the inline image is the picture */
.grow-media { position: absolute; inset: 0; z-index: 2; visibility: hidden; }
.grow.is-ready .grow-media { visibility: visible; }
.grow.is-ready .grow-slot img { visibility: hidden; }
.grow-media img {
  position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: cover; transform-origin: 0 0;
}
.grow-shade { position: absolute; inset: 0; opacity: 0; background: linear-gradient(180deg, rgb(0 0 0 / 0.15), rgb(0 0 0 / 0.6)); }
.grow-copy { position: absolute; left: 4vw; right: 4vw; bottom: 9vh; margin: 0; color: var(--grow-on-media); }
.grow-copy .mask { display: block; overflow: hidden; }
.grow-copy .ln { display: block; font: 500 clamp(30px, 4.6vw, 76px) / 1.02 "Inter Tight", sans-serif; letter-spacing: -0.04em; }

html.lenis, html.lenis body { height: auto; }
```

### JS
```js
gsap.registerPlugin(ScrollTrigger);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

function initMediaGrow(section) {
  const slot = section.querySelector('.grow-slot');
  const media = section.querySelector('.grow-media');
  const img = media.querySelector('img');

  // Measure the slot relative to the section: clip rectangle + the image transform that covers the slot
  function from() {
    const s = section.getBoundingClientRect();
    const r = slot.getBoundingClientRect();
    const top = r.top - s.top, left = r.left - s.left;
    const right = s.width - left - r.width, bottom = s.height - top - r.height;
    const radius = parseFloat(getComputedStyle(slot).borderRadius) || 0;
    const scale = Math.max(r.width / s.width, r.height / s.height);
    return {
      clip: `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`,
      scale,
      x: left + r.width / 2 - (s.width * scale) / 2,
      y: top + r.height / 2 - (s.height * scale) / 2,
    };
  }

  if (reduceMotion) return; // static headline with its inline image, no pin
  section.classList.add('is-ready');

  let start = from();
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: '+=180%',
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      onRefreshInit: () => { start = from(); }, // the slot's own line never moves, so measuring mid-scroll is safe
    },
  })
    .fromTo(media, { clipPath: () => start.clip },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1, ease: 'power2.inOut' }, 0)
    .fromTo(img, { x: () => start.x, y: () => start.y, scale: () => start.scale },
      { x: 0, y: 0, scale: 1, duration: 1, ease: 'power2.inOut' }, 0)
    .to(section.querySelector('.t-top'), { yPercent: -60, opacity: 0, duration: 0.6 }, 0)
    .to(section.querySelector('.t-bottom'), { yPercent: 60, opacity: 0, duration: 0.6 }, 0)
    .to(section.querySelector('.grow-shade'), { opacity: 1, duration: 0.35 }, 0.85)
    .from(section.querySelectorAll('.grow-copy .ln'),
      { yPercent: 110, duration: 0.35, stagger: 0.1, ease: 'power3.out' }, 0.95);
}

document.fonts.ready.then(() => {
  document.querySelectorAll('[data-media-grow]').forEach(initMediaGrow);
  ScrollTrigger.refresh();
});
```

The clip and the image scale are interpolated together with the same ease, so the image's centre always matches the clip's centre and the image always covers it. No layout properties are animated.

## Variants
- **Reverse shrink to a card** (seen on [Spyker Cars](https://www.spykercars.com/)): start full-bleed and shrink a little to an inset frame as the page begins: `gsap.fromTo(media, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, { clipPath: 'inset(5% 4% 5% 4% round 14px)', scrollTrigger: { trigger: section, start: 'top top', end: '+=400', scrub: true } })`. Don't pin, and keep the shrink small.
- **Arch to rectangle** (seen on [Casa Momo](https://www.casamomo.at/)): no slot, just the photo rising into view with an arched top. Tween `clip-path: inset(0px 12% 0px 12% round ${w/2}px ${w/2}px 0px 0px)` to `inset(0px 0px 0px 0px round 16px 16px 0px 0px)` from `top bottom` to `top 20%`. Compute `w` in px, because GSAP needs matching units on both ends.
- **Custom shape mask** (seen on [Serotoninn](https://serotoninn.com/)): put the image inside an SVG with `<clipPath id="shape"><path d="…brand shape…"/></clipPath>` and scrub `scale` on the clip path's group from 0.3 to about 8 (transform-origin at the centre) until the shape overflows the viewport, then draw doodles on top (40, scribble draw).
- **Video**: swap the `<img>` for `<video muted playsinline loop autoplay>`, and start playback when the ScrollTrigger becomes active (`onToggle: (self) => self.isActive ? v.play() : v.pause()`). Add a sound toggle that stays visible, as LxL does.
- **Flip version**: if the media must keep its own DOM position (for example inside a CMS block), capture both states with `Flip.getState` and scrub `Flip.fit(media, fullTarget, { scale: true })` instead. Expect a rounded corner to distort while scaled.

## Accessibility and performance
- Reduced motion: no pin and no grow. The headline stays with its inline image, which is a complete, designed composition. The overlay copy is decoration (`aria-hidden`), so put any important text in normal flow below.
- No-JS / failure: the stage layer is `visibility: hidden` until JS adds `.is-ready`, so without JS you get the headline with the real inline image.
- Mobile and touch: works the same. On a portrait screen the slot and the full-bleed frame have very different shapes, so the small box shows a tighter crop. Choose an image with a clear centre. Consider `end: '+=120%'` on phones so the pin isn't a long thumb-scroll.
- Performance: `clip-path: inset()` and transforms only, no width or height animation. Use one decoded image (not two different files) and size it for the full-bleed state (about 2× the viewport width at most, with `srcset`).
- `invalidateOnRefresh` plus the `onRefreshInit` re-measure keeps it right after resize or a font swap.

## Common mistakes
- Clipping a full-bleed image down to the slot without scaling it. The small box shows a random crop of the middle of the picture, and the "growth" looks like a window opening, not the image arriving.
- Animating `width`, `height`, `top` and `left` on the media. That relayouts every frame and drops frames on long pages.
- Mismatched clip-path strings (`%` at one end, `px` at the other, or a missing `round`). GSAP can't interpolate them and the clip jumps.
- Measuring the slot while it's being transformed by the same timeline. Keep the slot's line still and animate the other lines.
- Holding the final full-bleed state too briefly. Give the copy a beat (about 15% of the pin) before the page moves on.

## Pairs well with
- 09 (scroll-lit paragraph): after the reel fills the screen, a big lit statement on a calm ground, as on Casa Momo.
- 13 (hole-punch portal): the reverse gesture to leave the full-bleed image and land on the next chapter.
- 06 (line mask reveal): the same masked line rise for the overlay copy and the headings that follow.
- 28 (cursor with a label): a "Play reel" cursor over the full-bleed video.
