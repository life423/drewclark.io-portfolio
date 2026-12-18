# Real My Private Teacher project image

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
to the Ascend-Avoid artwork. The lesson screenshot uses `object-fit: contain`
over the existing charcoal token so controls stay visible without distortion.

## Verification and review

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
