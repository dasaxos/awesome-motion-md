# 19 · Card opens into the page

> A clicked card's image flies into place as the hero of a full detail page that grows out of the card, then the title and text stagger in.

| | |
|---|---|
| Category | Cards and galleries |
| Trigger | click |
| Intensity | signature |
| Difficulty | medium |
| Stack | GSAP + Flip + SplitText |
| Seen on | [Jesper Landberg](https://jesperlandberg.com/) ([SOTD Sep 29, 2026](https://www.awwwards.com/sites/jesper-landberg-4)) · [Griflan Labs](https://labs.griflan.com/) ([SOTD Dec 9, 2026](https://www.awwwards.com/sites/griflan-labs)) |
| Demo | [`demos/19-card-to-page.html`](../../demos/19-card-to-page.html) |

## What happens
1. Click a card. In the first 0.25 s the other cards fade to 30%, a dark backdrop fades in and the grid page sinks back to 96% scale.
2. Over 0.9 s (`expo.inOut`) two things travel together: the card's own image element flies from the grid into the right-hand column of the detail page, and a paper sheet unfolds from the card's rectangle to fill the viewport (minus a 16 px dark margin).
3. At about 0.5 s the title rises line by line out of a mask (80 ms apart), then the subtitle and body lines (60 ms), then meta and extras fade up. The round close button spins in with a small overshoot.
4. Close (button, Escape or a click on the margin): the text fades in 0.2 s, then the sheet folds back into the card while the image flies home, the page scales back to 100% and the other cards return. Focus goes back to the card.

## Use it when / skip it when
- Use it for portfolio grids, case-study indexes, product cards that open a quick-view, team cards that open a bio: anywhere the detail is "this card, bigger".
- Use it when the card image is also the hero of the detail page. The shared image is what makes people feel they never left.
- Skip it when the detail page shares nothing with the card (a text-only article). Use **36 shared-element morph** for a headline, or **35 brush-stroke wipe** for a full route change.
- Skip it for real multi-page navigation where you can use the View Transitions API across documents (see **36**).

## Motion values
- Open: 0.9 s, `expo.inOut` (CSS `cubic-bezier(0.87, 0, 0.13, 1)`) for the image flight, the sheet clip and the page scale. Griflan lands its tiles in 0.8 to 1.0 s with an expo feel; Jesper Landberg is quicker (0.35 to 0.4 s) with a strong ease-out. Go to 0.6 s `expo.out` for a snappier UI.
- Neighbours dim to 0.3 opacity in 0.25 s (Griflan dims the world to ~30% in ~0.2 s).
- Backdrop: night colour at 62%, 0.5 s `power2.out`. Page behind scales to 0.96.
- Text: title lines `yPercent: 110 → 0`, 0.9 s `expo.out`, stagger 0.08 s, starting at 55% of the flight. Body lines 0.8 s, stagger 0.06 s (Jesper: 60 to 80 ms per line). Meta `y: 14`, 0.6 s `power3.out`, stagger 0.04 s.
- Close button: `scale 0 → 1`, `rotation -90 → 0`, 0.6 s `back.out(1.8)`.
- Close: text out 0.22 s `power2.in`, then 0.8 s `expo.inOut` for the image, sheet and page; backdrop out over 0.5 s from 0.4 s.
- Radii: card 10 px, hero 14 px, sheet 22 px (Flip animates the radius with `props: 'borderRadius'`).

## Build it
One reusable dialog. On open, its text is filled from data, the card's image frame is moved into the dialog with Flip, and the dialog's sheet is revealed with a `clip-path: inset()` that starts as the card's rectangle.

### HTML
```html
<div class="page">
  <div class="work-grid">
    <!-- href is the real project page: without JS the link just works -->
    <a class="work-card" href="/work/halden" data-case="halden">
      <div class="work-card__media"><div class="work-card__frame"><img src="halden.jpg" alt=""></div></div>
      <div class="work-card__cap"><b>Halden Coffee</b><span>2026</span></div>
    </a>
    <a class="work-card" href="/work/vale" data-case="vale">
      <div class="work-card__media"><div class="work-card__frame"><img src="vale.jpg" alt=""></div></div>
      <div class="work-card__cap"><b>Atelier Vale</b><span>2025</span></div>
    </a>
  </div>
</div>

<div class="case-backdrop"></div>
<article class="case" role="dialog" aria-modal="true" aria-labelledby="case-title" hidden>
  <div class="case__sheet">
    <div class="case__top">
      <div class="case__text">
        <h2 class="case__title" id="case-title"></h2>
        <p class="case__sub"></p>
        <p class="case__body"></p>
      </div>
      <div class="case__media"></div>
    </div>
  </div>
  <button class="case__close" type="button" aria-label="Close">&times;</button>
</article>
```

### CSS
```css
:root { --bg: #f1eee8; --sheet: #fbfaf6; --ink: #111; --shade: rgb(14 14 16 / 0.62); }
.page { transform-origin: 50% 40vh; }
.work-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
.work-card { display: block; color: inherit; text-decoration: none; transition: opacity 0.3s; }
.work-card__media { position: relative; aspect-ratio: 4 / 5; border-radius: 10px; background: rgb(0 0 0 / 0.06); }
.work-card__frame { position: absolute; inset: 0; overflow: hidden; border-radius: 10px; }
.work-card__frame img { width: 100%; height: 100%; object-fit: cover; transition: scale 0.7s cubic-bezier(0.16, 1, 0.3, 1); }
.work-card:hover .work-card__frame img { scale: 1.06; }
.work-card__cap { display: flex; justify-content: space-between; padding-top: 12px; }

.case-backdrop { position: fixed; inset: 0; z-index: 40; background: var(--shade); opacity: 0; pointer-events: none; }
.case-open { overflow: hidden; }
.case-open .case-backdrop { pointer-events: auto; }
.case { position: fixed; inset: 16px; z-index: 50; }
.case[hidden] { display: none; }
.case__sheet { position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain;
  background: var(--sheet); border-radius: 22px; clip-path: inset(0px 0px 0px 0px round 22px); }
.case__top { display: grid; grid-template-columns: 1fr 46%; min-height: 100%; }
.case__text { padding: 40px 48px 40px 44px; }
.case__title { margin: 40px 0 20px; font-size: clamp(48px, 7vw, 100px); letter-spacing: -0.05em; line-height: 0.9; }
.case__media { position: relative; margin: 16px; }
.case__media .work-card__frame { border-radius: 14px; }
.case__close { position: absolute; top: 28px; right: 28px; width: 48px; height: 48px; border: 0;
  border-radius: 50%; background: var(--ink); color: #fff; font-size: 22px; cursor: pointer; }
@media (max-width: 760px) {
  .case { inset: 8px; }
  .case__top { grid-template-columns: 1fr; }
  .case__media { order: -1; height: 56vh; margin: 8px 8px 0; }
}
```

### JS
```js
// <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
// <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/Flip.min.js"></script>
// <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/SplitText.min.js"></script>
gsap.registerPlugin(Flip, SplitText);

const CASES = {   // in production: fetch the project page and read these from it
  halden: { title: 'Halden Coffee', sub: 'A roastery identity that smells like a Sunday morning.', body: 'A stencil wordmark cut from the roaster’s shipping crates and labels the baristas write on by hand.' },
  vale: { title: 'Atelier Vale', sub: 'A quiet website for loud buildings.', body: 'One project per page, drawings at full size and an index you can sort by material.' },
};

const page = document.querySelector('.page');
const cards = [...document.querySelectorAll('.work-card')];
const backdrop = document.querySelector('.case-backdrop');
const caseEl = document.querySelector('.case');
const sheet = caseEl.querySelector('.case__sheet');
const slot = caseEl.querySelector('.case__media');
const closeBtn = caseEl.querySelector('.case__close');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DUR = 0.9, EASE = 'expo.inOut', PAGE_SCALE = 0.96;
let current = null, splits = [], tl = null;

// clip-path that shows only rect r (viewport coords) of the fixed sheet
function clipFor(r, radius) {
  const s = caseEl.getBoundingClientRect();
  return `inset(${r.top - s.top}px ${s.right - r.right}px ${s.bottom - r.bottom}px ${r.left - s.left}px round ${radius}px)`;
}

function openCase(card) {
  if (current) return;
  current = card;
  const data = CASES[card.dataset.case], frame = card.querySelector('.work-card__frame');
  caseEl.querySelector('.case__title').textContent = data.title;
  caseEl.querySelector('.case__sub').textContent = data.sub;
  caseEl.querySelector('.case__body').textContent = data.body;
  caseEl.hidden = false;
  sheet.scrollTop = 0;                       // after un-hiding, or it is ignored
  page.inert = true;
  document.documentElement.classList.add('case-open');

  const state = Flip.getState(frame, { props: 'borderRadius' });
  const fromClip = clipFor(frame.getBoundingClientRect(), 10);
  slot.appendChild(frame);                   // the card's own image becomes the hero
  closeBtn.focus({ preventScroll: true });

  if (reduceMotion) {
    gsap.fromTo(caseEl, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    gsap.set(backdrop, { opacity: 1 });
    return;
  }
  splits = [SplitText.create(caseEl.querySelector('.case__title'), { type: 'lines', mask: 'lines' }),
            SplitText.create(caseEl.querySelectorAll('.case__sub, .case__body'), { type: 'lines', mask: 'lines' })];
  tl = gsap.timeline({ defaults: { ease: EASE } })
    .set(sheet, { clipPath: fromClip })
    .to(backdrop, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
    .to(cards.filter((c) => c !== card), { opacity: 0.3, duration: 0.25, ease: 'none' }, 0)
    .to(page, { scale: PAGE_SCALE, duration: DUR }, 0)
    .add(Flip.from(state, { duration: DUR, ease: EASE, absolute: true, scale: false }), 0)
    .to(sheet, { clipPath: 'inset(0px 0px 0px 0px round 22px)', duration: DUR }, 0)
    .from(splits[0].lines, { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, DUR * 0.55)
    .from(splits[1].lines, { yPercent: 110, duration: 0.8, ease: 'expo.out', stagger: 0.06 }, DUR * 0.68)
    .from(closeBtn, { scale: 0, rotation: -90, duration: 0.6, ease: 'back.out(1.8)' }, DUR * 0.7);
}

function closeCase() {
  if (!current) return;
  const card = current, holder = card.querySelector('.work-card__media'), frame = slot.querySelector('.work-card__frame');
  const content = [...caseEl.querySelectorAll('.case__text > *'), closeBtn];
  tl?.progress(1).kill();
  const finish = () => {
    holder.appendChild(frame);
    gsap.set([frame, sheet, page, ...content, ...cards], { clearProps: 'all' });
    gsap.set(backdrop, { opacity: 0 });
    splits.forEach((s) => s.revert()); splits = [];
    caseEl.hidden = true; page.inert = false;
    document.documentElement.classList.remove('case-open');
    current = null;
    card.focus({ preventScroll: true });
  };
  if (reduceMotion) { gsap.to(caseEl, { opacity: 0, duration: 0.2, onComplete: () => { gsap.set(caseEl, { clearProps: 'opacity' }); finish(); } }); return; }

  // measure the card where it will be once the page is back at scale 1
  gsap.set(page, { scale: 1 });
  const dest = Flip.getState(holder);
  const toClip = clipFor(holder.getBoundingClientRect(), 10);
  gsap.set(page, { scale: PAGE_SCALE });

  // the frame stays inside the dialog until it lands, so it is never hidden behind the sheet
  tl = gsap.timeline({ defaults: { ease: EASE }, onComplete: finish })
    .to(content, { opacity: 0, duration: 0.22, ease: 'power2.in' }, 0)
    .add(Flip.fit(frame, dest, { duration: 0.8, ease: EASE, absolute: true, scale: false }), 0.1)
    .to(frame, { borderRadius: 10, duration: 0.8 }, 0.1)
    .to(sheet, { clipPath: toClip, duration: 0.8 }, 0.1)
    .to(page, { scale: 1, duration: 0.8 }, 0.1)
    .to(backdrop, { opacity: 0, duration: 0.5, ease: 'power2.inOut' }, 0.4)
    .to(cards, { opacity: 1, duration: 0.4, ease: 'none' }, 0.5);
}

cards.forEach((card) => card.addEventListener('click', (e) => { e.preventDefault(); openCase(card); }));
closeBtn.addEventListener('click', closeCase);
backdrop.addEventListener('click', closeCase);
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCase(); });
```

## Variants
- **Deep link** (seen on [Jesper Landberg](https://jesperlandberg.com/) and [Griflan Labs](https://labs.griflan.com/), both change the URL): in `openCase` call `history.pushState({ case: slug }, '', card.href)`; on the close button call `history.back()`; add `addEventListener('popstate', closeCase)`. Opening the URL directly should render the full page server-side.
- **Tiles fly out of the card** (seen on [Griflan Labs](https://labs.griflan.com/)): give the detail page a 3x2 grid of images that share `data-flip-id`s with six small tiles in the card; `Flip.from(state, { targets: tiles, stagger: 0.07, ease: 'expo.out' })` with `rotationX: 20` on the start state.
- **White-out hand-off** (seen on [Jesper Landberg](https://jesperlandberg.com/)): instead of keeping the image, fade a white layer over the flying frame (`opacity 0 → 1` over the flight) and drop the real page in underneath. Use it when the card is a WebGL texture you can't move into the DOM.
- **Snappier UI version**: `DUR = 0.55`, `EASE = 'expo.out'`, no page scale, text stagger at 0.3 s.

## Accessibility and performance
- Reduced motion: no flight and no clip. The dialog fades in over 0.25 s with the image already in place and all text visible; closing fades out.
- No-JS / failure: cards are real links to project pages, so everything still works. The dialog stays `hidden`.
- Keyboard and screen readers: the dialog has `role="dialog"`, `aria-modal` and a label; the page behind gets `inert`; focus moves to the close button and back to the card; Escape closes.
- Mobile and touch: the dialog becomes one column with the hero on top (the flight still works, it just lands at the top). Tap targets stay 48 px.
- Performance: Flip with `scale: false` animates the frame's width and height, which is a layout change on one element only; everything else is transform, opacity and clip-path. Lock page scroll while open and give the sheet `overscroll-behavior: contain`.

## Common mistakes
- Moving the image back into the card at the start of the close. It is then painted under the opaque sheet and vanishes; keep it in the dialog and `Flip.fit` it to the card, reparent at the end.
- Measuring the card while the page behind is still scaled down. The image lands 4% off and jumps; measure at scale 1 as shown.
- Letting Flip scale the image (`scale: true`). The card and the hero have different aspect ratios, so the picture squashes. Animate width and height, with `object-fit: cover` inside.
- Leaving inline styles from the close timeline on the text. The next open animates from 0 to 0 and the page looks empty; clear them in `finish()`.
- Starting the text too late. If people wait for the title after the image has landed, the page feels slow; overlap it with the last 45% of the flight.

## Pairs well with
- **20 grid-list switch**: the same cards can morph into a list view; both use Flip and the same item markup.
- **28 cursor label**: a "View case" label on the cards sets up the click.
- **06 line mask reveal**: use the same line rise for every heading so the detail page's title feels native.
- **36 shared-element morph**: use it for real page-to-page navigation, and this effect for in-page quick views.
