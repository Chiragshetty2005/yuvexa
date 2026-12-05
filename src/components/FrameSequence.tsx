import { useEffect, useRef, useState } from 'react'

type FrameSequenceProps = {
  /** Total number of frames in the sequence. */
  frameCount?: number
  /** Folder that contains the frames, without a trailing slash. */
  framePath?: string
  /** Use every Nth source frame. 2 halves decode work without changing motion. */
  frameStep?: number
  /** Smaller frame folder for narrow screens. Defaults to `${framePath}-mobile`. */
  mobileFramePath?: string
  /** Filename before the frame number, e.g. "ezgif-frame-". */
  framePrefix?: string
  /** Number of digits in the frame number, e.g. 3 -> 001. */
  framePadding?: number
  /** File extension, without the dot. */
  frameExtension?: string
  /** How much scroll distance the pinned animation gets. */
  scrollHeight?: string
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

type Stage = {
  from: number
  to: number
  chapter: string
  title: string
  sub: string
  tone: 'dark' | 'light'
  cta?: boolean
}

const STAGES: Stage[] = [
  {
    from: 0,
    to: 35,
    chapter: 'The beginning',
    title: 'Your next chapter starts here.',
    sub: 'YUVEXA / Student pathways',
    tone: 'dark',
  },
  {
    from: 40,
    to: 90,
    chapter: 'The campus',
    title: 'Don’t wait for the degree to end.',
    sub: 'Start building proof while you are still studying.',
    tone: 'dark',
  },
  {
    from: 95,
    to: 145,
    chapter: 'The studio',
    title: 'Learn by doing the actual work.',
    sub: 'Live-style briefs, industry mentors and feedback that sticks.',
    tone: 'dark',
  },
  {
    from: 150,
    to: 195,
    chapter: 'The evidence',
    title: 'Graduate with more than a transcript.',
    sub: 'Assessed projects that show what you can do.',
    tone: 'dark',
  },
  {
    from: 200,
    to: 238,
    chapter: 'The next step',
    title: 'Walk into the room ready.',
    sub: 'Explore your pathway, then meet the workspace.',
    tone: 'light',
    cta: true,
  },
]

/** Frames used by a stage's fade in/out. */
const OVERLAY_FADE_FRAMES = 8

/** Distance the copy travels while fading in or out. */
const OVERLAY_SHIFT_PX = 16

/** Opening frames queued first so the first scroll is always covered. */
const INITIAL_FRAME_WINDOW = 12

/** Keep the opening loader from flashing on fast connections. */
const MIN_LOADER_MS = 220

/** Reveal the page even if the first frame never arrives. */
const LOADER_FAILSAFE_MS = 2500

/** Enough parallel requests to stay ahead without saturating the connection. */
const MAX_CONCURRENT_FRAME_LOADS = 6

/** Prefetch this far ahead of the current scroll position. */
const LOAD_AHEAD = 36

/** After the hero appears, keep decoding ahead while the visitor reads. */
const WARM_LOAD_AHEAD = 72

/** Before the first scroll, keep the bounce light. */
const IDLE_LOAD_AHEAD = 6

/** Keep a few frames behind for scroll reversals. */
const LOAD_BEHIND = 8

export default function FrameSequence({
  frameCount = 238,
  framePath = '/assets/w2-jpg-frames',
  frameStep = 1,
  mobileFramePath,
  framePrefix = 'ezgif-frame-',
  framePadding = 3,
  frameExtension = 'webp',
  scrollHeight = '400vh',
}: FrameSequenceProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const blendCanvasRef = useRef<HTMLCanvasElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const frameLabelRef = useRef<HTMLSpanElement>(null)
  const cueRef = useRef<HTMLDivElement>(null)
  const edgeProgressRef = useRef<HTMLSpanElement>(null)
  const beatRefs = useRef<Array<HTMLDivElement | null>>([])
  const chapterRefs = useRef<Array<HTMLButtonElement | null>>([])

  // Images, their source frame numbers, the last paint and the pending rAF all
  // live in refs so scrolling never causes a React render.
  const framesRef = useRef<HTMLImageElement[]>([])
  const frameNumbersRef = useRef<number[]>([])
  const frameStateRef = useRef<Uint8Array | null>(null)
  const rafRef = useRef<number | null>(null)
  const lastProgressRef = useRef(-1)
  const paintCurrentRef = useRef<(() => void) | null>(null)
  const prefetchRef = useRef<(() => void) | null>(null)
  const currentPositionRef = useRef(0)
  const desiredFrameRef = useRef(0)
  const engagedRef = useRef(false)
  const directionRef = useRef<1 | -1>(1)

  // React state is only used for the loading percentage and to gate the
  // typography overlay until the custom font is available. Scroll animation
  // and every overlay fade stay in refs.
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [fontsReady, setFontsReady] = useState(false)

  const goToChapter = (frame: number) => {
    const container = containerRef.current
    const stage = stageRef.current
    if (!container || !stage) return

    const scrollable = container.offsetHeight - stage.offsetHeight
    if (scrollable <= 0) return

    const ratio = clamp(frame / Math.max(1, frameCount - 1), 0, 1)
    const top =
      window.scrollY + container.getBoundingClientRect().top + ratio * scrollable
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  useEffect(() => {
    let cancelled = false

    const waitForFont = async () => {
      try {
        await document.fonts.load('400 16px "Chamber Sun Sans"')
        await document.fonts.ready
      } finally {
        if (!cancelled) setFontsReady(true)
      }
    }

    waitForFont()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const compact = window.matchMedia('(max-width: 767px)').matches
    // Portrait phones decode a smaller rendition, but also have less memory,
    // so warm fewer frames than on desktop.
    const warmAhead = compact ? 40 : WARM_LOAD_AHEAD

    // Every source frame is kept by default. Constrained devices can pass a
    // step of 2, which halves decode work and decoded memory while still
    // giving ~120 frames across the sequence. Narrow screens also use a
    // 1200 x 675 rendition so the full sequence stays sharp without paying
    // desktop-sized bytes per frame.
    const step = Math.max(1, Math.floor(frameStep))
    const frameNumbers = reduceMotion
      ? [1]
      : Array.from(
          { length: Math.ceil(frameCount / step) },
          (_, index) => index * step + 1,
        )
    if (frameNumbers[frameNumbers.length - 1] !== frameCount) {
      frameNumbers.push(frameCount)
    }

    const desktopPath = framePath.replace(/\/+$/, '')
    const compactPath = (mobileFramePath ?? `${desktopPath}-mobile`).replace(/\/+$/, '')
    const basePath = compact ? compactPath : desktopPath
    const extension = frameExtension.replace(/^\./, '')

    const images = frameNumbers.map(() => new Image())
    const status = new Uint8Array(frameNumbers.length)
    framesRef.current = images
    frameNumbersRef.current = frameNumbers
    frameStateRef.current = status
    currentPositionRef.current = 0
    desiredFrameRef.current = 0
    directionRef.current = 1
    lastProgressRef.current = -1
    setProgress(0)
    setReady(false)

    const total = frameNumbers.length
    const initialTarget = Math.min(INITIAL_FRAME_WINDOW, total)
    const minLoader = reduceMotion ? 0 : MIN_LOADER_MS
    const startedAt = performance.now()

    let cancelled = false
    let revealed = false
    let warming = false
    let inFlight = 0
    let revealTimer: number | null = null
    let progressTimer: number | null = null
    let warmTimer: number | null = null

    // A frame is ready only after the browser has decoded it. The renderer
    // checks the same flag so a scroll never forces a synchronous image decode
    // on the main thread.
    const isFrameReady = (index: number) => {
      const image = images[index]
      return Boolean(
        status[index] === 2 && image && image.complete && image.naturalWidth > 0,
      )
    }

    // Normally frame 1 is ready first. If it fails, the renderer can hold a
    // nearby frame, so any frame from the opening buffer is enough to reveal.
    const hasOpeningFrame = () => {
      for (let index = 0; index < initialTarget; index += 1) {
        if (isFrameReady(index)) return true
      }
      return false
    }

    const reveal = () => {
      if (cancelled || revealed) return
      revealed = true
      if (progressTimer !== null) {
        window.clearTimeout(progressTimer)
        progressTimer = null
      }
      setProgress(100)
      setReady(true)
      // The inline boot screen in index.html fades on this class, so the first
      // hero frame and the end of the boot screen land together.
      document.documentElement.classList.add('hero-ready')

      // Once the hero is on screen, use the idle time before the first scroll
      // to decode ahead. Without this the page parks at the opening buffer and
      // the first wheel notch immediately outruns the decoder on a cold start.
      if (!reduceMotion) {
        warmTimer = window.setTimeout(() => {
          warmTimer = null
          if (cancelled) return
          warming = true
          prefetchRef.current?.()
        }, 120)
      }
    }

    // The opening percentage is an intro, not a download meter: streaming
    // means the rest of the sequence is deliberately still in flight. Ease it
    // towards 99% over the minimum loader time, then let the reveal flip it to
    // 100% instead of parking a full bar on screen.
    const updateProgress = () => {
      progressTimer = null
      if (cancelled || revealed || minLoader <= 0) return

      const ratio = Math.min(1, (performance.now() - startedAt) / minLoader)
      const eased = 1 - Math.pow(1 - ratio, 3)
      const next = Math.min(99, Math.round(eased * 99))
      if (next !== lastProgressRef.current) {
        lastProgressRef.current = next
        setProgress(next)
      }

      if (ratio < 1) progressTimer = window.setTimeout(updateProgress, 40)
    }
    updateProgress()

    const maybeReveal = () => {
      if (cancelled || revealed) return
      // A poster is always better than a blank cream stage. Wait for the
      // first frame so the hero appears complete, then let the rest stream in
      // behind the visitor.
      if (!hasOpeningFrame()) return

      const elapsed = performance.now() - startedAt
      if (elapsed >= minLoader) {
        reveal()
        return
      }
      if (revealTimer !== null) window.clearTimeout(revealTimer)
      revealTimer = window.setTimeout(reveal, minLoader - elapsed)
    }

    const pickNextFrame = () => {
      // Fill the opening window first so the first scroll is always covered.
      for (let index = 0; index < initialTarget; index += 1) {
        if (status[index] === 0) return index
      }

      // Then stay ahead of the visitor. The queue follows scroll direction, so
      // a forward scroll spends most of its limited connections in front of
      // the playhead instead of loading frames that are already behind it.
      // Before the first scroll, warm the first stretch of the sequence so a
      // cold start does not begin at the opening buffer's edge.
      const target = clamp(Math.round(desiredFrameRef.current), 0, total - 1)
      const aheadLimit = engagedRef.current
        ? LOAD_AHEAD
        : warming
          ? warmAhead
          : IDLE_LOAD_AHEAD
      const behindLimit = engagedRef.current ? LOAD_BEHIND : 0
      const direction = directionRef.current

      for (let distance = 0; distance <= aheadLimit; distance += 1) {
        const primary = direction > 0 ? target + distance : target - distance
        if (primary >= 0 && primary < total && status[primary] === 0) return primary

        // Keep a small reserve behind for a quick direction change, but do not
        // let it take a third of every batch. At rest, both sides are equal.
        if (behindLimit > 0 && distance <= behindLimit && distance % 3 === 0) {
          const secondary = direction > 0 ? target - distance : target + distance
          if (secondary >= 0 && secondary < total && status[secondary] === 0) {
            return secondary
          }
        }
      }

      return -1
    }

    const pump = () => {
      if (cancelled) return
      while (inFlight < MAX_CONCURRENT_FRAME_LOADS) {
        const index = pickNextFrame()
        if (index < 0) break
        loadFrame(index)
      }
    }

    const finish = (index: number) => {
      if (cancelled || status[index] !== 1) return
      status[index] = 2
      inFlight -= 1

      if (!revealed) maybeReveal()

      // If the newly arrived frame is the one the visitor is looking at (or
      // close to it), repaint without waiting for another scroll event.
      if (Math.abs(index - Math.round(currentPositionRef.current)) <= 4) {
        paintCurrentRef.current?.()
      }

      pump()
    }

    const loadFrame = (index: number) => {
      if (cancelled || status[index] !== 0) return
      status[index] = 1
      inFlight += 1

      const image = images[index]
      const frame = frameNumbers[index]
      const padded = String(frame).padStart(framePadding, '0')

      image.decoding = 'async'
      image.onload = () => {
        image.onload = null
        // Decode before the renderer can use the frame. `drawImage` on an
        // undecoded WebP can block the main thread long enough to drop a frame.
        if (typeof image.decode === 'function') {
          image.decode().then(
            () => finish(index),
            () => finish(index),
          )
        } else {
          finish(index)
        }
      }
      image.onerror = () => {
        image.onerror = null
        finish(index)
      }
      image.src = `${basePath}/${framePrefix}${padded}.${extension}`
    }

    prefetchRef.current = pump
    pump()

    // If the first frame errors or the connection stalls, do not trap the
    // visitor behind a loading screen. The canvas fills in when the frame
    // finally arrives.
    const failSafeTimer = window.setTimeout(reveal, LOADER_FAILSAFE_MS)

    return () => {
      cancelled = true
      prefetchRef.current = null
      if (revealTimer !== null) window.clearTimeout(revealTimer)
      if (progressTimer !== null) window.clearTimeout(progressTimer)
      if (warmTimer !== null) window.clearTimeout(warmTimer)
      window.clearTimeout(failSafeTimer)
      images.forEach((image, index) => {
        image.onload = null
        image.onerror = null
        if (status[index] === 1) image.src = ''
      })
      if (frameStateRef.current === status) frameStateRef.current = null
    }
  }, [frameCount, framePath, mobileFramePath, framePrefix, framePadding, frameExtension, frameStep])

  useEffect(() => {
    if (!ready) return

    const container = containerRef.current
    const stage = stageRef.current
    const canvas = canvasRef.current
    const blendCanvas = blendCanvasRef.current
    if (!container || !stage || !canvas || !blendCanvas) return

    // Both canvases are opaque; the top one is faded with CSS opacity.
    const context = canvas.getContext('2d', { alpha: false })
    const blendContext = blendCanvas.getContext('2d', { alpha: false })
    if (!context || !blendContext) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const frames = framesRef.current
    const numbers = frameNumbersRef.current
    if (frames.length === 0) return

    // A reduced-motion visitor gets one frame and no scroll-driven animation.
    container.style.height = reduceMotion ? '100svh' : scrollHeight
    stage.dataset.reduced = String(reduceMotion)

    let cssWidth = 1
    let cssHeight = 1
    let dpr = 1
    let containerTop = 0
    let scrollable = 0
    let targetPosition = 0
    let displayPosition = 0
    let lastPainted = -1
    let lastTick = 0
    let lastPrefetchTarget = Number.NEGATIVE_INFINITY
    let inView = true
    let activeChapter = -2
    let cueAlpha = -1
    let hudFrame = -1

    // The two canvases alternate roles. One holds the frame under the playhead
    // (base, bottom) and the other holds the next frame (top, faded in by the
    // compositor). Reusing the already-drawn next frame as the new base means
    // each new frame is painted only once instead of twice.
    const canvases = [canvas, blendCanvas] as const
    const contexts = [context, blendContext] as const
    const layerFrames = [-1, -1]
    const layerOpacity = [-1, -1]
    const layerDepth = [-1, -1]
    let topLayer = 1

    // Stage boundaries are expressed in the current frame set. Reduced-motion
    // visitors get a single frame, while regular visitors keep all 238.
    const frameScale = (frames.length - 1) / Math.max(1, frameCount - 1)
    const lastStage = STAGES.length - 1
    const beatVisuals = STAGES.map(() => ({
      alpha: -1,
      // Infinity guarantees the centring transform is written on first paint.
      shift: Number.POSITIVE_INFINITY,
      visible: false,
      color: '',
    }))

    /**
     * Scroll-to-frame mapping.
     *
     * 0 = the moment the sequence hits the top of the viewport.
     * 1 = the moment the bottom of this container reaches the bottom of the
     *     viewport. The returned value is fractional so the renderer can
     *     cross-fade between the two nearest frames.
     */
    const getTargetPosition = () => {
      if (scrollable <= 0) return 0
      // containerTop is cached on resize so the scroll loop never forces a
      // layout read between paint writes.
      return clamp((window.scrollY - containerTop) / scrollable, 0, 1) * (frames.length - 1)
    }

    const drawFrameOn = (
      target: CanvasRenderingContext2D,
      index: number,
    ) => {
      const image = frames[index]
      if (!image || !image.complete || !image.naturalWidth) return false

      // Cover: scale the frame so it fills the entire viewport edge to edge.
      // Any excess is cropped evenly from the longer axis, which keeps the
      // walker centred on both desktop and portrait screens.
      const scale = Math.max(cssWidth / image.naturalWidth, cssHeight / image.naturalHeight)
      const width = image.naturalWidth * scale
      const height = image.naturalHeight * scale

      target.drawImage(
        image,
        (cssWidth - width) / 2,
        (cssHeight - height) / 2,
        width,
        height,
      )
      return true
    }

    const updateOverlay = (position: number) => {
      let activeIndex = -1

      STAGES.forEach((beat, beatIndex) => {
        const element = beatRefs.current[beatIndex]
        if (!element) return

        const from = beat.from * frameScale
        const to = beat.to * frameScale
        const isFirst = beatIndex === 0
        const isLast = beatIndex === lastStage

        let alpha = 0
        let shift = 0

        if (position >= from && position <= to) {
          if (!isFirst && position < from + OVERLAY_FADE_FRAMES) {
            const t = clamp((position - from) / OVERLAY_FADE_FRAMES, 0, 1)
            alpha = t
            shift = (1 - t) * OVERLAY_SHIFT_PX
          } else if (!isLast && position > to - OVERLAY_FADE_FRAMES) {
            const t = clamp((to - position) / OVERLAY_FADE_FRAMES, 0, 1)
            alpha = t
            shift = -(1 - t) * OVERLAY_SHIFT_PX
          } else {
            alpha = 1
          }
        }

        // Reduced motion skips the sequence and only presents the final CTA.
        if (reduceMotion) {
          alpha = isLast ? 1 : 0
          shift = 0
        }

        const visible = alpha > 0.01
        if (visible) activeIndex = beatIndex

        // Style writes are cached so a long scroll only touches the beats
        // that are actually changing.
        const color = beat.tone === 'light' ? '#F5EFE6' : '#3B2A20'
        const visual = beatVisuals[beatIndex]

        if (Math.abs(visual.alpha - alpha) > 0.002 || visual.visible !== visible) {
          element.style.opacity = alpha.toFixed(4)
          element.style.visibility = visible ? 'visible' : 'hidden'
          visual.alpha = alpha
          visual.visible = visible
        }
        if (Math.abs(visual.shift - shift) > 0.05) {
          element.style.transform = `translate(-50%, calc(-50% + ${shift.toFixed(2)}px))`
          visual.shift = shift
        }
        if (visual.color !== color) {
          element.style.color = color
          visual.color = color
        }
      })

      if (activeIndex !== activeChapter) {
        chapterRefs.current.forEach((tick, tickIndex) => {
          if (!tick) return
          const isActive = tickIndex === activeIndex
          tick.classList.toggle('is-active', isActive)
          if (isActive) tick.setAttribute('aria-current', 'step')
          else tick.removeAttribute('aria-current')
        })
        activeChapter = activeIndex
      }

      // The bottom hint stays for the first stage, then clears out.
      if (cueRef.current) {
        const nextCueAlpha = reduceMotion
          ? 0
          : clamp(
              (STAGES[0].to * frameScale + OVERLAY_FADE_FRAMES - position) /
                OVERLAY_FADE_FRAMES,
              0,
              1,
            )
        if (Math.abs(nextCueAlpha - cueAlpha) > 0.002) {
          cueRef.current.style.opacity = nextCueAlpha.toFixed(4)
          cueRef.current.style.visibility = nextCueAlpha > 0.01 ? 'visible' : 'hidden'
          cueAlpha = nextCueAlpha
        }
      }
    }

    const updateHud = (position: number) => {
      const displayIndex = clamp(Math.round(position), 0, frames.length - 1)
      if (displayIndex !== hudFrame) {
        hudFrame = displayIndex
        const frameNumber = numbers[displayIndex] ?? displayIndex + 1
        if (frameLabelRef.current) {
          frameLabelRef.current.textContent = `${String(frameNumber).padStart(3, '0')} / ${String(frameCount).padStart(3, '0')}`
        }
      }

      const progress = position / Math.max(1, frames.length - 1)
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`
      if (edgeProgressRef.current) {
        edgeProgressRef.current.style.transform = `scaleX(${progress})`
      }
    }

    const isFrameReady = (index: number) => {
      const image = frames[index]
      return Boolean(
        frameStateRef.current?.[index] === 2 &&
          image &&
          image.complete &&
          image.naturalWidth > 0,
      )
    }

    // If the exact frame has not arrived yet, hold the nearest loaded frame
    // behind it rather than clearing the canvas. This is what makes streaming
    // invisible on a slow connection.
    const findBaseFrame = (index: number) => {
      if (isFrameReady(index)) return index
      for (let distance = 1; distance <= 32; distance += 1) {
        if (isFrameReady(index - distance)) return index - distance
        if (isFrameReady(index + distance)) return index + distance
      }
      return -1
    }

    const setLayerStyle = (layer: number, opacity: number, depth: number) => {
      if (layerOpacity[layer] !== opacity) {
        canvases[layer].style.opacity = opacity.toFixed(3)
        layerOpacity[layer] = opacity
      }
      if (layerDepth[layer] !== depth) {
        canvases[layer].style.zIndex = String(depth)
        layerDepth[layer] = depth
      }
    }

    const drawOnLayer = (layer: number, index: number) => {
      if (index < 0) return false
      if (layerFrames[layer] === index) return true
      if (!drawFrameOn(contexts[layer], index)) return false
      layerFrames[layer] = index
      return true
    }

    const paint = (position: number) => {
      const clamped = clamp(position, 0, frames.length - 1)
      const desiredBase = Math.floor(clamped)
      const desiredNext = Math.min(desiredBase + 1, frames.length - 1)
      const blend = clamped - desiredBase
      const baseExact = isFrameReady(desiredBase)
      const baseIndex = baseExact ? desiredBase : findBaseFrame(desiredBase)
      const nextReady =
        baseExact && desiredNext !== desiredBase && isFrameReady(desiredNext)

      if (baseIndex >= 0) {
        // Choose which canvas should be the top layer. The best arrangement is
        // the one that already has the base on the bottom and the next frame on
        // top, so exactly one new image is painted when the playhead advances.
        const cost = (candidateTop: number) => {
          const candidateBottom = candidateTop === 0 ? 1 : 0
          const bottomMiss = layerFrames[candidateBottom] === baseIndex ? 0 : 1
          const topMiss =
            nextReady && layerFrames[candidateTop] !== desiredNext ? 1 : 0
          return bottomMiss + topMiss
        }

        const alternateTop = topLayer === 0 ? 1 : 0
        const top = cost(alternateTop) < cost(topLayer) ? alternateTop : topLayer
        const bottom = top === 0 ? 1 : 0

        const baseDrawn = drawOnLayer(bottom, baseIndex)
        const nextDrawn =
          nextReady && drawOnLayer(top, desiredNext)

        if (baseDrawn) {
          // Only cross-fade when both the current and next frame are exact and
          // decoded. Mixing a fallback with a future frame would look like a
          // jump, so the top layer stays hidden in that case.
          const opacity =
            nextDrawn && blend > 0.002 ? Math.round(blend * 1000) / 1000 : 0
          setLayerStyle(bottom, 1, 0)
          setLayerStyle(top, opacity, 1)
          topLayer = top
        }
      }

      lastPainted = clamped
      currentPositionRef.current = clamped
      updateHud(clamped)
      updateOverlay(clamped)
    }

    // The loader effect can ask for a repaint when a missing frame arrives
    // while the visitor is already parked on that part of the sequence.
    paintCurrentRef.current = () => paint(displayPosition)

    const resize = () => {
      const rect = stage.getBoundingClientRect()
      cssWidth = Math.max(1, rect.width)
      cssHeight = Math.max(1, rect.height)

      // The served frames are 1600×900. Keep the backing store at least one
      // canvas pixel per CSS pixel so type and edges stay crisp, but never
      // allocate more pixels than the source frame contains. A 4K viewport
      // therefore paints a 1600×900 layer instead of an 8MP one, while a
      // 1440px viewport still gets a full-resolution 1440×1000 canvas.
      const source = frames.find(
        (image) => image.complete && image.naturalWidth > 0,
      )
      const sourceWidth = source?.naturalWidth ?? 1600
      const sourceHeight = source?.naturalHeight ?? 900
      const sourceDpr = Math.min(
        sourceWidth / cssWidth,
        sourceHeight / cssHeight,
      )
      const sourcePixels = sourceWidth * sourceHeight
      dpr = Math.max(
        0.1,
        Math.min(
          window.devicePixelRatio || 1,
          2,
          Math.max(1, sourceDpr),
          Math.sqrt(sourcePixels / (cssWidth * cssHeight)),
        ),
      )

      for (const [element, target] of [
        [canvas, context],
        [blendCanvas, blendContext],
      ] as const) {
        element.width = Math.round(cssWidth * dpr)
        element.height = Math.round(cssHeight * dpr)
        target.setTransform(dpr, 0, 0, dpr, 0, 0)
        target.fillStyle = '#f6f1e7'
        target.fillRect(0, 0, cssWidth, cssHeight)
      }

      // Resizing clears both bitmaps, so force a fresh pair even if the frame
      // index is unchanged. Light from the bottom layer until paint() has a
      // decoded frame to show.
      layerFrames[0] = -1
      layerFrames[1] = -1
      layerOpacity[0] = -1
      layerOpacity[1] = -1
      layerDepth[0] = -1
      layerDepth[1] = -1
      topLayer = 1
      canvases[0].style.zIndex = '0'
      canvases[0].style.opacity = '1'
      canvases[1].style.zIndex = '1'
      canvases[1].style.opacity = '0'

      scrollable = Math.max(0, container.offsetHeight - stage.offsetHeight)
      containerTop = container.getBoundingClientRect().top + window.scrollY
      targetPosition = getTargetPosition()
      displayPosition = targetPosition
      desiredFrameRef.current = targetPosition
      lastPrefetchTarget = targetPosition
      lastPainted = -1
      prefetchRef.current?.()
      paint(displayPosition)
    }

    /**
     * The scroll target is eased with a short, frame-rate independent follow.
     * A wheel notch or trackpad flick therefore travels through the frames
     * instead of snapping across them, while still settling in ~200ms.
     */
    const tick = (now: number) => {
      rafRef.current = null
      const delta = lastTick ? Math.min(64, now - lastTick) : 16.7
      lastTick = now

      const previousTarget = targetPosition
      targetPosition = getTargetPosition()
      if (targetPosition - previousTarget > 0.25) directionRef.current = 1
      else if (targetPosition - previousTarget < -0.25) directionRef.current = -1
      desiredFrameRef.current = targetPosition
      if (Math.abs(targetPosition - lastPrefetchTarget) >= 2) {
        lastPrefetchTarget = targetPosition
        prefetchRef.current?.()
      }
      const distance = targetPosition - displayPosition

      if (Math.abs(distance) < 0.0015) {
        // At rest, show the nearest real frame. A fractional position would
        // leave two adjacent frames blended together forever, which reads as a
        // double exposure when the sequence is sampled every other frame.
        const settled = Math.round(targetPosition)
        displayPosition = settled
        if (Math.abs(settled - lastPainted) > 0.001) paint(settled)
        return
      }

      const ease = 1 - Math.exp(-delta / 65)
      displayPosition += distance * ease
      if (Math.abs(targetPosition - displayPosition) < 0.0015) {
        displayPosition = targetPosition
      }
      paint(displayPosition)

      rafRef.current = window.requestAnimationFrame(tick)
    }

    const requestTick = () => {
      if (rafRef.current !== null || reduceMotion) return
      lastTick = 0
      rafRef.current = window.requestAnimationFrame(tick)
    }

    const onScroll = () => {
      // Once the visitor engages, widen the prefetch window from the light
      // opening buffer to the full look-ahead.
      if (!engagedRef.current) {
        engagedRef.current = true
        prefetchRef.current?.()
      }
      if (!inView) return
      requestTick()
    }

    resize()
    window.addEventListener('resize', resize)

    if (reduceMotion) {
      return () => {
        paintCurrentRef.current = null
        window.removeEventListener('resize', resize)
        delete stage.dataset.reduced
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const wasInView = inView
        inView = entry.isIntersecting

        if (!inView) {
          if (rafRef.current !== null) {
            window.cancelAnimationFrame(rafRef.current)
            rafRef.current = null
          }
          return
        }

        // Re-entering the hero should start from the current scroll position,
        // not replay every frame from wherever the visitor left.
        if (!wasInView) {
          targetPosition = getTargetPosition()
          displayPosition = targetPosition
          desiredFrameRef.current = targetPosition
          lastPrefetchTarget = targetPosition
          prefetchRef.current?.()
          paint(displayPosition)
        }
        requestTick()
      },
      { threshold: 0 },
    )
    observer.observe(container)

    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', resize)
      delete stage.dataset.reduced
      paintCurrentRef.current = null

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [ready, frameCount, scrollHeight])

  return (
    <div ref={containerRef} className="ys-container" style={{ height: scrollHeight }}>
      <style>{SEQUENCE_STYLES}</style>

      <div ref={stageRef} className="ys-stage">
        <canvas
          ref={canvasRef}
          className="ys-canvas"
          role="img"
          aria-label="A person walking through a campus gateway towards a building as the page scrolls."
        />
        <canvas ref={blendCanvasRef} className="ys-canvas ys-canvas--blend" aria-hidden="true" />

        <div className="ys-grade" aria-hidden="true" />

        <div className={`ys-beats${fontsReady && ready ? ' is-ready' : ''}`}>
          {STAGES.map((beat, index) => (
            <div
              key={beat.from}
              ref={(element) => {
                beatRefs.current[index] = element
              }}
              className="ys-beat"
              data-tone={beat.tone}
            >
              <h2 className="ys-beat-title">{beat.title}</h2>
              {beat.sub ? <p className="ys-beat-sub">{beat.sub}</p> : null}
              {beat.cta ? (
                <div className="ys-beat-actions">
                  <a className="ys-beat-btn ys-beat-btn--solid" href="/students/auth/">
                    Enter student portal
                  </a>
                  <a className="ys-beat-btn ys-beat-btn--outline" href="#pathway">
                    Explore the pathway
                  </a>
                  <a className="ys-beat-btn ys-beat-btn--outline" href="#faq">
                    Read the FAQ
                  </a>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        <div className={`ys-loading${ready ? ' is-ready' : ''}`} aria-hidden={ready}>
          <div className="ys-loading-inner">
            <p className="ys-loading-label">Preparing sequence</p>
            <p className="ys-loading-number" aria-hidden="true">
              {String(progress).padStart(2, '0')}
              <span>%</span>
            </p>
            <div
              className="ys-loading-track"
              role="progressbar"
              aria-label="Loading landing sequence"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <span style={{ transform: `scaleX(${progress / 100})` }} />
            </div>
          </div>
        </div>

        <div className="ys-hud">
          <div className="ys-rail">
            <span ref={frameLabelRef} className="ys-frame" aria-hidden="true">
              001 / {String(frameCount).padStart(3, '0')}
            </span>
            <span className="ys-track">
              <span ref={barRef} className="ys-fill" aria-hidden="true" />
              <span className="ys-chapters" role="group" aria-label="Hero chapters">
                {STAGES.map((beat, index) => (
                  <button
                    key={beat.from}
                    ref={(element) => {
                      chapterRefs.current[index] = element
                    }}
                    type="button"
                    className="ys-chapter"
                    style={{
                      left: `${(beat.from / Math.max(1, frameCount - 1)) * 100}%`,
                    }}
                    aria-label={`Go to chapter ${index + 1}: ${beat.chapter}`}
                    title={`${String(index + 1).padStart(2, '0')} — ${beat.chapter}`}
                    onClick={() =>
                      goToChapter(
                        beat.from + (index === 0 ? 0 : OVERLAY_FADE_FRAMES),
                      )
                    }
                  />
                ))}
              </span>
            </span>
          </div>

          <div ref={cueRef} className="ys-cue" aria-hidden="true">
            <span className="ys-cue-line" />
            <span>Scroll</span>
          </div>
        </div>

        <div className="ys-edge-progress" aria-hidden="true">
          <span ref={edgeProgressRef} />
        </div>
      </div>
    </div>
  )
}

const SEQUENCE_STYLES = `
.ys-container {
  position: relative;
  width: 100%;
  background: #f6f1e7;
}

.ys-stage {
  position: sticky;
  top: 0;
  width: 100%;
  height: 100vh;
  height: 100svh;
  overflow: hidden;
  background: #f6f1e7;
  isolation: isolate;
}

.ys-canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  will-change: opacity;
}

/* The top layer holds the next frame and fades over the base canvas, so the
   scroll scrub can interpolate without repainting the whole stage every frame.
   The two canvases swap roles as the sequence advances. */
.ys-canvas--blend {
  opacity: 0;
}

/* Cinematic grade: a soft top/bottom shade and a gentle vignette. It sits
   above the canvas but below the typography and HUD. A mix-blend-mode grain
   layer used to live here, but it forced the compositor to re-blend the whole
   viewport on every frame change; the frames already carry a photographic
   texture, so the cleaner grade keeps the same mood at a lower cost. */
.ys-grade {
  position: absolute;
  inset: 0;
  z-index: 1;
  background:
    linear-gradient(
      to bottom,
      rgba(20, 12, 8, 0.07) 0%,
      rgba(20, 12, 8, 0) 18%,
      rgba(20, 12, 8, 0) 80%,
      rgba(246, 241, 231, 0.16) 100%
    ),
    radial-gradient(
      ellipse 92% 78% at 50% 46%,
      rgba(20, 12, 8, 0) 52%,
      rgba(20, 12, 8, 0.12) 100%
    );
  pointer-events: none;
}

.ys-beats {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.5s ease,
    visibility 0.5s ease;
}

.ys-beats.is-ready {
  opacity: 1;
  visibility: visible;
}

.ys-beat {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(1180px, 88vw);
  opacity: 0;
  visibility: hidden;
  color: #3b2a20;
  text-align: center;
}

/* A soft tonal scrim keeps the copy legible over every frame without hiding
   the scene behind it. Espresso copy sits on warm cream, cream copy on a
   dark warm veil. */
.ys-beat::before {
  content: '';
  position: absolute;
  inset: -16vh -12vw;
  z-index: -1;
  background: radial-gradient(
    ellipse 58% 56% at 50% 50%,
    rgba(247, 242, 233, 0.95) 0%,
    rgba(247, 242, 233, 0.78) 46%,
    rgba(247, 242, 233, 0.38) 68%,
    rgba(247, 242, 233, 0) 82%
  );
  pointer-events: none;
}

.ys-beat[data-tone='light']::before {
  background: radial-gradient(
    ellipse 58% 56% at 50% 50%,
    rgba(28, 18, 12, 0.86) 0%,
    rgba(28, 18, 12, 0.6) 46%,
    rgba(28, 18, 12, 0.28) 68%,
    rgba(28, 18, 12, 0) 82%
  );
}

.ys-beat-title {
  margin: 0;
  font-family: 'Chamber Sun Sans', Georgia, serif;
  font-size: clamp(2.3rem, 6.6vw, 6.45rem);
  font-weight: 400;
  line-height: 0.98;
  letter-spacing: -0.025em;
  text-wrap: balance;
}

.ys-beat-sub {
  max-width: 44ch;
  margin: 26px auto 0;
  font-family: 'Chamber Sun Sans', Georgia, serif;
  font-size: clamp(0.95rem, 1.4vw, 1.25rem);
  font-weight: 400;
  line-height: 1.55;
  letter-spacing: 0.01em;
  opacity: 0.9;
}

.ys-beat-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 38px;
}

.ys-beat-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 50px;
  min-width: 148px;
  padding: 0 26px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-family: var(--font-sans, Inter, system-ui, sans-serif);
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.01em;
  white-space: nowrap;
  text-decoration: none;
  pointer-events: auto;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.ys-beat-btn:hover {
  transform: translateY(-2px);
}

.ys-beat-btn--solid {
  border-color: rgba(245, 239, 230, 0.24);
  background: #3b2a20;
  color: #f5efe6;
  box-shadow: 0 10px 28px rgba(20, 12, 8, 0.24);
}

.ys-beat-btn--solid:hover {
  border-color: rgba(245, 239, 230, 0.4);
  background: #2b1d14;
}

.ys-beat-btn--outline {
  border-color: rgba(245, 239, 230, 0.9);
  background: rgba(28, 18, 12, 0.34);
  color: #f5efe6;
  box-shadow: 0 8px 24px rgba(20, 12, 8, 0.16);
}

.ys-beat-btn--outline:hover {
  border-color: #f5efe6;
  background: rgba(245, 239, 230, 0.16);
}

.ys-edge-progress {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 3;
  height: 2px;
  background: rgba(59, 42, 32, 0.14);
  pointer-events: none;
}

.ys-edge-progress span {
  display: block;
  width: 100%;
  height: 100%;
  background: #3b2a20;
  transform: scaleX(0);
  transform-origin: left center;
}

.ys-loading {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: grid;
  place-items: center;
  background: #f6f1e7;
  transition:
    opacity 0.28s ease,
    visibility 0.28s ease;
}

.ys-loading.is-ready {
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
}

.ys-loading-inner {
  width: min(340px, 72vw);
  text-align: center;
}

.ys-loading-label {
  margin: 0;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  line-height: 1.4;
  letter-spacing: 0.17em;
  text-transform: uppercase;
  color: rgba(43, 29, 20, 0.6);
}

.ys-loading-number {
  margin: 18px 0 0;
  font-family: var(--font-sans, sans-serif);
  font-size: clamp(58px, 7.4vw, 88px);
  font-weight: 500;
  line-height: 0.9;
  letter-spacing: -0.055em;
  color: #2b1d14;
  font-variant-numeric: tabular-nums;
}

.ys-loading-number span {
  margin-left: 3px;
  font-size: 0.34em;
  letter-spacing: 0;
  vertical-align: top;
}

.ys-loading-track {
  height: 1px;
  margin-top: 30px;
  overflow: hidden;
  background: rgba(43, 29, 20, 0.18);
}

.ys-loading-track span {
  display: block;
  width: 100%;
  height: 100%;
  background: #2b1d14;
  transform-origin: left center;
  transition: transform 0.22s linear;
}

.ys-hud {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 2;
  padding: 0 var(--page-gutter, max(12px, 3%)) calc(26px + env(safe-area-inset-bottom));
  pointer-events: none;
}

.ys-rail {
  display: flex;
  align-items: center;
  gap: 20px;
  width: 100%;
  max-width: none;
  margin: 0 auto;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 10px;
  line-height: 1;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(43, 29, 20, 0.58);
}

.ys-frame {
  min-width: 9ch;
  font-variant-numeric: tabular-nums;
}

.ys-track {
  position: relative;
  flex: 1;
  height: 1px;
  background: rgba(43, 29, 20, 0.18);
}

.ys-fill {
  display: block;
  width: 100%;
  height: 100%;
  background: rgba(43, 29, 20, 0.7);
  transform: scaleX(0);
  transform-origin: left center;
}

.ys-chapters {
  position: absolute;
  top: 50%;
  right: 0;
  left: 0;
  height: 22px;
  transform: translateY(-50%);
  pointer-events: none;
}

.ys-chapter {
  position: absolute;
  top: 50%;
  width: 24px;
  height: 24px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  color: rgba(43, 29, 20, 0.42);
  transform: translate(-50%, -50%);
  pointer-events: auto;
  cursor: pointer;
}

.ys-chapter::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1px;
  height: 12px;
  background: currentColor;
  opacity: 0.8;
  transform: translate(-50%, -50%) scaleY(0.5833);
  transform-origin: center;
  /* The tick used to grow with a height transition. Any transition on this
     tiny HUD element kept the canvas commit busy and cost ~28 frames on a
     three-second wheel scroll, so the tick now snaps between states. The
     fixed height plus a scale keeps the two sizes exact without layout. */
}

.ys-chapter:hover::before,
.ys-chapter.is-active::before {
  opacity: 1;
  transform: translate(-50%, -50%) scaleY(1);
}

.ys-chapter.is-active {
  color: var(--amber, #e9b55a);
}

.ys-chapter:focus-visible {
  outline-color: var(--amber, #e9b55a);
}

.ys-cue {
  position: absolute;
  bottom: 46px;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 14px;
  border: 1px solid rgba(43, 29, 20, 0.08);
  border-radius: 999px;
  background: rgba(251, 248, 241, 0.94);
  color: #3b2a20;
  transform: translateX(-50%);
  box-shadow: 0 10px 28px rgba(43, 29, 20, 0.12);
}

.ys-cue-line {
  display: block;
  width: 16px;
  height: 1px;
  background: rgba(43, 29, 20, 0.4);
}

.ys-cue span:last-child {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 9.5px;
  line-height: 1;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  white-space: nowrap;
}

.ys-stage[data-reduced='true'] .ys-hud,
.ys-stage[data-reduced='true'] .ys-edge-progress {
  display: none;
}

@media (max-width: 767px) {
  .ys-beat {
    width: 90vw;
  }

  .ys-beat::before {
    inset: -10vh -4vw;
    background: radial-gradient(
      ellipse 58% 52% at 50% 46%,
      rgba(247, 242, 233, 0.78) 0%,
      rgba(247, 242, 233, 0.5) 50%,
      rgba(247, 242, 233, 0.2) 68%,
      rgba(247, 242, 233, 0) 82%
    );
  }

  .ys-beat[data-tone='light']::before {
    background: radial-gradient(
      ellipse 58% 52% at 50% 46%,
      rgba(28, 18, 12, 0.82) 0%,
      rgba(28, 18, 12, 0.54) 50%,
      rgba(28, 18, 12, 0.24) 68%,
      rgba(28, 18, 12, 0) 82%
    );
  }

  .ys-beat-title {
    font-size: clamp(2.15rem, 10.4vw, 3.1rem);
    line-height: 1;
    letter-spacing: -0.02em;
  }

  .ys-beat-sub {
    display: none;
  }

  .ys-beat-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    width: min(340px, 100%);
    margin: 26px auto 0;
  }

  .ys-beat-btn--solid {
    grid-column: 1 / -1;
  }

  .ys-beat-btn {
    width: 100%;
    min-width: 0;
    height: 44px;
    padding: 0 12px;
    font-size: 12px;
  }
}

@media (max-width: 720px) {
  .ys-hud {
    padding-bottom: calc(20px + env(safe-area-inset-bottom));
  }

  .ys-rail {
    gap: 14px;
    font-size: 9px;
  }

  .ys-cue {
    bottom: 40px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ys-cue,
  .ys-fill,
  .ys-loading,
  .ys-loading-track span,
  .ys-beats,
  .ys-beat-btn {
    transition: none;
  }
}
`
