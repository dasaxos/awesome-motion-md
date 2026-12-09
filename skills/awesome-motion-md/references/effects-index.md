# Effects index

All 40 effects. Open `effects/NN-slug.md` for the full recipe and `../demos/NN-slug.html` for the working demo.

Intensity: **subtle** supports the page, **medium** is noticeable, **signature** is the moment people remember (use one per page).

## Loading and intro

| # | Effect | What the viewer sees | Trigger | Intensity | Difficulty | Stack | Seen on |
|---|---|---|---|---|---|---|---|
| 01 | [Counter preloader](effects/01-counter-preloader.md) | A big number climbs from 0 to 100 in uneven, odometer-style jumps while it rises up the edge of the screen, then the loader lifts away to show the hero. | load | medium | easy | GSAP (core); ScrollTrigger only for the stat-counter variant | Carter Ogunsola, premotio, Julien Calot, Ten Years Away, TRIONN, Hildén & Kaira |
| 02 | [Kinetic word intro](effects/02-kinetic-word-intro.md) | Huge single words hard-cut one after another over black and full-bleed footage, like a film title sequence, then the last frame becomes the hero. | load | signature | easy | GSAP (core) | Kiss Branding, PSP Production, Wolverine Worldwide |
| 03 | [Wordmark build and dock](effects/03-wordmark-build-dock.md) | The brand name builds letter by letter out of a mask at full width, then shrinks and flies into its slot in the nav while the nav bar draws in around it. | load | medium | easy | GSAP (core) | FORMAT, premotio, Casa Momo, Grids |
| 04 | [Layered curtain lift](effects/04-layered-curtain-lift.md) | A stack of coloured layers lifts off the screen one after another, their bottom edges bending into a curve as they speed up; the same stack drops back down as the page transition. | load / click | signature | easy | GSAP (core) | SweetTape, Hildén & Kaira, FORMAT, Pensatori Irrazionali, Ten Years Away |
| 05 | [Zoom through the type](effects/05-zoom-through-type.md) | A giant word fills the screen with an image glowing through the counter of its O, then the camera dives through that hole and lands in the hero. | load (or scroll, see Variants) | signature | medium | GSAP (core); ScrollTrigger for the scroll-scrubbed variant | PSP Production, Creative Reference Library, Griflan Labs |
| 37 | [Shader gradient frame](effects/37-shader-gradient-frame.md) | A slow, flowing shader gradient plays as the loader, darkens with a debossed wordmark, then the page slides up over it and leaves the gradient alive as a thin rounded frame around the screen. | load, then always on | signature | medium | raw WebGL (one fragment shader) + GSAP core + CSS `clip-path: path()` | Partizan, Chande Bootcamp |

## Text

| # | Effect | What the viewer sees | Trigger | Intensity | Difficulty | Stack | Seen on |
|---|---|---|---|---|---|---|---|
| 06 | [Line mask reveal](effects/06-line-mask-reveal.md) | Each line of a headline slides up from behind its own invisible mask, one after another, as the block enters the screen. | load / scroll | subtle | easy | GSAP + SplitText + ScrollTrigger (Lenis optional) | PSP Production, Chande Bootcamp 2026, Where Opportunity Takes Root |
| 07 | [Blur-in words](effects/07-blur-in-words.md) | Words (or characters) come into focus from a soft blur while they fade in, left to right, like a lens pulling focus. | load / scroll | subtle | easy | GSAP + SplitText + ScrollTrigger (Lenis optional) | Pensatori Irrazionali, premotio, TRIONN |
| 08 | [Scramble decode](effects/08-scramble-decode.md) | Text resolves left to right out of flickering random glyphs: the hero decodes on load, and project titles type themselves in when you hover a row. | load / hover | medium | easy | Vanilla JS (no library); GSAP ScrambleTextPlugin as an alternative | Signal-A Studio, TRIONN |
| 09 | [Scroll-lit paragraph](effects/09-scroll-lit-paragraph.md) | A big statement paragraph sits dim on the page, and its words turn to full ink one by one as you scroll through it. | scroll | medium | easy | GSAP + ScrollTrigger + SplitText (Lenis optional) | Casa Momo |
| 10 | [Proximity variable font](effects/10-proximity-variable-font.md) | As the cursor moves over a headline, each letter changes weight by its distance from the pointer, so a soft lens of thin and bold letters travels with the mouse. | hover | signature | easy | GSAP (quickTo) + SplitText, one variable font | Extrafazant |
| 11 | [Velocity marquee](effects/11-velocity-marquee.md) | An endless band of big type drifts sideways, races when you scroll, and turns around when you scroll back up. | scroll | medium | medium | GSAP (ticker, quickSetter) + Lenis; CSS keyframes for the inline word loop | SweetTape, premotio, Signal-A Studio |
| 40 | [Scribble draw](effects/40-scribble-draw.md) | Hand-drawn circles, underlines, highlights and a signature write themselves onto the page as it scrolls into view, as if someone marked up the layout with a pen. | scroll into view, hover, load | subtle to medium | easy | inline SVG + CSS transitions + IntersectionObserver (no library) | LxL Creative, Julien Calot, Where Opportunity Takes Root, Chande Bootcamp |

## Scroll

| # | Effect | What the viewer sees | Trigger | Intensity | Difficulty | Stack | Seen on |
|---|---|---|---|---|---|---|---|
| 12 | [Media grows to full-bleed](effects/12-media-grow.md) | A small image sitting inline in the headline grows, as you scroll, until it fills the whole screen, and then a line of copy rises over it. | scroll | signature | medium | GSAP + ScrollTrigger (pin + scrub), Lenis | LxL Creative, Serotoninn, Spyker Cars, Casa Momo |
| 13 | [Hole-punch portal](effects/13-hole-punch-portal.md) | At the end of a chapter, the full-bleed photo steps back from the edges while a page-coloured hole opens in its centre and grows until it swallows the picture, and the next chapter rises out of it. | scroll | signature | easy | GSAP + ScrollTrigger (pin + scrub), Lenis | Where Opportunity Takes Root |
| 14 | [Pinned horizontal scroll](effects/14-pinned-horizontal.md) | The section locks in place and scrolling down slides a strip of panels sideways, like flipping through a brand book. | scroll | medium | medium | GSAP + ScrollTrigger (pin, containerAnimation, matchMedia), Lenis | Kiss Branding, Ten Years Away |
| 15 | [Stacking cards](effects/15-stacking-cards.md) | Big cards slide up and pile onto each other as you scroll, and each card that gets covered shrinks back and darkens, so you can see the stack building. | scroll | medium | easy | CSS `position: sticky` + GSAP ScrollTrigger (scrub), Lenis | Julien Calot, Hildén & Kaira, LxL Creative |
| 16 | [Sticky scenes with a progress rail](effects/16-sticky-scenes-rail.md) | One screen stays put while you scroll, its scenes swap in place one after another, and a slim rail at the edge shows which scene you're on and how far through you are. | scroll / click | medium | medium | CSS `position: sticky` + CSS transitions on `data-status`, GSAP ScrollTrigger (progress only), Lenis | premotio, Ciao Energy, Extrafazant, Spyker Cars |
| 17 | [Theme shift](effects/17-theme-shift.md) | As you scroll from chapter to chapter, the whole page's background, text and accent colours blend into the next section's palette, so the colour itself marks the new chapter. | scroll | subtle | easy | CSS `color-mix()` + 30 lines of vanilla JS (Lenis optional) | Where Opportunity Takes Root, Kiss Branding, Extrafazant |
| 18 | [Footer reveal](effects/18-footer-reveal.md) | At the end of the page the content lifts away like a sheet of paper, uncovering a dark footer underneath whose giant wordmark rises into place and leaves a stepped trail of ghost copies above it. | scroll | medium | easy | CSS `position: sticky` + GSAP ScrollTrigger (scrub) + Lenis | PX PUSH, Serotoninn, Hildén & Kaira |

## Cards and galleries

| # | Effect | What the viewer sees | Trigger | Intensity | Difficulty | Stack | Seen on |
|---|---|---|---|---|---|---|---|
| 19 | [Card opens into the page](effects/19-card-to-page.md) | A clicked card's image flies into place as the hero of a full detail page that grows out of the card, then the title and text stagger in. | click | signature | medium | GSAP + Flip + SplitText | Jesper Landberg, Griflan Labs |
| 20 | [Grid to list switch](effects/20-grid-list-switch.md) | One click and the same projects slide from a thumbnail grid into an index list (and back): every image, title and year flies to its new slot instead of being swapped out. | click | medium | medium | GSAP + Flip | Carter Ogunsola, Partizan, Julien Calot, Pacôme Pertant, PSP Production |
| 21 | [3D ring carousel](effects/21-ring-carousel.md) | You stand inside a ring of curved cards; drag, wheel or arrow keys spin it with inertia, and the faster it spins the more the cards bend and ripple. | drag | signature | hard | CSS 3D transforms + vanilla JS (no library, no WebGL) | Jesper Landberg, Creative Reference Library, Pacôme Pertant, Carter Ogunsola |
| 22 | [Drag strip with inertia](effects/22-drag-strip.md) | An endless strip of cards you grab and throw: on press the cards spread out, they shrink a little with speed, glide to a stop and snap so the nearest card grows back to the centre. | drag | medium | medium | GSAP + Draggable + InertiaPlugin | Made With GSAP, PSP Production |
| 23 | [Card fan](effects/23-card-fan.md) | A deck of cards sits in a pinned section; each scroll step deals one more card along a giant circle with a springy snap, and the whole hand re-centres itself. | scroll | medium | easy | GSAP + ScrollTrigger (+ Lenis for smooth scroll) | Made With GSAP, Hildén & Kaira |
| 24 | [Neighbour-push hover](effects/24-neighbour-push.md) | The hovered card grows and straightens while its neighbours shrink, tilt away and slide aside just far enough to make room. | hover | medium | easy | CSS transitions + 40 lines of vanilla JS (no library) | Extrafazant |
| 25 | [Momentum tilt cards](effects/25-momentum-tilt.md) | Cards lean toward the cursor, and when the cursor brushes past fast they get knocked aside, swing and spring back like paper. | hover | medium | medium | Vanilla JS (one rAF spring loop) + a CSS transition | Hildén & Kaira, Made With GSAP |
| 26 | [Squash-swap slider](effects/26-squash-swap-slider.md) | The current image squashes to a thin line against one edge, and the next image springs out of that same edge, like a shutter snapping shut and open. | load (autoplay), click | medium | easy | GSAP (core only) | Serotoninn |
| 27 | [Autoplay wipe slider](effects/27-autoplay-wipe-slider.md) | A thin progress bar fills under the active title; when it's full, the current image is wiped off sideways to uncover the next one already waiting underneath. | load (autoplay), click | medium | easy | GSAP (core only) | LxL Creative |

## Cursor and hover

| # | Effect | What the viewer sees | Trigger | Intensity | Difficulty | Stack | Seen on |
|---|---|---|---|---|---|---|---|
| 28 | [Cursor with a label](effects/28-cursor-label.md) | The cursor is a small dot that trails the pointer; over a project it swells into a disc that says "View case", over a film it turns orange and says "Play". | hover | subtle | easy | GSAP (`quickTo`) + CSS transitions | Casa Momo, Serotoninn, Pacôme Pertant, Signal-A Studio |
| 29 | [List hover preview](effects/29-list-hover-preview.md) | Hovering a row of a big type index brings up a floating image under the cursor that trails it, leans into the movement and wipes to the next project as you slide down the list. | hover | signature | medium | GSAP (`quickTo`, clip-path tweens) | Signal-A Studio, Kiss Branding, Partizan, Hildén & Kaira |
| 30 | [Image trail](effects/30-image-trail.md) | Moving the mouse drops a trail of images behind it: each one pops in with a little bounce, keeps sliding the way you were going, then shrinks away. | hover (pointer move) | signature | easy | GSAP (core only) | Extrafazant, Ten Years Away |
| 31 | [Pixel gooey trail](effects/31-pixel-gooey-trail.md) | The screen is an invisible grid; cells light up white along the mouse path and shrink away, while a goo filter melts neighbouring squares into one blob that inverts whatever it passes over. | hover (pointer move) | signature | easy | Vanilla JS (Web Animations API) + an SVG goo filter + `mix-blend-mode: difference` | PX PUSH |
| 32 | [Gooey blob reveal](effects/32-gooey-blob-reveal.md) | A soft, liquid-edged blob follows the cursor over an image and cuts through it, showing a second layer underneath (here, the construction drawing on graph paper). | hover | medium | medium | Vanilla JS + inline SVG (mask + goo filter) | Grids, DES Season 03 |

## Navigation

| # | Effect | What the viewer sees | Trigger | Intensity | Difficulty | Stack | Seen on |
|---|---|---|---|---|---|---|---|
| 33 | [Infinite focus menu](effects/33-infinite-focus-menu.md) | A big list that loops forever under the wheel or a drag; whichever row sits on the focus line turns full ink, slides right to make room for an arrow, and swaps the preview beside it. | scroll (wheel), drag, keys, click | medium | medium | vanilla JS (rAF lerp) + Web Animations API for the preview | Kiss Branding, Hildén & Kaira, premotio |
| 34 | [Smart nav pill](effects/34-smart-nav-pill.md) | The header slides away as you scroll down, drops back in as a compact dark pill the moment you scroll up, and its menu opens into a blurred panel whose cards grow down from the pill one after another. | scroll, click | subtle | easy | CSS transitions + a few lines of JS (scroll direction, class toggles) | Wolverine Worldwide, Pensatori Irrazionali |

## Page transitions

| # | Effect | What the viewer sees | Trigger | Intensity | Difficulty | Stack | Seen on |
|---|---|---|---|---|---|---|---|
| 35 | [Brush-stroke wipe](effects/35-brush-stroke-wipe.md) | One fat marker stroke scribbles across the screen until it is solid colour, the page swaps underneath, and the stroke undraws to reveal the new page. | click (route change), also load | signature | medium | GSAP (core only) + one inline SVG path | Extrafazant, LxL Creative, Julien Calot, Carter Ogunsola |
| 36 | [Shared-element morph](effects/36-shared-element-morph.md) | The thumbnail you click grows into the next page's hero image and its caption grows into the headline, while the brand line rearranges itself and the rest of the page cross-fades around them. | click | medium | medium | View Transitions API (CSS + one JS call), GSAP Flip as the fallback | Wolverine Worldwide, Jesper Landberg |

## WebGL, 3D and physics

| # | Effect | What the viewer sees | Trigger | Intensity | Difficulty | Stack | Seen on |
|---|---|---|---|---|---|---|---|
| 38 | [Scroll-driven 3D product](effects/38-scroll-3d-product.md) | A 3D product turns from a front view to a three-quarter angle as you scroll, slides apart into its layers along one axis, and thin leader lines draw out to labels for each part. | scroll | signature | hard | three.js + GSAP ScrollTrigger + Lenis | Prägen Hätlen, Ciao Energy, PX PUSH |
| 39 | [Physics letters](effects/39-physics-letters.md) | The letters of a word rain into a pit, bounce and pile up with real collisions, and you can grab a letter and throw it. | scroll (into view), then drag | signature | medium | matter-js 0.20 + a 2D canvas (links stay DOM) | Made With GSAP, Creative Reference Library, Grids, SweetTape |
