import { useEffect, useRef, useState } from 'react'
import { faqs } from '../lib/faqs'
import { gsap, motion, ScrollTrigger, useReducedMotion } from '../lib/motion'
import { ArrowUpRight } from './Icons'

gsap.registerPlugin(ScrollTrigger)

const answerTransition = {
  height: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
  opacity: { duration: 0.24, ease: 'easeOut' as const },
}

export default function FAQSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      gsap.from('.faq-overline', {
        y: 16,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 76%', once: true },
      })

      gsap.from('.faq-line-inner', {
        yPercent: 112,
        duration: 0.95,
        stagger: 0.1,
        ease: 'power4.out',
        scrollTrigger: { trigger: section, start: 'top 76%', once: true },
      })

      gsap.from('.faq-lead, .faq-side', {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 72%', once: true },
      })

      gsap.from('.faq-list-head', {
        opacity: 0,
        y: 12,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.faq-list', start: 'top 84%', once: true },
      })

      gsap.from('.faq-item', {
        y: 26,
        opacity: 0,
        duration: 0.7,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.faq-list', start: 'top 84%', once: true },
      })

      gsap.fromTo(
        '.faq-list',
        { y: 26 },
        {
          y: -6,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        },
      )

      gsap.fromTo(
        '.faq-ghost',
        { yPercent: 8, rotate: -2 },
        {
          yPercent: -14,
          rotate: 2,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        },
      )
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section className="faq" id="faq" aria-labelledby="faq-heading" ref={sectionRef}>
      <span className="faq-ghost" aria-hidden="true">
        05
      </span>

      <div className="container faq-grid">
        <div className="faq-intro">
          <p className="faq-overline">
            <span>05</span>
            <span className="faq-overline-line" aria-hidden="true" />
            <span>Before you start</span>
          </p>

          <h2 id="faq-heading">
            <span className="faq-line">
              <span className="faq-line-inner">A few things,</span>
            </span>
            <span className="faq-line">
              <span className="faq-line-inner">made clear.</span>
            </span>
          </h2>

          <p className="faq-lead">
            A direct pathway, with clear expectations from day one.
          </p>

          <div className="faq-side">
            <p className="faq-help">
              Still not sure?
              <br />
              <a href="#apply">
                Ask us directly
                <ArrowUpRight />
              </a>
            </p>
            <p className="faq-count" aria-hidden="true">
              <span>07</span>
              <small>
                questions
                <br />
                answered
              </small>
            </p>
          </div>
        </div>

        <div className="faq-list">
          <div className="faq-list-head" aria-hidden="true">
            <span>Questions / answers</span>
            <span>Select to open</span>
          </div>

          {faqs.map((faq, index) => {
            const isOpen = openIndex === index
            const panelId = `faq-panel-${index}`
            const triggerId = `faq-trigger-${index}`

            return (
              <article className={`faq-item${isOpen ? ' is-open' : ''}`} key={faq.question}>
                <h3 className="faq-question">
                  <button
                    type="button"
                    className="faq-trigger"
                    id={triggerId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                  >
                    <span className="faq-number" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="faq-question-text">{faq.question}</span>
                    <motion.span
                      className="faq-toggle"
                      aria-hidden="true"
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.32,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    />
                  </button>
                </h3>

                <motion.div
                  id={panelId}
                  className="faq-answer-wrap"
                  role="region"
                  aria-labelledby={triggerId}
                  aria-hidden={!isOpen}
                  initial={false}
                  animate={isOpen ? 'open' : 'closed'}
                  variants={{
                    open: { height: 'auto', opacity: 1 },
                    closed: { height: 0, opacity: 0 },
                  }}
                  transition={prefersReducedMotion ? { duration: 0 } : answerTransition}
                >
                  <motion.p
                    className="faq-answer"
                    variants={{
                      open: { y: 0, opacity: 1 },
                      closed: { y: -7, opacity: 0 },
                    }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.3, delay: 0.04, ease: 'easeOut' }
                    }
                  >
                    {faq.answer}
                  </motion.p>
                </motion.div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
