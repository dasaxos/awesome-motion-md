# 34 · Smart nav pill

> The header slides away as you scroll down, drops back in as a compact dark pill the moment you scroll up, and its menu opens into a blurred panel whose cards grow down from the pill one after another.

| | |
|---|---|
| Category | Navigation |
| Trigger | scroll, click |
| Intensity | subtle |
| Difficulty | easy |
| Stack | CSS transitions + a few lines of JS (scroll direction, class toggles) |
| Seen on | [Wolverine Worldwide](https://www.wolverineworldwide.com/) ([SOTD Jun 24, 2026](https://www.awwwards.com/sites/wolverine-worldwide)) · [Pensatori Irrazionali](https://pensatori-irrazionali.com/) ([SOTD Sep 20, 2026](https://www.awwwards.com/sites/pensatori-irrazionali)) |
| Demo | [`demos/34-smart-nav-pill.html`](../../demos/34-smart-nav-pill.html) |

## What happens
1. At the top of the page the full header sits across the width: logo, links, menu button.
2. Past the first 120 px, any downward scroll slides the header up and out (0.4 s, expo.out).
3. Any upward scroll drops in a compact dark pill, centred at the top. It slides down 0.45 s while its clip opens from the middle outwards (0.6 s), so it reads as unfolding rather than sliding. Back near the top, the pill leaves and the full header returns.
4. Clicking "Menu" blurs and dims the page, opens a dark translucent panel under the pill from the top down (0.45 s), and grows three image cards from thin strips to full height, 60 ms apart, with their photos and labels fading in behind them.
5. Closing reverses in the opposite order: cards collapse first (0.3 s, last card first), then the panel closes 0.18 s later.

## Use it when / skip it when
- Use it on long pages where big type, video and images need the full screen: editorial pages, case studies, product stories, brand sites.
- Use the card menu when the menu should also sell (new season, three featured products, latest news).
- Skip the hide-on-scroll part for apps and dashboards where navigation is used constantly; keep a static header.
- Skip the cards for menus with more than about five destinations; use a plain full-screen list or 33 (infinite focus menu).

## Motion values
- Header hide/show: 0.4 s, `expo.out` (`cubic-bezier(0.16, 1, 0.3, 1)`), `translateY(-110%)` (Wolverine Worldwide: about 0.4 s).
- Thresholds: full header within the first 120 px; ignore scroll changes under 6 px so trackpad jitter doesn't flicker it.
- Pill in: `translate` from `-160%` to 0 in 0.45 s plus `clip-path: inset(0 32% round 99px)` → `inset(0 0 round 99px)` in 0.6 s, both expo.out.
- Panel: `clip-path: inset(0 0 100% 0)` → `inset(0)`, 0.45 s expo.out (Wolverine: about 0.35 s; Pensatori Irrazionali: 0.25 s).
- Cards: `scaleY(0.04)` → 1 from the top edge, 0.5 s expo.out, 60 ms stagger, first card 90 ms after the panel starts (Wolverine: ~60 ms; Pensatori: ~70 ms apart, 0.4 s each). Images fade 0.4 s and settle from `scale 1.08`.
- Close: cards 0.3 s with a reversed 40 ms stagger, panel 0.4 s starting 0.18 s later. The whole cascade stays under 0.6 s; slower feels like the menu is in the way.
- Scrim: `rgba(14, 14, 16, .3)` with `backdrop-filter: blur(8px)`, 0.4 s fade.

## Build it
Two separate elements (full header and pill), because their layouts differ. JS only sets `data-nav` on `<html>` and toggles `menu-open`; CSS transitions do the motion, so interrupted states always resolve cleanly.

### HTML
```html
<header class="nav-full">
  <a class="logo" href="/">Mono Runner</a>
  <nav class="nav-full__links" aria-label="Main"><a href="/shoes">Shoes</a><a href="/journal">Journal</a></nav>
  <button class="nav-btn" type="button" data-menu-btn aria-expanded="false" aria-controls="menu">Menu</button>
</header>

<div class="pill">
  <a class="logo" href="/">Mono Runner</a>
  <button class="pill__btn" type="button" data-menu-btn aria-expanded="false" aria-controls="menu">Menu</button>
  <a class="pill__btn pill__btn--hot" href="/shop">Shop</a>
</div>

<div class="scrim" data-scrim></div>
<div class="menu" id="menu" data-menu inert>
  <div class="menu__intro"><h2>New season</h2><a href="/shop">Shop all</a></div>
  <div class="menu__cards">
    <a class="card" href="/road" style="--i:0"><img src="/img/road.jpg" alt=""><span>Road</span></a>
    <a class="card" href="/trail" style="--i:1"><img src="/img/trail.jpg" alt=""><span>Trail</span></a>
    <a class="card" href="/night" style="--i:2"><img src="/img/night.jpg" alt=""><span>Night</span></a>
  </div>
</div>
```

### CSS
```css
:root { --nav-ink: #111; --pill-bg: rgba(17, 17, 17, .92); --pill-fg: #f1eee8; --panel-bg: rgba(20, 20, 23, .86);
  --accent: #ff5b1f; --ease: cubic-bezier(0.16, 1, 0.3, 1); }

.nav-full { position: fixed; inset: 0 0 auto; z-index: 40; display: flex; justify-content: space-between; align-items: center;
  padding: 18px 32px; color: var(--nav-ink); transition: transform .4s var(--ease); }
[data-nav="hidden"] .nav-full, [data-nav="pill"] .nav-full { transform: translateY(-110%); }
.nav-full:focus-within { transform: none !important; } /* keyboard users always see it */

.pill { position: fixed; left: 50%; top: 14px; z-index: 41; display: flex; align-items: center; gap: 6px; padding: 6px 6px 6px 18px;
  border-radius: 99px; background: var(--pill-bg); color: var(--pill-fg); backdrop-filter: blur(12px);
  translate: -50% -160%; clip-path: inset(0 32% round 99px);
  transition: translate .45s var(--ease), clip-path .6s var(--ease); }
[data-nav="pill"] .pill, .menu-open .pill { translate: -50% 0; clip-path: inset(0 0 round 99px); }
.logo { color: inherit; font-weight: 700; letter-spacing: -.03em; text-decoration: none; }
.pill__btn { border: 0; border-radius: 99px; padding: 10px 14px; background: none; color: inherit; font: inherit; text-decoration: none; cursor: pointer; }
.pill__btn--hot { background: var(--accent); color: #111; }

.scrim { position: fixed; inset: 0; z-index: 38; background: rgba(14, 14, 16, .3); backdrop-filter: blur(8px);
  opacity: 0; visibility: hidden; transition: opacity .4s, visibility 0s .4s; }
.menu-open .scrim { opacity: 1; visibility: visible; transition: opacity .4s; }

.menu { position: fixed; left: 50%; top: 76px; z-index: 39; width: min(860px, calc(100vw - 32px)); translate: -50% 0;
  display: grid; grid-template-columns: .9fr 2fr; gap: 20px; padding: 20px; border-radius: 22px;
  background: var(--panel-bg); color: var(--pill-fg); backdrop-filter: blur(16px);
  clip-path: inset(0 0 100% 0 round 22px); visibility: hidden;
  transition: clip-path .4s var(--ease) .18s, visibility 0s .6s; }              /* closing: after the cards */
.menu-open .menu { clip-path: inset(0 0 0 0 round 22px); visibility: visible; transition: clip-path .45s var(--ease); }
.menu__cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.card { position: relative; height: clamp(200px, 38vh, 320px); border-radius: 14px; overflow: hidden; color: inherit;
  transform: scaleY(.04); transform-origin: top;
  transition: transform .3s var(--ease) calc((2 - var(--i)) * 40ms); }          /* closing: last card first */
.card img { width: 100%; height: 100%; object-fit: cover; opacity: 0; scale: 1.08; transition: opacity .2s, scale .6s var(--ease); }
.card span { position: absolute; left: 14px; bottom: 12px; opacity: 0; transition: opacity .2s; }
.menu-open .card { transform: none; transition: transform .5s var(--ease) calc(var(--i) * 60ms + 90ms); }
.menu-open .card img { opacity: 1; scale: 1; transition: opacity .4s calc(var(--i) * 60ms + 200ms), scale .8s var(--ease) calc(var(--i) * 60ms + 90ms); }
.menu-open .card span { opacity: 1; transition: opacity .3s calc(var(--i) * 60ms + 320ms); }

@media (max-width: 720px) { .nav-full__links { display: none; } .menu { grid-template-columns: 1fr; } .card { height: 160px; } }
@media (prefers-reduced-motion: reduce) {
  .nav-full, .pill, .menu, .card, .card img, .card span { transition-duration: .01s !important; transition-delay: 0s !important; }
}
```

### JS
```js
const root = document.documentElement;
const TOP = 120, DELTA = 6;
let lastY = scrollY, ticking = false;
root.dataset.nav = 'top';

function updateNav() {
  ticking = false;
  const y = Math.max(0, scrollY), dy = y - lastY; // max(): iOS overscroll reports negative values
  if (root.classList.contains('menu-open')) { lastY = y; return; }
  if (y < TOP) root.dataset.nav = 'top';
  else if (dy > DELTA) root.dataset.nav = 'hidden';
  else if (dy < -DELTA) root.dataset.nav = 'pill';
  if (Math.abs(dy) > DELTA || y < TOP) lastY = y;   // small moves accumulate until they pass DELTA
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateNav); } }, { passive: true });

const menu = document.querySelector('[data-menu]');
const buttons = [...document.querySelectorAll('[data-menu-btn]')];
let opener = null;
function setMenu(open, from) {
  root.classList.toggle('menu-open', open);
  buttons.forEach((b) => b.setAttribute('aria-expanded', String(open)));
  menu.toggleAttribute('inert', !open);
  if (open) { opener = from; setTimeout(() => menu.querySelector('a').focus({ preventScroll: true }), 200); }
  else opener?.focus({ preventScroll: true });
}
buttons.forEach((b) => b.addEventListener('click', () => setMenu(!root.classList.contains('menu-open'), b)));
document.querySelector('[data-scrim]').addEventListener('click', () => setMenu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) setMenu(false); });
```

## Variants
- **Corner panel with a news cascade** (seen on [Pensatori Irrazionali](https://pensatori-irrazionali.com/)): open the panel from the menu button's corner (`transform-origin: top right`, `scale .9 → 1` and fade, 0.25 s), with nav links on the right and news cards on the left that drop from `translateY(-24px)` 70 ms apart, 0.4 s each. Dim the page to about 50% instead of blurring it.
- **Scrubbed hide** (seen on [Wolverine Worldwide](https://www.wolverineworldwide.com/)): with Lenis, move the header by the scroll delta instead of toggling (`y = clamp(y - dy, -h, 0)` every frame), so it tracks the finger 1:1 and settles open or closed when scrolling stops.
- **Progress pill**: add a 2 px bar inside the pill whose `scaleX` follows page progress (CSS `animation-timeline: scroll()` where supported).

## Accessibility and performance
- Reduced motion: transitions shrink to 0.01 s, so the header, pill and menu still change state (nothing hidden), just without travel.
- No-JS / failure: `data-nav` is never set, so the full header stays visible and fixed; the menu stays closed, so keep the main links in the header too.
- Keyboard and screen readers: `aria-expanded` on both menu buttons, `inert` on the closed panel, focus moves to the first link on open and back to the button on close, Escape closes. `:focus-within` keeps the full header on screen when it's tabbed into while hidden.
- Mobile and touch: works as is. Stack the panel to one column and keep cards short; the pill keeps the menu one tap away.
- Performance: transforms, clip-path and opacity only; the scroll handler runs at most once per frame. `backdrop-filter` on a full-screen scrim is costly on old phones: drop the blur there and keep the dim.

## Common mistakes
- Reacting to every 1 px of scroll. Trackpads and momentum scrolling make the header twitch; use a small delta and accumulate.
- Hiding the header inside the hero. Keep it until the visitor is past the first screen (`TOP`).
- Morphing one header between full and pill by animating `width` and `padding`. It reflows every frame and the text jumps; use two elements.
- A menu cascade over about 0.6 s. The menu should feel instant; stagger only the decoration.
- Forgetting to freeze the nav state while the menu is open, so a scroll behind the scrim hides the pill the menu hangs from.

## Pairs well with
- 18 (footer reveal): the pill stays reachable while the page lifts off a fixed footer.
- 33 (infinite focus menu): use it as the fullscreen menu behind the pill.
- 17 (theme shift): switch the pill between dark and light as sections change colour.
