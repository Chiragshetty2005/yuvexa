import { useEffect } from 'react'
import { motion } from '../lib/motion'
import { ArrowUpRight, CloseIcon } from '../components/Icons'
import { getCourse, getCourseProgress } from '../lib/courses'
import type { Enrollment } from '../lib/portalStore'
import type { StudentSession } from '../lib/studentSession'

type ProfileDrawerProps = {
  session: StudentSession | null
  enrollments: Enrollment[]
  onClose: () => void
  onSignOut: () => void
  onOpenCourse: (courseId: string) => void
}

function initialsFrom(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'AR'
  )
}

export default function ProfileDrawer({
  session,
  enrollments,
  onClose,
  onSignOut,
  onOpenCourse,
}: ProfileDrawerProps) {
  const name = session?.name ?? 'Ananya Rao'
  const initials = initialsFrom(name)

  useEffect(() => {
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = original
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const details = [
    ['Email', session?.email ?? 'ananya@college.edu'],
    ['Phone', session?.phone ?? 'Not added'],
    ['Domain', session?.domain ?? 'Cyber security'],
    ['College', session?.college ?? 'Not added'],
    ['Stage', session?.stage ?? 'Not added'],
    ['Gender', session?.gender ?? 'Not added'],
  ]

  return (
    <>
      <motion.button
        type="button"
        className="ps-drawer-scrim"
        aria-label="Close account details"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
      <motion.aside
        className="ps-drawer pv-profile"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-title"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="ps-drawer-top">
          <span className="ps-kicker">Student account / {session ? 'Signed in' : 'Demo mode'}</span>
          <button
            type="button"
            className="ps-drawer-close"
            onClick={onClose}
            aria-label="Close account details"
            autoFocus
          >
            <CloseIcon />
          </button>
        </div>

        <div className="pv-profile-head">
          <span className="pv-profile-avatar">{initials}</span>
          <div>
            <h2 id="profile-title">{name}</h2>
            <p>{session?.email ?? 'Previewing the demo workspace'}</p>
          </div>
        </div>

        {!session ? (
          <div className="pv-profile-demo">
            <span className="ps-kicker">Demo workspace</span>
            <p>
              You are viewing the sample student. Create an account to keep your course
              progress, practice answers and notes in one place.
            </p>
            <a className="ps-button ps-button--dark" href="/students/auth/">
              Create my workspace
              <ArrowUpRight />
            </a>
          </div>
        ) : null}

        <div className="pv-profile-grid">
          {details.map(([label, value]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>

        <section className="pv-profile-courses">
          <span className="ps-kicker">Courses in your workspace</span>
          {enrollments.length > 0 ? (
            <ul>
              {enrollments.map((enrollment) => {
                const course = getCourse(enrollment.courseId)
                if (!course) return null
                const progress = getCourseProgress(course, enrollment.completedLessonIds)
                return (
                  <li key={enrollment.courseId}>
                    <button type="button" onClick={() => onOpenCourse(course.id)}>
                      <span>
                        <strong>{course.title}</strong>
                        <span>{progress.completed} of {progress.total} lessons / {progress.percent}%</span>
                      </span>
                      <span className="pv-profile-course-arrow">
                        <ArrowUpRight />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="pv-profile-empty">No courses yet. Browse the library to find your first room.</p>
          )}
        </section>

        <div className="pv-profile-foot">
          {session ? (
            <button type="button" className="ps-button ps-button--outline" onClick={onSignOut}>
              Sign out
            </button>
          ) : (
            <a className="ps-button ps-button--outline" href="/students/auth/">
              Sign in
              <ArrowUpRight />
            </a>
          )}
          <p>Nothing leaves this browser / Demo build</p>
        </div>
      </motion.aside>
    </>
  )
}
