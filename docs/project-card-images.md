# Prepared project thumbnails

The user rejected both black letterboxing and the empty margins inside the
My Private Teacher screenshot, then requested correctly sized files for all four
projects. This supersedes the earlier `contain` and 3% CSS zoom treatments.

The existing card layout was measured before preparing the files:

| Browser viewport | Measured image frame | Frame ratio | Prepared asset |
| --- | --- | --- | --- |
| 1440 × 900 | 652.98 × 224 | 2.915:1 | 1320 × 448 (2.946:1) |
| 768 × 1024 | 332.5 × 152 | 2.188:1 | 1080 × 480 (2.25:1) |
| 390 × 844 | 343 × 152 | 2.257:1 | 1080 × 480 (2.25:1) |
| 639 × 900 | 592 × 152 | 3.895:1 | 1320 × 336 (3.929:1) |

Frames vary continuously within each layout, so no one fixed file can exactly
match every viewport. Three compositions minimize the remaining cover crop
without changing card dimensions. The output widths support roughly 2× display
density at the largest frames in their groups. Resampling a crop does not invent
additional detail beyond its original source resolution.

## Content and implementation

- CudaRL: focus on the real pond and GPU statistics; a pond close-up serves the
  panoramic frame. The original full screenshot remains in the case study.
- CipherCraft: remove the screenshot's large empty outside canvas. Wide and
  compact crops show the app heading and cipher controls; the compact version
  also reaches the Message/Result headings.
- Ascend-Avoid: the user subsequently rejected the tight portrait crop. The
  [landscape reframing](ascend-image-reframing.md) extends the illustrated arena
  and keeps both complete characters visible in all three compositions.
- My Private Teacher: crop the actual public demo around `cat` and the tile bank;
  the panoramic composition shows the word tiles alone. The empty outer canvas,
  site header and browser scrollbar are outside these crops.

`app/scripts/prepare-project-thumbnails.mjs` records every source rectangle and
output dimension. Run `npm run images:cards` from `app/` with Node 20.9+ to
reproduce all 12 WebP files and their `cardImage` metadata. Sharp is a pinned
development dependency and is not used by the running application. File names
include content hashes for immutable caching and correct cache invalidation.

`picture` selects the compact source below 480px and at 720–1099px, the
panoramic source at 600–719px, and the wide fallback elsewhere. The img retains
explicit dimensions and lazy loading. Cover handles only the small continuous
frame variation. The previous gallery-specific scaling, masks and blurred
background extension are removed. The approved CipherCraft mint wash remains.
Case-study sources and their framing are unchanged.

## Verification and critique

- Production build, diff check, generator syntax check and changed-component
  ESLint pass (existing complexity/prop validation warnings remain).
- All 16 focused cases pass across Chrome, Edge, Firefox and WebKit. These check
  the four case studies at 390/768/1440px and gallery framing across 12 widths
  through 1920px. The gallery assertions now verify the selected responsive URL
  and natural dimensions, full frame coverage, no mask/transform, clipping and
  absence of horizontal overflow.
- All nine Chrome shared-image transition cases also pass, including phone/
  tablet/desktop continuity, keyboard focus, reduced motion, cold detail images,
  interrupted navigation and resizing.
- Actual 1440px desktop, 768px tablet, 390px phone and 639px panoramic renders
  were inspected. Phone pond/cipher cards and desktop pond/cipher cards were
  checked individually; teacher/arena compositions were inspected in the gallery.
  The browser loaded 1080 × 480 compact files and 1320 × 336 panoramic files at
  the intended breakpoints.

Internal scoped review: hierarchy, consistency and responsiveness 9/10; these are
review judgments, not an accessibility audit. The crops make each subject useful
at thumbnail size without redesigning the cards. Performance evidence remains
8/10: files are about 10–95KB each and the browser selects one composition per
card, but field Core Web Vitals still need measurement. Full screenshots remain
available in the case studies when a visitor wants the surrounding interface.
