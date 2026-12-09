# 16 · Sticky scenes with a progress rail

> One screen stays put while you scroll, its scenes swap in place one after another, and a slim rail at the edge shows which scene you're on and how far through you are.

| | |
|---|---|
| Category | Scroll |
| Trigger | scroll / click |
| Intensity | medium |
| Difficulty | medium |
| Stack | CSS `position: sticky` + CSS transitions on `data-status`, GSAP ScrollTrigger (progress only), Lenis |
| Seen on | [premotio](https://premotio.com/) ([SOTD Dec 7, 2026](https://www.awwwards.com/sites/premotio)) · [Ciao Energy](https://www.ciaoenergy.com/) ([SOTD Jul 30, 2026](https://www.awwwards.com/sites/ciao-energy-launch-website)) · [Extrafazant](https://www.extrafazant.nl/) ([SOTD Nov 8, 2026](https://www.awwwards.com/sites/extrafazant)) · [Spyker Cars](https://www.spykercars.com/) ([SOTD Oct 30, 2026](https://www.awwwards.com/sites/spyker-cars)) |
| Demo | [`demos/16-sticky-scenes-rail.html`](../../demos/16-sticky-scenes-rail.html) |

## What happens
1. A section as tall as N screens holds one sticky, full-screen stage. Each scene owns an equal slice of the section's scroll.
2. When you cross into the next slice, the outgoing copy slips up and fades fast (0.3 s). The new copy rises in after a beat (0.2 s delay, 0.9 s, expo.out), with label, title and text 60 ms apart.
3. At the same moment the new picture wipes up from the bottom over the old one (clip-path, 1 s, in-out) while settling from 1.15 to 1 scale. Going backwards, it wipes back down.
4. The background and text colour shift with the scene (here, the light of a day: paper, warm noon, dusk brown, night).
5. A rail on the right fills continuously with scroll progress, the active scene's label brightens and nudges right, and a small clock runs from 07:00 to 22:00, landing on each scene's time when that scene is centred. Clicking a rail item glides to its scene.

## Use it when / skip it when
- Use it for a product tour, feature walkthrough, process explainer or chapter-based story, where each step deserves a clean stage and people like knowing "3 of 4".
- Use it when the scenes share a layout (copy plus visual), so the swap feels like one place changing, not different pages.
- Skip it for content people need to scan or search. It's hidden behind scroll positions. Use a normal section list with 06 (line mask reveal).
- Skip it for more than about 5 or 6 scenes. The rail stops being glanceable and the scroll gets long. Ciao Energy keeps 4.

## Motion values
- Scroll per scene: `100vh` (section height `N × 100vh`). premotio gives each of its 9 scenes about 5,000 px. Use more if a scene has sub-steps.
- Copy out: `opacity 0.3s`, `translateY(-40px)` (before) or `translateY(50px)` (after).
- Copy in: `transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)` (expo.out) and `opacity 0.6s`, both with a `0.2s` delay, then +60 ms per child.
- Picture: `clip-path: inset(100% 0 0 0)` → `inset(0)`, `1s cubic-bezier(0.76, 0, 0.24, 1)`. Image `scale(1.15) → 1` over `1.6s` expo.out.
- Rail fill: `scaleY = progress`, set every scroll update (no easing, because Lenis smooths it). Active item `translateX(4px)`, its dot scales 0.4 → 1.
- Colour shift: `background-color` and `color` transitions of `0.8s` per scene.
- Clock (Spyker's time-of-day dial): interpolate between scene times with `f = progress × N − 0.5`, so each scene shows its exact time at the middle of its slice.

## Build it
ScrollTrigger only reports progress. The active index sets `data-status="before | active | after"` on each scene, and CSS transitions do all the motion. That's Extrafazant's status-attribute pattern, robust and easy to restyle.

### HTML
```html
<section class="scenes" data-scenes>
  <div class="scenes-stage">
    <article class="scene" data-time="07:00">
      <div class="scene-copy"><span>Scene 01 / 04</span><h2>Morning</h2><p>Light comes in low through the east door.</p></div>
      <figure class="scene-media"><img src="morning.jpg" alt="Kitchen in morning light"></figure>
    </article>
    <article class="scene" data-time="12:30">
      <div class="scene-copy"><span>Scene 02 / 04</span><h2>Noon</h2><p>A folded roof turns the midday sun into a soft glow.</p></div>
      <figure class="scene-media"><img src="noon.jpg" alt="Courtyard at noon"></figure>
    </article>
    <!-- more scenes... -->

    <nav class="scenes-rail" aria-label="Scenes"><i></i>
      <button type="button">01 Morning</button>
      <button type="button">02 Noon</button>
    </nav>
    <div class="scenes-time" aria-hidden="true"><span>07:00</span></div>
  </div>
</section>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js"></script>
```

### CSS
```css
:root { --rail-accent: #ff5b1f; --ease-out: cubic-bezier(0.16, 1, 0.3, 1); --ease-in-out: cubic-bezier(0.76, 0, 0.24, 1); }

/* Default (no JS): plain stacked sections */
.scenes { position: relative; background: var(--scene-bg, #f1eee8); color: var(--scene-ink, #111); transition: background-color 0.8s, color 0.8s; }
.scene { display: grid; grid-template-columns: 1fr 1fr; gap: 4vw; align-items: center; min-height: 100vh; padding: 12vh 12vw 8vh 4vw; }
.scene-media { margin: 0; height: 72vh; overflow: hidden; border-radius: 14px; }
.scene-media img { width: 100%; height: 100%; object-fit: cover; }
.scenes-rail, .scenes-time { display: none; }

/* Live: JS adds .is-live; one sticky stage, scenes stacked and switched by data-status */
.scenes.is-live { height: calc(var(--n) * 100vh); }
.scenes.is-live .scenes-stage { position: sticky; top: 0; height: 100vh; overflow: hidden; }
.scenes.is-live .scene { position: absolute; inset: 0; pointer-events: none; }
.scenes.is-live .scene[data-status="active"] { pointer-events: auto; }

.scenes.is-live .scene-copy > * { transition: transform 0.8s var(--ease-out), opacity 0.3s; }        /* leaving: quick */
.scenes.is-live .scene[data-status="active"] .scene-copy > * { transition: transform 0.9s var(--ease-out) 0.2s, opacity 0.6s 0.2s; }
.scenes.is-live .scene[data-status="active"] .scene-copy > :nth-child(2) { transition-delay: 0.26s; }
.scenes.is-live .scene[data-status="active"] .scene-copy > :nth-child(3) { transition-delay: 0.32s; }
.scenes.is-live .scene[data-status="before"] .scene-copy > * { transform: translateY(-40px); opacity: 0; }
.scenes.is-live .scene[data-status="after"]  .scene-copy > * { transform: translateY(50px);  opacity: 0; }

.scenes.is-live .scene-media { clip-path: inset(100% 0 0 0 round 14px); transition: clip-path 1s var(--ease-in-out); }
.scenes.is-live .scene:is([data-status="active"], [data-status="before"]) .scene-media { clip-path: inset(0 0 0 0 round 14px); }
.scenes.is-live .scene-media img { transform: scale(1.15); transition: transform 1.6s var(--ease-out); }
.scenes.is-live .scene[data-status="active"] .scene-media img { transform: scale(1); }

/* Rail: a faint line, an accent fill driven by progress, and one button per scene */
.scenes.is-live .scenes-rail { display: grid; gap: 26px; position: absolute; right: 3vw; top: 50%; transform: translateY(-50%); padding-left: 18px; }
.scenes-rail::before, .scenes-rail i { content: ""; position: absolute; left: 0; top: 6px; bottom: 6px; width: 1px; background: currentColor; opacity: 0.2; }
.scenes-rail i { opacity: 1; width: 2px; background: var(--rail-accent); transform-origin: 50% 0; transform: scaleY(0); }
.scenes-rail button { all: unset; cursor: pointer; font: 11px/1 ui-monospace, monospace; text-transform: uppercase; opacity: 0.45; transition: opacity 0.4s, transform 0.5s var(--ease-out); }
.scenes-rail button:is(:hover, :focus-visible) { opacity: 0.85; }
.scenes-rail button[aria-current="step"] { opacity: 1; transform: translateX(4px); }
.scenes.is-live .scenes-time { display: block; position: absolute; left: 4vw; bottom: 7vh; font: 600 40px ui-monospace, monospace; font-variant-numeric: tabular-nums; }

/* One palette per scene */
.scenes[data-scene="0"] { --scene-bg: #f1eee8; --scene-ink: #111111; }
.scenes[data-scene="1"] { --scene-bg: #efe6cf; --scene-ink: #111111; }
.scenes[data-scene="2"] { --scene-bg: #2a1c17; --scene-ink: #f1eee8; }
.scenes[data-scene="3"] { --scene-bg: #0e0e10; --scene-ink: #f1eee8; }

@media (prefers-reduced-motion: reduce) {
  .scenes.is-live .scene-copy > *, .scenes.is-live .scene-media, .scenes.is-live .scene-media img { transition: opacity 0.3s; transform: none !important; }
}
html.lenis, html.lenis body { height: auto; }
```

### JS
```js
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

function initStickyScenes(section) {
  const scenes = [...section.querySelectorAll('.scene')];
  const buttons = [...section.querySelectorAll('.scenes-rail button')];
  const fill = section.querySelector('.scenes-rail i');
  const clock = section.querySelector('.scenes-time span');
  const n = scenes.length;
  const minutes = scenes.map((s) => { const [h, m] = s.dataset.time.split(':').map(Number); return h * 60 + m; });
  section.style.setProperty('--n', n);
  section.classList.add('is-live');
  let active = -1;

  function setActive(i) {
    if (i === active) return;
    active = i;
    section.dataset.scene = i;
    scenes.forEach((s, k) => {
      s.dataset.status = k < i ? 'before' : k === i ? 'active' : 'after';
      s.setAttribute('aria-hidden', String(k !== i));
    });
    buttons.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  }

  const st = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      const p = self.progress;
      setActive(Math.min(n - 1, Math.floor(p * n)));
      gsap.set(fill, { scaleY: p });
      // clock: lands on each scene's time at the middle of its slice
      const f = Math.max(0, p * n - 0.5);
      const k = Math.min(n - 2, Math.floor(f));
      const t = Math.round(minutes[k] + (minutes[k + 1] - minutes[k]) * gsap.utils.clamp(0, 1, f - k));
      clock.textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
    },
  });
  setActive(0);

  // rail items glide to the middle of their scene's slice
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    lenis.scrollTo(st.start + ((i + 0.5) / n) * (st.end - st.start), { duration: 1.2 });
  }));
}

document.fonts.ready.then(() => {
  document.querySelectorAll('[data-scenes]').forEach(initStickyScenes);
  ScrollTrigger.refresh();
});
```

## Variants
- **Time-of-day dial** (seen on [Spyker Cars](https://www.spykercars.com/)): replace the rail with a half-circle of SVG ticks at the bottom centre and rotate the tick group with progress: `gsap.set(dialTicks, { rotation: -90 + progress * 180, svgOrigin: '100 100' })`, with a fixed needle and the clock label above it. Keep it small, about 160 px wide.
- **Icon rail with anchors** (seen on [Ciao Energy](https://www.ciaoenergy.com/)): round icon buttons on the right edge. The active one gets a filled ring (`box-shadow: 0 0 0 2px currentColor`). Use real `<a href="#benefit-2">` links with matching ids on the slices, so it works as a table of contents without JS.
- **Fade-through scenes** (seen on [premotio](https://premotio.com/)): instead of the wipe, fade the whole outgoing scene out (`opacity` over about 0.4 s worth of scroll) before the next builds in on an empty stage. Scrub it with a timeline per slice when scenes have sub-steps (each scene's heading chars blur-rise in, then UI pieces appear).
- **Colour panel only** (seen on [Extrafazant](https://www.extrafazant.nl/)): keep the copy in normal flow on the left and make only the visual panel on the right sticky. The active step is the one nearest the viewport centre, and the panel's background colour and clip swap with it.
- **Snap to scenes**: add `snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.6 }, ease: 'power2.inOut' }` to the ScrollTrigger (Ciao Energy appears to snap). Only do this when every scene is a single beat.

## Accessibility and performance
- Reduced motion: scenes still switch with scroll, but the switch is a 0.3 s opacity fade. No sliding, no wipe, no scaling.
- No-JS / failure: the default CSS is a plain list of full-height sections with all copy and pictures visible. Only `.is-live` turns on the sticky stage, and the rail and clock stay hidden without JS.
- Keyboard and screen readers: rail items are real `<button>`s with `aria-current="step"` on the active one. Inactive scenes get `aria-hidden="true"`, so a screen reader doesn't read four stacked scenes at once, and their `pointer-events` are off. If scenes contain links, also set `inert` on inactive scenes.
- Mobile and touch: stack the copy under the picture and move the rail to the bottom corner as numbers only. Use `100svh` for the stage if the mobile toolbar makes it jump.
- Performance: the per-frame work is one `scaleY` and a text update. Everything else is a CSS transition that fires only when the scene index changes. `clip-path: inset()`, transform and opacity composite well. Lazy-load scene images after the first two.

## Common mistakes
- Scrubbing every scene's entrance directly to scroll. Small scroll nudges then leave half-built scenes on screen. Switch on index and let transitions finish, scrubbing only the progress rail.
- Equal-length in and out transitions that overlap, so two headlines sit on top of each other mid-swap. Make the exit fast and delay the entrance.
- An `overflow: hidden` ancestor that breaks `position: sticky`.
- A rail that only shows the active item, so you can't tell how far there is to go. Show all items and a continuous fill.
- Forgetting the way back: a rail that isn't clickable, or scenes that don't reverse cleanly on scroll-up.

## Pairs well with
- 17 (theme shift): the scene palettes here are a small theme shift. Carry the colour into the sections around the stage.
- 38 (scroll-driven 3D product): a fixed 3D product as the stage visual, turning a little per scene, as on Ciao Energy.
- 07 (blur-in words): premotio's scene headings blur-rise in letter by letter, a good entrance for each scene title.
- 13 (hole-punch portal): use a portal to move from the sticky story into the next chapter of the page.
