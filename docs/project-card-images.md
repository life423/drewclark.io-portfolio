# Prepared project thumbnails

The user rejected both black letterboxing and the empty margins inside the
My Private Teacher screenshot, then requested correctly sized files for all four
projects. This supersedes the earlier `contain` and 3% CSS zoom treatments.

The user subsequently found CudaRL partially cut off. Its card now displays the
complete original screenshot in a natural 16:9 frame, including the header,
pond, controls and learning graph. CipherCraft uses a matching 16:9 frame with
more of its real interface visible so the first row stays aligned. The lower
row keeps its approved shorter artwork. Gallery rows follow their own content
height rather than stretching the lower row to match the taller first row.

The original shallow card layout was measured before preparing the files
(these measurements still describe the lower row):

| Browser viewport | Measured image frame | Frame ratio | Prepared asset |
| --- | --- | --- | --- |
| 1440 × 900 | 652.98 × 224 | 2.915:1 | 1320 × 448 (2.946:1) |
| 768 × 1024 | 332.5 × 152 | 2.188:1 | 1080 × 480 (2.25:1) |
| 390 × 844 | 343 × 152 | 2.257:1 | 1080 × 480 (2.25:1) |
| 639 × 900 | 592 × 152 | 3.895:1 | 1320 × 336 (3.929:1) |

The lower-row frames vary continuously within each layout, so no one fixed file can exactly
match every viewport. Three compositions minimize the remaining cover crop
without changing card dimensions. The output widths support roughly 2× display
density at the largest frames in their groups. Resampling a crop does not invent
additional detail beyond its original source resolution.

## Content and implementation

- CudaRL: use the complete real 1280 × 720 screenshot with no content crop.
  Its frame follows the source aspect ratio at every width.
- CipherCraft: remove the screenshot's large empty outside canvas. Wide and
  compact files now share the same 16:9 composition: app heading, all cipher
  controls and the tops of the Message/Result panels.
- Ascend-Avoid: the user subsequently rejected the tight portrait crop. The
  [landscape reframing](ascend-image-reframing.md) extends the illustrated arena
  and keeps both complete characters visible in all three compositions.
- My Private Teacher: crop the actual public demo around `cat` and the tile bank;
  the panoramic composition shows the word tiles alone. The empty outer canvas,
  site header and browser scrollbar are outside these crops.

`app/scripts/prepare-project-thumbnails.mjs` records every source rectangle and
output dimension. Run `npm run images:cards` from `app/` with Node 20.9+ to
reproduce the ten currently used WebP files and their `cardImage` metadata. Sharp is a pinned
development dependency and is not used by the running application. File names
include content hashes for immutable caching and correct cache invalidation.

For the top row, `picture` selects a 1024 × 576 compact file through 1099px,
then the 1280 × 720 fallback. Natural frames reserve height using the metadata
aspect ratio, so `cover` does not cut their content off.

For the lower row, `picture` selects the compact source below 480px and at 720–1099px, the
panoramic source at 600–719px, and the wide fallback elsewhere. The img retains
explicit dimensions and lazy loading. Cover handles only the small continuous
frame variation. The previous gallery-specific scaling, masks and blurred
background extension are removed. The approved CipherCraft mint wash remains.
Case-study sources and their framing are unchanged.

## Full CudaRL screenshot verification

- Production build passes. All 24 focused checks pass across Chrome, Edge,
  Firefox and WebKit: phone/tablet/desktop case studies, equal card sizes within
  each row, responsive artwork through 1920px and background-band alignment.
- Natural frame assertions compare rendered and source aspect ratios within
  0.001, alongside the existing source selection, clipping and overflow checks.
- All nine Chrome shared-image navigation cases pass with the taller frames,
  including keyboard focus, reduced motion, cold images and interrupted motion.
- Actual 1440 × 900 desktop, 768 × 1024 tablet and 390 × 844 phone renders were
  inspected. The complete header, pond, sidebar and graph are visible. Desktop
  artwork measured 652.98 × 367.30, matching 16:9.
- New CudaRL files are 51,972/38,204 bytes; CipherCraft files are 24,066/17,682
  bytes. Existing hashes remain available for cached clients.

Scoped internal review: hierarchy, consistency and responsiveness 9/10. Small
screenshot text is still thumbnail-sized; the full screenshot in the case
study remains the reading surface. Performance evidence is 8/10 until field
Core Web Vitals are measured; prioritize real-user LCP/CLS monitoring before
further image polish. These are review heuristics, not audit measurements.

## Earlier shallow-frame verification and critique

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
