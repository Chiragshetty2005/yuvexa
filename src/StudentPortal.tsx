import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from './lib/motion'
import {
  ArrowUpRight,
  BookmarkIcon,
  CheckIcon,
  CloseIcon,
  MenuIcon,
  PlayIcon,
} from './components/Icons'
import {
  clearStudentSession,
  readStudentSession,
  type StudentSession,
} from './lib/studentSession'
import {
  COURSES,
  getCourse,
  getCourseProgress,
  getNextLesson,
  type Course,
} from './lib/courses'
import {
  createTask,
  enrollInCourse,
  readEnrollments,
  readTasks,
  saveTasks,
  toggleLessonComplete,
  type Enrollment,
  type StudentTask,
  type TodoGroup,
} from './lib/portalStore'
import CourseView from './portal/CourseView'
import CoursesView from './portal/CoursesView'
import PaymentView from './portal/PaymentView'
import PracticeView from './portal/PracticeView'
import ProfileDrawer from './portal/ProfileDrawer'
import TodosView from './portal/TodosView'

type View =
  | 'overview'
  | 'course'
  | 'courses'
  | 'practice'
  | 'todos'
  | 'opportunities'
  | 'mentor'
  | 'payment'
type OpportunityType = 'Internship' | 'Graduate role' | 'Live brief'
type Opportunity = {
  id: string
  company: string
  mark: string
  role: string
  location: string
  type: OpportunityType
  stipend: string
  deadline: string
  tags: string[]
  summary: string
  responsibilities: string[]
}
type ThreadMessage = { id: string; from: 'mentor' | 'student'; text: string; time: string }

const VIEW_LABELS: Record<View, string> = {
  overview: 'Overview',
  course: 'My course',
  courses: 'Courses',
  practice: 'Practice',
  todos: 'To-do',
  opportunities: 'Opportunities',
  mentor: 'Mentor studio',
  payment: 'Checkout',
}

const opportunities: Opportunity[] = [
  {
    id: 'northstar',
    company: 'Northstar Labs',
    mark: 'N',
    role: 'Security Analyst Intern',
    location: 'Bengaluru / Hybrid',
    type: 'Internship',
    stipend: '₹35,000 / month',
    deadline: '12 Dec',
    tags: ['SOC', 'Linux', 'SIEM'],
    summary:
      'Join a six-month security operations team and work alongside analysts investigating live alerts, tuning detections and documenting incidents.',
    responsibilities: [
      'Triage alerts across SIEM and EDR tools',
      'Write clear investigation notes for the response team',
      'Help tune detections using real incident feedback',
    ],
  },
  {
    id: 'fieldnote',
    company: 'Fieldnote',
    mark: 'F',
    role: 'Data Analyst Graduate Programme',
    location: 'Remote / India',
    type: 'Graduate role',
    stipend: '₹8–10 LPA',
    deadline: '18 Dec',
    tags: ['SQL', 'Python', 'Storytelling'],
    summary:
      'A twelve-month graduate programme for analysts who like turning messy data into decisions people can act on.',
    responsibilities: [
      'Build dashboards for product and growth teams',
      'Run exploratory analysis on customer behaviour',
      'Present findings in a weekly insight review',
    ],
  },
  {
    id: 'cinder',
    company: 'Cinder',
    mark: 'C',
    role: 'Product Intern — Discovery',
    location: 'Mumbai / Hybrid',
    type: 'Internship',
    stipend: '₹30,000 / month',
    deadline: '15 Dec',
    tags: ['Research', 'Product', 'Figma'],
    summary:
      'Work with the product team to understand what users actually need, then turn those findings into crisp product decisions.',
    responsibilities: [
      'Run customer interviews and synthesis sessions',
      'Map current journeys and friction points',
      'Prepare lightweight prototypes for testing',
    ],
  },
  {
    id: 'trace',
    company: 'Yuvexa Studio',
    mark: 'Y',
    role: 'Live brief: Trace the intrusion',
    location: 'Remote',
    type: 'Live brief',
    stipend: 'Portfolio credit',
    deadline: '05 Dec',
    tags: ['Investigation', 'SIEM', 'Evidence'],
    summary:
      'A four-day investigation brief. Follow the signal, document your reasoning and produce an incident summary for a simulated response team.',
    responsibilities: [
      'Investigate a multi-stage network incident',
      'Document hypotheses and evidence as you go',
      'Submit a one-page decision-ready summary',
    ],
  },
  {
    id: 'monsoon',
    company: 'Monsoon Health',
    mark: 'M',
    role: 'Junior Business Analyst',
    location: 'Bengaluru / On-site',
    type: 'Graduate role',
    stipend: '₹7–9 LPA',
    deadline: '22 Dec',
    tags: ['Operations', 'Excel', 'Analytics'],
    summary:
      'Help the operations team understand where time is leaking, what patients need and which improvements are worth building first.',
    responsibilities: [
      'Maintain weekly operational reporting',
      'Work with clinic teams to map process gaps',
      'Translate findings into simple recommendations',
    ],
  },
  {
    id: 'arc',
    company: 'Arc & Co.',
    mark: 'A',
    role: 'Growth Associate',
    location: 'Remote',
    type: 'Graduate role',
    stipend: '₹6–8 LPA',
    deadline: '28 Dec',
    tags: ['Content', 'Experiments', 'CRM'],
    summary:
      'A hands-on growth role for someone who likes testing ideas, reading the numbers and writing the story that makes people care.',
    responsibilities: [
      'Run small experiments across channels',
      'Build and maintain campaign reporting',
      'Write copy for launches and lifecycle moments',
    ],
  },
]

const initialThread: ThreadMessage[] = [
  {
    id: 'm1',
    from: 'mentor',
    text: 'Your triage write-up was sharp. You got to the decision quickly, which is exactly what a response lead needs from you.',
    time: 'Mon 09:14',
  },
  {
    id: 'm2',
    from: 'student',
    text: 'That helps. I am still unsure how much context to include before the recommendation. I do not want to bury the point.',
    time: 'Mon 11:02',
  },
  {
    id: 'm3',
    from: 'mentor',
    text: 'Lead with the decision, then give me three pieces of evidence that made it safe. Everything else is appendix material.',
    time: 'Mon 12:40',
  },
]

export default function StudentPortal() {
  const [view, setView] = useState<View>('overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [saved, setSaved] = useState<string[]>(['northstar'])
  const [filter, setFilter] = useState<'All' | OpportunityType>('All')
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null)
  const [thread, setThread] = useState<ThreadMessage[]>(initialThread)
  const [message, setMessage] = useState('')
  const [booked, setBooked] = useState(false)
  const [toast, setToast] = useState('')
  const [session] = useState<StudentSession | null>(() => readStudentSession())
  const email = session?.email ?? 'ananya@college.edu'
  const [enrollments, setEnrollments] = useState<Enrollment[]>(() =>
    readEnrollments(email, session?.domain),
  )
  const [tasks, setTasks] = useState<StudentTask[]>(() => readTasks(email))
  const [activeCourseId, setActiveCourseId] = useState('')
  const [courseOrigin, setCourseOrigin] = useState<'dashboard' | 'courses'>('dashboard')
  const [checkoutCourseId, setCheckoutCourseId] = useState<string | null>(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [purchaseSuccess, setPurchaseSuccess] = useState(false)
  const closeNavRef = useRef<HTMLButtonElement>(null)

  const fullName = session?.name.trim() || 'Ananya Rao'
  const firstName = fullName.split(/\s+/)[0] || 'Ananya'
  const initials =
    fullName
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'AR'

  const activeCourse =
    getCourse(activeCourseId) ??
    getCourse(enrollments[0]?.courseId ?? '') ??
    COURSES[0]
  const activeEnrollment = enrollments.find(
    (enrollment) => enrollment.courseId === activeCourse.id,
  )
  const activeCompleted = activeEnrollment?.completedLessonIds ?? []
  const activeProgress = getCourseProgress(activeCourse, activeCompleted)
  const nextLesson = getNextLesson(activeCourse, activeCompleted)
  const nextChapter = activeCourse.chapters.find((chapter) =>
    chapter.lessons.some((lesson) => lesson.id === nextLesson?.id),
  )
  const checkoutCourse = checkoutCourseId ? getCourse(checkoutCourseId) : undefined
  const dashboardTasks = tasks.slice(0, 4)
  const dashboardDone = dashboardTasks.filter((task) => task.done).length
  const filteredOpportunities =
    filter === 'All'
      ? opportunities
      : opportunities.filter((opportunity) => opportunity.type === filter)
  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const navItems: { id: View; label: string; index: string; meta?: string }[] = [
    { id: 'overview', label: 'Overview', index: '01' },
    { id: 'course', label: 'My course', index: '02', meta: `${activeProgress.percent}%` },
    { id: 'courses', label: 'Courses', index: '03', meta: '04' },
    { id: 'practice', label: 'Practice', index: '04', meta: '16' },
    {
      id: 'todos',
      label: 'To-do',
      index: '05',
      meta: String(tasks.filter((task) => !task.done).length).padStart(2, '0'),
    },
    { id: 'opportunities', label: 'Opportunities', index: '06', meta: '06' },
    { id: 'mentor', label: 'Mentor studio', index: '07' },
  ]

  useEffect(() => {
    document.body.classList.add('ps-body')
    return () => document.body.classList.remove('ps-body')
  }, [])

  useEffect(() => {
    saveTasks(email, tasks)
  }, [email, tasks])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!menuOpen) return

    const previousOverflow = document.body.style.overflow
    const focusTimer = window.setTimeout(() => closeNavRef.current?.focus(), 340)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth > 1180) setMenuOpen(false)
    }

    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize)

    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!selectedOpp) return

    const previousOverflow = document.body.style.overflow
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedOpp(null)
    }

    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [selectedOpp])

  const switchView = (nextView: View) => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setView(nextView)
    setMenuOpen(false)
    setProfileOpen(false)
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  const openCourse = (course: Course, origin: 'dashboard' | 'courses') => {
    setActiveCourseId(course.id)
    setCourseOrigin(origin)
    setPurchaseSuccess(false)
    switchView('course')
  }

  const openCheckout = (course: Course) => {
    setCheckoutCourseId(course.id)
    switchView('payment')
  }

  const handlePaid = () => {
    if (!checkoutCourse) return
    const next = enrollInCourse(email, checkoutCourse.id, 'purchase', enrollments)
    setEnrollments(next)
    setActiveCourseId(checkoutCourse.id)
    setCourseOrigin('courses')
    setCheckoutCourseId(null)
    setPurchaseSuccess(true)
    switchView('course')
    setToast(`${checkoutCourse.title} is now in your workspace.`)
  }

  const handleToggleLesson = (courseId: string, lessonId: string) => {
    setEnrollments(toggleLessonComplete(email, enrollments, courseId, lessonId))
  }

  const addTask = (title: string, group: TodoGroup) => {
    setTasks((current) => [createTask(title, group), ...current])
  }

  const deleteTask = (task: StudentTask) => {
    setTasks((current) => current.filter((item) => item.id !== task.id))
  }

  const signOut = () => {
    clearStudentSession()
    window.location.assign('/students/auth/')
  }

  const toggleTask = (task: StudentTask) => {
    setTasks((current) =>
      current.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item)),
    )
    if (!task.done) setToast('Nice. One step closer.')
  }

  const toggleSave = (id: string) => {
    const wasSaved = saved.includes(id)
    setSaved((current) =>
      wasSaved ? current.filter((item) => item !== id) : [...current, id],
    )
    setToast(wasSaved ? 'Removed from saved.' : 'Saved for later.')
  }

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = message.trim()
    if (!text) return

    setThread((current) => [
      ...current,
      { id: `s-${Date.now()}`, from: 'student', text, time: 'Just now' },
    ])
    setMessage('')
    setToast('Message sent to Rhea.')
  }

  const bookSession = () => {
    setBooked((current) => !current)
    setToast(booked ? 'Session released.' : 'Session booked for Fri, 16:30.')
  }

  const applyToRole = () => {
    if (!selectedOpp) return
    setToast(`Application started for ${selectedOpp.role}.`)
    setSelectedOpp(null)
  }

  return (
    <div className="ps-shell">
      <a className="skip-link" href="#portal-main">
        Skip to workspace
      </a>

      <button
        type="button"
        className={`ps-scrim${menuOpen ? ' is-open' : ''}`}
        aria-label="Close navigation"
        onClick={() => setMenuOpen(false)}
        tabIndex={menuOpen ? 0 : -1}
      />

      <aside className={`ps-sidebar${menuOpen ? ' is-open' : ''}`} aria-label="Student portal">
        <div className="ps-sidebar-top">
          <a className="ps-brand" href="/" aria-label="Yuvexa — home">
            <span className="ps-brand-mark" aria-hidden="true">
              <img src="/assets/logo-mark.png" alt="" width="28" height="28" />
            </span>
            <span className="ps-brand-word">YUVEXA</span>
          </a>
          <button
            ref={closeNavRef}
            type="button"
            className="ps-side-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
          >
            <CloseIcon />
          </button>
        </div>

        <p className="ps-edition">
          Student workspace <span>/ 06</span>
        </p>

        <nav id="portal-nav" className="ps-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`ps-nav-item${view === item.id ? ' is-active' : ''}`}
              aria-current={view === item.id ? 'page' : undefined}
              onClick={() => switchView(item.id)}
            >
              <span className="ps-nav-index">{item.index}</span>
              <span className="ps-nav-label">{item.label}</span>
              {item.meta ? <span className="ps-nav-meta">{item.meta}</span> : null}
              <span className="ps-nav-dot" aria-hidden="true" />
            </button>
          ))}
        </nav>

        <div className="ps-sprint">
          <span className="ps-kicker">Active course</span>
          <p>
            {activeCourse.shortTitle} / {nextLesson?.title ?? 'Final project review'}
          </p>
          <div className="ps-sprint-meta">
            <span>{activeProgress.completed} / {activeProgress.total} lessons</span>
            <span>{activeProgress.percent}%</span>
          </div>
          <span className="ps-meter">
            <span style={{ width: `${activeProgress.percent}%` }} />
          </span>
        </div>

        <div className="ps-side-foot">
          <a href="mailto:studio@yuvexa.com">
            Talk to the team
            <ArrowUpRight />
          </a>
          <a
            className="ps-exit"
            href="/students/auth/"
            onClick={() => clearStudentSession()}
          >
            Sign out
          </a>
          <a className="ps-exit" href="/">
            ← Back to yuvexa.com
          </a>
        </div>
      </aside>

      <div className="ps-main">
        <header className="ps-topbar">
          <div className="ps-topbar-left">
            <button
              type="button"
              className="ps-menu"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="portal-nav"
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            >
              <MenuIcon open={menuOpen} />
            </button>
            <p className="ps-crumb">
              <span>Student workspace</span>
              <span className="ps-slash" aria-hidden="true">
                /
              </span>
              <strong>
                {view === 'course'
                  ? activeCourse.shortTitle
                  : VIEW_LABELS[view]}
              </strong>
            </p>
          </div>

          <div className="ps-topbar-right">
            <span className="ps-date">Thu / 03.12.26</span>
            <span className="ps-cohort">
              <i aria-hidden="true" />
              Cohort 06 open
            </span>
            <button
              type="button"
              className="ps-avatar"
              aria-label={`${fullName} — account`}
              title="Account"
              onClick={() => setProfileOpen(true)}
            >
              {initials}
            </button>
          </div>
        </header>

        <main id="portal-main" className="ps-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              className="ps-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
            >
              {view === 'overview' ? (
                <>
                  <div className="ps-overview-top">
                    <span className="ps-kicker">Week 06 / {activeCourse.shortTitle}</span>
                    <span className="ps-demo-tag">
                      {session ? `Signed in / ${session.domain ?? 'Student'}` : 'Demo workspace'}
                    </span>
                  </div>

                  <section className="ps-hero">
                    <div>
                      <h1>
                        {greeting},
                        <br />
                        {firstName}.
                      </h1>
                      <p className="ps-hero-lede">
                        You’re {activeProgress.completed} lessons into {activeCourse.shortTitle}.
                        Next up: {nextLesson?.title ?? 'your final project review'}, then the
                        next live studio.
                      </p>
                      <div className="ps-actions">
                        <button
                          type="button"
                          className="ps-button ps-button--dark"
                          onClick={() => openCourse(activeCourse, 'dashboard')}
                        >
                          Open my course
                          <ArrowUpRight />
                        </button>
                        <button
                          type="button"
                          className="ps-text-link"
                          onClick={() => switchView('practice')}
                        >
                          Practise placement questions
                          <ArrowUpRight />
                        </button>
                      </div>
                    </div>

                    <aside className="ps-progress-card" aria-label="Course progress">
                      <div className="ps-progress-head">
                        <span className="ps-kicker">Course progress</span>
                        <span className="ps-live">
                          <i aria-hidden="true" />
                          Active
                        </span>
                      </div>
                      <p className="ps-progress-value">
                        {activeProgress.percent}<span>%</span>
                      </p>
                      <span className="ps-progress-track">
                        <span style={{ width: `${activeProgress.percent}%` }} />
                      </span>
                      <div className="ps-progress-meta">
                        <span>{activeCourse.shortTitle}</span>
                        <span>{activeProgress.completed} / {activeProgress.total} lessons</span>
                      </div>
                      <p className="ps-progress-note">
                        {nextLesson
                          ? `Next move: ${nextLesson.title}.`
                          : 'Every lesson is complete. Bring the final project to the studio.'}
                      </p>
                    </aside>
                  </section>

                  <section className="pv-taken">
                    <div className="pv-taken-head">
                      <div>
                        <span className="ps-kicker">
                          Course taken / {String(enrollments.length).padStart(2, '0')} in workspace
                        </span>
                        <h2>Your course, in progress.</h2>
                      </div>
                      <button
                        type="button"
                        className="ps-text-link"
                        onClick={() => switchView('courses')}
                      >
                        Browse courses
                        <ArrowUpRight />
                      </button>
                    </div>

                    <div className="pv-taken-card">
                      <button
                        type="button"
                        className="pv-taken-media"
                        onClick={() => openCourse(activeCourse, 'dashboard')}
                        aria-label={`Open ${activeCourse.title}`}
                      >
                        <img
                          src={activeCourse.coverSmall}
                          alt={activeCourse.coverAlt}
                          width="600"
                          height="400"
                        />
                        <span className="pv-taken-percent">{activeProgress.percent}%</span>
                        <span className="pv-taken-play"><PlayIcon /></span>
                      </button>

                      <div className="pv-taken-body">
                        <span className="ps-kicker">
                          {activeCourse.domain} / {activeCourse.format}
                        </span>
                        <h3>{activeCourse.title}</h3>
                        <p>{activeCourse.summary}</p>
                        <div className="pv-taken-meta">
                          <span>{activeProgress.completed} of {activeProgress.total} lessons</span>
                          <span>{activeCourse.rating} rating</span>
                          <span>{activeCourse.hours}</span>
                        </div>
                        <span className="pv-taken-track">
                          <span style={{ width: `${activeProgress.percent}%` }} />
                        </span>
                        <div className="pv-taken-actions">
                          <button
                            type="button"
                            className="ps-button ps-button--dark"
                            onClick={() => openCourse(activeCourse, 'dashboard')}
                          >
                            Continue course
                            <ArrowUpRight />
                          </button>
                          <button
                            type="button"
                            className="ps-text-link"
                            onClick={() => switchView('courses')}
                          >
                            See all {String(enrollments.length).padStart(2, '0')} courses
                            <ArrowUpRight />
                          </button>
                        </div>
                      </div>

                      <aside className="pv-taken-next">
                        <span className="ps-kicker">Up next</span>
                        <strong>{nextLesson?.title ?? 'Final project review'}</strong>
                        <span>
                          {nextChapter
                            ? `Chapter ${nextChapter.index} / ${nextChapter.title}`
                            : 'All chapters complete'}
                        </span>
                        <span>{nextLesson ? `${nextLesson.type} / ${nextLesson.duration}` : 'Studio review'}</span>
                        {activeCourse.liveClasses[0] ? (
                          <div className="pv-taken-live">
                            <span className="ps-kicker">Next live studio</span>
                            <strong>{activeCourse.liveClasses[0].title}</strong>
                            <span>
                              {activeCourse.liveClasses[0].day} / {activeCourse.liveClasses[0].time}
                            </span>
                          </div>
                        ) : null}
                      </aside>
                    </div>
                  </section>

                  <div className="ps-overview-grid">
                    <section className="ps-panel ps-week">
                      <div className="ps-panel-head">
                        <h2>This week</h2>
                        <span>
                          {String(dashboardDone).padStart(2, '0')} / {String(dashboardTasks.length).padStart(2, '0')} done
                        </span>
                      </div>
                      <ul className="ps-task-list">
                        {dashboardTasks.map((task) => (
                          <li key={task.id} className={task.done ? 'is-done' : ''}>
                            <button
                              type="button"
                              className="ps-task-check"
                              aria-pressed={task.done}
                              aria-label={`${task.done ? 'Mark incomplete' : 'Mark complete'}: ${task.title}`}
                              onClick={() => toggleTask(task)}
                            >
                              {task.done ? <CheckIcon /> : null}
                            </button>
                            <span className="ps-task-copy">
                              <strong>{task.title}</strong>
                              <span>{task.meta}</span>
                            </span>
                            <span className="ps-task-arrow" aria-hidden="true">
                              <ArrowUpRight />
                            </span>
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        className="ps-text-link ps-todo-link"
                        onClick={() => switchView('todos')}
                      >
                        Open the full to-do
                        <ArrowUpRight />
                      </button>
                    </section>

                    <aside className="ps-brief-card pv-practice-teaser">
                      <div className="ps-brief-top">
                        <span className="ps-kicker">Placement practice / 16</span>
                        <span className="ps-brief-due">15 min</span>
                      </div>
                      <span className="ps-brief-track">
                        <span>Quant / Logic</span>
                        <span>Verbal / Domain</span>
                      </span>
                      <h2>
                        Practise the
                        <br />
                        questions that
                        <br />
                        matter.
                      </h2>
                      <p>
                        Short sets for placement season, with a clear explanation after every
                        answer. Accuracy first, speed later.
                      </p>
                      <button
                        type="button"
                        className="ps-button ps-button--cream"
                        onClick={() => switchView('practice')}
                      >
                        Start practising
                        <ArrowUpRight />
                      </button>
                    </aside>
                  </div>

                  <div className="ps-overview-bottom">
                    <section className="ps-mentor-note">
                      <span className="ps-kicker">Note from your mentor</span>
                      <blockquote>
                        “Your hypotheses are strong. Now make the evidence do the talking.”
                      </blockquote>
                      <div className="ps-note-foot">
                        <span className="ps-mini-avatar">RM</span>
                        <span className="ps-note-person">
                          <strong>Rhea Menon</strong>
                          <span>Staff Security Engineer</span>
                        </span>
                        <button
                          type="button"
                          className="ps-text-link"
                          onClick={() => switchView('mentor')}
                        >
                          Reply in studio
                          <ArrowUpRight />
                        </button>
                      </div>
                    </section>

                    <section className="ps-calendar-card">
                      <div className="ps-panel-head">
                        <h2>On the calendar</h2>
                        <button
                          type="button"
                          className="ps-text-link"
                          onClick={() => switchView('mentor')}
                        >
                          Open studio
                        </button>
                      </div>
                      <ul className="ps-calendar-list">
                        {activeCourse.liveClasses.slice(0, 3).map((session) => (
                          <li key={session.id}>
                            <span className="ps-cal-date">{session.day}</span>
                            <strong>{session.title}</strong>
                            <span className="ps-cal-time">{session.time}</span>
                          </li>
                        ))}
                        <li>
                          <span className="ps-cal-date">Fri 11</span>
                          <strong>Interview studio</strong>
                          <span className="ps-cal-time">16:30</span>
                        </li>
                      </ul>
                    </section>
                  </div>
                </>
              ) : null}

              {view === 'course' ? (
                <>
                  {purchaseSuccess ? (
                    <div className="pv-purchase-banner" role="status">
                      <span className="pv-purchase-banner-icon"><CheckIcon /></span>
                      <div>
                        <strong>Enrolment complete.</strong>
                        <span>{activeCourse.title} is ready in your workspace.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPurchaseSuccess(false)}
                        aria-label="Dismiss enrolment message"
                      >
                        <CloseIcon />
                      </button>
                    </div>
                  ) : null}
                  <CourseView
                    course={activeCourse}
                    enrollment={activeEnrollment}
                    email={email}
                    backLabel={courseOrigin === 'courses' ? 'All courses' : 'Back to overview'}
                    onBack={() => switchView(courseOrigin === 'courses' ? 'courses' : 'overview')}
                    onBuy={() => openCheckout(activeCourse)}
                    onToggleLesson={(lessonId) =>
                      handleToggleLesson(activeCourse.id, lessonId)
                    }
                    onToast={setToast}
                  />
                </>
              ) : null}

              {view === 'courses' ? (
                <CoursesView
                  enrollments={enrollments}
                  onOpenCourse={(course) => openCourse(course, 'courses')}
                  onBuy={(course) => {
                    setCourseOrigin('courses')
                    openCheckout(course)
                  }}
                />
              ) : null}

              {view === 'practice' ? (
                <PracticeView email={email} onToast={setToast} />
              ) : null}

              {view === 'todos' ? (
                <TodosView
                  tasks={tasks}
                  onToggle={toggleTask}
                  onAdd={addTask}
                  onDelete={deleteTask}
                  onToast={setToast}
                />
              ) : null}

              {view === 'payment' && checkoutCourse ? (
                <PaymentView
                  course={checkoutCourse}
                  session={session}
                  onCancel={() => {
                    setActiveCourseId(checkoutCourse.id)
                    switchView('course')
                  }}
                  onPaid={handlePaid}
                />
              ) : null}

              {view === 'opportunities' ? (
                <>
                  <div className="ps-view-head">
                    <div>
                      <span className="ps-kicker">Opportunities / 06 open</span>
                      <h1>
                        Work worth
                        <br />
                        your next move.
                      </h1>
                    </div>
                    <div className="ps-view-aside">
                      <p>
                        Roles and live briefs from teams who care about what you can do.
                        Save the ones worth a closer look.
                      </p>
                      <span className="ps-saved-count">
                        {String(saved.length).padStart(2, '0')} saved for later
                      </span>
                    </div>
                  </div>

                  <div className="ps-opp-toolbar">
                    <div className="ps-filters" role="group" aria-label="Filter opportunities">
                      {(['All', 'Internship', 'Graduate role', 'Live brief'] as const).map(
                        (option) => (
                          <button
                            key={option}
                            type="button"
                            className={filter === option ? 'is-active' : ''}
                            aria-pressed={filter === option}
                            onClick={() => setFilter(option)}
                          >
                            {option}
                          </button>
                        ),
                      )}
                    </div>
                    <span className="ps-result-count">
                      {String(filteredOpportunities.length).padStart(2, '0')} results
                    </span>
                  </div>

                  <div className="ps-opp-list">
                    {filteredOpportunities.map((opportunity, index) => (
                      <article className="ps-opp" key={opportunity.id}>
                        <button
                          type="button"
                          className="ps-opp-main"
                          onClick={() => setSelectedOpp(opportunity)}
                        >
                          <span className="ps-opp-index">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="ps-opp-mark" aria-hidden="true">
                            {opportunity.mark}
                          </span>
                          <span className="ps-opp-copy">
                            <strong>{opportunity.role}</strong>
                            <span>
                              {opportunity.company} / {opportunity.location}
                            </span>
                          </span>
                          <span className="ps-opp-type">{opportunity.type}</span>
                          <span className="ps-opp-deadline">By {opportunity.deadline}</span>
                          <span className="ps-opp-arrow">
                            <ArrowUpRight />
                          </span>
                        </button>
                        <button
                          type="button"
                          className={`ps-save${saved.includes(opportunity.id) ? ' is-saved' : ''}`}
                          aria-label={`${saved.includes(opportunity.id) ? 'Remove' : 'Save'} ${opportunity.role}`}
                          aria-pressed={saved.includes(opportunity.id)}
                          onClick={() => toggleSave(opportunity.id)}
                        >
                          <BookmarkIcon filled={saved.includes(opportunity.id)} />
                        </button>
                      </article>
                    ))}
                  </div>

                  <div className="ps-opp-foot">
                    <span>New roles are added every Thursday.</span>
                    <button
                      type="button"
                      className="ps-text-link"
                      onClick={() => setToast('Direction check added to your workspace.')}
                    >
                      Not sure where you fit? Take the direction check
                      <ArrowUpRight />
                    </button>
                  </div>
                </>
              ) : null}

              {view === 'mentor' ? (
                <>
                  <div className="ps-view-head ps-view-head--mentor">
                    <div>
                      <span className="ps-kicker">Mentor studio / Rhea Menon</span>
                      <h1>
                        A room full of
                        <br />
                        people who’ve
                        <br />
                        done it.
                      </h1>
                    </div>
                    <div className="ps-view-aside">
                      <p>
                        Bring the messy question. Your mentor has worked the job, hired for it
                        and knows the difference between a good answer and a real one.
                      </p>
                      <span className="ps-saved-count">Next available / Fri 16:30</span>
                    </div>
                  </div>

                  <div className="ps-mentor-layout">
                    <section className="ps-mentor-profile">
                      <div className="ps-portrait" aria-hidden="true">
                        <span>RM</span>
                        <small>Mentor / 06</small>
                      </div>
                      <div className="ps-profile-copy">
                        <span className="ps-kicker">Your mentor / Cyber security</span>
                        <h2>Rhea Menon</h2>
                        <p className="ps-profile-role">Staff Security Engineer / Bengaluru</p>
                        <p className="ps-bio">
                          Rhea has spent eight years in security operations, building detection
                          teams and teaching new analysts how to investigate without guessing.
                        </p>
                        <div className="ps-tags">
                          <span>Incident response</span>
                          <span>Detection engineering</span>
                          <span>Mentor since 2024</span>
                        </div>
                        <button
                          type="button"
                          className="ps-button ps-button--dark"
                          onClick={bookSession}
                        >
                          {booked ? 'Session booked / Fri 16:30' : 'Book a 20-min session'}
                          <ArrowUpRight />
                        </button>
                        <span className="ps-availability">
                          Next available <strong>Fri 16:30</strong> / 20 min
                        </span>
                      </div>
                    </section>

                    <section className="ps-thread-card">
                      <div className="ps-thread-head">
                        <h2>Studio thread</h2>
                        <span>Replies within 24h</span>
                      </div>
                      <div className="ps-thread">
                        {thread.map((item) => (
                          <article
                            className={`ps-message ps-message--${item.from}`}
                            key={item.id}
                          >
                            <div className="ps-message-head">
                              <span>{item.from === 'mentor' ? 'Rhea' : 'You'}</span>
                              <span>{item.time}</span>
                            </div>
                            <p>{item.text}</p>
                          </article>
                        ))}
                      </div>

                      <form className="ps-compose" onSubmit={sendMessage}>
                        <label htmlFor="mentor-message">Ask Rhea something</label>
                        <textarea
                          id="mentor-message"
                          value={message}
                          maxLength={200}
                          placeholder="What are you stuck on?"
                          onChange={(event) => setMessage(event.target.value)}
                        />
                        <div className="ps-compose-foot">
                          <span>{message.length}/200</span>
                          <button
                            type="submit"
                            className="ps-button ps-button--dark"
                            disabled={!message.trim()}
                          >
                            Send message
                            <ArrowUpRight />
                          </button>
                        </div>
                      </form>
                    </section>
                  </div>

                  <div className="ps-studio-strip">
                    <div>
                      <span className="ps-kicker">Open studio / This week</span>
                      <h2>Come with a question.</h2>
                    </div>
                    <div className="ps-studio-slot">
                      <span>Fri 05 / 16:30</span>
                      <strong>Interview stories</strong>
                      <span>Rhea Menon / 45 min</span>
                    </div>
                    <div className="ps-studio-slot">
                      <span>Sat 06 / 11:00</span>
                      <strong>Open studio</strong>
                      <span>Peer review / 90 min</span>
                    </div>
                    <button
                      type="button"
                      className="ps-button ps-button--outline"
                      onClick={() => setToast('Seat reserved for the open studio.')}
                    >
                      Reserve a seat
                      <ArrowUpRight />
                    </button>
                  </div>
                </>
              ) : null}
            </motion.div>
          </AnimatePresence>

          <footer className="ps-footer">
            <span>Yuvexa / Student workspace</span>
            <span>Built for the work ahead.</span>
            <a href="/">
              Back to the site
              <ArrowUpRight />
            </a>
          </footer>
        </main>
      </div>

      <AnimatePresence>
        {selectedOpp ? (
          <>
            <motion.button
              type="button"
              className="ps-drawer-scrim"
              aria-label="Close role details"
              onClick={() => setSelectedOpp(null)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
            <motion.aside
              className="ps-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="role-title"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="ps-drawer-top">
                <span className="ps-kicker">
                  {selectedOpp.type} / {selectedOpp.company}
                </span>
                <button
                  type="button"
                  className="ps-drawer-close"
                  onClick={() => setSelectedOpp(null)}
                  aria-label="Close role details"
                  autoFocus
                >
                  <CloseIcon />
                </button>
              </div>

              <h2 id="role-title">{selectedOpp.role}</h2>
              <p className="ps-drawer-summary">{selectedOpp.summary}</p>

              <div className="ps-drawer-meta">
                <div>
                  <span>Location</span>
                  <strong>{selectedOpp.location}</strong>
                </div>
                <div>
                  <span>Package</span>
                  <strong>{selectedOpp.stipend}</strong>
                </div>
                <div>
                  <span>Apply by</span>
                  <strong>{selectedOpp.deadline}</strong>
                </div>
              </div>

              <div className="ps-drawer-section">
                <span className="ps-kicker">What you’ll do</span>
                <ul>
                  {selectedOpp.responsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="ps-tags ps-drawer-tags">
                {selectedOpp.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              <div className="ps-drawer-actions">
                <button
                  type="button"
                  className="ps-button ps-button--dark"
                  onClick={applyToRole}
                >
                  Apply through Yuvexa
                  <ArrowUpRight />
                </button>
                <button
                  type="button"
                  className={`ps-save ps-save--wide${saved.includes(selectedOpp.id) ? ' is-saved' : ''}`}
                  aria-label={`${saved.includes(selectedOpp.id) ? 'Remove' : 'Save'} ${selectedOpp.role}`}
                  aria-pressed={saved.includes(selectedOpp.id)}
                  onClick={() => toggleSave(selectedOpp.id)}
                >
                  <BookmarkIcon filled={saved.includes(selectedOpp.id)} />
                  {saved.includes(selectedOpp.id) ? 'Saved' : 'Save'}
                </button>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {profileOpen ? (
          <ProfileDrawer
            session={session}
            enrollments={enrollments}
            onClose={() => setProfileOpen(false)}
            onSignOut={signOut}
            onOpenCourse={(courseId) => {
              const course = getCourse(courseId)
              if (course) openCourse(course, 'dashboard')
            }}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {toast ? (
          <motion.div
            className="ps-toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
          >
            <span aria-hidden="true" />
            {toast}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
