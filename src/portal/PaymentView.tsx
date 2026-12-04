import { useState, type FormEvent } from 'react'
import {
  ArrowLeftIcon,
  CardIcon,
  CheckIcon,
  ClockIcon,
  LockIcon,
} from '../components/Icons'
import type { Course } from '../lib/courses'
import type { StudentSession } from '../lib/studentSession'

type PaymentMethod = 'card' | 'upi'
type PaymentStatus = 'idle' | 'working' | 'success'

type PaymentViewProps = {
  course: Course
  session: StudentSession | null
  onCancel: () => void
  onPaid: () => void
}

function formatPrice(value: number) {
  return `₹${value.toLocaleString('en-IN')}`
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, '')
}

function formatCard(value: string) {
  return digitsOnly(value).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(value: string) {
  const digits = digitsOnly(value).slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export default function PaymentView({
  course,
  session,
  onCancel,
  onPaid,
}: PaymentViewProps) {
  const [method, setMethod] = useState<PaymentMethod>('card')
  const [status, setStatus] = useState<PaymentStatus>('idle')
  const [error, setError] = useState('')
  const [name, setName] = useState(session?.name ?? 'Ananya Rao')
  const [email, setEmail] = useState(session?.email ?? 'ananya@college.edu')
  const [phone, setPhone] = useState(session?.phone ?? '')
  const [cardName, setCardName] = useState(session?.name ?? 'Ananya Rao')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvc, setCvc] = useState('')
  const [upi, setUpi] = useState('')

  const discount = course.originalPrice - course.price

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status !== 'idle') return

    if (name.trim().length < 2) {
      setError('Add the name on the enrolment.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Add a valid email for the receipt.')
      return
    }
    if (digitsOnly(phone).length < 10) {
      setError('Add a phone number with at least 10 digits.')
      return
    }

    if (method === 'card') {
      if (cardName.trim().length < 2) {
        setError('Add the name printed on the card.')
        return
      }
      if (digitsOnly(cardNumber).length !== 16) {
        setError('Use a 16-digit card number for the demo.')
        return
      }
      const [month, year] = expiry.split('/')
      if (!month || !year || Number(month) < 1 || Number(month) > 12 || year.length !== 2) {
        setError('Use an expiry in MM/YY format.')
        return
      }
      if (!/^\d{3,4}$/.test(cvc)) {
        setError('Add a 3 or 4 digit CVC.')
        return
      }
    } else if (!/^[\w.-]+@[\w.-]+$/.test(upi.trim())) {
      setError('Add a UPI ID such as name@bank.')
      return
    }

    setError('')
    setStatus('working')
    await new Promise((resolve) => window.setTimeout(resolve, 1100))
    setStatus('success')
    window.setTimeout(onPaid, 1300)
  }

  if (status === 'success') {
    return (
      <div className="pv-payment pv-payment--success">
        <div className="pv-payment-success">
          <span className="pv-success-mark"><CheckIcon /></span>
          <span className="ps-kicker">Payment complete / Demo</span>
          <h1>You’re in.<br />Let’s get to work.</h1>
          <p>
            {course.title} is now in your workspace. Your first chapter, live studio and
            notes are ready when you are.
          </p>
          <span className="pv-success-meta">Opening your course…</span>
        </div>
      </div>
    )
  }

  return (
    <div className="pv-payment">
      <button type="button" className="pc-back" onClick={onCancel}>
        <ArrowLeftIcon />
        Back to course
      </button>

      <header className="pv-payment-head">
        <div>
          <span className="ps-kicker">Checkout / Secure demo</span>
          <h1>Complete your<br />enrolment.</h1>
        </div>
        <p>
          One payment gives you the full course: every chapter, the live studio calendar,
          the recording library and a personal notebook.
        </p>
      </header>

      <div className="pv-payment-layout">
        <form className="pv-payment-form" onSubmit={submit} noValidate>
          <section className="pv-form-section">
            <div className="pv-form-section-head">
              <span>01</span>
              <h2>Student details</h2>
            </div>
            <div className="pv-form-grid">
              <label className="pv-field">
                <span>Full name</span>
                <input
                  type="text"
                  value={name}
                  autoComplete="name"
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your full name"
                />
              </label>
              <label className="pv-field">
                <span>Email for the receipt</span>
                <input
                  type="email"
                  value={email}
                  autoComplete="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@college.edu"
                />
              </label>
              <label className="pv-field pv-field--full">
                <span>Phone number</span>
                <input
                  type="tel"
                  value={phone}
                  autoComplete="tel"
                  inputMode="tel"
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+91 98765 43210"
                />
              </label>
            </div>
          </section>

          <section className="pv-form-section">
            <div className="pv-form-section-head">
              <span>02</span>
              <h2>Payment method</h2>
            </div>

            <div className="pv-method-tabs" role="group" aria-label="Payment method">
              <button
                type="button"
                className={method === 'card' ? 'is-active' : ''}
                aria-pressed={method === 'card'}
                onClick={() => setMethod('card')}
              >
                <CardIcon />
                Card
              </button>
              <button
                type="button"
                className={method === 'upi' ? 'is-active' : ''}
                aria-pressed={method === 'upi'}
                onClick={() => setMethod('upi')}
              >
                <span className="pv-upi-mark">UPI</span>
                UPI
              </button>
            </div>

            {method === 'card' ? (
              <div className="pv-form-grid">
                <label className="pv-field pv-field--full">
                  <span>Name on card</span>
                  <input
                    type="text"
                    value={cardName}
                    autoComplete="cc-name"
                    onChange={(event) => setCardName(event.target.value)}
                    placeholder="Name as printed"
                  />
                </label>
                <label className="pv-field pv-field--full">
                  <span>Card number</span>
                  <input
                    type="text"
                    value={cardNumber}
                    autoComplete="cc-number"
                    inputMode="numeric"
                    onChange={(event) => setCardNumber(formatCard(event.target.value))}
                    placeholder="4242 4242 4242 4242"
                  />
                </label>
                <label className="pv-field">
                  <span>Expiry</span>
                  <input
                    type="text"
                    value={expiry}
                    autoComplete="cc-exp"
                    inputMode="numeric"
                    onChange={(event) => setExpiry(formatExpiry(event.target.value))}
                    placeholder="MM/YY"
                  />
                </label>
                <label className="pv-field">
                  <span>CVC</span>
                  <input
                    type="text"
                    value={cvc}
                    autoComplete="cc-csc"
                    inputMode="numeric"
                    onChange={(event) => setCvc(digitsOnly(event.target.value).slice(0, 4))}
                    placeholder="123"
                  />
                </label>
              </div>
            ) : (
              <div className="pv-form-grid">
                <label className="pv-field pv-field--full">
                  <span>UPI ID</span>
                  <input
                    type="text"
                    value={upi}
                    autoComplete="off"
                    onChange={(event) => setUpi(event.target.value)}
                    placeholder="yourname@bank"
                  />
                </label>
                <p className="pv-upi-note">
                  A collect request will appear in your UPI app. This demo does not send a
                  real request.
                </p>
              </div>
            )}

            <p className="pv-demo-note">
              <LockIcon />
              Test checkout only. No card details are stored and no money moves.
            </p>
          </section>

          {error ? <p className="pv-payment-error" role="alert">{error}</p> : null}

          <button type="submit" className="ps-button ps-button--dark pv-pay-button" disabled={status !== 'idle'}>
            {status === 'working' ? 'Processing…' : `Pay ${formatPrice(course.price)}`}
            {status === 'working' ? <ClockIcon /> : <LockIcon />}
          </button>
        </form>

        <aside className="pv-order">
          <span className="ps-kicker">Order summary</span>
          <div className="pv-order-course">
            <img src={course.coverSmall} alt="" width="600" height="400" />
            <div>
              <span>{course.domain}</span>
              <h2>{course.title}</h2>
              <p>{course.instructor.name} / {course.format}</p>
            </div>
          </div>

          <div className="pv-order-lines">
            <div><span>Course price</span><span>{formatPrice(course.originalPrice)}</span></div>
            <div><span>Cohort discount</span><span>−{formatPrice(discount)}</span></div>
            <div><span>Platform fee</span><span>Included</span></div>
          </div>

          <div className="pv-order-total">
            <span>Total today</span>
            <strong>{formatPrice(course.price)}</strong>
          </div>

          <ul className="pv-order-includes">
            <li><CheckIcon /> 15 guided lessons</li>
            <li><CheckIcon /> 3 live studio sessions</li>
            <li><CheckIcon /> Recordings and course notes</li>
            <li><CheckIcon /> Mentor feedback on the final project</li>
          </ul>

          <p className="pv-order-note">
            <LockIcon />
            Secure demo checkout. Your workspace unlocks immediately after payment.
          </p>
        </aside>
      </div>
    </div>
  )
}
