import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from '../lib/motion'
import { ArrowUpRight, CheckIcon } from './Icons'

type FormState = {
  name: string
  email: string
  college: string
  year: string
  pathway: string
  notes: string
  website: string
}

type Status = 'idle' | 'submitting' | 'success' | 'error'

const initialForm: FormState = {
  name: '',
  email: '',
  college: '',
  year: '',
  pathway: '',
  notes: '',
  website: '',
}

const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT

const formVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } },
}

const fieldVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' as const } },
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export default function StudentForm() {
  const [form, setForm] = useState<FormState>(initialForm)
  const [status, setStatus] = useState<Status>('idle')

  const update = (field: keyof FormState) => (event: { target: { value: string } }) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    if (status === 'error') setStatus('idle')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'submitting') return

    setStatus('submitting')

    try {
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            college: form.college,
            year: form.year,
            pathway: form.pathway,
            notes: form.notes,
            source: 'yuvexa-student-landing',
          }),
        })

        if (!response.ok) throw new Error('Request failed')
      } else {
        // The form is a front-end demo until a real endpoint is configured.
        await wait(700)
      }

      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  function reset() {
    setForm(initialForm)
    setStatus('idle')
  }

  return (
    <AnimatePresence mode="wait">
      {status === 'success' ? (
        <motion.div
          key="success"
          className="contact-card contact-card--success"
          aria-live="polite"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <div className="success-content" role="status">
            <motion.span
              className="success-icon"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 22, delay: 0.12 }}
            >
              <CheckIcon />
            </motion.span>
            <h3>You’re on the list.</h3>
            <p>
              We’ll send next steps, cohort dates and portal access to your inbox. Keep an eye
              on your college email too.
            </p>
            <button type="button" className="text-button" onClick={reset}>
              Send another request
              <ArrowUpRight />
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="form"
          className="contact-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          <h3>Request portal access</h3>
          <p className="form-subtitle">A little about you, and where you want to go.</p>

          <motion.form
            className="contact-form"
            onSubmit={handleSubmit}
            variants={formVariants}
            initial="hidden"
            animate="show"
          >
            <motion.div className="form-row" variants={fieldVariants}>
              <div className="field">
                <label htmlFor="student-name">Your name</label>
                <input
                  id="student-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="First and last name"
                  required
                  value={form.name}
                  onChange={update('name')}
                />
              </div>
              <div className="field">
                <label htmlFor="student-email">Email</label>
                <input
                  id="student-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@college.edu"
                  required
                  value={form.email}
                  onChange={update('email')}
                />
              </div>
            </motion.div>

            <motion.div className="form-row" variants={fieldVariants}>
              <div className="field">
                <label htmlFor="student-college">College</label>
                <input
                  id="student-college"
                  name="college"
                  type="text"
                  autoComplete="organization"
                  placeholder="Your college"
                  required
                  value={form.college}
                  onChange={update('college')}
                />
              </div>
              <div className="field">
                <label htmlFor="student-year">Year</label>
                <select
                  id="student-year"
                  name="year"
                  required
                  value={form.year}
                  onChange={update('year')}
                >
                  <option value="" disabled>
                    Select one
                  </option>
                  <option>Pre-final year</option>
                  <option>Final year</option>
                  <option>Recent graduate</option>
                  <option>Other</option>
                </select>
              </div>
            </motion.div>

            <motion.div className="field" variants={fieldVariants}>
              <label htmlFor="student-pathway">Where are you curious?</label>
              <select
                id="student-pathway"
                name="pathway"
                required
                value={form.pathway}
                onChange={update('pathway')}
              >
                <option value="" disabled>
                  Choose a direction
                </option>
                <option>Cyber security</option>
                <option>Data</option>
                <option>Product</option>
                <option>Growth</option>
                <option>Not sure yet</option>
              </select>
            </motion.div>

            <motion.div className="field" variants={fieldVariants}>
              <label htmlFor="student-notes">Anything else? (optional)</label>
              <textarea
                id="student-notes"
                name="notes"
                placeholder="What are you hoping to build, learn or try?"
                value={form.notes}
                onChange={update('notes')}
              />
            </motion.div>

            <div className="honeypot" aria-hidden="true">
              <label htmlFor="student-website">Website</label>
              <input
                id="student-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={update('website')}
              />
            </div>

            {status === 'error' && (
              <p className="form-error" role="alert">
                Something went wrong. Please try again, or email{' '}
                <a href="mailto:hello@yuvexa.com">hello@yuvexa.com</a>.
              </p>
            )}

            <motion.button
              type="submit"
              className="btn btn-submit"
              disabled={status === 'submitting'}
              variants={fieldVariants}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              {status === 'submitting' ? 'Sending…' : 'Request portal access'}
              <ArrowUpRight />
            </motion.button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
