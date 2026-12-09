# 14 · Pinned horizontal scroll

> The section locks in place and scrolling down slides a strip of panels sideways, like flipping through a brand book.

| | |
|---|---|
| Category | Scroll |
| Trigger | scroll |
| Intensity | medium |
| Difficulty | medium |
| Stack | GSAP + ScrollTrigger (pin, containerAnimation, matchMedia), Lenis |
| Seen on | [Kiss Branding](https://kissbranding.co.uk/) ([SOTD Dec 3, 2026](https://www.awwwards.com/sites/kiss-branding)) · [Ten Years Away](https://ten.375.studio/en) ([SOTD Jun 26, 2026](https://www.awwwards.com/sites/ten-years-away)) |
| Demo | [`demos/14-pinned-horizontal.html`](../../demos/14-pinned-horizontal.html) |

## What happens
1. When the section's top reaches the top of the screen, it pins. From then on, vertical scroll moves a row of panels from right to left, one pixel sideways for every pixel scrolled.
2. Panels have mixed widths and kinds: an intro with the title, a nearly full-bleed photo, a flat-colour quote, a pair of portraits, a dark panel of brand cards, a closing "next case" link.
3. Inside each photo frame the picture drifts a little against the strip's motion (±6%), so the frames feel like windows.
4. The brand cards deal in (rising, un-rotating, 80 ms apart) as their panel comes into view, and go back if you scroll back.
5. A thin progress line along the bottom fills with the strip. When the last panel is in place the pin releases and the page continues downward.

## Use it when / skip it when
- Use it for a case study, a process timeline, a product's feature set, a lookbook or an "about" story. These are sequences where order matters and each panel is a moment.
- Use it when the panels are visual. Photos and big type work, and long paragraphs don't.
- Skip it for content people need to scan or compare. They can't see what's coming. Use a grid, or 20 (grid to list switch).
- Skip it on small screens. Stack the panels vertically instead (this recipe does that automatically under 768 px).

## Motion values
- Scroll distance: exactly `track.scrollWidth - innerWidth`, so 1 px of scroll moves the strip 1 px. Kiss Branding's horizontal pages glide 200 px per wheel notch, about 0.55 s to 95%.
- Easing: `ease: 'none'` on the strip. Lenis `lerp: 0.1` gives the inertial glide.
- Inner parallax: picture `xPercent: 6 → -6` across the panel's time on screen, with the image 116% of its frame's width.
- Card entrance: `yPercent: 40`, `rotation: 4`, `opacity: 0` → rest, `duration: 0.8`, `ease: 'expo.out'`, `stagger: 0.08`, starting when the row's left edge reaches 85% of the screen.
- Edge bend variant (Ten Years Away): the bend starts 25% of the way from the centre to the edge, reaches about 32° and `z: -120px` at the edge, with `perspective: 1400px`.

## Build it
Pin the section and tween the track's `x` with a scrubbed ScrollTrigger. Hang per-panel effects off it with `containerAnimation`, and use `gsap.matchMedia` so small screens and reduced motion get a plain vertical stack.

### HTML
```html
<section class="hscroll" data-hscroll>
  <div class="hscroll-track">
    <div class="panel p-intro"><h2>Halden Coffee</h2><p>A new identity for a harbour roastery.</p></div>
    <div class="panel p-photo"><div class="frame"><img src="store.jpg" alt="The harbour store"></div></div>
    <div class="panel p-quote"><blockquote>“Make it feel like the harbour before anyone else is awake.”</blockquote></div>
    <div class="panel p-cards">
      <div class="cards"><div class="card">Paper</div><div class="card">Buoy</div><div class="card">Tide</div></div>
    </div>
    <div class="panel p-end"><a href="/work/next">Next case →</a></div>
  </div>
  <div class="hscroll-progress" aria-hidden="true"><i></i></div>
</section>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js"></script>
```

### CSS
```css
:root { --strip-bg: #f1eee8; --strip-ink: #111111; --strip-accent: #ff5b1f; --strip-line: rgb(17 17 17 / 0.14); }

/* Default (no JS, small screens, reduced motion): panels stack vertically */
.hscroll { position: relative; overflow: hidden; background: var(--strip-bg); color: var(--strip-ink); }
.hscroll-track { display: flex; flex-direction: column; }
.panel {
  position: relative; flex: none; min-height: 70vh; overflow: hidden;
  padding: 96px 4vw 72px; display: flex; flex-direction: column; justify-content: flex-end;
}
.p-quote { background: var(--strip-accent); }
.frame { position: relative; flex: 1; min-height: 50vh; overflow: hidden; border-radius: 6px; }
.frame img { position: absolute; top: 0; left: -8%; width: 116%; max-width: none; height: 100%; object-fit: cover; } /* beat any img { max-width: 100% } reset */
.cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.2vw; }
.card { aspect-ratio: 3 / 4; border-radius: 10px; padding: 16px; background: var(--strip-line); }
.hscroll-progress { display: none; position: absolute; left: 4vw; right: 4vw; bottom: 34px; height: 2px; background: var(--strip-line); }
.hscroll-progress i { position: absolute; inset: 0; background: var(--strip-ink); transform-origin: 0 50%; transform: scaleX(0); }

/* JS adds .is-horizontal on wide screens: one row of panels inside a pinned screen */
.hscroll.is-horizontal .hscroll-track { flex-direction: row; width: max-content; will-change: transform; }
.hscroll.is-horizontal .panel { height: 100vh; min-height: 0; padding: 96px 3vw 80px; }
.hscroll.is-horizontal .frame { min-height: 0; }
.hscroll.is-horizontal .hscroll-progress { display: block; }
.hscroll.is-horizontal .p-intro { width: 62vw; }
.hscroll.is-horizontal .p-photo { width: 92vw; }
.hscroll.is-horizontal .p-quote { width: 48vw; }
.hscroll.is-horizontal .p-cards { width: 86vw; }
.hscroll.is-horizontal .p-end   { width: 50vw; }

html.lenis, html.lenis body { height: auto; }
```

### JS
```js
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

function initPinnedHorizontal(section) {
  const track = section.querySelector('.hscroll-track');
  const bar = section.querySelector('.hscroll-progress i');
  const distance = () => track.scrollWidth - innerWidth;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    section.classList.add('is-horizontal'); // switch the stacked panels to one row before measuring
    // 1. vertical scroll moves the track sideways, 1:1
    const strip = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + distance(),
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => gsap.set(bar, { scaleX: self.progress }),
      },
    });

    // 2. pictures drift inside their frames, timed to the strip (not to the page scroll)
    section.querySelectorAll('.frame img').forEach((img) => {
      gsap.fromTo(img, { xPercent: 6 }, {
        xPercent: -6, ease: 'none',
        scrollTrigger: { trigger: img.closest('.panel'), containerAnimation: strip, start: 'left right', end: 'right left', scrub: true },
      });
    });

    // 3. cards deal in as their panel arrives
    gsap.from(section.querySelectorAll('.card'), {
      yPercent: 40, rotation: 4, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08,
      scrollTrigger: { trigger: section.querySelector('.cards'), containerAnimation: strip, start: 'left 85%', toggleActions: 'play none none reverse' },
    });
    // matchMedia reverts the tweens and triggers when the query stops matching; undo the class too
    return () => section.classList.remove('is-horizontal');
  });
}

document.fonts.ready.then(() => {
  document.querySelectorAll('[data-hscroll]').forEach(initPinnedHorizontal);
  ScrollTrigger.refresh();
});
```

`containerAnimation` makes `start: 'left right'` mean "when the panel's left edge reaches the right edge of the screen inside the moving strip". Triggers inside the strip need it, because the page itself never scrolls sideways.

## Variants
- **Panels bend at the edges** (seen on [Ten Years Away](https://ten.375.studio/en), done there in WebGL): add `perspective: 1400px` to `.hscroll` and `transform-style: preserve-3d` to the track, then on every tick:
  ```js
  const x = gsap.getProperty(track, 'x'), half = innerWidth / 2;
  panels.forEach((p) => {
    const c = p.offsetLeft + p.offsetWidth / 2 + x - half;              // panel centre on screen
    const e = gsap.utils.clamp(0, 1, (Math.abs(c) - half * 0.25) / (half * 1.1));
    gsap.set(p, { rotationY: -Math.sign(c) * e * e * 32, z: -e * 120, transformOrigin: c < 0 ? '100% 50%' : '0% 50%' });
  });
  ```
  Use it with illustrations or bold colour panels. Photos of UI or text-heavy panels look glitchy when warped.
- **Native horizontal page** (seen on [Kiss Branding](https://kissbranding.co.uk/)): no pin. Make the whole page a wide flex row and let Lenis scroll it sideways with `new Lenis({ orientation: 'horizontal', gestureOrientation: 'both' })`. Vertical wheel then moves the page on x. It's simpler for a dedicated case-study page, but the whole page must be built for it.
- **Snap to panels**: add `snap: { snapTo: 1 / (panels.length - 1), duration: 0.5, ease: 'power2.inOut' }` to the ScrollTrigger when all panels are the same width.
- **Panel counter**: in `onUpdate`, set a label to `Math.round(self.progress * (panels.length - 1)) + 1` for "03 / 07".

## Accessibility and performance
- Reduced motion: the `matchMedia` query doesn't match, so there's no pin and no sideways movement. The panels stay in their default vertical stack, reachable with normal scrolling.
- No-JS / failure: the stacked layout is the CSS default. Only `.is-horizontal`, added by JS inside `matchMedia`, turns the panels into a hidden-overflow row, so nothing is cut off if the script never runs.
- Keyboard: focusable items in later panels (links, buttons) must scroll into view when tabbed to. Add `focusin` on the section and `lenis.scrollTo(st.start + panel.offsetLeft)` for the focused panel.
- Mobile and touch: `gsap.matchMedia` turns the effect off under 768 px and the panels stack. Pinned horizontal sections on phones fight the thumb and the browser chrome.
- Performance: one transform on the track. Panel parallax uses transforms only. Keep the total strip under about 8 screens wide, lazy-load images after the first two panels, and avoid `filter` or `backdrop-filter` inside the strip.

## Common mistakes
- Hard-coding the scroll length (`end: '+=3000'`). On a different screen width the strip stops early or the pin holds on empty space. Use `distance()` with `invalidateOnRefresh: true`.
- Per-panel ScrollTriggers without `containerAnimation`. They fire against vertical scroll and trigger at the wrong time.
- Easing the strip (`power2.inOut`). It feels laggy and disconnected from the wheel. Keep it `none` and let Lenis smooth it.
- Forgetting the exit. If the last panel is a dead end, people don't realise the pin is about to release. End on a "next" link or a strong closing panel.
- Running it on phones. Stack instead.

## Pairs well with
- 22 (drag strip with inertia): offer drag on the same strip for people who prefer to throw it.
- 15 (stacking cards): a vertical stacking section after a horizontal one gives the page a rhythm change.
- 28 (cursor with a label): a "Drag" or "Scroll" label over the strip tells people it moves sideways.
- 13 (hole-punch portal): close a long case study with a portal into the next one.
