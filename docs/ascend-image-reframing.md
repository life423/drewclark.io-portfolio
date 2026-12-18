# Ascend-Avoid character framing

The user found the prepared portrait crop too zoomed in and requested that both
characters fit properly. A wider arena composition replaces the portrait crop
for this gallery card. Card dimensions, the other three projects and the full
case-study image are preserved.

## Asset and provenance

- Built-in `image_gen` edit mode, using
  `app/public/projects/ascend-avoid-best-emerald-master.png` as the edit target.
- The output is an AI-assisted illustrative reframing, not a gameplay screenshot
  or a claim that the original portrait's pixels were preserved exactly.
- Generated PNG: 2172 × 724, saved by the tool under
  `C:/Users/aiand/.codex/generated_images/01a200a3-433c-7233-8e73-18c6b247b310/exec-3d09f470-a464-400e-93be-488a8b8d09c2.png`.
  The original generated output remains there.
- Project master: `app/public/projects/ascend-avoid-landscape-master.webp`,
  2172 × 724, 492,002 bytes. WebP quality 95 keeps the project-bound source
  compact. The prepared card outputs use quality 84 (about 98–119KB each).
- The generator records the three source rectangles. Wide uses the full arena;
  compact trims scenery at the sides; panoramic trims space above/below while
  retaining both bodies and every eye. Content-hashed URLs invalidate old crops.

## Final built-in edit prompt

```text
Edit the supplied Ascend-Avoid illustration ONLY to make its framing work as a wide landscape website project-card image. Preserve the two original round emerald-green and pale-teal characters, their expressive unobscured eyes and open mouths, their exact collision action and existing polished 3D illustration style. Pull the camera back and EXTEND the same dark sci-fi arena and emerald light trails horizontally; do not redesign the characters. Both complete round bodies and every eye must be clearly visible, with comfortable space above, below and around them. Compose a very wide approximately 4:1 panoramic landscape image, with the two colliding characters together inside the CENTRAL 50 percent of the image width and CENTRAL 65 percent of image height so both remain entirely visible when the image is cropped to 3:1 or 2.25:1. Maintain the existing charcoal, emerald and teal palette, scattered green crystal fragments and luminous arena floor. The extended sides should be coherent detailed arena scenery, not blank padding, solid bars, blurred copies or mirrored edge fill. No text, no logo, no extra characters. This is a reframing/outpainting edit of the supplied illustration, not a new scene.
```

## Verification and review

The production build, diff check and all 16 focused browser cases pass. The suite
checks gallery fitting/source selection through 12 widths and all case studies
at phone/tablet/desktop sizes in Chrome, Edge, Firefox and WebKit. Actual gallery
renders were inspected at 1440 × 900, 768 × 1024, 390 × 844 and 639 × 900:
both bodies, faces and eyes remain visible. The actual user preview loaded the
new wide asset. The other three projects' prepared files retain their prior
content hashes.

Scoped internal review: framing and responsive composition 9/10, preserving the
established emerald/teal art style and full-bleed card treatment. These are review
judgments, not measured usability scores. Performance evidence remains 8/10;
the slightly larger illustrative files are lazy-loaded, but production field
Core Web Vitals still require measurement.
