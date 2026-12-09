# 20 · Grid to list switch

> One click and the same projects slide from a thumbnail grid into an index list (and back): every image, title and year flies to its new slot instead of being swapped out.

| | |
|---|---|
| Category | Cards and galleries |
| Trigger | click |
| Intensity | medium |
| Difficulty | medium |
| Stack | GSAP + Flip |
| Seen on | [Carter Ogunsola](https://carterogunsola.com/) ([SOTD Nov 19, 2026](https://www.awwwards.com/sites/carter-ogunsola)) · [Partizan](https://partizan.com/) ([SOTD Jul 26, 2026](https://www.awwwards.com/sites/partizan)) · [Julien Calot](https://www.juliencalot.com/) ([SOTD Jul 8, 2026](https://www.awwwards.com/sites/julien-calot)) · [Pacôme Pertant](https://pacomepertant.com/) ([SOTD Jun 9, 2026](https://www.awwwards.com/sites/pacome-pertant-portfolio)) · [PSP Production](https://productionportugal.com/) ([SOTD Nov 18, 2026](https://www.awwwards.com/sites/psp-production)) |
| Demo | [`demos/20-grid-list-switch.html`](../../demos/20-grid-list-switch.html) |

## What happens
1. A segmented switch (Grid / List) sits above a 4-column grid of project cards. The active option has a dark pill behind it.
2. Click **List**: the pill slides across (0.5 s), and over 0.9 s every thumbnail shrinks into a small square at the start of its row while the titles grow from 19 px card captions into 34 px index lines. Rows leave one after another, 30 ms apart, so the morph ripples down the page.
3. Once the rows have landed, hairline dividers fade in between them (0.4 s, 0.5 s delay), and hovering a row slides in an arrow.
4. Click **Colour** (a second switch): the same Flip moves the items into a new order, sorted by hue, so the index reads as a gradient (Julien Calot's colour index).
5. Click **Grid** again and everything flies back. A second click mid-flight jumps the running morph to its end and starts the next one from there, so rapid clicks never break the layout.

## Use it when / skip it when
- Use it on work indexes, shop listings, archives and team pages where people browse two ways: looking (grid) and scanning (list).
- Use it when both views show the same pieces (image, title, meta) in different sizes. That is what makes the morph read as "the same objects".
- Skip it when the two views share almost nothing (a full-screen slider and a thumbnail grid). Cross-fade instead (Partizan variant below).
- Skip it for lists longer than about 40 items. Every visible part is measured and animated; filter or paginate first.
- For one card opening into a full page, use **19 card to page**.

## Motion values
- Duration 0.9 s, `power3.inOut` (CSS `cubic-bezier(0.65, 0, 0.35, 1)`). Carter Ogunsola's wheel-to-list straightening takes about 1 s.
- Stagger 0.03 s per row (by the item's new position, not per part), so a row's thumb, title and year move together.
- `scale: true` in Flip: the thumbnail scales rather than resizing, so it stays on the GPU. Titles scale too, which is what makes 19 px grow smoothly to 34 px.
- Switch pill: 0.5 s, `cubic-bezier(0.22, 1, 0.36, 1)` on `transform` and `width`.
- Dividers: opacity 0.4 s after a 0.5 s delay in list view, so they never cut across items in flight.
- Partizan's list-to-grid settle: the grid comes in at scale 0.97 and settles to 1 in about 0.5 s.

## Build it
A plain list of links whose CSS has two layouts (`.gl` and `.gl.is-list`). The JS only flips the class (or re-orders the items) and lets Flip animate from the old boxes to the new ones.

### HTML
```html
<div class="gl-tools">
  <div class="gl-seg" data-group="view" role="group" aria-label="Layout">
    <span class="gl-seg__pill"></span>
    <button type="button" data-value="grid" aria-pressed="true">Grid</button>
    <button type="button" data-value="list" aria-pressed="false">List</button>
  </div>
  <div class="gl-seg" data-group="sort" role="group" aria-label="Order">
    <span class="gl-seg__pill"></span>
    <button type="button" data-value="date" aria-pressed="true">Date</button>
    <button type="button" data-value="colour" aria-pressed="false">Colour</button>
  </div>
</div>

<ul class="gl">
  <!-- data-hue: the image's dominant hue (0 to 360), used by the colour sort -->
  <li class="gl-item" data-hue="5">
    <a href="/work/pell-optics">
      <div class="gl-thumb"><img src="pell.jpg" alt=""></div>
      <h3 class="gl-title">Pell Optics</h3>
      <p class="gl-meta">E-commerce</p>
      <span class="gl-year">2026</span>
    </a>
  </li>
  <li class="gl-item" data-hue="140">
    <a href="/work/lumen-baths">
      <div class="gl-thumb"><img src="lumen.jpg" alt=""></div>
      <h3 class="gl-title">Lumen Baths</h3>
      <p class="gl-meta">Wayfinding</p>
      <span class="gl-year">2026</span>
    </a>
  </li>
  <!-- more items -->
</ul>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/Flip.min.js"></script>
```

### CSS
```css
:root { --gl-ink: #111; --gl-paper: #f1eee8; --gl-muted: #6b675f; --gl-chip: #e4e0d7; --gl-line: rgb(17 17 17 / 0.14); --gl-accent: #ff5b1f; }
html:not(.js) .gl-tools { display: none; }          /* the switch needs JS */
.gl-tools { display: flex; gap: 12px; }

/* segmented switch with a sliding pill */
.gl-seg { position: relative; display: flex; padding: 4px; border-radius: 99px; background: var(--gl-chip); }
.gl-seg button { position: relative; z-index: 1; border: 0; background: none; padding: 9px 16px; border-radius: 99px;
  font: 600 12px/1 ui-monospace, monospace; text-transform: uppercase; color: var(--gl-muted); cursor: pointer; transition: color 0.3s; }
.gl-seg button[aria-pressed="true"] { color: var(--gl-paper); }
.gl-seg button:focus-visible { outline: 2px solid var(--gl-accent); outline-offset: 2px; }
.gl-seg__pill { position: absolute; top: 4px; bottom: 4px; left: 0; border-radius: 99px; background: var(--gl-ink);
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), width 0.5s cubic-bezier(0.22, 1, 0.36, 1); }

/* grid view */
.gl { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 30px 20px; }
.gl-item a { position: relative; display: grid; grid-template-columns: 1fr auto; grid-template-areas: "thumb thumb" "title year" "meta year";
  align-items: baseline; column-gap: 12px; color: var(--gl-ink); text-decoration: none; }
.gl-thumb { grid-area: thumb; width: 100%; aspect-ratio: 16 / 10; overflow: hidden; border-radius: 8px; margin-bottom: 12px; background: var(--gl-chip); }
.gl-thumb img { width: 100%; height: 100%; object-fit: cover; transition: scale 0.7s cubic-bezier(0.22, 1, 0.36, 1); }
/* justify-self: start keeps text boxes as wide as their text, so Flip can scale them cleanly */
.gl-title { grid-area: title; justify-self: start; margin: 0; font-size: 19px; font-weight: 600; letter-spacing: -0.025em; line-height: 1.1; white-space: nowrap; }
.gl-meta { grid-area: meta; justify-self: start; margin: 3px 0 0; font: 11px ui-monospace, monospace; text-transform: uppercase; color: var(--gl-muted); white-space: nowrap; }
.gl-year { grid-area: year; font: 11px ui-monospace, monospace; color: var(--gl-muted); }
.gl-item a::before { content: ""; position: absolute; inset: 0 0 auto; height: 1px; background: var(--gl-line); opacity: 0; transition: opacity 0.2s; }
.gl-item a::after { content: "\2192"; position: absolute; right: 4px; top: 50%; translate: -12px -50%; opacity: 0; font-size: 20px;
  transition: opacity 0.3s, translate 0.4s cubic-bezier(0.22, 1, 0.36, 1); }
.gl:not(.is-list) .gl-item a:is(:hover, :focus-visible) img { scale: 1.06; }
.gl-item a:focus-visible { outline: 2px solid var(--gl-accent); outline-offset: 4px; border-radius: 6px; }

/* list view: same elements, new grid areas */
.gl.is-list { grid-template-columns: 1fr; gap: 0; }
.gl.is-list .gl-item a { grid-template-columns: 76px minmax(0, 1fr) 260px 90px; grid-template-areas: "thumb title meta year";
  align-items: center; column-gap: 28px; padding: 9px 44px 9px 0; }
.gl.is-list .gl-thumb { margin: 0; border-radius: 4px; }
.gl.is-list .gl-title { font-size: 34px; letter-spacing: -0.04em; }
.gl.is-list .gl-meta { margin: 0; }
.gl.is-list .gl-year { justify-self: end; }
.gl.is-list .gl-item a::before { opacity: 1; transition: opacity 0.4s 0.5s; }   /* dividers wait for the rows */
.gl.is-list .gl-item:last-child a { box-shadow: inset 0 -1px var(--gl-line); }
.gl.is-list .gl-item a:is(:hover, :focus-visible)::after { opacity: 1; translate: 0 -50%; }

@media (max-width: 760px) {
  .gl { grid-template-columns: 1fr 1fr; gap: 22px 12px; }
  .gl.is-list .gl-item a { grid-template-columns: 56px minmax(0, 1fr) 44px; grid-template-areas: "thumb title year"; column-gap: 14px; padding-right: 0; }
  .gl.is-list .gl-title { font-size: 22px; }
  .gl.is-list .gl-meta { display: none; }
}
```

### JS
```js
document.documentElement.classList.add('js');
gsap.registerPlugin(Flip);

const GridList = (() => {
  const list = document.querySelector('.gl');
  const items = [...list.children];
  items.forEach((li, i) => { li.dataset.order = i; li.dataset.slot = i; });
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PARTS = '.gl-thumb, .gl-title, .gl-meta, .gl-year';
  let flip;

  // capture every part, change the layout, then let Flip animate from the old boxes
  function morph(change) {
    flip?.progress(1);                               // finish a running morph first
    const state = Flip.getState(list.querySelectorAll(PARTS));
    change();
    if (reduceMotion) return;                        // instant switch
    flip = Flip.from(state, {
      duration: 0.9, ease: 'power3.inOut', scale: true,
      stagger: (i, el) => el.closest('.gl-item').dataset.slot * 0.03,   // per row, not per part
    });
  }
  const setView = (view) => morph(() => list.classList.toggle('is-list', view === 'list'));
  const setSort = (by) => morph(() => {
    const sorted = [...items].sort((a, b) =>
      by === 'colour' ? a.dataset.hue - b.dataset.hue : a.dataset.order - b.dataset.order);
    sorted.forEach((li, slot) => { li.dataset.slot = slot; list.appendChild(li); });
  });
  return { setView, setSort };
})();

// segmented switches
document.querySelectorAll('.gl-seg').forEach((seg) => {
  const pill = seg.querySelector('.gl-seg__pill');
  const buttons = [...seg.querySelectorAll('button')];
  const place = (b) => { pill.style.width = b.offsetWidth + 'px'; pill.style.transform = `translateX(${b.offsetLeft}px)`; };
  buttons.forEach((b) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    buttons.forEach((x) => x.setAttribute('aria-pressed', x === b));
    place(b);
    seg.dataset.group === 'view' ? GridList.setView(b.dataset.value) : GridList.setSort(b.dataset.value);
  }));
  const init = () => place(buttons.find((b) => b.getAttribute('aria-pressed') === 'true'));
  init();
  document.fonts?.ready.then(init);                  // button widths change when the font loads
});
```

## Variants
- **Cross-fade with scale settle** (seen on [Partizan](https://partizan.com/)): keep two sibling containers and skip Flip. `gsap.timeline().to(oldView, { autoAlpha: 0, duration: 0.3 }).fromTo(newView, { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power3.out' })`. Use it when the two views share little.
- **Colour index** (seen on [Julien Calot](https://www.juliencalot.com/)): the `setSort('colour')` above. To compute `data-hue` automatically, draw each image into a 1x1 canvas, read the averaged pixel, and convert it to HSL. Julien's posters also rise 20 to 30 px into place with a fade; add `onEnter: (els) => gsap.from(els, { y: 24, opacity: 0, stagger: 0.03 })` for items Flip sees for the first time.
- **Arc / wheel layout** (seen on [Carter Ogunsola](https://carterogunsola.com/)): add a third class whose items are absolutely placed on a big circle (`x = r(1 - cos θ)`, `y = r sin θ`, `rotate = θ`, set inline per item) and Flip into it with `props: 'rotate'` in `getState`.
- **Shrink then explode** (seen on [PSP Production](https://productionportugal.com/)): for a grid-to-full-screen switch, scale the whole grid wrapper to 0.2, swap in the full-screen view, then scale it from 0.2 to 1 over about 1.2 s.

## Accessibility and performance
- Reduced motion: the class (or order) changes at once with no Flip; the pill still moves, which is fine. Both layouts are fully readable.
- No-JS / failure: the grid renders as normal links and the switch is hidden (`html:not(.js) .gl-tools`), so nobody gets buttons that do nothing.
- Keyboard and screen readers: the switches are real `<button>`s with `aria-pressed` in a labelled `role="group"`. Re-ordering moves DOM nodes, so tab order follows the visual order.
- Mobile and touch: the grid drops to 2 columns and the list hides the meta column. The morph still runs; it is click-driven, so no hover is needed.
- Performance: Flip animates transforms only. `getState` reads layout once per click, not per frame. Keep autoplaying videos paused during the 0.9 s morph if your thumbnails are videos.

## Common mistakes
- Flipping the whole `<li>` instead of its parts. The card then stretches into a row and the text squashes; flip the thumb, title, meta and year separately.
- Text boxes that fill their grid cell (`justify-self: stretch`). Flip then scales a 300 px box into an 800 px one and the text smears sideways; keep text boxes as wide as their text.
- Starting a new `getState` while a morph is running without finishing it. The captured boxes are mid-flight and the next morph starts from the wrong place; call `flip.progress(1)` first.
- Staggering per part. The thumbnail leaves before its own title and the rows tear; stagger by the item's slot.
- Dividers that are visible during the flight. They cut through moving titles; fade them in after the rows land.

## Pairs well with
- **29 list hover preview**: in list view, show a floating preview of the hovered row's image.
- **19 card to page**: clicking a grid card opens the case study with the same Flip language.
- **06 line mask reveal**: reveal the page heading before the grid settles in.
- **33 infinite focus menu**: a third, scroll-driven way to browse the same index.
