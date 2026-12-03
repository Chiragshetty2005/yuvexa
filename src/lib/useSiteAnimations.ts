import { useEffect } from 'react'
import { gsap, ScrollToPlugin, ScrollTrigger } from './motion'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

/** GSAP-driven scroll reveals and eased anchor navigation. */
export function useSiteAnimations() {
  useEffect(() => {
    const root = document.documentElement
    const reveals = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion) {
      reveals.forEach((element) => element.classList.add('is-in'))
      return
    }

    // Disable the CSS fallback transitions while GSAP drives the elements.
    root.classList.add('has-gsap')

    const onAnchorClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return

      const href = link.getAttribute('href') || ''
      const target = href.length > 1 ? document.querySelector<HTMLElement>(href) : document.body
      if (!target) return

      event.preventDefault()
      gsap.to(window, {
        duration: 0.85,
        ease: 'power2.inOut',
        scrollTo: { y: target, offsetY: 108, autoKill: false },
      })
    }
    document.addEventListener('click', onAnchorClick)

    const ctx = gsap.context(() => {
      // Everything below the landing sequence reveals as it scrolls in.
      reveals.forEach((element) => {
        gsap.fromTo(
          element,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          },
        )
      })

      // The amber line in the dark statement wipes in left to right.
      gsap.fromTo(
        '.difference-copy h2 span',
        { clipPath: 'inset(0 100% 0 0)' },
        {
          clipPath: 'inset(0 0% 0 0)',
          duration: 1.1,
          ease: 'power2.inOut',
          scrollTrigger: { trigger: '.difference', start: 'top 65%', once: true },
        },
      )
    }, document.body)

    return () => {
      document.removeEventListener('click', onAnchorClick)
      ctx.revert()
      root.classList.remove('has-gsap')
    }
  }, [])
}
