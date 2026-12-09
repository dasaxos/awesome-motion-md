# MOTION.md template

`DESIGN.md` tells an agent how a site **looks**. `MOTION.md` tells it how the site **moves**. Write one into the user's project root when you plan the motion for a site, so every later change keeps the same feel. If the project already has a `MOTION.md`, read it first and follow it over this skill's defaults.

Fill this template from the brand, the chosen personality ([`motion-tokens.md`](motion-tokens.md)) and the page plan ([`page-recipes.md`](page-recipes.md)). Keep it short: one screen of text is enough.

````markdown
---
motion:
  personality: editorial-calm        # editorial-calm | cinematic | swiss-precise | playful-handmade | liquid-immersive | snappy-commerce
  smooth-scroll: lenis               # lenis | native
  lerp: 0.1
  durations:
    micro: 0.25s
    ui: 0.45s
    reveal: 0.9s
    scene: 1.8s
  easing:
    out: power4.out                  # cubic-bezier(0.22, 1, 0.36, 1)
    in: power2.in                    # cubic-bezier(0.32, 0, 0.67, 0)
    in-out: power3.inOut             # cubic-bezier(0.76, 0, 0.24, 1)
  stagger:
    chars: 0.03s
    lines: 0.08s
    items: 0.06s
  distances:
    line-rise: 108%
    soft-rise: 0.3em
    image-settle: 1.15
  reduced-motion: fade               # fade | static
---

# Motion

## Personality
Two or three sentences in plain words. Example: "Calm and confident. One idea per screen. Text sharpens into place, product shots settle, nothing bounces."

## Signature moment
The one thing people will remember, and where it lives. Example: "Scroll-driven 3D can on the home page (effect 38): it turns to show the label, then splits to show what's inside."

## Effects by slot
| Slot | Effect | Notes |
|---|---|---|
| Intro | 01 counter preloader | under 1.2 s, skipped on repeat visits |
| Headlines | 06 line mask reveal | lines, mask, 0.9 s, 80 ms stagger |
| Sections | 16 sticky scenes | benefits, 4 scenes, progress rail on the right |
| Cards | 25 momentum tilt | max 5 degrees |
| Cursor | 28 cursor label | "View" on case images only |
| Navigation | 34 smart nav pill | |
| Page transitions | none | single page |
| Footer | 18 footer reveal | |

## Rules
- Do: ...
- Don't: ... (e.g. "No motion on prices, forms or the buy button.")

## Accessibility
What reduced motion does on this site, and the touch fallbacks for hover effects.
````

When you change the motion later, update `MOTION.md` in the same change.
