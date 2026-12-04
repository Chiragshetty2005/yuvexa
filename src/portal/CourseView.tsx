import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from '../lib/motion'
import {
  ArrowLeftIcon,
  ArrowUpRight,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  DownloadIcon,
  NoteIcon,
  PauseIcon,
  PlayIcon,
} from '../components/Icons'
import {
  getCourseProgress,
  getNextLesson,
  type Course,
  type CourseChapter,
  type CourseNote,
  type CourseLesson,
  type Recording,
} from '../lib/courses'
import type { Enrollment } from '../lib/portalStore'
import { readPersonalNotes, savePersonalNote } from '../lib/portalStore'

type CourseTab = 'curriculum' | 'live' | 'recordings' | 'notes'

type CourseViewProps = {
  course: Course
  enrollment?: Enrollment
  email: string
  backLabel: string
  onBack: () => void
  onBuy: () => void
  onToggleLesson: (lessonId: string) => void
  onToast: (message: string) => void
}

const TAB_LABELS: Record<CourseTab, string> = {
  curriculum: 'Curriculum',
  live: 'Live classes',
  recordings: 'Recordings',
  notes: 'Notes',
}

const EMPTY_COMPLETED: string[] = []

function formatPrice(value: number) {
  return `₹${value.toLocaleString('en-IN')}`
}

function chapterComplete(chapter: CourseChapter, completed: string[]) {
  return chapter.lessons.every((lesson) => completed.includes(lesson.id))
}

export default function CourseView({
  course,
  enrollment,
  email,
  backLabel,
  onBack,
  onBuy,
  onToggleLesson,
  onToast,
}: CourseViewProps) {
  const completed = enrollment?.completedLessonIds ?? EMPTY_COMPLETED
  const progress = getCourseProgress(course, completed)
  const nextLesson = getNextLesson(course, completed)
  const isEnrolled = Boolean(enrollment)
  const [tab, setTab] = useState<CourseTab>('curriculum')
  const [openChapter, setOpenChapter] = useState<string | null>(() => {
    const active = course.chapters.find(
      (chapter) => !chapterComplete(chapter, completed),
    )
    return active?.id ?? course.chapters[0]?.id ?? null
  })
  const [recording, setRecording] = useState<Recording | null>(null)
  const [note, setNote] = useState<CourseNote | null>(null)
  const [playing, setPlaying] = useState(false)
  const [playerProgress, setPlayerProgress] = useState(0)
  const [personalNote, setPersonalNote] = useState(
    () => readPersonalNotes(email)[course.id] ?? '',
  )
  const [noteSaved, setNoteSaved] = useState(false)

  const nextLive = course.liveClasses[0]
  const joined = useMemo(() => new Set(completed), [completed])

  useEffect(() => {
    setOpenChapter(() => {
      const active = course.chapters.find((chapter) => !chapterComplete(chapter, completed))
      return active?.id ?? course.chapters[0]?.id ?? null
    })
  }, [course, completed])

  useEffect(() => {
    if (!recording) {
      setPlaying(false)
      setPlayerProgress(0)
      return
    }

    setPlaying(true)
    setPlayerProgress(8)
  }, [recording])

  useEffect(() => {
    if (!recording || !playing) return
    const timer = window.setInterval(() => {
      setPlayerProgress((value) => {
        if (value >= 100) {
          setPlaying(false)
          return 100
        }
        return Math.min(100, value + 1.2)
      })
    }, 320)
    return () => window.clearInterval(timer)
  }, [recording, playing])

  useEffect(() => {
    if (!recording && !note) return
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setRecording(null)
        setNote(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = original
      window.removeEventListener('keydown', onKey)
    }
  }, [recording, note])

  useEffect(() => {
    setPersonalNote(readPersonalNotes(email)[course.id] ?? '')
    setNoteSaved(false)
  }, [course.id, email])

  const saveNote = () => {
    savePersonalNote(email, course.id, personalNote)
    setNoteSaved(true)
    onToast('Your notes are saved in this browser.')
  }

  const downloadNote = (selected: CourseNote) => {
    const blob = new Blob([selected.body], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${selected.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`
    anchor.click()
    URL.revokeObjectURL(url)
    onToast('Note downloaded.')
  }

  const markLesson = (lesson: CourseLesson) => {
    if (!isEnrolled) return
    onToggleLesson(lesson.id)
    onToast(
      joined.has(lesson.id)
        ? `“${lesson.title}” marked as not started.`
        : `“${lesson.title}” marked complete.`,
    )
  }

  return (
    <div className="pc-page">
      <button type="button" className="pc-back" onClick={onBack}>
        <ArrowLeftIcon />
        {backLabel}
      </button>

      <section className="pc-hero">
        <div className="pc-hero-copy">
          <span className="ps-kicker">{course.eyebrow}</span>
          <h1>{course.title}</h1>
          <p className="pc-hero-lede">{course.summary}</p>

          <div className="pc-hero-meta">
            <span>
              <strong>{course.rating}</strong> / {course.reviews} reviews
            </span>
            <span>{course.learners.toLocaleString('en-IN')} learners</span>
            <span>{course.hours}</span>
            <span>{course.level}</span>
          </div>

          <div className="pc-hero-instructor">
            <span className="pc-avatar">{course.instructor.initials}</span>
            <span>
              <strong>{course.instructor.name}</strong>
              <small>{course.instructor.role}</small>
            </span>
          </div>

          <div className="pc-hero-actions">
            {isEnrolled ? (
              <button
                type="button"
                className="ps-button ps-button--dark"
                onClick={() => setTab('curriculum')}
              >
                Continue learning
                <ArrowUpRight />
              </button>
            ) : (
              <button type="button" className="ps-button ps-button--dark" onClick={onBuy}>
                Enrol for {formatPrice(course.price)}
                <ArrowUpRight />
              </button>
            )}
            <button
              type="button"
              className="ps-text-link"
              onClick={() => setTab('curriculum')}
            >
              See the curriculum
              <ArrowUpRight />
            </button>
          </div>
        </div>

        <figure className="pc-hero-media">
          <img
            src={course.cover}
            srcSet={`${course.coverSmall} 600w, ${course.cover} 1200w`}
            sizes="(max-width: 760px) 100vw, 40vw"
            alt={course.coverAlt}
            width="1200"
            height="800"
          />
          <figcaption>
            <span>{course.format}</span>
            {isEnrolled ? (
              <span className="pc-media-progress">{progress.percent}% complete</span>
            ) : (
              <span>{course.chapters.length} chapters / {course.recordings.length} recordings</span>
            )}
          </figcaption>
        </figure>
      </section>

      <div className="pc-tabs" role="tablist" aria-label={`${course.title} sections`}>
        {(Object.keys(TAB_LABELS) as CourseTab[]).map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            className={`pc-tab${tab === item ? ' is-active' : ''}`}
            onClick={() => setTab(item)}
          >
            {TAB_LABELS[item]}
            <span>
              {item === 'curriculum'
                ? course.chapters.length
                : item === 'live'
                  ? course.liveClasses.length
                  : item === 'recordings'
                    ? course.recordings.length
                    : course.notes.length + 1}
            </span>
          </button>
        ))}
      </div>

      {tab === 'curriculum' ? (
        <div className="pc-curriculum">
          <div className="pc-curriculum-main">
            <section className="pc-outcomes">
              <span className="ps-kicker">What you’ll walk away with</span>
              <ul>
                {course.outcomes.map((outcome) => (
                  <li key={outcome}>
                    <CheckIcon />
                    {outcome}
                  </li>
                ))}
              </ul>
            </section>

            <div className="pc-chapters">
              {course.chapters.map((chapter) => {
                const done = chapter.lessons.filter((lesson) => joined.has(lesson.id)).length
                const complete = done === chapter.lessons.length
                const active = !complete && chapter.lessons.some((lesson) => lesson.id === nextLesson?.id)
                const isOpen = openChapter === chapter.id
                return (
                  <section className={`pc-chapter${complete ? ' is-complete' : ''}`} key={chapter.id}>
                    <button
                      type="button"
                      className="pc-chapter-head"
                      aria-expanded={isOpen}
                      onClick={() => setOpenChapter(isOpen ? null : chapter.id)}
                    >
                      <span className="pc-chapter-index">{chapter.index}</span>
                      <span className="pc-chapter-copy">
                        <strong>{chapter.title}</strong>
                        <span>
                          {chapter.lessons.length} lessons / {done} complete
                        </span>
                      </span>
                      <span className={`pc-chapter-state${active ? ' is-active' : ''}`}>
                        {complete ? 'Complete' : active ? 'In progress' : 'Up next'}
                      </span>
                      <span className="pc-chapter-plus" aria-hidden="true" />
                    </button>

                    {isOpen ? (
                      <div className="pc-chapter-body">
                        <p>{chapter.summary}</p>
                        <ul className="pc-lessons">
                          {chapter.lessons.map((lesson) => {
                            const lessonDone = joined.has(lesson.id)
                            const isNext = lesson.id === nextLesson?.id
                            return (
                              <li
                                key={lesson.id}
                                className={`${lessonDone ? 'is-done' : ''}${isNext ? ' is-current' : ''}`}
                              >
                                <button
                                  type="button"
                                  className="pc-lesson-check"
                                  aria-pressed={lessonDone}
                                  aria-label={`${lessonDone ? 'Mark not started' : 'Mark complete'}: ${lesson.title}`}
                                  onClick={() => markLesson(lesson)}
                                  disabled={!isEnrolled}
                                  title={isEnrolled ? undefined : 'Enrol to track your progress'}
                                >
                                  {lessonDone ? <CheckIcon /> : null}
                                </button>
                                <span className="pc-lesson-copy">
                                  <strong>{lesson.title}</strong>
                                  <span>
                                    {lesson.type} / {lesson.duration}
                                  </span>
                                </span>
                                {isNext && isEnrolled ? (
                                  <span className="pc-lesson-next">Next up</span>
                                ) : (
                                  <span className="pc-lesson-state">
                                    {lessonDone ? 'Done' : lesson.type}
                                  </span>
                                )}
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    ) : null}
                  </section>
                )
              })}
            </div>
          </div>

          <aside className="pc-side">
            {isEnrolled ? (
              <section className="pc-progress-card">
                <span className="ps-kicker">Your progress</span>
                <p className="pc-progress-value">
                  {progress.percent}
                  <span>%</span>
                </p>
                <span className="pc-progress-track">
                  <span style={{ width: `${progress.percent}%` }} />
                </span>
                <div className="pc-progress-meta">
                  <span>{progress.completed} of {progress.total} lessons</span>
                  <span>{course.chapters.length} chapters</span>
                </div>
                <p className="pc-progress-next">
                  {nextLesson ? `Next: ${nextLesson.title}` : 'You have finished every lesson.'}
                </p>
              </section>
            ) : (
              <section className="pc-price-card">
                <span className="ps-kicker">Full course access</span>
                <p className="pc-price">
                  {formatPrice(course.price)}
                  <span>{formatPrice(course.originalPrice)}</span>
                </p>
                <p className="pc-price-note">
                  One payment. Lifetime access, live studios, recordings and notes.
                </p>
                <ul>
                  <li>15 guided lessons</li>
                  <li>3 live studio sessions</li>
                  <li>Recording library + notes</li>
                  <li>Mentor feedback on the final project</li>
                </ul>
                <button type="button" className="ps-button ps-button--dark" onClick={onBuy}>
                  Enrol now
                  <ArrowUpRight />
                </button>
                <small>Demo checkout. No money moves.</small>
              </section>
            )}

            {nextLive ? (
              <section className="pc-live-card">
                <span className="ps-kicker">Next live studio</span>
                <div className="pc-live-status">
                  <i aria-hidden="true" />
                  {nextLive.status === 'live' ? 'Live today' : 'Upcoming'}
                </div>
                <h2>{nextLive.title}</h2>
                <p>
                  {nextLive.day} / {nextLive.time} / {nextLive.duration}
                </p>
                <button
                  type="button"
                  className="ps-button ps-button--cream"
                  onClick={() => onToast('Live room opened. Say hello to the room.')}
                >
                  Join live room
                  <ArrowUpRight />
                </button>
              </section>
            ) : null}

            <section className="pc-instructor-card">
              <span className="ps-kicker">Your studio lead</span>
              <div className="pc-instructor">
                <span className="pc-avatar pc-avatar--large">{course.instructor.initials}</span>
                <span>
                  <strong>{course.instructor.name}</strong>
                  <small>{course.instructor.role}</small>
                </span>
              </div>
              <p>
                Bring a real question to the live room. The work gets better when someone
                else can see it.
              </p>
              <button
                type="button"
                className="ps-text-link"
                onClick={() => onToast('Mentor studio is open from the sidebar.')}
              >
                Ask a question
                <ArrowUpRight />
              </button>
            </section>
          </aside>
        </div>
      ) : null}

      {tab === 'live' ? (
        <div className="pc-live-layout">
          <section className="pc-live-main">
            <div className="pc-live-main-top">
              <span className="ps-kicker">In the room / This week</span>
              <span className="pc-live-badge">
                <i aria-hidden="true" />
                Live room open
              </span>
            </div>
            <h2>Come with a question.<br />Leave with a next move.</h2>
            <p>
              Live studios are working sessions, not lectures. Bring the alert, query or
              prototype you are stuck on and we will work through it together.
            </p>
            <div className="pc-live-main-meta">
              <span><CalendarIcon /> {nextLive.day}</span>
              <span><ClockIcon /> {nextLive.time} / {nextLive.duration}</span>
              <span>{nextLive.host}</span>
            </div>
            <div className="pc-live-actions">
              <button
                type="button"
                className="ps-button ps-button--cream"
                onClick={() => onToast('Live room opened. Your mic is off by default.')}
              >
                Join live room
                <ArrowUpRight />
              </button>
              <button
                type="button"
                className="ps-button ps-button--outline"
                onClick={() => onToast('Reminder set for the live studio.')}
              >
                Set a reminder
              </button>
            </div>
          </section>

          <aside className="pc-live-aside">
            <span className="ps-kicker">Upcoming</span>
            <div className="pc-live-list">
              {course.liveClasses.map((session) => (
                <article key={session.id}>
                  <span className={`pc-live-dot${session.status === 'live' ? ' is-live' : ''}`} />
                  <div>
                    <strong>{session.title}</strong>
                    <span>{session.day} / {session.time} / {session.duration}</span>
                    <small>{session.chapter}</small>
                  </div>
                </article>
              ))}
            </div>
            <button
              type="button"
              className="ps-text-link"
              onClick={() => setTab('recordings')}
            >
              Watch a past studio
              <ArrowUpRight />
            </button>
          </aside>
        </div>
      ) : null}

      {tab === 'recordings' ? (
        <section className="pc-recordings">
          <div className="pc-section-head">
            <div>
              <span className="ps-kicker">Recording library</span>
              <h2>Missed the room?<br />Take it with you.</h2>
            </div>
            <p>
              Every live studio is recorded and indexed by chapter. Watch the full session,
              pause on the part you need, then bring the question back to the room.
            </p>
          </div>
          <div className="pc-recording-grid">
            {course.recordings.map((item, index) => (
              <button
                type="button"
                className="pc-recording"
                key={item.id}
                onClick={() => setRecording(item)}
              >
                <span className="pc-recording-media">
                  <img src={course.coverSmall} alt="" loading="lazy" width="600" height="400" />
                  <span className="pc-recording-play"><PlayIcon /></span>
                  <span className="pc-recording-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="pc-recording-duration">{item.duration}</span>
                </span>
                <span className="pc-recording-body">
                  <span className="ps-kicker">{item.chapter}</span>
                  <strong>{item.title}</strong>
                  <span>{item.date} / Recorded studio</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {tab === 'notes' ? (
        <section className="pc-notes">
          <div className="pc-section-head">
            <div>
              <span className="ps-kicker">Notes / Frameworks</span>
              <h2>The work,<br />written down.</h2>
            </div>
            <p>
              Course notes are built to be used, not admired. Download them, add your own
              observations and bring the marked-up version to your next studio.
            </p>
          </div>

          <div className="pc-note-grid">
            {course.notes.map((item) => (
              <article className="pc-note-card" key={item.id}>
                <span className="pc-note-icon"><NoteIcon /></span>
                <span className="ps-kicker">{item.updated}</span>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <button type="button" className="ps-text-link" onClick={() => setNote(item)}>
                  Open note
                  <ArrowUpRight />
                </button>
              </article>
            ))}

            <article className="pc-note-card pc-note-card--personal">
              <span className="pc-note-icon"><NoteIcon /></span>
              <span className="ps-kicker">Your notebook / Saved locally</span>
              <h3>Personal notes</h3>
              <p>What clicked? What do you want to test in your next project?</p>
              <textarea
                value={personalNote}
                onChange={(event) => {
                  setPersonalNote(event.target.value)
                  setNoteSaved(false)
                }}
                placeholder="Start with the thing you do not want to forget…"
                aria-label="Personal notes for this course"
              />
              <div className="pc-note-save">
                <button
                  type="button"
                  className="ps-button ps-button--dark"
                  onClick={saveNote}
                  disabled={!personalNote.trim()}
                >
                  Save note
                  <ArrowUpRight />
                </button>
                <span>{noteSaved ? 'Saved' : `${personalNote.length} characters`}</span>
              </div>
            </article>
          </div>
        </section>
      ) : null}

      <AnimatePresence>
        {recording ? (
          <motion.div
            className="pc-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              className="pc-overlay-scrim"
              aria-label="Close recording"
              onClick={() => setRecording(null)}
            />
            <motion.div
              className="pc-player"
              role="dialog"
              aria-modal="true"
              aria-labelledby="recording-title"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="pc-modal-top">
                <span className="ps-kicker">Recorded studio / Demo player</span>
                <button
                  type="button"
                  className="pc-modal-close"
                  onClick={() => setRecording(null)}
                  aria-label="Close recording"
                  autoFocus
                >
                  <CloseIcon />
                </button>
              </div>
              <div className="pc-player-media">
                <img src={course.cover} alt="" width="1200" height="800" />
                <span className="pc-player-shade" />
                <button
                  type="button"
                  className="pc-player-toggle"
                  aria-label={playing ? 'Pause recording' : 'Play recording'}
                  onClick={() => {
                    if (playerProgress >= 100) setPlayerProgress(0)
                    setPlaying((value) => !value)
                  }}
                >
                  {playing ? <PauseIcon /> : <PlayIcon />}
                </button>
                <span className="pc-player-caption">{recording.chapter}</span>
              </div>
              <div className="pc-player-controls">
                <span className="pc-player-time">00:00</span>
                <span className="pc-player-track">
                  <span style={{ width: `${playerProgress}%` }} />
                </span>
                <span className="pc-player-time">{recording.duration}</span>
              </div>
              <h2 id="recording-title">{recording.title}</h2>
              <p className="pc-player-meta">
                {recording.date} / {recording.chapter} / {course.instructor.name}
              </p>
              <p className="pc-player-note">
                This is a demo player for the recording library. In the live product, the
                full studio session plays here with chapter markers and a transcript.
              </p>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {note ? (
          <motion.div
            className="pc-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              className="pc-overlay-scrim"
              aria-label="Close note"
              onClick={() => setNote(null)}
            />
            <motion.div
              className="pc-note-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="note-title"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="pc-modal-top">
                <span className="ps-kicker">{note.updated}</span>
                <button
                  type="button"
                  className="pc-modal-close"
                  onClick={() => setNote(null)}
                  aria-label="Close note"
                  autoFocus
                >
                  <CloseIcon />
                </button>
              </div>
              <h2 id="note-title">{note.title}</h2>
              <p className="pc-note-summary">{note.summary}</p>
              <div className="pc-note-body">{note.body}</div>
              <div className="pc-note-actions">
                <button
                  type="button"
                  className="ps-button ps-button--dark"
                  onClick={() => downloadNote(note)}
                >
                  Download note
                  <DownloadIcon />
                </button>
                <button
                  type="button"
                  className="ps-text-link"
                  onClick={() => {
                    setNote(null)
                    setTab('notes')
                  }}
                >
                  Back to notes
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
