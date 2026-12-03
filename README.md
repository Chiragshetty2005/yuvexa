# Yuvexa — employer landing page

A single-page employer site built with Vite, React and TypeScript. The landing
is a scroll-linked campus sequence drawn to a `<canvas>`; below it are the
pipeline story, approach, role example, FAQ and contact form.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (by default http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

The static output is written to `dist/`.

## Landing sequence

The component lives in `src/components/FrameSequence.tsx` and has no animation
library dependency. It preloads the frames, pins a full-screen canvas inside a
tall scroll section, and maps scroll progress to the frame index.

- Frames: `public/assets/w2-jpg-frames/ezgif-frame-001.webp` to `ezgif-frame-238.webp`
- Background: warm cream `#F6F1E7`
- Defaults: `frameCount={238}`, `framePath="/assets/w2-jpg-frames"`, `scrollHeight="400vh"`
- The served frames are WebP (quality 88) to keep the 238-frame preload manageable.
  The untouched JPG originals remain in `assets/w2-jpg-frames/`.
- The frames contain a baked campus scene, so the sequence is drawn full-bleed
  and covers the whole viewport (cropping the longer axis as needed).
- The two Gemini watermark sparkles in the lower-right of the supplied frames
  have been removed from the served WebP files. The untouched JPG originals
  remain in `assets/w2-jpg-frames/`.

### Adjusting speed

`scrollHeight` controls how much scrolling the sequence gets. Increase it to
slow the animation down, decrease it to speed it up:

```tsx
<FrameSequence scrollHeight="600vh" />
```

The scroll-to-frame mapping is commented in `getFrameIndex` inside the
component. Longer section = more scroll per frame = slower sequence. On
viewports under 768px only every second frame is loaded; the final frame is
always included.

Reduced-motion visitors get one static frame, no scroll animation and no HUD.

## Animation libraries

GSAP drives below-the-fold scroll reveals, the highlighted statement and eased
anchor navigation. Framer Motion handles the navigation underline, mobile menu,
form/success transition, toast and micro-interactions. Both are re-exported
from `src/lib/motion.ts`.

## Contact form

The form validates in the browser and shows a success state. To send submissions
to a real backend, set `VITE_CONTACT_ENDPOINT` to a JSON POST endpoint that accepts
`email`, `company`, `role`, `notes` and `source`. Without it, the form runs as a
front-end demo.
