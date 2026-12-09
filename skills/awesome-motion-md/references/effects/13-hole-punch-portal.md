# 13 · Hole-punch portal

> At the end of a chapter, the full-bleed photo steps back from the edges while a page-coloured hole opens in its centre and grows until it swallows the picture, and the next chapter rises out of it.

| | |
|---|---|
| Category | Scroll |
| Trigger | scroll |
| Intensity | signature |
| Difficulty | easy |
| Stack | GSAP + ScrollTrigger (pin + scrub), Lenis |
| Seen on | [Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/) ([SOTD Nov 28, 2026](https://www.awwwards.com/sites/where-opportunity-takes-root)) |
| Demo | [`demos/13-hole-punch-portal.html`](../../demos/13-hole-punch-portal.html) |

## What happens
1. A chapter ends on a full-bleed photo with its title over it. Scrolling pins the screen.
2. The photo shrinks to about 92% of the screen and its corners round off, so a margin of page colour appears around it. The picture inside eases from 1.12 back to 1 for a little depth, and the chapter title drifts up and fades.
3. At the same time, a tiny page-coloured rectangle appears dead centre and grows, keeping the screen's proportions, like a hole being punched through the picture. It speeds up slightly as it grows.
4. When the hole is about a third of the screen, a small line ("Let's go deeper…") fades in at its centre. The hole keeps growing until the photo is gone (about 800 px of scroll).
5. The line drifts up, and the next chapter's number, title and intro rise in underneath, 80 ms apart. The chapter counter flips from 01 to 02, then the pin releases into the new chapter.

## Use it when / skip it when
- Use it between chapters of a long story: an annual report, an editorial feature, a case study told in parts, or a product story in acts.
- Use it when the page has a flat background colour to land on. The hole is the page itself.
- Skip it when the next section starts with another full-bleed image. Then the hole would have to be a picture, and it stops reading as "back to the page". Use 12 (media grows to full-bleed) for that direction.
- Skip it on short pages. It's a chapter break, and with only one chapter it's just a slow scroll. Use 17 (theme shift) for a lighter section change.

## Motion values
- Pin length: `end: '+=230%'`. The hole itself takes about 800 px of scroll, as on Where Opportunity Takes Root, and the rest is the hand-off.
- Photo step-back: `scale: 1 → 0.92`, `borderRadius: 0 → 18px`, the first 0.5 of the timeline, `ease: 'power1.out'`.
- Inner picture: `scale: 1.12 → 1` across the whole grow (`ease: 'none'`).
- Hole: `clip-path: inset(50% 50% 50% 50% round 6px)` → `inset(0% 0% 0% 0% round 0px)`, `duration: 1`, `ease: 'power1.in'` (`cubic-bezier(0.55, 0.085, 0.68, 0.53)`). Equal percentages keep the screen's aspect ratio. The reference starts from about 5% of the viewport.
- Hint line: fades in at 0.35 (when the hole is big enough to frame it), then moves up `-20vh` at 1.25.
- Next chapter: `yPercent: 60 → 0`, `opacity: 0 → 1`, `stagger: 0.08`, `duration: 0.35`, `ease: 'power3.out'`.
- Smoothing: Lenis `lerp: 0.1`, `scrub: true`. The whole thing is linear to the scroll except for the eases above.

## Build it
Stack the outgoing chapter (a full-bleed frame) and the next chapter (a page-coloured layer) inside one pinned screen, and grow a `clip-path` on the next chapter from a point to the full screen.

### HTML
```html
<section class="portal" data-hole-punch>
  <div class="portal-frame">
    <img src="chapter-1.jpg" alt="">
    <div class="chapter-1">
      <span>Chapter 01</span>
      <h2>Where it grows.</h2>
    </div>
  </div>

  <div class="portal-hole">
    <span class="portal-hint">Let’s go deeper…</span>
    <div class="portal-next">
      <span>[ 02 ]</span>
      <h2>Where it rests.</h2>
      <p>Green coffee travels for six weeks, then waits another three in our harbour store.</p>
    </div>
  </div>
</section>
<!-- chapter 2 continues here in normal flow, on the same page colour -->

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js"></script>
```

### CSS
```css
:root { --page: #f1eee8; --ink: #111111; --on-photo: #f1eee8; }
body { background: var(--page); color: var(--ink); }

/* Default (no JS, reduced motion): the two chapters simply stack */
.portal { position: relative; background: var(--page); }
.portal-frame { position: relative; height: 100vh; overflow: hidden; }
.portal-frame > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.chapter-1 { position: absolute; left: 4vw; bottom: 8vh; color: var(--on-photo); }
.chapter-1 h2 { margin: 8px 0 0; font: 600 clamp(56px, 10vw, 170px) / 0.9 "Inter Tight", sans-serif; letter-spacing: -0.05em; }
.portal-hole {
  position: relative; min-height: 100vh; padding: 12vh 6vw;
  display: grid; place-items: center; text-align: center; background: var(--page);
}
.portal-hint { font: italic 400 clamp(20px, 1.8vw, 28px) "Instrument Serif", Georgia, serif; }
.portal-next { display: grid; justify-items: center; gap: 18px; }
.portal-next h2 { margin: 0; font: 600 clamp(48px, 7.4vw, 124px) / 0.9 "Inter Tight", sans-serif; letter-spacing: -0.05em; }
.portal-next p { margin: 0; max-width: 470px; font-size: 18px; line-height: 1.45; }

/* Live: JS adds .is-live, and the layers stack inside one pinned screen */
.portal.is-live { height: 100vh; overflow: hidden; }
.portal.is-live .portal-frame { position: absolute; inset: 0; will-change: transform; }
.portal.is-live .portal-hole {
  position: absolute; inset: 0; z-index: 2; min-height: 0;
  clip-path: inset(50% 50% 50% 50%);
}
.portal.is-live .portal-hint { position: absolute; top: 50%; left: 0; right: 0; transform: translateY(-50%); }
.portal.is-live .portal-next { margin-top: 6vh; }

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

function initHolePunch(section) {
  if (reduceMotion) return; // chapters stay stacked in normal flow
  section.classList.add('is-live');
  const frame = section.querySelector('.portal-frame');
  const hole = section.querySelector('.portal-hole');
  const hint = hole.querySelector('.portal-hint');

  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: section, start: 'top top', end: '+=230%', pin: true, scrub: true },
  })
    // 1. the outgoing photo steps back, and a page-coloured margin appears
    .to(frame, { scale: 0.92, borderRadius: 18, duration: 0.5, ease: 'power1.out' }, 0)
    .fromTo(frame.querySelector('img'), { scale: 1.12 }, { scale: 1, duration: 1.1 }, 0)
    .to(frame.querySelector('.chapter-1'), { yPercent: -8, opacity: 0, duration: 0.45 }, 0.05)
    // 2. the hole opens from the centre and keeps the screen's proportions
    .fromTo(hole, { clipPath: 'inset(50% 50% 50% 50% round 6px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1, ease: 'power1.in' }, 0.1)
    .fromTo(hint, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.35)
    // 3. hand-off: the hint moves up and the next chapter rises in
    .to(hint, { y: () => -innerHeight * 0.2, opacity: 0.55, duration: 0.4, ease: 'power2.inOut' }, 1.25)
    .from(hole.querySelectorAll('.portal-next > *'),
      { yPercent: 60, opacity: 0, duration: 0.35, stagger: 0.08, ease: 'power3.out' }, 1.35);
}

document.fonts.ready.then(() => {
  document.querySelectorAll('[data-hole-punch]').forEach(initHolePunch);
  ScrollTrigger.refresh();
});
```

The hole is the next chapter seen through a growing clip, not a shape scaled on top. That way the hint text inside it is never scaled or blurred, and the final state is already the real next section.

## Variants
- **Chapter counter**: add a pill with two stacked numbers (`<span class="num"><span>01</span><span>02</span></span>`, `height: 1.25em; overflow: hidden`) and add `.to('.num span', { yPercent: -100, duration: 0.12 }, 1.0)` to the timeline, so the counter flips exactly when the hole covers the photo. Tween a fixed nav's `color` at the same moment.
- **Shaped hole**: use `clip-path: circle(0% at 50% 50%)` → `circle(75% at 50% 50%)` for a round portal (75% reaches the corners), or an `ellipse()` that matches a logo shape. Keep a rectangle for documentary or editorial tones, as the reference does.
- **Off-centre hole**: open the hole over a point of interest in the photo, `inset(40% 70% 55% 25%)` → `inset(0%)`, with the hint line positioned at the same point.
- **Hole into another image**: put a photo (not page colour) in `.portal-hole` for a picture-in-picture chain. It reads as zooming through, closer to 05 (zoom through the type), so drop the frame step-back.
- **Quick version**: without the hand-off, use `end: '+=120%'` and stop the timeline after step 2. The next chapter's normal section then scrolls up in the usual way.

## Accessibility and performance
- Reduced motion: no pin and no clip. The outgoing photo and the next chapter stack in normal flow. All text is real text and visible.
- No-JS / failure: the default CSS is the stacked layout. Only `.is-live` (added by JS) turns on the absolute layers and the clip.
- Mobile and touch: works the same. On portrait screens the hole is a tall rectangle, because it keeps the screen's proportions. That's correct, but if it looks odd, use the circle variant. Keep the chapter-1 title short so it fits in the narrower frame.
- Performance: transforms, opacity and one `clip-path: inset()`, which composite well. The frame's `border-radius` animates on a layer with `overflow: hidden`, which is a cheap repaint on one element. Size the photo for full-bleed and decode it before the pin starts (`img.decode()` or `loading="eager"` near the chapter end).

## Common mistakes
- Scaling a paper-coloured div up from the centre instead of clipping. Any text inside gets scaled with it, and the final state isn't the real next section, so you get a jump when the pin releases.
- A page colour on the hole that differs from the next section's background. The hand-off then shows a seam.
- Starting the hole at a big size (20% or more). It reads as a modal popping up, not a hole being punched. Start from a point or about 5%.
- Skipping the frame step-back. Without the margin the photo never feels like an object you're leaving, and the effect is just a centred wipe.
- Showing the hint line before the hole can frame it. Fade it in once the hole is about a third of the screen.

## Pairs well with
- 12 (media grows to full-bleed): open each chapter with a growing image and close it with the hole, the same gesture in both directions.
- 16 (sticky scenes with a progress rail): a rail or counter keeps the chapter structure visible across several portals.
- 06 (line mask reveal): the next chapter's heading and intro can use the same masked rise after the pin.
- 40 (scribble draw): Where Opportunity Takes Root draws thin strokes on its data moments. A small drawn underline on the new chapter title fits.
