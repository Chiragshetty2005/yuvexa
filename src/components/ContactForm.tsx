import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from '../lib/motion'
import { ArrowUpRight, CheckIcon } from './Icons'

type FormState = {
  email: string
  company: string
  role: string
  notes: string
  website: string
}

type Status = 'idle' | 'submitting' | 'success' | 'error'

const initialForm: FormState = {
  email: '',
  company: '',
  role: '',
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

export default function ContactForm() {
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
            email: form.email,
            company: form.company,
            role: form.role,
            notes: form.notes,
            source: 'yuvexa-employer-landing',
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
            <h3>Thank you — your brief is with us.</h3>
            <p>We’ll review the role and be in touch shortly to talk through your next hire.</p>
            <button type="button" className="text-button" onClick={reset}>
              Send another brief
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
          <h3>Start with your hiring needs</h3>
          <p className="form-subtitle">Tell us a little about your team and the role.</p>

          <motion.form
            className="contact-form"
            onSubmit={handleSubmit}
            variants={formVariants}
            initial="hidden"
            animate="show"
          >
            <motion.div className="form-row" variants={fieldVariants}>
              <div className="field">
                <label htmlFor="work-email">Work email</label>
                <input
                  id="work-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  required
                  value={form.email}
                  onChange={update('email')}
                />
              </div>
              <div className="field">
                <label htmlFor="company">Company</label>
                <input
                  id="company"
                  name="company"
                  type="text"
                  autoComplete="organization"
                  placeholder="Company name"
                  required
                  value={form.company}
                  onChange={update('company')}
                />
              </div>
            </motion.div>

            <motion.div className="field" variants={fieldVariants}>
              <label htmlFor="role">Role you’re hiring for</label>
              <input
                id="role"
                name="role"
                type="text"
                autoComplete="organization-title"
                placeholder="e.g. Junior SOC analyst"
                required
                value={form.role}
                onChange={update('role')}
              />
            </motion.div>

            <motion.div className="field" variants={fieldVariants}>
              <label htmlFor="notes">Anything else we should know?</label>
              <textarea
                id="notes"
                name="notes"
                placeholder="Skills, team context or hiring requirements"
                value={form.notes}
                onChange={update('notes')}
              />
            </motion.div>

            <div className="honeypot" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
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
              {status === 'submitting' ? 'Sending…' : 'Discuss your hiring needs'}
              <ArrowUpRight />
            </motion.button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
