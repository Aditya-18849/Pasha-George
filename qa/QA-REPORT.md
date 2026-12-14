# Responsive & Zero-Overflow QA Report

Site: Pasha George / PMC Coaching portfolio (static HTML, CSS, vanilla JS; no build step, no dependencies).
Assets are on cache version `?v=10`.
Last full re-run: 14 December 2026, after the Book a call form and WhatsApp button were added (see section 7).

## How it was tested

- **Tool:** the Chromium browser pane in the Claude desktop app. Viewports were emulated with fixed sizes, and phone sizes were tested with touch-device emulation (`hover:none`, mobile user agent). Playwright is not installed in this project, and the brief ruled out new dependencies, so instead there is a dependency-free audit module, [`qa/responsive-audit.js`](responsive-audit.js), which runs in the page:

  ```js
  sessionStorage.setItem('pmc:intro-seen', '1');            // skip the intro loader
  await (await import('/qa/responsive-audit.js')).audit();
  ```

- **What the audit does:**
  - Checks the first screen.
  - Scrolls the whole page so every reveal, counter and lazy image fires.
  - Reports:
    - document width / horizontal overflow, measured with no `overflow` guard on `body`
    - elements escaping the viewport
    - text wider than its box
    - text cut off by a clipping ancestor
    - content still hidden by an animation
    - copy on the first screen left at opacity 0
    - broken images
    - tap targets under 44×44
    - overlapping controls or text
    - which navigation mode is active
- **Run it with the tab in front.** Browsers throttle scroll-triggered animations in background tabs, so a hidden tab can wrongly report content as "still hidden".
- **Not tested** (no physical devices were used):
  - Real iOS Safari or Android Chrome, i.e. no real touch, dynamic toolbar or notch.
  - Firefox and WebKit engines.
  - Screen readers.

## 1. Problems found

| # | Problem | Where | Measured |
|---|---|---|---|
| 1 | Race times overflowed their cards | `.time` (1:31:57, 1:21:19) | 340 > 335px at 1440, 348 > 330 at 1600, 348 > 319 at 1920 |
| 2 | The "Powerbuilder" fact overflowed its cell | `.facts b` | 135 > 124px at 320, also 1440 / 1600 / 1920 |
| 3 | Tap targets under 44px | logo 42, footer nav 34, footer links 40, desktop nav links 42, nav CTA 41 | 9 on phones and tablets, 16 on desktop |
| 4 | Phone hero: kicker sat over Pasha's face; buttons fell below the first screen | hero ≤ 900px | seen at 320×568 |
| 5 | Desktop hero buttons fell below the fold on short laptops | hero at 1366×768 | buttons were at 680–735px but stayed invisible until scroll (see 9) |
| 6 | Pinned timeline: chapter text ran into the progress bar | `.journey` at 1366×768 | text bottom 742–765 vs bar at 735 |
| 7 | Timeline could not be reached with reduced motion or with JS off on desktop | `.journey-pin` sticky + `overflow:hidden`, never translated | static analysis |
| 8 | Hero dots overlapped the copy on phones | `.hero-dots` | seen at ≤ 900px |
| 9 | Hero copy and buttons stayed invisible until the user scrolled | `.hero .reveal-up` | at 1366×768 the buttons were in view at opacity 0 (trigger margin −12% and threshold .08) |
| 10 | Philosophy pillars faded to 38% on touch screens, which have no hover to bring them back | `.pillar` | hover-only state |
| 11 | Gallery captions only appeared on hover | `.shot-cap` | hover-only |
| 12 | Mobile menu scroll lock was set on `body`, so iOS could still scroll the page; the background stayed focusable | `setMenu()` | code review |
| 13 | Notch / home-indicator areas were ignored | nav, menu, footer, lightbox close button | code review |
| 14 | `will-change` was set on every image | `.ph img` | 40+ composited layers |

**Not found at any size:** horizontal document overflow, escaping elements, broken images, overlapping controls or text. These were all clean even with the `body{overflow-x:clip}` guard removed, so that guard has been deleted rather than left hiding anything.

## 2. Root causes

- **Problems 1–2:** type was sized from the viewport (`vw`), not from the card. A card in a three-column grid shrinks faster than the viewport grows.
- **Problems 4–6:**
  - The hero and pin heights assumed a tall screen.
  - The hero title only scaled with width, so on short laptops it pushed everything down.
  - The fixed photo height in the pinned journey left no room for chapter text at 768px tall.
- **Problem 7:** the pinned layout was the default, and JS was expected to translate it. When JS was off, or reduced motion turned the animation off, the track was clipped and couldn't move.
- **Problem 9:** the hero used the same scroll-reveal observer as the rest of the page. Its margin and threshold could keep first-screen content waiting for a scroll that never came.
- **Problems 10–11:** states that only hover could reveal had no touch fallback.
- **Problem 12:** iOS ignores `overflow:hidden` on `body`; the lock has to be on the root element. Nothing made the background inert.
- **Problems 3, 13, 14:** these were never specified (padding was sized for the look, not for touch; there was no `env(safe-area-inset-*)`; there was blanket `will-change`).

## 3. Components changed

- **[`css/styles.css`](../css/styles.css):**
  - `:root` `--gut`
  - nav, burger and menu
  - hero (base, ≤ 900px art direction, title clamp)
  - `.facts`
  - `.result .time`
  - journey (all of its layout)
  - `.pillar`
  - `.hyrox-strip`
  - `.sh-ninety`
  - footer
  - lightbox close button
  - hover / touch rules
  - hero reveal rules
- **[`js/main.js`](../js/main.js):**
  - reveal observer (hero excluded, margin and threshold tuned)
  - `setMenu()`: root scroll lock, `inert` background, focus handling, Escape to close
  - `sizeJourney()`: opt-in `.pinned` class, plus wording for touch and pinned modes
  - parallax: `will-change` only on images that actually move
- **[`index.html`](../index.html):** cache-busting version bumps only.
- **New:** [`qa/responsive-audit.js`](responsive-audit.js) and this report.

## 4. Responsive improvements

- **Fluid type inside cards:**
  - `.facts li` and `.result` are size containers.
  - Fact numbers use `clamp(18px,16cqi,32px)`.
  - Race times use `clamp(56px,32cqi,124px)`.
  - Text now scales with its card, at every width.
- **Hero title capped by width and height:**
  - Desktop: `clamp(56px, min(12.5vw, 21svh), 196px)`.
  - ≤ 900px: `clamp(54px, min(21vw, 13svh), 160px)`.
  - Padding uses `svh`, so the buttons land on the first screen at 1366×768 (checked: 680–735 of 768).
- **Art-directed phone hero (≤ 900px):**
  - The photo fills the top ~58% of the screen, focused on her face (`object-position:50% 24%`).
  - A gradient carries the eye into the copy, which sits at the bottom.
  - The kicker no longer covers her face.
  - The slideshow dots are hidden on phones; the slideshow still autoplays.
- **Hero copy:** reveals as part of the intro sequence (`html.loaded`), with staggered delays. It never waits for a scroll. A new audit check guards this.
- **Journey timeline:**
  - The default is a native horizontal scroller: scroll-snap, `overscroll-behavior-x: contain`, touch momentum.
  - The pinned, scroll-driven version is opt-in (`.pinned`): only at desktop width with motion allowed.
  - Reduced motion, JS off, tablets and phones all get the native swipe.
  - The pinned photo height is `clamp(170px, calc(100svh - 520px), 440px)`, so text clears the progress bar (checked at 1366×768: text ends 722, bar 735).
  - The hint wording matches the mode: "Swipe…", "Scroll sideways…" or "Scroll to move…".
- **Mobile menu:**
  - Locks scroll on `<html>`.
  - Makes `main`, the footer, the skip link, the logo and the desktop links `inert`.
  - Moves focus to the first link; closes on link tap and on Escape.
  - Scrolls internally if it is taller than the screen; link size uses `svh`.
- **Tap targets:** logo, nav links, nav CTA, menu-foot links and footer links are all at least 44px tall. Re-audited: 0 under 44 at any size.
- **Safe areas:** `--gut` and the nav height/padding include `env(safe-area-inset-*)`, as do the menu padding, the footer bottom and the lightbox close button. The viewport meta already has `viewport-fit=cover`.
- **Touch, no hover:**
  - Pillars stay at full opacity at ≤ 900px; the hover-only fade is raised to .5 elsewhere.
  - Gallery captions show by default on `hover:none` devices.
  - The timeline scrollbar is hidden on touch.
- **HYROX strip:** three columns become two at ≤ 900px, with the middle image spanning the full width.
- **Performance:**
  - Blanket `will-change` removed from images; set only on parallax images, and only when motion is allowed. The pinned track promotes only while pinned.
  - Hero image 1 is preloaded.
  - The slideshow pauses when off screen or when the tab is hidden.
- **Reduced motion:**
  - The loader, slideshow, parallax, counters and reveal animations are disabled.
  - All content shows immediately.
  - The timeline uses native scroll.

## 5. Viewports tested (full automated audit, after fixes)

Every size below returned **zero findings** on every check: overflow, escaping, text overflow, clipped text, still-hidden content, first-screen visibility, broken images, small targets, and overlaps.

The 14 December re-run added these checks at every size, and all passed at all 16:
- The floating button appears after the hero, sits fully on screen and is at least 44px.
- The Book a call form opens and fits the screen.
- The form doesn't scroll sideways, and every field, choice button and button in it is at least 44px.
- The page behind the form is scroll-locked, and Escape closes the form.

| Group | Sizes | Nav mode |
|---|---|---|
| Phones (touch emulated) | 320×568, 360×800, 375×812, 390×844, 393×852*, 414×896, 430×932 | burger |
| Tablets | 600×960, 768×1024, 820×1180, 1024×768 | burger |
| Desktops | 1280×800, 1366×768, 1440×900, 1600×1000, 1920×1080 | links |

\* The emulator rounded 393 to 394px wide.

At 768 and above, "document width" is 15px under the viewport. That is the classic scrollbar; there is no overflow.

**Also checked by hand after the fixes:**

- **Screenshots:**
  - Hero at 320×568, 390×844, 768×1024 and 1366×768.
  - Pinned timeline at 1366×768.
  - About facts, HYROX results, the ZONE SIX card and the footer at 320×568.
- **Mobile menu at 390×844:** opens with `<html>` scroll-locked, `main` inert and focus on "Home". All 7 links are ≥ 44px, and it fits on screen. Tapping "StrongHER" closes it, releases the lock and lands on `#strongher`.
- **Timeline swipe at 390×844:** swipes to the end and the progress bar reaches 100%. The hint reads "Swipe through the chapters →".
- **Unpinned fallback at 1366×768** (what reduced motion and no JS get): it scrolls horizontally, the last chapter can be reached, and the page doesn't overflow.
- **Lightbox at 390×844:** opens, the image loads, and Escape closes it.
- **Gallery captions:** visible with no hover on touch emulation.
- **Asset and link check at 1920×1080:** all 31 local assets load (no 4xx), there are no dead `#` anchors, and the external links are Instagram, HYRESULT and ZONE SIX.

## 6. Known limitations

- **Real devices not tested.** Emulation can't reproduce iOS Safari's dynamic toolbar, notch safe areas (`env()` resolves to 0 in emulation), or real touch momentum. The code is in place but unverified on hardware. Test on a recent iPhone and Android before launch.
- **Reduced motion can't be switched on in this tool.** That path was checked by reading the code (CSS `@media (prefers-reduced-motion)` blocks and the JS `reduce` checks), and the unpinned timeline it falls back to was tested directly.
- **Only Chromium was tested.** Firefox and Safari were not. The features used (container query units, `svh`, `inert`, individual `translate`) are supported in all current evergreen browsers. Older Safari (< 16) would fall back less gracefully.
- **Photos are placeholders.** They are 480–640px Instagram crops upscaled 2×, so they look soft on large and high-DPI screens. Replace them with the originals once Pasha approves; see [`assets/images/README.md`](../assets/images/README.md).
- **Deliberate clipping:**
  - The oversized `STRONGHER` word and the hero photo bleed are decorative.
  - They are clipped inside their own section on purpose; no content is hidden.
  - The audit ignores horizontal clipping only for the journey track, which scrolls by design.
- **WhatsApp not live yet.** No real number has been added, so the WhatsApp links stay hidden and the Instagram fallback is what's live. Once the number is added:
  - Opening the WhatsApp app on a real phone has not been tested.
  - The link-building and number formatting were tested on their own (see section 7).
- **No production build.** The site is static; "build" means bumping `?v=` on the CSS and JS links after each edit.

## 7. Contact features (added after the responsive pass)

**What was added:**
- **Book a call form.** It is a native `<dialog>`, which gives modal focus handling and Escape for free.
  - **Where it opens:** from the nav, the mobile menu, the hero, the StrongHER section (with that goal pre-selected) and the final section.
  - **Layout:** a full-screen sheet at 600px and under; a 560px panel sliding in from the right on larger screens.
  - **Without JS:** every trigger is a real link to Instagram.
- **Floating message button.**
  - Bottom-right, offset by the safe-area insets.
  - Appears after the hero; hides over the contact section and footer, which have their own buttons.
  - Sits below the menu (z-index 40 vs 45). The form opens in the browser's top layer, above everything.
- **Contact settings:** a `CONTACT` block at the top of [`js/main.js`](../js/main.js) with `whatsapp` (empty for now), an optional `booking` link, and `instagram`.

**Checked by hand:**
- **Validation:** an empty name or goal shows an inline error, moves focus to the field and opens nothing.
- **Message:** a filled-in form builds the expected message. Example: name, goal, training level, best times, then the note.
- **Instagram fallback** (opening the window and the clipboard were stubbed in the test):
  - The message is copied first, then `ig.me/m/pash_pmc_coaching` opens.
  - The status line tells the visitor to paste it.
- **Focus:** on desktop it goes to the name field. Phones get no automatic focus, so the keyboard doesn't pop up unasked. Closing returns focus to the button that opened the form.
- **Mobile menu:** its Book a call button closes the menu and opens the form. The page stays locked throughout.
- **WhatsApp link-building**, tested in isolation:
  - `+44 7…`, `+44 (0)7…`, `07…` and `447…` all produce `https://wa.me/447…`.
  - This test caught and fixed a bug where `+44 (0)7…` gave `wa.me/4407…`.

**Not tested end to end:** WhatsApp mode itself, because no real number exists yet.
