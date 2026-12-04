import { useState } from 'react'
import { ArrowUpRight, CheckIcon, ClockIcon } from '../components/Icons'
import {
  COURSES,
  COURSE_DOMAINS,
  getCourseProgress,
  getNextLesson,
  type Course,
  type CourseDomain,
} from '../lib/courses'
import type { Enrollment } from '../lib/portalStore'

type CoursesViewProps = {
  enrollments: Enrollment[]
  onOpenCourse: (course: Course) => void
  onBuy: (course: Course) => void
}

type CourseFilter = 'All' | CourseDomain

function formatPrice(value: number) {
  return `₹${value.toLocaleString('en-IN')}`
}

export default function CoursesView({
  enrollments,
  onOpenCourse,
  onBuy,
}: CoursesViewProps) {
  const [filter, setFilter] = useState<CourseFilter>('All')
  const filtered =
    filter === 'All' ? COURSES : COURSES.filter((course) => course.domain === filter)
  const activeEnrollments = enrollments
    .map((enrollment) => COURSES.find((course) => course.id === enrollment.courseId))
    .filter((course): course is Course => Boolean(course))

  return (
    <div className="pv-courses">
      <header className="pv-courses-head">
        <div>
          <span className="ps-kicker">Course library / 04</span>
          <h1>Pick the room<br />you want to work in.</h1>
        </div>
        <div className="pv-courses-aside">
          <p>
            Short, studio-led courses built around the work employers actually ask for.
            Every course ends with a piece of evidence you can take into an interview.
          </p>
          <div className="ps-stat-row">
            <span><strong>04</strong>courses</span>
            <span><strong>60</strong>lessons</span>
            <span><strong>12</strong>live studios</span>
          </div>
        </div>
      </header>

      <div className="pv-course-toolbar">
        <div className="pv-filters" role="group" aria-label="Filter courses by domain">
          {(['All', ...COURSE_DOMAINS] as CourseFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? 'is-active' : ''}
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <span className="pv-course-count">
          {String(filtered.length).padStart(2, '0')} / {String(COURSES.length).padStart(2, '0')}
        </span>
      </div>

      <div className="pv-course-grid">
        {filtered.map((course, index) => {
          const enrollment = enrollments.find((item) => item.courseId === course.id)
          const progress = getCourseProgress(course, enrollment?.completedLessonIds ?? [])
          const nextLesson = getNextLesson(course, enrollment?.completedLessonIds ?? [])
          const isEnrolled = Boolean(enrollment)

          return (
            <article className="pv-course-card" key={course.id}>
              <div className="pv-course-media">
                <img
                  src={course.coverSmall}
                  srcSet={`${course.coverSmall} 600w, ${course.cover} 1200w`}
                  sizes="(max-width: 760px) 100vw, 50vw"
                  alt={course.coverAlt}
                  loading="lazy"
                  width="600"
                  height="400"
                />
                <span className="pv-course-index">{String(index + 1).padStart(2, '0')}</span>
                {isEnrolled ? <span className="pv-course-badge">In your workspace</span> : null}
              </div>

              <div className="pv-course-body">
                <div className="pv-course-kicker">
                  <span>{course.domain}</span>
                  <span>{course.level}</span>
                </div>
                <h2>{course.title}</h2>
                <p className="pv-course-summary">{course.summary}</p>

                <div className="pv-course-meta">
                  <span><ClockIcon /> {course.hours}</span>
                  <span>{course.chapters.length} chapters</span>
                  <span>{course.rating} / {course.reviews} reviews</span>
                </div>

                {isEnrolled ? (
                  <div className="pv-course-progress">
                    <div>
                      <span>Your progress</span>
                      <strong>{progress.percent}%</strong>
                    </div>
                    <span className="pv-course-track">
                      <span style={{ width: `${progress.percent}%` }} />
                    </span>
                    <p>
                      {nextLesson
                        ? `Next: ${nextLesson.title}`
                        : 'Every lesson complete. The final project is ready for review.'}
                    </p>
                  </div>
                ) : (
                  <div className="pv-course-price">
                    <strong>{formatPrice(course.price)}</strong>
                    <span>{formatPrice(course.originalPrice)}</span>
                  </div>
                )}

                <div className="pv-course-actions">
                  <button
                    type="button"
                    className="ps-button ps-button--dark"
                    onClick={() => onOpenCourse(course)}
                  >
                    {isEnrolled ? 'Open my course' : 'View course'}
                    <ArrowUpRight />
                  </button>
                  {isEnrolled ? (
                    <span className="pv-course-included">
                      <CheckIcon />
                      Included in your cohort
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="ps-text-link"
                      onClick={() => onBuy(course)}
                    >
                      Enrol now
                      <ArrowUpRight />
                    </button>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {activeEnrollments.length > 0 ? (
        <section className="pv-course-note">
          <span className="ps-kicker">Already learning</span>
          <p>
            {activeEnrollments.map((course) => course.shortTitle).join(', ')} — your progress,
            recordings and notes are waiting in your workspace.
          </p>
          <button
            type="button"
            className="ps-text-link"
            onClick={() => onOpenCourse(activeEnrollments[0])}
          >
            Return to my course
            <ArrowUpRight />
          </button>
        </section>
      ) : null}
    </div>
  )
}
