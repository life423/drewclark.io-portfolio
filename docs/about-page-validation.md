# About page

## User direction

The user requested a relatable About page with their supplied portrait and a
navbar link to a separate page. Preserve the established quiet brand and the
explicit December 1 refinement: the portrait must look vertically centered
beside the text. Keep phone content in a single readable flow.
On tablet, centering against the story plus closing links put the photo too low;
the user also found top alignment too high. Use the bio paragraphs as its
vertical alignment group so this balance follows actual text wrapping.

## Implementation

- The user subsequently approved build-time prerendering while preserving the
  design. See [the implementation and checks](about-prerender.md): the initial
  `/about/` response now contains the page content and its existing stylesheet.
- Native `/about/` navigation, with Home and DC returning to `/`. The phone Menu
  includes Home, About and Blog. About has an underline and `aria-current`.
- Existing Lato, charcoal and mint tokens, constrained prose and one prominent
  project link. The email link explicitly says it opens email. No new effect or
  dependency is needed for this page.
- The user found the plain underlined email link too weak. It now uses a mint
  outlined pill with a decorative envelope from the existing icon set, matching
  the primary action's 48px height. Hover, press and visible keyboard focus stay
  within the existing palette; phones stack both actions at full width.
  The 12px row gap matches the hero action group and the site's 4px rhythm;
  horizontal actions use 16px. The keyboard outline extends 7px beyond a button,
  reducing the visible gap to the neighboring button to 5px while focused.
  The build and 21 About checks pass after this refinement, including phone,
  tablet, desktop and enlarged text. Desktop and stacked-action renders were
  inspected, and keyboard focus remains visible without horizontal overflow.
- The personal copy uses the real virtual-tadpole and multiplayer projects as its
  distinctive detail. No invented qualifications, employment or life events.
- The user asked for the H1 to relate more closely to the landing-page H1.
  Both use the same static mint/green/blue name-gradient token and Lato bold.
  About keeps the greeting white and applies the gradient only to “Drew.”,
  preserving its existing size, portrait alignment and personal tone. A solid
  mint fallback and forced-colors text color keep the name readable without
  gradient support. No additional heading animation is introduced.
  The user approved this selective name treatment in the local preview.
- The introduction gives only “until they’re useful” a semibold, solid mint
  emphasis. It draws attention to the outcome while keeping the rest of the
  sentence regular and the H1 dominant. Existing line height, measure and
  spacing remain; no extra decoration or motion was added. The mint uses the
  established brandGreen.200 token (13.96:1 against the page background).
- Tablet portrait is centered alongside the three bio paragraphs beneath
  the full-width introduction. Desktop centers it against the full text column.
  Phones place it between the introduction and story.
- User-supplied source: `codex-clipboard-924592dd-19af-4679-b822-77b54bf4fd69.png`,
  1254 × 1254, 2,247,657 bytes. Only web resizing and compression were applied.
  Public copies: 480px / 19,250 bytes and 800px / 42,074 bytes. Explicit dimensions
  reserve square space; matching responsive preload and `srcset` avoid loading
  the homepage hero as the About portrait.
- Vite emits `/about/index.html` with its own title, description, canonical,
  social image and AboutPage structured data. The existing Express static server
  serves it directly; no router or server-route change is needed.
- The main background remains charcoal below short content on tall screens.
  Loading has readable status text and respects reduced motion.
- Initial `#projects` navigation waits for the lazy projects section to mount,
  then uses its existing header clearance. Browser checks caught the previous
  URL-only jump that left visitors at the top of Home.
- Navbar links, DC and Contact have at least 44px targets. Header reservation
  remains measured; deferred, changed-value-only ResizeObserver updates avoid
  WebKit's resize-delivery loop during viewport/text-size changes.

## Validation

- The final introduction emphasis and real My Private Teacher screenshot pass
  the production build and 20 focused cases across Chrome, Edge, Firefox and
  WebKit. These cover About at 320/390/768/1440px and 200% text, all four case
  studies at 390/768/1280px, and gallery fitting through ten breakpoint widths.
  Phone, tablet and desktop About screenshots were inspected; the user's local
  About preview showed the final text treatment. See
  [the project-image record](my-private-teacher-screenshot.md) for provenance.
- The approved heading refinement passes the production build and all 28 About
  cases in Chrome, Edge, Firefox and WebKit. Phone, tablet and desktop renders
  were inspected. The actual local preview was refreshed through native Home /
  About navigation, and both name spans had the same computed gradient. Sampling
  the gradient over the About charcoal gives a minimum 8.27:1 contrast; the
  white greeting retains its earlier contrast. Forced-colors fallback is
  implemented but was not independently visually checked in this refinement.
- Release CI passed 320 Chrome/Edge/Firefox cases (three skipped), all 107
  WebKit cases, and native Safari. Its one failure was the About helper
  rejecting Firefox's HTTP 304 cache revalidation even though the trace and
  screenshot showed the correct rendered page. The helper now accepts 200/304
  and keeps every content/layout assertion. The affected Firefox scenario then
  passed locally across phone, tablet, desktop and enlarged text. This was a
  harness-only correction; application code was unchanged from that CI run.
- Production Vite build and `git diff --check` pass. The new page, metadata module
  and About browser spec pass ESLint. The broader changed-file lint command still
  reports the established JSX-unused-import configuration issues and existing
  unused parameters in App/Navbar/Drawer/Vite; no broad lint cleanup was made.
- Seven About scenarios passed in Chrome, Edge and Playwright WebKit. Later
  targeted checks cover the viewport-height loading reservation, sitemap,
  cross-page phone-menu question handoff and the final tablet alignment.
- Rendered at 320, 390, 768, 900, 960 and 1440px widths, plus a 1440 × 1400 tall
  screen. Checked portrait loading/failure, 200% text, reduced motion, 44px
  navigation targets, visible keyboard focus and no horizontal overflow.
- Direct `/about` and `/about/`, refresh, native Back/Forward, Home/DC, About
  current state, external Blog, Contact focus/close and the project-gallery jump
  are exercised. Project opening, Next and return focus remain covered. Contact
  and chat use fixtures; no real message was sent.
- The existing Chrome regression run completed without failures. After navbar
  updates, 67/68 affected cases passed; one animation-start
  capture timed out. That unchanged strict docking/scrollbar case then passed
  twice in isolation. Release CI and real Safari remain a release check.
- Computed About text contrast: body 11.99:1, lede 13.96:1, heading 16.97:1,
  eyebrow 11.62:1. Primary action normal/hover/active: 9.22/11.62/6.98:1; secondary
  link normal/hover/active: 13.96/13.81/11.62:1.
- Six unthrottled local Chrome loads after the loading-reservation fix:
  phone LCP 316/84/88ms, CLS 0 each; desktop LCP 96/84/88ms, CLS 0.005034 each.
  The earlier footer flash (phone CLS 0.07518) no longer appears. Fonts/portrait
  loaded without page errors, failed requests or HTTP errors. These measurements
  precede the final tablet-only alignment adjustment, which leaves phone and
  desktop layout rules intact.

These are scoped local browser checks, not a complete accessibility audit,
physical-device test or production Core Web Vitals measurement. INP and field
performance are not established. The built-in browser helper was unavailable in
this workspace session; screenshots and interaction checks used local Playwright
browsers. No deployment or release CI run was initiated for this local review.

## Design review

Independent review found the initial tall-screen gray band, narrow navigation
targets, ambiguous email destination, unlabeled loading and a WebKit resize loop;
each was corrected and checked. The personal text uses the real tadpole project
rather than a technical stack list. Preserve the photo and restrained layout.
The remaining high-value checks are physical-device keyboard/screen-reader use
and production performance under real network conditions. Do not claim a measured
“top one percent” design ranking from these review heuristics or browser tests.
