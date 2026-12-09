# Motion tokens and personalities

Award-winning sites don't feel premium because they have many effects. They feel premium because **every move on the page comes from one small set of timings and curves**. Pick a personality, set its tokens once, and build every effect from them.

All values below were measured or estimated on the 30 sites in [`sites.md`](sites.md).

## Contents
- [Base scale](#base-scale)
- [Easing reference (GSAP and CSS)](#easing-reference)
- [The six personalities](#the-six-personalities)
- [Setting tokens in code](#setting-tokens-in-code)
- [Rules that apply to every personality](#rules-that-apply-to-every-personality)

## Base scale

| Token | Typical value | Used for | Seen on |
|---|---|---|---|
| `micro` | 0.2 to 0.35 s | hover colour, underline, button press | everywhere |
| `ui` | 0.4 to 0.6 s | menus, toggles, small panels | Wolverine (mega menu 0.35 s), Kiss (menu 0.6 s) |
| `reveal` | 0.8 to 1.0 s | text lines, images entering | FORMAT (0.8 to 0.95 s letter rise), LxL (0.8 s wipes) |
| `scene` | 1.2 to 2.5 s | intros, loaders, big set pieces | FORMAT loader 2.5 s, Hildén & Kaira panel 2.3 s |
| `transition` | 0.6 to 2 s total | page transitions: cover, hold, uncover | LxL: cover 0.75 s, hold 0.25 s, uncover 0.75 s |
| stagger: chars | 20 to 35 ms | per-letter reveals | premotio (~30 ms), Pensatori (20 ms per word) |
| stagger: lines | 60 to 100 ms | line-by-line reveals | LxL (80 to 100 ms), Jesper Landberg (60 to 80 ms) |
| stagger: items | 50 to 100 ms | cards, menu items | Wolverine menu cards (60 ms) |
| total stagger spread | under 0.5 s | the whole group | keeps groups reading as one gesture |
| rise distance: masked line | 100 to 110 % | line slides up from behind a mask | FORMAT (108 %) |
| rise distance: unmasked | 0.3 em to 40 px | blur or fade-up | premotio (0.3 em + 8 px blur) |
| image settle | scale 1.15 to 1.25 → 1 | images entering a frame | common |
| scroll smoothing | Lenis lerp 0.08 to 0.1 | smooth scroll | Kiss, FORMAT, premotio, LxL |
| scrub smoothing | `scrub: true` or 0.5 to 1 | scroll-linked tweens | most scroll scenes |

## Easing reference

GSAP's power names map to CSS curves like this (CSS values are the standard easings.net approximations):

| GSAP | CSS cubic-bezier | Character | Use for |
|---|---|---|---|
| `power2.out` | `cubic-bezier(0.33, 1, 0.68, 1)` | soft, friendly | fades, UI |
| `power3.out` | `cubic-bezier(0.25, 1, 0.5, 1)` | confident | text and image reveals |
| `power4.out` | `cubic-bezier(0.22, 1, 0.36, 1)` | strong, editorial | masked line rises |
| `expo.out` | `cubic-bezier(0.16, 1, 0.3, 1)` | fast start, long glide | state changes, arrows, logo flights |
| `power3.inOut` | `cubic-bezier(0.76, 0, 0.24, 1)` | deliberate | curtains, wipes, sliders |
| `expo.inOut` | `cubic-bezier(0.87, 0, 0.13, 1)` | hesitate, snap, settle | Made With GSAP uses it for almost everything at 0.4 to 0.75 s |
| `power2.in` | `cubic-bezier(0.32, 0, 0.67, 0)` | accelerating exit | things leaving: squash swaps, cards flying off |
| `back.out(1.4)` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | small overshoot | playful entrances, stickers |
| `elastic.out(1, 0.5)` | none (use GSAP or a spring) | wobble | toy-like brands only |
| `none` | `linear` | constant | progress bars, marquees, scrubbed scroll |

Rules of thumb:
- **Entering: ease-out. Leaving: ease-in. Moving across the screen: in-out.**
- One easing family per site. Mixing `back` on one card and `expo` on the next reads as accidental.
- Scroll-scrubbed motion is usually linear (`ease: 'none'`): the scroll and the smoothing already provide the feel.

## The six personalities

Match the brand first, then take its tokens. If two fit, choose the calmer one.

### 1. Editorial calm
- **Feel:** one idea per screen, nothing shouts, soft entrances. Apple-keynote calm.
- **Seen on:** premotio, Wolverine Worldwide, Casa Momo, Partizan
- **Tokens:** reveal 0.7 to 0.9 s `expo.out` or `power3.out`; text blur 8 to 10 px → 0 with a 0.3 em rise; char stagger 25 to 35 ms; UI 0.4 s; Lenis lerp 0.1
- **Signature effects:** 07 blur-in words, 16 sticky scenes, 09 scroll-lit paragraph, 12 media grow, 34 smart nav pill
- **Avoid:** physics, elastic, image trails, anything that keeps moving on its own
- **Good for:** SaaS, product launches, consultancies, hospitality, healthcare, finance

### 2. Cinematic
- **Feel:** a film you scrub with the wheel. Full-bleed media carries the motion and the UI stays quiet.
- **Seen on:** Kiss Branding, Spyker Cars, Where Opportunity Takes Root, TRIONN, Ten Years Away
- **Tokens:** fades 0.6 to 1.2 s `power2.out`; long pinned sections (3,000 to 13,000 px); scrub smoothing 0.5 to 1; hard graphic wipes between chapters (0.8 s `power3.inOut`)
- **Signature effects:** 02 kinetic word intro, 13 hole-punch portal, 14 pinned horizontal, 16 sticky scenes, 17 theme shift
- **Avoid:** busy hover effects, many small animations competing with the media
- **Good for:** storytelling, campaigns, automotive, film and production, annual reports

### 3. Swiss precise
- **Feel:** hard edges, strict grid, motion that looks engineered. Masks, rises and decoding text.
- **Seen on:** FORMAT, Grids, Signal-A Studio, Prägen Hätlen
- **Tokens:** masked rise 0.8 to 0.95 s `power4.out` at 108 %; letter stagger about 85 ms; instant state toggles for UI; mono labels; scrub linear
- **Signature effects:** 03 wordmark build and dock, 06 line mask reveal, 08 scramble decode, 20 grid to list switch, 38 scroll 3D product
- **Avoid:** bounce, wobble, organic blobs
- **Good for:** design studios, architecture, tech, luxury watches and hardware, editorial

### 4. Playful handmade
- **Feel:** paper, tape, stickers and brush strokes. Things overshoot and settle, the cursor gets a reaction.
- **Seen on:** SweetTape, LxL Creative, Hildén & Kaira, Extrafazant, Chande Bootcamp
- **Tokens:** entrances `back.out(1.4)` or spring-like with a small overshoot; card tilts 3 to 6 degrees; page transitions cover 0.75 s, hold 0.25 s, uncover 0.75 s; hover springs settle in 0.6 to 1 s
- **Signature effects:** 04 layered curtain lift, 35 brush-stroke wipe, 24 neighbour push, 25 momentum tilt, 39 physics letters, 40 scribble draw
- **Avoid:** cold, slow cinematic fades; too many effects at once (playful gets messy fast)
- **Good for:** consumer brands, food and drink, kids and lifestyle, agencies with a personality, events

### 5. Liquid immersive
- **Feel:** one continuous 3D space. Inertia, velocity bending, short transitions that move what's already on screen.
- **Seen on:** Jesper Landberg, Griflan Labs, Pacôme Pertant, Creative Reference Library
- **Tokens:** transitions 0.2 to 0.6 s `expo.out`; inertia decay settling about 1 s after release; velocity bend proportional to speed; lines staggered 60 to 80 ms
- **Signature effects:** 21 ring carousel, 22 drag strip, 19 card to page, 05 zoom through the type, 37 shader gradient frame
- **Avoid:** long loaders, heavy text pages, effects that break the "one space" illusion
- **Good for:** portfolios, creative technologists, experimental launches

### 6. Snappy commerce
- **Feel:** the shop feels alive even when nobody scrolls. Fast swaps, autoplay, bold transitions on product images.
- **Seen on:** Serotoninn, Ciao Energy, LxL Creative (featured slider)
- **Tokens:** swaps 0.8 to 0.9 s with `power2.in` leaving and `power3.out` entering; autoplay hold 5 to 6 s with a linear progress bar; product columns swap in sync; loaders under 1.5 s
- **Signature effects:** 26 squash-swap slider, 27 autoplay wipe slider, 28 cursor label ("Shop"), 25 momentum tilt, 18 footer reveal
- **Avoid:** long intros (people came to buy), scroll-jacking on product grids, motion that delays add-to-cart
- **Good for:** fashion, beauty, DTC products, drinks

## Setting tokens in code

Write the tokens once, as CSS variables and GSAP defaults, and read them everywhere:

```css
:root {
  --dur-micro: 0.25s;
  --dur-ui: 0.45s;
  --dur-reveal: 0.9s;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);    /* power4.out */
  --ease-in: cubic-bezier(0.32, 0, 0.67, 0);     /* power2.in */
  --ease-in-out: cubic-bezier(0.76, 0, 0.24, 1); /* power3.inOut */
  --stagger-line: 80ms;
}
```

```js
const MOTION = {
  micro: 0.25, ui: 0.45, reveal: 0.9, scene: 1.8,
  easeOut: 'power4.out', easeIn: 'power2.in', easeInOut: 'power3.inOut',
  staggerChars: 0.03, staggerLines: 0.08, staggerItems: 0.06,
};
gsap.defaults({ duration: MOTION.reveal, ease: MOTION.easeOut });
```

When the project has a `MOTION.md` (see [`motion-md-template.md`](motion-md-template.md)), these values come from it.

## Rules that apply to every personality

1. **One signature moment per page**, two at most. Everything else supports it.
2. **One big moving thing per viewport.** If the hero video is playing, the headline doesn't also scramble.
3. **Loaders are short and honest.** Under 2.5 s, tied to real loading where possible, skipped on repeat visits (`sessionStorage`).
4. **Never block reading.** Text must be readable within 1 s of entering the viewport.
5. **Respect `prefers-reduced-motion`.** Swap movement for opacity, or show the end state.
6. **Animate `transform`, `opacity`, `clip-path` and `filter` only.** Never animate `width`, `height`, `top` or `left` on scroll.
7. **Touch is not a mouse.** Every hover effect needs a tap or static fallback.
