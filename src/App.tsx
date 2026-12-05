import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import FAQSection from './components/FAQSection'
import { ArrowUpRight } from './components/Icons'
import FrameSequence from './components/FrameSequence'
import MobileMenu, { Header } from './components/Navigation'
import StudentForm from './components/StudentForm'
import SupportChat from './components/SupportChat'
import { AnimatePresence, MotionConfig, motion } from './lib/motion'
import { useSiteAnimations } from './lib/useSiteAnimations'

const stats = [
  {
    number: '01',
    title: 'Real briefs, not busywork',
    text: 'Projects shaped by the teams doing the hiring.',
  },
  {
    number: '02',
    title: 'Mentors in your corner',
    text: 'Weekly studio time with people who have been there.',
  },
  {
    number: '03',
    title: 'Evidence that travels',
    text: 'A body of assessed work you can take anywhere.',
  },
]

const features = [
  {
    number: '01',
    title: 'A path, not a playlist',
    text: 'Every module connects to the skills a role actually asks for, so you always know why you are learning it.',
  },
  {
    number: '02',
    title: 'Practice that leaves a trace',
    text: 'Work through live-style briefs, get feedback, and keep the finished piece for your portfolio.',
  },
  {
    number: '03',
    title: 'People who open doors',
    text: 'Mentors, alumni and hiring teams meet you in the studio, not behind a contact form.',
  },
]

const footerLinks = [
  { label: 'Your pathway', href: '#pathway' },
  { label: 'How it works', href: '#approach' },
  { label: 'Student portal', href: '/students/auth/' },
  { label: 'FAQ', href: '#faq' },
]

function useScrolled() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return scrolled
}

export default function App() {
  const scrolled = useScrolled()
  useSiteAnimations()
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')

  const closeMenu = useCallback(() => setMenuOpen(false), [])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 980) setMenuOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  return (
    <MotionConfig reducedMotion="user">
      <Header
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((open) => !open)}
        scrolled={scrolled}
      />
      <MobileMenu open={menuOpen} onClose={closeMenu} />

      <main id="main">
        <section className="landing" id="top" aria-label="Yuvexa">
          <h1 className="sr-only">Yuvexa — Your next chapter starts here.</h1>
          {/* 238 source frames at 1600×900 were decode-bound on 8GB machines.
              Sampling every other frame keeps 120 unique frames, halves the
              decoded working set, and still covers the full 400vh scroll. */}
          <FrameSequence
            frameCount={238}
            framePath="/assets/w2-jpg-frames"
            frameStep={2}
            scrollHeight="400vh"
          />
        </section>

        <section className="stats" id="model" aria-label="The Yuvexa student model">
          <div className="container stats-grid">
            {stats.map((stat, index) => (
              <div
                className="stat"
                key={stat.number}
                data-reveal
                style={{ '--delay': `${index * 80}ms` } as CSSProperties}
              >
                <span className="stat-number">{stat.number}</span>
                <h2>{stat.title}</h2>
                <p>{stat.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section pipeline" id="pathway">
          <div className="container">
            <p className="eyebrow" data-reveal>
              01 / Built for where you are going
            </p>
            <div className="section-head-row">
              <h2 data-reveal style={{ '--delay': '60ms' } as CSSProperties}>
                Not another course.
                <br />
                A way in.
              </h2>
              <p
                className="section-aside"
                data-reveal
                style={{ '--delay': '130ms' } as CSSProperties}
              >
                Yuvexa connects what you are learning now with the work you want to do next.
                Start with a direction, build with mentors, and leave with proof.
              </p>
            </div>

            <div className="feature-grid">
              {features.map((feature, index) => (
                <article
                  className="feature-card"
                  key={feature.number}
                  data-reveal
                  style={{ '--delay': `${index * 90}ms` } as CSSProperties}
                >
                  <div className="feature-card-top">
                    <span>{feature.number}</span>
                    <ArrowUpRight className="feature-arrow" />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="difference">
          <div className="container difference-grid">
            <p className="eyebrow difference-eyebrow" data-reveal>
              The Yuvexa difference
            </p>
            <div className="difference-copy">
              <h2 data-reveal style={{ '--delay': '60ms' } as CSSProperties}>
                You don’t need another certificate.
                <br />
                You need <span>a body of work.</span>
              </h2>
              <p data-reveal style={{ '--delay': '130ms' } as CSSProperties}>
                We built Yuvexa around the thing that actually makes a first role feel within
                reach: evidence that you can do the work.
              </p>
              <p className="difference-tag" data-reveal style={{ '--delay': '190ms' } as CSSProperties}>
                Bridging Talent. Building Careers.
              </p>
            </div>
          </div>
        </section>

        <section className="section approach" id="approach">
          <div className="container">
            <p className="eyebrow" data-reveal>
              02 / From campus to career
            </p>
            <div className="section-head-row">
              <h2 data-reveal style={{ '--delay': '60ms' } as CSSProperties}>
                The work is the curriculum.
              </h2>
              <p
                className="section-aside"
                data-reveal
                style={{ '--delay': '130ms' } as CSSProperties}
              >
                Three steps from not knowing where to start
                <br className="desktop-break" /> to walking into an interview with something to show.
              </p>
            </div>

            <div className="blueprint-grid">
              <article className="blueprint-step" data-reveal>
                <div className="stage-card">
                  <div className="stage-head">
                    <span className="stage-number">01</span>
                    <span className="stage-label">Choose a direction</span>
                  </div>
                  <h3 className="stage-title">Cyber security</h3>
                  <p className="stage-meta">Also: data / product / growth</p>
                  <span className="stage-rule" />
                </div>
                <h3 className="step-title">Start with a real role.</h3>
                <p className="step-text">
                  Pick a pathway built around the skills, tools and tasks a junior role
                  actually uses — not a generic syllabus.
                </p>
              </article>

              <article
                className="blueprint-step"
                data-reveal
                style={{ '--delay': '90ms' } as CSSProperties}
              >
                <div className="stage-card">
                  <div className="stage-head">
                    <span className="stage-number">02</span>
                    <span className="stage-label">Build in the studio</span>
                  </div>
                  <ul className="stage-list">
                    <li>
                      Live-style briefs
                      <span className="stage-dot" aria-hidden="true" />
                    </li>
                    <li>
                      Mentor feedback
                      <span className="stage-dot" aria-hidden="true" />
                    </li>
                    <li>
                      Peer reviews
                      <span className="stage-dot" aria-hidden="true" />
                    </li>
                  </ul>
                </div>
                <h3 className="step-title">Learn by shipping.</h3>
                <p className="step-text">
                  Work through weekly briefs with a mentor and a small cohort. Every cycle
                  ends with something finished.
                </p>
              </article>

              <article
                className="blueprint-step"
                data-reveal
                style={{ '--delay': '180ms' } as CSSProperties}
              >
                <div className="stage-card">
                  <div className="stage-head">
                    <span className="stage-number">03</span>
                    <span className="stage-label">Build your evidence</span>
                  </div>
                  <ul className="stage-pills">
                    <li>Assessed projects</li>
                    <li>Portfolio pieces</li>
                    <li>Interview-ready stories</li>
                  </ul>
                </div>
                <h3 className="step-title">Leave with proof.</h3>
                <p className="step-text">
                  Turn each brief into a portfolio piece and practise talking through the
                  decisions behind it.
                </p>
              </article>
            </div>

            <p className="process-note" data-reveal>
              A student-first process. Your next move, made visible.
            </p>
          </div>
        </section>

        <section className="role-section">
          <div className="container role-grid">
            <div className="role-copy">
              <p className="eyebrow" data-reveal>
                03 / What a pathway looks like
              </p>
              <h2 data-reveal style={{ '--delay': '60ms' } as CSSProperties}>
                Your first role,
                <br />
                mapped.
              </h2>
              <p className="role-intro" data-reveal style={{ '--delay': '130ms' } as CSSProperties}>
                Take the Junior SOC analyst pathway. Every module connects to a task you
                will be asked to do in the job — not a generic syllabus.
              </p>
              <p className="role-strong" data-reveal style={{ '--delay': '180ms' } as CSSProperties}>
                Learn the work.
                <br />
                Do the work. Show the work.
              </p>
              <p className="role-caption" data-reveal style={{ '--delay': '230ms' } as CSSProperties}>
                Illustrative pathway based on the Yuvexa model.
                <br />
                Current cohorts run in cyber security and data.
              </p>
            </div>

            <aside
              className="role-card"
              aria-labelledby="role-example-title"
              data-reveal
              style={{ '--delay': '120ms' } as CSSProperties}
            >
              <div className="role-card-top">
                <span className="role-meta">
                  Yuvexa <span>/</span> Student pathway
                </span>
                <span className="role-badge">Sample pathway</span>
              </div>
              <h3 id="role-example-title">Junior SOC analyst</h3>
              <p className="role-path">
                Role skills <span aria-hidden="true">→</span> guided practice{' '}
                <span aria-hidden="true">→</span> assessed work
              </p>
              <hr className="role-rule" />
              <div className="role-columns">
                <div>
                  <h4>Foundations</h4>
                  <ul>
                    <li>Networking fundamentals</li>
                    <li>Linux fundamentals</li>
                    <li>SIEM tools such as Splunk</li>
                    <li>EDR concepts</li>
                  </ul>
                </div>
                <div>
                  <h4>Applied capability</h4>
                  <ul>
                    <li>Alert investigation</li>
                    <li>Phishing analysis</li>
                    <li>Incident response</li>
                  </ul>
                </div>
              </div>
              <div className="role-callout">
                <h4>A portfolio before the interview.</h4>
                <p>Practical briefs and simulations, aligned to this role.</p>
              </div>
            </aside>
          </div>
        </section>

        <section className="portal-teaser" id="portal">
          <div className="container">
            <div className="portal-teaser-head">
              <div>
                <p className="eyebrow" data-reveal>
                  04 / Your workspace
                </p>
                <h2 data-reveal style={{ '--delay': '60ms' } as CSSProperties}>
                  Everything in one place.
                  <br />
                  <span>Except the busywork.</span>
                </h2>
              </div>
              <div
                className="portal-teaser-intro"
                data-reveal
                style={{ '--delay': '130ms' } as CSSProperties}
              >
                <p>
                  Your pathway, live briefs, mentor notes and opportunities — in a workspace
                  built for the way you actually study.
                </p>
                <a className="btn btn-cream" href="/students/auth/">
                  Enter student portal
                  <ArrowUpRight />
                </a>
                <a className="portal-teaser-demo" href="/students/">
                  Preview the demo workspace
                  <ArrowUpRight />
                </a>
              </div>
            </div>

            <a
              className="portal-preview"
              href="/students/auth/"
              aria-label="Sign in to the Yuvexa student portal"
              data-reveal
              style={{ '--delay': '170ms' } as CSSProperties}
            >
              <div className="portal-preview-chrome">
                <span className="portal-preview-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span className="portal-preview-url">yuvexa.com/students</span>
                <span className="portal-preview-mode">Student workspace</span>
              </div>

              <div className="portal-preview-body">
                <aside className="portal-preview-side" aria-hidden="true">
                  <span className="portal-preview-logo">YUVEXA</span>
                  <span className="portal-preview-nav-label">Workspace / 06</span>
                  <span className="portal-preview-nav is-active">Overview</span>
                  <span className="portal-preview-nav">Pathway</span>
                  <span className="portal-preview-nav">Opportunities</span>
                  <span className="portal-preview-nav">Mentor studio</span>
                  <span className="portal-preview-side-foot">
                    <span>Cohort 06</span>
                    <span>68% complete</span>
                  </span>
                </aside>

                <div className="portal-preview-main" aria-hidden="true">
                  <div className="portal-preview-top">
                    <span>WED / 03.12</span>
                    <span>PREVIEW WORKSPACE</span>
                  </div>
                  <p className="portal-preview-hello">Good morning, Ananya.</p>
                  <div className="portal-preview-grid">
                    <div className="portal-preview-card portal-preview-card--brief">
                      <span className="portal-preview-kicker">Live brief / 04</span>
                      <strong>Trace the intrusion.</strong>
                      <span>Due Thursday, 18:00</span>
                      <span className="portal-preview-line">
                        <span />
                      </span>
                    </div>
                    <div className="portal-preview-card portal-preview-card--progress">
                      <span className="portal-preview-kicker">Pathway signal</span>
                      <span className="portal-preview-score">68%</span>
                      <span>SIEM investigation</span>
                    </div>
                  </div>
                  <ul className="portal-preview-list">
                    <li>
                      <span>01</span>
                      Complete SIEM log exercise
                      <span>20 min</span>
                    </li>
                    <li>
                      <span>02</span>
                      Submit phishing triage brief
                      <span>Thu</span>
                    </li>
                    <li>
                      <span>03</span>
                      Book mentor check-in
                      <span>15 min</span>
                    </li>
                  </ul>
                </div>
              </div>
            </a>
          </div>
        </section>

        <FAQSection />

        <section className="cta" id="apply">
          <div className="container cta-grid">
            <div className="cta-copy">
              <p className="eyebrow" data-reveal>
                06 / Your next move
              </p>
              <h2 data-reveal style={{ '--delay': '60ms' } as CSSProperties}>
                Start with where
                <br />
                you want to go.
              </h2>
              <p className="cta-intro" data-reveal style={{ '--delay': '130ms' } as CSSProperties}>
                Tell us a little about you and the direction you are curious about. We will
                send next steps, cohort dates and portal access.
              </p>
              <p className="cta-note" data-reveal style={{ '--delay': '190ms' } as CSSProperties}>
                No polished CV required.
                <br />
                Just bring the ambition.
              </p>
            </div>
            <div data-reveal style={{ '--delay': '100ms' } as CSSProperties}>
              <StudentForm />
            </div>
          </div>
        </section>
      </main>

      <SupportChat />

      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <div className="footer-brand">
              <a className="brand brand--footer" href="#top" aria-label="Yuvexa — home">
                <span className="brand-tile" aria-hidden="true">
                  <img src="/assets/logo-mark.png" alt="" width="30" height="30" />
                </span>
                <img
                  className="brand-wordmark"
                  src="/assets/yuvexa-wordmark-light.png"
                  alt=""
                  width="108"
                  height="25"
                />
              </a>
              <p>Bridging Talent. Building Careers.</p>
            </div>

            <nav className="footer-nav" aria-label="Footer">
              {footerLinks.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <hr className="footer-rule" />

          <div className="footer-bottom">
            <p>© 2026 Yuvexa</p>
            <div className="footer-legal">
              <button
                type="button"
                className="footer-legal-link"
                onClick={() => setToast('The privacy policy page is coming soon.')}
              >
                Privacy policy
              </button>
              <button
                type="button"
                className="footer-legal-link"
                onClick={() => setToast('The terms page is coming soon.')}
              >
                Terms
              </button>
            </div>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}
