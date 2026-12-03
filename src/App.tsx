import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import ContactForm from './components/ContactForm'
import { ArrowUpRight } from './components/Icons'
import FrameSequence from './components/FrameSequence'
import MobileMenu, { Header } from './components/Navigation'
import { AnimatePresence, MotionConfig, motion } from './lib/motion'
import { useSiteAnimations } from './lib/useSiteAnimations'

const stats = [
  {
    number: '01',
    title: 'Real hiring demand',
    text: 'Actual roles shape the talent pipeline.',
  },
  {
    number: '02',
    title: 'Role specific training',
    text: 'Preparation built around your requirements.',
  },
  {
    number: '03',
    title: 'Practical skill validation',
    text: 'Practical evidence before the interview.',
  },
]

const features = [
  {
    number: '01',
    title: 'Relevance from day one',
    text: 'The job description shapes the curriculum. Graduates prepare for your role, not a generic syllabus.',
  },
  {
    number: '02',
    title: 'Skills you can see',
    text: 'Practical assignments and simulations make capability visible before an employer interview.',
  },
  {
    number: '03',
    title: 'A connected talent pipeline',
    text: 'Industry mentors, college partners and employers work towards the same hiring requirements.',
  },
]

const faqs = [
  {
    question: 'Is Yuvexa a course platform?',
    answer:
      'No. Yuvexa starts with employer hiring requirements and builds role specific preparation around them.',
  },
  {
    question: 'Which roles can a pipeline support?',
    answer:
      'The role and required skills are scoped with the employer. The SOC analyst example shows how a focused pipeline can work.',
  },
  {
    question: 'Who delivers the training?',
    answer:
      'Industry mentors deliver role aligned training, with practical assignments and assessments.',
  },
  {
    question: 'How are graduates assessed?',
    answer:
      'Through practical assignments and simulations designed around the skills required for the role.',
  },
  {
    question: 'Who makes the final hiring decision?',
    answer:
      'The employer interviews shortlisted candidates and makes the final selection. Training is not a job guarantee.',
  },
  {
    question: 'How can a college participate?',
    answer:
      'Colleges partner with Yuvexa and nominate eligible students after employer hiring demand has been established.',
  },
]

const footerLinks = [
  { label: 'For employers', href: '#top' },
  { label: 'Our approach', href: '#approach' },
  { label: 'For colleges', href: '#colleges' },
  { label: 'For students', href: '#students' },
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
          <h1 className="sr-only">Yuvexa — Talent, built with intent.</h1>
          <FrameSequence
            frameCount={238}
            framePath="/assets/w2-jpg-frames"
            scrollHeight="400vh"
          />
        </section>

        <section className="stats" id="model" aria-label="The Yuvexa model">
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

        <section className="section pipeline">
          <div className="container">
            <p className="eyebrow" data-reveal>
              01 / Built around your business
            </p>
            <div className="section-head-row">
              <h2 data-reveal style={{ '--delay': '60ms' } as CSSProperties}>
                A hiring pipeline.
                <br />
                Not a course catalogue.
              </h2>
              <p
                className="section-aside"
                data-reveal
                style={{ '--delay': '130ms' } as CSSProperties}
              >
                The Talent Pipeline Program connects what your business needs with what
                graduates are prepared to do.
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
                We don’t train talent,
                <br />
                then search for a role.
                <br />
                <span>We start with the role.</span>
              </h2>
              <p data-reveal style={{ '--delay': '130ms' } as CSSProperties}>
                A real hiring requirement comes before the curriculum,
                <br className="desktop-break" /> the cohort and the first day of training.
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
              02 / From requirement to readiness
            </p>
            <div className="section-head-row">
              <h2 data-reveal style={{ '--delay': '60ms' } as CSSProperties}>
                The role is the blueprint.
              </h2>
              <p
                className="section-aside"
                data-reveal
                style={{ '--delay': '130ms' } as CSSProperties}
              >
                A considered path from your hiring brief
                <br className="desktop-break" /> to candidates ready for your interview.
              </p>
            </div>

            <div className="blueprint-grid">
              <article className="blueprint-step" data-reveal>
                <div className="stage-card">
                  <div className="stage-head">
                    <span className="stage-number">01</span>
                    <span className="stage-label">Hiring requirement</span>
                  </div>
                  <h3 className="stage-title">Junior SOC analyst</h3>
                  <p className="stage-meta">Skills / Responsibilities / Team context</p>
                  <span className="stage-rule" />
                </div>
                <h3 className="step-title">Define your next hire.</h3>
                <p className="step-text">
                  Share the role, technical requirements and team context. We map the skills
                  your graduates will need.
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
                    <span className="stage-label">Role aligned preparation</span>
                  </div>
                  <ul className="stage-list">
                    <li>
                      Industry mentor training
                      <span className="stage-dot" aria-hidden="true" />
                    </li>
                    <li>
                      Practical assignments
                      <span className="stage-dot" aria-hidden="true" />
                    </li>
                    <li>
                      Skill assessments
                      <span className="stage-dot" aria-hidden="true" />
                    </li>
                  </ul>
                </div>
                <h3 className="step-title">Build capability. Validate it.</h3>
                <p className="step-text">
                  Eligible students train with industry mentors and demonstrate their skills
                  through practical work.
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
                    <span className="stage-label">Employer interviews</span>
                  </div>
                  <ul className="stage-pills">
                    <li>Practical skill evidence</li>
                    <li>Assessment outcomes</li>
                    <li>Your selection decision</li>
                  </ul>
                </div>
                <h3 className="step-title">Meet your shortlist.</h3>
                <p className="step-text">
                  Review assessed candidates, conduct your interviews and decide who is right
                  for your team.
                </p>
              </article>
            </div>

            <p className="process-note" data-reveal>
              A shared process. Your hiring decision.
            </p>
          </div>
        </section>

        <section className="role-section">
          <div className="container role-grid">
            <div className="role-copy">
              <p className="eyebrow" data-reveal>
                03 / What role specific really means
              </p>
              <h2 data-reveal style={{ '--delay': '60ms' } as CSSProperties}>
                Not every role
                <br />
                needs the same
                <br />
                starting point.
              </h2>
              <p className="role-intro" data-reveal style={{ '--delay': '130ms' } as CSSProperties}>
                Take a Junior SOC analyst role. The employer’s requirements become a focused
                map of what to learn, practise and assess.
              </p>
              <p className="role-strong" data-reveal style={{ '--delay': '180ms' } as CSSProperties}>
                A curriculum shaped by the job.
                <br />
                Not the other way around.
              </p>
              <p className="role-caption" data-reveal style={{ '--delay': '230ms' } as CSSProperties}>
                Illustrative role map based on the Yuvexa model.
                <br />
                Program scope is agreed with each employer.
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
                  Yuvexa <span>/</span> Talent Pipeline Program
                </span>
                <span className="role-badge">Role example</span>
              </div>
              <h3 id="role-example-title">Junior SOC analyst</h3>
              <p className="role-path">
                Role requirements <span aria-hidden="true">→</span> training{' '}
                <span aria-hidden="true">→</span> practical assessment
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
                <h4>Evidence before the interview.</h4>
                <p>Practical assignments and simulations, aligned to this role.</p>
              </div>
            </aside>
          </div>
        </section>

        <section className="bridge" id="colleges">
          <div className="container">
            <p className="eyebrow" data-reveal>
              04 / The people behind the pipeline
            </p>
            <h2 className="bridge-heading" data-reveal style={{ '--delay': '60ms' } as CSSProperties}>
              One bridge. Shared opportunity.
            </h2>

            <div className="bridge-grid">
              <a
                className="bridge-card bridge-card--beige"
                href="mailto:hello@yuvexa.com?subject=College%20partnership%20enquiry"
                data-reveal
              >
                <div className="bridge-card-top">
                  <span className="bridge-label">For colleges</span>
                  <ArrowUpRight className="bridge-arrow" />
                </div>
                <h3>
                  Bring industry closer
                  <br />
                  to your campus.
                </h3>
                <p>
                  Connect eligible students to preparation shaped by real employer demand and
                  practical assessments.
                </p>
                <span className="bridge-link">Explore a college partnership</span>
              </a>

              <a
                className="bridge-card bridge-card--cream"
                id="students"
                href="mailto:hello@yuvexa.com?subject=Student%20pathway%20enquiry"
                data-reveal
                style={{ '--delay': '90ms' } as CSSProperties}
              >
                <div className="bridge-card-top">
                  <span className="bridge-label">For students</span>
                  <ArrowUpRight className="bridge-arrow" />
                </div>
                <h3>
                  Prepare for a role.
                  <br />
                  Not just an assessment.
                </h3>
                <p>
                  Build practical skills with industry mentors through your college’s
                  participation in the talent pipeline.
                </p>
                <span className="bridge-link">Understand the student pathway</span>
              </a>
            </div>
          </div>
        </section>

        <section className="faq" aria-labelledby="faq-heading">
          <div className="container faq-grid">
            <div className="faq-intro">
              <p className="eyebrow" data-reveal>
                05 / Before we talk
              </p>
              <h2 id="faq-heading" data-reveal style={{ '--delay': '60ms' } as CSSProperties}>
                A few things,
                <br />
                made clear.
              </h2>
              <p className="faq-lead" data-reveal style={{ '--delay': '130ms' } as CSSProperties}>
                A direct model, with clear expectations for everyone involved.
              </p>
            </div>

            <div className="faq-list">
              {faqs.map((faq, index) => (
                <article className="faq-item" key={faq.question} data-reveal>
                  <div className="faq-question">
                    <h3>{faq.question}</h3>
                    <span className="faq-number" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="faq-answer">{faq.answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <div id="employers" aria-hidden="true" />

        <section className="cta" id="contact">
          <div className="container cta-grid">
            <div className="cta-copy">
              <p className="eyebrow" data-reveal>
                06 / Let’s build the right fit
              </p>
              <h2 data-reveal style={{ '--delay': '60ms' } as CSSProperties}>
                Tell us the role.
                <br />
                We’ll start there.
              </h2>
              <p className="cta-intro" data-reveal style={{ '--delay': '130ms' } as CSSProperties}>
                A stronger talent pipeline starts with a clearer understanding of who you need.
                Let’s talk about your next hire.
              </p>
              <p className="cta-note" data-reveal style={{ '--delay': '190ms' } as CSSProperties}>
                Your requirements lead the conversation.
                <br />
                Your team makes the hiring decision.
              </p>
            </div>
            <div data-reveal style={{ '--delay': '100ms' } as CSSProperties}>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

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
