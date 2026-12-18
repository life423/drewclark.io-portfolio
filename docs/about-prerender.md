# About page prerendering

The user approved build-time prerendering of `/about/` while keeping the approved
design. Its initial HTTP response now contains the complete navigation,
biography, real portrait, project/email links and footer. Existing title,
description, canonical, social metadata and structured data remain in the head.
The homepage and admin routes keep their existing client-rendered behavior.

## Implementation

The Vite build loads `entry-prerender.jsx` through a build-only middleware-mode
Vite instance and renders the same Root, App, Layout and AboutPage components
with React's `renderToString`. The renderer closes in `finally`. The generated
`about/index.html` includes the existing About CSS chunk so the content is styled
even when JavaScript is slow, blocked or disabled. The build fails if the About
content or stylesheet is missing. No dependency, browser binary or runtime SSR
service was added; the existing Docker build runs the same `npm run build`.

The client resolves the About module before calling `hydrateRoot`. It attaches
events to the existing nodes without replacing the biography with a spinner.
Empty homepage/admin roots continue using `createRoot`. Browser-only portals and
layout measurement are guarded for the build renderer. Scroll begins from the
same state on both sides, then the existing mount effect restores measurement.
The footer reuses the build's year for hydration and refreshes it after mounting,
so a December build does not cause a January text mismatch.

The static document reserves the navbar's existing 44px targets plus 40px vertical
padding until its normal measurement runs. About JSX, copy, CSS, gradients,
portrait framing, spacing and button styles were not redesigned.

## Validation

- Production build and `git diff --check` pass. The generated About document is
  about 15.55KB / 4.49KB gzip, including the actual page content.
- All 40 final About cases pass across Chrome, Edge, Firefox and WebKit. The
  suite covers raw HTML, JavaScript disabled at phone/tablet/
  desktop sizes, delayed module delivery, scrolling before hydration, preserved
  heading-node identity, working Contact after hydration, stale build year,
  admin sign-in routes, native history/navigation, keyboard/touch menus, 200%
  text, metadata, portrait failure and project navigation. Contact requests use
  fixtures or are blocked; no live message is sent.
- The initial wider run passed all 144 portfolio cases across Chrome, Edge,
  Firefox and WebKit. Two About harness failures were corrected: Firefox's cached
  304 response has no inspectable body, so raw markup is fetched independently;
  hydration error collection is scoped to startup rather than later native
  navigations that can cancel the pre-existing optional drawer download.
- Phone (390px), tablet (768px) and desktop (1440px) screenshots were inspected
  with JavaScript disabled. The hydrated About body below the navbar matches
  saved pre-change screenshots pixel for pixel at all three widths. Whole
  tablet/desktop screenshots also matched; the phone-only difference was confined
  to the menu's transient state. About and global stylesheet hashes are unchanged.
- The actual built browser preview reported `data-prerendered="about"`, ready
  hydration, the existing 18px story and 1088px content maximum.
- The new renderer, Root and bootstrap pass ESLint with JSX-reference rules
  enabled (warnings only). The broader changed-file lint still reports existing
  unused/global declarations in useScrollPosition; no unrelated lint cleanup was
  made. The browser spec passes Node's syntax check.

This improves initial content availability. It is not evidence of a Google
indexing/ranking change, a Lighthouse score improvement or field Core Web Vitals.
Menu, Contact and clipboard controls still require JavaScript; the biography,
portrait and native project/email links remain available without it. Vite's
development server remains client-rendered; use a production build served by
Express to inspect generated HTML.

## Scoped review

The approved visual design is preserved. Internal review judgments remain 9/10
for hierarchy, consistency and responsive reading in the inspected states; this
is not an accessibility audit. Static content delivery is now directly tested.
Performance evidence remains 8/10: measure production field LCP/INP/CLS and use
Search Console URL Inspection to verify Google's rendered/indexed version before
claiming SEO results. These are follow-up measurements, not a new redesign.
