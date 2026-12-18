# Real My Private Teacher project image

The user's later all-four-thumbnail request supersedes the gallery treatment
below. [Prepared project thumbnails](project-card-images.md) records measured
frames, source crops, responsive files and final verification. The original
screenshot and natural case-study image remain unchanged.

The user requested genuine product imagery in place of the illustrated laptop
and tutor. The gallery and case study now share a browser screenshot captured
directly from https://myprivateteacher.com/letter-tiles. The public interactive
tool shows `cat` assembled, the amber vowel, the remaining tile bank, word chain,
audio controls and successful completion feedback. Its own brand header remains
visible. This is a public tool demo, not a signed-in lesson or student session.

Asset: `app/public/projects/my-private-teacher-letter-tiles.jpg`, 1265 × 712,
48,689 bytes. No generated imagery, reconstructed interface or student data is
included. The browser JPEG is used directly. Explicit intrinsic dimensions
reserve the correct landscape ratio; alt text identifies the actual demo.

The portrait-specific zoom, feathered mask and blurred backdrop are now scoped
to the Ascend-Avoid artwork. After the user rejected black side bars, the gallery
uses a centered `object-fit: cover` crop. A 3% uniform edge trim removes the
captured browser scrollbar. The real tiles fill the responsive card without
stretching. The case study continues to show the complete source screenshot at
its natural ratio.

## Verification and review

- The no-side-bar refinement passes the production build, diff check and 16
  focused Chrome/Edge/Firefox/WebKit cases. Gallery fitting covers 12 widths up
  to 1920px; all four case-study images/navigation are checked at 390/768/1440px.
  Actual gallery renders at 390 × 844, 768 × 1024 and 1440 × 900 were inspected:
  the screenshot fills the frame, its scrollbar is trimmed, and the central
  word and tile bank stay visible without distortion or horizontal overflow.
- Production build and `git diff --check` pass.
- 20 focused browser cases pass across Chrome, Edge, Firefox and WebKit:
  responsive artwork/navigation at 390 × 844, 768 × 1024 and 1280 × 800;
  gallery frames across ten breakpoint widths; About reading layout and 200%
  text. Existing checks assert image loading, intrinsic ratio, clipping,
  navigation targets, focus and absence of horizontal overflow/page errors.
- Live local case-study renders inspected at 390 × 844, 768 × 1024 and
  1280 × 900. Phone gallery return and its complete screenshot were inspected.
  The displayed image loaded at the recorded natural dimensions.
- About's final mint emphasis was inspected at phone, tablet and desktop sizes.

Conservative internal review: usability 9, hierarchy 9, consistency 9,
responsiveness 9, feedback 9, accessibility 9 for this scoped static change;
these are review judgments, not measured audit results. Small screenshot labels
remain naturally small on phones; the word-building interaction is legible and
the adjacent Visit site action opens the usable product. Full signed-in lesson
coverage is 8: when a staged tutor lesson is available, capture it as additional
evidence of synchronization/video rather than implying this demo proves those
features. Performance evidence is 8: asset size is modest and dimensions are
reserved, but production Core Web Vitals and physical-device assistive input
still need measurement. These are follow-up checks, not reasons to add effects
or repeatedly redesign the approved layout.
