# 36 · Shared-element morph

> The thumbnail you click grows into the next page's hero image and its caption grows into the headline, while the brand line rearranges itself and the rest of the page cross-fades around them.

| | |
|---|---|
| Category | Page transitions |
| Trigger | click |
| Intensity | medium |
| Difficulty | medium |
| Stack | View Transitions API (CSS + one JS call), GSAP Flip as the fallback |
| Seen on | [Wolverine Worldwide](https://www.wolverineworldwide.com/) ([SOTD Jun 24, 2026](https://www.awwwards.com/sites/wolverine-worldwide)) · [Jesper Landberg](https://jesperlandberg.com/) ([SOTD Sep 29, 2026](https://www.awwwards.com/sites/jesper-landberg-4)) |
| Demo | [`demos/36-shared-element-morph.html`](../../demos/36-shared-element-morph.html) |

## What happens
1. The visitor clicks a cover in a row of four.
2. The cover lifts out of the grid and travels and grows into the detail page's hero image (0.75 s, power4.inOut). Its small caption travels with it and scales up into the big title on the right.
3. At the same time the brand line, stacked as three words on the index, slides into three columns across the top. Everything that isn't shared cross-fades (0.4 s).
4. About 0.4 s in, the detail page's kicker, description and buttons rise in one after another (70 ms apart).
5. "All titles" (or the browser's back button) runs the same morph in reverse, landing the image back in its slot in the grid.

## Use it when / skip it when
- Use it for list → detail moves where one object carries over: a product card to the product page, a project thumbnail to the case study, an article card to the article, an avatar to a profile.
- Use it to keep a recurring brand line or logo continuous across pages (Wolverine Worldwide's three words).
- Skip it when nothing visually matches between the two states; a forced morph between unrelated shapes looks broken. Use 35 (brush-stroke wipe) or a plain cross-fade.
- Skip it for one card expanding inside the same page with no route change; use 19 (card opens into the page).

## Motion values
- Morph: 0.75 s, `power4.inOut` (`cubic-bezier(0.76, 0, 0.24, 1)`). Wolverine Worldwide moves its headline words in about 0.6 s with expo.out; Jesper Landberg's card-to-page runs 0.35 to 0.4 s with a strong ease-out. Use the shorter, ease-out version for small UI elements.
- Root cross-fade: 0.4 s.
- Title: old snapshot fades out in 0.25 s and new fades in over 0.45 s, which hides most of the ghosting while text scales.
- Detail content: rise 18 px and fade, 0.7 s `expo.out`, 70 ms stagger, starting 0.42 s after the click (Jesper Landberg reveals lines 60 to 80 ms apart).
- Fallback (Flip): same duration and ease, `absolute: true, scale: true, nested: true`.

## Build it
Give the two matching elements the same `view-transition-name` only for the duration of the change, wrap the DOM update in `document.startViewTransition()`, and let CSS shape the animation. The same function falls back to GSAP Flip, which matches elements by `data-flip-id`.

### HTML
```html
<h2 class="brand"><span>Brightwater</span><span>Press</span><span>Spring list</span></h2>

<section data-view="index">
  <button class="item" type="button" data-id="salt-hours">
    <span class="item__img"><img src="/img/salt-hours.jpg" alt=""></span>
    <span class="item__title">Salt Hours</span>
  </button>
  <!-- more items -->
</section>

<section data-view="detail" hidden>
  <button type="button" data-back>&larr; All titles</button>
  <div class="detail__img" data-detail-img><img alt=""></div>
  <h1 class="detail__title" tabindex="-1" data-detail-title></h1>
  <p class="reveal" style="--d:1" data-detail-text></p>
</section>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/Flip.min.js"></script>
```

### CSS
```css
:root { --morph-ease: cubic-bezier(0.76, 0, 0.24, 1); --morph-dur: .75s; }

/* Morphing text must keep its aspect ratio: no wrapping, shrink-wrapped width */
.item__title, .detail__title { width: fit-content; white-space: nowrap; }
.item__img, .detail__img { aspect-ratio: 4 / 5; overflow: hidden; }
.item__img img, .detail__img img { width: 100%; height: 100%; object-fit: cover; }

/* A brand line that rearranges between pages: permanent names */
.brand { display: grid; }
.brand span:nth-child(1) { view-transition-name: brand-1; }
.brand span:nth-child(2) { view-transition-name: brand-2; }
.brand span:nth-child(3) { view-transition-name: brand-3; }
[data-page="detail"] .brand { grid-template-columns: repeat(3, 1fr); font-size: .4em; }

::view-transition-group(*) { animation-duration: var(--morph-dur); animation-timing-function: var(--morph-ease); }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: .4s; }
/* Keep the crop while the image box changes shape */
::view-transition-old(hero-img), ::view-transition-new(hero-img) { height: 100%; object-fit: cover; }
::view-transition-group(hero-img) { overflow: clip; border-radius: 4px; }
::view-transition-old(hero-title) { animation-duration: .25s; }
::view-transition-new(hero-title) { animation-duration: .45s; }

/* The new page is live during the transition, so its own entrance animations play through it */
.reveal { animation: rise .7s cubic-bezier(0.16, 1, 0.3, 1) both; animation-delay: calc(var(--d, 0) * 70ms + 420ms); }
@keyframes rise { from { opacity: 0; translate: 0 18px; } }
[hidden] { display: none !important; }

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
  .reveal { animation: none; }
}
```

### JS
```js
const $ = (s) => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (window.Flip) gsap.registerPlugin(Flip);
let current = null; // id of the open item, or null on the index

// Only the travelling pair gets a name; two visible elements may never share one
function nameShared(id) {
  document.querySelectorAll('[data-shared]').forEach((el) => { el.style.viewTransitionName = ''; el.removeAttribute('data-flip-id'); el.removeAttribute('data-shared'); });
  if (!id) return;
  const pairs = [[`.item[data-id="${id}"] .item__img`, '[data-detail-img]', 'hero-img'], [`.item[data-id="${id}"] .item__title`, '[data-detail-title]', 'hero-title']];
  for (const [a, b, name] of pairs) for (const el of [$(a), $(b)]) {
    el.style.viewTransitionName = name; el.dataset.flipId = name; el.dataset.shared = '';
  }
}

function render(id) {
  document.body.dataset.page = id ? 'detail' : 'index';
  $('[data-view="index"]').hidden = !!id;
  $('[data-view="detail"]').hidden = !id;
  if (id) {
    const item = $(`.item[data-id="${id}"]`);
    $('[data-detail-img] img').src = item.querySelector('img').src;
    $('[data-detail-title]').textContent = item.querySelector('.item__title').textContent;
    document.querySelectorAll('.reveal').forEach((el) => { el.style.animation = 'none'; el.offsetWidth; el.style.animation = ''; }); // replay
  }
  current = id;
}

async function go(id, push = true) {
  if (id === current) return;
  const shared = id || current;
  if (push) history.pushState({ id }, '', id ? `#${id}` : location.pathname);
  if (reduce) render(id);
  else {
    nameShared(shared);
    if (document.startViewTransition) {
      await document.startViewTransition(() => render(id)).finished;
    } else if (window.Flip) {
      const targets = '[data-flip-id], .brand span';
      const state = Flip.getState(targets);
      render(id);
      await Flip.from(state, { targets, duration: 0.75, ease: 'power4.inOut', absolute: true, scale: true, nested: true });
    } else render(id);
    nameShared(null);
  }
  (id ? $('[data-detail-title]') : $(`.item[data-id="${shared}"]`)).focus({ preventScroll: true });
}

document.addEventListener('click', (e) => {
  const item = e.target.closest('.item');
  if (item) go(item.dataset.id);
  if (e.target.closest('[data-back]')) go(null);
});
addEventListener('popstate', (e) => go(e.state?.id ?? null, false));
```

## Variants
- **Across real page loads** (multi-page sites): add `@view-transition { navigation: auto; }` to both pages' CSS and give the matching elements the same `view-transition-name` on each page (set the name on the clicked card in a `pageswap` listener, and on the hero in `pagereveal`). No JS router needed in Chrome and Safari 18.2+.
- **Headline words to columns** (seen on [Wolverine Worldwide](https://www.wolverineworldwide.com/)): permanent names on each word (`brand-1..3`) and a different grid on the next page is all it takes; set `::view-transition-group(brand-2) { animation-delay: 60ms }` and so on for a slight stagger.
- **Card unbends into a white page** (seen on [Jesper Landberg](https://jesperlandberg.com/)): name the card container instead of the image, give the detail page a white panel with the same name, and add `::view-transition-new(card) { animation: fade-in .2s .15s both }` so the card's image dissolves into white mid-flight; then reveal the text.

## Accessibility and performance
- Reduced motion: the state changes instantly (no morph, no rise). Focus still moves to the new heading, or back to the card.
- No-JS / failure: make each item a real link to its own page. Without `startViewTransition` and without Flip, `go()` falls back to an instant swap.
- History: `pushState` plus `popstate` keeps Back and Forward working, and runs the morph in reverse.
- Mobile and touch: works as is. Keep the shared elements the same aspect ratio in both states, or use the `object-fit` rule above, so nothing stretches.
- Performance: the browser snapshots and composites; only names elements that actually travel. Twenty named elements means twenty layers. Large text scaled up from a small snapshot looks soft for a moment; keep the old snapshot's fade short.

## Common mistakes
- Leaving `view-transition-name` on every card permanently. Duplicate visible names abort the transition with an error; name only the pair, then clear it.
- Wrapping text in the morphing element. The two snapshots have different aspect ratios and the title squashes mid-flight; use `white-space: nowrap` and `width: fit-content`.
- Hiding the old page with a fade-out tween before calling `startViewTransition`. The old snapshot is then blank; let the API do the cross-fade.
- An image that changes aspect ratio without `object-fit: cover` on the old and new snapshots: it stretches.
- Not resetting entrance animations, so they only play the first time the detail view opens.

## Pairs well with
- 19 (card opens into the page): same idea inside one page; use both on one site and keep the timings equal.
- 06 (line mask reveal): reveal the detail page's longer copy after the morph lands.
- 20 (grid to list switch): the index can switch layout with Flip using the same timing tokens.
