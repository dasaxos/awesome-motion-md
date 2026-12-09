<div align="center">

# awesome-motion-md

**DESIGN.md tells AI how a site looks. This tells it how it moves.**

40 animation recipes rebuilt from 30 recent Awwwards *Site of the Day* winners, packed as a Claude skill.<br>
Tested code, a live demo for every effect, and the timing rules that make motion feel premium instead of busy.

![Effects](https://img.shields.io/badge/effects-40-ff5b1f?style=flat-square)
![Sites studied](https://img.shields.io/badge/award%20sites%20studied-30-111111?style=flat-square)
![Demos](https://img.shields.io/badge/live%20demos-40-3d5afe?style=flat-square)
![Claude skill](https://img.shields.io/badge/Claude-skill-d97757?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-111111?style=flat-square)

[**▶ Play all 40 demos**](https://dasaxos.github.io/awesome-motion-md/) · [Install](#install) · [The 40 effects](#the-40-effects) · [How it was made](#how-it-was-made)

<br>

<img src="assets/38-scroll-3d-product.webp" width="100%" alt="A 3D watch turns and comes apart into seven labelled layers as the page scrolls, then reassembles">

<sub><b>38 · Scroll-driven 3D product.</b> Rebuilds the exploded product story of <a href="https://www.pragenhatlen.com/">Prägen Hätlen</a> and the scroll-camera of <a href="https://www.ciaoenergy.com/">Ciao Energy</a>. Built from three.js primitives, no 3D files.</sub>

</div>

## Why

AI can build a good-looking website in minutes. It still feels like a template, because it stands still. Award-winning sites feel alive because of what happens *between* the pixels:
- how the page opens
- how a headline arrives
- how one section hands over to the next
- how things react when your cursor comes close

This skill teaches Claude exactly that. Ask for "a landing page that feels award-winning" and it plans the motion like a studio would:
1. Pick a personality.
2. Choose one signature moment.
3. Add a few quiet supporting effects.
4. Use one timing system everywhere.

Then it builds the page with code that's already been tested.

## What it rebuilds

Every animation below is a demo from this repo, made from scratch in our own style. Each caption names the award-winning site it learned from.

<table>
<tr>
<td width="50%"><img src="assets/05-zoom-through-type.webp" alt="The camera dives through the O of the word STONE into a purple hero image"><br><sub><b>05 · Zoom through the type.</b> The dive-through-a-letter opening of <a href="https://productionportugal.com/">PSP Production</a> and <a href="https://labs.griflan.com/">Griflan Labs</a>.</sub></td>
<td width="50%"><img src="assets/04-layered-curtain-lift.webp" alt="Coloured paint layers lift off the screen one after another, their edges curving, to reveal a paint brand's homepage"><br><sub><b>04 · Layered curtain lift.</b> The tape-roll preloader of <a href="https://sweet-tape.com/">SweetTape</a>, which doubles as its page transition.</sub></td>
</tr>
<tr>
<td><img src="assets/13-hole-punch-portal.webp" alt="A hole opens in the centre of a blue photo and grows until the photo is gone and the next chapter appears"><br><sub><b>13 · Hole-punch portal.</b> The chapter break of <a href="https://opportunity.waltonfamilyfoundation.org/">Where Opportunity Takes Root</a>.</sub></td>
<td><img src="assets/15-stacking-cards.webp" alt="Colourful process cards pin and stack on top of each other while scrolling"><br><sub><b>15 · Stacking cards.</b> The stacked services of <a href="https://www.hildenkaira.fi/">Hildén &amp; Kaira</a> and <a href="https://www.lxlcreative.co.uk/">LxL Creative</a>.</sub></td>
</tr>
<tr>
<td><img src="assets/21-ring-carousel.webp" alt="Project cards on a 3D ring that bend as the ring spins"><br><sub><b>21 · 3D ring carousel.</b> The curved project ring of <a href="https://jesperlandberg.com/">Jesper Landberg</a> and the wheel gallery of <a href="https://crl-2026.webflow.io/">Creative Reference Library</a>.</sub></td>
<td><img src="assets/19-card-to-page.webp" alt="A project card expands into a full case-study page, then closes back into the grid"><br><sub><b>19 · Card opens into the page.</b> The home-to-project transition of <a href="https://jesperlandberg.com/">Jesper Landberg</a>.</sub></td>
</tr>
<tr>
<td><img src="assets/29-list-hover-preview.webp" alt="Hovering rows of a dark project list shows a tilted image that follows the cursor"><br><sub><b>29 · List hover preview.</b> The project lists of <a href="https://signal-a.studio/">Signal-A</a>, <a href="https://kissbranding.co.uk/">Kiss Branding</a> and <a href="https://partizan.com/">Partizan</a>.</sub></td>
<td><img src="assets/31-pixel-gooey-trail.webp" alt="A melting pixel blob follows the cursor and inverts the headline under it"><br><sub><b>31 · Pixel gooey trail.</b> The gooey pixel cursor of <a href="https://pxpush.com/">PX PUSH</a>.</sub></td>
</tr>
<tr>
<td><img src="assets/35-brush-stroke-wipe.webp" alt="A thick orange brush stroke covers the screen and wipes away to reveal the next page"><br><sub><b>35 · Brush-stroke wipe.</b> The marker-stroke page transitions of <a href="https://www.extrafazant.nl/">Extrafazant</a> and <a href="https://www.lxlcreative.co.uk/">LxL Creative</a>.</sub></td>
<td><img src="assets/39-physics-letters.webp" alt="Big letters drop into the footer, collide and get thrown around by the cursor"><br><sub><b>39 · Physics letters.</b> The falling letters of <a href="https://madewithgsap.com/">Made With GSAP</a>, <a href="https://crl-2026.webflow.io/">Creative Reference Library</a> and <a href="https://grids03.obys.agency/">Grids</a>.</sub></td>
</tr>
</table>

## What you get

- **40 effect recipes.** Each one covers:
  - what the viewer sees, step by step
  - when to use it and when to skip it
  - the timing values measured on the original sites
  - complete code
  - variants
  - accessibility and performance notes
  - the mistakes that make it look cheap
- **40 live demos**, one per effect. Each works with a real mouse and scroll, plays itself with `?autoplay=1`, and still shows its content with reduced motion or without JavaScript.
- **6 motion personalities** (editorial calm, cinematic, swiss precise, playful handmade, liquid immersive, snappy commerce), each with its exact durations, easing curves, stagger and distances.
- **Page blueprints** for product launches, shops, SaaS, agencies, portfolios, editorial stories, luxury products and events. Each one says which effects go together, and what to leave out.
- **`MOTION.md`**, a one-page file that saves a site's motion system in the project, the way `DESIGN.md` saves its look. Claude writes it for you and follows it in every later change.
- **Credits for the 30 sites**, with links, award dates and what to look at on each.

## Install

**Claude Code**
```bash
git clone https://github.com/dasaxos/awesome-motion-md.git
cp -r awesome-motion-md/skills/awesome-motion-md ~/.claude/skills/
```

**Claude app (claude.ai or desktop)**
1. Download `awesome-motion-md.zip` from [Releases](https://github.com/dasaxos/awesome-motion-md/releases).
2. Go to Settings → Capabilities → Skills and upload the zip.

**Other AI coding tools** (Cursor, Codex, Windsurf and so on): copy `skills/awesome-motion-md` into your project, and point your rules file or `AGENTS.md` at `skills/awesome-motion-md/SKILL.md`.

## Use it

Just ask. Claude picks the skill up when you build or improve a site:

- *"Make this landing page feel award-winning."*
- *"Add an intro like 04 and stacking cards for the pricing tiers."*
- *"Our product page is boring. Plan the motion first, then build it."*
- *"Write a MOTION.md for our brand: calm, premium, nothing bouncy."*
- *"Which effects would suit a coffee brand's shop?"*

## The 40 effects

Click a name for the recipe, or ▶ to play the demo.

### Loading and intro

| # | Effect | What you see | Rebuilt from | Demo |
|---|---|---|---|---|
| 01 | [**Counter preloader**](skills/awesome-motion-md/references/effects/01-counter-preloader.md) | A big number climbs from 0 to 100 in uneven, odometer-style jumps while it rises up the edge of the screen, then the loader lifts away to show the hero. | [Carter Ogunsola](https://carterogunsola.com/), [premotio](https://premotio.com/), [Julien Calot](https://www.juliencalot.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/01-counter-preloader.html) |
| 02 | [**Kinetic word intro**](skills/awesome-motion-md/references/effects/02-kinetic-word-intro.md) | Huge single words hard-cut one after another over black and full-bleed footage, like a film title sequence, then the last frame becomes the hero. | [Kiss Branding](https://kissbranding.co.uk/), [PSP Production](https://productionportugal.com/), [Wolverine Worldwide](https://www.wolverineworldwide.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/02-kinetic-word-intro.html) |
| 03 | [**Wordmark build and dock**](skills/awesome-motion-md/references/effects/03-wordmark-build-dock.md) | The brand name builds letter by letter out of a mask at full width, then shrinks and flies into its slot in the nav while the nav bar draws in around it. | [FORMAT](https://format.obys.agency/), [premotio](https://premotio.com/), [Casa Momo](https://www.casamomo.at/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/03-wordmark-build-dock.html) |
| 04 | [**Layered curtain lift**](skills/awesome-motion-md/references/effects/04-layered-curtain-lift.md) | A stack of coloured layers lifts off the screen one after another, their bottom edges bending into a curve as they speed up; the same stack drops back down as the page transition. | [SweetTape](https://sweet-tape.com/), [Hildén & Kaira](https://www.hildenkaira.fi/), [FORMAT](https://format.obys.agency/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/04-layered-curtain-lift.html) |
| 05 | [**Zoom through the type**](skills/awesome-motion-md/references/effects/05-zoom-through-type.md) | A giant word fills the screen with an image glowing through the counter of its O, then the camera dives through that hole and lands in the hero. | [PSP Production](https://productionportugal.com/), [Creative Reference Library](https://crl-2026.webflow.io/), [Griflan Labs](https://labs.griflan.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/05-zoom-through-type.html) |
| 37 | [**Shader gradient frame**](skills/awesome-motion-md/references/effects/37-shader-gradient-frame.md) | A slow, flowing shader gradient plays as the loader, darkens with a debossed wordmark, then the page slides up over it and leaves the gradient alive as a thin rounded frame around the screen. | [Partizan](https://partizan.com/), [Chande Bootcamp](http://chandebootcamp.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/37-shader-gradient-frame.html) |

### Text

| # | Effect | What you see | Rebuilt from | Demo |
|---|---|---|---|---|
| 06 | [**Line mask reveal**](skills/awesome-motion-md/references/effects/06-line-mask-reveal.md) | Each line of a headline slides up from behind its own invisible mask, one after another, as the block enters the screen. | [PSP Production](https://productionportugal.com/), [Chande Bootcamp 2026](http://chandebootcamp.com/), [Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/06-line-mask-reveal.html) |
| 07 | [**Blur-in words**](skills/awesome-motion-md/references/effects/07-blur-in-words.md) | Words (or characters) come into focus from a soft blur while they fade in, left to right, like a lens pulling focus. | [Pensatori Irrazionali](https://pensatori-irrazionali.com/), [premotio](https://premotio.com/), [TRIONN](https://trionn.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/07-blur-in-words.html) |
| 08 | [**Scramble decode**](skills/awesome-motion-md/references/effects/08-scramble-decode.md) | Text resolves left to right out of flickering random glyphs: the hero decodes on load, and project titles type themselves in when you hover a row. | [Signal-A Studio](https://signal-a.studio/), [TRIONN](https://trionn.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/08-scramble-decode.html) |
| 09 | [**Scroll-lit paragraph**](skills/awesome-motion-md/references/effects/09-scroll-lit-paragraph.md) | A big statement paragraph sits dim on the page, and its words turn to full ink one by one as you scroll through it. | [Casa Momo](https://www.casamomo.at/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/09-scroll-lit-paragraph.html) |
| 10 | [**Proximity variable font**](skills/awesome-motion-md/references/effects/10-proximity-variable-font.md) | As the cursor moves over a headline, each letter changes weight by its distance from the pointer, so a soft lens of thin and bold letters travels with the mouse. | [Extrafazant](https://www.extrafazant.nl/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/10-proximity-variable-font.html) |
| 11 | [**Velocity marquee**](skills/awesome-motion-md/references/effects/11-velocity-marquee.md) | An endless band of big type drifts sideways, races when you scroll, and turns around when you scroll back up. | [SweetTape](https://sweet-tape.com/), [premotio](https://premotio.com/), [Signal-A Studio](https://signal-a.studio/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/11-velocity-marquee.html) |
| 40 | [**Scribble draw**](skills/awesome-motion-md/references/effects/40-scribble-draw.md) | Hand-drawn circles, underlines, highlights and a signature write themselves onto the page as it scrolls into view, as if someone marked up the layout with a pen. | [LxL Creative](https://www.lxlcreative.co.uk/), [Julien Calot](https://www.juliencalot.com/), [Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/40-scribble-draw.html) |

### Scroll

| # | Effect | What you see | Rebuilt from | Demo |
|---|---|---|---|---|
| 12 | [**Media grows to full-bleed**](skills/awesome-motion-md/references/effects/12-media-grow.md) | A small image sitting inline in the headline grows, as you scroll, until it fills the whole screen, and then a line of copy rises over it. | [LxL Creative](https://www.lxlcreative.co.uk/), [Serotoninn](https://serotoninn.com/), [Spyker Cars](https://www.spykercars.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/12-media-grow.html) |
| 13 | [**Hole-punch portal**](skills/awesome-motion-md/references/effects/13-hole-punch-portal.md) | At the end of a chapter, the full-bleed photo steps back from the edges while a page-coloured hole opens in its centre and grows until it swallows the picture, and the next chapter rises out of it. | [Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/13-hole-punch-portal.html) |
| 14 | [**Pinned horizontal scroll**](skills/awesome-motion-md/references/effects/14-pinned-horizontal.md) | The section locks in place and scrolling down slides a strip of panels sideways, like flipping through a brand book. | [Kiss Branding](https://kissbranding.co.uk/), [Ten Years Away](https://ten.375.studio/en) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/14-pinned-horizontal.html) |
| 15 | [**Stacking cards**](skills/awesome-motion-md/references/effects/15-stacking-cards.md) | Big cards slide up and pile onto each other as you scroll, and each card that gets covered shrinks back and darkens, so you can see the stack building. | [Julien Calot](https://www.juliencalot.com/), [Hildén & Kaira](https://www.hildenkaira.fi/), [LxL Creative](https://www.lxlcreative.co.uk/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/15-stacking-cards.html) |
| 16 | [**Sticky scenes with a progress rail**](skills/awesome-motion-md/references/effects/16-sticky-scenes-rail.md) | One screen stays put while you scroll, its scenes swap in place one after another, and a slim rail at the edge shows which scene you're on and how far through you are. | [premotio](https://premotio.com/), [Ciao Energy](https://www.ciaoenergy.com/), [Extrafazant](https://www.extrafazant.nl/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/16-sticky-scenes-rail.html) |
| 17 | [**Theme shift**](skills/awesome-motion-md/references/effects/17-theme-shift.md) | As you scroll from chapter to chapter, the whole page's background, text and accent colours blend into the next section's palette, so the colour itself marks the new chapter. | [Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/), [Kiss Branding](https://kissbranding.co.uk/), [Extrafazant](https://www.extrafazant.nl/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/17-theme-shift.html) |
| 18 | [**Footer reveal**](skills/awesome-motion-md/references/effects/18-footer-reveal.md) | At the end of the page the content lifts away like a sheet of paper, uncovering a dark footer underneath whose giant wordmark rises into place and leaves a stepped trail of ghost copies above it. | [PX PUSH](https://pxpush.com/), [Serotoninn](https://serotoninn.com/), [Hildén & Kaira](https://www.hildenkaira.fi/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/18-footer-reveal.html) |

### Cards and galleries

| # | Effect | What you see | Rebuilt from | Demo |
|---|---|---|---|---|
| 19 | [**Card opens into the page**](skills/awesome-motion-md/references/effects/19-card-to-page.md) | A clicked card's image flies into place as the hero of a full detail page that grows out of the card, then the title and text stagger in. | [Jesper Landberg](https://jesperlandberg.com/), [Griflan Labs](https://labs.griflan.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/19-card-to-page.html) |
| 20 | [**Grid to list switch**](skills/awesome-motion-md/references/effects/20-grid-list-switch.md) | One click and the same projects slide from a thumbnail grid into an index list (and back): every image, title and year flies to its new slot instead of being swapped out. | [Carter Ogunsola](https://carterogunsola.com/), [Partizan](https://partizan.com/), [Julien Calot](https://www.juliencalot.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/20-grid-list-switch.html) |
| 21 | [**3D ring carousel**](skills/awesome-motion-md/references/effects/21-ring-carousel.md) | You stand inside a ring of curved cards; drag, wheel or arrow keys spin it with inertia, and the faster it spins the more the cards bend and ripple. | [Jesper Landberg](https://jesperlandberg.com/), [Creative Reference Library](https://crl-2026.webflow.io/), [Pacôme Pertant](https://pacomepertant.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/21-ring-carousel.html) |
| 22 | [**Drag strip with inertia**](skills/awesome-motion-md/references/effects/22-drag-strip.md) | An endless strip of cards you grab and throw: on press the cards spread out, they shrink a little with speed, glide to a stop and snap so the nearest card grows back to the centre. | [Made With GSAP](https://madewithgsap.com/), [PSP Production](https://productionportugal.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/22-drag-strip.html) |
| 23 | [**Card fan**](skills/awesome-motion-md/references/effects/23-card-fan.md) | A deck of cards sits in a pinned section; each scroll step deals one more card along a giant circle with a springy snap, and the whole hand re-centres itself. | [Made With GSAP](https://madewithgsap.com/), [Hildén & Kaira](https://www.hildenkaira.fi/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/23-card-fan.html) |
| 24 | [**Neighbour-push hover**](skills/awesome-motion-md/references/effects/24-neighbour-push.md) | The hovered card grows and straightens while its neighbours shrink, tilt away and slide aside just far enough to make room. | [Extrafazant](https://www.extrafazant.nl/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/24-neighbour-push.html) |
| 25 | [**Momentum tilt cards**](skills/awesome-motion-md/references/effects/25-momentum-tilt.md) | Cards lean toward the cursor, and when the cursor brushes past fast they get knocked aside, swing and spring back like paper. | [Hildén & Kaira](https://www.hildenkaira.fi/), [Made With GSAP](https://madewithgsap.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/25-momentum-tilt.html) |
| 26 | [**Squash-swap slider**](skills/awesome-motion-md/references/effects/26-squash-swap-slider.md) | The current image squashes to a thin line against one edge, and the next image springs out of that same edge, like a shutter snapping shut and open. | [Serotoninn](https://serotoninn.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/26-squash-swap-slider.html) |
| 27 | [**Autoplay wipe slider**](skills/awesome-motion-md/references/effects/27-autoplay-wipe-slider.md) | A thin progress bar fills under the active title; when it's full, the current image is wiped off sideways to uncover the next one already waiting underneath. | [LxL Creative](https://www.lxlcreative.co.uk/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/27-autoplay-wipe-slider.html) |

### Cursor and hover

| # | Effect | What you see | Rebuilt from | Demo |
|---|---|---|---|---|
| 28 | [**Cursor with a label**](skills/awesome-motion-md/references/effects/28-cursor-label.md) | The cursor is a small dot that trails the pointer; over a project it swells into a disc that says "View case", over a film it turns orange and says "Play". | [Casa Momo](https://www.casamomo.at/), [Serotoninn](https://serotoninn.com/), [Pacôme Pertant](https://pacomepertant.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/28-cursor-label.html) |
| 29 | [**List hover preview**](skills/awesome-motion-md/references/effects/29-list-hover-preview.md) | Hovering a row of a big type index brings up a floating image under the cursor that trails it, leans into the movement and wipes to the next project as you slide down the list. | [Signal-A Studio](https://signal-a.studio/), [Kiss Branding](https://kissbranding.co.uk/), [Partizan](https://partizan.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/29-list-hover-preview.html) |
| 30 | [**Image trail**](skills/awesome-motion-md/references/effects/30-image-trail.md) | Moving the mouse drops a trail of images behind it: each one pops in with a little bounce, keeps sliding the way you were going, then shrinks away. | [Extrafazant](https://www.extrafazant.nl/), [Ten Years Away](https://ten.375.studio/en) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/30-image-trail.html) |
| 31 | [**Pixel gooey trail**](skills/awesome-motion-md/references/effects/31-pixel-gooey-trail.md) | The screen is an invisible grid; cells light up white along the mouse path and shrink away, while a goo filter melts neighbouring squares into one blob that inverts whatever it passes over. | [PX PUSH](https://pxpush.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/31-pixel-gooey-trail.html) |
| 32 | [**Gooey blob reveal**](skills/awesome-motion-md/references/effects/32-gooey-blob-reveal.md) | A soft, liquid-edged blob follows the cursor over an image and cuts through it, showing a second layer underneath (here, the construction drawing on graph paper). | [Grids, DES Season 03](https://grids03.obys.agency/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/32-gooey-blob-reveal.html) |

### Navigation

| # | Effect | What you see | Rebuilt from | Demo |
|---|---|---|---|---|
| 33 | [**Infinite focus menu**](skills/awesome-motion-md/references/effects/33-infinite-focus-menu.md) | A big list that loops forever under the wheel or a drag; whichever row sits on the focus line turns full ink, slides right to make room for an arrow, and swaps the preview beside it. | [Kiss Branding](https://kissbranding.co.uk/), [Hildén & Kaira](https://www.hildenkaira.fi/), [premotio](https://premotio.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/33-infinite-focus-menu.html) |
| 34 | [**Smart nav pill**](skills/awesome-motion-md/references/effects/34-smart-nav-pill.md) | The header slides away as you scroll down, drops back in as a compact dark pill the moment you scroll up, and its menu opens into a blurred panel whose cards grow down from the pill one after another. | [Wolverine Worldwide](https://www.wolverineworldwide.com/), [Pensatori Irrazionali](https://pensatori-irrazionali.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/34-smart-nav-pill.html) |

### Page transitions

| # | Effect | What you see | Rebuilt from | Demo |
|---|---|---|---|---|
| 35 | [**Brush-stroke wipe**](skills/awesome-motion-md/references/effects/35-brush-stroke-wipe.md) | One fat marker stroke scribbles across the screen until it is solid colour, the page swaps underneath, and the stroke undraws to reveal the new page. | [Extrafazant](https://www.extrafazant.nl/), [LxL Creative](https://www.lxlcreative.co.uk/), [Julien Calot](https://www.juliencalot.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/35-brush-stroke-wipe.html) |
| 36 | [**Shared-element morph**](skills/awesome-motion-md/references/effects/36-shared-element-morph.md) | The thumbnail you click grows into the next page's hero image and its caption grows into the headline, while the brand line rearranges itself and the rest of the page cross-fades around them. | [Wolverine Worldwide](https://www.wolverineworldwide.com/), [Jesper Landberg](https://jesperlandberg.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/36-shared-element-morph.html) |

### WebGL, 3D and physics

| # | Effect | What you see | Rebuilt from | Demo |
|---|---|---|---|---|
| 38 | [**Scroll-driven 3D product**](skills/awesome-motion-md/references/effects/38-scroll-3d-product.md) | A 3D product turns from a front view to a three-quarter angle as you scroll, slides apart into its layers along one axis, and thin leader lines draw out to labels for each part. | [Prägen Hätlen](https://www.pragenhatlen.com/), [Ciao Energy](https://www.ciaoenergy.com/), [PX PUSH](https://pxpush.com/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/38-scroll-3d-product.html) |
| 39 | [**Physics letters**](skills/awesome-motion-md/references/effects/39-physics-letters.md) | The letters of a word rain into a pit, bounce and pile up with real collisions, and you can grab a letter and throw it. | [Made With GSAP](https://madewithgsap.com/), [Creative Reference Library](https://crl-2026.webflow.io/), [Grids](https://grids03.obys.agency/) | [▶ play](https://dasaxos.github.io/awesome-motion-md/skills/awesome-motion-md/demos/39-physics-letters.html) |

## How it was made

1. **Looked at 186 Site of the Day winners** from June to December 2026 and picked the 30 with the strongest motion: agencies, product launches, luxury brands, shops, portfolios and editorial stories.
2. **Studied each site frame by frame.** We recorded the intros, scroll scenes, hovers and page transitions, measured durations and easing curves, and noted which libraries each site uses.
3. **Rebuilt 40 techniques from scratch.** Every demo uses our own code, our own copy for made-up brands, and abstract artwork generated for this repo. No code, text, images or fonts were taken from the original sites.
4. **Tested every demo** in a real browser in four modes: autoplay, mouse and scroll, reduced motion, and JavaScript off.

The full study is summarised in [`sites.md`](skills/awesome-motion-md/references/sites.md). Visit the originals: they're better than any description.

## Credits

- The 30 studios and teams behind the sites listed in [`sites.md`](skills/awesome-motion-md/references/sites.md). This library exists because their work is worth learning from.
- [Awwwards](https://www.awwwards.com/), whose Site of the Day selection was the starting point. This project is independent and not affiliated with Awwwards or any of the sites.
- Built on [GSAP](https://gsap.com/), [Lenis](https://lenis.darkroom.engineering/), [three.js](https://threejs.org/) and [matter.js](https://brm.io/matter-js/).
- Inspired by [awesome-design-md](https://github.com/VoltAgent/awesome-design-md), which does the same for how sites look.

Put together by [dasaxos](https://github.com/dasaxos).

## License

[MIT](LICENSE): use it in personal and commercial projects. Keep the license notice, and a credit to the project is always appreciated.

The linked sites, their names and their work belong to their owners.
