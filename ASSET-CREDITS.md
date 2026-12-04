# Asset credits

All course and live-class imagery in `public/assets/courses/` was downloaded from
[Unsplash](https://unsplash.com) and is used under the
[Unsplash License](https://unsplash.com/license). The license permits free use for
commercial and non-commercial projects without required attribution. Credit is recorded
here anyway so the source of every asset is clear.

The images were cropped to 1200 × 800, converted to WebP, and duplicated at 600 × 400 for
responsive `srcset` use. They are stored locally; the site does not hotlink to Unsplash at
runtime.

## Course covers

| Local asset | Unsplash source |
| --- | --- |
| `course-security.webp` | [photo-1563986768609-322da13575f3](https://images.unsplash.com/photo-1563986768609-322da13575f3) |
| `course-data.webp` | [photo-1551288049-bebda4e38f71](https://images.unsplash.com/photo-1551288049-bebda4e38f71) |
| `course-product.webp` | [photo-1581291518857-4e27b48ff24e](https://images.unsplash.com/photo-1581291518857-4e27b48ff24e) |
| `course-growth.webp` | [photo-1553877522-43269d4ea984](https://images.unsplash.com/photo-1553877522-43269d4ea984) |
| `live-class.webp` | [photo-1522202176988-66273c2fd55f](https://images.unsplash.com/photo-1522202176988-66273c2fd55f) |

Each cover also has a `-sm.webp` variant at 600 × 400:

- `course-security-sm.webp`
- `course-data-sm.webp`
- `course-product-sm.webp`
- `course-growth-sm.webp`
- `live-class-sm.webp`

## Hero sequence

The 238-frame campus sequence was supplied as copyright-free, watermark-free
footage for this project. The frames were re-timed from the 190 unique source
frames, then encoded locally as 1600 × 900 WebP at quality 82 in
`public/assets/w2-jpg-frames/`. A 1200 × 675 WebP rendition at quality 70 is
kept in `public/assets/w2-jpg-frames-mobile/` for narrow screens. Both sets are
served from the repository; the site does not contact the source video host at
runtime, and the upstream video itself is not redistributed.

## Typography and marks

- **Chamber Sun Sans Regular 400** is the display face. Only the Regular cut is used.
- **Instrument Sans** (400/500/600/700) and **IBM Plex Mono** (400/500) are served through
  Fontsource under the SIL Open Font License.
- The Yuvexa logo mark is an original project asset at `public/assets/logo-mark.png`.

## Notes on reuse

The Unsplash License does not grant rights to the people depicted in the photographs, nor
to any trademarks visible in them. These images are used here as editorial course imagery
for a demo product. If the project is reused commercially, review the current Unsplash
License and confirm that the chosen imagery still fits the intended context.
