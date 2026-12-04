import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from './lib/motion'
import { ArrowUpRight, CheckIcon } from './components/Icons'
import { COURSE_DOMAINS } from './lib/courses'
import {
  displayNameFromEmail,
  findStudentAccount,
  profileFromEmail,
  readStudentSession,
  saveStudentAccount,
  saveStudentSession,
  type StudentProfile,
} from './lib/studentSession'

type Mode = 'signin' | 'create'
type Step = 'profile' | 'access'
type Status = 'idle' | 'working' | 'success'
type Field =
  | 'firstName'
  | 'lastName'
  | 'phone'
  | 'gender'
  | 'stage'
  | 'domain'
  | 'college'
  | 'email'
  | 'password'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const workspaceViews = [
  { index: '01', label: 'Overview' },
  { index: '02', label: 'My course' },
  { index: '03', label: 'Practice' },
  { index: '04', label: 'To-do' },
]

const genders = ['Woman', 'Man', 'Non-binary', 'Prefer not to say']
const stages = ['First year', 'Second year', 'Pre-final year', 'Final year', 'Graduated']

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('signin')
  const [step, setStep] = useState<Step>('profile')
  const [status, setStatus] = useState<Status>('idle')
  const [redirecting, setRedirecting] = useState(() => Boolean(readStudentSession()))
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [gender, setGender] = useState('')
  const [stage, setStage] = useState('')
  const [domain, setDomain] = useState('')
  const [college, setCollege] = useState('')
  const [email, setEmail] = useState(() => readStudentSession()?.email ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [errorField, setErrorField] = useState<Field | null>(null)
  const [note, setNote] = useState('')

  useEffect(() => {
    document.body.classList.add('au-body')
    if (readStudentSession()) {
      setRedirecting(true)
      window.location.replace('/students/')
    }
    return () => document.body.classList.remove('au-body')
  }, [])

  const clearError = () => {
    if (!error) return
    setError('')
    setErrorField(null)
  }

  const focusField = (field: Field) => {
    const element = document.getElementById(`auth-${field}`)
    if (element instanceof HTMLElement) element.focus()
  }

  const fail = (field: Field, message: string) => {
    setErrorField(field)
    setError(message)
    focusField(field)
  }

  const switchMode = (nextMode: Mode) => {
    if (nextMode === mode || status !== 'idle') return
    setMode(nextMode)
    setStep('profile')
    setPassword('')
    setShowPassword(false)
    setError('')
    setErrorField(null)
    setNote('')
  }

  const validateProfileStep = () => {
    if (firstName.trim().length < 2) {
      fail('firstName', 'Tell us your first name.')
      return false
    }
    if (lastName.trim().length < 1) {
      fail('lastName', 'Add your surname.')
      return false
    }
    const phoneDigits = phone.replace(/\D/g, '')
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      fail('phone', 'Add a phone number with 10 to 15 digits.')
      return false
    }
    if (!gender) {
      fail('gender', 'Choose how you would like to be recorded.')
      return false
    }
    if (!stage) {
      fail('stage', 'Tell us where you are in your studies.')
      return false
    }
    return true
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status !== 'idle') return

    const normalizedEmail = email.trim().toLowerCase()

    if (mode === 'create' && step === 'profile') {
      if (!validateProfileStep()) return
      setError('')
      setErrorField(null)
      setStep('access')
      return
    }

    if (!emailPattern.test(normalizedEmail)) {
      fail('email', 'Enter a valid email address.')
      return
    }

    if (password.length < 8) {
      fail('password', 'Your password needs at least 8 characters.')
      return
    }

    if (mode === 'create') {
      if (!domain) {
        fail('domain', 'Choose the domain you want to start in.')
        return
      }
      if (!college.trim()) {
        fail('college', 'Add your college or university.')
        return
      }
    }

    setError('')
    setErrorField(null)
    setNote('')
    setStatus('working')

    await wait(650)

    if (mode === 'signin') {
      const account = findStudentAccount(normalizedEmail)
      const profile =
        account ??
        ({
          ...profileFromEmail(normalizedEmail),
          firstName: displayNameFromEmail(normalizedEmail).split(/\s+/)[0] || 'Student',
        } satisfies StudentProfile)
      saveStudentSession(profile)
    } else {
      const profile: StudentProfile = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        name: `${firstName.trim()} ${lastName.trim()}`.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        gender,
        domain,
        college: college.trim(),
        stage,
        joinedAt: new Date().toISOString(),
      }
      saveStudentAccount(profile)
      saveStudentSession(profile)
    }

    setStatus('success')
    window.setTimeout(() => window.location.assign('/students/'), 700)
  }

  const handleForgotPassword = () => {
    if (status !== 'idle') return

    if (!emailPattern.test(email.trim())) {
      fail('email', 'Enter the email you joined with, then try again.')
      return
    }

    setError('')
    setErrorField(null)
    setNote(`If ${email.trim()} is on our list, a reset link is on its way.`)
  }

  if (redirecting) {
    return (
      <div className="au-redirect" role="status" aria-live="polite">
        <div className="au-redirect-inner">
          <span className="au-brand-word">YUVEXA</span>
          <p>Opening your workspace…</p>
          <span className="au-redirect-meter"><span /></span>
        </div>
      </div>
    )
  }

  const createHead =
    step === 'profile'
      ? {
          overline: 'New student / 01 About you',
          title: 'First, the basics.',
          copy: 'Tell us who you are and how to reach you. This is your student record, not a mailing list.',
        }
      : {
          overline: 'New student / 02 Study & access',
          title: 'Now the work.',
          copy: 'Pick the room you want to start in. Your cohort course, practice room and to-do list will be set up around it.',
        }

  const formKey = mode === 'create' ? `create-${step}` : 'signin'

  return (
    <div className="au-layout">
      <a className="skip-link" href="#auth-main">
        Skip to sign in
      </a>

      <aside className="au-story">
        <header className="au-story-top">
          <a className="au-brand" href="/" aria-label="Yuvexa — home">
            <span className="au-brand-mark" aria-hidden="true">
              <img src="/assets/logo-mark.png" alt="" width="26" height="26" />
            </span>
            <span className="au-brand-word">YUVEXA</span>
          </a>
          <span className="au-edition">Student access / 06</span>
        </header>

        <div className="au-story-body">
          <p className="au-kicker">Student portal / Access</p>
          <h1>
            Pick up
            <br />
            where you
            <br />
            left off.
          </h1>
          <p className="au-story-lede">
            Your course, placement practice, notes and mentor thread are exactly where you
            left them. Sign in and keep building.
          </p>

          <div className="au-story-progress" aria-label="Sample course progress: 68 percent">
            <div className="au-story-progress-head">
              <span>Security operations / Chapter 03</span>
              <strong>68%</strong>
            </div>
            <span className="au-story-meter">
              <span style={{ width: '68%' }} />
            </span>
            <p>Next move / Correlating alerts across sources.</p>
          </div>
        </div>

        <footer className="au-story-foot">
          <div className="au-story-index">
            <span className="au-story-index-label">Inside the workspace</span>
            {workspaceViews.map((view) => (
              <span className="au-story-index-item" key={view.index}>
                <span>{view.index}</span>
                {view.label}
              </span>
            ))}
          </div>
          <div className="au-story-meta">
            <span>Yuvexa / 2026</span>
            <span>Cohort 06</span>
          </div>
        </footer>

        <span className="au-story-ghost" aria-hidden="true">
          06
        </span>
      </aside>

      <main className="au-panel" id="auth-main">
        <header className="au-panel-top">
          <a className="au-back" href="/">
            <span aria-hidden="true">←</span>
            Back to site
          </a>
          <a className="au-help" href="mailto:studio@yuvexa.com">
            Need a hand?
            <span>studio@yuvexa.com</span>
            <ArrowUpRight />
          </a>
        </header>

        <div className="au-form-shell">
          <div className="au-tabs" role="group" aria-label="Account access">
            <button
              type="button"
              className={`au-tab${mode === 'signin' ? ' is-active' : ''}`}
              aria-pressed={mode === 'signin'}
              onClick={() => switchMode('signin')}
            >
              <span>01</span>
              Sign in
            </button>
            <button
              type="button"
              className={`au-tab${mode === 'create' ? ' is-active' : ''}`}
              aria-pressed={mode === 'create'}
              onClick={() => switchMode('create')}
            >
              <span>02</span>
              Create account
            </button>
          </div>

          {mode === 'create' ? (
            <div className="au-steps" aria-label="Create account progress">
              <span className={step === 'profile' ? 'is-active' : step === 'access' ? 'is-done' : ''}>
                <i>01</i>
                About you
              </span>
              <span className={step === 'access' ? 'is-active' : ''}>
                <i>02</i>
                Study & access
              </span>
            </div>
          ) : null}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={formKey}
              className="au-form-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
            >
              <div className="au-form-head">
                <span className="au-overline">
                  {mode === 'signin' ? 'Returning student / Sign in' : createHead.overline}
                </span>
                <h2>{mode === 'signin' ? 'Welcome back.' : createHead.title}</h2>
                <p>
                  {mode === 'signin'
                    ? 'Use the email you joined with. Your course, practice and notes are waiting exactly where you left them.'
                    : createHead.copy}
                </p>
              </div>

              <form className="au-form" onSubmit={handleSubmit} noValidate>
                {mode === 'signin' ? (
                  <>
                    <div className={`au-field${errorField === 'email' ? ' is-error' : ''}`}>
                      <label htmlFor="auth-email">Email address</label>
                      <input
                        id="auth-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@college.edu"
                        required
                        value={email}
                        aria-invalid={errorField === 'email'}
                        aria-describedby={errorField === 'email' ? 'auth-error' : undefined}
                        onChange={(event) => {
                          setEmail(event.target.value)
                          clearError()
                        }}
                      />
                    </div>

                    <div className={`au-field${errorField === 'password' ? ' is-error' : ''}`}>
                      <div className="au-label-row">
                        <label htmlFor="auth-password">Password</label>
                        <button
                          type="button"
                          className="au-reveal"
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword((visible) => !visible)}
                        >
                          {showPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      <input
                        id="auth-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="8+ characters"
                        minLength={8}
                        required
                        value={password}
                        aria-invalid={errorField === 'password'}
                        aria-describedby={
                          errorField === 'password' ? 'auth-error' : 'auth-password-hint'
                        }
                        onChange={(event) => {
                          setPassword(event.target.value)
                          clearError()
                        }}
                      />
                      <div className="au-helper" id="auth-password-hint">
                        <span className={password.length >= 8 ? 'is-valid' : ''}>
                          {password.length >= 8 ? '8+ characters / ready' : 'Use 8+ characters'}
                        </span>
                        <button
                          type="button"
                          className="au-forgot"
                          onClick={handleForgotPassword}
                        >
                          Forgot password?
                        </button>
                      </div>
                    </div>
                  </>
                ) : step === 'profile' ? (
                  <>
                    <div className="au-field-row">
                      <div className={`au-field${errorField === 'firstName' ? ' is-error' : ''}`}>
                        <label htmlFor="auth-firstName">First name</label>
                        <input
                          id="auth-firstName"
                          name="firstName"
                          type="text"
                          autoComplete="given-name"
                          placeholder="Ananya"
                          required
                          value={firstName}
                          aria-invalid={errorField === 'firstName'}
                          aria-describedby={errorField === 'firstName' ? 'auth-error' : undefined}
                          onChange={(event) => {
                            setFirstName(event.target.value)
                            clearError()
                          }}
                        />
                      </div>

                      <div className={`au-field${errorField === 'lastName' ? ' is-error' : ''}`}>
                        <label htmlFor="auth-lastName">Surname</label>
                        <input
                          id="auth-lastName"
                          name="lastName"
                          type="text"
                          autoComplete="family-name"
                          placeholder="Rao"
                          required
                          value={lastName}
                          aria-invalid={errorField === 'lastName'}
                          aria-describedby={errorField === 'lastName' ? 'auth-error' : undefined}
                          onChange={(event) => {
                            setLastName(event.target.value)
                            clearError()
                          }}
                        />
                      </div>
                    </div>

                    <div className={`au-field${errorField === 'phone' ? ' is-error' : ''}`}>
                      <label htmlFor="auth-phone">Phone number</label>
                      <input
                        id="auth-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="+91 98765 43210"
                        required
                        value={phone}
                        aria-invalid={errorField === 'phone'}
                        aria-describedby={errorField === 'phone' ? 'auth-error' : undefined}
                        onChange={(event) => {
                          setPhone(event.target.value)
                          clearError()
                        }}
                      />
                    </div>

                    <div className={`au-field${errorField === 'gender' ? ' is-error' : ''}`}>
                      <span className="au-field-label">Gender</span>
                      <div
                        className="au-choice-row"
                        id="auth-gender"
                        role="radiogroup"
                        aria-label="Gender"
                        tabIndex={-1}
                      >
                        {genders.map((option) => (
                          <button
                            key={option}
                            type="button"
                            role="radio"
                            aria-checked={gender === option}
                            className={`au-choice${gender === option ? ' is-selected' : ''}`}
                            onClick={() => {
                              setGender(option)
                              clearError()
                            }}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className={`au-field${errorField === 'stage' ? ' is-error' : ''}`}>
                      <span className="au-field-label">Current stage</span>
                      <select
                        id="auth-stage"
                        name="stage"
                        value={stage}
                        aria-invalid={errorField === 'stage'}
                        onChange={(event) => {
                          setStage(event.target.value)
                          clearError()
                        }}
                      >
                        <option value="">Where are you now?</option>
                        {stages.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </label>
                  </>
                ) : (
                  <>
                    <label className={`au-field${errorField === 'domain' ? ' is-error' : ''}`}>
                      <span className="au-field-label">Interested domain</span>
                      <select
                        id="auth-domain"
                        name="domain"
                        value={domain}
                        aria-invalid={errorField === 'domain'}
                        onChange={(event) => {
                          setDomain(event.target.value)
                          clearError()
                        }}
                      >
                        <option value="">Choose a starting room</option>
                        {COURSE_DOMAINS.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </label>

                    <div className={`au-field${errorField === 'college' ? ' is-error' : ''}`}>
                      <label htmlFor="auth-college">College or university</label>
                      <input
                        id="auth-college"
                        name="college"
                        type="text"
                        autoComplete="organization"
                        placeholder="Your college"
                        required
                        value={college}
                        aria-invalid={errorField === 'college'}
                        aria-describedby={errorField === 'college' ? 'auth-error' : undefined}
                        onChange={(event) => {
                          setCollege(event.target.value)
                          clearError()
                        }}
                      />
                    </div>

                    <div className={`au-field${errorField === 'email' ? ' is-error' : ''}`}>
                      <label htmlFor="auth-email">Email address</label>
                      <input
                        id="auth-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@college.edu"
                        required
                        value={email}
                        aria-invalid={errorField === 'email'}
                        aria-describedby={errorField === 'email' ? 'auth-error' : undefined}
                        onChange={(event) => {
                          setEmail(event.target.value)
                          clearError()
                        }}
                      />
                    </div>

                    <div className={`au-field${errorField === 'password' ? ' is-error' : ''}`}>
                      <div className="au-label-row">
                        <label htmlFor="auth-password">Password</label>
                        <button
                          type="button"
                          className="au-reveal"
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword((visible) => !visible)}
                        >
                          {showPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      <input
                        id="auth-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="8+ characters"
                        minLength={8}
                        required
                        value={password}
                        aria-invalid={errorField === 'password'}
                        aria-describedby={
                          errorField === 'password' ? 'auth-error' : 'auth-password-hint'
                        }
                        onChange={(event) => {
                          setPassword(event.target.value)
                          clearError()
                        }}
                      />
                      <div className="au-helper" id="auth-password-hint">
                        <span className={password.length >= 8 ? 'is-valid' : ''}>
                          {password.length >= 8 ? '8+ characters / ready' : 'Use 8+ characters'}
                        </span>
                        <span>Stored in this browser only</span>
                      </div>
                    </div>
                  </>
                )}

                {error ? (
                  <p className="au-message au-message--error" id="auth-error" role="alert">
                    {error}
                  </p>
                ) : null}

                {note ? (
                  <p className="au-message au-message--note" role="status">
                    {note}
                  </p>
                ) : null}

                <button
                  type="submit"
                  className={`au-submit${status === 'success' ? ' is-success' : ''}`}
                  disabled={status !== 'idle'}
                >
                  <span>
                    {status === 'working'
                      ? 'Checking access…'
                      : status === 'success'
                        ? 'Opening your workspace…'
                        : mode === 'signin'
                          ? 'Enter workspace'
                          : step === 'profile'
                            ? 'Continue'
                            : 'Create my workspace'}
                  </span>
                  {status === 'success' ? <CheckIcon /> : <ArrowUpRight />}
                </button>

                {mode === 'create' && step === 'access' ? (
                  <button
                    type="button"
                    className="au-step-back"
                    onClick={() => {
                      setStep('profile')
                      setError('')
                      setErrorField(null)
                    }}
                  >
                    <span aria-hidden="true">←</span>
                    Back to about you
                  </button>
                ) : null}
              </form>

              <p className="au-switch">
                {mode === 'signin' ? 'New to Yuvexa?' : 'Already have access?'}{' '}
                <button
                  type="button"
                  onClick={() => switchMode(mode === 'signin' ? 'create' : 'signin')}
                >
                  {mode === 'signin' ? 'Create an account' : 'Sign in'}
                </button>
              </p>

              <p className="au-demo">
                Demo access. Any valid email and an 8+ character password works. Accounts
                and progress stay in this browser.
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <footer className="au-panel-foot">
          <span>Nothing leaves this browser / Demo build</span>
          <a href="/students/">
            Open demo workspace
            <ArrowUpRight />
          </a>
        </footer>
      </main>
    </div>
  )
}
