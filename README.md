# Yuvexa — student landing page and portal

A student-first site built with Vite, React and TypeScript. The landing page is a
scroll-linked campus sequence drawn to a `<canvas>`; below it are the pathway
story, approach, student access request and a portal preview. The student
workspace lives at `/students/` and is a separate static page, with sign-in and
account creation at `/students/auth/`.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (by default http://localhost:5173). Student access is
at `/students/auth/`; signing in opens the portal at `/students/`.

## Production build

```bash
npm run build
npm run preview
```

The static multi-page output is written to `dist/`, with the portal at
`dist/students/index.html` and student access at `dist/students/auth/index.html`.

## Landing sequence

The hero component lives in `src/components/FrameSequence.tsx` and has no
animation-library dependency. It pins a full-screen canvas inside a tall scroll
section, maps scroll progress to the frame index, and streams frames ahead of
the visitor instead of blocking on the whole sequence.

- Frames: `public/assets/w2-jpg-frames/ezgif-frame-001.webp` to `ezgif-frame-238.webp`
- Background: warm cream `#F6F1E7`
- Defaults: `frameCount={238}`, `framePath="/assets/w2-jpg-frames"`, `scrollHeight="400vh"`
- Desktop frames are WebP at 1600 × 900 (quality 82). Narrow screens get all 238
  frames at 1200 × 675 (quality 70) from `public/assets/w2-jpg-frames-mobile/`,
  so the frame count stays complete without the desktop byte cost.
- The original sequence contained 48 duplicate frames from a 24 → 30 fps
  conversion, which made a steady scroll stutter. The served frames are
  re-timed from the 190 unique, watermark-free frames so every one of the 238
  frames is distinct and the scroll runs smoothly.
- The frames contain a baked campus scene, so the sequence is drawn full-bleed
  and covers the whole viewport (cropping the longer axis as needed).
- The chapter overlays follow the student journey, from first curiosity to a
  first role, and link through to the student portal.
- The first frame for the active breakpoint is preloaded with
  `fetchpriority="high"`, and the rest of the opening buffer follows at low
  priority. The hero is revealed as soon as an opening frame is decoded, after
  a 220ms minimum for a quick, flash-free opening. Frames are decoded with
  `image.decode()` before they can be drawn, so scrolling never forces a
  synchronous decode on the main thread.
- A lightweight inline boot screen in `index.html` paints the branded
  "Preparing your pathway" state before React or the fonts load. It fades only
  when the hero reveals, so a slow first load shows a deliberate loading state
  instead of a blank cream page. Its short line is indeterminate because the
  boot can last several seconds on a throttled connection.
- The opening buffer and the frames around the scroll position load in a
  direction-aware moving queue: eight opening frames first, then up to 36
  frames ahead and 8 behind, with six parallel requests and a
  nearest-loaded-frame fallback while a new frame is in flight.
- Frames outside that window are only fetched as the visitor approaches them.
  A bounce fetches only the opening buffer; the wider look-ahead starts on the
  first scroll, so the full 21MB sequence is never downloaded up front.
- Two canvases alternate between the base frame and the next frame. The canvas
  that already holds the next frame becomes the new base, so each frame is
  painted once rather than twice. The backing store stays at least one canvas
  pixel per CSS pixel but never exceeds the source frame's pixel budget, which
  avoids painting millions of pixels that the source cannot fill (especially
  on 4K and portrait screens). The old full-viewport
  grain blend was removed because it forced a re-blend on every frame change;
  the photographic texture and the vignette grade keep the same mood.
- A 2.5s failsafe reveals the page if the opening frames error or the
  connection stalls. The canvas fills in when a frame finally arrives. The
  inline boot has its own long-stop fallback only for a bundle that never
  mounts.
- Reduced-motion visitors get one static frame, no scroll animation and no HUD.

The mobile rendition is generated from the desktop master, so both sets stay
frame-for-frame identical:

```bash
ffmpeg -start_number 1 -i public/assets/w2-jpg-frames/ezgif-frame-%03d.webp \
  -vf "scale=1200:675:flags=lanczos" \
  -c:v libwebp -quality 70 -compression_level 6 \
  public/assets/w2-jpg-frames-mobile/ezgif-frame-%03d.webp
```

### Adjusting speed

`scrollHeight` controls how much scrolling the sequence gets. Increase it to
slow the animation down, decrease it to speed it up:

```tsx
<FrameSequence scrollHeight="600vh" />
```

The scroll-to-frame mapping is commented in `getTargetPosition` inside the
component. Longer section = more scroll per frame = slower sequence.

## Student portal

`/students/` is a self-contained demo workspace. All public student portal links
on the landing page route through `/students/auth/`; the teaser's demo link opens
the workspace directly with a sample student.

- **Overview** — greeting, active-course progress, a “Course taken” card with the
  next lesson and live studio, weekly to-dos, placement-practice teaser, mentor
  note and live-class calendar.
- **My course** — a Coursera-style course page with chapters, lesson completion,
  outcomes, live classes, a recording library with a demo player, downloadable
  course notes and a personal notebook saved in the browser.
- **Courses** — a four-course catalogue filtered by domain, with enrolled progress
  and checkout for new courses.
- **Practice** — 16 placement questions across quantitative, logical, verbal and
  domain topics, with explanations, topic scores and saved answers.
- **To-do** — grouped task list with add, complete and delete actions.
- **Opportunities** — filterable roles and live briefs, save/bookmark state and a
  role detail drawer.
- **Mentor studio** — mentor profile, session booking state and a working studio
  thread with message sending.
- **Checkout** — a front-end payment demo with card/UPI validation, an order
  summary and a simulated success state that enrols the student in the course.

Course, lesson, task, practice and note data live in `src/lib/courses.ts`,
`src/lib/portalStore.ts` and `src/lib/practiceQuestions.ts`. New students are
seeded with the cohort course that matches their chosen domain at roughly 67%
progress so every view has something real to show. Progress and account data are
stored in `localStorage` under the `yuvexa-*` keys.

The portal shares the landing page's fonts and tokens through `src/styles.css`,
with layout styles in `src/portal.css` and the course, practice, to-do, checkout
and profile views in `src/portal-views.css`. It is wired into the Vite build
through `students/index.html` and `src/students-main.tsx`.

## Student access

`/students/auth/` is the account entry screen. It combines a sign-in form with a
two-step create-account flow: the first step collects first name, surname, phone,
gender and current stage; the second collects the interested domain, college,
email and password. A successful sign-in or sign-up stores the student profile in
`localStorage` and opens the portal. Signed-in visitors who return to this page
are redirected straight to `/students/`.

The screen is a front-end demo: any valid email and an 8+ character password is
accepted, no credentials are checked and nothing leaves the browser. Accounts are
kept in `yuvexa-student-accounts` so a created profile can be signed back into on
the same browser. It is built from `src/AuthPage.tsx`, `src/auth.css`,
`students/auth/index.html` and `src/auth-main.tsx`.

## Assets

Course and live-class photographs are stored locally in `public/assets/courses/`
as optimised WebP files with 600 px variants for `srcset`. They were sourced from
Unsplash under the Unsplash License. The exact source URLs and licence notes are
recorded in [`ASSET-CREDITS.md`](./ASSET-CREDITS.md).

## Fonts and animation

- Display: **Chamber Sun Sans** (single regular 400 cut), served from
  `public/assets/fonts/`. Display sizes are scaled down for a lighter editorial
  rhythm, and `font-synthesis: none` prevents faux-bold rendering.
- Body: Instrument Sans (Fontsource).
- Labels: IBM Plex Mono (Fontsource).
- GSAP drives below-the-fold scroll reveals, the highlighted statement and eased
  anchor navigation. Framer Motion handles the navigation underline, mobile menu,
  portal view transitions, drawer, form/success transition and toast. Both are
  re-exported from `src/lib/motion.ts`.

## Student access form

The landing page form validates in the browser and shows a success state. To send
submissions to a real backend, set `VITE_CONTACT_ENDPOINT` to a JSON POST endpoint
that accepts `name`, `email`, `college`, `year`, `pathway`, `notes` and `source`.
Without it, the form runs as a front-end demo.

The portal is also a front-end demo: interactions update local state, and no
account or application data leaves the browser.
