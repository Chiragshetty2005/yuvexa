import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from '../lib/motion'
import { ArrowUpRight, MenuIcon } from './Icons'

type MobileMenuProps = {
  open: boolean
  onClose: () => void
}

const links = [
  { label: 'Your pathway', href: '#pathway' },
  { label: 'How it works', href: '#approach' },
  { label: 'FAQ', href: '#faq' },
]

const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } },
}

const itemVariants = {
  hidden: { opacity: 0, x: -14 },
  show: { opacity: 1, x: 0, transition: { duration: 0.42, ease: 'easeOut' as const } },
}

export default function MobileMenu({ open, onClose }: MobileMenuProps) {
  const firstLinkRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (!open) return

    const focusTimer = window.setTimeout(() => firstLinkRef.current?.focus(), 320)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    document.body.classList.add('menu-open')

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.classList.remove('menu-open')
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="site-menu"
          className="mobile-menu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          aria-hidden={!open}
        >
          <motion.div
            className="mobile-menu-inner"
            variants={listVariants}
            initial="hidden"
            animate="show"
          >
            <motion.p className="eyebrow mobile-menu-eyebrow" variants={itemVariants}>
              Navigation
            </motion.p>
            <nav aria-label="Mobile">
              {links.map((link, index) => (
                <motion.a
                  key={link.href}
                  ref={index === 0 ? firstLinkRef : undefined}
                  href={link.href}
                  onClick={onClose}
                  variants={itemVariants}
                >
                  <span className="mobile-menu-index">0{index + 1}</span>
                  {link.label}
                  <ArrowUpRight />
                </motion.a>
              ))}
            </nav>
            <motion.div className="mobile-menu-footer" variants={itemVariants}>
              <a className="btn btn-dark" href="/students/auth/" onClick={onClose}>
                Open student portal
                <ArrowUpRight />
              </a>
              <p>Bridging Talent. Building Careers.</p>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

type HeaderProps = {
  menuOpen: boolean
  onToggleMenu: () => void
  scrolled: boolean
}

const navLinks = [
  { label: 'Your pathway', href: '#pathway' },
  { label: 'How it works', href: '#approach' },
  { label: 'FAQ', href: '#faq' },
]

export function Header({ menuOpen, onToggleMenu, scrolled }: HeaderProps) {
  const [active, setActive] = useState('')

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 220
      const pathway = document.querySelector('#pathway')?.getBoundingClientRect().top ?? Infinity
      const approach = document.querySelector('#approach')?.getBoundingClientRect().top ?? Infinity
      const faq = document.querySelector('#faq')?.getBoundingClientRect().top ?? Infinity

      if (y >= faq + window.scrollY) setActive('#faq')
      else if (y >= approach + window.scrollY) setActive('#approach')
      else if (y >= pathway + window.scrollY) setActive('#pathway')
      else setActive('')
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="header-shape" aria-hidden="true">
        <span className="header-crown" />
        <span className="header-island">
          <span className="header-flare header-flare--left" />
          <span className="header-flare header-flare--right" />
        </span>
      </div>

      <div className="header-bar">
        <a className="brand" href="#top" aria-label="Yuvexa — home">
          <span className="brand-tile" aria-hidden="true">
            <img src="/assets/logo-mark.png" alt="" width="30" height="30" />
          </span>
          <span className="brand-wordmark">YUVEXA</span>
        </a>

        <nav className="main-nav" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={active === link.href ? 'is-active' : ''}
              aria-current={active === link.href ? 'page' : undefined}
            >
              <span className="nav-content">
                <span className="nav-label">{link.label}</span>
                {active === link.href && (
                  <motion.span
                    className="nav-underline"
                    layoutId="nav-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
              </span>
            </a>
          ))}
        </nav>

        <div className="header-end">
          <motion.a
            className="btn btn-dark header-cta"
            href="/students/auth/"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            Open student portal
            <ArrowUpRight />
          </motion.a>
        </div>

        <button
          type="button"
          className="menu-button"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={onToggleMenu}
        >
          <span className="menu-label">{menuOpen ? 'Close' : 'Menu'}</span>
          <MenuIcon open={menuOpen} />
        </button>
      </div>
    </header>
  )
}
