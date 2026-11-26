# StudyFox animations: instructions for Claude Code

Put this file in the repo at docs/STUDYFOX_ANIMATIONS.md, next to docs/STUDYFOX_REDESIGN.md. It's the rulebook for all motion in the app, and it lists the landing-page animations that were broken in the design canvas and how to fix each one.

## Paste this to start

> Read docs/STUDYFOX_ANIMATIONS.md. Several landing-page animations in the design canvas were unreliable; the file explains why and how to rebuild them. First build the motion foundation from section 2 and a /dev/motion page that shows every animation from section 4 in isolation, with a reduced-motion toggle. Then rebuild the landing page animations one by one, following section 3. Test each in Chrome, Safari and Firefox, at 1440 px and at 390 px, before moving on. Show me the /dev/motion page before touching other pages.

## 1. Rules for every animation

- **Content is visible without the animation.** Every element must look correct if the animation never runs: JavaScript off, an unsupported browser, reduced motion, or a slow load. Animations only add polish on top. Never start an element at `opacity: 0` in plain CSS; hide it only after JavaScript has confirmed it will reveal it.
- **Animate only transform and opacity** (plus `stroke-dashoffset` for line drawing and color for hovers). Never animate width, height, margin, top, left or border-radius on large elements: they cause layout shift and jank.
- **One motion language.** Use the tokens in section 2, not new curves or durations per component.
- **Reveal once.** Scroll reveals play the first time an element enters the screen and never reverse or replay when scrolling back up.
- **Reduced motion means none.** With `prefers-reduced-motion: reduce`:
  - no movement, tilt, scaling, blinking or marquee;
  - everything shows in its final state;
  - opacity crossfades of 150 ms or less are fine for state changes like tab switches.
- **Nothing bounces except the fox.** The fox is the one playful element. Buttons, cards and text move calmly.
- **Phones:**
  - touch must never get stuck: no hover-only states that need a second tap, no drags that block page scrolling;
  - test at 390 px on real iOS Safari if you can.
- **No layout shift.** Lighthouse CLS under 0.05 on the landing page.
- **Pause what you can't see.** Infinite animations (marquee, blink, simulations) stop when off-screen or when the tab is hidden.

## 2. Motion foundation (build first)

Put these in the design tokens (CSS variables) and use them everywhere.

| Token | Value | Use |
| --- | --- | --- |
| --ease-out | cubic-bezier(.22, 1, .36, 1) | Almost everything: reveals, buttons, dialogs, tabs |
| --ease-fox | cubic-bezier(.3, 1.4, .5, 1) | Fox only (slight overshoot) |
| --dur-fast | 150ms | Hover colors, menus, tab crossfades |
| --dur-base | 320ms | Button morph, dialogs, swaps |
| --dur-slow | 600ms | Section reveals, hero entrance |
| --rise | 24px | Section reveal distance (hero uses 16 px, small chips 12 px) |

Build these shared pieces:

- `prefersReducedMotion()` and a hook/store that updates live if the setting changes.
- `<Reveal>` (or a `useReveal` hook / `data-reveal` attribute):
  - uses one shared IntersectionObserver (threshold about 0.15, rootMargin `0px 0px -10% 0px`);
  - adds an `is-in` class once, then stops observing that element;
  - supports a delay prop for small staggers (60 ms steps, max 4 items);
  - the hidden starting state applies only under `html.motion-ok`. That class is set by an inline script in `<head>` when JavaScript runs and reduced motion is off, so without JavaScript nothing is ever hidden.
- `/dev/motion` page (development only): every animation from section 4 on its own, with replay buttons and a toggle that forces reduced motion. This is how we review motion.

Do not use CSS scroll-driven animations (`animation-timeline: view()` / `scroll()`) anywhere. Section 3 explains why.

## 3. Landing page: what was broken in the canvas, and the fix

The canvas landing page (Main and MainPhone) is the visual reference, but several of its animations were unreliable. Rebuild them as described here, not as the canvas CSS does.

### Why they broke

Five canvas effects used CSS scroll-driven animations (`animation-timeline: view()` and `scroll()`, inside `@supports`):

- Safari and Firefox don't support them reliably, so behavior differed by browser.
- Inside a scrolling container (like the design canvas, or any app shell that scrolls a `<div>` instead of the page) the timeline can fail to advance. Elements then stay stuck at `opacity: 0` or half-moved.
- Because they're tied to scroll position, they reverse when you scroll back up: content fades out again, and cards shrink and grow as you scroll. That reads as broken, not polished.

### The fixes, one by one

| Canvas class | What it did | Problem | Rebuild as |
| --- | --- | --- | --- |
| .sf-reveal | Sections faded up 24 px, tied to scroll position | Stuck invisible in some browsers; reversed on scroll-up | `<Reveal>`: fade up 24 px over 600 ms with --ease-out, once |
| .sf-bar + sf-edge | Header bottom line faded in over the first 80 px of scroll | Same browser issue | A 1 px sentinel at the top of the page, watched by IntersectionObserver; when it leaves, add `is-scrolled` to the header, which fades the border in over 150 ms |
| .sf-settle | Screenshot tiles zoomed from 1.06 to 1 while scrolling | Scrubbed with scroll, felt jittery | Part of the tile's reveal: scale 1.03 to 1 plus fade, 600 ms, once. Or drop it if it competes with the reveal |
| .sf-shrink | Cards shrank to 0.9 and rounded more as you scrolled past | Looked like a glitch, and animated border-radius | Remove. Not worth it |
| .sf-peek | The fox in the last green band slid up 70% as the band entered | Could stay hidden | When the band is 30% visible, the fox rises from translateY(70%) to 0 over 600 ms with --ease-fox, once |
| .sf-grow | Progress bars grew by animating width | Layout animation, janky | `transform: scaleX()` from the bar's start value to its end value, `transform-origin: left`, 900 ms, after a 250 ms delay, once when visible |
| Button arrow | Arrow slid in by animating width and margin-left | Shifted the button text, caused layout shift | Reserve the arrow's space inside the pill; move the arrow with transform and opacity, clipped by `overflow: hidden`. Corners go from round to 10 px with the same 320 ms --ease-out. Animating border-radius on a small button is fine |
| .sf-track marquee | Infinite horizontal scroll, 50 s | Never paused; jumped if the copies differed in width | Two identical copies (the second `aria-hidden`), translate 0 to -50%. Pauses on hover and keyboard focus, and when off-screen. Stopped entirely with reduced motion (show the first copy, static) |

### The rest of the landing page (these worked; keep them, cleanly)

- **Hero entrance:** headline and subtext rise 16 px and fade in (600 ms), staggered 60 ms. Runs on load, not on scroll.
- **Hand-drawn underline** under the headline word: an SVG path drawing in with `stroke-dashoffset` (use `pathLength="1"`), 700 ms, starting 450 ms after load. Reduced motion: drawn already.
- **Floating cards** around the hero: each pops in once (translateY 12 px, scale 0.85 to 1, keeping its slight rotation), 550 ms, staggered. No continuous floating or bobbing.
- **Student pill:** on hover, the left and right foxes spread 4 px outward (250 ms, --ease-fox) and the border darkens. The count comes from live data and must not jump the layout when it loads; reserve its width.
- **Question of the day:** choosing an answer swaps the explanation in with a 200 ms fade (and scale 0.98 to 1). No shake on wrong answers; use color plus an icon.
- **Green dither** behind the sample question: stays still. It's decoration, not animation.
- **Language menu:** opens with a 150 ms fade, and the chevron rotates 180°. It closes on Escape, an outside click, or picking a language.

### The peeking fox (the one playful thing)

- **At rest:** a head and two paws over the edge of the last green band. The eyes blink every 5.5 s (scale the eyes on Y to 0.1 for about 100 ms). The blink pauses when the fox is off-screen or the tab is hidden.
- **Hover** (mouse only, via `@media (hover: hover)`): the head rises 12 px and the paws 3 px, with --ease-fox over 350 ms.
- **Drag:**
  - uses Pointer Events with `setPointerCapture`, and works with mouse and finger;
  - moves only along the band's x-axis and is clamped to the band's width;
  - while dragging, the head stays 8 px up; on release it settles over 500 ms with --ease-fox.
- **Phones:** set `touch-action: pan-y` on the fox, so a vertical swipe still scrolls the page and only a horizontal drag moves the fox. The fox must never trap scrolling.
- **Keyboard:** the fox is decorative, so mark it `aria-hidden`. No focus stop is needed.
- **Reduced motion:** no blink, no hover rise, no settle bounce. Dragging may still work, but without easing.
- **Position:** don't save it; it resets on reload.

## 4. Animations in the rest of the app

Use the same tokens. If something isn't listed, default to a 150–320 ms fade with --ease-out, or no animation.

| Where | Animation | Spec |
| --- | --- | --- |
| All pages | Section reveals | `<Reveal>` as above. Don't reveal things above the fold on load; they should already be there |
| Header | Scrolled state | Border fade, 150 ms (see the table above) |
| Dialogs (Share, sign-in prompts) | Open / close | Backdrop fades 150 ms; panel fades and scales 0.98 to 1 over 200 ms. Focus is trapped while open and returns to the trigger on close |
| Menus, tooltips | Open | 150 ms fade, no movement |
| Buttons | Hover / focus | The pill morph and arrow from section 3, the same everywhere |
| Holographic foil cards (Make your fox, Share) | Tilt and shine | Up to 9° tilt toward the pointer; the glare follows; the rainbow band uses `mix-blend-mode: color-dodge`. Update in `requestAnimationFrame`, not on every pointermove. Ease back to flat over 320 ms when the pointer leaves. Tilt only on `(hover: hover) and (pointer: fine)`; on touch, show a still shine. Reduced motion: no tilt, still shine. The fox drawing sits above the foil |
| Make your fox | Changing a part | The new part crossfades in, 150 ms. Locked items show a lock, no animation |
| Earned item unlocked | Celebration | One calm moment: the item badge scales 0.9 to 1 and the card gets a single foil sweep, about 800 ms. No confetti, no sounds |
| Question player | Picking an answer | Instant selection state (150 ms color). The right/wrong result shows with color, an icon and a word, then the explanation fades in over 200 ms. No shake, no bounce |
| Explanation tabs (A–D, With Desmos / By hand) | Tab switch | 150 ms crossfade; the panel height must not jump. Animate the height with a measured value, or keep a min-height |
| Lesson step-by-step mode | Next step | The new step rises 12 px and fades in over 320 ms; the page scrolls it into view smoothly (instantly with reduced motion) |
| Lesson simulations (projectile, etc.) | Running | `requestAnimationFrame` with a real time step. Play/pause/reset buttons. Pauses off-screen and when the tab is hidden. Reduced motion: starts paused on the first frame, and the student presses Play |
| Flashcards | Flip | A 3D Y-axis flip over 400 ms with --ease-out and `backface-visibility: hidden`. Reduced motion: a 150 ms crossfade instead |
| Progress bars, streak counters | Fill | scaleX fill as above. Numbers count up only if under 1 s and only the first time; otherwise show the final number |
| Page navigation | Route change | None, or a 150 ms fade of the main area. No sliding pages |
| Focus pages (Practice test, Mock exam, Lesson player…) | Anything | Minimal. The timer and question changes are instant: no distracting motion during a test |

## 5. How to check it's done

For each animation, before calling it done:

- **Browsers:**
  - Chrome, Safari and Firefox on desktop;
  - iOS Safari and Android Chrome on a phone, or at least responsive mode at 390 px.
- **Reduced motion:** turn it on in the OS or with the /dev/motion toggle. Everything is visible, nothing moves, and nothing is stuck half-done.
- **JavaScript off:** the landing page shows all content.
- **Scroll down and back up several times:** nothing re-hides, reverses or flickers.
- **Slow 4G throttling in DevTools:** nothing is stuck invisible while fonts and images load.
- **Performance panel:** no long frames while scrolling the landing page, and the fox drag stays at 60 fps.
- **Lighthouse:** CLS under 0.05 and no "non-composited animations" warnings on the landing page.

Show me the /dev/motion page and a short screen recording of the landing page in Safari and on a phone width when the landing page is done.
