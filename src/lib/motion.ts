// Central animation imports for the site. Import from this module instead of
// reaching into the libraries directly so motion stays consistent.

export { gsap } from 'gsap'
export { ScrollTrigger } from 'gsap/ScrollTrigger'
export { ScrollToPlugin } from 'gsap/ScrollToPlugin'

export {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
