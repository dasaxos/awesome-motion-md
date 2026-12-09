# Page recipes: combining effects into one page

Twenty random effects make a page feel like a demo reel. Award winners pick **one signature moment**, support it with a few quieter effects, and use the same timing everywhere. These blueprints show which effects work together for common page types. Numbers refer to the effect files in `effects/`.

Each blueprint lists: the personality (tokens from [`motion-tokens.md`](motion-tokens.md)), the slot-by-slot plan, the motion budget and what to leave out.

## Contents
- [Product launch / DTC landing page](#product-launch--dtc-landing-page)
- [E-commerce shop and product listing](#e-commerce-shop-and-product-listing)
- [SaaS homepage](#saas-homepage)
- [Agency or studio site](#agency-or-studio-site)
- [Portfolio](#portfolio)
- [Editorial story, report or campaign](#editorial-story-report-or-campaign)
- [Luxury product](#luxury-product)
- [Event or community](#event-or-community)
- [The motion budget](#the-motion-budget)

## Product launch / DTC landing page
Like Ciao Energy (the can is the only actor) and Prägen Hätlen (the product explains itself).
- **Personality:** Editorial calm, or Snappy commerce for fashion and drinks
- **Intro:** 01 counter preloader under 1.5 s, or none. Hand the loader off to the product (Ciao Energy's wordmark lands where the logo on the can is).
- **Hero:** 06 line mask reveal on the headline + product media
- **Signature:** 38 scroll-driven 3D product (turns, explodes into parts with callouts), or 12 media grows to full-bleed for a product film
- **Benefits:** 16 sticky scenes with a progress rail, one benefit per scene
- **Social proof:** 11 velocity marquee for press logos or reviews
- **Offer:** 09 scroll-lit paragraph for the promise, then a calm CTA (no effect on the buy button beyond a hover)
- **Footer:** 18 footer reveal with the wordmark
- **Leave out:** cursor trails, physics, page transitions (it's one page)

## E-commerce shop and product listing
Like Serotoninn, where the product columns use the same squash swap as the campaign.
- **Personality:** Snappy commerce
- **Hero:** 27 autoplay wipe slider or 26 squash-swap slider for campaigns (hold 5 to 6 s, visible progress)
- **Product grid:** 25 momentum tilt on cards (subtle: 3 to 6 degrees), 28 cursor label reading "Shop" or "Quick view" on product images
- **Product page:** 12 media grows to full-bleed for the hero image, 20 grid to list switch for the gallery or variants
- **Category nav:** 29 list hover preview showing the category image
- **Footer:** 18 footer reveal
- **Leave out:** long loaders, scroll-jacking on grids, anything that moves the add-to-cart button, 39 physics letters

## SaaS homepage
Like premotio: one idea per screen, everything soft.
- **Personality:** Editorial calm
- **Intro:** none, or 03 wordmark build and dock that ends in the nav (under 1.5 s)
- **Hero:** 07 blur-in words on the headline, product UI shot entering with a 1.15 → 1 scale settle
- **Signature:** 16 sticky scenes: the product UI stays fixed while the feature copy changes, with a progress rail
- **Feature list:** 33 infinite focus menu (premotio's travelling arrow variant) for categories or use cases
- **Logos:** 11 velocity marquee
- **Nav:** 34 smart nav pill
- **Leave out:** 02 kinetic intro, image trails, 35 brush wipes (wrong tone)

## Agency or studio site
Like Kiss Branding, LxL Creative and Pensatori Irrazionali.
- **Personality:** Cinematic for brand-led agencies, Playful handmade for agencies with a personality
- **Intro:** 02 kinetic word intro (Kiss) or 04 layered curtain lift (SweetTape)
- **Work index:** 29 list hover preview (the full-bleed backdrop variant feels most "agency")
- **Case study:** 14 pinned horizontal film strip, 06 line mask reveals for the story text, 15 stacking cards for services
- **Transitions:** 35 brush-stroke wipe between pages (LxL), or the same curtain layers as the intro (SweetTape)
- **Menu:** 33 infinite focus menu or 34 smart nav pill
- **Cursor:** 28 cursor label on media ("Play", "View case")
- **Leave out:** more than one cursor effect; a trail and a label together is too much

## Portfolio
Like Jesper Landberg, Carter Ogunsola and Julien Calot.
- **Personality:** Liquid immersive, or Swiss precise for a typographic portfolio
- **Intro:** 01 counter preloader (Carter climbs, Julien draws a signature with the counter)
- **Index:** 21 3D ring carousel or 22 drag strip, with 20 grid to list switch for people who want a plain list
- **Opening a project:** 19 card opens into the page
- **Labels:** 08 scramble decode on project titles and hover states (Signal-A)
- **Cursor:** 28 cursor label or 30 image trail on the about page only
- **Leave out:** marketing patterns like sticky scenes and marquees

## Editorial story, report or campaign
Like Where Opportunity Takes Root (a scroll-scrubbed documentary) and Ten Years Away.
- **Personality:** Cinematic
- **Intro:** 03 wordmark build, then the first headline flips up (06, 3D flip variant)
- **Chapter breaks:** 13 hole-punch portal into each new chapter, or 04 layered curtain
- **Story:** 16 sticky scenes, 17 theme shift between chapters, 09 scroll-lit paragraph for key statements
- **Data:** 40 scribble draw for infographic lines, 01 counter (stat variant) for big numbers
- **Leave out:** hover-heavy interactions (people are reading), a custom cursor

## Luxury product
Like Prägen Hätlen (a watch spec sheet coming to life) and Spyker Cars (a car film you scrub).
- **Personality:** Swiss precise for watches and hardware, Cinematic for cars and fashion houses
- **Intro:** 03 wordmark build and dock, slow (letter stagger about 85 ms)
- **Signature:** 38 scroll-driven 3D product with an exploded view, or 16 sticky scenes with the time-of-day dial (Spyker)
- **Details:** 12 media grows (arch-to-rectangle variant feels luxurious), 15 stacking cards for collections
- **Nav:** 34 smart nav pill
- **Leave out:** anything playful (bounce, physics, stickers), fast timings; luxury is slow

## Event or community
Like Chande Bootcamp (toy-like and alive) and SweetTape.
- **Personality:** Playful handmade
- **Intro:** 04 layered curtain lift in the event colours
- **Hero:** 10 proximity variable font on the event name, 31 pixel gooey trail or 30 image trail
- **Programme:** 33 infinite focus menu for the schedule, 24 neighbour push on speaker cards
- **Fun:** 39 physics letters in the footer, 40 scribble draw on highlights
- **Leave out:** cinematic slowness; keep it quick and reactive

## The motion budget

Before building, write down the plan in this shape (or in the project's `MOTION.md`):

| Slot | Effect | Why |
|---|---|---|
| Intro | 01 counter preloader, 1.2 s | brand moment, assets load behind it |
| Hero | 06 line mask reveal | headline lands first |
| Signature | 38 scroll 3D product | the reason people remember the page |
| Support | 16 sticky scenes, 11 marquee | explain, prove |
| Micro | 28 cursor label | small reward on media |
| Global | Lenis, `power4.out`, 0.9 s reveals | one feel everywhere |

Limits:
- 1 signature effect (2 on long pages)
- 3 to 5 supporting effects
- 1 cursor effect at most
- 1 transition style for the whole site
- 0 effects on forms, prices, legal text and buy buttons, apart from simple hover and focus states
