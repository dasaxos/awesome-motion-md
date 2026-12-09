---
name: awesome-motion-md
description: 40 web animation recipes rebuilt from recent Awwwards Site of the Day winners, each with tested code and a live demo, plus motion tokens, page blueprints and a MOTION.md format. Covers preloaders, kinetic intros, text reveals, scroll storytelling, pinned horizontal scroll, stacking cards, 3D galleries, card-to-page and page transitions, cursor effects, WebGL gradients, scroll-driven 3D products and physics type. Use it when building or upgrading a website, landing page, portfolio, shop or HTML artifact that should feel premium, award-winning, alive or less static; when the user asks for animation, motion, scroll effects, hover effects, micro-interactions, a loader or page transitions; mentions Awwwards, GSAP, ScrollTrigger, Lenis or smooth scroll; or wants a MOTION.md. DESIGN.md sets the look; this sets the motion.
---

# awesome-motion-md

AI-built websites often look good but stand still. Award-winning sites feel alive because of motion: how the page opens, how text arrives, how sections hand over to each other, how things react to the cursor. This skill holds 40 of those effects, studied on 30 recent Awwwards "Site of the Day" winners and rebuilt from scratch with clean, tested code, plus the timing system and composition rules that make them feel premium instead of busy.

## Files

- `references/effects-index.md`: all 40 effects on one page (category, trigger, intensity, difficulty). **Read it first to choose.**
- `references/effects/NN-slug.md`: one recipe per effect: what happens, when to use it, measured motion values, complete code, variants, accessibility, common mistakes. Read every recipe you use, in full.
- `references/motion-tokens.md`: timing scale, easing table (GSAP and CSS), and six motion personalities with their tokens.
- `references/page-recipes.md`: blueprints for product launches, shops, SaaS, agencies, portfolios, editorial, luxury and events, plus the motion budget.
- `references/motion-md-template.md`: the `MOTION.md` format for the user's project.
- `references/sites.md`: the 30 award-winning sites behind the library, with links and what to look at.
- `demos/NN-slug.html`: a working demo of every effect (open in a browser; add `?autoplay=1` to watch it play itself).

## Workflow

1. **Read the situation.**
   - Brand, audience and page type.
   - The stack: plain HTML, React or Next.js, Vue or Nuxt, Svelte, Webflow, an HTML artifact.
   - Whether the project already has a `DESIGN.md` or `MOTION.md`. If there's a `MOTION.md`, it wins over the defaults here.
2. **Pick a motion personality** from `motion-tokens.md`: editorial calm, cinematic, swiss precise, playful handmade, liquid immersive or snappy commerce. When in doubt, choose the calmer one.
3. **Plan with the motion budget** from `page-recipes.md`:
   - one signature moment (two on a long page)
   - 3 to 5 supporting effects
   - at most one cursor effect
   - one transition style for the whole site

   For a whole page or site, show the plan as a short slot table (intro, hero, signature, sections, cursor, nav, transitions) before building, unless the user asked you to just build. For a single effect, skip the plan.
4. **Read the recipes** you chose, in full. Open the demo when you need to see the whole thing assembled.
5. **Build the foundations once** (below), then the effects in page order, all reading the same tokens.
6. **Check** against the QA list below before handing over.
7. **Hand over:**
   - List the effects you used with their numbers and the site each one is inspired by.
   - Note anything the user should tune.
   - Offer to save a `MOTION.md`. If the project already has one, update it.

## Foundations

Load only what the chosen effects need. Pinned versions that every recipe was tested with:

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/SplitText.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js"></script>
```

All GSAP plugins are free (SplitText, Flip, Draggable, InertiaPlugin, DrawSVG, MorphSVG, ScrambleText, CustomEase). With npm: `npm i gsap@3.15.1 lenis@1.3.27`.

**Smooth scroll + ScrollTrigger**, set up once per page:
```js
gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
```

**Reduced motion and no-JS**, the pattern every recipe follows:
```js
document.documentElement.classList.add('js'); // CSS hides "before" states only under .js
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => { /* full motion */ });
mm.add('(prefers-reduced-motion: reduce)', () => { /* end state, or a short fade */ });
```

**Frameworks:**
- **React and Next.js:** use `useGSAP()` from `@gsap/react` (it scopes and reverts automatically) in a client component. Create Lenis in a top-level effect and destroy it on unmount.
- **Vue and Nuxt:** create in `onMounted`, and call `ctx.revert()` / `lenis.destroy()` in `onUnmounted`.
- **Svelte:** use `onMount` and its returned cleanup.
- Never create ScrollTriggers before fonts and images that change layout have loaded. Use `document.fonts.ready`, and call `ScrollTrigger.refresh()` after.

## Choosing effects fast

| The user asks for... | Look at |
|---|---|
| an intro, loader, "opening" | 01 counter preloader, 02 kinetic word intro, 03 wordmark build and dock, 04 layered curtain lift, 05 zoom through the type |
| animated headlines, text | 06 line mask reveal, 07 blur-in words, 08 scramble decode, 09 scroll-lit paragraph, 10 proximity variable font, 11 velocity marquee |
| scroll animations, storytelling | 12 media grows, 13 hole-punch portal, 14 pinned horizontal, 15 stacking cards, 16 sticky scenes, 17 theme shift, 18 footer reveal |
| a gallery, portfolio, product grid | 19 card opens into page, 20 grid to list switch, 21 3D ring carousel, 22 drag strip, 23 card fan, 24 neighbour push, 25 momentum tilt |
| a hero or product slider | 26 squash-swap slider, 27 autoplay wipe slider |
| hover and cursor effects | 28 cursor label, 29 list hover preview, 30 image trail, 31 pixel gooey trail, 32 gooey blob reveal |
| a menu or header | 33 infinite focus menu, 34 smart nav pill |
| page transitions | 35 brush-stroke wipe, 36 shared-element morph, 04 layered curtain (as a transition) |
| "wow", experimental, 3D | 37 shader gradient frame, 38 scroll-driven 3D product, 39 physics letters, 05, 13, 21 |
| small delightful details | 40 scribble draw, 01 (stat counter variant), 28 |

## Use the motion, not the identity

The 30 sites in `sites.md` are credited references. This library rebuilds their **techniques**. It does not reproduce their sites.
- Build with the user's brand, content, colours and images. Never use a reference site's logo, name, copy, photos, video, fonts or code.
- Never build a page that could pass for one of the reference sites, and never imply the user's site is connected to Awwwards or to them.
- It's fine to tell the user which site inspired an effect, and to add a credit comment in the code, e.g. `/* Inspired by SweetTape (Awwwards SOTD Nov 17, 2026) */`.

## What makes motion look cheap

- Everything fades up the same way. Vary by role: masks for headlines, settles for images, nothing for body copy.
- Wrong durations: under 0.3 s on big elements feels twitchy, and over 1.2 s on text reveals feels slow. Keep stagger spread under 0.5 s; 40 items × 0.1 s is a 4-second wait.
- Linear easing on anything that isn't scrubbed or looping.
- Bounce and elastic on a serious brand.
- Loaders that fake progress for 5 seconds, or play on every visit.
- Scroll-jacking that fights the trackpad, or pinned sections so long people think the page is broken.
- Hover effects that do nothing (or get stuck) on touch screens.
- Five effects in one viewport. Pick one.

## QA checklist

- [ ] `prefers-reduced-motion: reduce` shows readable, usable content with no large movement.
- [ ] With JavaScript disabled or failing, nothing important stays hidden.
- [ ] Works at 390 px wide; hover effects have a touch fallback.
- [ ] Only `transform`, `opacity`, `clip-path` and `filter` animate on scroll; pointer followers use `gsap.quickTo`.
- [ ] Off-screen loops, canvases and WebGL pause (IntersectionObserver); canvas DPR capped at 2.
- [ ] No console errors; `ScrollTrigger.refresh()` after fonts and images load.
- [ ] Loader under 2.5 s and skipped on repeat visits within the session.
- [ ] Keyboard focus is visible, and interactive effects (menus, sliders, galleries) work with the keyboard.
- [ ] One personality: the same easing family and duration scale everywhere.
